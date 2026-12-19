# Slay the Trash Admin — design system

The interface is a compact, flat, forest-green admin platform. The reference points are Linear, Vercel, and Raycast — clean layout, restrained typography, subtle borders, and precise data presentation — without copying any of them. It supports persistent light and dark themes.

## Brand and palette

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| Primary dark | `#10291F` | `#0A1D15` | Sidebar, dark player snapshot, tooltip |
| Secondary dark | `#1B3B2C` | `#1B3B2C` | Primary interactive green, active nav surface |
| Accent lime | `#B9E64B` | `#B9E64B` | Active nav indicator, brand mark, focus ring, selected row |
| Main background | `#F6F8F3` | `#0B1712` | Application background |
| Surface | `#FFFFFF` | `#10221A` | Cards, inputs, controls |
| Surface muted | `#FAFBF9` | `#0D1C15` | Table headers, quiet panels |
| Border | `#DDE5DC` | `#1F3A2C` | Cards, inputs, dividers |
| Border soft | `#E7ECE5` | `#183024` | Table body dividers |
| Primary text | `#17241C` | `#E8F0E9` | Body and headings |
| Secondary text | `#718078` | `#93A89B` | Labels, metadata, helper copy |
| Disabled text | `#94A39A` | `#6B8073` | Zero values and unavailable metadata |
| Success | `#2F7A58` | `#5FB78A` | Active accounts, success states |
| Warning | `#BF8E35` | `#D3A64D` | Retention warnings |
| Error | `#C45744` | `#D97966` | Errors and disabled states |
| Info | `#4A7893` | `#75A9C7` | Informational chart accents |

Lime is reserved for active states, focus, selection, the brand mark, and small highlights. It is not used as a general surface color. Charts have separate light and dark series so data remains readable on both surfaces. The theme toggle defaults to the operating-system preference and persists the user's choice.

## Typography

- Family: **Inter** (`@fontsource-variable/inter`), with system sans-serif fallbacks.
- Code / IDs: system monospace stack.
- Page title: 24px desktop / 22.4px mobile, weight 600, letter-spacing -0.02em.
- Card title: 13.5px, weight 600.
- Body: 13–14px; table text 13px.
- KPI labels and section labels: 10.5–11px, uppercase, weight 600, letter-spacing 0.05em.
- Helper text: 12px, secondary color.
- Numeric KPIs and scores: tabular numerals (`font-variant-numeric: tabular-nums`) so values stay aligned.
- Avoid display headings larger than 24px.

## Layout

- Sidebar: **240px**, permanent from the `md` breakpoint, temporary overlay below it.
- Header: **64px**, sticky, 1px bottom border, no shadow.
- Content: centered container up to 1480px; 16px horizontal padding on mobile, 24px tablet, 32px desktop; 20–24px vertical rhythm.
- Sidebar sections: Game management, Players, Logs.
- Shell controls: breadcrumb, theme toggle, and single global refresh action.
- The sidebar footer is intentionally empty: no project ID, database label, or security banner is shown.

## Surfaces and geometry

- Cards: 8px radius, 1px border, theme surface fill, no gradient, no drop shadow.
- Controls: 6px radius; inputs 8px; chips 6px; progress bars 3px.
- Table rows: compact 9px vertical padding; 13px body type; 1px `#E7ECE5` dividers.
- No pill-shaped buttons. No oversized rounded panels.
- Use borders and hierarchy instead of nested cards. Flat tiles are used inside panels only where the data item itself represents a distinct object (cards, quests, KPI summaries).
- Modal/dropdown/tooltip elevation is limited to functional overlays (menus, autocomplete, tooltip, focus ring).

## Components

### App shell

- Solid `#10291F` sidebar is not a gradient.
- Active navigation uses a `#1B3B2C` surface and a 2px lime indicator at the left edge.
- Inactive icons are muted; active icon is lime.
- Header refresh is a compact bordered icon button; the whole app uses the same refresh semantics.

### Page header

- Title and description only. No eyebrow labels or extra decorative graphics.
- Actions sit opposite the title on desktop and wrap full-width on mobile.
- Page descriptions are one or two lines maximum where practical.

### KPI card (`StatCard`)

- Flat white card, 16px padding.
- Small uppercase label, 24px numeric value, 12px helper, one 17px Lucide icon.
- No colored icon boxes or radial decoration.

### Section card

- White card with a 13.5px heading, optional 12px description, optional compact action.
- Contents are not duplicated inside another card.

### Data table

- Small MUI table with `TableContainer` horizontal overflow.
- Header labels are uppercase, 11px, secondary color, surface-muted background.
- Right-aligned numeric cells use tabular numerals.
- Selected rows use a faint lime tint.
- Filters and sort/filter direction controls live above the table in the same panel.
- Empty rows use the surrounding panel’s empty-state copy.

### Buttons and controls

- Buttons: 34px default height, 28px small, 6px radius, weight 600, sentence case.
- Outlined buttons: white fill, border `#DDE5DC`, hover surface-muted.
- Inputs: 8px radius, theme surface fill, theme border; focus gets a theme-appropriate outline and soft lime ring.
- Selects/autocomplete menus: 8px radius, 1px border, compact 32px rows.
- Chips: 22px height, 6px radius, 11px weight-600 text. No giant status pills.

### Notices

`InlineNotice` replaces MUI Alerts:

- 1px tinted border, 8px radius, 12px body copy, 15px Lucide icon.
- Tones: neutral, info, warning, error.
- Used for missing data and other plain-language warnings. Technical collection names, document paths, schema terms, and read-cap details are not shown.

### User avatars

- Deterministic flat background from an 8-color deep palette.
- 18–52px depending on context; initials in Inter weight 600.
- No images or external avatar services.

### Charts

- Recharts wrappers: line trend, donut, vertical bar, horizontal bar, hourly bar, radar.
- 2px line, no area gradient.
- Palette matches the brand and uses forest, olive, amber, coral, blue, and violet.
- Grid lines are `#E7ECE5`; axes omit tick lines.
- Tooltips use theme-aware dark panels with a subtle border in dark mode.
- A radar only renders when three or more dungeons have recorded bests.

## Page patterns

### Dashboard

KPI grid → trend + activity mix → recent activity + top scores. Each chart panel has equal-height intent.

### All Users’ Scores

- Compact header and one-line best-score notice.
- One “Top performers” panel lists the top three with subtle gold/silver/bronze rank badges, player avatar/name, best dungeon, and prominent right-aligned total.
- Toolbar: player search, sort key, sort direction.
- Table: rank, player, D1–D5, highlighted total-best column, account status dot, View.
- Sorting supports total best or any dungeon, ascending or descending.

### Score History

- Player autocomplete sits in the page header.
- One solid forest player snapshot, no gradient.
- Score bars, optional radar, account snapshot, and dungeon-entry timeline remain separate sections.

### Daily Quests

Date controls → KPI cards → flat definition tiles → progress table → activity feed. Definition tiles use a 2px color edge and no nested cards.

### Usage Frequency

KPI grid → trend and action mix → hourly and top-user charts → scan counters and card mix → expandable exact tables.

### Users

Account KPI cards → searchable/filterable table → right-side detail drawer. The drawer header is solid forest; the body uses flat field rows and bordered micro-panels only for water values. The password panel opens a confirmation dialog, then shows the generated password in a revealable field with Copy and Done actions. The password is shown once and is not stored in the admin app.

### Admin sign-in

A server-rendered, self-contained sign-in page with the same forest/lime brand language and automatic light/dark preference support. It has no app bundle or external asset requests. The form posts to the admin login endpoint; invalid credentials show a compact inline error.

### Admin users

KPI row → admin table. The current admin is marked “You”; other rows expose disable/enable and remove icon actions with confirmation dialogs. Status chips use the shared active/disabled language. The add-admin dialog uses the same flat bordered surface and compact inputs as the password reset flow. Admin actions are written to the activity log and exported with the page’s Excel action.

### Excel exports

Every data view has an outlined Export Excel action in the header. Exports are styled workbooks with dark header rows, frozen headers, readable column widths, and multiple sheets for combined views. The Excel writer is loaded only when an export is requested.

### Theme toggle

The header's moon/sun button switches light and dark mode. The choice is saved in local storage; first load uses the operating-system preference. Charts, notices, tables, dialogs, and all surfaces respond to the theme.

### Card Collections

Player search list on the left; collection summary, stored counters, disabled-card chips, and rarity-tinted flat card tiles on the right.

### Activity Logs

KPI row → compact filter panel → paginated table. Action labels use the same outlined-chip language as account statuses. Admin authentication and account-management events use the `Administration` action and share the dashboard action mix. The event ID and technical identifiers are not shown.

## State and interaction rules

- Loading: compact centered spinner with a 17px indicator.
- Empty: 36px outlined icon tile, 13px title, 12px helper.
- Error: compact inline notice with a Retry action.
- Truncation/cap warnings: InlineNotice warning tone.
- Refresh: one global action in the header invalidates active React Query data.
- Motion: only functional transitions (hover/border/focus) and Recharts animation. No parallax or decorative motion.
- Keyboard: table rows with click behavior are focusable and activate with Enter/Space; controls use native MUI keyboard behavior.

## Implementation anchors

- Tokens and component overrides: `src/theme.ts`
- Theme provider and persistence: `src/themeMode.tsx`, `src/themeModeContext.ts`
- Global shell: `src/components/AppShell.tsx`
- Admin account menu and password dialog: `src/components/AdminAccountMenu.tsx`, `src/components/ChangeAdminPasswordDialog.tsx`
- Shared primitives: `src/components/PageHeader.tsx`, `SectionCard.tsx`, `StatCard.tsx`, `DataTable.tsx`, `InlineNotice.tsx`, `QueryStates.tsx`, `ExportButton.tsx`
- Password reset dialog: `src/components/PasswordResetDialog.tsx`
- Admin sign-in page and gate: `server/admin/loginPage.ts`, `proxy.ts`
- Password generation: `src/lib/password.ts`
- Workbook writer: `src/lib/excel.ts`
- Chart wrappers: `src/components/charts/`
- Theme-aware chart colors: `src/lib/chartColors.ts`
- Page implementations: `src/pages/`
