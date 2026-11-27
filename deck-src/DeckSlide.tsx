import { SlideCanvas } from "./DeckRender";
import { allSlides } from "./index";
import type { SlideSpec } from "./types";

/** Renders one slide at the deck's fixed logical canvas (1920 × 1080). */
export function DeckSlide({ spec }: { spec: SlideSpec }) {
  return (
    <div className="h-full w-full" data-slide-content>
      <SlideCanvas spec={spec} />
    </div>
  );
}

export function getSlideSpec(id: string): SlideSpec {
  const found = allSlides.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown slide: ${id}`);
  return found;
}