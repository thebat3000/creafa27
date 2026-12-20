/*
 * MODES: SQUAD BUILDER + FANTASY LINEUP
 * Same pitch, chemistry and formations, built from one factory:
 *   Squad Builder  — FUT.store, only cards you own
 *   Fantasy Lineup — FUT.fantasyStore, any player in the database (saved separately)
 */
window.FUT = window.FUT || {};
FUT.modes = FUT.modes || [];

FUT.makeSquadMode = ({ id, label, store, intro }) => ({
  id,
  label,
  mount(container) {
    const { el, esc } = FUT.card;

    container.innerHTML = `
      ${intro ? `<p class="mode-intro">${intro}</p>` : ""}
      <div class="builder">
        <section class="pitch-wrap">
          <div class="pitch" aria-label="Pitch">
            <div class="pitch-lines">
              <div class="halfway"></div><div class="centre-circle"></div><div class="centre-spot"></div>
              <div class="box box-top"></div><div class="six six-top"></div>
              <div class="box box-bottom"></div><div class="six six-bottom"></div>
            </div>
            <svg class="chem-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
            <div class="slots"></div>
          </div>
          <p class="hint">Click an empty slot to add a player · click a card to zoom in, replace or remove · drag cards to swap</p>
        </section>

        <aside class="panel">
          ${store === FUT.store ? `<div class="panel-club"><span>Club</span><b data-panel-club></b></div>` : ""}
          <div class="stat-tiles">
            <div class="tile"><span class="tile-label">Rating</span><span class="tile-value" data-rating>0</span></div>
            <div class="tile"><span class="tile-label">Chemistry</span><span class="tile-value"><span data-chem>0</span><small>/100</small></span></div>
          </div>
          <div class="chem-bar"><div data-chem-bar></div></div>

          <label class="field">
            <span>Formation</span>
            <select data-formation>${Object.keys(FUT.formations).map(f => `<option>${f}</option>`).join("")}</select>
          </label>

          <div class="panel-section">
            <h3>Links</h3>
            <div data-links class="links"><p class="muted">Add players to see how they link.</p></div>
          </div>

          <div class="panel-section rules">
            <h3>How chemistry works</h3>
            <p class="legend"><span><i class="ln green"></i> Same team</span><span><i class="ln orange"></i> Same country</span><span><i class="ln red"></i> No link</span></p>
            <p>Players only link to their neighbours in the formation. More green links = more chemistry (0–10 each, team max 100).</p>
            <p>Position: <b class="fit-exact">exact</b> full chem, <b class="fit-related">similar</b> reduced, <b class="fit-wrong">wrong</b> heavily reduced.</p>
          </div>

          <button class="btn btn-danger btn-block" data-clear>Clear squad</button>
        </aside>
      </div>`;

    const slotsEl = container.querySelector(".slots");
    const formationSel = container.querySelector("[data-formation]");
    formationSel.addEventListener("change", e => store.setFormation(e.target.value));
    container.querySelector("[data-clear]").addEventListener("click", () => {
      if (store.get().squad.some(Boolean)) store.clear();
    });

    let dragFrom = null;

    const linksSvg = container.querySelector(".chem-links");
    const chemLevel = n => (n >= 7 ? "hi" : n >= 4 ? "mid" : "lo");
    function chemBadge(n) {
      return `<span class="chem-badge ${chemLevel(n)}" title="${n}/10 chemistry">${n}</span>`;
    }
    const FIT_LABEL = { exact: "", related: "Similar position", wrong: "Out of position" };

    function render({ formation, slots, squad }) {
      formationSel.value = formation;
      const chem = FUT.chemistry.calculate(squad, formation);
      linksSvg.innerHTML = chem.links.map(l => {
        const A = slots[l.a], B = slots[l.b];
        return `<line class="ln-${l.color}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>`;
      }).join("");
      const rating = FUT.chemistry.rating(squad);

      slotsEl.innerHTML = "";
      slots.forEach((s, i) => {
        const p = squad[i];
        const slot = el("button", "slot" + (p ? " filled" : ""));
        slot.type = "button";
        slot.style.left = s.x + "%";
        slot.style.top = s.y + "%";
        slot.setAttribute("aria-label", p ? `${s.pos}: ${p.name}, ${chem.perSlot[i].chem} of 10 chemistry${chem.perSlot[i].fit !== "exact" ? ", " + FIT_LABEL[chem.perSlot[i].fit].toLowerCase() : ""}. Click to view card.` : `Empty ${s.pos} slot. Click to add a player.`);

        if (p) {
          slot.appendChild(FUT.card.render(p));
          const c = chem.perSlot[i];
          slot.appendChild(el("div", "slot-meta",
            `<span class="slot-pos fit-${c.fit}" title="${c.fit === "exact" ? "" : FIT_LABEL[c.fit] + " (natural " + esc(p.position) + ")"}">${s.pos}</span>${chemBadge(c.chem)}`));
          slot.draggable = true;
        } else {
          slot.appendChild(el("div", "empty-slot", `<span class="plus">+</span><span class="slot-pos">${s.pos}</span>`));
        }

        slot.addEventListener("click", () => {
          if (!p) return FUT.picker.open(i, store);
          FUT.viewer.open(p, [
            { label: "Replace", kind: "primary", onClick: () => FUT.picker.open(i, store) },
            { label: "Remove", kind: "danger", onClick: () => store.remove(i) }
          ]);
        });
        slot.addEventListener("dragstart", e => { dragFrom = i; slot.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; });
        slot.addEventListener("dragend", () => slot.classList.remove("dragging"));
        slot.addEventListener("dragover", e => { if (dragFrom !== null) { e.preventDefault(); slot.classList.add("drop"); } });
        slot.addEventListener("dragleave", () => slot.classList.remove("drop"));
        slot.addEventListener("drop", e => {
          e.preventDefault();
          if (dragFrom !== null && dragFrom !== i) store.swap(dragFrom, i);
          dragFrom = null;
        });
        slotsEl.appendChild(slot);
      });

      container.querySelector("[data-rating]").textContent = rating || "–";
      container.querySelector("[data-chem]").textContent = chem.total;
      container.querySelector("[data-chem-bar]").style.width = (chem.total / chem.max * 100) + "%";

      const linksEl = container.querySelector("[data-links]");
      if (!squad.some(Boolean)) {
        linksEl.innerHTML = '<p class="muted">Add players to see how they link.</p>';
      } else {
        const k = chem.counts;
        const weak = slots.map((s, i) => ({ s, p: squad[i], c: chem.perSlot[i] }))
          .filter(x => x.p && x.c.chem < 7).sort((a, b) => a.c.chem - b.c.chem).slice(0, 4);
        linksEl.innerHTML = `
          <ul class="link-counts">
            <li><i class="ln green"></i>Green<b>${k.green}</b></li>
            <li><i class="ln orange"></i>Orange<b>${k.orange}</b></li>
            <li><i class="ln red"></i>Red<b>${k.red}</b></li>
          </ul>
          ${weak.length ? `<h4>Lowest chemistry</h4><ul>${weak.map(x =>
            `<li><span>${esc(x.p.name)} <span class="muted">${x.s.pos}${x.c.fit !== "exact" ? " · " + FIT_LABEL[x.c.fit].toLowerCase() : ""}</span></span><span class="pts ${chemLevel(x.c.chem)}">${x.c.chem}</span></li>`).join("")}</ul>` : ""}`;
      }
    }

    store.subscribe(render);
    render(store.get());

    const clubEl = container.querySelector("[data-panel-club]");
    if (clubEl) {
      const showName = () => { clubEl.textContent = FUT.club.getName(); };
      FUT.club.subscribe(showName);
      showName();
    }
  }
});

FUT.modes.push(FUT.makeSquadMode({ id: "squad", label: "Squad Builder", store: FUT.store }));
FUT.modes.push(FUT.makeSquadMode({
  id: "fantasy",
  label: "Fantasy Lineup",
  store: FUT.fantasyStore,
  intro: "<b>Fantasy Lineup</b> · Build a dream XI from <b>every</b> player in the database, owned or not. Saved separately from your real squad."
}));
