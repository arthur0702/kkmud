// The locked target ("#t"): which creature in the room it is, how the MUD wants it addressed, and its last known health.
// No DOM in here, so tools/targettest.mjs can run it with Node.
export const isLiving = t => !t.dead && t.kind !== 'item' && t.kind !== 'corpse';

// thing -> what to type for it. The MUD counts same-id things in the order it lists them: the second guard is "guard 2".
export function refsOf(things) {
  const seen = {}, refs = new Map();
  for (const t of things) {
    if (!t.id || t.dead) continue;                         // dead: about to become a corpse, the MUD no longer counts it
    seen[t.id] = (seen[t.id] || 0) + 1;
    refs.set(t, seen[t.id] > 1 ? `${t.id} ${seen[t.id]}` : t.id);
  }
  return refs;
}

const RELIST_MS = 1500;                                    // after a new "look" the list arrives line by line: wait this long for the target

export class Target {
  constructor() { this.clear(); }
  clear() { this.uid = null; this.name = ''; this.kind = ''; this.ref = ''; this.pct = null; this.nth = 0; this.relistAt = 0; }
  get locked() { return this.uid !== null; }

  lock(t, things) {
    if (!isLiving(t)) return false;
    if (t.uid !== this.uid) { this.clear(); this.uid = t.uid; }
    this.update(things);
    return this.locked;
  }

  // the room was printed: walking away drops the target, looking again finds it in the new list
  room(sameRoom, now = Date.now()) {
    if (!this.locked) return;
    if (sameRoom) this.relistAt = now; else this.clear();
  }

  // bring name, ref and position up to date; false when the target was there and is not any more (it is then unlocked)
  update(things, now = Date.now()) {
    if (!this.locked) return true;
    let t = things.find(x => x.uid === this.uid);
    if (!t && this.relistAt) {
      t = things.filter(x => isLiving(x) && x.name === this.name)[this.nth];
      if (!t && now - this.relistAt < RELIST_MS) return true;
    }
    if (!t || !isLiving(t)) { this.clear(); return false; }
    this.relistAt = 0;
    this.uid = t.uid; this.name = t.name; this.kind = t.kind;
    this.nth = things.filter(x => isLiving(x) && x.name === t.name).indexOf(t);
    this.ref = refsOf(things).get(t) || '';
    return true;
  }
}

// "#t" as a word of its own ("#t2", "#test" are something else)
const VAR_T = /#t(?![A-Za-z0-9_])/gi;
export const usesTarget = text => text.search(VAR_T) >= 0;
export const fillTarget = (text, ref) => text.replace(VAR_T, () => ref);
