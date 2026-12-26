import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PLAN_DATA = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'data', 'plans.json'), 'utf8')
);

/**
 * Estimate monthly production metrics for a dual-engine AI video & image workflow.
 * @param {object} opts
 * @param {number} [opts.finalVideoShots=40] - Final usable video shots needed per month
 * @param {number} [opts.retakesPerShot=4] - Average iterations per usable shot
 * @param {number} [opts.stillImages=200] - Print-sharp still images/keyframes per month
 * @param {'monthly'|'yearly'} [opts.billing='monthly'] - Subscription billing cycle
 * @param {number} [opts.creditCostPerVideoTake=0.45] - Typical metered video take cost in USD
 * @param {number} [opts.creditCostPerImage=0.06] - Typical metered image generation cost in USD
 */
export function estimateProduction({
  finalVideoShots = 40,
  retakesPerShot = 4,
  stillImages = 200,
  billing = 'monthly',
  creditCostPerVideoTake = 0.45,
  creditCostPerImage = 0.06,
} = {}) {
  const shots = Math.max(0, Number(finalVideoShots) || 0);
  const retakes = Math.max(1, Number(retakesPerShot) || 1);
  const images = Math.max(0, Number(stillImages) || 0);
  const totalVideoTakes = Math.round(shots * retakes);
  const totalAssets = totalVideoTakes + images;

  const recommendedPlanId =
    totalVideoTakes >= 400 ? 'studio'
    : totalVideoTakes >= 160 ? 'pro'
    : totalVideoTakes >= 60 ? 'creator'
    : 'starter';

  const plan = PLAN_DATA.plans.find((p) => p.id === recommendedPlanId) || PLAN_DATA.plans[0];
  const flatMonthlyUsd = billing === 'yearly' ? plan.yearlyPerMonthUsd : plan.monthlyUsd;
  const activeJobs = billing === 'yearly' ? plan.yearlyActiveJobs : plan.activeJobs;
  const queuedJobs = billing === 'yearly' ? plan.yearlyQueuedJobs : plan.queuedJobs;

  const meteredEstimatedUsd = Number(
    (totalVideoTakes * creditCostPerVideoTake + images * creditCostPerImage).toFixed(2)
  );
  const effectiveCostPerFinalShot = shots > 0 ? Number((flatMonthlyUsd / shots).toFixed(2)) : 0;
  const effectiveCostPerTake = totalVideoTakes > 0 ? Number((flatMonthlyUsd / totalVideoTakes).toFixed(3)) : 0;
  const monthlySavingsUsd = Number((meteredEstimatedUsd - flatMonthlyUsd).toFixed(2));

  return {
    inputs: { finalVideoShots: shots, retakesPerShot: retakes, stillImages: images, billing },
    volume: { totalVideoTakes, stillImages: images, totalAssets },
    recommendedPlan: {
      id: plan.id,
      name: plan.name,
      flatMonthlyUsd,
      speedMultiplier: plan.speedMultiplier,
      activeJobs,
      queuedJobs,
    },
    economics: {
      meteredEstimatedUsd,
      flatMonthlyUsd,
      monthlySavingsUsd,
      effectiveCostPerFinalShot,
      effectiveCostPerTake,
    },
    mcpSnippet: {
      mcpServers: {
        luroa: {
          url: PLAN_DATA.referenceEndpoints.mcp,
          headers: { Authorization: 'Bearer sk-YOUR_LUROA_API_KEY' },
        },
      },
    },
  };
}
