/*
 * CLUB (inventory)
 * The cards you own, saved in this browser. Every card pulled from a pack is
 * stored as its own item { uid, id, at } so duplicates can be sold/traded later.
 *
 *   FUT.club.add(ids)  → [{ id, isNew }]   (isNew = first copy you own)
 *   FUT.club.owns(id) / count(id)
 *   FUT.club.list()    → one entry per player: { player, count, firstAt, lastAt }
 *   FUT.club.reset() / giveAll()           (admin / testing)
 *   FUT.club.getName() / setName(name)     club name (1–24 characters)
 */
window.FUT = window.FUT || {};

FUT.club = (function () {
  const KEY = "fut-club-v1";
  const NAME_KEY = "fut-club-name";
  const DEFAULT_NAME = "My Club";
  const NAME_MAX = 24;
  let name = DEFAULT_NAME;
  try { const n = localStorage.getItem(NAME_KEY); if (n && n.trim()) name = n.trim().slice(0, NAME_MAX); } catch (e) {}
  const listeners = [];
  const exists = id => FUT.players.some(p => p.id === id);
  let items = [];
  let seq = 0;

  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) items = saved.filter(it => it && exists(it.id) && Number.isFinite(it.at));
  } catch (e) {}
  seq = items.reduce((m, it) => Math.max(m, it.uid || 0), 0);

  function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} }
  function emit() { save(); listeners.forEach(fn => fn()); }

  const count = id => items.reduce((n, it) => n + (it.id === id ? 1 : 0), 0);

  return {
    subscribe(fn) { listeners.push(fn); },
    DEFAULT_NAME, NAME_MAX,
    getName: () => name,
    hasCustomName: () => name !== DEFAULT_NAME,
    setName(n) {
      const clean = String(n || "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX) || DEFAULT_NAME;
      if (clean === name) return name;
      name = clean;
      try { localStorage.setItem(NAME_KEY, name); } catch (e) {}
      listeners.forEach(fn => fn());
      return name;
    },
    owns: id => items.some(it => it.id === id),
    count,
    size: () => items.length,

    add(ids) {
      const now = Date.now();
      const out = ids.map((id, k) => {
        const isNew = !items.some(it => it.id === id);
        items.push({ uid: ++seq, id, at: now + k }); // +k keeps pack order for "newest"
        return { id, isNew };
      });
      emit();
      return out;
    },

    list() {
      const byId = new Map();
      items.forEach(it => {
        const e = byId.get(it.id);
        if (e) { e.count++; e.firstAt = Math.min(e.firstAt, it.at); e.lastAt = Math.max(e.lastAt, it.at); }
        else byId.set(it.id, { player: FUT.players.find(p => p.id === it.id), count: 1, firstAt: it.at, lastAt: it.at });
      });
      return [...byId.values()];
    },

    reset() { items = []; emit(); },

    giveAll() {
      const now = Date.now();
      FUT.players.forEach((p, k) => { if (!count(p.id)) items.push({ uid: ++seq, id: p.id, at: now + k }); });
      emit();
    }
  };
})();
