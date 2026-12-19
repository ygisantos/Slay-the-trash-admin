# Slay the Trash data model

This document describes what the Unity game actually writes, as verified against the game scripts and a live Firestore read of project `slay-the-trash-42545`. Field names are exact; spelling quirks such as `recicled_trash` are intentional because they are the stored names. The admin project now has its own server-side admin sign-in and private admin account store; that auth data lives in Vercel Blob, not in the game's Firestore schema. Its game-data write remains the password reset and its matching activity entry, plus `Administration` entries for admin auth/account changes. Firebase access rules are unchanged. The Unity project is not modified.

## Source files in the Unity project

The admin data layer is based on these scripts under `Assets/Scripts` (plus a few related gameplay scripts):

- `FBActivityLog.cs` — `activity_logs`
- `FBAuthentication.cs` — `users`, `Points`
- `FBLeaderboard.cs` — `Points`
- `FBCardCollection.cs` — `card_collections`
- `FBDailyQuest.cs` — `daily_quest` and its `users` subcollection
- `FirebaseManager.cs` / `FirebaseDataHelper.cs` — Firestore access and value helpers
- `../_Scripts/Canvas/ScoreCanva.cs` — best-score submission
- `../_Scripts/Main_Menu_Scripts/DungeonChecker.cs` — "User played Dungeon N" activity entries
- `../_Scripts/Main_Menu_Scripts/DungeonsHandler.cs` — card scan counter reads
- `DailyQuestManager.cs` — quest definitions and progress behavior

## Collections

### `users`

Document ID: a GUID string (`userId`), generated with `Guid.NewGuid().ToString()`.

| Field | Stored shape | Admin model | Notes |
| --- | --- | --- | --- |
| `userId` | string | `userId` | GUID; document ID normally matches |
| `username` | string | `username` | Lowercased by the game |
| `email` | string or null | `email` | Lowercased; optional |
| `password` | string | **not fetched** | Plaintext in the game. The admin app never requests it |
| `currencies` | map | `currencies` | `{ total_water, used_water }` |
| `currencies.total_water` | integer | `currencies.totalWater` | Earned water |
| `currencies.used_water` | integer | `currencies.usedWater` | Spent on skills |
| `unlocked_skills` | array of strings | `unlockedSkills` | May be missing on legacy accounts |
| `disabled` | boolean | `disabled` | Login is blocked by the game when true |
| `disabled_at` | timestamp or null | `disabledAt` | |
| `registered_at` | timestamp | `registeredAt` | |
| `created_at` | timestamp | `createdAt` | |
| `logged_in_at` | timestamp or null | `loggedInAt` | Updated on login |
| `email_update_at` | timestamp or null | `emailUpdatedAt` | |
| `password_update_at` | timestamp or null | `passwordUpdatedAt` | |

Derived: `availableWater = max(0, totalWater - usedWater)`.

Admin fetches this collection through the REST API with field masks, so the admin app does not request credential values.

Password reset mirrors `FBAuthentication.ChangePassword`: it writes a new generated password and a server timestamp to `password_update_at` on the matching `users` document. It then makes a best-effort `Authentication` entry in `activity_logs` with the generated-password action description. The credential value is shown once in the admin UI and is never read back from Firestore by the admin app.

### `Points`

Document ID: `username`.

| Field | Stored shape | Admin model | Notes |
| --- | --- | --- | --- |
| `userId` | string | `userId` | GUID from `users` |
| `username` | string | `username` | |
| `total_trash` | integer | `totalTrash` | Incremented on scans |
| `recicled_trash` | integer | `recycledTrash` | Stored typo; do not rename in the admin contract |
| `non_bio_trash` | integer | `nonBioTrash` | |
| `bio_trash` | integer | `bioTrash` | |
| `dailies` | integer | `dailies` | Incremented when a daily reward is claimed |
| `dun1`–`dun5` | integer | `dungeonBestScores[1..5]` | Personal best only |
| `plastic_scan_count` | integer | `scanCounts.plastic` | |
| `paper_scan_count` | integer | `scanCounts.paper` | |
| `food_waste_scan_count` | integer | `scanCounts.foodWaste` | |
| `metal_scan_count` | integer | `scanCounts.metal` | |
| `e_waste_scan_count` | integer | `scanCounts.ewaste` | May be absent on older documents |

Missing numeric fields default to `0` in the admin mappers.

#### Score history gap

The Unity method `FBLeaderboard.SubmitDungeonHighScore` reads the existing `dunN` field and writes only when `score > best`. There is:

- no `score_history` collection
- no timestamp per score
- no per-run score in `activity_logs`
- no score amount in "User played Dungeon N" entries

Therefore the admin's **Score history** screen is correctly an all-time **best score per dungeon** view. It cannot show prior runs or progressive score history.

**Proposed (not implemented, not currently read by the admin):** add an append-only document when the score screen submits a result, for example a future `score_history` collection with `username`, `userId`, `dungeon`, `score`, `is_new_best`, `run_at` (timestamp), and an optional `run_id`. That would require a Unity write-path change, which is intentionally out of scope here. The score-history UI uses only existing `Points` and `activity_logs` data and calls out the limitation.

### `card_collections`

Document ID: `username`.

| Field | Stored shape | Admin model | Notes |
| --- | --- | --- | --- |
| `username` | string | `username` | |
| `cards` | array of maps | `cards` | Each map has `trashType`, `cardName`, `rarity`; duplicates are stored as repeated entries |
| `disabled_cards` | array of strings | `disabledCards` | Optional until the player toggles a card |
| `plastic_scan_count` | integer | `storedScanCounts.plastic` | Legacy/duplicate counter |
| `paper_scan_count` | integer | `storedScanCounts.paper` | Legacy/duplicate counter |
| `food_waste_scan_count` | integer | `storedScanCounts.foodWaste` | Legacy/duplicate counter |

`rarity` values used by the Unity debug enum are `0 = Bronze`, `1 = Silver`, `2 = Gold`. Unknown values are displayed as `Rarity N` in the admin model.

`FBCardCollection.GetDungeonCounters` can fall back to counting card entries by trash type when the counter fields are missing. The admin keeps the stored counters separate and also computes card counts from the `cards` array; they are not assumed to be identical.

Waste-type normalization in the admin: trims, lowercases, converts `plastic bottle` to `plastic`, and `e_waste`/`ewaste` to `e-waste`. Other card-type labels are kept as their normalized text.

### `activity_logs`

Document ID: Firestore auto-ID.

| Field | Stored shape | Admin model |
| --- | --- | --- |
| `username` | string | `username` |
| `date_time` | timestamp | `occurredAt` |
| `action` | string | `action` |
| `description` | string | `description` |

Write paths observed in the game:

- `Authentication`: account creation, login/logout, password/email change, app open
- `Game`: dungeon entry ("User played Dungeon N"), skill purchase/respec
- `Collection`: card obtained/disabled, collection reset
- `DailyQuest`: progress update, reward claim
- `Leaderboard`: scans

App opens with no restored session are written with username `guest`. The admin excludes `guest` from the distinct tracked-user count while still keeping guest events in totals and the user table.

Action strings are free text at storage level; the game constants are `Authentication`, `Game`, `Collection`, `DailyQuest`, and `Leaderboard`.

### `daily_quest`

Root document ID: UTC date string `yyyy-MM-dd`.

Root fields:

| Field | Stored shape | Notes |
| --- | --- | --- |
| `date` | string | Same day key as the document ID |
| `schemaVersion` | integer | Added in newer schema; may be absent |
| `quest1`–`quest5` | maps | `{ title, minAmount, maxAmount, amount, wasteType? }` |

`wasteType` was added later. `amount` is the rolled target for that day.

Per-user progress path: `daily_quest/{date}/users/{username}`.

| Field | Stored shape | Notes |
| --- | --- | --- |
| `username` | string | |
| `quest1_progress`–`quest5_progress` | integer | defaults to 0 |
| `quest1_completed`–`quest5_completed` | boolean | defaults to false |
| `quest1_rewarded`–`quest5_rewarded` | boolean | may be absent on older schema |
| `seen_types` | array of strings | optional; used by variety quests |

The admin reads root date documents in one bounded query and then reads the selected date's `users` subcollection. It does not use an unfiltered collection-group query because the top-level collection is also named `users`.

DailyQuest activity entries are filtered from `activity_logs` by action and by the selected UTC date. Progress documents themselves are not activity logs.

## Admin joins and derived data

### Players and scores

- Primary join: lowercase `username` between `users` and `Points`.
- Scoreboard rows include:
  - account-only players (`users` present, no `Points`) with zero scores
  - Points-only players (no current `users` document) with `hasAccount = false`
- "Total best" is the sum of `dun1`–`dun5`, not an official game total.

### Usage frequency

Derived in `src/services/analytics`:

- `summarizeActivity(logs)` — totals, distinct non-guest users, guest events, counts by action, UTC day, UTC hour, and username.
- `summarizeScanStats(points)` — totals for scan fields and daily rewards.
- `summarizeCardCollections(collections)` — card copies, unique name/type/rarity entries, unique names, disabled entries, copies by waste type.

UTC is used for day/hour grouping so that activity day keys and `daily_quest` date keys use the same clock. Table timestamps are displayed in the browser's local timezone; the activity filter labels its date inputs as UTC.

### Client read strategy

- `activity_logs`, `Points`, `card_collections`, and `daily_quest` roots use the Firebase Web SDK.
- Reads are batched with `orderBy(documentId())`, `startAfter`, and `limit`, avoiding composite indexes.
- The default bound is 5,000 documents per collection. The reader fetches one extra document to detect truncation; pages show a plain warning when records are missing.
- Filtering and aggregation happen client-side, so text search over descriptions works and no composite indexes are required.
- `users` uses REST because the Web SDK lacks field projection. The REST request supplies explicit `mask.fieldPaths` and omits `password`.

The admin reads bounded sets and aggregates in the browser. Moving filtering or aggregation server-side would be a future change if the data grows.

## Scope and caveats

1. **Local-only scope.** No admin authentication or rules changes are included; this is intended for local/trusted use.
2. **Plaintext passwords remain in game data.** The admin field mask prevents this app from requesting existing passwords. Reset writes a newly generated password and its update timestamp. No Unity change is made.
3. **Only password reset writes.** The admin updates `users.password` / `users.password_update_at` and adds a best-effort activity entry. Other game data is not modified by this tool.
4. **Score history beyond best scores does not exist.** It would require a Unity write path, which is intentionally out of scope.
5. **Reads are bounded at 5,000 documents.** Pages flag when a collection reaches the limit.
6. **Missing fields are normalized conservatively.** Optional/missing values become zero, false, null, or empty arrays; no attempt is made to repair game data.
7. **Timestamps and dates.** Firestore timestamps are converted to `Date`; daily quest dates are day-key strings, not Date objects.
