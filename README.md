# Slay the Trash Admin

Admin console for the **Slay the Trash** Unity game (Firebase project `slay-the-trash-42545`).

The project includes the **data layer**, a **light/dark UI**, Excel export, and password reset for player accounts. It has no app-level admin login and no invented score history. The deployed production site is protected by **Vercel Authentication**. The only write operation is the password reset and its matching audit activity. The Unity project is untouched.

- React 19 + Vite 8 + TypeScript
- Material UI 9 with a custom 8px, forest/lime design system
- Inter variable font via Fontsource
- Lucide icons
- Recharts for data visualization
- `write-excel-file` for styled `.xlsx` exports
- TanStack Query
- Firebase Web SDK 13 for Firestore; one REST field-masked read for `users`

## Run it

```powershell
cd C:\Users\ygisa\OneDrive\Desktop\slay-the-trash-admin
npm install
npm run dev
```

A local `.env.local` is already present on this machine and is git-ignored. On another clone:

```powershell
Copy-Item .env.example .env.local
```

Then fill in the Firebase project values. The API key and project ID identify the Firebase project; this app is intended for local/trusted use.

Useful scripts:

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Typecheck and build the production bundle |
| `npm run typecheck` | TypeScript project check |
| `npm run lint` | Oxlint |
| `npm run test` | Vitest unit tests |
| `npm run data:check` | Live Firestore connection check (counts + users field-mask check) |
| `npm run deploy:preview` | Build and deploy a protected Vercel preview |
| `npm run deploy` | Build and deploy to protected Vercel production |

## Deployment (Vercel)

**Production:** https://slay-the-trash-admin.vercel.app

- Vercel Hobby project: `ygisantos-projects/slay-the-trash-admin`
- Deployment Protection: **Vercel Authentication**, scope **All Deployments**
- Unauthenticated requests, including production deep links, redirect to Vercel SSO.
- The app has no separate admin login. Access is managed by which Vercel accounts can view the project.
- Vercel Hobby does not include Password Protection and allows one external access user. More collaborators require a paid plan.
- Build settings are in `vercel.json`: Vite, output `dist`, SPA rewrites, and basic security headers.
- Firebase settings are stored as Vercel environment variables for production, preview, and development.
- Redeploy with `npm run deploy` after running `npx vercel@latest login` on the machine.

**Important security boundary:** Vercel Authentication protects the dashboard URL and its assets. It does not change Firebase access rules or make the Firestore backend private. The Unity client still uses the project's existing Firestore access model. See the [Vercel Hobby plan](https://vercel.com/docs/plans/hobby) and [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication) documentation for the hosting limits.

## What is implemented

| Route | Screen | Real source data |
| --- | --- | --- |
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
- **Global shell** — 240px solid forest sidebar, refined active indicator, subtle section labels, 64px header with breadcrumb, theme toggle, and global refresh, plus a temporary mobile navigation drawer. No project ID or security banners are shown.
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

The password is never read back from Firestore by the UI. The app does not implement its own admin login; the deployed dashboard is gated at the Vercel layer. Existing game sessions may keep their cached profile until the next login.

## Verification performed

- `npm run typecheck` — passed
- `npm run lint` — passed with 0 warnings/errors
- `npm run test` — 35 tests passed across 9 files
- `npm run build` — passed (route-level code splitting; Vite warns about shared chunks over 500 kB)
- `npm run data:check` — live Firestore check passed on 2026-12-18; it listed counts for all five collections and confirmed the field-masked `users` response contains no `password` field.
- Browser verification in headless Edge: all eight data routes plus the 404 route loaded in light and dark mode at **1440×1000** and **390×844** with no console errors and no document-level horizontal overflow. Theme persistence was confirmed after reload.
- Excel exports were downloaded and validated as `.xlsx` zip workbooks from All Users' Scores and Activity Logs.
- Browser interactions checked: activity action filter, score sort direction toggle, older quest-day navigation, usage breakdown accordion, selecting a second card collection, opening the user detail drawer, opening the mobile navigation drawer, and opening the password reset dialog.
- An isolated probe user confirmed the live reset flow: generated password length 14, displayed by default, persisted password matched, `password_update_at` was set, the audit entry was created, and the probe plus audit entry were removed. Final live counts returned to the baseline (11 users, 28 activity logs).
- Production deployment on Vercel was verified behind a temporary automation bypass: all eight routes plus 404 loaded, Firebase reads succeeded from the production domain, the theme toggle worked, and Excel export downloaded successfully. The bypass was removed afterward. Unauthenticated production URLs redirect to Vercel SSO.

The live check deliberately prints **counts and field names only**, not player data.

## Project layout

```text
vercel.json             Vite build, SPA rewrites, security headers
.vercelignore           Local env/project files excluded from Vercel uploads
src/
  App.tsx              Route-level lazy loading
  theme.ts             Light/dark tokens, typography, component overrides
  themeMode.tsx        Theme provider, persistence, system-preference default
  themeModeContext.ts  Theme mode context and hook
  index.css            Page base, Lucide stroke weight, scrollbars, focus helpers
  components/
    AppShell.tsx       240px sidebar, 64px header, theme toggle, refresh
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
  hooks/queries.ts     TanStack Query hooks and dashboard composition
  lib/
    chartColors.ts     Light/dark chart, action, dungeon, rarity, scan colors
    excel.ts           Styled multi-sheet .xlsx writer and file naming
    password.ts        Cryptographically random password generator
    labels.ts          Action display labels, initials, avatar colors
    firestoreValues.ts Firestore value readers (timestamps, numbers, maps)
    restValues.ts      Firestore REST typed-value decoder
    dates.ts           Formatting and UTC day helpers
  pages/               Responsive data screens and 404
  services/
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
docs/
  DESIGN_SYSTEM.md     Palette, type, spacing, component, and page rules
  DATA_MODEL.md        Detailed schema, mapping notes, and data gaps
```

## Scope and known limitations

1. **Trusted-access scope.** The dashboard is deployed behind Vercel Authentication (All Deployments), but the app has no admin login and Firestore rules are unchanged. Hosting protection does not make the database itself private.
2. **Only password reset writes.** The tool updates `password`/`password_update_at` and adds a best-effort activity entry. No other game data is written.
3. **Existing passwords are never read by this UI.** `users` is read through a REST field mask. The generated password is shown once after a reset and is not stored in the admin app. The Unity project is unchanged.
4. **Only best scores exist.** The game stores a personal best per dungeon. Per-run score history would require a Unity write-path change, which is intentionally not made here. See the proposed schema in the data-model doc.
5. **Large collections are bounded at 5,000 documents per read.** That is sufficient for the current dataset; usage analytics are computed client-side.
6. **No composite indexes are required by this build.** The reads use document-ID ordering and bounded batches.

This admin build is complete for the current Firebase data. If requirements later expand beyond trusted access, the natural additions would be app-level admin authentication, server-side aggregation, and a Unity score-history write path. Those are not part of this task.

See [docs/DATA_MODEL.md](docs/DATA_MODEL.md) for the exact collection paths, field names, joins, and edge cases.
