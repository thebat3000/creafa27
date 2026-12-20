/*
 * SQUAD STORES
 * FUT.createSquadStore({ key, kind, ownedOnly }) makes a squad (formation + 11
 * player ids) that notifies listeners on change. Guest: saved in localStorage.
 * Logged in: saved to your account as squad `kind` ("real" / "fantasy").
 *
 *   FUT.store        — your real squad: only cards you own (FUT.club). Losing a
 *                      card removes it from the XI.
 *   FUT.fantasyStore — Fantasy Lineup: any player in the database.
 */
window.FUT = window.FUT || {};

FUT.createSquadStore = function ({ key, kind, ownedOnly }) {
  const listeners = [];
  const byId = id => FUT.players.find(p => p.id === id) || null;
  const nameOf = id => (byId(id) || {}).name;
  const allowed = id => !!byId(id) && (!ownedOnly || FUT.club.owns(id));

  let state = { formation: FUT.DEFAULT_FORMATION, slots: Array(11).fill(null) };

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && FUT.formations[saved.formation] && Array.isArray(saved.slots)) {
      state.formation = saved.formation;
      // Drop ids that no longer exist (or, for the real squad, that you don't own)
      state.slots = saved.slots.slice(0, 11).map(id => (id && allowed(id) ? id : null));
      while (state.slots.length < 11) state.slots.push(null);
    }
  } catch (e) { /* storage unavailable — start fresh */ }

  function save() {
    if (FUT.cloud && FUT.cloud.isCloud()) { FUT.cloud.saveSquad(kind, state); return; }
    try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) {}
  }
  function emit() { save(); listeners.forEach(fn => fn(get())); }

  function get() {
    return {
      formation: state.formation,
      slots: FUT.formations[state.formation],
      squad: state.slots.map(byId)
    };
  }

  // Real squad: when the club changes (e.g. admin reset), remove cards you no longer own
  if (ownedOnly) {
    FUT.club.subscribe(() => {
      const before = state.slots.join();
      state.slots = state.slots.map(id => (id && allowed(id) ? id : null));
      if (state.slots.join() !== before) emit();
    });
  }

  return {
    ownedOnly,
    get,
    // Load a squad from your account (validated like a saved one; no save back)
    hydrate(saved) {
      state = { formation: FUT.DEFAULT_FORMATION, slots: Array(11).fill(null) };
      if (saved && FUT.formations[saved.formation] && Array.isArray(saved.slots)) {
        state.formation = saved.formation;
        state.slots = saved.slots.slice(0, 11).map(id => (id && allowed(id) ? id : null));
        while (state.slots.length < 11) state.slots.push(null);
      }
      listeners.forEach(fn => fn(get()));
    },
    subscribe(fn) { listeners.push(fn); },
    // Same player in any version (e.g. Silver + TOTS) can only appear once in the XI.
    // Returns true if `id` clashes with a player in a slot other than `exceptSlot`.
    conflicts(id, exceptSlot = -1) {
      const name = nameOf(id);
      return state.slots.some((s, j) => s && j !== exceptSlot && (s === id || nameOf(s) === name));
    },
    isInSquad(id) { return this.conflicts(id); },
    setPlayer(i, id) {
      if (id && !allowed(id)) return false;          // real squad: must own the card
      if (id && this.conflicts(id, i)) return false; // no duplicates
      state.slots[i] = id; emit(); return true;
    },
    remove(i) { state.slots[i] = null; emit(); },
    swap(a, b) {
      [state.slots[a], state.slots[b]] = [state.slots[b], state.slots[a]]; emit();
    },
    clear() { state.slots = Array(11).fill(null); emit(); },
    setFormation(name) {
      if (!FUT.formations[name]) return;
      state.formation = name; emit();
    }
  };
};

FUT.store = FUT.createSquadStore({ key: "fut-squad-v1", kind: "real", ownedOnly: true });
FUT.fantasyStore = FUT.createSquadStore({ key: "fut-fantasy-v1", kind: "fantasy", ownedOnly: false });
