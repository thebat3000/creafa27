/*
 * WALLET
 * Coin balance, saved in this browser. Later: earn coins, sell cards, etc.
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

  function save() { try { localStorage.setItem(KEY, String(coins)); } catch (e) {} }
  function emit() { save(); listeners.forEach(fn => fn(coins)); }

  return {
    START,
    get: () => coins,
    canAfford: n => coins >= n,
    spend(n) { if (coins < n) return false; coins -= n; emit(); return true; },
    add(n) { coins += n; emit(); },
    reset() { coins = START; emit(); },
    subscribe(fn) { listeners.push(fn); },
    format: n => n.toLocaleString("en-US")
  };
})();
