// Exit buttons keep clear of pieces and name tags.   node tools/layouttest.mjs
import { placeExits, overlap } from '../public/layout.js';
let fails = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`); if (!ok) fails++; };
const W = 460, H = 560, size = { w: 34, h: 28 };
const N = { x: 230, y: 180, dx: 0, dy: -1, ...size }, S = { x: 230, y: 400, dx: 0, dy: 1, ...size }, E = { x: 455, y: 290, dx: 1, dy: 0, ...size };
const clear = (rs, obs) => rs.every((r, i) => obs.every(o => !overlap(r, o)) && rs.every((q, j) => i === j || !overlap(r, q)));
const inside = rs => rs.every(r => r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= H);

let r = placeExits([N, S], [], W, H);
check('nothing in the way: exactly where wanted', r[0].x === 213 && r[0].y === 166 && r[1].y === 386);
const tag = { x: 190, y: 160, w: 80, h: 21 };
r = placeExits([N, S, E], [tag], W, H);
check('a tag over the north exit: moved straight up, off the tag', clear(r, [tag]) && r[0].x === 213 && r[0].y + 28 <= 160, JSON.stringify(r[0]));
check('kept inside the picture', inside(r));
const wall = { x: 400, y: 270, w: 60, h: 40 };
r = placeExits([E], [wall], W, H);
check('no room outwards: moves along the edge instead', clear(r, [wall]) && inside(r), JSON.stringify(r[0]));
r = placeExits([N, { ...N }], [], W, H);
check('two exits at one spot do not overlap', clear(r, []));
r = placeExits([N], [{ x: 0, y: 0, w: W, h: H }], W, H);
check('completely full: still placed, inside', r.length === 1 && inside(r));
console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
