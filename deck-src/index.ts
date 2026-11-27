import type { SlideSpec } from "./types";
import { partA } from "./partA";
import { partB } from "./partB";
import { partC } from "./partC";
import { partD } from "./partD";

export const allSlides: SlideSpec[] = [...partA, ...partB, ...partC, ...partD];
export type { SlideSpec } from "./types";