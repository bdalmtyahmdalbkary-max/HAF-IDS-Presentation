import type { El, FlowSeg, Para, SlideSpec } from "./types";

/** HAF-IDS visual system: midnight navy, electric blue, cyber cyan, neon green. */
export const C = {
  bg: "#061426",
  deep: "#0A1B31",
  panel: "#0B1F38",
  blue: "#168BFF",
  cyan: "#16D9F2",
  green: "#36E6A0",
  white: "#FFFFFF",
  soft: "#EAF1FA",
  muted: "#A5B5C8",
  danger: "#FF6B7A",
} as const;

export const LAYOUT = { w: 1920, h: 1080, m: 96, inner: 1728 } as const;

const GLASS = "linear-gradient(155deg, rgba(13,32,56,0.94), rgba(8,20,36,0.80))";

/** Stable 32-bit hash so a slide id always yields the same network layout. */
function seedOf(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mulberry32: tiny deterministic PRNG used for the network geometry. */
function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface MeshOptions {
  /** Number of network nodes; each node links to its two nearest neighbours. */
  nodes?: number;
  /** Hairline strength multiplier for the link strokes. */
  op?: number;
  /** Keep nodes out of this rectangle so text never competes with the mesh. */
  avoid?: { x: number; y: number; w: number; h: number };
}

/**
 * Fine volumetric data-mesh: hairline links between nearby nodes plus a dusting
 * of particles. Purely decorative — no filled discs, no oversized glows — so it
 * reads as depth lighting under the content instead of a shape competing with it.
 */
export function mesh(key: string, o: MeshOptions = {}): El[] {
  const rand = rng(seedOf(key));
  const count = o.nodes ?? 34;
  const op = o.op ?? 1;
  const pad = 40;
  const pts: { x: number; y: number; r: number; c: string; o: number }[] = [];
  const avoid = o.avoid;

  let guard = 0;
  while (pts.length < count && guard < count * 12) {
    guard += 1;
    const x = pad + rand() * (LAYOUT.w - pad * 2);
    const y = pad + rand() * (LAYOUT.h - pad * 2);
    if (avoid && x > avoid.x && x < avoid.x + avoid.w && y > avoid.y && y < avoid.y + avoid.h) continue;
    const roll = rand();
    pts.push({
      x,
      y,
      r: roll > 0.86 ? 4.2 : roll > 0.58 ? 2.8 : 1.7,
      c: roll > 0.9 ? C.green : roll > 0.62 ? C.cyan : "rgba(22,139,255,0.95)",
      o: 0.22 + rand() * 0.5,
    });
  }

  // Two nearest neighbours per node keeps the web sparse and believable.
  const segs: FlowSeg[] = [];
  const seen = new Set<string>();
  pts.forEach((a, i) => {
    const near = pts
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 }))
      .filter((n) => n.j !== i)
      .sort((m, n) => m.d - n.d)
      .slice(0, 2);
    near.forEach(({ j, d }) => {
      if (d > 760 ** 2) return;
      const key2 = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key2)) return;
      seen.add(key2);
      const b = pts[j];
      const strong = d < 300 ** 2;
      segs.push({
        p: [a.x, a.y, b.x, b.y],
        cl: strong ? C.cyan : "rgba(120,190,255,0.9)",
        w: strong ? 1.4 : 1,
        op: (strong ? 0.30 : 0.16) * op,
      });
    });
  });

  const els: El[] = [{ k: "flow", x: 0, y: 0, w: LAYOUT.w, h: LAYOUT.h, segs, decor: true, op }];

  // Long-range accents: a few graceful links that read as data streams.
  const streams = Math.max(3, Math.round(count / 9));
  for (let i = 0; i < streams; i += 1) {
    const a = pts[Math.floor(rand() * pts.length)];
    const b = pts[Math.floor(rand() * pts.length)];
    if (!a || !b || a === b) continue;
    els.push({
      k: "flow",
      x: 0,
      y: 0,
      w: LAYOUT.w,
      h: LAYOUT.h,
      segs: [{ p: [a.x, a.y, b.x, b.y], cl: C.blue, w: 1, dash: true, op: 0.18 * op }],
      decor: true,
    });
  }

  pts.forEach((p, i) => {
    els.push({ k: "dot", x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2, fill: p.c, op: p.o, decor: true });
    // Every sixth node carries a faint halo so the web glints without blobs.
    if (i % 6 === 3) {
      els.push({ k: "dot", x: p.x - 11, y: p.y - 11, w: 22, h: 22, fill: p.c, op: 0.10 * op, decor: true });
    }
  });

  return els;
}

/**
 * Atmospheric layers only: engineering grid plus the data mesh.
 *
 * The navy canvas lives in CSS and in the scene plate, so nothing opaque may be
 * painted here or it would cover the cinematic artwork behind it.
 */
export function backdrop(key: string, mode: "v" | "both" | "none" = "v"): El[] {
  return [
    ...(mode === "none"
      ? []
      : [{ k: "grid", x: 0, y: 0, w: LAYOUT.w, h: LAYOUT.h, step: mode === "both" ? 80 : 120, gdir: mode } as El]),
    ...mesh(key, { op: mode === "both" ? 1 : 0.8 }),
  ];
}

/**
 * Cinematic scene plate for one slide: a unique 3D render plus a readability
 * scrim, the engineering grid and a topic-specific data mesh.
 *
 * The plate is a supporting background asset. Every title, panel, diagram and
 * equation stays a real, editable element above it.
 */
export function scene(id: string, mode: "v" | "both" | "none" = "v"): El[] {
  return [
    { k: "img", src: `/cinematic/${id}.jpg`, x: 0, y: 0, w: LAYOUT.w, h: LAYOUT.h, fit: "cover" },
    {
      k: "bg",
      x: 0,
      y: 0,
      w: LAYOUT.w,
      h: LAYOUT.h,
      fill:
        "linear-gradient(180deg, rgba(4,10,20,0.66) 0%, rgba(4,10,20,0.48) 32%, rgba(4,10,20,0.62) 70%, rgba(4,10,20,0.88) 100%)",
    },
    {
      k: "bg",
      x: 0,
      y: 0,
      w: LAYOUT.w,
      h: LAYOUT.h,
      fill:
        "radial-gradient(ellipse 76% 68% at 50% 46%, rgba(4,10,20,0.08) 0%, rgba(4,10,20,0.42) 74%, rgba(4,10,20,0.72) 100%)",
    },
    ...(mode === "none"
      ? []
      : [{ k: "grid", x: 0, y: 0, w: LAYOUT.w, h: LAYOUT.h, step: mode === "both" ? 80 : 120, gdir: mode } as El]),
    ...mesh(id),
  ];
}

/** Slide chrome: running index, section label, hairlines, page count and brand rule. */
export function chrome(num: number, tag: string, accent: string = C.cyan): El[] {
  const page = String(num).padStart(2, "0");
  return [
    text(LAYOUT.m, 46, 420, 26, [{ t: `HAF-IDS · ${page}`, sz: 14, cl: C.muted, mono: true, latin: true, ls: 0.26 }], {
      valign: "center",
      align: "left",
    }),
    text(1204, 38, 620, 42, [{ t: tag, sz: 19, wt: 700, cl: accent }], { align: "right" }),
    { k: "line", x: LAYOUT.m, y: 90, w: LAYOUT.inner, h: 1, fill: "rgba(165,181,200,0.16)" },
    { k: "line", x: LAYOUT.m, y: 1000, w: LAYOUT.inner, h: 1, fill: "rgba(165,181,200,0.14)" },
    text(LAYOUT.m, 1008, 520, 26, [
      { t: "HYBRID ANOMALY & FLOW-BASED IDS", sz: 12, cl: C.muted, mono: true, latin: true, ls: 0.18 },
    ], { valign: "center", align: "left" }),
    text(1504, 1008, 320, 26, [{ t: `${page} / 14`, sz: 13, cl: C.muted, mono: true, latin: true, ls: 0.22 }], {
      valign: "center",
      align: "right",
    }),
  ];
}

/** Section mark: a short accent rule above a large RTL headline. */
export function title(
  t: string,
  opts: { y?: number; sz?: number; x?: number; w?: number; color?: string; accent?: string; bar?: boolean } = {},
): El[] {
  const y = opts.y ?? 126;
  const x = opts.x ?? LAYOUT.m;
  const w = opts.w ?? LAYOUT.inner;
  const els: El[] = [];
  if (opts.bar !== false) {
    els.push({ k: "line", x: x + w - 96, y: y - 18, w: 96, h: 3, fill: opts.accent ?? C.cyan });
  }
  els.push({
    k: "txt",
    x,
    y,
    w,
    h: 104,
    valign: "center",
    align: "right",
    p: [{ t, sz: opts.sz ?? 50, wt: 900, cl: opts.color ?? C.white, lh: 1.22 }],
  });
  return els;
}

export function kicker(
  t: string,
  x: number,
  y: number,
  w: number,
  o: { color?: string; sz?: number; align?: "right" | "left" | "center"; ls?: number } = {},
): El {
  return text(x, y, w, 26, [{ t, sz: o.sz ?? 14, wt: 600, cl: o.color ?? C.cyan, mono: true, latin: true, ls: o.ls ?? 0.24 }], {
    align: o.align ?? "right",
    valign: "center",
  });
}

export function lead(t: string, x: number, y: number, w: number, h: number, sz = 23, color: string = C.soft): El {
  return text(x, y, w, h, [{ t, sz, cl: color, lh: 1.55 }], { valign: "center" });
}

export function text(
  x: number,
  y: number,
  w: number,
  h: number,
  p: Para[],
  opts: {
    valign?: "start" | "top" | "center" | "end";
    pad?: string;
    gap?: number;
    align?: "right" | "left" | "center";
    fx?: El["fx"];
    grp?: El["grp"];
  } = {},
): El {
  return {
    k: "txt",
    x,
    y,
    w,
    h,
    p,
    gap: opts.gap,
    pad: opts.pad,
    valign: opts.valign ?? "center",
    align: opts.align,
    fx: opts.fx,
    grp: opts.grp,
  };
}

export function card(
  x: number,
  y: number,
  w: number,
  h: number,
  o: {
    fill?: string;
    border?: string;
    bw?: number;
    dash?: boolean;
    top?: string;
    accent?: string;
    accentW?: number;
    radius?: number;
    fx?: El["fx"];
    grp?: El["grp"];
  } = {},
): El {
  return {
    k: "card",
    x,
    y,
    w,
    h,
    fill: o.fill ?? GLASS,
    border: o.border ?? "rgba(22,139,255,0.20)",
    bw: o.bw ?? 1,
    dash: o.dash,
    top: o.top,
    accent: o.accent,
    accentW: o.accentW,
    radius: o.radius ?? 18,
    fx: o.fx,
    grp: o.grp,
  };
}

export function rule(x: number, y: number, w: number, color: string = "rgba(165,181,200,0.18)", h = 1): El {
  return { k: "line", x, y, w, h, fill: color, decor: true };
}

/** Horizontal progress meter with a track, a fill and end caps. */
export function meter(x: number, y: number, w: number, h: number, pct: number, color: string): El[] {
  const filled = Math.round((w * Math.max(0, Math.min(1, pct))) / 4) * 4;
  return [
    { k: "card", x, y, w, h, fill: "rgba(165,181,200,0.14)", radius: 999, grp: 1, fx: "fade" },
    { k: "card", x, y, w: Math.max(8, filled), h, fill: color, radius: 999, grp: 1, fx: "wipe" },
  ];
}

/** Arc rendered as a dashed-free polyline inside the decorative layer. */
export function arc(
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
  color: string,
  o: { w?: number; steps?: number; dash?: boolean; op?: number } = {},
): El {
  const steps = o.steps ?? 40;
  const pts: number[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
    pts.push(cx + r * Math.cos(a), cy + r * Math.sin(a));
  }
  return { k: "flow", x: 0, y: 0, w: LAYOUT.w, h: LAYOUT.h, segs: [{ p: pts, cl: color, w: o.w ?? 2, dash: o.dash, op: o.op }] };
}

/** Concentric ring built from a stroked circle. */
export function ring(x: number, y: number, d: number, color: string, bw = 1): El {
  return { k: "dot", x, y, w: d, h: d, border: color, bw, fill: "transparent", decor: true };
}

/** Vertical connector with an arrow head, used inside diagrams. */
export function vlink(x: number, y: number, h: number, color: string, o: { dash?: boolean } = {}): El {
  return { k: "flow", x: 0, y: 0, w: LAYOUT.w, h: LAYOUT.h, segs: [{ p: [x, y, x, y + h], cl: color, arrow: true, w: 2, dash: o.dash }] };
}

export function hlink(x: number, y: number, w: number, color: string, o: { dash?: boolean } = {}): El {
  return { k: "flow", x: 0, y: 0, w: LAYOUT.w, h: LAYOUT.h, segs: [{ p: [x, y, x + w, y], cl: color, arrow: true, w: 2, dash: o.dash }] };
}

/** Small labelled pill used for status, risk and metadata chips. */
export function pill(
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  color: string,
  o: { mono?: boolean; sz?: number; fill?: string } = {},
): [El, El] {
  return [
    card(x, y, w, h, { fill: o.fill ?? "rgba(22,139,255,0.10)", border: color, bw: 1, radius: 999 }),
    text(x, y, w, h, [
      { t: label, sz: o.sz ?? 14, wt: 700, cl: color, mono: o.mono ?? true, latin: o.mono ?? true, ls: 0.14, al: "center" },
    ], { align: "center" }),
  ];
}

/** Glowing data packet that travels a polyline forever. */
export function packet(
  p: number[],
  o: {
    cl?: string;
    w?: number;
    dur?: number;
    delay?: number;
    trail?: boolean;
    op?: number;
    grp?: El["grp"];
  } = {},
): El {
  return {
    k: "dot",
    x: 0,
    y: 0,
    w: o.w ?? 11,
    h: o.w ?? 11,
    fill: o.cl ?? C.cyan,
    op: o.op ?? 1,
    grp: o.grp,
    motion: { p, dur: o.dur ?? 3600, delay: o.delay ?? 0, trail: o.trail, repeat: true },
  };
}

/** Dashed HUD ring that rotates forever — a native spin after export. */
export function spinRing(
  x: number,
  y: number,
  d: number,
  color: string,
  o: { bw?: number; dur?: number } = {},
): El {
  return {
    k: "dot",
    x,
    y,
    w: d,
    h: d,
    fill: "transparent",
    border: color,
    bw: o.bw ?? 1,
    dash: true,
    loop: "rotate",
    dur: o.dur ?? 26000,
  };
}

export const slide = (s: SlideSpec): SlideSpec => s;