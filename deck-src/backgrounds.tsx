import { createRoot } from "react-dom/client";
import { allSlides } from "./index";
import { DeckElement } from "./DeckRender";
import "./deck.css";

/**
 * Atmosphere layer only: canvas, grid and glows.
 *
 * Panels, connectors, nodes and labels are rebuilt as native PowerPoint
 * shapes, so nothing structural may be baked into this raster.
 */
const ATMOSPHERE = new Set(["bg", "grid", "glow", "img"]);

function Backgrounds() {
  return (
    <div id="deck-pages">
      {allSlides.map((s) => (
        <div className="sheet" key={s.id} data-sheet={s.id}>
          <div className="deck" style={{ width: 1920, height: 1080, position: "relative" }}>
            {s.els
              .filter((el) => ATMOSPHERE.has(el.k))
              .map((el, i) => (
                <DeckElement key={i} el={el} />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Backgrounds />);