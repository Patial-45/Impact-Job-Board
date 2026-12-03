import { describe, it, expect } from 'vitest';
import {
  calculateCompensationProjection,
  EXIT_MULTIPLIER_PRESETS,
  parseBonusPercentage,
  parseEquityPercentage,
} from './compensation-modeler-3d';

describe('CompensationModeler3D Financial Engine', () => {
  it('parses percentage and dollar-based annual bonuses cleanly', () => {
    expect(parseBonusPercentage('25% Annual Performance Bonus', 280000)).toBe(25);
    expect(parseBonusPercentage('$75,000', 300000)).toBe(25);
    expect(parseBonusPercentage(null, 250000)).toBe(20);
  });

  it('parses equity stake percentages with bounded fallbacks', () => {
    expect(parseEquityPercentage('0.85% Equity (4-yr vest)')).toBe(0.85);
    expect(parseEquityPercentage('1.5% ISO grant')).toBe(1.5);
    expect(parseEquityPercentage('25,000 RSUs')).toBe(0.5);
    expect(parseEquityPercentage(undefined)).toBe(0.5);
  });

  it('calculates 4-year cash, sign-on bonus, equity multiplier upside, and cliff unlock accurately', () => {
    const result = calculateCompensationProjection({
      baseSalary: 250000,
      annualBonusPercent: 20, // $50,000/yr -> $300,000 annual cash
      signOnBonus: 40000, // Year 1 only -> $340,000 Yr 1 cash
      equityPercent: 1.0, // 1% of $200M = $2,000,000 grant
      valuationMillions: 200,
      exitMultiplier: 3, // 3x exit = $6,000,000 total equity -> $1,500,000/yr
      vestingYears: 4,
      cliffMonths: 12,
    });

    expect(result.annualCash).toBe(300000);
    expect(result.year1TotalCash).toBe(340000);
    expect(result.total4YrCash).toBe(1240000);
    expect(result.grantEquityValue).toBe(2000000);
    expect(result.projectedEquityValue).toBe(6000000);
    expect(result.cliffPayoutValue).toBe(1500000);
    expect(result.total4YrComp).toBe(7240000);
    expect(result.annualizedTotalComp).toBe(1810000);

    expect(result.yearlyBreakdown).toHaveLength(4);
    expect(result.yearlyBreakdown[0]?.signOn).toBe(40000);
    expect(result.yearlyBreakdown[1]?.signOn).toBe(0);
    expect(result.yearlyBreakdown[3]?.cumulativeComp).toBe(7240000);
  });

  it('returns 0 cliff payout when continuous monthly vesting (0-month cliff) is selected', () => {
    const noCliff = calculateCompensationProjection({
      baseSalary: 200000,
      annualBonusPercent: 15,
      signOnBonus: 0,
      equityPercent: 0.5,
      valuationMillions: 100,
      exitMultiplier: 1,
      vestingYears: 4,
      cliffMonths: 0,
    });

    expect(noCliff.cliffPayoutValue).toBe(0);
    expect(EXIT_MULTIPLIER_PRESETS.map((p) => p.multiplier)).toEqual([1, 3, 5, 10]);
  });
});
