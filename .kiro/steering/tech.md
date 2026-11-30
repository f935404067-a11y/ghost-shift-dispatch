# Steering — tech

- Vanilla HTML/CSS/JS, no framework, no build step. Node 22 only for `node --test`.
- All money in USD base; FX defaults RMB 7.1, KHR 4000, editable in one `rates` object.
- All state in localStorage under key `ghost-shift-v1`; seed from `data/seed.json` on first run.
- Leaflet + OSM via CDN for the map; when offline show the precomputed road list instead.
- Tests: `node --test tests/` must pass before any commit.
