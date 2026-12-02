export type ServiceLevelKey = '90' | '95' | '97.5' | '99';

export interface EoqLabInput {
  annualDemand: number; // D (units / year)
  orderingCost: number; // S ($ / order)
  holdingCost: number; // H ($ / unit / year)
  leadTimeDays: number; // L (days)
  dailyDemandStdDev: number; // sigma_d (units / day)
  serviceLevel: ServiceLevelKey;
}

export interface EoqCurvePoint {
  quantity: number;
  orderingCost: number;
  holdingCost: number;
  totalCost: number;
}

export interface EoqLabResult {
  optimalOrderQuantity: number;
  ordersPerYear: number;
  cycleDays: number;
  dailyDemandMean: number;
  safetyStock: number;
  reorderPoint: number;
  annualOrderingCost: number;
  annualCycleHoldingCost: number;
  annualSafetyHoldingCost: number;
  totalRelevantCost: number;
  curvePoints: EoqCurvePoint[];
}

export const SERVICE_LEVEL_Z: Record<ServiceLevelKey, { z: number; label: string }> = {
  '90': { z: 1.2816, label: '90.0%' },
  '95': { z: 1.6449, label: '95.0%' },
  '97.5': { z: 1.96, label: '97.5%' },
  '99': { z: 2.3263, label: '99.0%' },
};

function clampFinite(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

export function computeEoqInventoryLab(raw: EoqLabInput): EoqLabResult {
  const annualDemand = clampFinite(raw.annualDemand, 100, 100000, 6000);
  const orderingCost = clampFinite(raw.orderingCost, 5, 1000, 85);
  const holdingCost = clampFinite(raw.holdingCost, 0.5, 200, 6);
  const leadTimeDays = clampFinite(raw.leadTimeDays, 1, 60, 7);
  const dailyDemandStdDev = clampFinite(raw.dailyDemandStdDev, 0, 100, 5);
  const z = SERVICE_LEVEL_Z[raw.serviceLevel]?.z ?? SERVICE_LEVEL_Z['95'].z;

  const qStarRaw = Math.sqrt((2 * annualDemand * orderingCost) / holdingCost);
  const optimalOrderQuantity = Math.max(1, Math.round(qStarRaw));
  const ordersPerYear = annualDemand / qStarRaw;
  const cycleDays = 365 / ordersPerYear;
  const dailyDemandMean = annualDemand / 365;

  const safetyStockRaw = z * dailyDemandStdDev * Math.sqrt(leadTimeDays);
  const safetyStock = Math.round(safetyStockRaw);
  const reorderPoint = Math.round(dailyDemandMean * leadTimeDays + safetyStockRaw);

  const annualOrderingCost = (annualDemand / qStarRaw) * orderingCost;
  const annualCycleHoldingCost = (qStarRaw / 2) * holdingCost;
  const annualSafetyHoldingCost = safetyStockRaw * holdingCost;
  const totalRelevantCost =
    annualOrderingCost + annualCycleHoldingCost + annualSafetyHoldingCost;

  const minQ = Math.max(10, qStarRaw * 0.38);
  const maxQ = Math.max(minQ + 40, qStarRaw * 2.05);
  const steps = 21;
  const curvePoints: EoqCurvePoint[] = [];

  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1);
    const q = minQ + (maxQ - minQ) * t;
    const ord = (annualDemand / q) * orderingCost;
    const hold = (q / 2) * holdingCost + annualSafetyHoldingCost;
    curvePoints.push({
      quantity: Math.round(q),
      orderingCost: Math.round(ord),
      holdingCost: Math.round(hold),
      totalCost: Math.round(ord + hold),
    });
  }

  return {
    optimalOrderQuantity,
    ordersPerYear: Number(ordersPerYear.toFixed(2)),
    cycleDays: Number(cycleDays.toFixed(1)),
    dailyDemandMean: Number(dailyDemandMean.toFixed(1)),
    safetyStock,
    reorderPoint,
    annualOrderingCost: Math.round(annualOrderingCost),
    annualCycleHoldingCost: Math.round(annualCycleHoldingCost),
    annualSafetyHoldingCost: Math.round(annualSafetyHoldingCost),
    totalRelevantCost: Math.round(totalRelevantCost),
    curvePoints,
  };
}

export interface ConformalPolicyInput {
  predictedRul: number; // y_hat (cycles)
  conformalQuantile: number; // q_hat (cycles)
  thresholdTau: number; // tau (cycles)
  preventiveCost: number; // Cp ($)
  failureCost: number; // Cf ($)
}

export interface ConformalPolicyResult {
  lowerBound: number;
  upperBound: number;
  intervalWidth: number;
  pointTriggersMaintenance: boolean;
  riskAwareTriggersMaintenance: boolean;
  safetyLeadCycles: number;
  criticalRatioCpCf: number;
  expectedPointCost: number;
  expectedConformalCost: number;
  avoidedPenaltySharePercent: number;
}

export function evaluateConformalMaintenancePolicy(
  raw: ConformalPolicyInput,
): ConformalPolicyResult {
  const predictedRul = clampFinite(raw.predictedRul, 1, 200, 48);
  const conformalQuantile = clampFinite(raw.conformalQuantile, 0, 80, 14);
  const thresholdTau = clampFinite(raw.thresholdTau, 1, 150, 30);
  const preventiveCost = clampFinite(raw.preventiveCost, 50, 10000, 500);
  const failureCost = clampFinite(raw.failureCost, preventiveCost, 50000, 3500);

  const lowerBound = Math.max(0, predictedRul - conformalQuantile);
  const upperBound = predictedRul + conformalQuantile;
  const intervalWidth = upperBound - lowerBound;

  const pointTriggersMaintenance = predictedRul <= thresholdTau;
  const riskAwareTriggersMaintenance = lowerBound <= thresholdTau;
  const safetyLeadCycles = Math.max(0, predictedRul - lowerBound);
  const criticalRatioCpCf = Number((preventiveCost / failureCost).toFixed(3));

  // Simplified single-episode penalty risk illustration when uncertainty is ignored:
  // If point policy waits (predictedRul > tau) while lowerBound <= tau, failure exposure grows smoothly with breach depth.
  const breachFraction =
    !pointTriggersMaintenance && riskAwareTriggersMaintenance
      ? Math.min(1, (thresholdTau - lowerBound) / Math.max(1, conformalQuantile))
      : pointTriggersMaintenance
        ? 0.08
        : 0.05;

  const expectedPointCost = Math.round(
    pointTriggersMaintenance
      ? preventiveCost
      : preventiveCost * (1 - breachFraction) + failureCost * breachFraction,
  );

  const expectedConformalCost = Math.round(
    riskAwareTriggersMaintenance ? preventiveCost : preventiveCost * 0.92,
  );

  const avoidedPenaltySharePercent = Math.max(
    0,
    Math.round(((expectedPointCost - expectedConformalCost) / Math.max(1, expectedPointCost)) * 100),
  );

  return {
    lowerBound: Number(lowerBound.toFixed(1)),
    upperBound: Number(upperBound.toFixed(1)),
    intervalWidth: Number(intervalWidth.toFixed(1)),
    pointTriggersMaintenance,
    riskAwareTriggersMaintenance,
    safetyLeadCycles: Number(safetyLeadCycles.toFixed(1)),
    criticalRatioCpCf,
    expectedPointCost,
    expectedConformalCost,
    avoidedPenaltySharePercent,
  };
}

export type LinePresetId = 'garment-cell' | 'pcb-assembly' | 'bracket-line';

export interface LineTaskItem {
  code: string;
  name: string;
  timeSec: number;
}

export interface LinePresetSpec {
  id: LinePresetId;
  label: string;
  tasks: LineTaskItem[];
}

export const LINE_BALANCING_PRESETS: Record<LinePresetId, LinePresetSpec> = {
  'garment-cell': {
    id: 'garment-cell',
    label: 'Apparel Sewing Cell (8 Ops)',
    tasks: [
      { code: 'T1', name: 'Shoulder Join', timeSec: 42 },
      { code: 'T2', name: 'Collar Attach', timeSec: 58 },
      { code: 'T3', name: 'Collar Topstitch', timeSec: 36 },
      { code: 'T4', name: 'Sleeve Set', timeSec: 64 },
      { code: 'T5', name: 'Side Seam Overlock', timeSec: 48 },
      { code: 'T6', name: 'Cuff Attach', timeSec: 52 },
      { code: 'T7', name: 'Bottom Hem', timeSec: 39 },
      { code: 'T8', name: 'Final Inspection', timeSec: 45 },
    ],
  },
  'pcb-assembly': {
    id: 'pcb-assembly',
    label: 'Electronics PCB Cell (7 Ops)',
    tasks: [
      { code: 'T1', name: 'Solder Paste Print', timeSec: 34 },
      { code: 'T2', name: 'SMT Placement', timeSec: 55 },
      { code: 'T3', name: 'Reflow Check', timeSec: 38 },
      { code: 'T4', name: 'Through-Hole Insert', timeSec: 62 },
      { code: 'T5', name: 'Wave Solder & Clean', timeSec: 44 },
      { code: 'T6', name: 'In-Circuit Test', timeSec: 51 },
      { code: 'T7', name: 'Enclosure & Pack', timeSec: 36 },
    ],
  },
  'bracket-line': {
    id: 'bracket-line',
    label: 'Machined Bracket Line (6 Ops)',
    tasks: [
      { code: 'T1', name: 'Blank Shear', timeSec: 40 },
      { code: 'T2', name: 'CNC Drilling', timeSec: 66 },
      { code: 'T3', name: 'Chamfer & Deburr', timeSec: 46 },
      { code: 'T4', name: 'Bend Press', timeSec: 54 },
      { code: 'T5', name: 'Torque Stud Fit', timeSec: 49 },
      { code: 'T6', name: 'CMM Gauge Check', timeSec: 37 },
    ],
  },
};

export interface LineBalancingInput {
  presetId: LinePresetId;
  shiftMinutes: number;
  dailyTargetUnits: number;
  speedMultiplierPercent: number;
}

export interface BalancedStationSummary {
  stationNumber: number;
  stationLabel: string;
  tasks: LineTaskItem[];
  totalTimeSec: number;
  idleTimeSec: number;
  utilizationPercent: number;
}

export interface LineBalancingResult {
  presetLabel: string;
  taktTimeSec: number;
  totalWorkContentSec: number;
  theoreticalMinStations: number;
  actualStations: number;
  bottleneckTimeSec: number;
  lineEfficiencyPercent: number;
  balanceDelayPercent: number;
  smoothnessIndex: number;
  hourlyOutputCapacity: number;
  taktViolatedBySingleTask: boolean;
  stations: BalancedStationSummary[];
}

export function computeLineBalancingLab(raw: LineBalancingInput): LineBalancingResult {
  const preset = LINE_BALANCING_PRESETS[raw.presetId] ?? LINE_BALANCING_PRESETS['garment-cell'];
  const shiftMinutes = clampFinite(raw.shiftMinutes, 120, 720, 480);
  const dailyTargetUnits = clampFinite(raw.dailyTargetUnits, 40, 1200, 320);
  const speedMultiplier = clampFinite(raw.speedMultiplierPercent, 60, 140, 100) / 100;

  const taktTimeSec = Number(((shiftMinutes * 60) / dailyTargetUnits).toFixed(1));
  const scaledTasks: LineTaskItem[] = preset.tasks.map((t) => ({
    ...t,
    timeSec: Math.max(5, Math.round(t.timeSec * speedMultiplier)),
  }));

  const totalWorkContentSec = scaledTasks.reduce((sum, t) => sum + t.timeSec, 0);
  const theoreticalMinStations = Math.max(1, Math.ceil(totalWorkContentSec / Math.max(1, taktTimeSec)));
  const maxTaskSec = Math.max(...scaledTasks.map((t) => t.timeSec));
  const taktViolatedBySingleTask = maxTaskSec > taktTimeSec;
  const effectiveCeiling = Math.max(taktTimeSec, maxTaskSec);

  const grouped: Array<{ tasks: LineTaskItem[]; totalTimeSec: number }> = [];
  let current: { tasks: LineTaskItem[]; totalTimeSec: number } = { tasks: [], totalTimeSec: 0 };

  for (const task of scaledTasks) {
    if (current.tasks.length > 0 && current.totalTimeSec + task.timeSec > effectiveCeiling) {
      grouped.push(current);
      current = { tasks: [task], totalTimeSec: task.timeSec };
    } else {
      current.tasks.push(task);
      current.totalTimeSec += task.timeSec;
    }
  }
  if (current.tasks.length > 0) {
    grouped.push(current);
  }

  const actualStations = grouped.length;
  const bottleneckTimeSec = Math.max(...grouped.map((g) => g.totalTimeSec));

  const stations: BalancedStationSummary[] = grouped.map((g, idx) => {
    const idleTimeSec = Number(Math.max(0, bottleneckTimeSec - g.totalTimeSec).toFixed(1));
    const utilizationPercent = Number(((g.totalTimeSec / Math.max(1, bottleneckTimeSec)) * 100).toFixed(1));
    return {
      stationNumber: idx + 1,
      stationLabel: `WS-${String(idx + 1).padStart(2, '0')}`,
      tasks: g.tasks,
      totalTimeSec: g.totalTimeSec,
      idleTimeSec,
      utilizationPercent,
    };
  });

  const lineEfficiencyPercent = Number(
    ((totalWorkContentSec / Math.max(1, actualStations * bottleneckTimeSec)) * 100).toFixed(1),
  );
  const balanceDelayPercent = Number(Math.max(0, 100 - lineEfficiencyPercent).toFixed(1));
  const smoothnessIndex = Number(
    Math.sqrt(stations.reduce((acc, s) => acc + (bottleneckTimeSec - s.totalTimeSec) ** 2, 0)).toFixed(1),
  );
  const hourlyOutputCapacity = Number((3600 / Math.max(1, bottleneckTimeSec)).toFixed(1));

  return {
    presetLabel: preset.label,
    taktTimeSec,
    totalWorkContentSec,
    theoreticalMinStations,
    actualStations,
    bottleneckTimeSec,
    lineEfficiencyPercent,
    balanceDelayPercent,
    smoothnessIndex,
    hourlyOutputCapacity,
    taktViolatedBySingleTask,
    stations,
  };
}

