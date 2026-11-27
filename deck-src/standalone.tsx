import { createRoot } from "react-dom/client";
import { allSlides } from "./index";
import { SlideCanvas } from "./DeckRender";
import "./deck.css";

function RenderDeck() {
  return (
    <div id="deck-pages">
      {allSlides.map((s) => (
        <div className="sheet" key={s.id} data-sheet={s.id}>
          <SlideCanvas spec={s} />
        </div>
      ))}
    </div>
  );
}

(window as unknown as { __DECK__: unknown }).__DECK__ = allSlides;

createRoot(document.getElementById("root")!).render(<RenderDeck />);