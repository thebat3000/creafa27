/*
 * AUTH SCREEN + ACCOUNT BUTTON
 * FUT.auth.start() → Promise that resolves once the player is either logged in
 * (with their club loaded from the database) or has chosen to play as a guest.
 */
window.FUT = window.FUT || {};

FUT.auth = (function () {
  const { el, esc } = FUT.card;
  const C = () => FUT.cloud;

  function friendly(err) {
    const m = String((err && (err.message || err.error_description)) || err || "").toLowerCase();
    if (m.includes("invalid login")) return "Wrong email or password.";
    if (m.includes("already registered") || m.includes("already been registered")) return "There's already an account with that email. Log in instead.";
    if (m.includes("not confirmed")) return "This account's email isn't confirmed yet. Ask the site owner to turn off \"Confirm email\" in Supabase, or confirm from your inbox.";
    if (m.includes("not authorized") || m.includes("sending") && m.includes("email")) return "Sign-up emails can't be sent. Ask the site owner to turn off \"Confirm email\" in Supabase.";
    if (m.includes("password") && (m.includes("6") || m.includes("short") || m.includes("weak"))) return "Password must be at least 6 characters.";
    if (m.includes("valid email") || m.includes("invalid email") || m.includes("email address")) return "Please enter a valid email address.";
    if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Wait a minute and try again.";
    if (m.includes("failed to fetch") || m.includes("network")) return "Can't reach the server. Check your internet connection.";
    if (m.includes("relation") && m.includes("does not exist")) return "The database isn't set up yet. Run supabase/schema.sql in the Supabase SQL Editor.";
    if (m.includes("permission denied")) return "The database is missing permissions. Run the latest supabase/schema.sql in the Supabase SQL Editor, then log in.";
    return (err && err.message) || "Something went wrong. Please try again.";
  }

  /* ---------- account button in the top bar ---------- */
  function renderAccount() {
    const bar = document.querySelector(".topbar");
    let box = bar.querySelector(".account");
    if (!box) { box = el("div", "account"); bar.appendChild(box); }
    if (C().isCloud()) {
      box.innerHTML = `
        <span class="acct-who"><b data-acct-club></b><small>${esc(C().user.email || "")}</small></span>
        <button class="btn btn-sm" type="button" data-logout>Log out</button>`;
      const club = box.querySelector("[data-acct-club]");
      const show = () => { club.textContent = FUT.club.getName(); };
      FUT.club.subscribe(show); show();
      box.querySelector("[data-logout]").addEventListener("click", () => C().signOut());
    } else {
      box.innerHTML = `
        <span class="acct-who"><b>Guest</b><small>Saved on this device only</small></span>
        ${C().available() ? `<button class="btn btn-sm btn-primary" type="button" data-login>Log in / Sign up</button>` : ""}`;
      const b = box.querySelector("[data-login]");
      if (b) b.addEventListener("click", () => { try { sessionStorage.setItem("creafa-show-login", "1"); } catch (e) {} location.reload(); });
    }
  }

  /* ---------- load the logged-in player's data into the app ---------- */
  async function loadCloud() {
    const data = await C().loadAll();
    FUT.wallet.hydrate(data.profile.coins);
    FUT.club.hydrate({ cards: data.cards, clubName: data.profile.club_name, starterClaimed: data.profile.starter_claimed });
    FUT.store.hydrate(data.squads.real);
    FUT.fantasyStore.hydrate(data.squads.fantasy);
    C().setReady(true);
  }

  /* ---------- the login / sign-up screen ---------- */
  function showScreen({ message } = {}) {
    return new Promise(resolve => {
      const scr = el("div", "auth-screen");
      scr.innerHTML = `
        <div class="auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
          <div class="auth-brand"><span class="brand-mark">27</span><div><h1 id="auth-title">CREAFA 27</h1><p>Squad Builder · Packs · Club</p></div></div>
          <div class="auth-tabs" role="tablist">
            <button type="button" role="tab" data-tab="login" aria-selected="true">Log in</button>
            <button type="button" role="tab" data-tab="signup" aria-selected="false">Create account</button>
          </div>
          <form class="auth-form" novalidate>
            <label class="field"><span>Email</span><input type="email" name="email" autocomplete="email" required></label>
            <label class="field"><span>Password</span><input type="password" name="password" autocomplete="current-password" minlength="6" required></label>
            <label class="field signup-only" hidden><span>Club name <em class="muted">(optional, change any time)</em></span><input type="text" name="club" maxlength="${FUT.club.NAME_MAX}" autocomplete="off" placeholder="e.g. Bunnica Bandits FC"></label>
            <p class="auth-note signup-only" hidden>New clubs start with <b>10,000 coins</b> and a <b>free starter pack</b>.</p>
            <p class="auth-error" role="alert"></p>
            <button class="btn btn-primary btn-block" type="submit" data-submit>Log in</button>
          </form>
          ${FUT.config.allowGuest ? `<button class="link-btn" type="button" data-guest>Play as guest <span class="muted">(saved on this device only)</span></button>` : ""}
        </div>`;
      document.body.appendChild(scr);

      const form = scr.querySelector("form");
      const errEl = scr.querySelector(".auth-error");
      const submit = scr.querySelector("[data-submit]");
      const pw = form.password;
      let tab = "login";
      if (message) errEl.textContent = message;

      function setTab(t) {
        tab = t;
        scr.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === t));
        scr.querySelectorAll(".signup-only").forEach(n => { n.hidden = t !== "signup"; });
        submit.textContent = t === "signup" ? "Create account" : "Log in";
        pw.autocomplete = t === "signup" ? "new-password" : "current-password";
        errEl.textContent = "";
      }
      scr.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => setTab(b.dataset.tab)));

      const finish = () => { scr.remove(); resolve(); };

      form.addEventListener("submit", async e => {
        e.preventDefault();
        const email = form.email.value.trim();
        const password = pw.value;
        if (!email || !email.includes("@")) { errEl.textContent = "Please enter a valid email address."; form.email.focus(); return; }
        if (password.length < 6) { errEl.textContent = "Password must be at least 6 characters."; pw.focus(); return; }
        errEl.textContent = "";
        submit.disabled = true;
        submit.textContent = tab === "signup" ? "Creating your club…" : "Logging in…";
        try {
          let session;
          if (tab === "signup") {
            const r = await C().signUp(email, password);
            if (r.needsConfirm) {
              errEl.textContent = "Account created, but it needs email confirmation before you can log in. Ask the site owner to turn off \"Confirm email\" in Supabase.";
              return;
            }
            session = r.session;
          } else {
            session = await C().signIn(email, password);
          }
          C().useSession(session);
          submit.textContent = "Loading your club…";
          await loadCloud();
          const club = form.club.value.trim();
          if (tab === "signup" && club) FUT.club.setName(club);
          finish();
        } catch (err) {
          errEl.textContent = friendly(err);
        } finally {
          submit.disabled = false;
          if (document.body.contains(scr)) submit.textContent = tab === "signup" ? "Create account" : "Log in";
        }
      });

      const guest = scr.querySelector("[data-guest]");
      if (guest) guest.addEventListener("click", () => { C().useGuest(); finish(); });
      setTimeout(() => form.email.focus(), 50);
    });
  }

  /* ---------- entry point ---------- */
  async function start() {
    let wantLogin = false;
    try { wantLogin = sessionStorage.getItem("creafa-show-login") === "1"; sessionStorage.removeItem("creafa-show-login"); } catch (e) {}

    if (!C().available()) {               // no internet / library blocked → guest mode
      C().useGuest();
      renderAccount();
      return;
    }
    let message;
    try {
      const session = await C().currentSession();
      if (session) {
        C().useSession(session);
        await loadCloud();
        renderAccount();
        return;
      }
    } catch (err) {
      message = "Couldn't load your club: " + friendly(err);
      C().useGuest();
    }
    if (!wantLogin && !message && FUT.config.allowGuest && localStorage.getItem("creafa-guest") === "1") {
      C().useGuest();                     // returning guest: don't nag on every visit
      renderAccount();
      return;
    }
    await showScreen({ message });
    if (!C().isCloud()) { try { localStorage.setItem("creafa-guest", "1"); } catch (e) {} }
    else { try { localStorage.removeItem("creafa-guest"); } catch (e) {} }
    renderAccount();
  }

  return { start };
})();
