import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEoqInventoryLab,
  computeLineBalancingLab,
  evaluateConformalMaintenancePolicy,
} from './engineeringLab';

test('computeEoqInventoryLab satisfies classic Wilson EOQ equality and generates convex cost curve', () => {
  const res = computeEoqInventoryLab({
    annualDemand: 6000,
    orderingCost: 85,
    holdingCost: 6,
    leadTimeDays: 7,
    dailyDemandStdDev: 5,
    serviceLevel: '95',
  });

  // sqrt(2 * 6000 * 85 / 6) = sqrt(170000) ≈ 412.31
  assert.equal(res.optimalOrderQuantity, 412);
  assert.ok(Math.abs(res.annualOrderingCost - res.annualCycleHoldingCost) <= 2);
  assert.ok(res.safetyStock > 0);
  assert.ok(res.reorderPoint > res.safetyStock);
  assert.equal(res.curvePoints.length, 21);

  const minCurveCost = Math.min(...res.curvePoints.map((pt) => pt.totalCost));
  assert.ok(res.totalRelevantCost <= minCurveCost + 5);
});

test('evaluateConformalMaintenancePolicy triggers early warning when lower bound crosses tau', () => {
  const res = evaluateConformalMaintenancePolicy({
    predictedRul: 38,
    conformalQuantile: 14,
    thresholdTau: 30,
    preventiveCost: 500,
    failureCost: 3500,
  });

  assert.equal(res.lowerBound, 24);
  assert.equal(res.upperBound, 52);
  assert.equal(res.pointTriggersMaintenance, false);
  assert.equal(res.riskAwareTriggersMaintenance, true);
  assert.ok(res.expectedConformalCost <= res.expectedPointCost);
});

test('evaluateConformalMaintenancePolicy clamps negative lower bounds to zero', () => {
  const res = evaluateConformalMaintenancePolicy({
    predictedRul: 10,
    conformalQuantile: 22,
    thresholdTau: 25,
    preventiveCost: 400,
    failureCost: 2400,
  });

  assert.equal(res.lowerBound, 0);
  assert.equal(res.pointTriggersMaintenance, true);
  assert.equal(res.riskAwareTriggersMaintenance, true);
});

test('computeLineBalancingLab computes Takt Time, balances workstations, and detects bottleneck violation', () => {
  // 480 min * 60 / 320 units = 90.0 sec/unit Takt Time; total task sum = 384 sec -> min 5 stations
  const res = computeLineBalancingLab({
    presetId: 'garment-cell',
    shiftMinutes: 480,
    dailyTargetUnits: 320,
    speedMultiplierPercent: 100,
  });

  assert.equal(res.taktTimeSec, 90);
  assert.equal(res.totalWorkContentSec, 384);
  assert.equal(res.theoreticalMinStations, 5);
  assert.ok(res.actualStations >= res.theoreticalMinStations);
  assert.equal(res.taktViolatedBySingleTask, false);
  assert.ok(res.lineEfficiencyPercent > 0 && res.lineEfficiencyPercent <= 100);
  assert.equal(
    Number((res.lineEfficiencyPercent + res.balanceDelayPercent).toFixed(1)),
    100,
  );
  assert.ok(res.stations.every((st) => st.totalTimeSec <= res.bottleneckTimeSec));

  // Aggressive output target (720 units/shift -> 40s Takt Time < 64s task) flags bottleneck exceedance
  const tight = computeLineBalancingLab({
    presetId: 'garment-cell',
    shiftMinutes: 480,
    dailyTargetUnits: 720,
    speedMultiplierPercent: 100,
  });
  assert.equal(tight.taktTimeSec, 40);
  assert.equal(tight.taktViolatedBySingleTask, true);
});

