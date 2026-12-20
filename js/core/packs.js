/*
 * PACKS (logic only — no DOM)
 * FUT.packs.open(packId) → array of players, worst first, best last.
 * Later, an inventory system can take this array and add it to the club.
 */
window.FUT = window.FUT || {};

FUT.packs = (function () {
  const STANDARD = ["Bronze", "Silver", "Gold"];
  const tierOf = p => (STANDARD.includes(p.cardType) ? p.cardType : "Special");
  const isSpecial = p => tierOf(p) === "Special";

  // Odds are per card, in percent. "Special" = any non Bronze/Silver/Gold card.
  const PACKS = {
    starter: {
      id: "starter",
      name: "Starter Pack",
      theme: "starter",
      blurb: "A free welcome pack for every new club: 5 players to get your squad started. One per club.",
      price: 0,
      size: 5,
      starter: true,
      odds: { Bronze: 40, Silver: 40, Gold: 17, Special: 3 }
    },
    creafa: {
      id: "creafa",
      name: "CREAFA Pack",
      theme: "gold",
      blurb: "3 random players from the CREAFA database. Best card revealed last.",
      price: 1000,
      size: 3,
      odds: { Bronze: 50, Silver: 35, Gold: 12, Special: 3 }
    },
    christmas: {
      id: "christmas",
      name: "Christmas Special Pack",
      theme: "christmas",
      blurb: "Festive limited pack: no Bronze, mostly Gold, and a big boost to special cards.",
      price: 5000,
      size: 3,
      odds: { Bronze: 0, Silver: 15, Gold: 60, Special: 25 }
    }
  };

  // Walkout: best card is special or rated this high
  const WALKOUT_MIN_OVR = 85;

  function rollTier(odds) {
    const total = Object.values(odds).reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (const [tier, w] of Object.entries(odds)) { if ((r -= w) < 0) return tier; }
    return Object.keys(odds)[0];
  }

  // Ranking used for reveal order: specials beat standard cards of similar rating
  const score = p => p.overall + (isSpecial(p) ? 6 : 0);

  function open(packId = "creafa", pool = FUT.players) {
    const pack = PACKS[packId];
    if (!pack) throw new Error("Unknown pack: " + packId);
    const picked = [];
    for (let i = 0; i < pack.size; i++) {
      const left = pool.filter(p => !picked.includes(p));
      if (!left.length) break;
      const tier = rollTier(pack.odds);
      const ofTier = left.filter(p => tierOf(p) === tier);
      const from = ofTier.length ? ofTier : left; // tier empty → any card
      picked.push(from[Math.floor(Math.random() * from.length)]);
    }
    return picked.sort((a, b) => score(a) - score(b));
  }

  const isWalkout = p => isSpecial(p) || p.overall >= WALKOUT_MIN_OVR;

  return { PACKS, open, tierOf, isSpecial, isWalkout, WALKOUT_MIN_OVR };
})();
