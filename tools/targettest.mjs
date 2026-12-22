// The locked target: same-name creatures, looking again, deaths, leaving.   node tools/targettest.mjs
import { Target, refsOf, usesTarget, fillTarget } from '../public/target.js';
let fails = 0, uid = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`); if (!ok) fails++; };
const mk = (name, id, kind = 'person') => ({ name, id, kind, uid: ++uid });
const room = () => [mk('城門衛兵', 'guard'), mk('城門衛兵', 'guard'), mk('短劍', 'shortsword', 'item'), mk('野狗', 'dog', 'monster')];

let things = room(); const T = new Target();
check('refs count same ids', [...refsOf(things).values()].join() === 'guard,guard 2,shortsword,dog');
check('an item cannot be locked', !T.lock(things[2], things) && !T.locked);
check('second guard is "guard 2"', T.lock(things[1], things) && T.ref === 'guard 2', T.ref);
T.pct = 50;
check('locking it again keeps its health', T.lock(things[1], things) && T.pct === 50);

things = []; T.room(true, 1000);
check('looking again: waits for the list', T.update(things, 1100) && T.locked && T.ref === 'guard 2');
const again = room(); things.push(again[0]);
check('only the first guard listed yet: not mistaken for the target', T.update(things, 1150) && T.ref === 'guard 2' && T.uid !== again[0].uid);
things.push(...again.slice(1));
check('found again, health kept', T.update(things, 1200) && T.uid === again[1].uid && T.pct === 50);

things[0].dead = true;
check('first guard dies: the target becomes "guard"', T.update(things) && T.ref === 'guard', T.ref);
things[1].dead = true;
check('the target dies: unlocked', !T.update(things) && !T.locked);

things = room(); T.lock(things[3], things); things.splice(3, 1);
check('the target leaves: unlocked', !T.update(things) && !T.locked);
things = room(); T.lock(things[3], things); T.room(true, 1000); things = things.slice(0, 1).map(t => ({ ...t, uid: ++uid }));
check('gone after looking again: unlocked once the list is in', T.update(things, 1100) && !T.update(things, 2600) && !T.locked);
things = room(); T.lock(things[3], things); T.room(false);
check('walking away: unlocked', !T.locked);
const stranger = mk('小雨', ''); things = [stranger]; T.lock(stranger, things);
check('id not known yet: locked without a ref, filled in later', T.locked && T.ref === '' && (stranger.id = 'rainy', T.update(things)) && T.ref === 'rainy');

check('#t is replaced everywhere', fillTarget('kill #t;cast fire on #T', 'dog') === 'kill dog;cast fire on dog');
check('#t2, #test, #wait are left alone', !usesTarget('#t2 #test #wait 500') && usesTarget('kill #t') && usesTarget('kill #t'));
console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
