# KADAMBA

An animated real-estate marketing site on the MERN stack — nine coastal Karnataka listings
served from MongoDB, plus a cookie-authenticated staff panel for managing them.

```
React 19 · Vite 8 · Tailwind 4 · Motion 13 (Framer Motion) · Lenis
Express 5 · Mongoose 9 · Zod 4 · JWT in an httpOnly cookie
```

---

## Run it

MongoDB must be listening on `27017`.

```bash
npm run install:all
npm run seed
npm run dev
```

| | |
|---|---|
| Site | http://localhost:5173 |
| API | http://localhost:5000/api/health |
| Staff panel | http://localhost:5173/admin |
| Seeded login | `admin@kadamba.in` / `kadamba-admin` |

`npm run dev` runs both halves under `concurrently`. Vite proxies `/api` to port 5000, so the
session cookie is same-origin in development and needs no CORS relaxation.

`npm run seed -- --wipe` clears enquiries as well as listings.

---

## Layout

```
server/src
  index.js        helmet · cors · cookie-parser · routes · error handling
  db.js           mongoose connection
  seed.js         9 listings + the admin user
  models/         Property · Enquiry · User
  middleware/     auth (JWT cookie) · error · limiter
  validators/     zod schemas for property, enquiry, login
  routes/         properties · enquiries · auth

client/src
  site.config.js  every brand string, nav item and contact detail
  styles/index.css  @theme tokens — colours, fonts, easings, the two CSS loops
  lib/            api · format · motion · intro · useLenis · useApi
  components/     CoastlineIndex (the signature) · IntroCurtain · PropertyCard · …
  pages/          Home · Properties · PropertyDetail · Approach · Contact · NotFound
  admin/          Login · RequireAuth · AdminShell · Listings · PropertyForm · Enquiries
```

### Rebranding

Everything the visitor reads as "the company" lives in `client/src/site.config.js` — name,
wordmark, tagline, contact details, the coast bounds the index rail maps against. Change that
file, edit `server/src/seed.js`, reseed. Nothing else hard-codes the brand.

---

## API

| | |
|---|---|
| `GET /api/health` | |
| `GET /api/properties` | `?kind&status&minPrice&maxPrice&beds&q&sort&page&limit` |
| `GET /api/properties/featured` | north to south, for the home page |
| `GET /api/properties/stats` | the counters |
| `GET /api/properties/:slug` | also accepts a raw ObjectId, which the admin form uses |
| `POST /api/properties` | auth |
| `PATCH /api/properties/:id` | auth |
| `DELETE /api/properties/:id` | auth |
| `POST /api/enquiries` | public, 8 per 15 min per IP |
| `GET /api/enquiries` | auth |
| `PATCH /api/enquiries/:id` | auth |
| `DELETE /api/enquiries/:id` | auth |
| `POST /api/auth/login` | 10 per 15 min per IP |
| `POST /api/auth/logout` | |
| `GET /api/auth/me` | auth |

`sort=coast` is pure latitude order. Featured-first ranking belongs to `/featured` alone, so
the label on the properties page stays true.

### Auth

The session JWT is set as an **httpOnly, sameSite=lax** cookie, so injected script can't read
it. There is no public signup: the single admin is upserted by the seed from `ADMIN_EMAIL` and
`ADMIN_PASSWORD`. Login returns the same message whether the account exists or the password is
wrong.

If you deploy the client and API to different domains, that cookie needs
`sameSite: 'none'; secure: true` and an explicit `CLIENT_ORIGIN`.

---

## Design

Coastal Karnataka, from Brahmavar down to Someshwara. Laterite, teak, Mangalore tile.

| Token | Hex | Role |
|---|---|---|
| `--color-ink` | `#0a0f12` | page ground |
| `--color-ink-raised` | `#121a1e` | cards |
| `--color-ink-line` | `#1e282d` | hairlines |
| `--color-brass` | `#c08a3e` | accent |
| `--color-brass-lit` | `#e9c079` | hover, focus ring |
| `--color-verdigris` | `#4e7c71` | data labels |
| `--color-shell` | `#ede7dc` | text |

Instrument Serif for display (italic on one word per headline), Manrope for body, IBM Plex
Mono for anything tabular — prices, areas, coordinates are genuinely columnar data.

### Motion

One vocabulary, in `lib/motion.js`: two easings, one rise distance, one stagger step.

- **Intro curtain** — an ink panel holds the wordmark for 1.05 s, letters rising out of a clip
  box with a brass hairline drawing under them, then lifts while its contents lag at 38%. The
  hero's sequence is gated on the *start* of that lift, not its end, so the photograph unmasks
  behind the departing curtain and the two read as one movement. Front door only, once per
  session (`sessionStorage`), never under reduced motion — a curtain you sit through twice stops
  being a welcome. It blocks the wheel while up rather than setting `overflow: hidden`, which
  would remove the scrollbar and shift the layout sideways at the exact moment it lifts.
- **Hero** — the image unmasks upward from the horizon line under a `clip-path` while scaling
  `1.06 → 1`; the display line rises in two clipped rows; the mono coordinate strip lands last.
  A 26 s ambient drift then breathes the photograph `scale 1 → 1.035` with a little sideways
  travel, nested inside the parallax so the two compose rather than fight.
- **Scroll cue** — bottom right, a mono label over a hairline with a brass segment running down
  it every 2.8 s. Fades out as soon as you act on it; hidden below 640 px, where the coordinate
  strip wraps into that corner and phone visitors scroll a full-height image by instinct.
- **Coastline Index** — `useScroll` over the card grid drives a brass marker along an SVG
  coastline via `getPointAtLength`, so it rides the curve rather than a straight line. The
  listing it has reached takes a brass border and its town name lights up. Ticks sit at each
  listing's true latitude. Desktop only — at 375px the cards name their own towns.
- **Card → detail** — `layoutId` animates a card's cover photograph into the detail hero.
- **Scroll** — Lenis at `lerp: 0.1`.

Parallax appears once, on the Approach page. There is no marquee and no horizontal rail: the
Coastline Index is the one loud thing.

Under `prefers-reduced-motion` every variant collapses to opacity, Lenis is not constructed at
all — it hijacks the wheel, which is exactly what the preference is about — and the curtain
never plays.

The two endless loops (`.ambient-drift`, `.cue-run`) are **CSS**, not Framer Motion. They
interact with nothing, so the compositor should own them; and a CSS
`@media (prefers-reduced-motion: no-preference)` query stops them the moment the visitor
changes the setting, with no reload. Motion's `repeat: Infinity` also did not loop under this
version — it ran once and froze on the last keyframe — so CSS is the honest answer here.

---

## Verified

- All 22 Unsplash photo URLs return 200. `SmartImage` falls back to a laterite gradient with
  `role="img"` if one dies later.
- Tokens asserted in the browser, not eyeballed: body `rgb(10, 15, 18)`, eyebrows
  `rgb(78, 124, 113)` in IBM Plex Mono, headings in Instrument Serif.
- The intro sequence sampled frame by frame, loading the app in a same-origin iframe so the
  timing was controllable: curtain holds at `top: 0` through 861 ms with the hero pinned at
  `inset(58%)` and the headline 100 px below its baseline; at 1151 ms both move together
  (curtain `-70 → -688 → -800`, hero `57.9% → 16.9% → 1.2%`); curtain leaves the DOM at
  2297 ms; hero settles at `inset(0%)`; the cue then fades in `0.33 → 1.00`.
- Both CSS loops confirmed running and seamless: drift `scale 1.035 → 1.021` with `x/y`
  `-11.8, 5.9 → -6.9, 3.4` px; the cue segment cycling `-21.8 → 63.45 → -21.3`. The
  `(prefers-reduced-motion: no-preference)` block was read back out of the CSSOM and contains
  exactly `.ambient-drift` and `.cue-run`.
- Second visit in the same session: no curtain mounts and the hero still ends fully unmasked —
  the failure mode worth checking, since the hero waits on a curtain that never appears.
- Coastline marker tracks down the path under scroll (`cy` 68 → 235 → 443 → 682, `cx` curving
  31 → 25.3) and the active listing follows.
- No horizontal overflow at 375px; the rail computes to `display: none` there, as does the cue.
- Full loop: enquiry submitted from the browser lands in MongoDB → appears in the staff inbox
  with its listing populated; login → create → read-by-id → patch → delete all pass; an
  unauthenticated `POST /api/properties` returns 401; bad input returns 422 with per-field
  messages.

Not verified in a browser: `prefers-reduced-motion` and the keyboard focus ring — neither can
be driven from the tooling used here. The focus ring is a code path only (`:focus-visible` at
`styles/index.css:57`, a 2px `--color-brass-lit` outline at 3px offset). Reduced motion is now
partly checkable: the CSS guard around the two loops was verified through the CSSOM, but the
`useReducedMotion()` branches and the curtain's `matchMedia` check were not exercised.

---

## Notes

- `API_PORT` — not `PORT`. Node's `--env-file` never overrides an inherited variable, and
  launchers commonly export `PORT` for the client dev server; keeping the API on its own name
  stops the two colliding.
- Tailwind 4 has no `tailwind.config.js` and no PostCSS config. Tokens are declared in
  `@theme {}` inside `styles/index.css`.
- Framer Motion ships as `motion` v13 — imports are `from 'motion/react'`.
- Express 5 rejects `app.use('*')`; the 404 catch-all is a bare `app.use(notFound)`. Rejected
  promises forward to error middleware on their own, so handlers carry no `try/catch`.
- Coast `order` is derived from latitude in `seed.js`, never hand-written, because the index
  rail positions its marker by latitude — hand-numbering would let the two drift.
