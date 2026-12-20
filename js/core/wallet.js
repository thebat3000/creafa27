/*
 * WALLET
 * Coin balance. Guest: saved in this browser. Logged in: saved to your account (FUT.cloud).
 */
window.FUT = window.FUT || {};

FUT.wallet = (function () {
  const KEY = "fut-coins-v1";
  const START = 10000;
  const listeners = [];
  let coins = START;

  try {
    const saved = parseInt(localStorage.getItem(KEY), 10);
    if (Number.isFinite(saved) && saved >= 0) coins = saved;
  } catch (e) {}

  function save() {
    if (FUT.cloud && FUT.cloud.isCloud()) { FUT.cloud.saveProfile({ coins }); return; }
    try { localStorage.setItem(KEY, String(coins)); } catch (e) {}
  }
  function emit() { save(); listeners.forEach(fn => fn(coins)); }

  return {
    START,
    get: () => coins,
    canAfford: n => coins >= n,
    spend(n) { if (coins < n) return false; coins -= n; emit(); return true; },
    add(n) { coins += n; emit(); },
    reset() { coins = START; emit(); },
    subscribe(fn) { listeners.push(fn); },
    // Load the balance from your account (no save back)
    hydrate(n) { coins = Math.max(0, n | 0); listeners.forEach(fn => fn(coins)); },
    format: n => n.toLocaleString("en-US")
  };
})();
