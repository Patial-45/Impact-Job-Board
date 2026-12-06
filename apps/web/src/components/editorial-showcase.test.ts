import { describe, expect, it } from 'vitest';
import {
  INITIAL_PIPELINE_CANDIDATES,
  PIPELINE_STAGES,
  advanceCandidateStage,
  computeCompensationBreakdown,
} from './editorial-showcase';

describe('editorial-showcase helpers', () => {
  it('advances a candidate stage and wraps cleanly around PIPELINE_STAGES', () => {
    const firstId = INITIAL_PIPELINE_CANDIDATES[0]!.id;
    const initialStage = INITIAL_PIPELINE_CANDIDATES[0]!.stageIndex;

    const once = advanceCandidateStage(INITIAL_PIPELINE_CANDIDATES, firstId);
    expect(once[0]!.stageIndex).toBe((initialStage + 1) % PIPELINE_STAGES.length);

    // Non-targeted candidates remain unchanged
    expect(once[1]!.stageIndex).toBe(INITIAL_PIPELINE_CANDIDATES[1]!.stageIndex);

    // Wrap around from last stage back to 0
    const lastStageCand = [{ ...INITIAL_PIPELINE_CANDIDATES[0]!, stageIndex: PIPELINE_STAGES.length - 1 }];
    const wrapped = advanceCandidateStage(lastStageCand, firstId);
    expect(wrapped[0]!.stageIndex).toBe(0);
  });

  it('computes total annualized compensation accurately across exit multiples', () => {
    const oneX = computeCompensationBreakdown(310000, 185000, 62000, 1);
    expect(oneX.projectedEquity).toBe(185000);
    expect(oneX.totalAnnualComp).toBe(557000);

    const fiveX = computeCompensationBreakdown(310000, 185000, 62000, 5);
    expect(fiveX.projectedEquity).toBe(925000);
    expect(fiveX.totalAnnualComp).toBe(1297000);
  });
});
