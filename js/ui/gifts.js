/*
 * GIFT POPUP
 * When an admin sends you coins/cards, they're already in your account; this
 * loads them into the page and shows a "You got a gift" popup.
 * Checks on start, every minute, and when you come back to the tab.
 */
window.FUT = window.FUT || {};

FUT.gifts = (function () {
  const { el, esc } = FUT.card;
  let busy = false;
  let started = false;

  async function reloadClubAndCoins() {
    const data = await FUT.cloud.loadAll();
    FUT.wallet.hydrate(data.profile.coins);
    FUT.club.hydrate({ cards: data.cards, clubName: data.profile.club_name, starterClaimed: data.profile.starter_claimed });
  }

  function show(gifts) {
    const coins = gifts.reduce((s, g) => s + g.coins, 0);
    const ids = gifts.flatMap(g => g.player_ids || []);
    const players = ids.map(id => FUT.players.find(p => p.id === id)).filter(Boolean);
    const notes = gifts.map(g => g.message).filter(Boolean);
    const fmt = FUT.wallet.format;

    return new Promise(resolve => {
      const box = el("div", "modal-backdrop gift-backdrop");
      box.innerHTML = `
        <div class="modal gift-modal" role="dialog" aria-modal="true" aria-labelledby="gift-title">
          <div class="gift-burst" aria-hidden="true"></div>
          <h2 id="gift-title">🎁 You got a gift!</h2>
          <p class="muted">From the CREAFA 27 admin${gifts.length > 1 ? ` · ${gifts.length} gifts` : ""}</p>
          ${notes.length ? `<blockquote class="gift-note">${notes.map(esc).join("<br>")}</blockquote>` : ""}
          ${coins ? `<p class="gift-coins ${coins < 0 ? "neg" : ""}"><i class="coin"></i>${coins > 0 ? "+" : "−"}${fmt(Math.abs(coins))} coins</p>` : ""}
          ${players.length ? `<p class="gift-sub">${players.length} card${players.length === 1 ? "" : "s"} added to your club</p><div class="gift-cards"></div>` : ""}
          <button class="btn btn-primary" type="button" data-ok>Collect</button>
        </div>`;
      const grid = box.querySelector(".gift-cards");
      players.forEach(p => {
        const b = el("button", "gift-card");
        b.type = "button";
        b.setAttribute("aria-label", `${p.name}, ${p.overall} ${p.position}. Zoom in.`);
        b.appendChild(FUT.card.render(p));
        b.addEventListener("click", () => FUT.viewer.open(p, []));
        grid.appendChild(b);
      });
      document.body.appendChild(box);
      document.body.classList.add("modal-open");
      const ok = box.querySelector("[data-ok]");
      ok.focus();
      ok.addEventListener("click", () => {
        box.remove();
        if (!document.querySelector(".modal-backdrop:not([hidden]), .pack-stage:not([hidden])")) document.body.classList.remove("modal-open");
        resolve();
      });
    });
  }

  async function check() {
    if (busy || !FUT.cloud.isCloud()) return;
    // Don't interrupt a pack opening; try again later
    if (document.querySelector(".pack-stage:not([hidden])")) return;
    busy = true;
    try {
      const gifts = await FUT.cloud.unseenGifts();
      if (!gifts.length) return;
      await reloadClubAndCoins();
      await FUT.cloud.markGiftsSeen(gifts.map(g => g.id));
      await show(gifts);
    } catch (e) {
      console.error("[gifts]", e);
    } finally {
      busy = false;
    }
  }

  function start() {
    if (started || !FUT.cloud.isCloud()) return;
    started = true;
    check();
    setInterval(check, 60 * 1000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  }

  return { start, check, reloadClubAndCoins };
})();
