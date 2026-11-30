# Requirements — Ghost Shift （修色派工调度台）

## Product in one line

A bilingual (Chinese / Khmer / English), offline-first PWA for a Phnom Penh garment repair-colouring crew (~80 workers, 2 cars + tricycles/e-bikes): every evening the boss plans tomorrow's factory dispatch; at 07:00 the crew meets, splits into teams, and drives National Roads 1–4 to factories; workers log pieces repaired and colour recipes used; the boss sees cost, piece-rate pay and quotations in USD / RMB / KHR.

## Users

- **Boss (Felix)** — plans dispatch, assigns teams, checks cost and pay, sends quotations.
- **Team lead** — sees only their team's factory, workers, and colour recipes for the day.
- **Worker** — checks in, logs pieces done, looks up a colour recipe.

## User stories (EARS)

1. WHEN the boss opens the Dispatch board in the evening, THE SYSTEM SHALL show tomorrow's date, a list of factories (name, road, distance in km, contact), and unassigned workers, so a plan can be made in under 5 minutes.
2. WHEN a factory is assigned a team, THE SYSTEM SHALL show the route (road number, km, est. drive time) and the vehicles needed.
3. WHEN a worker finishes a batch, THE SYSTEM SHALL let them log pieces + defect type + colour recipe used, offline, and sync the count when back online.
4. WHEN the boss opens Payroll, THE SYSTEM SHALL compute each worker's pay = pieces × piece rate (default $0.08/pc, editable) in USD, RMB and KHR, with totals auto-recalculated.
5. WHEN the boss opens the Colour Book, THE SYSTEM SHALL list saved recipes (base colour + pigment ratios of 3 primaries + 压色 notes) and let them add a new recipe with a visual swatch mixer.
6. WHEN the boss opens Quotation, THE SYSTEM SHALL generate a printable quote (pieces, unit price, deposit, balance) that auto-recalculates when any number changes.
7. WHEN there is no network (factory floor), THE SYSTEM SHALL keep working fully from local data (IndexedDB + service worker) and show an "offline" badge.
8. WHEN the user switches language, THE SYSTEM SHALL switch all labels between 中文 / ខ្មែរ / English without reload.

## Non-functional

- Single static PWA: no server, no build step beyond plain HTML/CSS/JS (Node 22 only for dev server/tests).
- Must run from a public URL (GitHub Pages) and from file after install.
- All demo data is clearly marked as sample data; no real worker names.
- Dark "ghost shift" night theme: near-black background, phosphor green + amber accents, large touch targets for factory-floor use.

## Out of scope (v1)

- Real GPS tracking, real payments, user accounts/login, server sync.
