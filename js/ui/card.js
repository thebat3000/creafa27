/*
 * CARD RENDERER
 * FUT.card.render(player) → element showing the player's card image.
 * If the image is missing (not uploaded yet / wrong filename), it swaps in a
 * generated card built from the player's data so the app never shows a broken image.
 */
window.FUT = window.FUT || {};

FUT.card = (function () {
  const OUTFIELD = ["pac", "sho", "pas", "dri", "def", "phy"];
  const KEEPER = ["div", "han", "kic", "ref", "spe", "pos"];

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function tierClass(type) {
    const t = (type || "").toLowerCase();
    return ["bronze", "silver", "gold"].includes(t) ? "tier-" + t : "tier-special";
  }

  function generated(p) {
    const keys = p.position === "GK" ? KEEPER : OUTFIELD;
    const team = FUT.teams[p.team] || { short: (p.team || "?").slice(0, 3).toUpperCase(), colors: ["#888", "#222"] };
    const country = FUT.countries[p.country] || { short: (p.country || "?").slice(0, 3).toUpperCase(), flag: "#666" };
    const lastName = p.name.split(" ").slice(-1)[0];

    const card = el("div", "gen-card " + tierClass(p.cardType));
    card.innerHTML = `
      <div class="gc-top">
        <div class="gc-ovr">${p.overall}</div>
        <div class="gc-pos">${esc(p.position)}</div>
        <div class="gc-flag" style="background:${country.flag}" title="${esc(p.country)}"></div>
        <div class="gc-crest" style="background:${team.colors[1]};color:${team.colors[0]};border-color:${team.colors[0]}" title="${esc(p.team)}">${esc(team.short)}</div>
      </div>
      <div class="gc-silhouette"></div>
      <div class="gc-name">${esc(lastName)}</div>
      <div class="gc-stats">${keys.map(k => `<span><b>${p.stats[k] ?? "–"}</b>${k.toUpperCase()}</span>`).join("")}</div>`;
    return card;
  }

  function render(p) {
    const wrap = el("div", "fcard");
    wrap.dataset.id = p.id;
    if (p.image) {
      const img = new Image();
      img.alt = `${p.name} — ${p.overall} ${p.position}`;
      img.draggable = false;
      img.loading = "lazy";
      // Try the given path, then the same name with other common extensions,
      // then fall back to a generated card.
      const base = p.image.replace(/\.[a-z0-9]+$/i, "");
      const tries = [p.image, ...[".png", ".PNG", ".jpg", ".JPG", ".jpeg", ".webp"].map(x => base + x)]
        .filter((v, i, a) => a.indexOf(v) === i);
      let n = 0;
      img.onerror = () => {
        if (++n < tries.length) img.src = tries[n];
        else { wrap.classList.remove("has-img"); img.replaceWith(generated(p)); }
      };
      img.src = tries[0];
      wrap.classList.add("has-img");
      wrap.appendChild(img);
    } else {
      wrap.appendChild(generated(p));
    }
    return wrap;
  }

  return { render, el, esc };
})();
