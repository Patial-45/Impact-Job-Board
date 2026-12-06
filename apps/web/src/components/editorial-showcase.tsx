'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  Compass,
  Layers,
  Radar,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { TalentRadar3D } from '@/components/talent-radar-3d';

export type WorkbenchTabId = 'ats' | 'copilot' | 'equity' | 'radar';
export type AudienceMode = 'employers' | 'candidates';

export interface PipelineCandidate {
  id: string;
  name: string;
  role: string;
  score: number;
  stageIndex: number;
  signal: string;
}

export const PIPELINE_STAGES = ['Shortlisted', 'Executive Panel', 'Offer Extended'] as const;

export const INITIAL_PIPELINE_CANDIDATES: PipelineCandidate[] = [
  {
    id: 'cand-1',
    name: 'Elena Vance',
    role: 'VP of Engineering',
    score: 96,
    stageIndex: 1,
    signal: 'Led 140-engineer org through Series D scale',
  },
  {
    id: 'cand-2',
    name: 'Marcus Sterling',
    role: 'Chief Product Officer',
    score: 94,
    stageIndex: 0,
    signal: 'Scaled B2B platform ARR from $18M to $110M',
  },
  {
    id: 'cand-3',
    name: 'Dr. Aris Thorne',
    role: 'Principal AI Architect',
    score: 92,
    stageIndex: 2,
    signal: 'Built low-latency RAG & deterministic eval pipelines',
  },
];

export const EQUITY_MULTIPLIERS = [
  { label: '1x', multiplier: 1, valuation: '$250M', note: 'Current Series B baseline' },
  { label: '3x', multiplier: 3, valuation: '$750M', note: 'Conservative growth trajectory' },
  { label: '5x', multiplier: 5, valuation: '$1.25B', note: 'Target institutional exit' },
  { label: '10x', multiplier: 10, valuation: '$2.50B', note: 'Category-defining IPO outcome' },
] as const;

export const COPILOT_TRACKS = [
  {
    id: 'scale',
    label: 'Architecture & Scale',
    question:
      'Walk us through a system bottleneck that threatened revenue SLAs—what did you instrument first, and what trade-offs did you accept?',
    rubric: [
      'Quantifies p99 latency & blast-radius containment',
      'Separates team ownership gaps from pure infra limits',
      'Demonstrates cost-to-serve awareness under load',
    ],
  },
  {
    id: 'pnl',
    label: 'P&L & Capital Discipline',
    question:
      'Tell us about an initiative you killed despite executive sponsorship. What unit-economics signal drove that call?',
    rubric: [
      'Cites CAC payback, gross margin, or NRR thresholds',
      'Frames reallocation without eroding team trust',
      'Connects roadmap bets to board-level milestones',
    ],
  },
  {
    id: 'board',
    label: 'Board & Org Alignment',
    question:
      'How do you structure the first 90 days when inheriting a high-churn leadership bench after an acquisition?',
    rubric: [
      'Balances listening tours with decisive role clarity',
      'Establishes transparent weekly operating cadences',
      'Identifies retention anchors before restructuring',
    ],
  },
] as const;

export function advanceCandidateStage(
  candidates: PipelineCandidate[],
  candidateId: string,
): PipelineCandidate[] {
  return candidates.map((cand) => {
    if (cand.id !== candidateId) return cand;
    const nextIndex = (cand.stageIndex + 1) % PIPELINE_STAGES.length;
    return { ...cand, stageIndex: nextIndex };
  });
}

export function computeCompensationBreakdown(
  baseSalary: number,
  annualEquityGrant: number,
  targetBonus: number,
  multiplier: number,
) {
  const projectedEquity = Math.round(annualEquityGrant * multiplier);
  const totalAnnualComp = baseSalary + targetBonus + projectedEquity;
  return {
    baseSalary,
    targetBonus,
    projectedEquity,
    totalAnnualComp,
  };
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const WORKBENCH_TABS: { id: WorkbenchTabId; label: string; icon: React.ElementType }[] = [
  { id: 'ats', label: 'ATS & Live SSE', icon: Layers },
  { id: 'copilot', label: 'AI Interview Copilot', icon: BrainCircuit },
  { id: 'equity', label: '3D Equity Modeler', icon: TrendingUp },
  { id: 'radar', label: 'Competency Radar', icon: Radar },
];

export function EditorialShowcase() {
  const [activeTab, setActiveTab] = useState<WorkbenchTabId>('ats');
  const [candidates, setCandidates] = useState<PipelineCandidate[]>(INITIAL_PIPELINE_CANDIDATES);
  const [copilotTrackId, setCopilotTrackId] = useState<(typeof COPILOT_TRACKS)[number]['id']>('scale');
  const [equityIndex, setEquityIndex] = useState<number>(2); // 5x default
  const [audience, setAudience] = useState<AudienceMode>('employers');

  const selectedMultiplier = EQUITY_MULTIPLIERS[equityIndex] ?? EQUITY_MULTIPLIERS[2];
  const comp = computeCompensationBreakdown(310000, 185000, 62000, selectedMultiplier.multiplier);
  const activeCopilot = COPILOT_TRACKS.find((t) => t.id === copilotTrackId) ?? COPILOT_TRACKS[0];

  const handleAdvanceStage = (id: string) => {
    setCandidates((prev) => advanceCandidateStage(prev, id));
  };

  return (
    <div className="space-y-24 sm:space-y-32">
      {/* =====================================================================
          INTERACTIVE PRODUCT WORKBENCH (#matching & #features)
         ===================================================================== */}
      <section id="matching" className="container scroll-mt-24">
        <div id="features" className="scroll-mt-24" />
        <div className="max-w-3xl mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#1f5b46] mb-3">
            <span className="w-5 h-px bg-[#1f5b46]" />
            02 · Interactive Platform Workbench
          </div>
          <h2 className="font-serif-display text-4xl sm:text-5xl text-[#141e1a] leading-[1.08] tracking-[-0.025em] text-balance">
            Built for how executive search <em className="italic text-[#1f5b46]">actually</em> operates.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#4c5b54] leading-relaxed max-w-2xl">
            Inspect the four core engines inside every Executive Match workspace—no slideware, no black-box
            scores. Click through live pipeline stages, structured interview rubrics, and equity scenarios.
          </p>
        </div>

        {/* Workbench Frame */}
        <div className="rounded-3xl bg-[#fefdfb] border border-[#e2dfd7] shadow-[0_20px_50px_-16px_rgba(20,30,26,0.08)] overflow-hidden">
          {/* Tab Bar */}
          <div className="px-4 sm:px-6 py-3.5 bg-[#f4f2ec] border-b border-[#e6e3da] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Platform capabilities">
              {WORKBENCH_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors duration-150 active:scale-[0.975] cursor-pointer ${
                      isActive ? 'text-[#fefdfb]' : 'text-[#4c5b54] hover:text-[#141e1a]'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="workbench-active-tab"
                        transition={{ duration: 0.28, ease: EASE_OUT }}
                        className="absolute inset-0 rounded-xl bg-[#141e1a]"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-[#4c5b54]">
              <Activity className="w-3.5 h-3.5 text-[#1f5b46]" />
              <span>Workspace Sandbox · Interactive Preview</span>
            </div>
          </div>

          {/* Tab Panel Content */}
          <div className="p-5 sm:p-8 min-h-[420px]">
            <AnimatePresence mode="wait">
              {activeTab === 'ats' && (
                <motion.div
                  key="ats"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.26, ease: EASE_OUT }}
                  className="grid lg:grid-cols-12 gap-8 items-start"
                >
                  <div className="lg:col-span-4 space-y-4">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[#1f5b46] bg-[#eef5f1] border border-[#d6e7dd] px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1f5b46]" />
                      Real-Time SSE Stream
                    </div>
                    <h3 className="font-serif-display text-3xl text-[#141e1a] leading-tight">
                      Zero-latency Kanban with immutable audit trails.
                    </h3>
                    <p className="text-sm text-[#4c5b54] leading-relaxed">
                      Every stage transition broadcasts over Server-Sent Events to your hiring committee
                      and logs tenant-isolated reviewer rationale.
                    </p>
                    <div className="pt-2 border-t border-[#ebe8e1] grid grid-cols-2 gap-4">
                      <div>
                        <div className="font-mono text-2xl font-bold text-[#141e1a] tabular-nums">14ms</div>
                        <div className="text-xs text-[#6a7771]">Median SSE broadcast</div>
                      </div>
                      <div>
                        <div className="font-mono text-2xl font-bold text-[#1f5b46] tabular-nums">100%</div>
                        <div className="text-xs text-[#6a7771]">Workspace isolation</div>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-8 space-y-3">
                    {candidates.map((cand) => {
                      const stageName = PIPELINE_STAGES[cand.stageIndex] ?? PIPELINE_STAGES[0];
                      return (
                        <div
                          key={cand.id}
                          className="p-4 rounded-2xl bg-[#f8f7f3] border border-[#e6e3da] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:border-[#c8d4cd]"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-serif-display text-xl text-[#141e1a]">
                                {cand.name}
                              </span>
                              <span className="text-xs text-[#4c5b54] font-medium">· {cand.role}</span>
                              <span className="font-mono text-[11px] font-semibold text-[#1f5b46] bg-[#eef5f1] border border-[#d6e7dd] px-2 py-0.5 rounded-full tabular-nums">
                                {cand.score}% Match
                              </span>
                            </div>
                            <p className="text-xs text-[#55635c]">{cand.signal}</p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs font-mono font-semibold text-[#141e1a] bg-[#fefdfb] border border-[#d8d4ca] px-3 py-1.5 rounded-lg">
                              {stageName}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdvanceStage(cand.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#141e1a] text-[#fefdfb] hover:bg-[#1f5b46] transition-colors active:scale-[0.975] cursor-pointer"
                            >
                              <span>Advance</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {activeTab === 'copilot' && (
                <motion.div
                  key="copilot"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.26, ease: EASE_OUT }}
                  className="grid lg:grid-cols-12 gap-8 items-start"
                >
                  <div className="lg:col-span-5 space-y-4">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[#1f5b46] bg-[#eef5f1] border border-[#d6e7dd] px-2.5 py-1 rounded-full">
                      <Sparkles className="w-3 h-3" />
                      Structured Interview Copilot
                    </div>
                    <h3 className="font-serif-display text-3xl text-[#141e1a] leading-tight">
                      Signal-calibrated questions, zero generic trivia.
                    </h3>
                    <p className="text-sm text-[#4c5b54] leading-relaxed">
                      Choose a leadership dimension to see how Executive Match equips panels with
                      evidence-backed prompts and verifiable scoring rubrics.
                    </p>
                    <div className="space-y-2 pt-2">
                      {COPILOT_TRACKS.map((track) => {
                        const selected = track.id === copilotTrackId;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => setCopilotTrackId(track.id)}
                            className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold transition-all duration-150 active:scale-[0.985] flex items-center justify-between cursor-pointer ${
                              selected
                                ? 'bg-[#141e1a] text-[#fefdfb] border-[#141e1a]'
                                : 'bg-[#f8f7f3] text-[#35443d] border-[#e6e3da] hover:border-[#1f5b46]/40'
                            }`}
                          >
                            <span>{track.label}</span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-75" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-7 p-6 rounded-2xl bg-[#f8f7f3] border border-[#e6e3da] space-y-5">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6a7771] mb-2">
                        Generated Panel Prompt · {activeCopilot.label}
                      </div>
                      <blockquote className="font-serif-display text-2xl sm:text-[26px] text-[#141e1a] leading-[1.28]">
                        &ldquo;{activeCopilot.question}&rdquo;
                      </blockquote>
                    </div>

                    <div className="pt-4 border-t border-[#e6e3da] space-y-2.5">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1f5b46]">
                        Calibration Rubric Signals
                      </div>
                      {activeCopilot.rubric.map((signal) => (
                        <div
                          key={signal}
                          className="flex items-start gap-2.5 text-sm text-[#35443d] bg-[#fefdfb] p-3 rounded-xl border border-[#ebe8e1]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#1f5b46] shrink-0 mt-0.5" />
                          <span>{signal}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'equity' && (
                <motion.div
                  key="equity"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.26, ease: EASE_OUT }}
                  className="grid lg:grid-cols-12 gap-8 items-center"
                >
                  <div className="lg:col-span-5 space-y-5">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[#1f5b46] bg-[#eef5f1] border border-[#d6e7dd] px-2.5 py-1 rounded-full">
                      <TrendingUp className="w-3 h-3" />
                      Executive Offer Modeler
                    </div>
                    <h3 className="font-serif-display text-3xl text-[#141e1a] leading-tight">
                      Model total compensation &amp; equity upside transparently.
                    </h3>
                    <p className="text-sm text-[#4c5b54] leading-relaxed">
                      Candidates compare base, performance bonus, and vesting equity across realistic
                      exit scenarios before signing.
                    </p>

                    <div className="space-y-2">
                      <div className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#6a7771]">
                        Select Exit Valuation Scenario
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {EQUITY_MULTIPLIERS.map((item, idx) => {
                          const active = idx === equityIndex;
                          return (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => setEquityIndex(idx)}
                              className={`py-2.5 rounded-xl font-mono text-xs font-bold border transition-all duration-150 active:scale-[0.975] cursor-pointer ${
                                active
                                  ? 'bg-[#141e1a] text-[#fefdfb] border-[#141e1a]'
                                  : 'bg-[#f8f7f3] text-[#35443d] border-[#e6e3da] hover:border-[#1f5b46]'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                      <div className="text-xs text-[#4c5b54] pt-1">
                        {selectedMultiplier.valuation} valuation · {selectedMultiplier.note}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 p-6 rounded-2xl bg-[#f8f7f3] border border-[#e6e3da] space-y-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#e6e3da]">
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#6a7771]">
                          Projected Annualized Package
                        </div>
                        <div className="font-serif-display text-4xl sm:text-5xl text-[#141e1a] tabular-nums mt-1">
                          ${comp.totalAnnualComp.toLocaleString()}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#1f5b46] bg-[#eef5f1] border border-[#d6e7dd] px-3 py-1 rounded-full">
                        {selectedMultiplier.label} Exit Scenario
                      </span>
                    </div>

                    <div className="space-y-3">
                      {[
                        { label: 'Base Cash Salary', value: comp.baseSalary, max: 2250000, tone: 'bg-[#141e1a]' },
                        { label: 'Target Performance Bonus', value: comp.targetBonus, max: 2250000, tone: 'bg-[#5c7268]' },
                        { label: `Annualized Equity (${selectedMultiplier.label})`, value: comp.projectedEquity, max: 2250000, tone: 'bg-[#1f5b46]' },
                      ].map((row) => {
                        const pct = Math.min(100, Math.max(4, Math.round((row.value / row.max) * 100)));
                        return (
                          <div key={row.label} className="space-y-1.5">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium text-[#35443d]">{row.label}</span>
                              <span className="font-mono font-bold text-[#141e1a] tabular-nums">
                                ${row.value.toLocaleString()}
                              </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-[#e6e3da] overflow-hidden">
                              <motion.div
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.35, ease: EASE_OUT }}
                                className={`h-full rounded-full ${row.tone}`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'radar' && (
                <motion.div
                  key="radar"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.26, ease: EASE_OUT }}
                  className="grid lg:grid-cols-12 gap-8 items-center"
                >
                  <div className="lg:col-span-5 space-y-4">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[#1f5b46] bg-[#eef5f1] border border-[#d6e7dd] px-2.5 py-1 rounded-full">
                      <Compass className="w-3 h-3" />
                      5-Axis Competency Radar
                    </div>
                    <h3 className="font-serif-display text-3xl text-[#141e1a] leading-tight">
                      Deterministic + semantic alignment in one view.
                    </h3>
                    <p className="text-sm text-[#4c5b54] leading-relaxed">
                      Move beyond keyword matching. Compare domain mastery, leadership scale, and
                      systems depth side by side with interactive 3D inspection.
                    </p>
                    <div className="p-3.5 rounded-xl bg-[#f8f7f3] border border-[#e6e3da] flex items-center gap-2.5 text-xs text-[#35443d]">
                      <ShieldCheck className="w-4 h-4 text-[#1f5b46] shrink-0" />
                      <span>Explainable score breakdown attached to every candidate dossier.</span>
                    </div>
                  </div>
                  <div className="lg:col-span-7 flex justify-center">
                    <TalentRadar3D candidateName="Elena Vance" roleTitle="VP of Engineering" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* =====================================================================
          INTERACTIVE AUDIENCE SWITCHER (#candidates & #employers)
         ===================================================================== */}
      <section id="employers" className="container scroll-mt-24">
        <div id="candidates" className="scroll-mt-24" />
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#1f5b46] mb-3">
              <span className="w-5 h-px bg-[#1f5b46]" />
              03 · Two-Sided Precision
            </div>
            <h2 className="font-serif-display text-4xl sm:text-5xl text-[#141e1a] leading-[1.08] tracking-[-0.025em]">
              One workspace, tailored to <em className="italic text-[#1f5b46]">both</em> sides of the table.
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#efede6] border border-[#e2dfd7] self-start">
            {(
              [
                { id: 'employers', label: 'For Hiring Teams' },
                { id: 'candidates', label: 'For Executives' },
              ] as const
            ).map((opt) => {
              const active = audience === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAudience(opt.id)}
                  className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors duration-150 active:scale-[0.975] cursor-pointer ${
                    active ? 'text-[#fefdfb]' : 'text-[#4c5b54] hover:text-[#141e1a]'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="audience-toggle-pill"
                      transition={{ duration: 0.26, ease: EASE_OUT }}
                      className="absolute inset-0 rounded-lg bg-[#141e1a]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {audience === 'employers' ? (
            <motion.div
              key="employers-grid"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="grid md:grid-cols-12 gap-5"
            >
              <div className="md:col-span-7 p-7 sm:p-8 rounded-3xl bg-[#fefdfb] border border-[#e2dfd7] flex flex-col justify-between gap-6">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#1f5b46]">
                    Workspace Architecture
                  </span>
                  <h3 className="font-serif-display text-3xl text-[#141e1a] mt-2">
                    Cryptographically isolated multi-tenant pipelines.
                  </h3>
                  <p className="text-sm text-[#4c5b54] mt-3 leading-relaxed max-w-xl">
                    Every hiring organization operates inside an isolated workspace with role-based
                    committee permissions, custom scoring weights, and zero cross-tenant data leakage.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['RBAC Permissions', 'Custom Competency Weights', 'Audit Logs'].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-medium px-3 py-1 rounded-full bg-[#f4f2ec] text-[#35443d] border border-[#e6e3da]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="md:col-span-5 p-7 sm:p-8 rounded-3xl bg-[#141e1a] text-[#f8f7f3] flex flex-col justify-between gap-6">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9ec7b5]">
                    Calibration Speed
                  </span>
                  <div className="font-serif-display text-5xl mt-3 tabular-nums">72 hrs</div>
                  <p className="text-sm text-[#c4d1cb] mt-2 leading-relaxed">
                    Average time from requisition kickoff to an evidence-ranked executive shortlist.
                  </p>
                </div>
                <div className="text-xs font-mono text-[#9ec7b5]">
                  Deterministic rules + semantic embedding rerank
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="candidates-grid"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="grid md:grid-cols-12 gap-5"
            >
              <div className="md:col-span-7 p-7 sm:p-8 rounded-3xl bg-[#fefdfb] border border-[#e2dfd7] flex flex-col justify-between gap-6">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#1f5b46]">
                    Confidential Career Dossier
                  </span>
                  <h3 className="font-serif-display text-3xl text-[#141e1a] mt-2">
                    Your career evidence, never sold to resume brokers.
                  </h3>
                  <p className="text-sm text-[#4c5b54] mt-3 leading-relaxed max-w-xl">
                    Parse your executive track record once, review exact match rationales before
                    applying, and track every stage transition live in your candidate portal.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Instant Resume Parsing', 'Transparent Match Score', 'Live Stage Tracker'].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-medium px-3 py-1 rounded-full bg-[#f4f2ec] text-[#35443d] border border-[#e6e3da]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="md:col-span-5 p-7 sm:p-8 rounded-3xl bg-[#eef5f1] border border-[#d6e7dd] text-[#141e1a] flex flex-col justify-between gap-6">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#1f5b46]">
                    Offer Clarity
                  </span>
                  <div className="font-serif-display text-5xl mt-3 tabular-nums">100%</div>
                  <p className="text-sm text-[#35443d] mt-2 leading-relaxed">
                    Upfront compensation bands and interactive equity modeling on every curated executive mandate.
                  </p>
                </div>
                <div className="text-xs font-mono text-[#1f5b46]">
                  No opaque &ldquo;competitive salary&rdquo; guesswork
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
