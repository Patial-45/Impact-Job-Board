import { describe, it, expect } from 'vitest';
import {
  COPILOT_DIFFICULTY_OPTIONS,
  COPILOT_FOCUS_OPTIONS,
  formatCopilotNotesForScorecard,
  type InterviewCopilotQuestion,
} from './interview-copilot-modal';

describe('InterviewCopilotModal Helpers & Calibration Options', () => {
  const sampleArchQuestion: InterviewCopilotQuestion = {
    id: 'q-arch-1',
    category: 'Architectural Depth',
    question: 'Describe a cascading failure incident in production and how you resolved it.',
    context: 'Assesses system resilience under pressure.',
    probingFollowUps: ['How did you protect consensus boundaries?'],
    evaluationRubric: {
      poor: 'Vague root cause analysis.',
      good: 'Identifies concrete database bottleneck.',
      exceptional: 'Details CAP trade-offs and automated circuit breakers.',
    },
  };

  const sampleGapQuestion: InterviewCopilotQuestion = {
    id: 'q-gap-1',
    category: 'Radar Gap Probing',
    question: 'How do you audit technical decisions in unfamiliar domains?',
    context: 'Validates self-awareness around flagged gaps.',
    probingFollowUps: ['Give an example of ramping on an unfamiliar infrastructure stack.'],
    evaluationRubric: {
      poor: 'Dismisses importance of missing domain knowledge.',
      good: 'Explains structured questioning of assumptions.',
      exceptional: 'Applies first-principles evaluation while empowering staff specialists.',
    },
  };

  it('exposes complete focus area and difficulty calibration options', () => {
    expect(COPILOT_FOCUS_OPTIONS.map((o) => o.value)).toEqual([
      'ALL',
      'ARCHITECTURE',
      'LEADERSHIP',
      'COMPETENCY_GAPS',
      'CULTURE_ALIGNMENT',
    ]);
    expect(COPILOT_DIFFICULTY_OPTIONS.map((d) => d.value)).toEqual([
      'STANDARD',
      'EXECUTIVE',
      'PRINCIPAL',
    ]);
  });

  it('formats standard question notes with exceptional and red-flag benchmarks', () => {
    const formatted = formatCopilotNotesForScorecard(sampleArchQuestion, ['FinOps']);

    expect(formatted.notes).toContain('[Copilot Prompt — Architectural Depth]');
    expect(formatted.notes).toContain(sampleArchQuestion.question);
    expect(formatted.notes).toContain(sampleArchQuestion.evaluationRubric.exceptional);
    expect(formatted.notes).toContain(sampleArchQuestion.evaluationRubric.poor);
    expect(formatted.weaknessesSuggestion).toBeUndefined();
  });

  it('populates weakness validation suggestion when transferring a Radar Gap Probing question', () => {
    const formatted = formatCopilotNotesForScorecard(sampleGapQuestion, [
      'Kubernetes',
      'FinOps Governance',
    ]);

    expect(formatted.notes).toContain('[Copilot Prompt — Radar Gap Probing]');
    expect(formatted.weaknessesSuggestion).toBe(
      'Validate depth across flagged gap area(s): Kubernetes, FinOps Governance.',
    );
  });
});
