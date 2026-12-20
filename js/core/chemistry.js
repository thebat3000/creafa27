/*
 * CHEMISTRY & RATING — FIFA-style link chemistry (pure functions, no DOM)
 *
 * 1. LINKS: each formation lists which slots are neighbours (FUT.formationLinks).
 *      green  = same team
 *      orange = same country (different team)
 *      red    = nothing in common
 * 2. POSITION: exact = green, related (FUT.RELATED_POSITIONS) = orange, else red.
 * 3. PLAYER CHEM (0–10):
 *      linkScore = average of the player's links to filled slots (green 1, orange 0.5, red 0)
 *      base      = 3 + 7 × linkScore          (all red 3 … all green 10)
 *      chem      = round(base × position factor)   (exact 1, related 0.75, wrong 0.35)
 *    A player with no filled neighbours counts as linkScore 0.
 * 4. TEAM CHEM = sum of player chem, capped at 100.
 * Tweak the numbers in FUT.CHEM_RULES.
 */
window.FUT = window.FUT || {};

FUT.CHEM_RULES = {
  linkValue: { green: 1, orange: 0.5, red: 0 },
  base: { min: 3, range: 7 },                     // chem = min + range × linkScore
  positionFactor: { exact: 1, related: 0.75, wrong: 0.35 },
  maxPerPlayer: 10,
  teamMax: 100
};

FUT.chemistry = (function () {
  const R = FUT.CHEM_RULES;

  function linkColor(a, b) {
    if (!a || !b) return "empty";
    if (a.team === b.team) return "green";
    if (a.country === b.country) return "orange";
    return "red";
  }

  function positionFit(playerPos, slotPos) {
    if (playerPos === slotPos) return "exact";
    if ((FUT.RELATED_POSITIONS[slotPos] || []).includes(playerPos)) return "related";
    return "wrong";
  }

  /** squad: array of 11 players-or-null; formation: name in FUT.formations */
  function calculate(squad, formation) {
    const slots = FUT.formations[formation];
    const pairs = FUT.formationLinks[formation] || [];
    const links = pairs.map(([a, b]) => ({ a, b, color: linkColor(squad[a], squad[b]) }));

    const perSlot = squad.map((p, i) => {
      if (!p) return null;
      const mine = links.filter(l => (l.a === i || l.b === i) && l.color !== "empty");
      const linkScore = mine.length ? mine.reduce((s, l) => s + R.linkValue[l.color], 0) / mine.length : 0;
      const fit = positionFit(p.position, slots[i].pos);
      const base = R.base.min + R.base.range * linkScore;
      const chem = Math.max(0, Math.min(R.maxPerPlayer, Math.round(base * R.positionFactor[fit])));
      return {
        chem, fit, linkScore,
        green: mine.filter(l => l.color === "green").length,
        orange: mine.filter(l => l.color === "orange").length,
        red: mine.filter(l => l.color === "red").length
      };
    });

    const raw = perSlot.reduce((s, c) => s + (c ? c.chem : 0), 0);
    const count = c => links.filter(l => l.color === c).length;
    return {
      perSlot, links,
      total: Math.min(R.teamMax, raw),
      max: R.teamMax,
      counts: { green: count("green"), orange: count("orange"), red: count("red") }
    };
  }

  function rating(squad) {
    const active = squad.filter(Boolean);
    if (!active.length) return 0;
    return Math.round(active.reduce((s, p) => s + p.overall, 0) / active.length);
  }

  return { calculate, rating, linkColor, positionFit };
})();
