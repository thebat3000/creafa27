/*
 * CARD VIEWER (zoom)
 * FUT.viewer.open(player, actions) shows the card large, with its details and
 * optional action buttons: [{ label, kind: "primary"|"danger"|"", onClick }].
 * Stacks above the picker, so it can be opened from there too.
 * Reusable later for the pack opener's reveal screen.
 */
window.FUT = window.FUT || {};

FUT.viewer = (function () {
  const { el, esc } = FUT.card;
  const STAT_NAMES = {
    pac: "Pace", sho: "Shooting", pas: "Passing", dri: "Dribbling", def: "Defending", phy: "Physical",
    div: "Diving", han: "Handling", kic: "Kicking", ref: "Reflexes", spe: "Speed", pos: "Positioning"
  };
  let root, stage, info, actionsEl, lastFocus;

  function build() {
    root = el("div", "viewer-backdrop");
    root.hidden = true;
    root.innerHTML = `
      <div class="viewer" role="dialog" aria-modal="true" aria-label="Card details">
        <button class="icon-btn viewer-close" data-close aria-label="Close">✕</button>
        <div class="viewer-stage"></div>
        <div class="viewer-side">
          <div class="viewer-info"></div>
          <div class="viewer-actions"></div>
        </div>
      </div>`;
    document.body.appendChild(root);
    stage = root.querySelector(".viewer-stage");
    info = root.querySelector(".viewer-info");
    actionsEl = root.querySelector(".viewer-actions");

    root.addEventListener("click", e => {
      if (e.target === root || e.target.closest("[data-close]")) close();
    });
    // Capture phase so Escape closes only the viewer, not the picker underneath
    document.addEventListener("keydown", e => {
      if (!root.hidden && e.key === "Escape") { e.stopImmediatePropagation(); close(); }
    }, true);

    // Subtle 3D tilt following the pointer
    stage.addEventListener("pointermove", e => {
      const card = stage.querySelector(".fcard");
      if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
      card.style.setProperty("--gx", (x + 0.5) * 100 + "%");
      card.style.setProperty("--gy", (y + 0.5) * 100 + "%");
    });
    stage.addEventListener("pointerleave", () => {
      const card = stage.querySelector(".fcard");
      if (card) card.style.transform = "";
    });
  }

  function open(p, actions = []) {
    if (!root) build();
    lastFocus = document.activeElement;

    stage.innerHTML = "";
    stage.appendChild(FUT.card.render(p));

    const statRows = Object.entries(p.stats).map(([k, v]) => `
      <li><span>${esc(STAT_NAMES[k] || k.toUpperCase())}</span>
        <span class="bar"><i style="width:${Math.max(0, Math.min(99, v)) / 99 * 100}%" class="${v >= 80 ? "hi" : v >= 70 ? "mid" : "lo"}"></i></span>
        <b>${v}</b></li>`).join("");

    info.innerHTML = `
      <div class="viewer-ovr"><b>${p.overall}</b><span>${esc(p.position)}</span></div>
      <h2>${esc(p.name)}</h2>
      <p class="viewer-sub"><span class="chip">${esc(p.cardType)}</span></p>
      <dl>
        <dt>Team</dt><dd>${esc(p.team)}</dd>
        <dt>Country</dt><dd>${esc(p.country)}</dd>
      </dl>
      <ul class="viewer-stats">${statRows}</ul>`;

    actionsEl.innerHTML = "";
    actions.concat([{ label: "Close", kind: "", onClick: close }]).forEach(a => {
      const b = el("button", "btn" + (a.kind ? " btn-" + a.kind : ""), esc(a.label));
      b.type = "button";
      b.addEventListener("click", a.onClick === close ? close : () => { close(); a.onClick(); });
      actionsEl.appendChild(b);
    });

    root.hidden = false;
    document.body.classList.add("modal-open");
    setTimeout(() => (actionsEl.querySelector(".btn") || root.querySelector("[data-close]")).focus(), 30);
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    // Keep scroll locked if the picker is still open underneath
    if (!document.querySelector(".modal-backdrop:not([hidden])")) document.body.classList.remove("modal-open");
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  return { open, close };
})();
