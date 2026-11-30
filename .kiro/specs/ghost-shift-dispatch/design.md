# Design — Ghost Shift （修色派工调度台）

## Stack

- **No build step**: vanilla HTML + CSS + JS, one `index.html` + `app.js` + `styles.css`. Why: judges must run it from a static host with zero setup; factory phones are low-end.
- **Offline-first**: service worker caches the app shell; data in `localStorage` (v1; IndexedDB noted as v2). All state survives reload.
- **Map**: Leaflet via CDN with OpenStreetMap tiles + a static fallback list when offline (roads NR1–NR4, distances precomputed; no live routing API needed).
- **Money**: one `rates` object (USD base; RMB 7.1, KHR 4000 defaults, editable) — every money cell renders USD / RMB / KHR.
- **Colour science**: pigment mixer works in RYB-ish space: three primaries (red/yellow/blue) as sliders + white/black + 压色 (pressing/over-dye) step; swatch rendered live on a canvas; recipe = ratios + notes, saved to the Colour Book.

## File layout

```
ghost-shift/
  index.html          # app shell, 5 tabs: Dispatch / Map / Colour Book / Payroll / Quote
  styles.css          # ghost-shift dark theme
  app.js              # state, rendering, i18n (zh/km/en), money, colour mixer
  sw.js               # service worker (cache-first app shell)
  manifest.json       # PWA manifest
  data/
    seed.json         # sample factories (NR1–NR4), 12 sample workers, 6 recipes
  tests/
    calc.test.mjs     # node:test — pay, quote and mixer math
  .kiro/
    specs/ghost-shift-dispatch/{requirements,design,tasks}.md
    steering/{product,tech,structure}.md
    hooks.json        # hook definitions (see below)
```

## Kiro features used (honest record)

- **Spec-driven development**: this spec (requirements → design → tasks) written first, in Kiro's three-file format under `.kiro/specs/`, before code.
- **Steering**: `.kiro/steering/` product/tech/structure docs so every agent session shares the same rules.
- **Agent hooks** (declared in `.kiro/hooks.json`): on save of `app.js` run `node --test tests/`; on save of a spec file, check tasks.md checkboxes stay in sync.
- **MCP**: none in v1 (no external service needed; documented as a deliberate choice).
- **Property-based testing**: `tests/` includes property checks (pay is monotonic in pieces; quote deposit + balance == total; mixer ratios sum to 100%).
- **Kiro CLI**: installed 3.7.1; `kiro-cli chat` runs the task list once login (device flow, Felix's GitHub) is confirmed.

## Data model (sample)

- Factory: { id, name, road ("NR1".."NR4"), km, contact, piecesPerDay, rate }
- Worker: { id, name (sample), skill, vehicle, team }
- Assignment: { date, factoryId, workerIds[], vehicle }
- Recipe: { id, name, base, r, y, b, white, black, pressNote }
- PieceLog: { date, workerId, factoryId, pieces, recipeId }
