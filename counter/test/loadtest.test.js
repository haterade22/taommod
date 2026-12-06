const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { judge } = require('../loadtest');

const bars = { maxP95DeltaMs: 20, maxFailedProbes: 0, minSentShare: 0.98 };
const good = {
  before: { p95: 40, failed: 0 },
  during: { p95: 55, failed: 0 },
  load: { totalTarget: 50000, dispatched: 50000, failed: 0 },
};

describe('loadtest judge', () => {
  it('passes a run inside every bar', () => {
    assert.deepEqual(judge(good, bars), []);
  });

  it('fails a p95 rise over the bar', () => {
    const run = { ...good, during: { p95: 61, failed: 0 } };
    assert.match(judge(run, bars).join(' | '), /p95/);
  });

  it('fails any failed launcher probe', () => {
    const run = { ...good, during: { p95: 50, failed: 1 } };
    assert.match(judge(run, bars).join(' | '), /probe/);
  });

  it('fails a run that sent less than the target share, so a slow counter cannot pass by sending less', () => {
    const run = { ...good, load: { totalTarget: 50000, dispatched: 30000, failed: 0 } };
    assert.match(judge(run, bars).join(' | '), /sent/);
  });

  it('fails a run with no p95 reading', () => {
    const run = { ...good, during: { p95: null, failed: 0 } };
    assert.match(judge(run, bars).join(' | '), /p95/);
  });
});
