/*
 * MODE: ADMIN (only visible to logged-in accounts with is_admin = true)
 * Pick a player, add/remove coins, choose any cards, add a note, send.
 * Runs through the database functions in supabase/admin-gifts.sql, which
 * refuse anyone who isn't an admin.
 */
window.FUT = window.FUT || {};
FUT.modes = FUT.modes || [];

FUT.modes.push({
  id: "admin",
  label: "Admin",
  visible: () => FUT.cloud.isCloud() && FUT.cloud.isAdmin(),
  mount(container) {
    const { el, esc } = FUT.card;
    const fmt = FUT.wallet.format;
    const playerName = id => (FUT.players.find(p => p.id === id) || { name: id }).name;

    let players = [];   // accounts
    let selected = null;
    let basket = [];    // player ids to give (repeats allowed)

    container.innerHTML = `
      <section class="admin">
        <header class="admin-head">
          <div><h2>Admin</h2><p class="muted">Send coins and cards to any player. They'll get a gift popup next time they open the site.</p></div>
          <button class="btn btn-sm" type="button" data-refresh>Refresh</button>
        </header>
        <div class="admin-grid">
          <aside class="adm-players">
            <input type="search" placeholder="Search club or email…" aria-label="Search players" data-psearch>
            <div class="adm-list" data-plist><p class="muted">Loading players…</p></div>
          </aside>
          <div class="adm-send" data-send><p class="muted adm-empty">← Pick a player to send them something.</p></div>
        </div>
        <section class="adm-log">
          <h3>Recent gifts</h3>
          <div data-log><p class="muted">Loading…</p></div>
        </section>
      </section>`;

    const listEl = container.querySelector("[data-plist]");
    const sendEl = container.querySelector("[data-send]");
    const logEl = container.querySelector("[data-log]");
    const psearch = container.querySelector("[data-psearch]");

    /* ---------- players list ---------- */
    async function loadPlayers() {
      try {
        players = await FUT.cloud.adminListPlayers();
        if (selected) selected = players.find(p => p.id === selected.id) || null;
        renderList(); renderSend();
      } catch (e) {
        listEl.innerHTML = `<p class="auth-error">Couldn't load players: ${esc(e.message || e)}. Has supabase/admin-gifts.sql been run?</p>`;
      }
    }
    function renderList() {
      const q = psearch.value.trim().toLowerCase();
      const me = FUT.cloud.user && FUT.cloud.user.id;
      const list = players.filter(p => !q || (p.club_name + " " + p.email).toLowerCase().includes(q));
      listEl.innerHTML = list.length ? "" : `<p class="muted">No players found.</p>`;
      list.forEach(p => {
        const b = el("button", "adm-player" + (selected && selected.id === p.id ? " is-sel" : ""));
        b.type = "button";
        b.innerHTML = `<span class="adm-pname"><b>${esc(p.club_name)}</b>${p.id === me ? ' <span class="tag">You</span>' : ""}${p.is_admin ? ' <span class="tag tag-current">Admin</span>' : ""}</span>
          <small>${esc(p.email || "")}</small>
          <small class="adm-stats"><i class="coin"></i>${fmt(p.coins)} · ${p.cards} card${p.cards == 1 ? "" : "s"}</small>`;
        b.addEventListener("click", () => { selected = p; basket = []; renderList(); renderSend(); });
        listEl.appendChild(b);
      });
    }
    psearch.addEventListener("input", renderList);

    /* ---------- send panel ---------- */
    function renderSend() {
      if (!selected) { sendEl.innerHTML = `<p class="muted adm-empty">← Pick a player to send them something.</p>`; return; }
      const p = selected;
      sendEl.innerHTML = `
        <div class="adm-target">
          <h3>${esc(p.club_name)}</h3>
          <p class="muted">${esc(p.email || "")} · <i class="coin"></i>${fmt(p.coins)} · ${p.cards} cards</p>
        </div>
        <fieldset class="adm-field">
          <legend>Coins</legend>
          <div class="adm-coins">
            <input type="number" step="100" value="0" aria-label="Coins to add (negative to take away)" data-coins>
            ${[1000, 5000, 10000, -1000].map(n => `<button class="btn btn-sm" type="button" data-addc="${n}">${n > 0 ? "+" : "−"}${fmt(Math.abs(n))}</button>`).join("")}
          </div>
          <p class="muted adm-hint">Use a negative number to take coins away (never below 0).</p>
        </fieldset>
        <fieldset class="adm-field">
          <legend>Cards</legend>
          <div class="adm-card-search">
            <input type="search" placeholder="Search any player in the database…" aria-label="Search cards to give" data-csearch>
          </div>
          <div class="adm-results" data-results></div>
          <div class="adm-basket" data-basket></div>
        </fieldset>
        <fieldset class="adm-field">
          <legend>Note <span class="muted">(optional)</span></legend>
          <input type="text" maxlength="140" placeholder="e.g. Tournament winner! 🏆" aria-label="Note" data-note>
        </fieldset>
        <div class="adm-actions">
          <button class="btn btn-primary" type="button" data-sendbtn>Send gift</button>
          <p class="adm-msg" role="status" data-msg></p>
        </div>`;

      const coinsIn = sendEl.querySelector("[data-coins]");
      sendEl.querySelectorAll("[data-addc]").forEach(b => b.addEventListener("click", () => {
        coinsIn.value = (parseInt(coinsIn.value, 10) || 0) + parseInt(b.dataset.addc, 10);
        resetConfirm();
      }));
      coinsIn.addEventListener("input", resetConfirm);
      const cs = sendEl.querySelector("[data-csearch]");
      cs.addEventListener("input", () => renderResults(cs.value));
      renderResults("");
      renderBasket();

      const sendBtn = sendEl.querySelector("[data-sendbtn]");
      const msg = sendEl.querySelector("[data-msg]");
      let armed = false;
      function resetConfirm() { armed = false; sendBtn.classList.remove("armed"); sendBtn.textContent = "Send gift"; }
      sendEl.addEventListener("input", resetConfirm);

      sendBtn.addEventListener("click", async () => {
        const coins = parseInt(coinsIn.value, 10) || 0;
        const note = sendEl.querySelector("[data-note]").value.trim();
        if (!coins && !basket.length) { msg.className = "adm-msg err"; msg.textContent = "Add some coins or cards first."; return; }
        const summary = [coins ? `${coins > 0 ? "+" : "−"}${fmt(Math.abs(coins))} coins` : "", basket.length ? `${basket.length} card${basket.length === 1 ? "" : "s"}` : ""].filter(Boolean).join(" and ");
        if (!armed) {
          armed = true; sendBtn.classList.add("armed");
          sendBtn.textContent = `Click again to send ${summary} to ${p.club_name}`;
          return;
        }
        sendBtn.disabled = true; sendBtn.textContent = "Sending…"; msg.textContent = "";
        try {
          const newBal = await FUT.cloud.adminGift(p.id, coins, basket.slice(), note || null);
          const name = p.club_name;
          basket = []; selected = null;
          await loadPlayers(); loadLog();
          selected = players.find(x => x.id === p.id) || null; renderList(); renderSend();
          const m = sendEl.querySelector("[data-msg]");
          if (m) { m.className = "adm-msg ok"; m.textContent = `Sent ${summary} to ${name}. Their balance is now ${fmt(newBal ?? 0)}.`; }
          if (FUT.cloud.user && p.id === FUT.cloud.user.id) FUT.gifts.check(); // gift to yourself
        } catch (e) {
          sendBtn.disabled = false; resetConfirm();
          msg.className = "adm-msg err"; msg.textContent = "Couldn't send: " + (e.message || e);
        }
      });
    }

    function renderResults(q) {
      const box = sendEl.querySelector("[data-results]");
      q = q.trim().toLowerCase();
      const list = FUT.players
        .filter(p => !q || [p.name, p.team, p.country, p.position, p.cardType].some(v => String(v).toLowerCase().includes(q)))
        .sort((a, b) => b.overall - a.overall)
        .slice(0, 40);
      box.innerHTML = "";
      list.forEach(p => {
        const tier = FUT.packs.tierOf(p).toLowerCase();
        const r = el("div", "adm-row");
        r.innerHTML = `<span class="adm-ovr t-${tier}">${p.overall}</span><span class="adm-pos">${esc(p.position)}</span>
          <span class="adm-name">${esc(p.name)} <small class="muted">${esc(p.cardType)} · ${esc(p.team)}</small></span>`;
        const add = el("button", "btn btn-sm", "Add");
        add.type = "button";
        add.setAttribute("aria-label", `Add ${p.name} (${p.overall} ${p.cardType})`);
        add.addEventListener("click", () => { basket.push(p.id); renderBasket(); });
        r.appendChild(add);
        box.appendChild(r);
      });
      if (!list.length) box.innerHTML = `<p class="muted">No players match.</p>`;
    }

    function renderBasket() {
      const box = sendEl.querySelector("[data-basket]");
      if (!basket.length) { box.innerHTML = `<p class="muted">No cards selected.</p>`; return; }
      box.innerHTML = `<p class="adm-basket-title">${basket.length} card${basket.length === 1 ? "" : "s"} to send <button class="link-btn" type="button" data-clear>Clear</button></p>`;
      const chips = el("div", "adm-chips");
      basket.forEach((id, i) => {
        const p = FUT.players.find(x => x.id === id);
        const c = el("span", "adm-chip", `${p.overall} ${esc(p.name)}${FUT.packs.isSpecial(p) ? ` <small>${esc(p.cardType)}</small>` : ""}`);
        const x = el("button", "", "×");
        x.type = "button";
        x.setAttribute("aria-label", `Remove ${p.name}`);
        x.addEventListener("click", () => { basket.splice(i, 1); renderBasket(); });
        c.appendChild(x);
        chips.appendChild(c);
      });
      box.appendChild(chips);
      box.querySelector("[data-clear]").addEventListener("click", () => { basket = []; renderBasket(); });
    }

    /* ---------- recent gifts ---------- */
    async function loadLog() {
      try {
        const gifts = await FUT.cloud.adminRecentGifts();
        if (!gifts.length) { logEl.innerHTML = `<p class="muted">No gifts sent yet.</p>`; return; }
        const who = id => { const p = players.find(x => x.id === id); return p ? p.club_name : "Unknown"; };
        logEl.innerHTML = `<div class="scroll"><table class="adm-table">
          <thead><tr><th>When</th><th>To</th><th>Coins</th><th>Cards</th><th>Note</th><th>Seen</th></tr></thead>
          <tbody>${gifts.map(g => `<tr>
            <td>${esc(new Date(g.created_at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))}</td>
            <td>${esc(who(g.to_user))}</td>
            <td>${g.coins ? (g.coins > 0 ? "+" : "−") + fmt(Math.abs(g.coins)) : "—"}</td>
            <td>${(g.player_ids || []).length ? esc(g.player_ids.map(playerName).join(", ")) : "—"}</td>
            <td>${esc(g.message || "")}</td>
            <td>${g.seen ? "✓" : ""}</td></tr>`).join("")}</tbody></table></div>`;
      } catch (e) {
        logEl.innerHTML = `<p class="muted">Couldn't load gift history.</p>`;
      }
    }

    container.querySelector("[data-refresh]").addEventListener("click", () => { loadPlayers().then(loadLog); });
    loadPlayers().then(loadLog);
  }
});
