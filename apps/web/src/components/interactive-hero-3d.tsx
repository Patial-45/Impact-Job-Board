'use client';

import React, { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ShieldCheck,
  Briefcase,
  ChevronRight,
  Cpu,
  SlidersHorizontal,
} from 'lucide-react';
import { LogoMark } from '@executive-match/ui';

interface DemoRole {
  id: string;
  title: string;
  company: string;
  matchScore: number;
  salary: string;
  location: string;
  tags: string[];
  evidence: {
    category: string;
    percentage: number;
    highlight: string;
  }[];
}

const DEMO_ROLES: DemoRole[] = [
  {
    id: 'vp-eng',
    title: 'VP of Engineering',
    company: 'Horizon Cloud Systems',
    matchScore: 96,
    salary: '$260k - $320k',
    location: 'San Francisco, CA (Hybrid)',
    tags: ['Distributed Systems', 'TypeScript', 'Org Leadership', 'Postgres'],
    evidence: [
      { category: 'Architecture & Scalability', percentage: 98, highlight: '10+ yrs scaling distributed event-driven systems' },
      { category: 'Technical Org Leadership', percentage: 96, highlight: 'Managed 45+ engineers across platform & infrastructure' },
      { category: 'Modern Tech Stack Overlap', percentage: 95, highlight: 'Deep production Next.js, NestJS, and Redis expertise' },
      { category: 'Culture & Execution Velocity', percentage: 94, highlight: 'Proven track record leading Series B to C expansion' },
    ],
  },
  {
    id: 'staff-arch',
    title: 'Staff Systems Architect',
    company: 'Nexus Data Platform',
    matchScore: 94,
    salary: '$220k - $270k',
    location: 'Remote · US',
    tags: ['Cloud Infra', 'Kubernetes', 'Go / Node.js', 'High Concurrency'],
    evidence: [
      { category: 'High-Throughput Systems', percentage: 96, highlight: 'Built low-latency ingestion handling 80k req/sec' },
      { category: 'Data Consistency & Modeling', percentage: 94, highlight: 'Relational & vector indexing optimization' },
      { category: 'Distributed Consensus', percentage: 92, highlight: 'Raft, Kafka, and BullMQ queue architecture' },
      { category: 'Domain Scope Alignment', percentage: 93, highlight: '12+ yrs experience across enterprise platforms' },
    ],
  },
  {
    id: 'head-prod',
    title: 'Chief Product Officer',
    company: 'Vanguard Enterprise',
    matchScore: 91,
    salary: '$250k - $310k',
    location: 'New York, NY (Hybrid)',
    tags: ['B2B SaaS', 'Product Strategy', 'Enterprise Sales', 'Roadmapping'],
    evidence: [
      { category: 'Enterprise Product Vision', percentage: 95, highlight: 'Defined multi-product roadmap for $40M ARR SaaS' },
      { category: 'Customer Discovery & Retention', percentage: 92, highlight: 'Reduced enterprise churn by 32% over 2 years' },
      { category: 'Engineering Collaboration', percentage: 89, highlight: 'Close partnership with technical architecture teams' },
      { category: 'Pricing & Monetization', percentage: 88, highlight: 'Architected usage-based tiered subscription model' },
    ],
  },
];

export function InteractiveHero3D() {
  const [selectedRole, setSelectedRole] = useState<DemoRole>(DEMO_ROLES[0]!);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateY = (x / (rect.width / 2)) * 8; // max 8deg
    const rotateX = -(y / (rect.height / 2)) * 8; // max 8deg
    setMouseOffset({ x: rotateY, y: rotateX });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    setMouseOffset({ x: 0, y: 0 });
  }, []);

  return (
    <div className="relative w-full max-w-[560px] mx-auto select-none perspective-[1200px]">
      {/* Subtle Paper Elevation Shadow */}
      <div
        className="relative rounded-2xl bg-[#fefdfb]/95 backdrop-blur-md border border-[#e2dfd7] transition-transform duration-200 ease-out overflow-hidden"
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1100px) rotateX(${mouseOffset.y * 0.65}deg) rotateY(${mouseOffset.x * 0.65}deg) translateZ(${isHovered ? 6 : 0}px)`,
          transformStyle: 'preserve-3d',
          boxShadow: isHovered
            ? '0 28px 56px -14px rgba(20, 30, 26, 0.14), 0 4px 12px -2px rgba(20, 30, 26, 0.05), inset 0 1px 0 rgba(255, 255, 255, 1)'
            : '0 18px 40px -12px rgba(20, 30, 26, 0.08), 0 2px 6px -1px rgba(20, 30, 26, 0.04), inset 0 1px 0 rgba(255, 255, 255, 1)',
        }}
      >
        {/* Top Calibration Header */}
        <div className="px-5 py-4 border-b border-[#ebe8e1] flex items-center justify-between gap-3 bg-[#f8f7f3]/70">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-lg bg-[#fefdfb] border border-[#e2dfd7]">
              <LogoMark size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#141e1a]">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#1f5b46]" />
                Match Evidence Dossier
              </div>
              <div className="text-[11px] text-[#6a7771] flex items-center gap-1.5 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1f5b46]" />
                Hybrid Evaluation · v2.4
              </div>
            </div>
          </div>

          {/* Tabular Match Score Readout */}
          <div className="flex items-center gap-2.5 bg-[#fefdfb] border border-[#d9e5df] px-3 py-1.5 rounded-xl">
            <div className="text-right">
              <div className="text-[9px] uppercase font-semibold tracking-[0.12em] text-[#4c5b54]">
                Fit Index
              </div>
              <motion.div
                key={selectedRole.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                className="text-lg font-mono font-bold text-[#1f5b46] tabular-nums leading-none mt-0.5"
              >
                {selectedRole.matchScore}%
              </motion.div>
            </div>
          </div>
        </div>

        {/* Interactive Role Switcher with Framer Motion layoutId */}
        <div className="px-5 pt-4 pb-3">
          <div className="text-[10px] font-semibold text-[#6a7771] uppercase tracking-[0.11em] mb-2 flex items-center justify-between">
            <span>Target Requisition</span>
            <span className="text-[#1f5b46] font-medium normal-case tracking-normal">
              Select to inspect calibration
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#f3f1eb] border border-[#e6e3da]">
            {DEMO_ROLES.map((role) => {
              const active = role.id === selectedRole.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`relative text-left px-2.5 py-2 rounded-lg transition-transform duration-150 active:scale-[0.975] cursor-pointer ${
                    active ? 'text-[#fefdfb]' : 'text-[#4c5b54] hover:text-[#141e1a]'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="hero-role-active-bg"
                      transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                      className="absolute inset-0 rounded-lg bg-[#141e1a] shadow-sm"
                    />
                  )}
                  <div className="relative z-10 text-[11px] font-semibold truncate leading-tight">
                    {role.title}
                  </div>
                  <div
                    className={`relative z-10 text-[10px] font-mono tabular-nums mt-0.5 truncate ${
                      active ? 'text-[#b7d6c8]' : 'text-[#73817a]'
                    }`}
                  >
                    {role.matchScore}% Match
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Role Editorial Header */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedRole.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="px-5 py-3.5 bg-[#f8f7f3]/60 border-y border-[#ebe8e1] flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-serif-display text-2xl text-[#141e1a] leading-none tracking-[-0.02em]">
                  {selectedRole.title}
                </div>
                <div className="text-xs text-[#4c5b54] mt-1.5 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#1f5b46] shrink-0" />
                  <span className="font-medium text-[#141e1a]">{selectedRole.company}</span>
                  <span className="text-[#a0aba6]">·</span>
                  <span className="font-mono text-[11px] tabular-nums">{selectedRole.salary}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedRole.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-medium bg-[#fefdfb] border border-[#e2dfd7] text-[#35443d] px-2 py-0.5 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Evidence Breakdown Alignment Bars */}
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#141e1a]">
                <span className="flex items-center gap-1.5 uppercase tracking-[0.06em]">
                  <Cpu className="w-3.5 h-3.5 text-[#1f5b46]" />
                  Competency Alignment
                </span>
                <span className="text-[10px] font-mono text-[#6a7771]">
                  Deterministic + Semantic
                </span>
              </div>

              <div className="space-y-2.5">
                {selectedRole.evidence.map((item, idx) => (
                  <div
                    key={item.category}
                    className="bg-[#f8f7f3]/75 p-3 rounded-xl border border-[#ebe8e1]"
                  >
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="font-semibold text-[#141e1a] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1f5b46] shrink-0" />
                        {item.category}
                      </span>
                      <span className="font-mono font-semibold text-[#1f5b46] tabular-nums">
                        {item.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-[#e6e3da] h-1.5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.06,
                          ease: [0.23, 1, 0.32, 1],
                        }}
                        className="h-full bg-[#1f5b46] rounded-full"
                      />
                    </div>
                    <div className="text-[11px] text-[#55635c] mt-1.5 leading-snug">
                      {item.highlight}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Interactive Proof Bar */}
        <div className="px-5 py-3.5 bg-[#f8f7f3] border-t border-[#ebe8e1] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-[#4c5b54] font-medium">
            <ShieldCheck className="w-4 h-4 text-[#1f5b46] shrink-0" />
            <span>Tenant-isolated scoring &amp; audit trail</span>
          </div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1f5b46] hover:text-[#141e1a] transition-colors group shrink-0"
          >
            <span>Explore Roles</span>
            <ChevronRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
