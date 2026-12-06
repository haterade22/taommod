#!/usr/bin/env node
'use strict';

const http = require('node:http');
const https = require('node:https');
const { performance } = require('node:perf_hooks');
const { parseArgs } = require('node:util');

const TICK_MS = 100;

function percentile(sortedValues, p) {
  if (!sortedValues.length) {
    return null;
  }
  const index = Math.min(
    sortedValues.length - 1,
    Math.max(0, Math.ceil((p / 100) * sortedValues.length) - 1)
  );
  return sortedValues[index];
}

function formatMs(val) {
  return val === null ? 'n/a' : `${val.toFixed(2)} ms`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

function makeAgent(urlObj, maxSockets) {
  const mod = urlObj.protocol === 'https:' ? https : http;
  return new mod.Agent({ keepAlive: true, maxSockets });
}

function sendRequest(urlObj, options, agent, timeoutMs) {
  const mod = urlObj.protocol === 'https:' ? https : http;
  const start = performance.now();
  return new Promise((resolve) => {
    let done = false;
    const finish = (result) => {
      if (done) {
        return;
      }
      done = true;
      resolve(result);
    };

    const req = mod.request(
      urlObj,
      {
        method: options.method,
        headers: options.headers,
        agent,
        timeout: timeoutMs,
      },
      (res) => {
        res.resume();
        res.on('end', () => {
          finish({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            statusCode: res.statusCode,
            ms: performance.now() - start,
          });
        });
        res.on('error', (err) => {
          finish({
            ok: false,
            statusCode: res.statusCode || 0,
            ms: performance.now() - start,
            error: err.message,
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('timeout'));
    });

    req.on('error', (err) => {
      finish({
        ok: false,
        statusCode: 0,
        ms: performance.now() - start,
        error: err.message,
      });
    });

    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

async function runProbeLoop(launcherUrl, durationSeconds, agent, timeoutMs) {
  const latencies = [];
  let failed = 0;
  const pending = [];
  const startWall = performance.now();

  for (let i = 0; i < durationSeconds; i += 1) {
    const targetMs = startWall + i * 1000;
    const waitMs = targetMs - performance.now();
    if (waitMs > 0) {
      await sleep(waitMs);
    }
    const p = sendRequest(launcherUrl, { method: 'GET', headers: {} }, agent, timeoutMs).then((res) => {
      if (res.ok) {
        latencies.push(res.ms);
      } else {
        failed += 1;
      }
    });
    pending.push(p);
  }

  await Promise.all(pending);
  latencies.sort((a, b) => a - b);
  return {
    total: durationSeconds,
    ok: latencies.length,
    failed,
    p50: percentile(latencies, 50),
    p95: percentile(latencies, 95),
    p99: percentile(latencies, 99),
  };
}

async function runCounterLoad(counterUrl, rpm, durationSeconds, origin, concurrency, agent, timeoutMs) {
  const body = '/\ndiscord';
  const headers = {
    'Content-Type': 'text/plain',
    'Content-Length': String(Buffer.byteLength(body)),
    Origin: origin,
  };

  const durationMs = durationSeconds * 1000;
  const totalTarget = Math.round((rpm / 60) * durationSeconds);
  let dispatched = 0;
  let inFlight = 0;
  let ok204 = 0;
  let failed = 0;
  let saturatedTicks = 0;
  const startWall = performance.now();

  while (true) {
    const elapsedMs = performance.now() - startWall;
    if (elapsedMs >= durationMs) {
      break;
    }
    const shouldHaveSent = Math.min(totalTarget, Math.floor(((elapsedMs + TICK_MS) / 60000) * rpm));
    while (dispatched < shouldHaveSent) {
      if (inFlight >= concurrency) {
        saturatedTicks += 1;
        break;
      }
      dispatched += 1;
      inFlight += 1;
      sendRequest(counterUrl, { method: 'POST', headers, body }, agent, timeoutMs).then((res) => {
        inFlight -= 1;
        if (res.statusCode === 204) {
          ok204 += 1;
        } else {
          failed += 1;
        }
      });
    }
    await sleep(TICK_MS);
  }

  while (inFlight > 0) {
    await sleep(50);
  }

  return { totalTarget, dispatched, ok204, failed, saturatedTicks };
}

function parseCliArgs(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      'counter-url': { type: 'string' },
      'launcher-url': { type: 'string' },
      rpm: { type: 'string', default: '10000' },
      minutes: { type: 'string', default: '5' },
      'baseline-seconds': { type: 'string', default: '30' },
      origin: { type: 'string', default: 'https://taommod.com' },
      concurrency: { type: 'string', default: '64' },
      'timeout-ms': { type: 'string', default: '10000' },
      help: { type: 'boolean', default: false },
    },
  });
  return values;
}

// The go-live bars: launcher p95 rises by at most maxP95DeltaMs, no launcher probe fails, and the run really sent
// at least minSentShare of its target (a slow counter must not pass by sending less).
const DEFAULT_BARS = { maxP95DeltaMs: 20, maxFailedProbes: 0, minSentShare: 0.98 };

function judge({ before, during, load }, bars = DEFAULT_BARS) {
  const failures = [];
  if (before.p95 === null || during.p95 === null) {
    failures.push('no p95 reading before or during the load');
  } else if (during.p95 - before.p95 > bars.maxP95DeltaMs) {
    failures.push(`launcher p95 rose ${during.p95 - before.p95} ms (bar ${bars.maxP95DeltaMs} ms)`);
  }
  const failedProbes = before.failed + during.failed;
  if (failedProbes > bars.maxFailedProbes) {
    failures.push(`${failedProbes} launcher probe(s) failed (bar ${bars.maxFailedProbes})`);
  }
  if (load.totalTarget > 0 && load.dispatched / load.totalTarget < bars.minSentShare) {
    failures.push(`sent ${load.dispatched} of ${load.totalTarget} counter requests (bar ${bars.minSentShare * 100} %)`);
  }
  return failures;
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help || !args['counter-url'] || !args['launcher-url']) {
    console.error(
      'Usage: node counter/loadtest.js --counter-url <url> --launcher-url <url> ' +
        '[--rpm 10000] [--minutes 5] [--baseline-seconds 30] [--origin https://taommod.com] ' +
        '[--concurrency 64] [--timeout-ms 10000]'
    );
    process.exit(args.help ? 0 : 2);
  }

  const counterUrl = new URL(args['counter-url']);
  const launcherUrl = new URL(args['launcher-url']);
  const rpm = Number(args.rpm);
  const minutes = Number(args.minutes);
  const baselineSeconds = Number(args['baseline-seconds']);
  const concurrency = Number(args.concurrency);
  const timeoutMs = Number(args['timeout-ms']);

  if (!(rpm > 0) || !(minutes > 0) || !(baselineSeconds > 0) || !(concurrency > 0) || !(timeoutMs > 0)) {
    console.error('All numeric parameters must be positive numbers.');
    process.exit(2);
  }

  const loadSeconds = Math.max(1, Math.round(minutes * 60));
  const probeAgent = makeAgent(launcherUrl, 4);
  const counterAgent = makeAgent(counterUrl, concurrency);

  try {
    console.log(`Baseline: probing ${launcherUrl.href} once/s for ${baselineSeconds}s...`);
    const before = await runProbeLoop(launcherUrl, baselineSeconds, probeAgent, timeoutMs);

    console.log(
      `Load: sending ${rpm} req/min to ${counterUrl.href} for ${minutes} min (${loadSeconds}s) while probing ${launcherUrl.href}...`
    );
    const [during, load] = await Promise.all([
      runProbeLoop(launcherUrl, loadSeconds, probeAgent, timeoutMs),
      runCounterLoad(counterUrl, rpm, loadSeconds, args.origin, concurrency, counterAgent, timeoutMs),
    ]);

    const totalFailedProbes = before.failed + during.failed;
    const p95Delta = before.p95 !== null && during.p95 !== null ? during.p95 - before.p95 : null;
    const p99Delta = before.p99 !== null && during.p99 !== null ? during.p99 - before.p99 : null;

    console.log('');
    console.log('Launcher probe BEFORE load:');
    console.log(`  ok=${before.ok}/${before.total} failed=${before.failed} p50=${formatMs(before.p50)} p95=${formatMs(before.p95)} p99=${formatMs(before.p99)}`);
    console.log('Launcher probe DURING load:');
    console.log(`  ok=${during.ok}/${during.total} failed=${during.failed} p50=${formatMs(during.p50)} p95=${formatMs(during.p95)} p99=${formatMs(during.p99)}`);
    console.log('Delta and totals:');
    console.log(`  p95_delta=${formatMs(p95Delta)} p99_delta=${formatMs(p99Delta)} total_failed_probes=${totalFailedProbes}`);
    console.log('Counter traffic:');
    console.log(`  target=${load.totalTarget} sent=${load.dispatched} ok_204=${load.ok204} failed=${load.failed} saturated_ticks=${load.saturatedTicks}`);
    const failures = judge({ before, during, load });
    console.log(failures.length === 0 ? 'RESULT: PASS' : `RESULT: FAIL\n  ${failures.join('\n  ')}`);
    process.exitCode = failures.length === 0 ? 0 : 1;
  } finally {
    probeAgent.destroy();
    counterAgent.destroy();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`Load test failed: ${err.message}`);
    process.exit(1);
  });
}

module.exports = { percentile, parseCliArgs, judge, DEFAULT_BARS };
