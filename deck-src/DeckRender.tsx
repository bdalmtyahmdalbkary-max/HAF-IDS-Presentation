import type { CSSProperties } from "react";
import { CyberBackdrop } from "./CyberBackdrop";
import type { El, Para, Run, SlideSpec } from "./types";

const toCss = (v?: string) => v ?? "transparent";

const isLatin = (s: string) => /[A-Za-z][A-Za-z0-9]/.test(s) && !/[\u0600-\u06FF]/.test(s);

const runCss = (r: Run): CSSProperties => ({
  color: r.cl,
  fontSize: r.sz,
  fontWeight: r.wt,
  letterSpacing: r.ls !== undefined ? `${r.ls}em` : undefined,
  fontFamily: r.mono
    ? '"DeckMono","IBM Plex Mono",monospace'
    : r.display
      ? '"DeckDisplay","Space Grotesk",sans-serif'
      : undefined,
});

function renderRun(r: Run, i: number) {
  const latin = r.latin ?? isLatin(r.t);
  return (
    <span key={i} style={runCss(r)} className={latin ? "latin" : undefined} dir={latin ? "ltr" : "rtl"}>
      {r.t}
    </span>
  );
}

const GLOW: Record<string, string> = {
  cyan: "0 0 30px rgba(22,217,242,0.42)",
  blue: "0 0 30px rgba(22,139,255,0.42)",
  green: "0 0 30px rgba(54,230,160,0.38)",
  red: "0 0 26px rgba(255,107,122,0.42)",
};

const paraCss = (p: Para): CSSProperties => ({
  fontSize: p.sz,
  fontWeight: p.wt,
  color: p.cl,
  lineHeight: p.lh ?? 1.35,
  textAlign: p.al,
  letterSpacing: p.ls !== undefined ? `${p.ls}em` : undefined,
  marginTop: p.sb,
  fontFamily: p.mono
    ? '"DeckMono","IBM Plex Mono",monospace'
    : p.display
      ? '"DeckDisplay","Space Grotesk",sans-serif'
      : undefined,
  textShadow: p.glow ? GLOW[p.glow] : undefined,
});

const pathOf = (pts: number[]) =>
  `path("M ${Array.from({ length: Math.floor(pts.length / 2) }, (_, i) => `${pts[i * 2]} ${pts[i * 2 + 1]}`).join(" L ")}")`;

/** A glowing data packet that travels a polyline with CSS offset-path. */
function Packet({ el }: { el: El }) {
  const motion = el.motion;
  if (!motion) return null;
  const dur = (motion.dur ?? 5200) / 1000;
  const delay = -((motion.delay ?? 0) / 1000);
  const iterations = motion.repeat === false ? 1 : "infinite";

  return (
    <>
      {motion.trail ? (
        <svg className="el" viewBox="0 0 1920 1080" style={{ left: 0, top: 0, width: 1920, height: 1080, zIndex: 1 }} aria-hidden>
          <polyline
            className="flowline"
            points={Array.from({ length: Math.floor(motion.p.length / 2) }, (_, i) => `${motion.p[i * 2]},${motion.p[i * 2 + 1]}`).join(" ")}
            stroke={el.fill ?? "#16D9F2"}
            strokeWidth={1.4}
            strokeDasharray="5 9"
            opacity={0.34}
          />
        </svg>
      ) : null}
      <div
        className="packet"
        style={{
          left: 0,
          top: 0,
          zIndex: 6,
          width: el.w ?? 12,
          height: el.w ?? 12,
          background: el.fill ?? "#16D9F2",
          boxShadow: `0 0 16px ${el.fill ?? "#16D9F2"}`,
          offsetPath: pathOf(motion.p),
          animationName: "packet-run",
          animationDuration: `${dur}s`,
          animationDelay: `${delay}s`,
          animationIterationCount: iterations,
          opacity: el.op ?? 1,
        }}
      />
    </>
  );
}

export function DeckElement({ el }: { el: El }) {
  const base: CSSProperties = { left: el.x, top: el.y, width: el.w, height: el.h };

  if (el.motion) return <Packet el={el} />;

  switch (el.k) {
    case "img": {
      const masks: Record<string, string> = {
        right: "linear-gradient(to right, #000 55%, transparent 96%)",
        left: "linear-gradient(to left, #000 55%, transparent 96%)",
        bottom: "linear-gradient(to bottom, #000 60%, transparent 97%)",
      };
      const mask = el.fade && el.fade !== "none" ? masks[el.fade] : undefined;
      return (
        <img
          className="el"
          src={el.src}
          alt=""
          aria-hidden
          style={{
            ...base,
            zIndex: 0,
            objectFit: el.fit ?? "cover",
            opacity: el.op ?? 1,
            filter: el.filter,
            maskImage: mask,
            WebkitMaskImage: mask,
          }}
        />
      );
    }

    case "bg":
      return <div className="el" style={{ ...base, zIndex: 0, background: el.fill, opacity: el.op }} />;

    case "grid": {
      const vertical = "linear-gradient(to right, rgba(22,217,242,0.055) 1px, transparent 1px)";
      const horizontal = "linear-gradient(to bottom, rgba(22,217,242,0.055) 1px, transparent 1px)";
      return (
        <div
          className="el"
          style={{
            ...base,
            zIndex: 0,
            backgroundImage: el.gdir === "v" ? vertical : `${vertical}, ${horizontal}`,
            backgroundSize: `${el.step ?? 80}px ${el.step ?? 80}px`,
            opacity: el.op ?? 1,
            maskImage: "radial-gradient(ellipse 78% 70% at 50% 40%, #000 35%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 78% 70% at 50% 40%, #000 35%, transparent 100%)",
          }}
        />
      );
    }

    case "glow":
      return (
        <div
          className="el"
          style={{
            ...base,
            zIndex: 0,
            borderRadius: el.radius ?? 9999,
            background: `radial-gradient(circle, ${toCss(el.fill)} 0%, transparent 68%)`,
            opacity: el.op ?? 1,
          }}
        />
      );

    case "card":
      return (
        <div
          className="el"
          style={{
            ...base,
            zIndex: 2,
            background: el.fill,
            border: `${el.bw ?? 1}px ${el.dash ? "dashed" : "solid"} ${toCss(el.border)}`,
            borderRadius: el.radius ?? 18,
            boxShadow: "0 30px 70px -52px rgba(0,0,0,0.95)",
          }}
        >
          {el.top ? (
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: el.accentW ?? 5,
                background: el.top,
                borderRadius: `${el.radius ?? 18}px ${el.radius ?? 18}px 0 0`,
              }}
            />
          ) : null}
          {el.accent ? (
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: 0,
                width: el.accentW ?? 6,
                background: el.accent,
                borderRadius: `0 ${el.radius ?? 18}px ${el.radius ?? 18}px 0`,
              }}
            />
          ) : null}
          {el.variant === "tick" ? (
            <div className="tick-grid" aria-hidden="true" />
          ) : null}
        </div>
      );

    case "line":
      return (
        <div
          className="el"
          style={{
            ...base,
            zIndex: 3,
            background: el.fill,
            opacity: el.op,
            borderRadius: el.radius ?? 0,
            transform: el.rot ? `rotate(${el.rot}deg)` : undefined,
          }}
        />
      );

    case "dot":
      return (
        <div
          className={`el${el.loop === "rotate" ? " spin" : ""}${el.pulse ? " is-pulsing" : ""}`}
          style={{
            ...base,
            zIndex: 4,
            borderRadius: 9999,
            background: el.fill,
            border: el.border ? `${el.bw ?? 2}px ${el.dash ? "dashed" : "solid"} ${el.border}` : undefined,
            opacity: el.op,
            animationDuration: el.loop === "rotate" ? `${(el.dur ?? 26000) / 1000}s` : undefined,
            boxShadow:
              el.fill && el.fill !== "transparent" ? `0 0 18px ${el.fill}` : undefined,
          }}
        />
      );

    case "flow": {
      const colors = ["#16D9F2", "#FF6B7A", "#36E6A0", "#168BFF", "#A5B5C8"];
      return (
        <svg
          className="el"
          viewBox="0 0 1920 1080"
          style={{ ...base, zIndex: 1, overflow: "visible" }}
          aria-hidden
        >
          <defs>
            {colors.map((c) => (
              <marker
                key={c}
                id={`arw-${c.replace("#", "")}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={c} />
              </marker>
            ))}
          </defs>
          {el.segs?.map((s, i) => (
            <polyline
              key={i}
              className="flowline"
              points={Array.from({ length: Math.floor(s.p.length / 2) }, (_, j) => `${s.p[j * 2]},${s.p[j * 2 + 1]}`).join(" ")}
              stroke={s.cl}
              strokeWidth={s.w ?? 2}
              strokeDasharray={s.dash ? "6 8" : undefined}
              markerEnd={s.arrow ? `url(#arw-${s.cl.replace("#", "")})` : undefined}
              opacity={s.op ?? 0.95}
            />
          ))}
        </svg>
      );
    }

    case "txt": {
      const align = el.align ?? "right";
      return (
        <div
          className="el txt"
          style={{
            ...base,
            zIndex: 5,
            padding: el.pad,
            justifyContent:
              el.valign === "center" ? "center" : el.valign === "end" ? "flex-end" : "flex-start",
            gap: el.gap,
            textAlign: align,
          }}
        >
          {el.p?.map((para, i) => (
            <div key={i} style={paraCss(para)} dir={para.latin ? "ltr" : undefined}>
              {para.r
                ? para.r.map(renderRun)
                : para.t?.split("\n").map((line, j) => (
                    <span key={j} style={{ display: "block" }}>
                      {line}
                    </span>
                  ))}
            </div>
          ))}
        </div>
      );
    }

    default:
      return null;
  }
}

export function SlideCanvas({ spec, still = false }: { spec: SlideSpec; still?: boolean }) {
  return (
    <div className="deck" data-slide-id={spec.id} style={{ width: 1920, height: 1080, position: "relative" }}>
      {still ? null : <CyberBackdrop slideId={spec.id} />}
      {spec.els.map((el, i) => (
        <DeckElement key={i} el={el} />
      ))}
    </div>
  );
}