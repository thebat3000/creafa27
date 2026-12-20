/*
 * PLAYER PICKER MODAL
 * FUT.picker.open(slotIndex, store) — store defaults to FUT.store (your real
 * squad: owned cards only). Pass FUT.fantasyStore to pick from every player.
 * Opens filtered to the slot's position; search + filter by name/team/country/position,
 * blocks players already in the XI, offers Remove when the slot is filled.
 */
window.FUT = window.FUT || {};

FUT.picker = (function () {
  const { el, esc } = FUT.card;
  let root, grid, title, search, fTeam, fCountry, fPos, removeBtn, countLbl;
  let slotIndex = null;
  let store = null;
  const pool = () => (store.ownedOnly ? FUT.players.filter(p => FUT.club.owns(p.id)) : FUT.players);
  let lastFocus = null;

  function options(select, label, values) {
    select.innerHTML = `<option value="">All ${label}</option>` +
      values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
  }

  function build() {
    root = el("div", "modal-backdrop");
    root.hidden = true;
    root.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="picker-title">
        <header class="modal-head">
          <h2 id="picker-title"></h2>
          <button class="icon-btn" data-close aria-label="Close">✕</button>
        </header>
        <div class="filters">
          <input type="search" placeholder="Search player name…" aria-label="Search by name">
          <select aria-label="Filter by team"></select>
          <select aria-label="Filter by country"></select>
          <select aria-label="Filter by position"></select>
        </div>
        <div class="picker-meta"><span class="count"></span></div>
        <div class="picker-grid"></div>
        <footer class="modal-foot">
          <button class="btn btn-danger" data-remove>Remove player</button>
          <button class="btn" data-close>Cancel</button>
        </footer>
      </div>`;
    document.body.appendChild(root);

    title = root.querySelector("h2");
    search = root.querySelector("input");
    [fTeam, fCountry, fPos] = root.querySelectorAll("select");
    grid = root.querySelector(".picker-grid");
    removeBtn = root.querySelector("[data-remove]");
    countLbl = root.querySelector(".count");

    root.addEventListener("click", e => {
      if (e.target === root || e.target.closest("[data-close]")) close();
    });
    removeBtn.addEventListener("click", () => { store.remove(slotIndex); close(); });
    [search, fTeam, fCountry, fPos].forEach(n => n.addEventListener("input", renderList));
    document.addEventListener("keydown", e => { if (!root.hidden && e.key === "Escape") close(); });
  }

  function refreshFilterOptions(slotPos) {
    const cards = pool();
    const uniq = k => [...new Set(cards.map(p => p[k]))].sort();
    options(fTeam, "teams", uniq("team"));
    options(fCountry, "countries", uniq("country"));
    // Always offer the slot's own position, even if you have no cards for it yet
    const present = new Set(cards.map(p => p.position).concat(slotPos));
    options(fPos, "positions", FUT.POSITION_ORDER.filter(p => present.has(p))
      .concat([...present].filter(p => !FUT.POSITION_ORDER.includes(p))));
  }

  function renderList() {
    const { slots, squad } = store.get();
    const slotPos = slots[slotIndex].pos;
    const current = squad[slotIndex];
    const q = search.value.trim().toLowerCase();

    const owned = pool();
    const list = owned
      .filter(p => !q || p.name.toLowerCase().includes(q))
      .filter(p => !fTeam.value || p.team === fTeam.value)
      .filter(p => !fCountry.value || p.country === fCountry.value)
      .filter(p => !fPos.value || p.position === fPos.value)
      // Natural position for this slot first, then by rating
      .sort((a, b) => (b.position === slotPos) - (a.position === slotPos) || b.overall - a.overall);

    countLbl.textContent = store.ownedOnly
      ? `${list.length} of your ${owned.length} card${owned.length === 1 ? "" : "s"}`
      : `${list.length} of ${owned.length} players`;
    grid.innerHTML = "";
    if (!list.length) {
      if (!owned.length) {
        const note = el("div", "empty-note", `<p><b>You don't own any cards yet.</b><br>Open packs in the Store to build your club.</p>`);
        const go = el("button", "btn btn-primary", "Go to the Store");
        go.type = "button";
        go.addEventListener("click", () => { close(); location.hash = "packs"; });
        note.appendChild(go);
        grid.appendChild(note);
      } else {
        const posOnly = fPos.value && !q && !fTeam.value && !fCountry.value;
        const note = el("div", "empty-note", posOnly
          ? `<p>${store.ownedOnly ? "You don't own any" : "There are no"} <b>${esc(fPos.value)}</b> cards${store.ownedOnly ? " yet" : ""}.</p>`
          : `<p>${store.ownedOnly ? "None of your cards" : "No players"} match these filters.</p>`);
        const all = el("button", "btn", posOnly ? "Show all positions" : "Clear filters");
        all.type = "button";
        all.addEventListener("click", () => {
          fPos.value = "";
          if (!posOnly) { search.value = ""; fTeam.value = ""; fCountry.value = ""; }
          renderList();
        });
        note.appendChild(all);
        grid.appendChild(note);
      }
      return;
    }

    list.forEach(p => {
      const isCurrent = current && current.id === p.id;
      const taken = !isCurrent && store.conflicts(p.id, slotIndex);
      const item = el("div", "pick-item" + (taken ? " is-taken" : "") + (isCurrent ? " is-current" : ""));
      const choose = () => { store.setPlayer(slotIndex, p.id); close(); };

      const sel = el("button", "pick-select");
      sel.type = "button";
      sel.disabled = taken || isCurrent;
      sel.setAttribute("aria-label", `Pick ${p.name}`);
      sel.appendChild(FUT.card.render(p));
      sel.appendChild(el("div", "pick-info", `
        <strong>${esc(p.name)}</strong>
        <span>${p.overall} · ${esc(p.position)}${p.position === slotPos ? ' <em class="pos-match">✓ fits</em>' : ""}</span>
        <span class="muted">${esc(p.team)}</span>
        <span class="muted">${esc(p.country)}</span>
        ${taken ? `<span class="tag">${store.isInSquad(p.id) && !squad.some(q => q && q.id === p.id) ? "Other version in XI" : "In XI"}</span>` : ""}${isCurrent ? '<span class="tag tag-current">Selected</span>' : ""}${!store.ownedOnly && FUT.club.owns(p.id) ? '<span class="tag tag-owned">Owned</span>' : ""}`));
      sel.addEventListener("click", choose);

      const zoom = el("button", "pick-zoom", `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`);
      zoom.type = "button";
      zoom.title = "Zoom in on card";
      zoom.setAttribute("aria-label", `Zoom in on ${p.name}'s card`);
      zoom.addEventListener("click", () =>
        FUT.viewer.open(p, taken || isCurrent ? [] : [{ label: `Pick ${p.name.split(" ")[0]}`, kind: "primary", onClick: choose }]));

      item.append(sel, zoom);
      grid.appendChild(item);
    });
  }

  function open(i, targetStore = FUT.store) {
    if (!root) build();
    slotIndex = i;
    store = targetStore;
    lastFocus = document.activeElement;
    const { slots, squad } = store.get();
    const slotPos = slots[i].pos;
    title.textContent = squad[i] ? `Replace ${squad[i].name} (${slotPos})` : `Select player · ${slotPos}`;
    removeBtn.hidden = !squad[i];
    search.value = "";
    refreshFilterOptions(slotPos);
    fTeam.value = ""; fCountry.value = "";
    fPos.value = slotPos; // start on this slot's position
    renderList();
    root.hidden = false;
    document.body.classList.add("modal-open");
    setTimeout(() => search.focus(), 30);
  }

  function close() {
    root.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocus) lastFocus.focus();
  }

  return { open, close };
})();
