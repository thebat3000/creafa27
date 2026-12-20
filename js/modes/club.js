/*
 * MODE: MY CLUB
 * Every card you own (FUT.club), sortable by newest or highest OVR, with search.
 * Duplicates show as one card with a ×N badge. Admin tools for testing at the bottom.
 */
window.FUT = window.FUT || {};
FUT.modes = FUT.modes || [];

FUT.modes.push({
  id: "club",
  label: "My Club",
  mount(container) {
    const { el, esc } = FUT.card;
    const SORTS = {
      newest: { label: "Newest obtained", fn: (a, b) => b.lastAt - a.lastAt },
      ovr:    { label: "Highest OVR",     fn: (a, b) => b.player.overall - a.player.overall || b.lastAt - a.lastAt }
    };
    let sort = "newest";
    try { if (SORTS[localStorage.getItem("fut-club-sort")]) sort = localStorage.getItem("fut-club-sort"); } catch (e) {}

    container.innerHTML = `
      <section class="club">
        <header class="club-head">
          <div class="club-title">
            <div class="club-name-row" data-name-view>
              <h2 data-club-name></h2>
              <button class="icon-btn rename-btn" type="button" data-rename aria-label="Rename your club" title="Rename your club">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>
              </button>
            </div>
            <form class="club-name-form" data-name-form hidden>
              <label class="sr-only" for="club-name-input">Club name</label>
              <input id="club-name-input" type="text" maxlength="${FUT.club.NAME_MAX}" autocomplete="off" spellcheck="false">
              <button class="btn btn-primary" type="submit">Save</button>
              <button class="btn" type="button" data-name-cancel>Cancel</button>
              <span class="name-count muted" data-name-count></span>
            </form>
            <p class="muted club-stats" data-stats></p>
          </div>
          <div class="club-controls">
            <input type="search" placeholder="Search your cards…" aria-label="Search your cards" data-search>
            <label class="sort-field">
              <span>Sort</span>
              <select data-sort aria-label="Sort cards">
                ${Object.entries(SORTS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
              </select>
            </label>
          </div>
        </header>
        <div class="club-grid" data-grid></div>

        <section class="admin-box" aria-label="Admin tools"${FUT.cloud.isAdmin() ? "" : " hidden"}>
          <h3>Admin · testing only</h3>
          <p class="muted">These change your saved data in this browser. Click twice to confirm.</p>
          <div class="admin-actions">
            <button class="btn btn-danger" data-admin="reset">Remove all owned cards</button>
            <button class="btn" data-admin="all">Give me every card</button>
            <button class="btn" data-admin="coins">Reset coins to ${FUT.wallet.format(FUT.wallet.START)}</button>
            <button class="btn" data-admin="starter">Give back the starter pack</button>
          </div>
          <p class="admin-msg" role="status" data-admin-msg></p>
        </section>
      </section>`;

    const grid = container.querySelector("[data-grid]");
    const stats = container.querySelector("[data-stats]");
    const search = container.querySelector("[data-search]");
    const sortSel = container.querySelector("[data-sort]");
    sortSel.value = sort;
    sortSel.addEventListener("change", () => {
      sort = sortSel.value;
      try { localStorage.setItem("fut-club-sort", sort); } catch (e) {}
      render();
    });
    search.addEventListener("input", render);

    /* --- Club name --- */
    const nameView = container.querySelector("[data-name-view]");
    const nameEl = container.querySelector("[data-club-name]");
    const form = container.querySelector("[data-name-form]");
    const input = form.querySelector("input");
    const counter = container.querySelector("[data-name-count]");
    const renameBtn = container.querySelector("[data-rename]");
    const updateCount = () => { counter.textContent = `${input.value.length}/${FUT.club.NAME_MAX}`; };
    function startRename() {
      input.value = FUT.club.hasCustomName() ? FUT.club.getName() : "";
      input.placeholder = "e.g. Bunnica Bandits FC";
      nameView.hidden = true; form.hidden = false;
      updateCount(); input.focus(); input.select();
    }
    function stopRename() { form.hidden = true; nameView.hidden = false; renameBtn.focus(); }
    renameBtn.addEventListener("click", startRename);
    nameEl.addEventListener("dblclick", startRename);
    input.addEventListener("input", updateCount);
    input.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); stopRename(); } });
    form.addEventListener("submit", e => { e.preventDefault(); FUT.club.setName(input.value); stopRename(); });
    container.querySelector("[data-name-cancel]").addEventListener("click", stopRename);

    function render() {
      nameEl.textContent = FUT.club.getName();
      const all = FUT.club.list();
      const total = FUT.club.size();
      stats.textContent = total
        ? `${total} card${total === 1 ? "" : "s"} · ${all.length} of ${FUT.players.length} players collected`
        : `0 of ${FUT.players.length} players collected`;

      const q = search.value.trim().toLowerCase();
      const list = all
        .filter(e => !q || [e.player.name, e.player.team, e.player.country, e.player.position, e.player.cardType]
          .some(v => String(v).toLowerCase().includes(q)))
        .sort(SORTS[sort].fn);

      grid.innerHTML = "";
      if (!all.length) {
        const empty = el("div", "club-empty", `
          <div class="pk-float">${FUT.packArt("gold")}</div>
          <h3>Your club is empty</h3>
          <p class="muted">${FUT.club.starterClaimed() ? "Open packs in the Store." : "Your <b>free starter pack</b> is waiting in the Store."} Every card you pull lands here and can go in your squad.</p>`);
        const go = el("button", "btn btn-primary", FUT.club.starterClaimed() ? "Go to the Store" : "Open my free starter pack");
        go.type = "button";
        go.addEventListener("click", () => { location.hash = "packs"; });
        empty.appendChild(go);
        grid.appendChild(empty);
        return;
      }
      if (!list.length) { grid.appendChild(el("p", "empty-note", "No cards match your search.")); return; }

      const recent = Date.now() - 10 * 60 * 1000; // pulled in the last 10 minutes
      list.forEach(e => {
        const p = e.player;
        const inXI = FUT.store.isInSquad(p.id) && FUT.store.get().squad.some(q => q && q.id === p.id);
        const item = el("button", "club-card");
        item.type = "button";
        item.setAttribute("aria-label", `${p.name}, ${p.overall} ${p.position}, ${p.cardType}${e.count > 1 ? `, you own ${e.count}` : ""}. Click to zoom in.`);
        item.appendChild(FUT.card.render(p));
        const tags = [
          e.count > 1 ? `<span class="cc-tag cc-count">×${e.count}</span>` : "",
          inXI ? `<span class="cc-tag cc-xi">In XI</span>` : "",
          e.lastAt > recent ? `<span class="cc-tag cc-new">New</span>` : ""
        ].join("");
        if (tags) item.appendChild(el("div", "cc-tags", tags));
        item.appendChild(el("div", "cc-cap", `<b>${p.overall}</b> ${esc(p.name)}<small>${esc(p.position)} · ${esc(p.cardType)}</small>`));
        item.addEventListener("click", () => FUT.viewer.open(p, []));
        grid.appendChild(item);
      });
    }

    // Admin: click once to arm, again within 4s to run
    const msg = container.querySelector("[data-admin-msg]");
    const ACTIONS = {
      reset: { confirm: "Click again to remove every card", run: () => FUT.club.reset(), done: "All owned cards removed. Your squad has been emptied too." },
      all:   { confirm: "Click again to add every card",    run: () => FUT.club.giveAll(), done: "Every player added to your club." },
      starter: { confirm: "Click again to give it back", run: () => FUT.club.resetStarter(), done: "The free starter pack is back in the Store." },
      coins: { confirm: "Click again to reset coins",       run: () => FUT.wallet.reset(), done: `Coins reset to ${FUT.wallet.format(FUT.wallet.START)}.` }
    };
    container.querySelectorAll("[data-admin]").forEach(btn => {
      const a = ACTIONS[btn.dataset.admin];
      const label = btn.textContent;
      let timer = null;
      btn.addEventListener("click", () => {
        if (!btn.classList.contains("armed")) {
          btn.classList.add("armed"); btn.textContent = a.confirm;
          timer = setTimeout(() => { btn.classList.remove("armed"); btn.textContent = label; }, 4000);
          return;
        }
        clearTimeout(timer);
        btn.classList.remove("armed"); btn.textContent = label;
        a.run();
        msg.textContent = a.done;
      });
    });

    FUT.club.subscribe(render);
    FUT.store.subscribe(render);
    render();
  }
});
