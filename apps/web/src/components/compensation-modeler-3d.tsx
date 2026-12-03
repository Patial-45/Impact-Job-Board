'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Button, Badge } from '@executive-match/ui';
import {
  TrendingUp,
  DollarSign,
  PieChart,
  Layers,
  X,
  CheckCircle2,
  Sparkles,
  CalendarClock,
  ArrowUpRight,
} from 'lucide-react';

export interface CompensationSimulationInput {
  baseSalary: number;
  annualBonusPercent: number;
  signOnBonus: number;
  equityPercent: number;
  valuationMillions: number;
  exitMultiplier: number;
  vestingYears: number;
  cliffMonths: 0 | 12;
}

export interface YearlyCompensationBreakdown {
  year: number;
  base: number;
  bonus: number;
  signOn: number;
  vestedEquity: number;
  totalYearComp: number;
  cumulativeComp: number;
}

export interface CompensationSimulationResult {
  annualCash: number;
  year1TotalCash: number;
  total4YrCash: number;
  grantEquityValue: number;
  projectedEquityValue: number;
  annualizedTotalComp: number;
  total4YrComp: number;
  cliffPayoutValue: number;
  yearlyBreakdown: YearlyCompensationBreakdown[];
}

export const EXIT_MULTIPLIER_PRESETS = [
  { label: 'Current (1x)', multiplier: 1, tag: 'Baseline' },
  { label: 'Growth (3x)', multiplier: 3, tag: 'Series C+' },
  { label: 'Breakout (5x)', multiplier: 5, tag: 'Scale' },
  { label: 'IPO / Exit (10x)', multiplier: 10, tag: 'Unicorn' },
] as const;

/**
 * Extracts annual bonus percentage from offer bonus text (supports "25%" or "$75,000").
 */
export function parseBonusPercentage(
  bonusText: string | null | undefined,
  baseSalary: number,
): number {
  if (!bonusText || !bonusText.trim()) return 20;
  const pctMatch = bonusText.match(/(\d+(?:\.\d+)?)\s*%/);
  if (pctMatch?.[1]) {
    const val = Number(pctMatch[1]);
    return Math.max(0, Math.min(100, Math.round(val)));
  }

  const dollarMatch = bonusText.replace(/,/g, '').match(/\$?\s*(\d+(?:\.\d+)?)/);
  if (dollarMatch?.[1] && baseSalary > 0) {
    const amount = Number(dollarMatch[1]);
    if (amount >= 1000) {
      return Math.max(0, Math.min(100, Math.round((amount / baseSalary) * 100)));
    }
  }
  return 20;
}

/**
 * Extracts equity ownership percentage from equity string (e.g. "0.85% Equity").
 */
export function parseEquityPercentage(equityText: string | null | undefined): number {
  if (!equityText || !equityText.trim()) return 0.5;
  const pctMatch = equityText.match(/(\d+(?:\.\d+)?)\s*%/);
  if (pctMatch?.[1]) {
    const val = Number(pctMatch[1]);
    return Math.max(0.05, Math.min(10, Number(val.toFixed(2))));
  }
  return 0.5;
}

/**
 * Computes multi-year executive compensation and equity vesting breakdown.
 */
export function calculateCompensationProjection(
  input: CompensationSimulationInput,
): CompensationSimulationResult {
  const safeBase = Math.max(0, Number.isFinite(input.baseSalary) ? input.baseSalary : 0);
  const safeBonusPct = Math.max(
    0,
    Math.min(100, Number.isFinite(input.annualBonusPercent) ? input.annualBonusPercent : 0),
  );
  const safeSignOn = Math.max(0, Number.isFinite(input.signOnBonus) ? input.signOnBonus : 0);
  const safeEquityPct = Math.max(0, Number.isFinite(input.equityPercent) ? input.equityPercent : 0);
  const safeValuation = Math.max(
    1,
    Number.isFinite(input.valuationMillions) ? input.valuationMillions : 1,
  );
  const safeMultiplier = Math.max(
    0.5,
    Number.isFinite(input.exitMultiplier) ? input.exitMultiplier : 1,
  );
  const safeYears = Math.max(1, Math.min(6, Math.round(input.vestingYears || 4)));

  const annualBonus = Math.round(safeBase * (safeBonusPct / 100));
  const annualCash = Math.round(safeBase + annualBonus);
  const year1TotalCash = annualCash + Math.round(safeSignOn);
  const total4YrCash = annualCash * safeYears + Math.round(safeSignOn);

  const grantEquityValue = Math.round((safeEquityPct / 100) * (safeValuation * 1_000_000));
  const projectedEquityValue = Math.round(grantEquityValue * safeMultiplier);

  const yearlyEquity = Math.round(projectedEquityValue / safeYears);
  const cliffPayoutValue = input.cliffMonths === 12 ? yearlyEquity : 0;

  const yearlyBreakdown: YearlyCompensationBreakdown[] = [];
  let cumulative = 0;

  for (let year = 1; year <= safeYears; year++) {
    const signOn = year === 1 ? Math.round(safeSignOn) : 0;
    const totalYearComp = Math.round(safeBase) + annualBonus + signOn + yearlyEquity;
    cumulative += totalYearComp;
    yearlyBreakdown.push({
      year,
      base: Math.round(safeBase),
      bonus: annualBonus,
      signOn,
      vestedEquity: yearlyEquity,
      totalYearComp,
      cumulativeComp: cumulative,
    });
  }

  const total4YrComp = total4YrCash + projectedEquityValue;
  const annualizedTotalComp = Math.round(total4YrComp / safeYears);

  return {
    annualCash,
    year1TotalCash,
    total4YrCash,
    grantEquityValue,
    projectedEquityValue,
    annualizedTotalComp,
    total4YrComp,
    cliffPayoutValue,
    yearlyBreakdown,
  };
}

function formatCompactCurrency(amount: number, currency = 'USD'): string {
  const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
  if (amount >= 1_000_000) {
    return `${symbol}${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `${symbol}${Math.round(amount).toLocaleString()}`;
}

export function CompensationModeler3DModal({
  jobTitle,
  companyOrCandidateLabel,
  currency = 'USD',
  initialBaseSalary,
  initialBonusText,
  initialEquityText,
  initialSignOnBonus,
  mode = 'inspect',
  onApplyToDraft,
  onClose,
}: {
  jobTitle: string;
  companyOrCandidateLabel: string;
  currency?: string;
  initialBaseSalary: number;
  initialBonusText?: string | null;
  initialEquityText?: string | null;
  initialSignOnBonus?: number | null;
  mode?: 'inspect' | 'draft';
  onApplyToDraft?: (values: {
    baseSalary: number;
    bonus: string;
    equity: string;
    signOnBonus: number;
  }) => void;
  onClose: () => void;
}) {
  const [baseSalary, setBaseSalary] = useState<number>(initialBaseSalary || 240000);
  const [annualBonusPercent, setAnnualBonusPercent] = useState<number>(() =>
    parseBonusPercentage(initialBonusText, initialBaseSalary || 240000),
  );
  const [signOnBonus, setSignOnBonus] = useState<number>(initialSignOnBonus || 0);
  const [equityPercent, setEquityPercent] = useState<number>(() =>
    parseEquityPercentage(initialEquityText),
  );
  const [valuationMillions, setValuationMillions] = useState<number>(250);
  const [exitMultiplier, setExitMultiplier] = useState<number>(3);
  const [cliffMonths, setCliffMonths] = useState<0 | 12>(12);
  const [appliedToast, setAppliedToast] = useState(false);

  const projection = useMemo(
    () =>
      calculateCompensationProjection({
        baseSalary,
        annualBonusPercent,
        signOnBonus,
        equityPercent,
        valuationMillions,
        exitMultiplier,
        vestingYears: 4,
        cliffMonths,
      }),
    [
      baseSalary,
      annualBonusPercent,
      signOnBonus,
      equityPercent,
      valuationMillions,
      exitMultiplier,
      cliffMonths,
    ],
  );

  const maxYearlyComp = Math.max(
    1,
    ...projection.yearlyBreakdown.map((y) => y.totalYearComp),
  );

  function handleApply() {
    if (!onApplyToDraft) return;
    onApplyToDraft({
      baseSalary: Math.round(baseSalary),
      bonus: `${annualBonusPercent}% Annual Target Bonus ($${Math.round(
        baseSalary * (annualBonusPercent / 100),
      ).toLocaleString()})`,
      equity: `${equityPercent.toFixed(2)}% Equity (4-yr vesting${cliffMonths === 12 ? ', 1-yr cliff' : ', monthly'})`,
      signOnBonus: Math.round(signOnBonus),
    });
    setAppliedToast(true);
    setTimeout(() => {
      onClose();
    }, 650);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="comp-modeler-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 14 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="card-3d w-full max-w-4xl bg-card border-primary/30 shadow-2xl relative max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Top Luminous Gradient Bar */}
        <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-primary to-cyan-500 shrink-0" />

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-border flex items-start justify-between gap-4 bg-muted/20 shrink-0">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                <Sparkles className="w-3 h-3" />
                3D COMPENSATION & EQUITY MODELER
              </span>
              <Badge variant="outline" className="text-[11px]">
                {currency} • 4-Year Horizon
              </Badge>
            </div>
            <h2
              id="comp-modeler-title"
              className="text-lg sm:text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2"
            >
              <PieChart className="w-5 h-5 text-primary shrink-0" />
              <span>{jobTitle || 'Executive Role Package'}</span>
            </h2>
            <p className="text-xs text-muted-foreground">
              Interactive total-rewards & exit scenario simulator for{' '}
              <strong className="text-foreground">{companyOrCandidateLabel}</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground p-1.5 rounded-xl hover:bg-muted transition-colors shrink-0"
            aria-label="Close Compensation Modeler"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1">
          {/* Top KPI Highlight Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-transparent border border-emerald-500/30 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                4-Year Total Value
              </span>
              <div className="text-xl sm:text-2xl font-black text-foreground">
                {formatCompactCurrency(projection.total4YrComp, currency)}
              </div>
              <span className="text-[11px] text-muted-foreground block">
                Cash + {exitMultiplier}x Equity
              </span>
            </div>

            <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-primary" />
                Annualized Avg Comp
              </span>
              <div className="text-xl sm:text-2xl font-black text-foreground">
                {formatCompactCurrency(projection.annualizedTotalComp, currency)}
              </div>
              <span className="text-[11px] text-muted-foreground block">
                Yr 1 Cash: {formatCompactCurrency(projection.year1TotalCash, currency)}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Layers className="w-3 h-3 text-indigo-400" />
                4-Yr Equity Upside
              </span>
              <div className="text-xl sm:text-2xl font-black text-foreground">
                {formatCompactCurrency(projection.projectedEquityValue, currency)}
              </div>
              <span className="text-[11px] text-muted-foreground block">
                Grant Value (1x): {formatCompactCurrency(projection.grantEquityValue, currency)}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <CalendarClock className="w-3 h-3 text-amber-500" />
                {cliffMonths === 12 ? '12-Mo Cliff Unlock' : 'Vesting Cadence'}
              </span>
              <div className="text-xl sm:text-2xl font-black text-foreground">
                {cliffMonths === 12
                  ? formatCompactCurrency(projection.cliffPayoutValue, currency)
                  : 'Monthly'}
              </div>
              <span className="text-[11px] text-muted-foreground block">
                {cliffMonths === 12 ? '25% vests at Month 12' : 'No cliff • 1/48th monthly'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Controls Panel */}
            <div className="lg:col-span-5 space-y-4 p-4 sm:p-5 rounded-2xl border border-border bg-background/60">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                Package & Valuation Levers
              </h3>

              {/* Base Salary Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="slider-base" className="font-semibold text-foreground">
                    Base Salary
                  </label>
                  <span className="font-mono font-bold text-primary">
                    {formatCompactCurrency(baseSalary, currency)}
                  </span>
                </div>
                <input
                  id="slider-base"
                  type="range"
                  min={100000}
                  max={600000}
                  step={5000}
                  value={baseSalary}
                  onChange={(e) => setBaseSalary(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              {/* Annual Bonus % Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="slider-bonus" className="font-semibold text-foreground">
                    Annual Performance Bonus
                  </label>
                  <span className="font-mono font-bold text-indigo-400">
                    {annualBonusPercent}% (
                    {formatCompactCurrency(baseSalary * (annualBonusPercent / 100), currency)})
                  </span>
                </div>
                <input
                  id="slider-bonus"
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={annualBonusPercent}
                  onChange={(e) => setAnnualBonusPercent(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              {/* Sign-On Bonus Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="slider-signon" className="font-semibold text-foreground">
                    Year-1 Sign-On Bonus
                  </label>
                  <span className="font-mono font-bold text-cyan-400">
                    {formatCompactCurrency(signOnBonus, currency)}
                  </span>
                </div>
                <input
                  id="slider-signon"
                  type="range"
                  min={0}
                  max={150000}
                  step={5000}
                  value={signOnBonus}
                  onChange={(e) => setSignOnBonus(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              {/* Equity % Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="slider-equity" className="font-semibold text-foreground">
                    Equity Ownership Grant
                  </label>
                  <span className="font-mono font-bold text-emerald-500">
                    {equityPercent.toFixed(2)}%
                  </span>
                </div>
                <input
                  id="slider-equity"
                  type="range"
                  min={0.05}
                  max={3.0}
                  step={0.05}
                  value={equityPercent}
                  onChange={(e) => setEquityPercent(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Company Valuation Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="slider-valuation" className="font-semibold text-foreground">
                    Company Valuation (Preferred / 409A)
                  </label>
                  <span className="font-mono font-bold text-foreground">
                    ${valuationMillions}M
                  </span>
                </div>
                <input
                  id="slider-valuation"
                  type="range"
                  min={25}
                  max={2000}
                  step={25}
                  value={valuationMillions}
                  onChange={(e) => setValuationMillions(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              {/* Cliff Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                <span className="font-semibold text-foreground">Vesting Cliff Schedule</span>
                <div className="inline-flex p-0.5 rounded-lg bg-muted border border-border">
                  <button
                    type="button"
                    onClick={() => setCliffMonths(12)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                      cliffMonths === 12
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    1-Yr Cliff
                  </button>
                  <button
                    type="button"
                    onClick={() => setCliffMonths(0)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                      cliffMonths === 0
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    No Cliff
                  </button>
                </div>
              </div>
            </div>

            {/* Right 3D Animated Stacked Chart & Scenario Switcher */}
            <div className="lg:col-span-7 space-y-4">
              {/* Exit Scenario Multiplier Selector */}
              <div className="p-4 rounded-2xl border border-border bg-background/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                    Exit / Valuation Growth Scenario
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-500 flex items-center gap-1">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    Implied Valuation: ${(valuationMillions * exitMultiplier).toLocaleString()}M
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {EXIT_MULTIPLIER_PRESETS.map((preset) => (
                    <button
                      key={preset.multiplier}
                      type="button"
                      onClick={() => setExitMultiplier(preset.multiplier)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        exitMultiplier === preset.multiplier
                          ? 'border-emerald-500 bg-emerald-500/15 shadow-sm'
                          : 'border-border bg-card/70 hover:border-primary/40'
                      }`}
                    >
                      <div className="text-xs font-bold text-foreground">{preset.label}</div>
                      <div className="text-[10px] text-muted-foreground">{preset.tag}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 4-Year Stacked Animated Vesting Bar Chart */}
              <div className="p-5 rounded-2xl border border-border bg-background/70 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                    4-Year Annualized Wealth Trajectory
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px]">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <span className="w-2.5 h-2.5 rounded-xs bg-slate-500" />
                      Base
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500" />
                      Bonus & Sign-On
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                      Vested Equity
                    </span>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {projection.yearlyBreakdown.map((yr) => {
                    const basePct = (yr.base / maxYearlyComp) * 100;
                    const bonusTotal = yr.bonus + yr.signOn;
                    const bonusPct = (bonusTotal / maxYearlyComp) * 100;
                    const equityPct = (yr.vestedEquity / maxYearlyComp) * 100;

                    return (
                      <div key={yr.year} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-foreground">Year {yr.year}</span>
                            {yr.signOn > 0 && (
                              <Badge
                                variant="outline"
                                className="text-[10px] bg-cyan-500/10 text-cyan-500 border-cyan-500/30"
                              >
                                +{formatCompactCurrency(yr.signOn, currency)} Sign-On
                              </Badge>
                            )}
                          </div>
                          <div className="font-mono text-xs">
                            <strong className="text-foreground">
                              {formatCompactCurrency(yr.totalYearComp, currency)}
                            </strong>
                            <span className="text-muted-foreground text-[11px] ml-2">
                              (Cum: {formatCompactCurrency(yr.cumulativeComp, currency)})
                            </span>
                          </div>
                        </div>

                        <div className="h-7 w-full rounded-lg bg-muted/60 border border-border/80 p-1 flex items-center gap-0.5 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${basePct}%` }}
                            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                            title={`Base: ${formatCompactCurrency(yr.base, currency)}`}
                            className="h-full rounded-l-md bg-slate-500/90"
                          />
                          {bonusTotal > 0 && (
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${bonusPct}%` }}
                              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                              title={`Bonus + Sign-On: ${formatCompactCurrency(bonusTotal, currency)}`}
                              className="h-full bg-indigo-500/90"
                            />
                          )}
                          {yr.vestedEquity > 0 && (
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${equityPct}%` }}
                              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                              title={`Vested Equity: ${formatCompactCurrency(yr.vestedEquity, currency)}`}
                              className="h-full rounded-r-md bg-gradient-to-r from-emerald-500 to-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)]"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-border bg-muted/20 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <span className="text-muted-foreground">
            Projections are illustrative models for executive total-rewards comparison; non-binding tax/equity estimates.
          </span>

          <div className="flex items-center gap-2">
            {mode === 'draft' && onApplyToDraft && (
              <Button
                variant="primary"
                size="sm"
                type="button"
                onClick={handleApply}
                className="btn-3d h-9 px-4 text-xs flex items-center gap-1.5"
              >
                {appliedToast ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Applied to Draft!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Apply Package to Offer Draft</span>
                  </>
                )}
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={onClose}>
              Close Modeler
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
