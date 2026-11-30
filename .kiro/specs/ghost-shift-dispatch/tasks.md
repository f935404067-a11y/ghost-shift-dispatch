# Tasks — Ghost Shift （修色派工调度台）

- [x] 1. Scaffold: `index.html` shell + 5 tabs, `styles.css` ghost-shift dark theme, `manifest.json`, `sw.js`
- [x] 2. Seed data: `data/seed.json` — 6 factories on NR1–NR4, 12 sample workers, 6 colour recipes
- [x] 3. Dispatch board: tomorrow's plan, assign workers to factories, vehicle hints, offline badge
- [x] 4. Map tab: Leaflet + OSM, factory markers, road + km + drive-time list, offline fallback list
- [x] 5. Colour Book: recipe list + RYB mixer (3 primaries + white/black + 压色 note) + live swatch canvas
- [x] 6. Payroll: pieces log per worker, pay = pieces × rate, USD/RMB/KHR totals, auto-recalc
- [x] 7. Quotation: printable quote (pieces, unit price, deposit, balance), auto-recalc
- [x] 8. i18n: zh / km / en switch for all labels (Khmer translations marked unchecked by native speaker)
- [x] 9. Tests: `node --test tests/` — pay monotonicity, quote deposit+balance==total, mixer ratios sum to 100%
- [ ] 10. Deploy: GitHub Pages public URL; verify from a clean browser
- [ ] 11. Video script: 3-minute demo script (problem → dispatch → map → colour → payroll → quote)
- [ ] 12. README + LICENSE (MIT) + Kiro usage write-up (`KIRO-USAGE.md`)
