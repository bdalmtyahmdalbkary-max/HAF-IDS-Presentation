/**
 * Animated cyber-atmosphere layer for the web player.
 *
 * Everything here is decorative: a drifting engineering grid, a scanning beam,
 * a slow neural mesh, travelling particles and light streaks. Geometry is
 * derived deterministically from the slide id, so a slide always looks the same
 * while the motion keeps running.
 *
 * The PPTX export does not bake this layer into the background plate; it is
 * rebuilt there as native, endlessly animating PowerPoint shapes.
 */

type Point = { x: number; y: number };

function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** 18 nodes on a jittered grid, plus their two nearest links. */
function mesh(slideId: string): { nodes: Point[]; links: [number, number][]; sparks: { x: number; y: number }[] } {
  const rand = seededRandom(slideId);
  const nodes: Point[] = [];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      nodes.push({
        x: 90 + col * 348 + (rand() - 0.5) * 190,
        y: 150 + row * 360 + (rand() - 0.5) * 210,
      });
    }
  }

  const links: [number, number][] = [];
  nodes.forEach((node, i) => {
    const nearest = nodes
      .map((other, j) => ({ j, d: Math.hypot(other.x - node.x, other.y - node.y) }))
      .filter((c) => c.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    nearest.forEach(({ j }) => {
      const key: [number, number] = i < j ? [i, j] : [j, i];
      if (!links.some(([a, b]) => a === key[0] && b === key[1])) links.push(key);
    });
  });

  const sparks = Array.from({ length: 14 }, () => ({
    x: rand() * 1920,
    y: rand() * 1080,
  }));

  return { nodes, links, sparks };
}

export function CyberBackdrop({ slideId }: { slideId: string }) {
  const { nodes, links, sparks } = mesh(slideId);

  return (
    <div className="cy" aria-hidden="true" data-cyber-layer>
      <div className="cy-grid cy-grid--slow" />
      <div className="cy-grid cy-grid--fast" />
      <div className="cy-scan" />
      <div className="cy-beam cy-beam--a" />
      <div className="cy-beam cy-beam--b" />

      <svg className="cy-mesh" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        {links.map(([a, b], i) => (
          <line
            key={`l${i}`}
            className="cy-link"
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
            style={{ animationDelay: `${(i % 7) * 0.6}s` }}
          />
        ))}
        {nodes.map((n, i) => (
          <circle
            key={`n${i}`}
            className="cy-node"
            cx={n.x}
            cy={n.y}
            r={i % 5 === 0 ? 3.4 : 2.2}
            style={{ animationDelay: `${(i % 9) * 0.7}s` }}
          />
        ))}
      </svg>

      <div className="cy-sparks">
        {sparks.map((s, i) => (
          <span
            key={`s${i}`}
            className="cy-spark"
            style={{
              left: s.x,
              top: s.y,
              animationDelay: `${(i % 11) * 0.9}s`,
              animationDuration: `${9 + (i % 5) * 2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}