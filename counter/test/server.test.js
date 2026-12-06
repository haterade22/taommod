'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const {
  MAX_BODY_BYTES,
  MAX_PATHS_PER_DAY,
  MAX_VIEWS_PER_MINUTE,
  ALLOWED_ORIGIN,
  utcDay,
  utcMinute,
  parseBody,
  parsePageList,
  normalisePath,
  normaliseSource,
  isAllowedOrigin,
  isPlainTextContentType,
  createDayState,
  rollDayIfNeeded,
  recordView,
  loadDayFile,
  createApp,
} = require('../server');

function makeRequest(port, options, body) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        method: options.method || 'POST',
        path: options.path || '/v',
        headers: options.headers || {},
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );

    req.on('error', (err) => {
      reject(err);
    });

    if (body !== undefined) {
      if (Array.isArray(body)) {
        for (const chunk of body) {
          req.write(chunk);
        }
      } else {
        req.write(body);
      }
    }
    req.end();
  });
}

async function startTestApp(options = {}) {
  const dataDir = options.dataDir || await fs.mkdtemp(path.join(os.tmpdir(), 'lotraom-visits-'));
  const app = await createApp({
    dataDir,
    pagesUrl: options.pagesUrl || 'https://taommod.com/counter-pages.json',
    fetchImpl: options.fetchImpl || (async () => ({
      ok: true,
      text: async () => JSON.stringify(['/', '/download', '/guides/install']),
    })),
    now: options.now || (() => Date.UTC(2026, 11, 5, 12, 0, 0)),
    flushIntervalMs: options.flushIntervalMs ?? 60 * 60 * 1000,
    pagesRefreshMs: options.pagesRefreshMs ?? 60 * 60 * 1000,
    maxViewsPerMinute: options.maxViewsPerMinute,
    maxPathsPerDay: options.maxPathsPerDay,
    shutdownTimeoutMs: options.shutdownTimeoutMs,
    store: options.store,
  });

  await new Promise((resolve) => app.server.listen(0, '127.0.0.1', resolve));
  const port = app.server.address().port;
  return { app, port, dataDir };
}

describe('pure helpers', () => {
  it('parses path and source lines including CRLF and trailing newlines', () => {
    assert.deepEqual(parseBody('/\ndiscord'), { path: '/', source: 'discord' });
    assert.deepEqual(parseBody('/Download\r\npatreon\r\n'), { path: '/Download', source: 'patreon' });
    assert.deepEqual(parseBody('/only-path'), { path: '/only-path', source: '' });
    assert.deepEqual(parseBody(''), { path: '', source: '' });
  });

  it('parses valid page lists and rejects invalid JSON or non-arrays', () => {
    const pages = parsePageList('["/", "/Guides/Install"]');
    assert.ok(pages instanceof Set);
    assert.equal(pages.has('/'), true);
    assert.equal(pages.has('/guides/install'), true);
    assert.equal(parsePageList('{"a":1}'), null);
    assert.equal(parsePageList('not-json'), null);
  });

  it('lowercases paths before matching page list and folds unknown or unloaded paths to /other', () => {
    const allowed = new Set(['/', '/guides/install']);
    assert.equal(normalisePath('/Guides/Install', allowed), '/guides/install');
    assert.equal(normalisePath('/secret/1.2.3.4', allowed), '/other');
    assert.equal(normalisePath('/guides/install?from=discord', allowed), '/other');
    assert.equal(normalisePath('/', new Set()), '/other');
    assert.equal(normalisePath('/', null), '/other');
  });

  it('accepts only patreon, discord, launcher, rss, none and maps everything else to other', () => {
    for (const src of ['patreon', 'discord', 'launcher', 'rss', 'none']) {
      assert.equal(normaliseSource(src), src);
    }
    assert.equal(normaliseSource('Discord'), 'discord');
    assert.equal(normaliseSource('reddit'), 'other');
    assert.equal(normaliseSource(''), 'other');
    assert.equal(normaliseSource(null), 'other');
  });

  it('allows absent Origin or exact https://taommod.com only', () => {
    assert.equal(isAllowedOrigin(undefined), true);
    assert.equal(isAllowedOrigin(ALLOWED_ORIGIN), true);
    assert.equal(isAllowedOrigin('https://evil.example'), false);
    assert.equal(isAllowedOrigin('http://taommod.com'), false);
    assert.equal(isAllowedOrigin('https://taommod.com/'), false);
    assert.equal(isAllowedOrigin(''), false);
  });

  it('checks text/plain content type with optional parameters', () => {
    assert.equal(isPlainTextContentType('text/plain'), true);
    assert.equal(isPlainTextContentType('text/plain; charset=utf-8'), true);
    assert.equal(isPlainTextContentType('TEXT/PLAIN;charset=UTF-8'), true);
    assert.equal(isPlainTextContentType('application/json'), false);
    assert.equal(isPlainTextContentType(undefined), false);
  });

  it('caps distinct paths per day at 500 and folds extras to /other', () => {
    const pages = new Set();
    for (let i = 1; i <= MAX_PATHS_PER_DAY + 2; i += 1) {
      pages.add(`/p/${i}`);
    }

    let state = createDayState('2026-12-05');
    let nowMs = Date.UTC(2026, 11, 5, 1, 0, 0);

    for (let i = 1; i <= MAX_PATHS_PER_DAY; i += 1) {
      nowMs += 1000;
      const res = recordView(state, `/p/${i}`, 'none', pages, nowMs);
      state = res.state;
      assert.equal(state.rows[`/p/${i}|none`], 1);
    }

    // Repeat existing path with a different source stays under that path
    nowMs += 1000;
    state = recordView(state, '/p/1', 'discord', pages, nowMs).state;
    assert.equal(state.rows['/p/1|discord'], 1);

    // 501st and 502nd distinct paths fold to /other
    nowMs += 1000;
    state = recordView(state, `/p/${MAX_PATHS_PER_DAY + 1}`, 'rss', pages, nowMs).state;
    nowMs += 1000;
    state = recordView(state, `/p/${MAX_PATHS_PER_DAY + 2}`, 'rss', pages, nowMs).state;
    assert.equal(state.rows[`/p/${MAX_PATHS_PER_DAY + 1}|rss`], undefined);
    assert.equal(state.rows['/other|rss'], 2);
  });

  it('sends views above 600 in a clock minute to overflow and resets on the next minute', () => {
    const pages = new Set(['/']);
    let state = createDayState('2026-12-05');
    const minuteOne = Date.UTC(2026, 11, 5, 10, 0, 15);

    for (let i = 0; i < MAX_VIEWS_PER_MINUTE; i += 1) {
      const res = recordView(state, '/', 'discord', pages, minuteOne);
      state = res.state;
      assert.equal(res.counted, true);
      assert.equal(res.overflowed, false);
    }
    assert.equal(state.rows['/|discord'], MAX_VIEWS_PER_MINUTE);
    assert.equal(state.overflow, 0);

    // 601st and 602nd views in the same clock minute go only to overflow
    for (let i = 0; i < 2; i += 1) {
      const res = recordView(state, '/', 'discord', pages, minuteOne + 10000);
      state = res.state;
      assert.equal(res.counted, false);
      assert.equal(res.overflowed, true);
    }
    assert.equal(state.rows['/|discord'], MAX_VIEWS_PER_MINUTE);
    assert.equal(state.overflow, 2);

    // Next UTC clock minute resumes normal counting
    const minuteTwo = Date.UTC(2026, 11, 5, 10, 1, 0);
    const res = recordView(state, '/', 'discord', pages, minuteTwo);
    state = res.state;
    assert.equal(res.counted, true);
    assert.equal(state.rows['/|discord'], MAX_VIEWS_PER_MINUTE + 1);
    assert.equal(state.overflow, 2);
  });

  it('returns the old day snapshot on UTC midnight roll before counting the new day', () => {
    const pages = new Set(['/']);
    let state = createDayState('2026-12-05');
    state = recordView(state, '/', 'patreon', pages, Date.UTC(2026, 11, 5, 23, 59, 59)).state;

    const rolled = rollDayIfNeeded(state, Date.UTC(2026, 11, 6, 0, 0, 0));
    assert.deepEqual(rolled.rolledSnapshot, {
      day: '2026-12-05',
      rows: { '/|patreon': 1 },
      overflow: 0,
      minuteBucket: utcMinute(Date.UTC(2026, 11, 5, 23, 59, 59)),
      minuteCount: 1,
    });
    assert.equal(rolled.state.day, '2026-12-06');
    assert.deepEqual({ ...rolled.state.rows }, {});
    assert.equal(rolled.state.overflow, 0);
  });

  it('enforces 1 MB body limit, 5000 entry cap, and 300 character entry limit in parsePageList', () => {
    const oversized = JSON.stringify(['/' + 'a'.repeat(1024 * 1024)]);
    assert.equal(parsePageList(oversized), null);

    const exact300 = '/' + 'a'.repeat(299);
    const over300 = '/' + 'a'.repeat(300);
    const filtered = parsePageList(JSON.stringify([exact300, over300, '/ok']));
    assert.ok(filtered instanceof Set);
    assert.equal(filtered.has(exact300), true);
    assert.equal(filtered.has(over300), false);
    assert.equal(filtered.has('/ok'), true);

    const many = [];
    for (let i = 0; i < 5050; i += 1) {
      many.push(`/p/${i}`);
    }
    const capped = parsePageList(JSON.stringify(many));
    assert.ok(capped instanceof Set);
    assert.equal(capped.size, 5000);
    assert.equal(capped.has('/p/0'), true);
    assert.equal(capped.has('/p/4999'), true);
    assert.equal(capped.has('/p/5000'), false);
  });
});

describe('HTTP server and persistence', () => {
  it('counts through a store passed in, so the counting logic needs no file system', async () => {
    const written = [];
    const store = {
      load: async (day) => ({ day, rows: { '/|discord': 4 }, overflow: 1 }),
      write: async (snapshot) => {
        written.push(snapshot);
      },
    };
    const { app, port, dataDir } = await startTestApp({ store });
    try {
      const res = await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/\ndiscord'
      );
      assert.equal(res.statusCode, 204);
      await app.flush();
      assert.equal(written.length, 1);
      assert.equal(written[0].rows['/|discord'], 5);
      assert.equal(written[0].overflow, 1);
      assert.deepEqual(await fs.readdir(dataDir), []);
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('serves empty 200 on GET /health and 404 on unknown routes, methods, or query strings', async () => {
    const { app, port, dataDir } = await startTestApp();
    try {
      const health = await makeRequest(port, { method: 'GET', path: '/health' });
      assert.equal(health.statusCode, 200);
      assert.equal(health.body, '');
      assert.equal(health.headers['cache-control'], 'no-store');
      assert.equal(health.headers['set-cookie'], undefined);

      for (const reqOpts of [
        { method: 'GET', path: '/v' },
        { method: 'PUT', path: '/v' },
        { method: 'POST', path: '/' },
        { method: 'POST', path: '/v?from=discord' },
        { method: 'POST', path: '/health' },
      ]) {
        const res = await makeRequest(port, reqOpts);
        assert.equal(res.statusCode, 404);
      }
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('enforces text/plain Content-Type, 300-byte body cap, and 204 response headers', async () => {
    const { app, port, dataDir } = await startTestApp();
    try {
      const wrongType = await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'application/json' } },
        '/\nnone'
      );
      assert.equal(wrongType.statusCode, 415);

      const exact300 = '/' + 'a'.repeat(MAX_BODY_BYTES - 1);
      const ok300 = await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
        exact300
      );
      assert.equal(ok300.statusCode, 204);
      assert.equal(ok300.headers['cache-control'], 'no-store');
      assert.equal(ok300.headers['set-cookie'], undefined);
      assert.equal(ok300.body, '');

      const over300 = '/' + 'a'.repeat(MAX_BODY_BYTES);
      const tooLargeCL = await makeRequest(
        port,
        {
          method: 'POST',
          path: '/v',
          headers: {
            'Content-Type': 'text/plain',
            'Content-Length': String(Buffer.byteLength(over300)),
          },
        },
        over300
      );
      assert.equal(tooLargeCL.statusCode, 413);

      const tooLargeChunked = await makeRequest(
        port,
        {
          method: 'POST',
          path: '/v',
          headers: {
            'Content-Type': 'text/plain',
            'Transfer-Encoding': 'chunked',
          },
        },
        ['/' + 'b'.repeat(200), 'c'.repeat(101)]
      );
      assert.equal(tooLargeChunked.statusCode, 413);

      // Only the 300-byte request counted (unlisted path -> /other, missing source -> other)
      assert.deepEqual({ ...app.getState().rows }, { '/other|other': 1 });
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('counts absent Origin and https://taommod.com, returns 204 without counting other Origins', async () => {
    const { app, port, dataDir } = await startTestApp();
    try {
      const noOrigin = await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/\ndiscord'
      );
      assert.equal(noOrigin.statusCode, 204);

      const goodOrigin = await makeRequest(
        port,
        {
          method: 'POST',
          path: '/v',
          headers: { 'Content-Type': 'text/plain', Origin: 'https://taommod.com' },
        },
        '/\ndiscord'
      );
      assert.equal(goodOrigin.statusCode, 204);

      const badOrigin = await makeRequest(
        port,
        {
          method: 'POST',
          path: '/v',
          headers: { 'Content-Type': 'text/plain', Origin: 'https://other.example' },
        },
        '/\ndiscord'
      );
      assert.equal(badOrigin.statusCode, 204);

      assert.deepEqual({ ...app.getState().rows }, { '/|discord': 2 });
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('counts all paths as /other before a page list loads and keeps the last list if refresh fails', async () => {
    let mode = 'fail';
    const fetchImpl = async () => {
      if (mode === 'fail') {
        throw new Error('network down');
      }
      return { ok: true, text: async () => JSON.stringify(['/download']) };
    };

    const { app, port, dataDir } = await startTestApp({ fetchImpl });
    try {
      await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/download\nlauncher'
      );
      assert.equal(app.getState().rows['/other|launcher'], 1);

      mode = 'ok';
      const ok = await app.refreshPages();
      assert.equal(ok, true);

      await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/Download\nlauncher'
      );
      assert.equal(app.getState().rows['/download|launcher'], 1);

      // Next refresh fails: keep the previous list
      mode = 'fail';
      const failed = await app.refreshPages();
      assert.equal(failed, false);

      await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/download\nlauncher'
      );
      assert.equal(app.getState().rows['/download|launcher'], 2);
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('enforces the 600 views per clock minute cap over HTTP', async () => {
    const { app, port, dataDir } = await startTestApp();
    try {
      for (let i = 0; i < 605; i += 1) {
        const res = await makeRequest(
          port,
          { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain', Origin: ALLOWED_ORIGIN } },
          '/\nnone'
        );
        assert.equal(res.statusCode, 204);
      }
      assert.equal(app.getState().rows['/|none'], 600);
      assert.equal(app.getState().overflow, 5);
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('reloads today file on restart and leaves no temp files behind', async () => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lotraom-visits-restart-'));
    const fixedNow = () => Date.UTC(2026, 11, 5, 14, 0, 0);
    const day = utcDay(fixedNow());

    try {
      const first = await startTestApp({ dataDir, now: fixedNow });
      for (let i = 0; i < 100; i += 1) {
        const res = await makeRequest(
          first.port,
          { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain', Origin: ALLOWED_ORIGIN } },
          '/\ndiscord'
        );
        assert.equal(res.statusCode, 204);
      }
      await first.app.stop();

      const filesAfterFirst = await fs.readdir(dataDir);
      assert.deepEqual(filesAfterFirst, [`${day}.json`]);

      const savedFirst = JSON.parse(await fs.readFile(path.join(dataDir, `${day}.json`), 'utf8'));
      assert.deepEqual(savedFirst, {
        day,
        rows: { '/|discord': 100 },
        overflow: 0,
        minuteBucket: utcMinute(fixedNow()),
        minuteCount: 100,
      });

      const second = await startTestApp({ dataDir, now: fixedNow });
      try {
        assert.equal(second.app.getState().rows['/|discord'], 100);
        await makeRequest(
          second.port,
          { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain', Origin: ALLOWED_ORIGIN } },
          '/\ndiscord'
        );
      } finally {
        await second.app.stop();
      }

      const savedSecond = JSON.parse(await fs.readFile(path.join(dataDir, `${day}.json`), 'utf8'));
      assert.deepEqual(savedSecond, {
        day,
        rows: { '/|discord': 101 },
        overflow: 0,
        minuteBucket: utcMinute(fixedNow()),
        minuteCount: 101,
      });
    } finally {
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('flushes the old day file on UTC midnight before counting the new day', async () => {
    let currentNow = Date.UTC(2026, 11, 5, 23, 59, 50);
    const { app, port, dataDir } = await startTestApp({ now: () => currentNow });

    try {
      await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/\npatreon'
      );
      await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/\npatreon'
      );

      // Advance past UTC midnight and send one view for the new day
      currentNow = Date.UTC(2026, 11, 6, 0, 0, 5);
      const res = await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/download\nrss'
      );
      assert.equal(res.statusCode, 204);

      // Old day must already be flushed to disk without waiting for the 60s timer
      const oldDay = JSON.parse(await fs.readFile(path.join(dataDir, '2026-12-05.json'), 'utf8'));
      assert.deepEqual(oldDay, {
        day: '2026-12-05',
        rows: { '/|patreon': 2 },
        overflow: 0,
        minuteBucket: utcMinute(Date.UTC(2026, 11, 5, 23, 59, 50)),
        minuteCount: 2,
      });

      await app.flush();
      const newDay = JSON.parse(await fs.readFile(path.join(dataDir, '2026-12-06.json'), 'utf8'));
      assert.deepEqual(newDay, {
        day: '2026-12-06',
        rows: { '/download|rss': 1 },
        overflow: 0,
        minuteBucket: utcMinute(Date.UTC(2026, 11, 6, 0, 0, 5)),
        minuteCount: 1,
      });
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('never references remoteAddress or identifying request headers in server.js', async () => {
    const src = await fs.readFile(path.join(__dirname, '..', 'server.js'), 'utf8');
    for (const forbidden of [
      'remoteAddress',
      'x-forwarded-for',
      'x-real-ip',
      'user-agent',
      'cookie',
      'referer',
    ]) {
      assert.equal(src.toLowerCase().includes(forbidden), false, `server.js must not reference ${forbidden}`);
    }
  });

  it('flushes counts and closes within the shutdown bound even with an unfinished request open', async () => {
    const fixedNow = () => Date.UTC(2026, 11, 5, 15, 0, 0);
    const { app, port, dataDir } = await startTestApp({
      now: fixedNow,
      shutdownTimeoutMs: 250,
    });
    let stuckReq = null;
    try {
      const okRes = await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/\ndiscord'
      );
      assert.equal(okRes.statusCode, 204);

      stuckReq = http.request({
        hostname: '127.0.0.1',
        port,
        method: 'POST',
        path: '/v',
        headers: {
          'Content-Type': 'text/plain',
          'Content-Length': '50',
        },
      });
      stuckReq.on('error', () => {});
      stuckReq.write('/');
      await new Promise((resolve) => setTimeout(resolve, 50));

      const stopResult = await Promise.race([
        app.stop().then(() => 'stopped'),
        new Promise((resolve) => setTimeout(() => resolve('timeout'), 1500)),
      ]);
      assert.equal(stopResult, 'stopped');

      const saved = JSON.parse(await fs.readFile(path.join(dataDir, '2026-12-05.json'), 'utf8'));
      assert.equal(saved.rows['/|discord'], 1);
    } finally {
      if (stuckReq) {
        stuckReq.destroy();
      }
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('retains and retries a failed rollover write from a view request on later flush', async () => {
    let currentNow = Date.UTC(2026, 11, 5, 23, 59, 50);
    const { app, port, dataDir } = await startTestApp({ now: () => currentNow });
    const blockerPath = path.join(dataDir, '2026-12-05.json');
    try {
      await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/\npatreon'
      );
      await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/\npatreon'
      );

      await fs.mkdir(blockerPath);

      currentNow = Date.UTC(2026, 11, 6, 0, 0, 5);
      const res = await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/download\nrss'
      );
      assert.equal(res.statusCode, 204);

      await fs.rmdir(blockerPath);
      await app.flush();

      const oldDay = JSON.parse(await fs.readFile(blockerPath, 'utf8'));
      assert.equal(oldDay.day, '2026-12-05');
      assert.deepEqual(oldDay.rows, { '/|patreon': 2 });
      assert.equal(oldDay.overflow, 0);

      const newDay = JSON.parse(await fs.readFile(path.join(dataDir, '2026-12-06.json'), 'utf8'));
      assert.deepEqual(newDay.rows, { '/download|rss': 1 });
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('retains and retries a failed rollover write from flush() on later flush', async () => {
    let currentNow = Date.UTC(2026, 11, 5, 23, 59, 50);
    const { app, port, dataDir } = await startTestApp({ now: () => currentNow });
    const blockerPath = path.join(dataDir, '2026-12-05.json');
    try {
      await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/\ndiscord'
      );

      await fs.mkdir(blockerPath);
      currentNow = Date.UTC(2026, 11, 6, 0, 0, 5);
      await app.flush();

      await fs.rmdir(blockerPath);
      await app.flush();

      const oldDay = JSON.parse(await fs.readFile(blockerPath, 'utf8'));
      assert.equal(oldDay.day, '2026-12-05');
      assert.deepEqual(oldDay.rows, { '/|discord': 1 });
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('throws on day file read errors other than ENOENT without modifying the path', async () => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lotraom-visits-readerr-'));
    const dirAsFile = path.join(dataDir, '2026-12-05.json');
    try {
      await fs.mkdir(dirAsFile);
      await assert.rejects(() => loadDayFile(dataDir, '2026-12-05'));
      const stat = await fs.stat(dirAsFile);
      assert.equal(stat.isDirectory(), true);
      const entries = await fs.readdir(dataDir);
      assert.deepEqual(entries, ['2026-12-05.json']);
    } finally {
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('quarantines invalid JSON and wrong-day files to .bad-<epoch> and starts empty', async () => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lotraom-visits-badfile-'));
    const dayFile = path.join(dataDir, '2026-12-05.json');
    try {
      await fs.writeFile(dayFile, '{not-valid-json', 'utf8');
      const stateFromBadJson = await loadDayFile(dataDir, '2026-12-05', () => 1700000000001);
      assert.deepEqual({ ...stateFromBadJson.rows }, {});
      assert.equal(stateFromBadJson.overflow, 0);
      const badJsonCopy = await fs.readFile(path.join(dataDir, '2026-12-05.json.bad-1700000000001'), 'utf8');
      assert.equal(badJsonCopy, '{not-valid-json');
      await assert.rejects(() => fs.access(dayFile));

      const wrongDayPayload = JSON.stringify({ day: '2026-12-04', rows: { '/|discord': 9 }, overflow: 0 });
      await fs.writeFile(dayFile, wrongDayPayload, 'utf8');
      const stateFromWrongDay = await loadDayFile(dataDir, '2026-12-05', () => 1700000000002);
      assert.deepEqual({ ...stateFromWrongDay.rows }, {});
      assert.equal(stateFromWrongDay.overflow, 0);
      const wrongDayCopy = await fs.readFile(path.join(dataDir, '2026-12-05.json.bad-1700000000002'), 'utf8');
      assert.equal(wrongDayCopy, wrongDayPayload);
      await assert.rejects(() => fs.access(dayFile));
    } finally {
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('runs at most one flush at a time and skips timer ticks while a write blocks', async () => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lotraom-visits-slowwrite-'));
    const originalWriteFile = fs.writeFile;
    let writeCalls = 0;
    let resolveFirstStarted;
    let releaseFirstWrite;
    let resolveSecondFinished;
    const firstStarted = new Promise((resolve) => {
      resolveFirstStarted = resolve;
    });
    const firstGate = new Promise((resolve) => {
      releaseFirstWrite = resolve;
    });
    const secondFinished = new Promise((resolve) => {
      resolveSecondFinished = resolve;
    });

    fs.writeFile = async (filePath, ...rest) => {
      if (typeof filePath === 'string' && filePath.startsWith(dataDir)) {
        writeCalls += 1;
        const callNum = writeCalls;
        if (callNum === 1) {
          resolveFirstStarted();
          await firstGate;
        }
        const out = await originalWriteFile.call(fs, filePath, ...rest);
        if (callNum === 2) {
          resolveSecondFinished();
        }
        return out;
      }
      return originalWriteFile.call(fs, filePath, ...rest);
    };

    let app;
    try {
      const started = await startTestApp({
        dataDir,
        flushIntervalMs: 15,
      });
      app = started.app;

      await makeRequest(
        started.port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/\nnone'
      );
      await firstStarted;

      for (let i = 0; i < 5; i += 1) {
        await makeRequest(
          started.port,
          { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
          '/\nnone'
        );
        await new Promise((resolve) => setTimeout(resolve, 35));
      }

      assert.equal(writeCalls, 1);
      releaseFirstWrite();
      await secondFinished;
      await app.stop();

      assert.equal(writeCalls, 2);
      const saved = JSON.parse(await fs.readFile(path.join(dataDir, '2026-12-05.json'), 'utf8'));
      assert.equal(saved.rows['/|none'], 6);
    } finally {
      releaseFirstWrite();
      if (app) {
        await app.stop();
      }
      fs.writeFile = originalWriteFile;
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('refuses page lists over 1 MB by content-length or body size and keeps the last good list', async () => {
    let mode = 'good';
    let textCalledOnBigCL = false;
    const fetchImpl = async () => {
      if (mode === 'good') {
        return { ok: true, text: async () => JSON.stringify(['/download']) };
      }
      if (mode === 'big-cl') {
        return {
          ok: true,
          headers: { 'content-length': String(1024 * 1024 + 1) },
          text: async () => {
            textCalledOnBigCL = true;
            return JSON.stringify(['/new']);
          },
        };
      }
      return {
        ok: true,
        text: async () => JSON.stringify(['/' + 'x'.repeat(1024 * 1024)]),
      };
    };

    const { app, port, dataDir } = await startTestApp({ fetchImpl });
    try {
      mode = 'big-cl';
      assert.equal(await app.refreshPages(), false);
      assert.equal(textCalledOnBigCL, false);

      mode = 'big-body';
      assert.equal(await app.refreshPages(), false);

      await makeRequest(
        port,
        { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
        '/download\nlauncher'
      );
      assert.equal(app.getState().rows['/download|launcher'], 1);
    } finally {
      await app.stop();
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('persists minuteBucket and minuteCount across restart in the same minute', async () => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lotraom-visits-mincap-'));
    try {
      const first = await startTestApp({
        dataDir,
        now: () => Date.UTC(2026, 11, 5, 14, 0, 10),
      });
      try {
        for (let i = 0; i < MAX_VIEWS_PER_MINUTE; i += 1) {
          const res = await makeRequest(
            first.port,
            { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
            '/\nnone'
          );
          assert.equal(res.statusCode, 204);
        }
        assert.equal(first.app.getState().rows['/|none'], MAX_VIEWS_PER_MINUTE);
        assert.equal(first.app.getState().overflow, 0);
      } finally {
        await first.app.stop();
      }

      const second = await startTestApp({
        dataDir,
        now: () => Date.UTC(2026, 11, 5, 14, 0, 45),
      });
      try {
        const res = await makeRequest(
          second.port,
          { method: 'POST', path: '/v', headers: { 'Content-Type': 'text/plain' } },
          '/\nnone'
        );
        assert.equal(res.statusCode, 204);
        assert.equal(second.app.getState().rows['/|none'], MAX_VIEWS_PER_MINUTE);
        assert.equal(second.app.getState().overflow, 1);
      } finally {
        await second.app.stop();
      }
    } finally {
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('loads legacy day files that do not contain minuteBucket or minuteCount', async () => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lotraom-visits-legacy-'));
    try {
      const legacy = { day: '2026-12-05', rows: { '/|discord': 7 }, overflow: 2 };
      await fs.writeFile(path.join(dataDir, '2026-12-05.json'), JSON.stringify(legacy), 'utf8');
      const state = await loadDayFile(dataDir, '2026-12-05');
      assert.equal(state.rows['/|discord'], 7);
      assert.equal(state.overflow, 2);
      assert.equal(state.minuteBucket, null);
      assert.equal(state.minuteCount, 0);
    } finally {
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });
});

describe('logcheck.sh', () => {
  const logcheckPath = path.join(__dirname, '..', 'logcheck.sh');

  async function setupLogcheckFixture() {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'lotraom-logcheck-'));
    const binDir = path.join(root, 'bin');
    const hostDir = path.join(root, 'host-logs');
    const containerDir = path.join(root, 'container-logs');
    const dockerLogsDir = path.join(root, 'docker-logs');
    await Promise.all([
      fs.mkdir(binDir),
      fs.mkdir(hostDir),
      fs.mkdir(containerDir),
      fs.mkdir(dockerLogsDir),
    ]);

    const dockerStub = [
      '#!/usr/bin/env bash',
      'case "$1" in',
      '  inspect)',
      '    exit 0',
      '    ;;',
      '  logs)',
      '    log_file="${TEST_DOCKER_LOGS_DIR}/$2.log"',
      '    [ -f "$log_file" ] && cat "$log_file"',
      '    exit 0',
      '    ;;',
      '  exec)',
      '    shift 2',
      '    shift 2',
      '    script="$1"',
      '    shift',
      '    patched="${script//\\/var\\/log\\/caddy/$TEST_CONTAINER_LOG_DIR}"',
      '    exec sh -c "$patched" "$@"',
      '    ;;',
      'esac',
      'exit 2',
      '',
    ].join('\n');

    const grepStub = [
      '#!/usr/bin/env bash',
      'for arg in "$@"; do',
      '  case "$arg" in',
      '    */unreadable.log)',
      '      echo "grep: $arg: Permission denied" >&2',
      '      exit 2',
      '      ;;',
      '  esac',
      'done',
      'PATH="${PATH#*:}" exec grep "$@"',
      '',
    ].join('\n');

    await fs.writeFile(path.join(binDir, 'docker'), dockerStub, 'utf8');
    await fs.writeFile(path.join(binDir, 'grep'), grepStub, 'utf8');
    await fs.chmod(path.join(binDir, 'docker'), 0o755);
    await fs.chmod(path.join(binDir, 'grep'), 0o755);

    const toPosix = (p) => p.replace(/\\/g, '/');
    const env = {
      ...process.env,
      PATH: `${binDir}${path.delimiter}${process.env.PATH || ''}`,
      HOST_CADDY_LOG_DIR: toPosix(hostDir),
      TEST_CONTAINER_LOG_DIR: toPosix(containerDir),
      TEST_DOCKER_LOGS_DIR: toPosix(dockerLogsDir),
    };

    return { root, hostDir, containerDir, dockerLogsDir, env };
  }

  it('exits 2 and prints the file path when a log file cannot be read', async () => {
    const fixture = await setupLogcheckFixture();
    try {
      await fs.writeFile(path.join(fixture.containerDir, 'unreadable.log'), 'clean\n', 'utf8');
      const containerRes = spawnSync('bash', [logcheckPath, '203.0.113.10'], {
        env: fixture.env,
        encoding: 'utf8',
      });
      assert.equal(containerRes.status, 2);
      assert.equal(containerRes.stderr.includes('unreadable.log'), true);

      await fs.unlink(path.join(fixture.containerDir, 'unreadable.log'));
      await fs.writeFile(path.join(fixture.hostDir, 'unreadable.log'), 'clean\n', 'utf8');
      const hostRes = spawnSync('bash', [logcheckPath, '203.0.113.10'], {
        env: fixture.env,
        encoding: 'utf8',
      });
      assert.equal(hostRes.status, 2);
      assert.equal(hostRes.stderr.includes('unreadable.log'), true);
    } finally {
      await fs.rm(fixture.root, { recursive: true, force: true });
    }
  });

  it('counts an optional User-Agent marker in the same places and exits 1 on any hit', async () => {
    const fixture = await setupLogcheckFixture();
    try {
      await fs.writeFile(path.join(fixture.hostDir, 'access.log'), 'clean line\n', 'utf8');
      await fs.writeFile(path.join(fixture.containerDir, 'access.log'), 'clean line\n', 'utf8');
      await fs.writeFile(path.join(fixture.dockerLogsDir, 'lotraom-caddy.log'), 'clean line\n', 'utf8');
      await fs.writeFile(path.join(fixture.dockerLogsDir, 'lotraom-visits.log'), 'clean line\n', 'utf8');

      const cleanRes = spawnSync('bash', [logcheckPath, '203.0.113.10', 'ProbeUA-999'], {
        env: fixture.env,
        encoding: 'utf8',
      });
      assert.equal(cleanRes.status, 0);

      await fs.writeFile(path.join(fixture.dockerLogsDir, 'lotraom-visits.log'), 'seen ProbeUA-999 here\n', 'utf8');
      const dockerHitRes = spawnSync('bash', [logcheckPath, '203.0.113.10', 'ProbeUA-999'], {
        env: fixture.env,
        encoding: 'utf8',
      });
      assert.equal(dockerHitRes.status, 1);

      await fs.writeFile(path.join(fixture.dockerLogsDir, 'lotraom-visits.log'), 'clean line\n', 'utf8');
      await fs.writeFile(path.join(fixture.hostDir, 'access.log'), 'seen ProbeUA-999 here\n', 'utf8');
      const hostHitRes = spawnSync('bash', [logcheckPath, '203.0.113.10', 'ProbeUA-999'], {
        env: fixture.env,
        encoding: 'utf8',
      });
      assert.equal(hostHitRes.status, 1);
    } finally {
      await fs.rm(fixture.root, { recursive: true, force: true });
    }
  });
});
