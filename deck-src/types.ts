export interface Run {
  t: string;
  cl?: string;
  sz?: number;
  wt?: number;
  latin?: boolean;
  mono?: boolean;
  display?: boolean;
  ls?: number;
}

export interface Para {
  t?: string;
  r?: Run[];
  sz?: number;
  wt?: number;
  cl?: string;
  al?: "right" | "left" | "center";
  lh?: number;
  sb?: number;
  ls?: number;
  latin?: boolean;
  mono?: boolean;
  display?: boolean;
  glow?: "cyan" | "green" | "blue" | "red";
}

export interface FlowSeg {
  p: number[];
  cl: string;
  dash?: boolean;
  arrow?: boolean;
  w?: number;
  op?: number;
}

/** Entrance effect used by the PowerPoint build for this element. */
export type Fx = "fade" | "up" | "right" | "wipe" | "zoom" | "appear";

/**
 * Data-packet motion path, authored on the 1920 x 1080 canvas.
 *
 * The web player follows the polyline with CSS ``offset-path``; the PPTX build
 * converts the same points into a native PowerPoint motion path, so the packet
 * keeps travelling between the real shapes after export.
 */
export interface Motion {
  p: number[];
  dur?: number;
  delay?: number;
  repeat?: boolean;
  /** Dashed guide that traces the path before the packet moves. */
  trail?: boolean;
}

export interface El {
  k: "bg" | "glow" | "grid" | "card" | "txt" | "line" | "flow" | "dot" | "img";
  /** Image source for `k: "img"` (project-local path). */
  src?: string;
  /** object-fit behaviour for `k: "img"`. */
  fit?: "cover" | "contain";
  /** CSS filter applied to the image (e.g. brightness/saturate tuning). */
  filter?: string;
  /** Soft mask that fades the artwork into the slide background. */
  fade?: "right" | "left" | "bottom" | "none";
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  fill?: string;
  fill2?: string;
  dir?: string;
  border?: string;
  bw?: number;
  radius?: number;
  dash?: boolean;
  top?: string;
  accent?: string;
  accentW?: number;
  pad?: string;
  valign?: "start" | "top" | "center" | "end";
  align?: "right" | "left" | "center";
  gap?: number;
  p?: Para[];
  latin?: boolean;
  mono?: boolean;
  op?: number;
  segs?: FlowSeg[];
  rot?: number;
  step?: number;
  gdir?: "v" | "h" | "both";
  variant?: string;
  /** PowerPoint entrance effect override. */
  fx?: Fx;
  /** Build step: 0 = on slide entry, 1..6 = successive clicks. */
  grp?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  /** Absolute offset in ms inside its build step. */
  at?: number;
  /** Native data-packet motion path. */
  motion?: Motion;
  /** Continuous glow pulse (native emphasis on export). */
  pulse?: boolean;
  /** Endless ambient loop, rebuilt as a native PowerPoint effect. */
  loop?: "rotate" | "scan" | "streak" | "pulse";
  /** Loop duration in ms. */
  dur?: number;
  /** Ambient layer that only exists in the PowerPoint build. */
  pptxOnly?: boolean;
  /** Decorative: excluded from the background raster and never animated. */
  decor?: boolean;
}

export interface SlideSpec {
  id: string;
  num: number;
  tag: string;
  tagColor?: string;
  bg?: string;
  els: El[];
  notes?: string;
  /** Slide transition used by the PowerPoint build. */
  transition?: "fade" | "push" | "wipe" | "split" | "morph";
}