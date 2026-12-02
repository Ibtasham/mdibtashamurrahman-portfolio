import { useMemo, useState } from 'react';
import { Activity, Calculator, Download, RotateCcw } from 'lucide-react';
import { DESIGN_TOKENS } from '../../styles/designSystem';
import {
  computeEoqInventoryLab,
  computeLineBalancingLab,
  evaluateConformalMaintenancePolicy,
  LINE_BALANCING_PRESETS,
  SERVICE_LEVEL_Z,
  type ConformalPolicyInput,
  type EoqLabInput,
  type LineBalancingInput,
  type LinePresetId,
  type ServiceLevelKey,
} from '../../utils/engineeringLab';
import {
  eoqCurveToCsv,
  lineBalancingToCsv,
  triggerTextFileDownload,
} from '../../utils/portfolioDataExport';
import { SurfaceCard } from '../ui/SurfaceCard';

type LabTabId = 'eoq' | 'conformal' | 'balancing';

const DEFAULT_EOQ: EoqLabInput = {
  annualDemand: 6000,
  orderingCost: 85,
  holdingCost: 6,
  leadTimeDays: 7,
  dailyDemandStdDev: 5,
  serviceLevel: '95',
};

const DEFAULT_CONFORMAL: ConformalPolicyInput = {
  predictedRul: 38,
  conformalQuantile: 14,
  thresholdTau: 30,
  preventiveCost: 500,
  failureCost: 3500,
};

const DEFAULT_BALANCING: LineBalancingInput = {
  presetId: 'garment-cell',
  shiftMinutes: 480,
  dailyTargetUnits: 320,
  speedMultiplierPercent: 100,
};

export function EngineeringMiniLab() {
  const [activeTab, setActiveTab] = useState<LabTabId>('eoq');
  const [eoqInput, setEoqInput] = useState<EoqLabInput>(DEFAULT_EOQ);
  const [eoqView, setEoqView] = useState<'chart' | 'table'>('chart');
  const [conformalInput, setConformalInput] =
    useState<ConformalPolicyInput>(DEFAULT_CONFORMAL);
  const [balancingInput, setBalancingInput] =
    useState<LineBalancingInput>(DEFAULT_BALANCING);

  const eoqResult = useMemo(() => computeEoqInventoryLab(eoqInput), [eoqInput]);
  const conformalResult = useMemo(
    () => evaluateConformalMaintenancePolicy(conformalInput),
    [conformalInput],
  );
  const balancingResult = useMemo(
    () => computeLineBalancingLab(balancingInput),
    [balancingInput],
  );

  // Compute SVG polylines for EOQ cost convexity plot
  const eoqChart = useMemo(() => {
    const pts = eoqResult.curvePoints;
    const minQ = pts[0]?.quantity ?? 100;
    const maxQ = pts[pts.length - 1]?.quantity ?? 1000;
    const maxCost = Math.max(100, ...pts.map((p) => p.totalCost));
    const plotW = 360;
    const plotH = 148;
    const padL = 38;
    const padT = 14;

    const toX = (q: number) =>
      padL + ((q - minQ) / Math.max(1, maxQ - minQ)) * plotW;
    const toY = (cost: number) =>
      padT + plotH - (cost / maxCost) * plotH;

    const totalPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.quantity).toFixed(1)} ${toY(p.totalCost).toFixed(1)}`)
      .join(' ');
    const orderPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.quantity).toFixed(1)} ${toY(p.orderingCost).toFixed(1)}`)
      .join(' ');
    const holdPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.quantity).toFixed(1)} ${toY(p.holdingCost).toFixed(1)}`)
      .join(' ');

    const qStarX = Math.max(
      padL,
      Math.min(padL + plotW, toX(eoqResult.optimalOrderQuantity)),
    );
    const qStarY = toY(eoqResult.totalRelevantCost);

    return {
      totalPath,
      orderPath,
      holdPath,
      qStarX,
      qStarY,
      maxCost,
      minQ,
      maxQ,
    };
  }, [eoqResult]);

  return (
    <section
      id="ipe-lab"
      aria-label="Interactive IPE Engineering Equation Calculators"
      className="scroll-mt-24"
    >
      <SurfaceCard className="p-5 sm:p-7 space-y-6">
        {/* Header & Switcher */}
        <div className="flex flex-col gap-4 border-b border-wood-subtle dark:border-slate-800/80 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-blue-700 dark:text-cyan-400">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Analytical Parameter Playground</span>
            </div>
            <h3 className={DESIGN_TOKENS.typography.cardTitleLg}>
              IPE Quantitative Calculators · FactoryMind &amp; ForgeMind Models
            </h3>
            <p className="text-xs text-wood-muted dark:text-slate-400">
              Adjust operational parameters below to test the deterministic equations behind the EOQ/Safety Stock, Conformal Maintenance Policy, and Assembly Line Balancing engines.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select analytical engineering calculator"
            className="inline-flex max-w-full shrink-0 overflow-x-auto self-start rounded-[10px] border border-wood-subtle dark:border-slate-800 bg-wood-inset dark:bg-[#151a24] p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'eoq'}
              onClick={() => setActiveTab('eoq')}
              className={`min-h-[34px] rounded-[7px] px-2.5 py-1.5 font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'eoq'
                  ? 'bg-[#1d4ed8] dark:bg-[#2563eb] text-white font-semibold'
                  : 'text-wood-walnut dark:text-slate-300 hover:text-wood-ink dark:hover:text-white'
              }`}
            >
              EOQ &amp; Safety
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'conformal'}
              onClick={() => setActiveTab('conformal')}
              className={`min-h-[34px] rounded-[7px] px-2.5 py-1.5 font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'conformal'
                  ? 'bg-[#1d4ed8] dark:bg-[#2563eb] text-white font-semibold'
                  : 'text-wood-walnut dark:text-slate-300 hover:text-wood-ink dark:hover:text-white'
              }`}
            >
              Conformal Policy
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'balancing'}
              onClick={() => setActiveTab('balancing')}
              className={`min-h-[34px] rounded-[7px] px-2.5 py-1.5 font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'balancing'
                  ? 'bg-[#1d4ed8] dark:bg-[#2563eb] text-white font-semibold'
                  : 'text-wood-walnut dark:text-slate-300 hover:text-wood-ink dark:hover:text-white'
              }`}
            >
              Line Balancing
            </button>
          </div>
        </div>

        {activeTab === 'eoq' ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Parameter Sliders */}
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] font-semibold text-wood-ink dark:text-slate-200">
                  Inventory Parameters (Sample Inputs)
                </p>
                <button
                  type="button"
                  onClick={() => setEoqInput(DEFAULT_EOQ)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-blue-700 dark:text-cyan-300 hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="space-y-3.5 rounded-[12px] border border-wood-subtle dark:border-slate-800/80 bg-wood-inset/70 dark:bg-[#0d111a] p-4">
                <LabSlider
                  id="lab-demand"
                  label="Annual Demand (D)"
                  value={eoqInput.annualDemand}
                  min={1000}
                  max={25000}
                  step={250}
                  unit="units/yr"
                  onChange={(v) => setEoqInput((p) => ({ ...p, annualDemand: v }))}
                />
                <LabSlider
                  id="lab-order-cost"
                  label="Ordering Cost (S)"
                  value={eoqInput.orderingCost}
                  min={20}
                  max={300}
                  step={5}
                  unit="$/order"
                  onChange={(v) => setEoqInput((p) => ({ ...p, orderingCost: v }))}
                />
                <LabSlider
                  id="lab-hold-cost"
                  label="Holding Cost (H)"
                  value={eoqInput.holdingCost}
                  min={1}
                  max={30}
                  step={0.5}
                  unit="$/unit·yr"
                  onChange={(v) => setEoqInput((p) => ({ ...p, holdingCost: v }))}
                />
                <LabSlider
                  id="lab-lead-time"
                  label="Lead Time (L)"
                  value={eoqInput.leadTimeDays}
                  min={2}
                  max={21}
                  step={1}
                  unit="days"
                  onChange={(v) => setEoqInput((p) => ({ ...p, leadTimeDays: v }))}
                />
                <LabSlider
                  id="lab-sigma"
                  label="Daily Std Dev (σ_d)"
                  value={eoqInput.dailyDemandStdDev}
                  min={1}
                  max={25}
                  step={1}
                  unit="units/day"
                  onChange={(v) => setEoqInput((p) => ({ ...p, dailyDemandStdDev: v }))}
                />

                <div className="space-y-1.5 pt-1">
                  <span className="block font-mono text-[11px] text-wood-walnut dark:text-slate-300">
                    Cycle Service Level (α)
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['90', '95', '97.5', '99'] as ServiceLevelKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={eoqInput.serviceLevel === key}
                        onClick={() => setEoqInput((p) => ({ ...p, serviceLevel: key }))}
                        className={`rounded-[7px] border py-1 font-mono text-[10.5px] transition-colors cursor-pointer ${
                          eoqInput.serviceLevel === key
                            ? 'border-blue-600 bg-blue-50 text-blue-800 font-semibold dark:border-cyan-400 dark:bg-cyan-500/20 dark:text-cyan-200'
                            : 'border-wood-default dark:border-slate-800 bg-wood-surface dark:bg-[#11151f] text-wood-muted dark:text-slate-400'
                        }`}
                      >
                        {SERVICE_LEVEL_Z[key].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Results & Convex Cost SVG Plot */}
            <div className="space-y-4 lg:col-span-7">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MetricTile
                  label="Optimal EOQ (Q*)"
                  value={`${eoqResult.optimalOrderQuantity.toLocaleString()}`}
                  sub="units / order"
                  accent
                />
                <MetricTile
                  label="Reorder Point (ROP)"
                  value={`${eoqResult.reorderPoint.toLocaleString()}`}
                  sub={`incl. ${eoqResult.safetyStock} SS`}
                />
                <MetricTile
                  label="Order Cycle"
                  value={`${eoqResult.cycleDays} d`}
                  sub={`${eoqResult.ordersPerYear} orders/yr`}
                />
                <MetricTile
                  label="Total Policy Cost"
                  value={`$${eoqResult.totalRelevantCost.toLocaleString()}`}
                  sub="Ordering + Holding"
                />
              </div>

              <div className="rounded-[12px] border border-wood-subtle dark:border-slate-800 bg-wood-inset/60 dark:bg-[#090d16] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px]">
                  <span className="font-semibold text-wood-ink dark:text-slate-200">
                    Total Inventory Cost Convexity Curve · TC(Q) = (D/Q)S + (Q/2 + SS)H
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-[7px] border border-wood-subtle dark:border-slate-800 bg-wood-surface dark:bg-[#11151f] p-0.5">
                      <button
                        type="button"
                        onClick={() => setEoqView('chart')}
                        aria-pressed={eoqView === 'chart'}
                        className={`rounded-[5px] px-2 py-0.5 text-[10px] cursor-pointer ${
                          eoqView === 'chart'
                            ? 'bg-[#2563eb] text-white font-semibold'
                            : 'text-wood-muted dark:text-slate-400'
                        }`}
                      >
                        Curve
                      </button>
                      <button
                        type="button"
                        onClick={() => setEoqView('table')}
                        aria-pressed={eoqView === 'table'}
                        className={`rounded-[5px] px-2 py-0.5 text-[10px] cursor-pointer ${
                          eoqView === 'table'
                            ? 'bg-[#2563eb] text-white font-semibold'
                            : 'text-wood-muted dark:text-slate-400'
                        }`}
                      >
                        Data Table
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        triggerTextFileDownload(
                          eoqCurveToCsv(eoqResult),
                          'eoq-cost-curve.csv',
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-[7px] border border-wood-subtle dark:border-slate-800 bg-wood-surface dark:bg-[#11151f] px-2 py-0.5 text-[10px] text-wood-ink dark:text-slate-200 hover:border-blue-600/60 cursor-pointer"
                    >
                      <Download className="h-3 w-3" aria-hidden="true" />
                      <span>CSV</span>
                    </button>
                  </div>
                </div>

                {eoqView === 'table' ? (
                  <div className="max-h-[210px] overflow-auto rounded-[8px] border border-wood-subtle dark:border-slate-800/80 bg-wood-surface dark:bg-[#11151f]">
                    <table className="w-full border-collapse text-left font-mono text-[11px] tabular-nums">
                      <thead className="sticky top-0 border-b border-wood-subtle dark:border-slate-800 bg-wood-inset dark:bg-[#0d111a] text-[10px] uppercase text-wood-muted dark:text-slate-400">
                        <tr>
                          <th className="px-3 py-2 font-medium">Order Qty (Q)</th>
                          <th className="px-3 py-2 font-medium text-right">Ordering ($)</th>
                          <th className="px-3 py-2 font-medium text-right">Holding ($)</th>
                          <th className="px-3 py-2 font-medium text-right">Total Cost ($)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-wood-subtle dark:divide-slate-800/60">
                        {eoqResult.curvePoints.map((pt) => (
                          <tr key={pt.quantity} className="hover:bg-wood-inset/40 dark:hover:bg-[#161c28]">
                            <td className="px-3 py-1.5 font-semibold text-wood-ink dark:text-slate-200">
                              {pt.quantity.toLocaleString()}
                            </td>
                            <td className="px-3 py-1.5 text-right text-amber-700 dark:text-amber-300">
                              ${pt.orderingCost.toLocaleString()}
                            </td>
                            <td className="px-3 py-1.5 text-right text-emerald-700 dark:text-emerald-300">
                              ${pt.holdingCost.toLocaleString()}
                            </td>
                            <td className="px-3 py-1.5 text-right font-semibold text-blue-700 dark:text-cyan-300">
                              ${pt.totalCost.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3 font-mono text-[10.5px] text-wood-muted dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-cyan-400" />
                        Total
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                        Holding
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-amber-600 dark:bg-amber-400" />
                        Ordering
                      </span>
                    </div>

                <svg
                  viewBox="0 0 420 190"
                  role="img"
                  aria-label={`EOQ cost trade-off curve showing optimal order quantity ${eoqResult.optimalOrderQuantity} units`}
                  className="w-full h-auto"
                >
                  {/* Axes */}
                  <line
                    x1="38"
                    y1="14"
                    x2="38"
                    y2="162"
                    stroke="var(--ds-svg-border-muted)"
                    strokeWidth="1"
                  />
                  <line
                    x1="38"
                    y1="162"
                    x2="398"
                    y2="162"
                    stroke="var(--ds-svg-border-muted)"
                    strokeWidth="1"
                  />

                  {/* Y max label */}
                  <text
                    x="33"
                    y="22"
                    textAnchor="end"
                    fill="var(--ds-svg-subtext)"
                    fontSize="8.5"
                    fontFamily="monospace"
                  >
                    ${Math.round(eoqChart.maxCost / 1000)}k
                  </text>
                  <text
                    x="33"
                    y="162"
                    textAnchor="end"
                    fill="var(--ds-svg-subtext)"
                    fontSize="8.5"
                    fontFamily="monospace"
                  >
                    $0
                  </text>

                  {/* Ordering & Holding Curves */}
                  <path
                    d={eoqChart.orderPath}
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  <path
                    d={eoqChart.holdPath}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  {/* Total Cost Curve */}
                  <path
                    d={eoqChart.totalPath}
                    fill="none"
                    stroke="var(--ds-svg-accent)"
                    strokeWidth="2.4"
                  />

                  {/* Optimal Q* Vertical Marker */}
                  <line
                    x1={eoqChart.qStarX}
                    y1="16"
                    x2={eoqChart.qStarX}
                    y2="162"
                    stroke="var(--ds-svg-accent)"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={eoqChart.qStarX}
                    cy={eoqChart.qStarY}
                    r="4.5"
                    fill="var(--ds-svg-accent)"
                  />
                  <text
                    x={Math.min(350, Math.max(66, eoqChart.qStarX))}
                    y="177"
                    textAnchor="middle"
                    fill="var(--ds-svg-accent)"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    Q* = {eoqResult.optimalOrderQuantity}
                  </text>
                  <text
                    x="38"
                    y="177"
                    textAnchor="start"
                    fill="var(--ds-svg-subtext)"
                    fontSize="8.5"
                    fontFamily="monospace"
                  >
                    {eoqChart.minQ}
                  </text>
                  <text
                    x="398"
                    y="177"
                    textAnchor="end"
                    fill="var(--ds-svg-subtext)"
                    fontSize="8.5"
                    fontFamily="monospace"
                  >
                    {eoqChart.maxQ} units
                  </text>
                </svg>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : activeTab === 'conformal' ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Conformal Inputs */}
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] font-semibold text-wood-ink dark:text-slate-200">
                  Prognostic &amp; Maintenance Economics Inputs
                </p>
                <button
                  type="button"
                  onClick={() => setConformalInput(DEFAULT_CONFORMAL)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-blue-700 dark:text-cyan-300 hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="space-y-3.5 rounded-[12px] border border-wood-subtle dark:border-slate-800/80 bg-wood-inset/70 dark:bg-[#0d111a] p-4">
                <LabSlider
                  id="lab-rul-pred"
                  label="Point Predicted RUL (ŷ)"
                  value={conformalInput.predictedRul}
                  min={10}
                  max={120}
                  step={1}
                  unit="cycles"
                  onChange={(v) => setConformalInput((p) => ({ ...p, predictedRul: v }))}
                />
                <LabSlider
                  id="lab-qhat"
                  label="Conformal Quantile (q̂)"
                  value={conformalInput.conformalQuantile}
                  min={2}
                  max={35}
                  step={1}
                  unit="±cycles"
                  onChange={(v) => setConformalInput((p) => ({ ...p, conformalQuantile: v }))}
                />
                <LabSlider
                  id="lab-tau"
                  label="Dispatch Threshold (τ)"
                  value={conformalInput.thresholdTau}
                  min={5}
                  max={60}
                  step={1}
                  unit="cycles"
                  onChange={(v) => setConformalInput((p) => ({ ...p, thresholdTau: v }))}
                />
                <LabSlider
                  id="lab-cp"
                  label="Preventive Overhaul (Cp)"
                  value={conformalInput.preventiveCost}
                  min={200}
                  max={2500}
                  step={50}
                  unit="$"
                  onChange={(v) =>
                    setConformalInput((p) => ({
                      ...p,
                      preventiveCost: v,
                      failureCost: Math.max(p.failureCost, v),
                    }))
                  }
                />
                <LabSlider
                  id="lab-cf"
                  label="Unplanned Failure (Cf)"
                  value={conformalInput.failureCost}
                  min={1000}
                  max={12000}
                  step={250}
                  unit="$"
                  onChange={(v) =>
                    setConformalInput((p) => ({
                      ...p,
                      failureCost: Math.max(p.preventiveCost, v),
                    }))
                  }
                />
              </div>
            </div>

            {/* Conformal Decision Outputs & SVG Interval Band */}
            <div className="space-y-4 lg:col-span-7">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MetricTile
                  label="Conformal Interval"
                  value={`[${conformalResult.lowerBound}, ${conformalResult.upperBound}]`}
                  sub="cycles [L, U]"
                  accent
                />
                <MetricTile
                  label="Lower Bound (L)"
                  value={`${conformalResult.lowerBound} cyc`}
                  sub={
                    conformalResult.riskAwareTriggersMaintenance
                      ? 'Action: Dispatch (L ≤ τ)'
                      : 'Action: Hold (L > τ)'
                  }
                />
                <MetricTile
                  label="Point Policy (ŷ)"
                  value={conformalResult.pointTriggersMaintenance ? 'Dispatch' : 'Wait'}
                  sub={
                    !conformalResult.pointTriggersMaintenance &&
                    conformalResult.riskAwareTriggersMaintenance
                      ? 'Misses tail risk!'
                      : `ŷ = ${conformalInput.predictedRul} vs τ = ${conformalInput.thresholdTau}`
                  }
                />
                <MetricTile
                  label="Cost Ratio Cp / Cf"
                  value={`${conformalResult.criticalRatioCpCf}`}
                  sub={`~$${conformalResult.expectedConformalCost} vs $${conformalResult.expectedPointCost}`}
                />
              </div>

              <div className="rounded-[12px] border border-wood-subtle dark:border-slate-800 bg-wood-inset/60 dark:bg-[#090d16] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-wood-ink dark:text-slate-200">
                    <Activity className="h-3.5 w-3.5 text-blue-700 dark:text-cyan-400" aria-hidden="true" />
                    <span>Split Conformal Prediction Band vs. Maintenance Trigger (τ)</span>
                  </span>
                  <span className="text-wood-muted dark:text-slate-400">
                    Scale: 0 – 140 cycles
                  </span>
                </div>

                {/* Interval Bar Graphic */}
                {(() => {
                  const maxScale = 140;
                  const toPx = (v: number) =>
                    24 + (Math.min(maxScale, Math.max(0, v)) / maxScale) * 372;
                  const xL = toPx(conformalResult.lowerBound);
                  const xY = toPx(conformalInput.predictedRul);
                  const xU = toPx(conformalResult.upperBound);
                  const xTau = toPx(conformalInput.thresholdTau);

                  return (
                    <svg
                      viewBox="0 0 420 112"
                      role="img"
                      aria-label={`Conformal interval from ${conformalResult.lowerBound} to ${conformalResult.upperBound} cycles relative to dispatch threshold ${conformalInput.thresholdTau}`}
                      className="w-full h-auto"
                    >
                      {/* Safe / Risk zones */}
                      <rect
                        x="24"
                        y="32"
                        width={Math.max(4, xTau - 24)}
                        height="34"
                        fill="rgba(217, 119, 6, 0.14)"
                      />
                      <rect
                        x={xTau}
                        y="32"
                        width={Math.max(4, 396 - xTau)}
                        height="34"
                        fill="rgba(16, 185, 129, 0.08)"
                      />

                      {/* Conformal Band */}
                      <rect
                        x={xL}
                        y="40"
                        width={Math.max(4, xU - xL)}
                        height="18"
                        rx="4"
                        fill="rgba(37, 99, 235, 0.25)"
                        stroke="var(--ds-svg-accent)"
                        strokeWidth="1.5"
                      />

                      {/* Point Estimate Dot */}
                      <circle cx={xY} cy="49" r="5" fill="var(--ds-svg-accent)" />
                      <text
                        x={xY}
                        y="22"
                        textAnchor="middle"
                        fill="var(--ds-svg-text)"
                        fontSize="9.5"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        ŷ={conformalInput.predictedRul}
                      </text>

                      {/* Threshold Tau Line */}
                      <line
                        x1={xTau}
                        y1="14"
                        x2={xTau}
                        y2="82"
                        stroke="#d97706"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                      <text
                        x={xTau}
                        y="98"
                        textAnchor="middle"
                        fill="#d97706"
                        fontSize="9.5"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        τ={conformalInput.thresholdTau}
                      </text>

                      {/* Lower and Upper Labels */}
                      <text
                        x={xL}
                        y="76"
                        textAnchor="middle"
                        fill="var(--ds-svg-accent)"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        L={conformalResult.lowerBound}
                      </text>
                      <text
                        x={xU}
                        y="76"
                        textAnchor="middle"
                        fill="var(--ds-svg-subtext)"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        U={conformalResult.upperBound}
                      </text>
                    </svg>
                  );
                })()}

                <p className="text-xs leading-relaxed text-wood-walnut dark:text-slate-300">
                  {!conformalResult.pointTriggersMaintenance &&
                  conformalResult.riskAwareTriggersMaintenance ? (
                    <span>
                      <strong className="text-amber-700 dark:text-amber-300">
                        Risk-Aware Early Dispatch Triggered:
                      </strong>{' '}
                      Although the point forecast ŷ ({conformalInput.predictedRul}) exceeds threshold τ ({conformalInput.thresholdTau}), the lower conformal bound L ({conformalResult.lowerBound}) crosses below τ—preventing high-cost unplanned failure ({conformalInput.failureCost}).
                    </span>
                  ) : conformalResult.riskAwareTriggersMaintenance ? (
                    <span>
                      Both point and conformal lower-bound rules trigger preventive maintenance (Cp = ${conformalInput.preventiveCost}).
                    </span>
                  ) : (
                    <span>
                      Even the worst-case conformal lower bound L ({conformalResult.lowerBound}) safely clears threshold τ ({conformalInput.thresholdTau}); asset continues operating without premature teardown.
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Line Balancing Inputs */}
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] font-semibold text-wood-ink dark:text-slate-200">
                  Cell Topology &amp; Takt Demand Inputs
                </p>
                <button
                  type="button"
                  onClick={() => setBalancingInput(DEFAULT_BALANCING)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-blue-700 dark:text-cyan-300 hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="space-y-3.5 rounded-[12px] border border-wood-subtle dark:border-slate-800/80 bg-wood-inset/70 dark:bg-[#0d111a] p-4">
                <div className="space-y-1.5">
                  <span className="block font-mono text-[11px] text-wood-walnut dark:text-slate-300">
                    Manufacturing Line Preset
                  </span>
                  <div className="grid gap-1.5">
                    {(Object.keys(LINE_BALANCING_PRESETS) as LinePresetId[]).map((pid) => {
                      const spec = LINE_BALANCING_PRESETS[pid];
                      const active = balancingInput.presetId === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setBalancingInput((p) => ({ ...p, presetId: pid }))
                          }
                          className={`rounded-[7px] border px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors cursor-pointer ${
                            active
                              ? 'border-blue-600 bg-blue-50 text-blue-800 font-semibold dark:border-cyan-400 dark:bg-cyan-500/20 dark:text-cyan-200'
                              : 'border-wood-default dark:border-slate-800 bg-wood-surface dark:bg-[#11151f] text-wood-muted dark:text-slate-400'
                          }`}
                        >
                          {spec.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <LabSlider
                  id="lab-shift-min"
                  label="Net Available Shift Time"
                  value={balancingInput.shiftMinutes}
                  min={240}
                  max={600}
                  step={30}
                  unit="min/shift"
                  onChange={(v) =>
                    setBalancingInput((p) => ({ ...p, shiftMinutes: v }))
                  }
                />
                <LabSlider
                  id="lab-target-units"
                  label="Shift Production Target"
                  value={balancingInput.dailyTargetUnits}
                  min={120}
                  max={640}
                  step={20}
                  unit="units"
                  onChange={(v) =>
                    setBalancingInput((p) => ({ ...p, dailyTargetUnits: v }))
                  }
                />
                <LabSlider
                  id="lab-speed-pct"
                  label="Task Time Factor"
                  value={balancingInput.speedMultiplierPercent}
                  min={75}
                  max={130}
                  step={5}
                  unit="%"
                  onChange={(v) =>
                    setBalancingInput((p) => ({ ...p, speedMultiplierPercent: v }))
                  }
                />
              </div>
            </div>

            {/* Takt Chart & Workstation Allocation Table */}
            <div className="space-y-4 lg:col-span-7">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MetricTile
                  label="Takt Time (T)"
                  value={`${balancingResult.taktTimeSec} s`}
                  sub={`Target cap: ${balancingResult.hourlyOutputCapacity} u/hr`}
                  accent
                />
                <MetricTile
                  label="Stations Used"
                  value={`${balancingResult.actualStations}`}
                  sub={`Min theoretical: ${balancingResult.theoreticalMinStations}`}
                />
                <MetricTile
                  label="Line Efficiency"
                  value={`${balancingResult.lineEfficiencyPercent}%`}
                  sub={`Balance delay: ${balancingResult.balanceDelayPercent}%`}
                />
                <MetricTile
                  label="Bottleneck Load"
                  value={`${balancingResult.bottleneckTimeSec} s`}
                  sub={`Smoothness SI: ${balancingResult.smoothnessIndex}`}
                />
              </div>

              {/* SVG Workstation Load vs Takt Chart */}
              <div className="rounded-[12px] border border-wood-subtle dark:border-slate-800 bg-wood-inset/60 dark:bg-[#090d16] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px]">
                  <span className="font-semibold text-wood-ink dark:text-slate-200">
                    Workstation Cycle Load vs. Takt Ceiling ({balancingResult.taktTimeSec}s)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      triggerTextFileDownload(
                        lineBalancingToCsv(balancingResult),
                        'line-balancing-stations.csv',
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-[7px] border border-wood-subtle dark:border-slate-800 bg-wood-surface dark:bg-[#11151f] px-2 py-0.5 text-[10px] text-wood-ink dark:text-slate-200 hover:border-blue-600/60 cursor-pointer"
                  >
                    <Download className="h-3 w-3" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                </div>

                {(() => {
                  const maxScale = Math.max(
                    balancingResult.taktTimeSec * 1.15,
                    balancingResult.bottleneckTimeSec * 1.1,
                    10,
                  );
                  const plotW = 352;
                  const plotH = 112;
                  const padL = 36;
                  const padT = 14;
                  const taktY =
                    padT + plotH - (balancingResult.taktTimeSec / maxScale) * plotH;
                  const barSlot =
                    plotW / Math.max(1, balancingResult.stations.length);
                  const barW = Math.min(44, barSlot * 0.58);

                  return (
                    <svg
                      viewBox="0 0 420 156"
                      role="img"
                      aria-label={`Line balancing chart across ${balancingResult.actualStations} workstations with ${balancingResult.lineEfficiencyPercent}% efficiency`}
                      className="w-full h-auto"
                    >
                      <line
                        x1={padL}
                        y1={padT}
                        x2={padL}
                        y2={padT + plotH}
                        stroke="var(--ds-svg-border-muted)"
                        strokeWidth="1"
                      />
                      <line
                        x1={padL}
                        y1={padT + plotH}
                        x2={padL + plotW}
                        y2={padT + plotH}
                        stroke="var(--ds-svg-border-muted)"
                        strokeWidth="1"
                      />

                      {/* Takt Line */}
                      <line
                        x1={padL}
                        y1={taktY}
                        x2={padL + plotW}
                        y2={taktY}
                        stroke="#d97706"
                        strokeWidth="1.6"
                        strokeDasharray="4 3"
                      />
                      <text
                        x={padL + plotW + 4}
                        y={taktY + 3}
                        fill="#d97706"
                        fontSize="8.5"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        T={balancingResult.taktTimeSec}s
                      </text>

                      {balancingResult.stations.map((st, idx) => {
                        const barH = (st.totalTimeSec / maxScale) * plotH;
                        const x = padL + idx * barSlot + (barSlot - barW) / 2;
                        const y = padT + plotH - barH;
                        const overTakt = st.totalTimeSec > balancingResult.taktTimeSec;
                        return (
                          <g key={st.stationLabel}>
                            <rect
                              x={x}
                              y={y}
                              width={barW}
                              height={Math.max(2, barH)}
                              rx="3"
                              fill={overTakt ? '#d97706' : 'var(--ds-svg-accent)'}
                              fillOpacity="0.85"
                            />
                            <text
                              x={x + barW / 2}
                              y={Math.max(10, y - 4)}
                              textAnchor="middle"
                              fill="var(--ds-svg-text)"
                              fontSize="8.5"
                              fontFamily="monospace"
                            >
                              {st.totalTimeSec}s
                            </text>
                            <text
                              x={x + barW / 2}
                              y={padT + plotH + 14}
                              textAnchor="middle"
                              fill="var(--ds-svg-subtext)"
                              fontSize="9"
                              fontFamily="monospace"
                            >
                              {st.stationLabel}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  );
                })()}

                {/* Structured Workstation Allocation Table */}
                <div className="overflow-x-auto rounded-[8px] border border-wood-subtle dark:border-slate-800/80 bg-wood-surface dark:bg-[#11151f]">
                  <table className="w-full min-w-[440px] border-collapse text-left font-mono text-[11px] tabular-nums">
                    <thead className="border-b border-wood-subtle dark:border-slate-800 bg-wood-inset dark:bg-[#0d111a] text-[10px] uppercase text-wood-muted dark:text-slate-400">
                      <tr>
                        <th className="px-3 py-2 font-medium">Station</th>
                        <th className="px-3 py-2 font-medium">Assigned Tasks</th>
                        <th className="px-3 py-2 font-medium text-right">Load (s)</th>
                        <th className="px-3 py-2 font-medium text-right">Idle (s)</th>
                        <th className="px-3 py-2 font-medium text-right">Util %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-wood-subtle dark:divide-slate-800/60">
                      {balancingResult.stations.map((st) => (
                        <tr key={st.stationLabel} className="hover:bg-wood-inset/40 dark:hover:bg-[#161c28]">
                          <td className="px-3 py-1.5 font-semibold text-wood-ink dark:text-slate-100">
                            {st.stationLabel}
                          </td>
                          <td className="px-3 py-1.5 text-wood-walnut dark:text-slate-300">
                            {st.tasks.map((t) => `${t.code} (${t.timeSec}s)`).join(' + ')}
                          </td>
                          <td className="px-3 py-1.5 text-right font-semibold text-blue-700 dark:text-cyan-300">
                            {st.totalTimeSec}
                          </td>
                          <td className="px-3 py-1.5 text-right text-wood-muted dark:text-slate-400">
                            {st.idleTimeSec}
                          </td>
                          <td className="px-3 py-1.5 text-right font-semibold text-wood-ink dark:text-slate-200">
                            {st.utilizationPercent}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {balancingResult.taktViolatedBySingleTask && (
                  <p className="font-mono text-[11px] text-amber-700 dark:text-amber-300">
                    Bottleneck Alert: At least one single task exceeds the {balancingResult.taktTimeSec}s takt ceiling — parallelizing or splitting that operation is required to hit {balancingInput.dailyTargetUnits} units/shift.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </SurfaceCard>
    </section>
  );
}

interface LabSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
}

function LabSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: LabSliderProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
        <label htmlFor={id} className="text-wood-walnut dark:text-slate-300">
          {label}
        </label>
        <span className="font-semibold text-wood-ink dark:text-slate-100 tabular-nums">
          {value} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer accent-blue-700 dark:accent-cyan-400"
      />
    </div>
  );
}

interface MetricTileProps {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
}

function MetricTile({ label, value, sub, accent = false }: MetricTileProps) {
  return (
    <div
      className={`rounded-[10px] border p-3 ${
        accent
          ? 'border-blue-600/35 bg-blue-50/75 dark:border-cyan-500/35 dark:bg-cyan-500/10'
          : 'border-wood-subtle dark:border-slate-800 bg-wood-inset/60 dark:bg-[#0d111a]'
      }`}
    >
      <p className="font-mono text-[10px] text-wood-muted dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 font-display text-base font-bold tracking-tight text-wood-ink dark:text-slate-50 tabular-nums">
        {value}
      </p>
      <p className="mt-0.5 font-mono text-[10px] text-wood-walnut dark:text-slate-300">
        {sub}
      </p>
    </div>
  );
}
