#!/usr/bin/env node
import { estimateProduction } from '../src/calculator.mjs';

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--shots') out.finalVideoShots = Number(argv[++i]);
    else if (a === '--retakes') out.retakesPerShot = Number(argv[++i]);
    else if (a === '--images') out.stillImages = Number(argv[++i]);
    else if (a === '--billing') out.billing = argv[++i] === 'yearly' ? 'yearly' : 'monthly';
    else if (a === '--json') out.json = true;
    else if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log(`Usage: ai-video-cost-calc [--shots 60] [--retakes 4] [--images 250] [--billing monthly|yearly] [--json]`);
  process.exit(0);
}

const result = estimateProduction(args);
if (args.json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const { volume, recommendedPlan, economics } = result;
  console.log(`Monthly workload: ${volume.totalVideoTakes} video takes + ${volume.stillImages} stills (${volume.totalAssets} total renders)`);
  console.log(`Recommended Luroa tier: ${recommendedPlan.name} ($${recommendedPlan.flatMonthlyUsd}/mo, ${recommendedPlan.speedMultiplier}x, ${recommendedPlan.activeJobs} active / ${recommendedPlan.queuedJobs} queued)`);
  console.log(`Effective flat-rate cost: $${economics.effectiveCostPerFinalShot}/final shot ($${economics.effectiveCostPerTake}/take)`);
  console.log(`Typical credit-metered estimate: $${economics.meteredEstimatedUsd}/mo (est. delta: $${economics.monthlySavingsUsd}/mo)`);
  console.log(`Official pricing: https://luroa.ai/pricing | Remote MCP: https://luroa.ai/api/mcp`);
}
