'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Badge } from '@executive-match/ui';
import type { InterviewItem } from '@/lib/api';
import {
  Sparkles,
  BrainCircuit,
  CheckCircle2,
  Copy,
  Check,
  Target,
  ShieldAlert,
  ListChecks,
  X,
  Loader2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Zap,
  RefreshCw,
} from 'lucide-react';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export type CopilotFocusArea =
  | 'ALL'
  | 'ARCHITECTURE'
  | 'LEADERSHIP'
  | 'COMPETENCY_GAPS'
  | 'CULTURE_ALIGNMENT';

export type CopilotDifficulty = 'STANDARD' | 'EXECUTIVE' | 'PRINCIPAL';

export interface InterviewCopilotQuestion {
  id: string;
  category:
    | 'Architectural Depth'
    | 'Executive Leadership'
    | 'Radar Gap Probing'
    | 'Crisis & Decision Making'
    | 'Culture & Alignment';
  question: string;
  context: string;
  probingFollowUps: string[];
  evaluationRubric: {
    poor: string;
    good: string;
    exceptional: string;
  };
}

export interface InterviewCopilotKitResponse {
  interviewId?: string;
  roleTitle: string;
  candidateName: string;
  interviewType: string;
  focusArea: string;
  identifiedGaps: string[];
  keyStrengths: string[];
  questions: InterviewCopilotQuestion[];
  scoringGuidance: string;
  generatedAt: string;
}

export const COPILOT_FOCUS_OPTIONS: Array<{ value: CopilotFocusArea; label: string }> = [
  { value: 'ALL', label: 'All Dimensions' },
  { value: 'ARCHITECTURE', label: 'Architecture & Systems' },
  { value: 'LEADERSHIP', label: 'Executive Leadership' },
  { value: 'COMPETENCY_GAPS', label: 'Radar Gaps' },
  { value: 'CULTURE_ALIGNMENT', label: 'Culture & Bar' },
];

export const COPILOT_DIFFICULTY_OPTIONS: Array<{ value: CopilotDifficulty; label: string }> = [
  { value: 'STANDARD', label: 'Senior' },
  { value: 'EXECUTIVE', label: 'VP / Executive' },
  { value: 'PRINCIPAL', label: 'Chief / Principal' },
];

/**
 * Formats an AI Copilot question and its rubric benchmarks into structured scorecard notes.
 */
export function formatCopilotNotesForScorecard(
  q: InterviewCopilotQuestion,
  identifiedGaps: string[] = [],
): { notes: string; weaknessesSuggestion?: string } {
  const notesLines = [
    `[Copilot Prompt — ${q.category}]`,
    `Q: ${q.question}`,
    '',
    'Target Benchmarks:',
    `- Exceptional: ${q.evaluationRubric.exceptional}`,
    `- Red Flags: ${q.evaluationRubric.poor}`,
    '',
    'Interviewer Observations:',
  ];

  const weaknessesSuggestion =
    q.category === 'Radar Gap Probing' && identifiedGaps.length > 0
      ? `Validate depth across flagged gap area(s): ${identifiedGaps.join(', ')}.`
      : undefined;

  return {
    notes: notesLines.join('\n'),
    weaknessesSuggestion,
  };
}

export function InterviewCopilotModal({
  workspaceSlug,
  interview,
  onClose,
  onApplyToScorecard,
}: {
  workspaceSlug: string;
  interview: InterviewItem;
  onClose: () => void;
  onApplyToScorecard: (payload: { notes: string; weaknesses?: string }) => void;
}) {
  const [focusArea, setFocusArea] = useState<CopilotFocusArea>('ALL');
  const [difficulty, setDifficulty] = useState<CopilotDifficulty>('EXECUTIVE');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [kit, setKit] = useState<InterviewCopilotKitResponse | null>(null);
  const [expandedRubrics, setExpandedRubrics] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadCopilotKit = useCallback(
    async (selectedFocus: CopilotFocusArea, selectedDifficulty: CopilotDifficulty) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(
          `${apiUrl}/workspaces/${encodeURIComponent(workspaceSlug)}/interviews/${encodeURIComponent(interview.id)}/copilot`,
          {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              interviewType: interview.type,
              focusArea: selectedFocus,
              difficulty: selectedDifficulty,
            }),
          },
        );

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          setErrorMsg(
            typeof err.message === 'string'
              ? err.message
              : 'Unable to generate AI Interview Copilot kit.',
          );
          setKit(null);
          return;
        }

        const data = (await res.json()) as { copilotKit: InterviewCopilotKitResponse };
        setKit(data.copilotKit);
        // Auto-expand the first question's rubric for immediate usability
        const firstQ = data.copilotKit?.questions?.[0];
        if (firstQ) {
          setExpandedRubrics((prev) => ({ ...prev, [firstQ.id]: true }));
        }
      } catch {
        setErrorMsg('Network error communicating with AI Copilot service.');
      } finally {
        setLoading(false);
      }
    },
    [workspaceSlug, interview.id, interview.type],
  );

  useEffect(() => {
    void loadCopilotKit(focusArea, difficulty);
  }, [loadCopilotKit, focusArea, difficulty]);

  async function handleCopyQuestion(q: InterviewCopilotQuestion) {
    const formatted = [
      `${q.category}: ${q.question}`,
      '',
      'Follow-ups:',
      ...q.probingFollowUps.map((f) => `- ${f}`),
    ].join('\n');

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(formatted);
      }
      setCopiedId(q.id);
      setTimeout(() => {
        setCopiedId((current) => (current === q.id ? null : current));
      }, 2000);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  }

  function toggleRubric(questionId: string) {
    setExpandedRubrics((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  }

  const candidateDisplayName =
    kit?.candidateName ||
    interview.application.candidateProfile.user?.profile?.displayName ||
    'Executive Candidate';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="copilot-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="card-3d w-full max-w-4xl bg-card border-primary/30 shadow-2xl relative max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Top Luminous Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-primary to-indigo-500 shrink-0" />

        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-border flex items-start justify-between gap-4 bg-muted/20 shrink-0">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                <Sparkles className="w-3 h-3 animate-pulse" />
                AI EXECUTIVE COPILOT
              </span>
              <Badge variant="neutral" className="text-[11px]">
                {interview.type} ROUND
              </Badge>
              <Badge variant="outline" className="text-[11px]">
                {interview.application.job.title}
              </Badge>
            </div>
            <h2
              id="copilot-modal-title"
              className="text-lg sm:text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2"
            >
              <BrainCircuit className="w-5 h-5 text-primary shrink-0" />
              <span>Interview Guide: {candidateDisplayName}</span>
            </h2>
            <p className="text-xs text-muted-foreground">
              Tailored executive prompts and anti-bias evaluation rubrics calibrated against{' '}
              <strong className="text-foreground">{interview.title}</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground p-1.5 rounded-xl hover:bg-muted transition-colors shrink-0"
            aria-label="Close AI Copilot"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Calibration Bar (Focus Area & Difficulty) */}
        <div className="px-5 sm:px-6 py-3.5 border-b border-border bg-background/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {COPILOT_FOCUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFocusArea(opt.value)}
                disabled={loading}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  focusArea === opt.value
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted/60 text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Bar:
            </span>
            <div className="inline-flex p-0.5 rounded-lg bg-muted/70 border border-border">
              {COPILOT_DIFFICULTY_OPTIONS.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setDifficulty(d.value)}
                  disabled={loading}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                    difficulty === d.value
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void loadCopilotKit(focusArea, difficulty)}
              disabled={loading}
              title="Regenerate Prompts"
              className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-foreground">
                  Calibrating Executive Question Matrix...
                </p>
                <p className="text-xs text-muted-foreground">
                  Cross-referencing candidate competencies with requisition gap diagnostics.
                </p>
              </div>
            </div>
          ) : errorMsg ? (
            <div className="p-6 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500 text-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span className="font-semibold">{errorMsg}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadCopilotKit(focusArea, difficulty)}
              >
                Retry
              </Button>
            </div>
          ) : kit ? (
            <>
              {/* Strengths vs Gap Diagnostics Strip */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/25 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500 uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verified Candidate Strengths</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {kit.keyStrengths.map((strength) => (
                      <Badge
                        key={strength}
                        variant="success"
                        className="text-[11px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                      >
                        {strength}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/25 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500 uppercase tracking-wider">
                    <Target className="w-4 h-4" />
                    <span>Radar Gap Areas to Probe</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {kit.identifiedGaps.map((gap) => (
                      <Badge
                        key={gap}
                        variant="outline"
                        className="text-[11px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                      >
                        {gap}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Scoring Guidance Callout */}
              <div className="p-3.5 rounded-xl bg-primary/5 border border-primary/20 flex items-start gap-2.5 text-xs text-foreground/90">
                <Zap className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <p className="leading-relaxed">{kit.scoringGuidance}</p>
              </div>

              {/* Question Cards */}
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {kit.questions.map((q, idx) => {
                    const isExpanded = !!expandedRubrics[q.id];
                    const isCopied = copiedId === q.id;

                    return (
                      <motion.div
                        key={q.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2, delay: idx * 0.04 }}
                        className="rounded-2xl border border-border bg-background/70 p-5 space-y-4 hover:border-primary/40 transition-colors"
                      >
                        {/* Question Card Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-primary/15 text-primary text-xs font-black flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <Badge variant="accent" className="text-[11px] font-bold">
                              {q.category}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              type="button"
                              onClick={() => void handleCopyQuestion(q)}
                              className="h-8 px-2.5 text-[11px] flex items-center gap-1.5"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                  <span className="text-emerald-500">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Prompt</span>
                                </>
                              )}
                            </Button>

                            <Button
                              variant="primary"
                              size="sm"
                              type="button"
                              onClick={() => {
                                const payload = formatCopilotNotesForScorecard(
                                  q,
                                  kit.identifiedGaps,
                                );
                                onApplyToScorecard({
                                  notes: payload.notes,
                                  weaknesses: payload.weaknessesSuggestion,
                                });
                              }}
                              className="btn-3d h-8 px-3 text-[11px] flex items-center gap-1.5"
                            >
                              <span>Use in Scorecard</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>

                        {/* Question Text */}
                        <blockquote className="text-sm font-semibold text-foreground leading-relaxed border-l-2 border-primary pl-3.5">
                          {q.question}
                        </blockquote>

                        {/* Context & Probing Follow-ups */}
                        <div className="space-y-2.5 text-xs">
                          <p className="text-muted-foreground leading-relaxed">
                            <strong className="text-foreground">Why ask this:</strong> {q.context}
                          </p>

                          <div className="p-3 rounded-xl bg-muted/40 border border-border/70 space-y-1.5">
                            <div className="font-bold text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                              <ListChecks className="w-3.5 h-3.5 text-primary" />
                              <span>Follow-Up Probes</span>
                            </div>
                            <ul className="space-y-1 text-foreground/85 pl-4 list-disc">
                              {q.probingFollowUps.map((followUp) => (
                                <li key={followUp}>{followUp}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Expandable 3-Tier Scoring Rubric */}
                        <div className="border-t border-border/70 pt-3">
                          <button
                            type="button"
                            onClick={() => toggleRubric(q.id)}
                            className="w-full flex items-center justify-between text-xs font-bold text-primary hover:underline"
                          >
                            <span>3-Tier Evaluation Rubric (Poor / Good / Exceptional)</span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>

                          {isExpanded && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-3 text-xs">
                              <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/20 space-y-1">
                                <span className="font-bold text-red-500 text-[11px] uppercase tracking-wider">
                                  1–2 • Red Flags
                                </span>
                                <p className="text-muted-foreground leading-relaxed">
                                  {q.evaluationRubric.poor}
                                </p>
                              </div>

                              <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-1">
                                <span className="font-bold text-amber-500 text-[11px] uppercase tracking-wider">
                                  3 • Solid Baseline
                                </span>
                                <p className="text-muted-foreground leading-relaxed">
                                  {q.evaluationRubric.good}
                                </p>
                              </div>

                              <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/25 space-y-1">
                                <span className="font-bold text-emerald-500 text-[11px] uppercase tracking-wider">
                                  4–5 • Top 1% Executive
                                </span>
                                <p className="text-foreground/90 leading-relaxed">
                                  {q.evaluationRubric.exceptional}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-border bg-muted/20 flex items-center justify-between gap-4 text-xs shrink-0">
          <span className="text-muted-foreground">
            Human evaluators retain all final hiring and scorecard authority.
          </span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close Copilot
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
