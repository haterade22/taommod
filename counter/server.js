'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const DEFAULT_PORT = 8080;
const DEFAULT_DATA_DIR = '/data';
const DEFAULT_PAGES_URL = 'https://taommod.com/counter-pages.json';
const DEFAULT_FLUSH_INTERVAL_MS = 60 * 1000;
const DEFAULT_PAGES_REFRESH_MS = 60 * 60 * 1000;
const PAGES_FETCH_TIMEOUT_MS = 5 * 1000;
const DEFAULT_SHUTDOWN_TIMEOUT_MS = 2 * 1000;

const MAX_BODY_BYTES = 300;
const MAX_PATHS_PER_DAY = 500;
const MAX_VIEWS_PER_MINUTE = 600;
const MAX_PAGES_BYTES = 1024 * 1024;
const MAX_PAGES_ENTRIES = 5000;
const MAX_PAGE_ENTRY_LENGTH = 300;
const ALLOWED_ORIGIN = 'https://taommod.com';
const ALLOWED_SOURCES = new Set(['patreon', 'discord', 'launcher', 'rss', 'none']);

let writeSequence = 0;

function utcDay(nowMs = Date.now()) {
  return new Date(nowMs).toISOString().slice(0, 10);
}

function utcMinute(nowMs = Date.now()) {
  return Math.floor(nowMs / 60000);
}

function parseBody(body) {
  if (typeof body !== 'string') {
    return { path: '', source: '' };
  }
  const lines = body.split('\n');
  const rawPath = (lines[0] || '').replace(/\r$/, '').trim();
  const rawSource = (lines[1] || '').replace(/\r$/, '').trim();
  return { path: rawPath, source: rawSource };
}

function parsePageList(jsonText) {
  if (
    typeof jsonText !== 'string' ||
    jsonText.length > MAX_PAGES_BYTES ||
    Buffer.byteLength(jsonText, 'utf8') > MAX_PAGES_BYTES
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) {
      return null;
    }
    const pages = new Set();
    for (const item of parsed) {
      if (pages.size >= MAX_PAGES_ENTRIES) {
        break;
      }
      if (typeof item === 'string') {
        const lower = item.trim().toLowerCase();
        if (lower.length > 0 && lower.length <= MAX_PAGE_ENTRY_LENGTH) {
          pages.add(lower);
        }
      }
    }
    return pages;
  } catch {
    return null;
  }
}

function normalisePath(rawPath, allowedPages) {
  if (typeof rawPath !== 'string' || !allowedPages || allowedPages.size === 0) {
    return '/other';
  }
  const lower = rawPath.toLowerCase();
  return allowedPages.has(lower) ? lower : '/other';
}

function normaliseSource(rawSource) {
  if (typeof rawSource !== 'string') {
    return 'other';
  }
  const lower = rawSource.trim().toLowerCase();
  return ALLOWED_SOURCES.has(lower) ? lower : 'other';
}

function isAllowedOrigin(origin) {
  return origin === undefined || origin === ALLOWED_ORIGIN;
}

function isPlainTextContentType(contentType) {
  if (typeof contentType !== 'string') {
    return false;
  }
  const mediaType = contentType.split(';')[0].trim().toLowerCase();
  return mediaType === 'text/plain';
}

function createDayState(day) {
  return {
    day,
    rows: Object.create(null),
    overflow: 0,
    distinctPaths: new Set(),
    minuteBucket: null,
    minuteCount: 0,
    dirty: false,
  };
}

function serializeDayState(state) {
  const rows = {};
  for (const key of Object.keys(state.rows)) {
    rows[key] = state.rows[key];
  }
  return {
    day: state.day,
    rows,
    overflow: state.overflow,
    minuteBucket: state.minuteBucket,
    minuteCount: state.minuteCount,
  };
}

function rollDayIfNeeded(state, nowMs = Date.now()) {
  const today = utcDay(nowMs);
  if (state.day === today) {
    return { state, rolledSnapshot: null };
  }
  const rolledSnapshot = state.dirty ? serializeDayState(state) : null;
  return {
    state: createDayState(today),
    rolledSnapshot,
  };
}

function recordView(state, rawPath, rawSource, allowedPages, nowMs = Date.now(), options = {}) {
  const maxViewsPerMinute = options.maxViewsPerMinute ?? MAX_VIEWS_PER_MINUTE;
  const maxPathsPerDay = options.maxPathsPerDay ?? MAX_PATHS_PER_DAY;

  const { state: activeState, rolledSnapshot } = rollDayIfNeeded(state, nowMs);
  const minute = utcMinute(nowMs);
  if (activeState.minuteBucket !== minute) {
    activeState.minuteBucket = minute;
    activeState.minuteCount = 0;
  }

  if (activeState.minuteCount >= maxViewsPerMinute) {
    activeState.overflow += 1;
    activeState.dirty = true;
    return {
      state: activeState,
      rolledSnapshot,
      counted: false,
      overflowed: true,
    };
  }

  activeState.minuteCount += 1;
  let pagePath = normalisePath(rawPath, allowedPages);
  if (pagePath !== '/other' && !activeState.distinctPaths.has(pagePath)) {
    if (activeState.distinctPaths.size >= maxPathsPerDay) {
      pagePath = '/other';
    } else {
      activeState.distinctPaths.add(pagePath);
    }
  }

  const source = normaliseSource(rawSource);
  const key = `${pagePath}|${source}`;
  activeState.rows[key] = (activeState.rows[key] || 0) + 1;
  activeState.dirty = true;

  return {
    state: activeState,
    rolledSnapshot,
    counted: true,
    overflowed: false,
  };
}

// Builds the in-memory day state from a saved snapshot (the JSON a store keeps). A null snapshot gives an empty day.
function stateFromSnapshot(day, parsed) {
  const state = createDayState(day);
  if (!parsed || typeof parsed !== 'object') {
    return state;
  }
  if (parsed.rows && typeof parsed.rows === 'object' && !Array.isArray(parsed.rows)) {
    for (const [key, value] of Object.entries(parsed.rows)) {
      if (Number.isInteger(value) && value >= 0) {
        state.rows[key] = value;
        const sep = key.lastIndexOf('|');
        const pagePath = sep >= 0 ? key.slice(0, sep) : key;
        if (pagePath !== '/other') {
          state.distinctPaths.add(pagePath);
        }
      }
    }
  }
  if (Number.isInteger(parsed.overflow) && parsed.overflow >= 0) {
    state.overflow = parsed.overflow;
  }
  if (Number.isInteger(parsed.minuteBucket) && parsed.minuteBucket >= 0) {
    state.minuteBucket = parsed.minuteBucket;
    if (Number.isInteger(parsed.minuteCount) && parsed.minuteCount >= 0) {
      state.minuteCount = parsed.minuteCount;
    }
  }

  return state;
}

async function loadDayFile(dataDir, day, now = Date.now) {
  const state = createDayState(day);
  const filePath = path.join(dataDir, `${day}.json`);
  let raw;
  try {
    raw = await fs.readFile(filePath, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return state;
    }
    throw err;
  }

  let parsed;
  let invalidReason = null;
  try {
    parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.day !== day) {
      invalidReason = 'invalid day field';
    }
  } catch {
    invalidReason = 'invalid JSON';
  }

  if (invalidReason) {
    const badPath = path.join(dataDir, `${day}.json.bad-${now()}`);
    await fs.rename(filePath, badPath);
    console.error(`Quarantined bad day file ${filePath} to ${badPath} (${invalidReason})`);
    return state;
  }

  return stateFromSnapshot(day, parsed);
}

async function writeDayFile(dataDir, snapshot) {
  await fs.mkdir(dataDir, { recursive: true });
  const targetPath = path.join(dataDir, `${snapshot.day}.json`);
  writeSequence += 1;
  const tempPath = path.join(dataDir, `.${snapshot.day}.${process.pid}.${writeSequence}.tmp`);
  const payload = `${JSON.stringify(snapshot)}\n`;
  try {
    await fs.writeFile(tempPath, payload, 'utf8');
    await fs.rename(tempPath, targetPath);
  } catch (err) {
    try {
      await fs.unlink(tempPath);
    } catch {
      // Ignore temp cleanup failure
    }
    throw err;
  }
}

function readBodyLimited(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    const cleanup = () => {
      req.removeListener('data', onData);
      req.removeListener('end', onEnd);
      req.removeListener('error', onError);
      req.removeListener('close', onClose);
    };

    const onData = (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        settled = true;
        chunks.length = 0;
        cleanup();
        req.pause();
        resolve({ tooLarge: true, body: '' });
        return;
      }
      chunks.push(chunk);
    };

    const onEnd = () => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      resolve({ tooLarge: false, body: Buffer.concat(chunks, totalBytes).toString('utf8') });
    };

    const onError = (err) => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      reject(err);
    };

    const onClose = () => {
      if (settled || req.complete) {
        return;
      }
      settled = true;
      cleanup();
      reject(new Error('Request aborted'));
    };

    req.on('data', onData);
    req.on('end', onEnd);
    req.on('error', onError);
    req.on('close', onClose);
  });
}

function getHeaderCaseInsensitive(headers, name) {
  if (!headers) {
    return undefined;
  }
  if (typeof headers.get === 'function') {
    return headers.get(name);
  }
  const target = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === target) {
      return value;
    }
  }
  return undefined;
}

async function readResponseTextLimited(res, maxBytes) {
  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let totalBytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          return null;
        }
        chunks.push(Buffer.from(value.buffer, value.byteOffset, value.byteLength));
      }
    } finally {
      reader.releaseLock();
    }
    return Buffer.concat(chunks, totalBytes).toString('utf8');
  }
  const text = await res.text();
  if (
    typeof text !== 'string' ||
    text.length > maxBytes ||
    Buffer.byteLength(text, 'utf8') > maxBytes
  ) {
    return null;
  }
  return text;
}

async function createApp(options = {}) {
  const dataDir = options.dataDir || DEFAULT_DATA_DIR;
  const pagesUrl = options.pagesUrl || DEFAULT_PAGES_URL;
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const now = options.now || Date.now;
  const flushIntervalMs = options.flushIntervalMs ?? DEFAULT_FLUSH_INTERVAL_MS;
  const pagesRefreshMs = options.pagesRefreshMs ?? DEFAULT_PAGES_REFRESH_MS;
  const maxViewsPerMinute = options.maxViewsPerMinute ?? MAX_VIEWS_PER_MINUTE;
  const maxPathsPerDay = options.maxPathsPerDay ?? MAX_PATHS_PER_DAY;
  const shutdownTimeoutMs = options.shutdownTimeoutMs ?? DEFAULT_SHUTDOWN_TIMEOUT_MS;

  let allowedPages = new Set();
  // The store is the only part that touches storage. Another host passes its own: load(day) gives the saved snapshot
  // (or null), write(snapshot) saves one. The counting logic stays the same on every host.
  const store = options.store || null;
  const writeSnapshot = store ? (snapshot) => store.write(snapshot) : (snapshot) => writeDayFile(dataDir, snapshot);
  const today = utcDay(now());
  let state = store ? stateFromSnapshot(today, await store.load(today)) : await loadDayFile(dataDir, today, now);
  const pendingSnapshots = new Map();
  let writeChain = Promise.resolve(true);
  let activeFlush = null;
  let pendingRoll = null;
  let stopPromise = null;

  function enqueueWrite(snapshot) {
    pendingSnapshots.set(snapshot.day, snapshot);
    const day = snapshot.day;
    const run = async () => {
      const current = pendingSnapshots.get(day);
      if (!current) {
        return true;
      }
      try {
        await writeSnapshot(current);
        if (pendingSnapshots.get(day) === current) {
          pendingSnapshots.delete(day);
        }
        return true;
      } catch (err) {
        console.error(`Failed to write day file for ${current.day}: ${err.message}`);
        return false;
      }
    };
    writeChain = writeChain.then(run, run);
    return writeChain;
  }

  async function refreshPages() {
    if (typeof fetchImpl !== 'function') {
      return false;
    }
    try {
      const res = await fetchImpl(pagesUrl, {
        signal: AbortSignal.timeout(PAGES_FETCH_TIMEOUT_MS),
      });
      if (!res || !res.ok) {
        return false;
      }
      const contentLengthRaw = getHeaderCaseInsensitive(res.headers, 'content-length');
      if (contentLengthRaw !== undefined && contentLengthRaw !== null && contentLengthRaw !== '') {
        const contentLength = Number(contentLengthRaw);
        if (!Number.isFinite(contentLength) || contentLength < 0 || contentLength > MAX_PAGES_BYTES) {
          if (res.body && typeof res.body.cancel === 'function') {
            await res.body.cancel().catch(() => {});
          }
          return false;
        }
      }
      const text = await readResponseTextLimited(res, MAX_PAGES_BYTES);
      if (text === null) {
        return false;
      }
      const nextPages = parsePageList(text);
      if (!nextPages) {
        return false;
      }
      allowedPages = nextPages;
      return true;
    } catch {
      return false;
    }
  }

  async function runFlush() {
    const rolled = rollDayIfNeeded(state, now());
    if (rolled.state !== state) {
      state = rolled.state;
      if (rolled.rolledSnapshot) {
        pendingSnapshots.set(rolled.rolledSnapshot.day, rolled.rolledSnapshot);
      }
    }

    if (state.dirty) {
      const snapshot = serializeDayState(state);
      state.dirty = false;
      pendingSnapshots.set(snapshot.day, snapshot);
    }

    if (pendingSnapshots.size === 0) {
      await writeChain;
      return;
    }

    const days = Array.from(pendingSnapshots.keys()).sort();
    for (const day of days) {
      const snapshot = pendingSnapshots.get(day);
      if (snapshot) {
        await enqueueWrite(snapshot);
      }
    }
  }

  function flush() {
    if (activeFlush) {
      return activeFlush;
    }
    activeFlush = runFlush().finally(() => {
      activeFlush = null;
    });
    return activeFlush;
  }

  async function handleCountedView(rawPath, rawSource) {
    const nowMs = now();
    const rolled = rollDayIfNeeded(state, nowMs);
    if (rolled.state !== state) {
      state = rolled.state;
      if (rolled.rolledSnapshot) {
        const p = enqueueWrite(rolled.rolledSnapshot);
        pendingRoll = p;
        try {
          await p;
        } finally {
          if (pendingRoll === p) {
            pendingRoll = null;
          }
        }
      }
    } else if (pendingRoll) {
      await pendingRoll;
    }

    const result = recordView(state, rawPath, rawSource, allowedPages, nowMs, {
      maxViewsPerMinute,
      maxPathsPerDay,
    });
    state = result.state;
    if (result.rolledSnapshot) {
      await enqueueWrite(result.rolledSnapshot);
    }
  }

  const server = http.createServer(async (req, res) => {
    try {
      const method = req.method;
      const urlPath = req.url;

      if (method === 'GET' && urlPath === '/health') {
        res.writeHead(200, {
          'Cache-Control': 'no-store',
          'Content-Length': '0',
        });
        res.end();
        return;
      }

      if (method !== 'POST' || urlPath !== '/v') {
        res.writeHead(404, {
          'Cache-Control': 'no-store',
          'Content-Length': '0',
        });
        res.end();
        return;
      }

      if (!isPlainTextContentType(req.headers['content-type'])) {
        res.writeHead(415, {
          'Cache-Control': 'no-store',
          'Content-Length': '0',
        });
        res.end();
        return;
      }

      const contentLengthRaw = req.headers['content-length'];
      if (contentLengthRaw !== undefined) {
        const contentLength = Number(contentLengthRaw);
        if (!Number.isFinite(contentLength) || contentLength < 0 || contentLength > MAX_BODY_BYTES) {
          res.writeHead(413, {
            'Cache-Control': 'no-store',
            'Content-Length': '0',
            Connection: 'close',
          });
          res.end();
          res.on('finish', () => req.destroy());
          return;
        }
      }

      const { tooLarge, body } = await readBodyLimited(req, MAX_BODY_BYTES);
      if (tooLarge) {
        res.writeHead(413, {
          'Cache-Control': 'no-store',
          'Content-Length': '0',
          Connection: 'close',
        });
        res.end();
        res.on('finish', () => req.destroy());
        return;
      }

      if (!isAllowedOrigin(req.headers['origin'])) {
        res.writeHead(204, { 'Cache-Control': 'no-store' });
        res.end();
        return;
      }

      const { path: rawPath, source: rawSource } = parseBody(body);
      await handleCountedView(rawPath, rawSource);

      res.writeHead(204, { 'Cache-Control': 'no-store' });
      res.end();
    } catch {
      if (!res.headersSent && !res.destroyed) {
        res.writeHead(500, {
          'Cache-Control': 'no-store',
          'Content-Length': '0',
        });
        res.end();
      }
    }
  });

  await refreshPages();

  const flushTimer = setInterval(() => {
    if (!activeFlush) {
      flush();
    }
  }, flushIntervalMs);
  flushTimer.unref();

  const pagesTimer = setInterval(() => {
    refreshPages();
  }, pagesRefreshMs);
  pagesTimer.unref();

  async function flushForShutdown() {
    if (activeFlush) {
      await activeFlush;
    }
    await flush();
  }

  function stop() {
    if (stopPromise) {
      return stopPromise;
    }
    clearInterval(flushTimer);
    clearInterval(pagesTimer);
    stopPromise = (async () => {
      await flushForShutdown();
      if (server.listening) {
        await new Promise((resolve) => {
          let finished = false;
          const done = () => {
            if (finished) {
              return;
            }
            finished = true;
            clearTimeout(timer);
            resolve();
          };
          const timer = setTimeout(() => {
            if (typeof server.closeAllConnections === 'function') {
              server.closeAllConnections();
            }
            done();
          }, shutdownTimeoutMs);
          timer.unref();
          server.close(done);
          if (typeof server.closeIdleConnections === 'function') {
            server.closeIdleConnections();
          }
        });
      }
      await flushForShutdown();
    })();
    return stopPromise;
  }

  return {
    server,
    flush,
    refreshPages,
    getState: () => state,
    stop,
  };
}

async function startMain() {
  const port = Number(process.env.PORT || DEFAULT_PORT);
  const dataDir = process.env.DATA_DIR || DEFAULT_DATA_DIR;
  const pagesUrl = process.env.PAGES_URL || DEFAULT_PAGES_URL;

  const app = await createApp({
    dataDir,
    pagesUrl,
    flushIntervalMs: DEFAULT_FLUSH_INTERVAL_MS,
    pagesRefreshMs: DEFAULT_PAGES_REFRESH_MS,
  });

  let shuttingDown = false;
  const shutdown = async (signal) => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log(`lotraom-visits shutting down on ${signal}`);
    await app.stop();
    process.exit(0);
  };

  process.on('SIGTERM', () => {
    shutdown('SIGTERM');
  });
  process.on('SIGINT', () => {
    shutdown('SIGINT');
  });

  await new Promise((resolve, reject) => {
    app.server.once('error', reject);
    app.server.listen(port, () => {
      app.server.removeListener('error', reject);
      console.log(`lotraom-visits listening on port ${port}`);
      resolve();
    });
  });
}

if (require.main === module) {
  startMain().catch((err) => {
    console.error(`lotraom-visits startup failed: ${err.message}`);
    process.exit(1);
  });
}

module.exports = {
  MAX_BODY_BYTES,
  MAX_PATHS_PER_DAY,
  MAX_VIEWS_PER_MINUTE,
  MAX_PAGES_BYTES,
  MAX_PAGES_ENTRIES,
  MAX_PAGE_ENTRY_LENGTH,
  DEFAULT_SHUTDOWN_TIMEOUT_MS,
  ALLOWED_ORIGIN,
  ALLOWED_SOURCES,
  utcDay,
  utcMinute,
  parseBody,
  parsePageList,
  normalisePath,
  normaliseSource,
  isAllowedOrigin,
  isPlainTextContentType,
  createDayState,
  serializeDayState,
  rollDayIfNeeded,
  recordView,
  stateFromSnapshot,
  loadDayFile,
  writeDayFile,
  createApp,
};
