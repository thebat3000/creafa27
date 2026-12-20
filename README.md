# CREAFA 27 Squad Builder

A static, Futhead-style squad builder for custom players, teams and countries.
Plain HTML/CSS/JS, so it needs no build step, backend or accounts.

## Live site
**https://thebat3000.github.io/creafa27/** (GitHub Pages, deploys from `main`).

## Accounts (Supabase)
Players log in with email + password; their club, coins, cards and squads are saved to their account.
People can also **play as guest** (saved only in that browser). If Supabase can't be reached, the site runs in guest mode.

One-time setup in the Supabase dashboard:
1. **SQL Editor → New query** → paste `supabase/schema.sql` → **Run**.
2. **Authentication → Sign In / Providers → Email** → turn **off "Confirm email"** → Save.
   (The free built-in email service only delivers to your own Supabase team, so friends couldn't confirm.)
3. Sign up on the site, then make yourself admin (shows admin tools):
   `update public.profiles set is_admin = true where id = (select id from auth.users where email = 'YOUR EMAIL');`

4. **Admin gifts** (Admin tab: send coins/cards to any player): run `supabase/admin-gifts.sql` once
   (already included in `schema.sql` for fresh setups).

The connection settings live in `js/config.js` (the publishable key is meant to be public; never put the secret key there).

## Run it locally
**Unzip first.** Right-click the zip → Extract All, then open `index.html` from the extracted folder. Opening it from inside the zip shows a blank page.

- **Easiest:** double-click `index.html`. Everything loads as plain scripts, so `file://` works with no CORS errors.
- **Or run a local server** from this folder: `python3 -m http.server 8000` and open http://localhost:8000

## Deploy (free)
- **GitHub Pages:** push this folder to a repo → Settings → Pages → deploy from `main` / root.
- **Netlify / Vercel:** drag-and-drop the folder, or connect the repo. There's no build command, and the publish directory is the root.

## Project layout
```
index.html               App shell + script tags (order matters)
css/styles.css           All styling (theme variables at the top)
cards/                   Card images (IMG_4427.PNG, ...). Filenames are case-sensitive once hosted online
js/data/players.js       ← PLAYER DATABASE (append new players here)
js/data/meta.js          ← Teams & countries (crest/flag colours for fallback cards)
js/core/formations.js    Formation slot positions
js/core/chemistry.js     Chemistry + rating rules (pure functions, tweak CHEM_RULES)
js/core/store.js         Squad stores: real squad (owned cards only) + Fantasy Lineup (any player)
js/core/club.js          Owned cards (inventory), saved to localStorage
js/core/wallet.js        Coin balance (starts at 10,000), saved to localStorage
js/core/packs.js         Pack definitions, odds and the draw logic (no DOM)
js/ui/card.js            Card renderer (image, or generated card if the image is missing)
js/ui/picker.js          Player picker modal
js/ui/viewer.js          Card zoom view (click a card)
js/ui/pack-art.js        Foil pack designs (SVG, drawn in code)
crests/                  Team logos (transparent PNGs), used in walkouts
js/modes/squad-builder.js  Squad Builder + Fantasy Lineup tabs (same screen, different store)
js/modes/club.js         My Club tab (owned cards, sort, admin tools)
js/modes/pack-opener.js    Pack Opener tab: shop + opening animation
css/packs.css            Pack shop and opening animation styles
js/app.js                Tab router (builds tabs from FUT.modes) — waits for login first
js/config.js             Supabase URL + publishable key
js/core/cloud.js         Login + saving to the database
js/ui/auth.js            Login / sign-up screen and account button
js/ui/gifts.js           "You got a gift" popup (checks every minute)
js/modes/admin.js        Admin tab (admins only): send coins and cards to players
supabase/admin-gifts.sql Admin gift functions + safer coin saving
supabase/schema.sql      Database tables + security rules (run once in Supabase)
```

## Adding players
1. Put the card image in `cards/`.
2. Append an entry to `FUT.players` in `js/data/players.js`.
3. If it's a new team or country, add it to `js/data/meta.js`.

## Chemistry rules (FIFA-style links)
Players only link to their **neighbours in the formation** (`FUT.formationLinks` in `js/core/formations.js`).

| Link | Meaning |
|------|---------|
| Green | Same team |
| Orange | Same country, different team |
| Red | Nothing in common |

Each player gets 0–10 chemistry: `3 + 7 × (average link strength)`, then multiplied by a position factor:
exact position ×1, similar position ×0.75 (see `FUT.RELATED_POSITIONS`), wrong position ×0.35.
Team chemistry is the sum, capped at 100. Tweak the numbers in `FUT.CHEM_RULES` (`js/core/chemistry.js`).
Squad rating = the rounded average overall of the players in the XI.

## Adding a new mode (e.g. Pack Opener)
Create `js/modes/<name>.js` that pushes `{ id, label, mount(container) }` onto `FUT.modes`,
then add its `<script>` tag in `index.html` before `js/app.js`. A tab appears automatically.
