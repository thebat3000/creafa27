/*
 * APP SHELL
 * Builds the tab bar from FUT.modes and mounts each mode lazily on first visit.
 * To add a mode: create js/modes/<name>.js that pushes { id, label, mount(el) }
 * onto FUT.modes, and add a <script> tag for it in index.html.
 * Waits for FUT.auth.start() (log in or guest) before building anything.
 */
(async function () {
  const tabs = document.querySelector("[data-tabs]");
  const main = document.querySelector("[data-main]");
  const mounted = {};

  function show(id) {
    FUT.modes.forEach(m => {
      let view = mounted[m.id];
      if (m.id === id && !view) {
        view = mounted[m.id] = document.createElement("div");
        view.className = "mode-view";
        main.appendChild(view);
        m.mount(view);
      }
      if (view) view.hidden = m.id !== id;
    });
    tabs.querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", b.dataset.mode === id));
    if (location.hash.slice(1) !== id) history.replaceState(null, "", "#" + id);
  }

  try {
    await FUT.auth.start();
  } catch (err) {
    console.error(err);
    FUT.cloud.useGuest();
  }
  document.body.classList.remove("booting");

  // Some tabs are only for certain accounts (e.g. Admin)
  FUT.modes = FUT.modes.filter(m => !m.visible || m.visible());

  FUT.modes.forEach(m => {
    const b = document.createElement("button");
    b.type = "button";
    b.role = "tab";
    b.dataset.mode = m.id;
    b.innerHTML = m.label + (m.badge ? ` <span class="badge">${m.badge}</span>` : "");
    b.addEventListener("click", () => show(m.id));
    tabs.appendChild(b);
  });

  window.addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (FUT.modes.some(m => m.id === id)) show(id);
  });

  const initial = FUT.modes.find(m => m.id === location.hash.slice(1)) ? location.hash.slice(1) : FUT.modes[0].id;
  show(initial);

  // Logged-in players: watch for gifts from the admin
  if (FUT.cloud.isCloud()) FUT.gifts.start();
})();
