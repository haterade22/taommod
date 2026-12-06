# TAOM visit counter

Our own page-view counter for `taommod.com`. It is not deployed: the host is not chosen yet, and the site's
`COUNTER_URL` (`src/lib/counter.ts`) stays empty until it is, so no page sends a view.

## What it stores and does not store

### Stored

- One snapshot per UTC day. The file store writes `/data/YYYY-MM-DD.json`:
  ```json
  { "day": "2026-12-06", "rows": { "/|discord": 100 }, "overflow": 0, "minuteBucket": 29941920, "minuteCount": 100 }
  ```
- `rows` keys are `<path>|<source>`:
  - `path` is lowercased and matched against `PAGES_URL` (default `https://taommod.com/counter-pages.json`, which the
    site builds). The list is read at start and each hour. A response over 1 MB is refused and the last good list
    stays; entries longer than 300 characters are skipped, and at most 5,000 entries are kept. A path not in the list,
    or past 500 distinct paths in a day, counts as `/other`.
  - `source` is one of `patreon`, `discord`, `launcher`, `rss`, `none`; anything else counts as `other`.
- `overflow` counts views above 600 in one UTC clock minute. `minuteBucket` and `minuteCount` are saved, so the cap
  holds over a restart (an older snapshot without them still loads).
- Counts are written every 60 seconds (one write at a time), at the UTC day change (before the new day counts), and
  on `SIGTERM` or `SIGINT`. The file store writes a temp file and renames it. A snapshot that fails to write, the old
  day included, is kept and retried on each later flush until it is written. On shutdown the server flushes, closes
  within 2 seconds (it ends open requests after that), and flushes again.
- At start, a missing day file starts empty. Any other read error stops the process with a non-zero exit, so the
  service manager restarts it and the file stays untouched. A file with invalid JSON or the wrong `day` is renamed to
  `<day>.json.bad-<epoch ms>`, one error line is logged without request data, and the day starts empty.

### Not stored

- No IP address and no IP hash.
- No User-Agent, cookie, Referer, query string, session id or time of a single request.
- `server.js` reads only the HTTP method, the URL path, `Content-Type`, `Content-Length`, `Origin` and the body (300
  bytes at most). It never reads `remoteAddress` or another header. It logs only start-up, shutdown, a renamed bad
  file and write errors. A test fails if `server.js` ever names `remoteAddress` or an identifying header.
- The host in front of the counter must also keep IPs and User-Agents out of its own logs. Check that on the chosen
  host with `logcheck.sh` (below) before going live.

Content blockers drop beacons unevenly, and anyone under the cap can send views. Read the numbers as a lower bound of
accepted views, not as people.

## Other hosts

`createApp` takes an optional `store`: `load(day)` returns the saved snapshot (the JSON above) or `null`, and
`write(snapshot)` saves one. Without it, the file store under `DATA_DIR` is used. A host with no file system (a
function or a worker) passes its own store; the counting logic does not change.

## Running the tests

Node 20 or newer, no `npm install`:

```bash
npm run test:counter
```

CI runs the same step in the `quality` job of `preview.yml` and `deploy.yml`.

## Before going live

Going live needs Mike's word on the host, and these checks on that host, in this order:

1. **Load:** `node counter/loadtest.js --counter-url <counter>/v --launcher-url <a launcher download URL> --rpm 10000 --minutes 5`.
   It prints `RESULT: PASS` and exits 0, or `RESULT: FAIL` with each reason and exits 1. Its bars: the launcher
   probe's p95 rises 20 ms or less, no launcher probe fails, and the run sends 98 % or more of its target.
2. **Privacy:** send one view from a test IP with a marker string as its User-Agent, then run
   `./counter/logcheck.sh <test-ip> [ua-marker]` where the host's logs are, with the counter running and stopped.
   Exit 0 means no hit; 1 means a hit; 2 means a log could not be read. Only 0 passes. The script's container names
   (`lotraom-caddy`, `lotraom-visits`) come from the cancelled Docker plan: change them for the chosen host.
3. **Accuracy:** send 100 views of `/?from=discord`, restart the counter, and read exactly 100 before and after.
4. Then set `COUNTER_URL` in `src/lib/counter.ts`, change the Privacy page line "Usage tracking: None" in the same
   commit, and deploy the site.

## Undo

1. Empty `COUNTER_URL` and deploy the site: no page sends a view.
2. Stop the counter on its host and delete its stored day files. They hold counts only, so no personal data purge is
   needed.
