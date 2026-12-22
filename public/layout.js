// Where the exit buttons go: near their edge of the room, but not on top of a piece, a name tag or each other.
// Plain rectangles {x, y, w, h} (top-left corner, pixels), no DOM: tools/layouttest.mjs runs it with Node.
export const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

const STEP = 6, OUT = 16, SIDE = 14;                       // how far a button may move: 96 px outwards, 84 px sideways
const MOVES = [];                                          // nearest first; sideways counts double, so a button prefers to stay on its own path
for (let o = 0; o <= OUT; o++) for (let s = -SIDE; s <= SIDE; s++) MOVES.push([o * STEP, s * STEP, o + 2 * Math.abs(s)]);
MOVES.sort((a, b) => a[2] - b[2]);

// exits: [{x, y: wanted centre, dx, dy: outward direction on the screen, w, h}] -> [{x, y, w, h}], kept inside width x height
export function placeExits(exits, obstacles, width, height) {
  const taken = obstacles.slice();
  return exits.map(e => {
    const n = Math.hypot(e.dx, e.dy) || 1, ux = e.dx / n, uy = e.dy / n;
    let best = null, least = Infinity;
    for (const [o, s] of MOVES) {
      const r = { x: e.x + ux * o - uy * s - e.w / 2, y: e.y + uy * o + ux * s - e.h / 2, w: e.w, h: e.h };
      r.x = Math.max(2, Math.min(width - e.w - 2, r.x)); r.y = Math.max(2, Math.min(height - e.h - 2, r.y));
      let sum = 0;
      for (const t of taken) { sum += overlap(r, t); if (sum >= least) break; }
      if (sum < least) { least = sum; best = r; if (!sum) break; }
    }
    taken.push(best);
    return best;
  });
}
