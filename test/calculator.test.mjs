import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateProduction, PLAN_DATA } from '../src/calculator.mjs';

test('loads four verified flat-rate Luroa plans', () => {
  assert.equal(PLAN_DATA.plans.length, 4);
  assert.deepEqual(PLAN_DATA.plans.map((p) => p.id), ['starter', 'creator', 'pro', 'studio']);
});

test('selects Starter for light monthly shot counts', () => {
  const r = estimateProduction({ finalVideoShots: 10, retakesPerShot: 3, stillImages: 80, billing: 'monthly' });
  assert.equal(r.recommendedPlan.id, 'starter');
  assert.equal(r.recommendedPlan.flatMonthlyUsd, 19.9);
  assert.equal(r.recommendedPlan.activeJobs, 1);
  assert.equal(r.recommendedPlan.queuedJobs, 5);
});

test('doubles concurrency and queue on yearly Creator plan', () => {
  const r = estimateProduction({ finalVideoShots: 25, retakesPerShot: 4, stillImages: 200, billing: 'yearly' });
  assert.equal(r.recommendedPlan.id, 'creator');
  assert.equal(r.recommendedPlan.flatMonthlyUsd, 29);
  assert.equal(r.recommendedPlan.activeJobs, 4);
  assert.equal(r.recommendedPlan.queuedJobs, 40);
  assert.ok(r.economics.monthlySavingsUsd > 0);
});

test('scales to Studio for high-volume studio production', () => {
  const r = estimateProduction({ finalVideoShots: 120, retakesPerShot: 5, stillImages: 600, billing: 'yearly' });
  assert.equal(r.recommendedPlan.id, 'studio');
  assert.equal(r.recommendedPlan.flatMonthlyUsd, 119);
  assert.equal(r.mcpSnippet.mcpServers.luroa.url, 'https://luroa.ai/api/mcp');
});
