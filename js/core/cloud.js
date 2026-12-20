/*
 * CLOUD (Supabase)
 * Accounts + saving. Two modes:
 *   "cloud" — logged in: club, coins, cards and squads live in the database
 *   "guest" — no account: everything saved in this browser (localStorage)
 *
 * The other modules (wallet, club, store) keep working on in-memory data and
 * call FUT.cloud.save*() after each change; in guest mode those calls do
 * nothing and the modules use localStorage instead.
 * Database tables + security rules: supabase/schema.sql
 */
window.FUT = window.FUT || {};

FUT.cloud = (function () {
  let client = null;
  let user = null;
  let profile = null;
  let mode = "guest";
  let ready = false; // true once cloud data has been loaded into the app
  const timers = {};

  const isCloud = () => mode === "cloud";
  const canWrite = () => isCloud() && ready && client && user;

  function available() {
    return !!(window.supabase && window.supabase.createClient && FUT.config && FUT.config.supabaseUrl && FUT.config.supabaseKey);
  }

  function getClient() {
    if (!client && available()) {
      client = window.supabase.createClient(FUT.config.supabaseUrl, FUT.config.supabaseKey, {
        auth: { persistSession: true, autoRefreshToken: true, storageKey: "creafa27-auth" }
      });
    }
    return client;
  }

  /* ---------- error toast ---------- */
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(timers.toast);
    timers.toast = setTimeout(() => t.classList.remove("show"), 4200);
  }
  function fail(what, error) {
    console.error("[cloud]", what, error);
    toast(`Couldn't save ${what}. Check your connection — changes will retry on your next action.`);
  }

  /* ---------- auth ---------- */
  async function currentSession() {
    const c = getClient();
    if (!c) return null;
    const { data } = await c.auth.getSession();
    return data && data.session ? data.session : null;
  }

  async function signIn(email, password) {
    const { data, error } = await getClient().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.session;
  }

  async function signUp(email, password) {
    const { data, error } = await getClient().auth.signUp({ email, password });
    if (error) throw error;
    // With "Confirm email" turned off, Supabase logs the new user straight in
    return { session: data.session, needsConfirm: !data.session };
  }

  async function signOut() {
    try { if (client) await client.auth.signOut(); } catch (e) {}
    location.reload();
  }

  function useSession(session) { user = session.user; mode = "cloud"; }
  function useGuest() { mode = "guest"; user = null; }

  /* ---------- load everything for the logged-in user ---------- */
  async function loadAll() {
    const c = getClient();
    let { data: prof, error: e1 } = await c.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (e1) throw e1;
    if (!prof) {
      // Profile trigger may not have run (e.g. account made before the SQL was set up)
      const ins = await c.from("profiles").insert({ id: user.id }).select().single();
      if (ins.error) throw ins.error;
      prof = ins.data;
    }
    const { data: cards, error: e2 } = await c.from("owned_cards").select("uid, player_id, obtained_at").eq("user_id", user.id).order("uid");
    if (e2) throw e2;
    const { data: squads, error: e3 } = await c.from("squads").select("kind, formation, slots").eq("user_id", user.id);
    if (e3) throw e3;
    profile = prof;
    return {
      profile: prof,
      cards: cards.map(r => ({ uid: r.uid, id: r.player_id, at: Date.parse(r.obtained_at) })),
      squads: Object.fromEntries(squads.map(s => [s.kind, { formation: s.formation, slots: s.slots }]))
    };
  }

  /* ---------- saving (called by wallet / club / store) ---------- */
  // Profile fields are merged and sent together, a moment after the last change
  let pendingProfile = {};
  function saveProfile(patch) {
    if (!canWrite()) return;
    Object.assign(pendingProfile, patch);
    Object.assign(profile, patch);
    clearTimeout(timers.profile);
    timers.profile = setTimeout(async () => {
      const send = pendingProfile; pendingProfile = {};
      const { error } = await client.from("profiles").update(send).eq("id", user.id);
      if (error) { Object.assign(pendingProfile, send); fail("your profile", error); }
    }, 400);
  }

  // Coins are saved as changes ("-1000"), applied by the database to the real
  // balance, so a gift that lands while you're playing is never overwritten.
  // Calls run one after another; resolves with the balance in the database.
  let coinQueue = Promise.resolve();
  function changeCoins(delta) {
    if (!canWrite() || !delta) return Promise.resolve(null);
    coinQueue = coinQueue.then(async () => {
      const { data, error } = await client.rpc("change_my_coins", { delta });
      if (error) {
        // Database not upgraded yet (admin-gifts.sql not run): fall back to saving the balance
        if (/change_my_coins|function/i.test(error.message || "")) {
          await client.from("profiles").update({ coins: FUT.wallet.get() }).eq("id", user.id);
          return null;
        }
        fail("your coins", error); return null;
      }
      return typeof data === "number" ? data : (Array.isArray(data) ? data[0] : null);
    });
    return coinQueue;
  }

  /* ---------- gifts (sent by an admin) ---------- */
  async function unseenGifts() {
    if (!canWrite()) return [];
    const { data, error } = await client.from("gifts").select("id, coins, player_ids, message, created_at")
      .eq("to_user", user.id).eq("seen", false).order("id");
    if (error) return []; // table not there yet: no gifts
    return data;
  }
  async function markGiftsSeen(ids) {
    if (!canWrite() || !ids.length) return;
    await client.from("gifts").update({ seen: true }).in("id", ids).eq("to_user", user.id);
  }

  /* ---------- admin ---------- */
  async function adminListPlayers() {
    const { data, error } = await client.rpc("admin_list_players");
    if (error) throw error;
    return data;
  }
  async function adminGift(target, coins, playerIds, note) {
    const { data, error } = await client.rpc("admin_gift", { target, add_coins: coins, give_players: playerIds, note });
    if (error) throw error;
    return data;
  }
  async function adminRecentGifts(limit = 25) {
    const { data, error } = await client.from("gifts").select("id, to_user, coins, player_ids, message, created_at")
      .order("id", { ascending: false }).limit(limit);
    if (error) throw error;
    return data;
  }

  async function addCards(items) {
    if (!canWrite()) return;
    const rows = items.map(it => ({ user_id: user.id, player_id: it.id, obtained_at: new Date(it.at).toISOString() }));
    const { error } = await client.from("owned_cards").insert(rows);
    if (error) fail("your new cards", error);
  }

  async function removeAllCards() {
    if (!canWrite()) return;
    const { error } = await client.from("owned_cards").delete().eq("user_id", user.id);
    if (error) fail("your club", error);
  }

  function saveSquad(kind, state) {
    if (!canWrite()) return;
    clearTimeout(timers["squad-" + kind]);
    timers["squad-" + kind] = setTimeout(async () => {
      const { error } = await client.from("squads").upsert(
        { user_id: user.id, kind, formation: state.formation, slots: state.slots, updated_at: new Date().toISOString() },
        { onConflict: "user_id,kind" });
      if (error) fail("your squad", error);
    }, 500);
  }

  // Send anything still waiting before the page closes
  window.addEventListener("pagehide", () => {
    if (!canWrite()) return;
    Object.keys(timers).forEach(k => clearTimeout(timers[k]));
    if (Object.keys(pendingProfile).length) client.from("profiles").update(pendingProfile).eq("id", user.id);
  });

  return {
    available, currentSession, signIn, signUp, signOut, useSession, useGuest, loadAll,
    saveProfile, addCards, removeAllCards, saveSquad, toast, changeCoins,
    unseenGifts, markGiftsSeen, adminListPlayers, adminGift, adminRecentGifts,
    isCloud, setReady: v => { ready = v; },
    get user() { return user; },
    get profile() { return profile; },
    isAdmin: () => (isCloud() ? !!(profile && profile.is_admin) : true) // guests (local testing) see admin tools
  };
})();
