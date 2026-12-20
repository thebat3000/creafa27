/*
 * MODE: PACK OPENER
 * Shop (coins + one tile per pack) and the full-screen opening sequence:
 *   pack drops in → tap → top strip tears off → light burst
 *   → cards flip one by one (best last)
 *   → walkout build-up (flag, position, club crest) before a special/85+ card
 *   → summary with "Open another" / "Done".
 * Pack contents come from FUT.packs.open() (js/core/packs.js) and are added
 * to your club (FUT.club) as soon as you buy, before the animation plays.
 */
window.FUT = window.FUT || {};
FUT.modes = FUT.modes || [];

FUT.modes.push({
  id: "packs",
  label: "Pack Opener",
  mount(container) {
    const { el, esc } = FUT.card;
    const W = FUT.wallet;
    const PACKS = Object.values(FUT.packs.PACKS);
    const fmt = W.format;
    const coinTag = n => `<i class="coin"></i>${fmt(n)}`;

    /* ---------- Shop ---------- */
    container.innerHTML = `
      <section class="shop">
        <header class="shop-head">
          <h2>Store</h2>
          <div class="coins" aria-label="Coin balance"><i class="coin"></i><b data-coins></b></div>
        </header>
        ${PACKS.map(p => `
          <article class="pack-tile theme-${p.theme}" data-pack="${p.id}"${p.starter ? " hidden" : ""}>
            ${p.starter ? `<span class="pack-ribbon">Welcome gift</span>` : ""}
            <div class="pack-tile-art"><div class="pk-float">${FUT.packArt(p.theme, p.size)}</div></div>
            <div class="pack-info">
              <h3>${esc(p.name)}</h3>
              <p class="muted">${esc(p.blurb)}</p>
              <ul class="odds">
                ${Object.entries(p.odds).filter(([, v]) => v > 0).map(([t, v]) =>
                  `<li><span class="odds-dot t-${t.toLowerCase()}"></span>${t}<b>${v}%</b></li>`).join("")}
              </ul>
              <p class="odds-note muted">Odds are per card.</p>
              <button class="btn btn-primary btn-buy" data-buy="${p.id}">${p.price
                ? `<span>Buy</span><span class="price">${coinTag(p.price)}</span>`
                : `<span>Open free pack</span>`}</button>
              <p class="shop-msg" role="status"></p>
            </div>
          </article>`).join("")}
        ${FUT.cloud.isAdmin() ? `<button class="link-btn" data-reset>Reset coins to ${fmt(W.START)}</button>` : ""}
      </section>`;

    const coinsEl = container.querySelector("[data-coins]");
    function renderCoins(c) {
      coinsEl.textContent = fmt(c);
      PACKS.forEach(p => {
        const tile = container.querySelector(`[data-pack="${p.id}"]`);
        const short = c < p.price;
        tile.querySelector("[data-buy]").disabled = short;
        tile.querySelector(".shop-msg").textContent = short ? `Not enough coins (need ${fmt(p.price - c)} more).` : "";
      });
    }
    W.subscribe(renderCoins);
    renderCoins(W.get());

    // Starter pack: shown until this club has opened it
    function renderStarter() {
      PACKS.filter(p => p.starter).forEach(p => {
        container.querySelector(`[data-pack="${p.id}"]`).hidden = FUT.club.starterClaimed();
      });
    }
    FUT.club.subscribe(renderStarter);
    renderStarter();

    container.querySelectorAll("[data-buy]").forEach(b => b.addEventListener("click", () => buy(b.dataset.buy)));
    const resetBtn = container.querySelector("[data-reset]");
    if (resetBtn) resetBtn.addEventListener("click", () => W.reset());

    /* ---------- Opening stage (built once, reused) ---------- */
    const stage = el("div", "pack-stage");
    stage.hidden = true;
    stage.setAttribute("role", "dialog");
    stage.setAttribute("aria-modal", "true");
    stage.setAttribute("aria-label", "Pack opening");
    stage.innerHTML = `
      <div class="stage-rays"></div>
      <div class="stage-flash"></div>
      <div class="stage-coins"><i class="coin"></i><b data-stage-coins></b></div>
      <button class="stage-pack" type="button" aria-label="Open pack"><div class="pk"></div></button>
      <p class="stage-hint">Tap the pack to tear it open</p>
      <div class="walkout" aria-live="polite"></div>
      <div class="reveal-row"></div>
      <div class="stage-actions">
        <button class="btn" data-skip>Skip</button>
        <button class="btn btn-primary" data-again></button>
        <button class="btn" data-club>View club</button>
        <button class="btn" data-done>Done</button>
      </div>`;
    document.body.appendChild(stage);

    const packBtn = stage.querySelector(".stage-pack");
    const pk = stage.querySelector(".pk");
    const row = stage.querySelector(".reveal-row");
    const walkoutEl = stage.querySelector(".walkout");
    const raysEl = stage.querySelector(".stage-rays");
    const stageCoins = stage.querySelector("[data-stage-coins]");
    const againBtn = stage.querySelector("[data-again]");

    let run = null;      // current opening: { pack, picks, skip }
    let lastPack = null; // for "Open another"

    function renderAgain() {
      if (!lastPack) return;
      againBtn.hidden = !!lastPack.starter; // only one starter pack
      againBtn.innerHTML = `Open another · ${coinTag(lastPack.price)}`;
      againBtn.disabled = W.get() < lastPack.price;
    }
    W.subscribe(c => { stageCoins.textContent = fmt(c); renderAgain(); });
    stageCoins.textContent = fmt(W.get());

    const wait = ms => new Promise(r => setTimeout(r, run && run.skip ? 0 : ms));
    const setState = s => { stage.dataset.state = s; };

    // Jagged tear line (as clip-path polygons) a little below the top crimp
    function tearPolys() {
      const pts = [];
      for (let x = 0; x <= 100; x += 5) pts.push(`${x}% ${(10.5 + Math.random() * 3.5).toFixed(1)}%`);
      return {
        top: `polygon(0 0, 100% 0, ${pts.slice().reverse().join(", ")})`,
        body: `polygon(${pts.join(", ")}, 100% 100%, 0 100%)`
      };
    }

    function preload(picks) {
      picks.forEach(p => {
        new Image().src = p.image;
        const t = FUT.teams[p.team];
        if (t && t.crest) new Image().src = t.crest;
      });
    }

    function buy(packId) {
      const pack = FUT.packs.PACKS[packId];
      if (!pack) return;
      if (pack.starter) {
        if (FUT.club.starterClaimed()) return;
        FUT.club.claimStarter();
      } else if (!W.spend(pack.price)) return;
      lastPack = pack;
      const picks = FUT.packs.open(pack.id);
      // Cards go into your club immediately (kept even if you skip or close)
      const added = FUT.club.add(picks.map(p => p.id));
      const newIds = new Set(added.filter(a => a.isNew).map(a => a.id));
      run = { pack, picks, newIds, skip: false };
      preload(picks);
      showPack(pack);
    }

    function showPack(pack) {
      row.innerHTML = "";
      walkoutEl.innerHTML = "";
      raysEl.className = "stage-rays";
      stage.className = "pack-stage theme-" + pack.theme;
      const t = tearPolys();
      pk.innerHTML = `
        <div class="pk-piece pk-body" style="clip-path:${t.body}">${FUT.packArt(pack.theme, pack.size)}</div>
        <div class="pk-glow"></div>
        <div class="pk-piece pk-top" style="clip-path:${t.top}">${FUT.packArt(pack.theme, pack.size)}</div>`;
      renderAgain();
      stage.hidden = false;
      document.body.classList.add("modal-open");
      setState("pack");
      packBtn.disabled = false;
      setTimeout(() => packBtn.focus(), 50);
    }

    packBtn.addEventListener("click", async () => {
      if (!run || stage.dataset.state !== "pack") return;
      const r = run;
      packBtn.disabled = true;
      setState("tear");
      await wait(850);
      if (r !== run) return;
      setState("burst");
      await wait(1000);
      if (r !== run) return;
      buildRow(r.picks, r.newIds);
      setState("reveal");
      await reveal(r);
    });

    function buildRow(picks, newIds = new Set()) {
      row.innerHTML = "";
      row.dataset.count = picks.length;
      picks.forEach((p, i) => {
        const tier = FUT.packs.tierOf(p).toLowerCase();
        const slot = el("button", "rv-slot t-" + tier);
        slot.type = "button";
        slot.disabled = true;
        slot.style.setProperty("--i", i);
        slot.setAttribute("aria-label", "Unrevealed card");
        slot.innerHTML = `<div class="rv-glow"></div>
          <div class="rv-flip"><div class="rv-face rv-back"><span>27</span></div><div class="rv-face rv-front"></div></div>
          <div class="rv-cap">${newIds.has(p.id) ? '<span class="new-tag">NEW</span>' : '<span class="dup-tag">Duplicate</span>'}<b>${p.overall}</b> ${esc(p.name)}<small>${esc(p.cardType)}</small></div>`;
        slot.querySelector(".rv-front").appendChild(FUT.card.render(p));
        slot.addEventListener("click", () => FUT.viewer.open(p));
        row.appendChild(slot);
      });
    }

    function flip(i) {
      const slot = row.children[i];
      if (!slot || slot.classList.contains("flipped")) return;
      const p = run.picks[i];
      slot.classList.add("flipped");
      slot.disabled = false;
      slot.setAttribute("aria-label", `${p.name}, ${p.overall} ${p.position}, ${p.cardType}. Click to zoom in.`);
    }

    async function walkout(p) {
      const country = FUT.countries[p.country] || { flag: "#555" };
      const team = FUT.teams[p.team] || { short: "?", colors: ["#fff", "#333"] };
      const tier = FUT.packs.tierOf(p).toLowerCase();
      setState("walkout");
      raysEl.className = "stage-rays on t-" + tier;
      const badge = `<div class="wo-crest" style="background:${team.colors[1]};color:${team.colors[0]};border-color:${team.colors[0]}">${esc(team.short)}</div>`;
      const crest = team.crest ? `<img class="wo-crest-img" src="${esc(team.crest)}" alt="">` : badge;
      const steps = [
        `<div class="wo-flag" style="background:${country.flag}"></div><p>${esc(p.country)}</p>`,
        `<div class="wo-pos">${esc(p.position)}</div>`,
        `${crest}<p>${esc(p.team)}</p>`
      ];
      for (const html of steps) {
        if (run.skip) break;
        walkoutEl.innerHTML = `<div class="wo-step">${html}</div>`;
        const img = walkoutEl.querySelector(".wo-crest-img");
        if (img) img.onerror = () => { img.outerHTML = badge; }; // crest file missing → plain badge
        await wait(1150);
      }
      walkoutEl.innerHTML = "";
      setState("reveal");
    }

    async function reveal(r) {
      const n = r.picks.length;
      await wait(450);
      for (let i = 0; i < n; i++) {
        if (r.skip || r !== run) break;
        const last = i === n - 1;
        if (last && FUT.packs.isWalkout(r.picks[i])) { await walkout(r.picks[i]); await wait(150); }
        if (r !== run) return;
        flip(i);
        if (last) row.children[i].classList.add("best");
        await wait(last ? 900 : 850);
      }
      finish(r);
    }

    function finish(r) {
      if (r !== run) return;
      if (!row.children.length) buildRow(r.picks, r.newIds);
      walkoutEl.innerHTML = "";
      r.picks.forEach((_, i) => flip(i));
      if (row.lastElementChild) row.lastElementChild.classList.add("best");
      setState("done");
      stage.querySelector("[data-done]").focus();
    }

    stage.querySelector("[data-skip]").addEventListener("click", () => {
      if (!run) return;
      run.skip = true;
      if (stage.dataset.state === "pack") packBtn.click();
    });
    againBtn.addEventListener("click", () => lastPack && buy(lastPack.id));
    stage.querySelector("[data-done]").addEventListener("click", close);
    stage.querySelector("[data-club]").addEventListener("click", () => { close(); location.hash = "club"; });
    document.addEventListener("keydown", e => {
      if (!stage.hidden && e.key === "Escape" && stage.dataset.state === "done") close();
    });

    function close() {
      stage.hidden = true;
      run = null;
      document.body.classList.remove("modal-open");
      const b = lastPack && container.querySelector(`[data-buy="${lastPack.id}"]`);
      if (b) b.focus();
    }
  }
});
