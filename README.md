# Slay the Trash Admin

Admin console for the **Slay the Trash** Unity game (Firebase project `slay-the-trash-42545`).

The project includes the **data layer**, a **light/dark UI**, Excel export, server-enforced admin sign-in, multiple admin accounts, admin account management, and password reset for player accounts. Visitors need an active admin account; Vercel-account authentication is not used. Admin sign-ins and account changes are recorded in the game activity log. There is no invented score history, and the Unity project is untouched.

- React 19 + Vite 8 + TypeScript
- Material UI 9 with a custom 8px, forest/lime design system
- Inter variable font via Fontsource
- Lucide icons
- Recharts for data visualization
- `write-excel-file` for styled `.xlsx` exports
- TanStack Query
- Firebase Web SDK 13 for Firestore; one REST field-masked read for `users`
- Vercel Routing Middleware and Functions for server-side admin auth
- Private Vercel Blob store for admin accounts; Node scrypt password hashes

## Run it

```powershell
cd C:\Users\ygisa\OneDrive\Desktop\slay-the-trash-admin
npm install
npm run dev:vercel
```

`npm run dev:vercel` runs the Vite client with Vercel Routing Middleware and Functions, so admin login and admin account APIs work locally. It uses the linked Vercel project and its environment. `npm run dev` remains the Vite-only client and does not serve the auth middleware or admin API.

Local admin setup:

```powershell
npm run admin:seed -- admin
```

This creates the first admin in the private Blob store and prints a generated password. If a password is supplied as the second argument, it is used instead. To recover or replace an admin password:

```powershell
npm run admin:seed -- admin --reset
```

A local `.env.local` is already present on this machine and is git-ignored. On another clone:

```powershell
Copy-Item .env.example .env.local
```

Fill in the Firebase project values, `ADMIN_SESSION_SECRET`, and the private Blob store's `BLOB_READ_WRITE_TOKEN`. The Firebase API key identifies the project; the two auth values are server-only and must never be committed or prefixed with `VITE_`. The production environment already has these settings and a seeded `admin` account.

Useful scripts:

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite-only client (no auth middleware/API) |
| `npm run dev:vercel` | Start Vite plus Vercel middleware/functions for full admin auth |
| `npm run build` | Typecheck and build the production bundle |
| `npm run typecheck` | TypeScript project check |
| `npm run lint` | Oxlint |
| `npm run test` | Vitest unit tests |
| `npm run data:check` | Live Firestore connection check (counts + users field-mask check) |
| `npm run admin:seed -- <username> [password]` | Create an admin in the Blob store; add `--reset` to replace a password |
| `npm run deploy:preview` | Build and deploy a Vercel preview with admin login |
| `npm run deploy` | Build and deploy to Vercel production with admin login |

## Admin authentication and Vercel

**Production:** https://slay-the-trash-admin.vercel.app

- Hosting: Vercel Hobby project `ygisantos-projects/slay-the-trash-admin`.
- **Vercel Authentication is disabled.** The public URL serves only the admin sign-in page to unauthenticated visitors; no Vercel account is required.
- `proxy.ts` (Vercel Routing Middleware) gates every app route, asset, and admin API. The only public exceptions are `/admin/login` and `POST /api/admin/login`. Unauthenticated API requests return `401`; the React bundle is not served.
- Admin accounts live in the private Vercel Blob store **slay-the-trash-admin-accounts**, in `admin/accounts-v1.json`. Passwords use Node scrypt with a per-account salt; no plaintext admin password is stored.
- Sessions are signed with `ADMIN_SESSION_SECRET` and carried in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie for 12 hours. State-changing admin API calls also require a matching origin.
- The `/admin/users` page supports adding admins, disabling/enabling, and removing them. Admins can change their own password and sign out from the header account menu.
- Admin sign-in, sign-out, password changes, and admin creation/disable/enable/removal are written to the game `activity_logs` with action `Administration`.
- The initial `admin` account is already seeded in production. For a fresh install, `npm run admin:seed -- admin` creates it and prints a generated password. Production passwords are not in this repository.
- Private Blob connections are made with the project's `BLOB_READ_WRITE_TOKEN`. The store can be created with `npx vercel@latest blob create-store slay-the-trash-admin-accounts --access private`.

Required server environment:

- `ADMIN_SESSION_SECRET` — a random 32+ byte signing secret; server-only.
- `BLOB_READ_WRITE_TOKEN` — added when the private Blob store is connected to the project; also used by the seeding script.
- Existing `VITE_FIREBASE_*` variables — used by client reads and server-side activity logging.

Build settings are in `vercel.json`: Vite, output `dist`, the `proxy.ts` entrypoint, SPA rewrites excluding `/api/*`, and security headers. Vercel Git deployments are not connected on this project; deploy with `npm run deploy` after `npx vercel@latest login`.

**Important security boundary:** The custom gate protects the React bundle and admin APIs, not the Firebase backend. Unity still uses the project's existing client access model and Firestore rules are unchanged. The Firebase API key is present in the bundle after sign-in. Disabling an admin blocks sign-in and admin API actions, but it cannot revoke the game client's existing Firestore access. For true backend privacy, add Firebase Authentication/rules or a server-side data layer.

## What is implemented

| Route | Screen | Real source data |
| --- | --- | --- |
| `/admin/login` | Admin sign-in | Server-rendered by Routing Middleware; public and outside the app bundle |
| `/admin/users` | Admin users | Private Vercel Blob admin store; add, disable/enable, and remove admins; Excel export |
| `/game/dashboard` | Game dashboard | Counts/summaries across all five collections |
| `/activity-logs` | Activity logs | `activity_logs` |
| `/game/scores` | Score history for a selected player | `Points.dun1`–`Points.dun5`; dungeon entries from `activity_logs` |
| `/game/scores/all-users` | All users' scores | `Points` joined with `users` by username |
| `/game/daily-quests` | Daily quest definitions, progress, and activity | `daily_quest/{date}`, `daily_quest/{date}/users/{username}`, `activity_logs` |
| `/game/usage` | Usage frequency | `activity_logs`, `Points`, `card_collections` |
| `/game/users` | Account summaries and password reset | `users` via a Firestore REST field mask; reset writes `password` and `password_update_at` |
| `/game/collections` | Card collections and inventory | `card_collections` |

Data fetching lives in `src/services`, pure aggregation logic in `src/services/analytics`, and React Query hooks in `src/hooks/queries.ts`. The pages themselves contain very little fetching logic.

### UI/UX pass

- **Design direction** — compact, flat, enterprise-style surfaces inspired by Linear, Vercel, and Raycast: solid forest sidebar, understated borders, restrained lime accents, Inter typography, and Lucide icons.
- **Light and dark mode** — persistent header toggle with a system-preference default, theme-aware charts, tables, menus, dialogs, and forms. The palette is centralized for both modes.
- **Global shell** — 240px solid forest sidebar, refined active indicator, subtle section labels, 64px header with breadcrumb, admin account menu (change password/sign out), theme toggle, and global refresh, plus a temporary mobile navigation drawer. No project ID or security banners are shown.
- **Admin sign-in** — a self-contained server-rendered page with light/dark preference support. It loads no app bundle or external assets until credentials are verified.
- **Admin users** — KPI row and admin table with active/disabled chips, last sign-in and creation dates, a highlighted current-admin row, add dialog, disable/enable/remove confirmations, and Excel export.
- **Design system** — centralized palette and component overrides in `theme.ts`: 8px cards, no card gradients/shadows, 6px controls, compact inputs/chips, tabular table numbers, subtle hover states, and a 4px spacing rhythm.
- **Dashboard** — compact KPI cards, a 14-observed-day line trend, action-mix donut, recent activity timeline, and top-score list.
- **Charts** — Recharts line, donut, hourly bar, horizontal bar, and radar charts, with separate light/dark series and axes. The score radar only appears when at least three dungeons have a recorded best.
- **Activity logs** — compact filter bar, action/user/UTC-date filters, paginated table, and status-style outlined action chips. The technical document ID column is removed.
- **Score history** — player search/autocomplete, solid forest player snapshot, five dungeon bests as bars, optional radar profile, account snapshot, and dungeon entries from activity logs.
- **All users' scores** — compact title/notice, a single refined top-three leaderboard, search, sort by total or dungeon, ascending/descending toggle, aligned dungeon columns, a subtly highlighted total-best column, account status dots, and the View action.
- **Daily quests** — date navigator with older/newer controls, flat quest-definition tiles with completion bars, player progress with seen types, and daily quest activity.
- **Usage frequency** — compact KPI rail, trend/action/hour/user charts, scan category counters, card-type donut, and expandable exact breakdown tables.
- **Users** — searchable/filterable compact account table, water progress, a right-side account drawer, and password reset with a generated password. Existing passwords are never requested.
- **Card collections** — player master list with search and a collection detail view of flat rarity-tinted card tiles, duplicate counts, disabled markers, disabled-card names, and scan counters.
- **Excel export** — every data view has an Export Excel action with styled worksheets, frozen header rows, column widths, and multiple sheets where useful. The writer is lazy-loaded on first export.
- **Simplified copy** — collection names, field names, document IDs, schema versions, path examples, read-cap wording, and status banners are removed from the interface.
- **Performance** — route-level lazy loading splits pages; the shared MUI/Firebase chunks and the lazy Excel writer exceed Vite's default 500 kB warning threshold.

A fuller token and component reference is in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

### Activity logs

- Reads `activity_logs`, newest first.
- Supports the fields the Unity game writes: `username`, `date_time`, `action`, `description`.
- Search, action, username, and UTC date range filtering run in the browser across the bounded result set.
- The collection is read with document-ID ordering and batched reads, so there is no current need for a composite Firestore index.
- Default bound: **5,000 logs**. The screen shows a simple warning when records are missing.
- Action labels use the same outlined-chip language as account statuses.
- Admin auth actions use the action name `Administration`; they appear in this view and in the dashboard action mix alongside the game events.

### Score screens

`Points` currently stores only a **personal best** per dungeon:

- `dun1`, `dun2`, `dun3`, `dun4`, `dun5`

There is **no per-run score history collection, no score timestamp, and no activity log with the actual score**. A record is a personal best, not a run. The UI and data types say this explicitly. The proposed extension is documented in [docs/DATA_MODEL.md](docs/DATA_MODEL.md#score-history-gap).

`/game/scores` also shows "Dungeon entries" from `Game` activity log descriptions like `User played Dungeon 1`, but those entries contain no score and are labeled as such.

### Daily quests

The Unity schema is two levels deep:

```text
daily_quest/{date}                    # shared quest definitions for the UTC day
daily_quest/{date}/users/{username}   # a player's progress for that date
```

- Root fields: `date`, optional `schemaVersion`, `quest1`–`quest5` maps containing `title`, `minAmount`, `maxAmount`, `amount`, and (newer schema only) `wasteType`.
- Per-user fields: `username`, `questN_progress`, `questN_completed`, optional `questN_rewarded`, optional `seen_types`.
- Older documents omit `schemaVersion`, `wasteType`, reward flags, or `seen_types`; the mappers handle those as nullable/false/empty.

### Usage frequency

Calculated in the browser from the bounded reads:

- activity events by action, UTC date, UTC hour, and username
- tracked users and `guest` app-open events
- scan counters and category totals from `Points`
- card copies by waste type from `card_collections`

The usage screen presents these as charts and keeps exact values available in an expandable breakdown section.

### Users and passwords

The game stores **plaintext passwords** inside `users` documents. The Firebase Web SDK cannot request a field subset, so the admin app reads `users` through the Firestore REST API with explicit `mask.fieldPaths` values and never requests `password`. The mapped `AdminUser` type has no password property.

Password reset mirrors the game's `ChangePassword` write:

- generate a 14-character password in the browser using `crypto.getRandomValues`
- write `password` and a server timestamp to `password_update_at` on the user document
- show the generated password once in a revealable/copyable dialog
- add a best-effort `Authentication` activity entry describing the reset

The password is never read back from Firestore by the UI. The admin console itself has server-side admin authentication with its own private account store; game-player passwords remain separate from admin passwords. Existing game sessions may keep their cached profile until the next login.

## Verification performed

- `npm run typecheck` — passed
- `npm run lint` — passed with 0 warnings/errors
- `npm run test` — 50 tests passed across 12 files
- `npm run build` — passed (route-level code splitting; Vite warns about shared chunks over 500 kB)
- `npm run data:check` — live Firestore check passed on 2026-12-19; it listed counts for all five collections and confirmed the field-masked `users` response contains no `password` field.
- Browser verification in headless Edge: all eight data routes plus the 404 route loaded in light and dark mode at **1440×1000** and **390×844** with no console errors and no document-level horizontal overflow. Theme persistence was confirmed after reload.
- Excel exports were downloaded and validated as `.xlsx` zip workbooks from All Users' Scores, Activity Logs, and Admin users.
- Browser interactions checked: activity action filter, score sort direction toggle, older quest-day navigation, usage breakdown accordion, selecting a second card collection, opening the user detail drawer, opening the mobile navigation drawer, and opening the password reset dialog.
- An isolated probe user confirmed the live reset flow: generated password length 14, displayed by default, persisted password matched, `password_update_at` was set, the audit entry was created, and the probe plus audit entry were removed.
- The admin auth lifecycle was verified on a preview using a temporary Vercel protection bypass: the server-rendered sign-in page appeared instead of the app, login set the session, a temporary admin was added, disabled, re-enabled, signed in with its own password, changed its password, signed out, and was removed. The final admin list returned to the single seeded account. Temporary test admin actions were cleaned from the audit log afterward.
- Production deployment on Vercel was verified after disabling Vercel Authentication: unauthenticated URLs show the custom admin sign-in page, unauthenticated admin API requests return `401`, and signing in reaches the console. All eight original data routes plus 404 and the Admin users page loaded, Firebase reads succeeded from the production domain, the theme toggle worked, and Excel export downloaded successfully.

The live check deliberately prints **counts and field names only**, not player data.

## Project layout

```text
vercel.json             Vite build, Routing Middleware entry, SPA/API rewrites, security headers
proxy.ts                Admin session gate + server-rendered sign-in page
.vercelignore           Local env/project files excluded from Vercel uploads
api/admin/[...path].ts  Admin session/account API (login, password, admin users)
server/admin/
  accounts.ts           Private Vercel Blob admin store, scrypt account records
  session.ts            Signed HttpOnly session cookies, origin checks, safe redirects
  password.ts           Admin password hashing, policy, and generation
  activity.ts           Administration activity logging
  loginPage.ts          Self-contained sign-in page
src/
  App.tsx              Route-level lazy loading
  theme.ts             Light/dark tokens, typography, component overrides
  themeMode.tsx        Theme provider, persistence, system-preference default
  themeModeContext.ts  Theme mode context and hook
  index.css            Page base, Lucide stroke weight, scrollbars, focus helpers
  components/
    AppShell.tsx       240px sidebar, 64px header, admin account menu, theme toggle, refresh
    AdminAccountMenu.tsx  Signed-in admin, change password, sign out
    ChangeAdminPasswordDialog.tsx  Current/new password form
    ExportButton.tsx   Lazy Excel export action with error feedback
    PasswordResetDialog.tsx  Confirm, generate, reveal/copy, and finish reset
    InlineNotice.tsx   Compact flat information/warning/error callouts
    charts/            Recharts wrappers for line, donut, bars, hourly, radar
    ...                KPI, table, feed, leaderboard, avatar, badge, state UI
  firebase/
    client.ts          Lazy Firebase app + Firestore instances
    config.ts          Pure env-to-config builder
    env.ts             Vite env reader
    schema.ts          Collection/field constants and known limitations
    collectionReader.ts bounded, batched collection read helper
  hooks/
    queries.ts         TanStack Query hooks and dashboard composition
    adminQueries.ts    Admin session/account queries and mutations
  lib/
    chartColors.ts     Light/dark chart, action, dungeon, rarity, scan colors
    excel.ts           Styled multi-sheet .xlsx writer and file naming
    password.ts        Cryptographically random password generator
    labels.ts          Action display labels, initials, avatar colors
    firestoreValues.ts Firestore value readers (timestamps, numbers, maps)
    restValues.ts      Firestore REST typed-value decoder
    dates.ts           Formatting and UTC day helpers
  pages/               Responsive data screens, AdminUsersPage, and 404
  services/
    adminApi.ts        Same-origin admin account API client
    activityLogs.ts    activity_logs fetch
    users.ts           REST field-masked users fetch + password reset write
    points.ts          Points fetch
    cardCollections.ts card_collections fetch
    dailyQuests.ts     daily_quest root + per-date users fetch
    mappers.ts         Document → domain model mappers
    dashboard.ts       Dashboard composition
    analytics/         Pure filter/aggregation functions
  test/factories.ts    Test fixtures
scripts/
  check-firestore.ts   Live read verification
  seed-admin.ts        Create/reset an admin in the private Blob store
docs/
  DESIGN_SYSTEM.md     Palette, type, spacing, component, and page rules
  DATA_MODEL.md        Detailed schema, mapping notes, and data gaps
```

## Scope and known limitations

1. **Server-side admin gate, not a private backend.** The console requires an active admin login, and admin APIs enforce active accounts. The game's Firebase rules remain unchanged; the Unity client still accesses Firestore directly. Disabling an admin blocks sign-in and admin API actions but cannot revoke the game client's existing Firestore access. True backend privacy would require Firebase Authentication/rules or a server-side data layer.
2. **Limited writes.** Game-data writes remain the password reset (`password`/`password_update_at`) and its best-effort activity entry. Admin management writes only the private Vercel Blob account store and `Administration` entries in `activity_logs`.
3. **Existing passwords are never read by this UI.** Game `users` are read through a REST field mask. The generated game password is shown once after a reset and is not stored in the admin app. Admin passwords are scrypt-hashed in the private Blob store; no plaintext admin password is stored. The Unity project is unchanged.
4. **Only best scores exist.** The game stores a personal best per dungeon. Per-run score history would require a Unity write-path change, which is intentionally not made here. See the proposed schema in the data-model doc.
5. **Large collections are bounded at 5,000 documents per read.** That is sufficient for the current dataset; usage analytics are computed client-side.
6. **No composite indexes are required by this build.** The reads use document-ID ordering and bounded batches.

This admin build is complete for the current Firebase data and now has its own server-side admin authentication. If requirements later expand, the natural additions would be server-side aggregation, a Unity score-history write path, and tighter Firebase rules or a server-side data layer. Those are not part of this task.

See [docs/DATA_MODEL.md](docs/DATA_MODEL.md) for the exact collection paths, field names, joins, and edge cases.
