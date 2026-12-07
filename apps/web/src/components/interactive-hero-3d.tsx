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
        className="relative rounded-2xl bg-[#120d10]/95 backdrop-blur-md border border-white/10 transition-transform duration-200 ease-out overflow-hidden"
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1100px) rotateX(${mouseOffset.y * 0.65}deg) rotateY(${mouseOffset.x * 0.65}deg) translateZ(${isHovered ? 6 : 0}px)`,
          transformStyle: 'preserve-3d',
          boxShadow: isHovered
            ? '0 28px 56px -14px rgba(27, 17, 20, 0.14), 0 4px 12px -2px rgba(27, 17, 20, 0.05), inset 0 1px 0 rgba(255, 255, 255, 1)'
            : '0 18px 40px -12px rgba(27, 17, 20, 0.08), 0 2px 6px -1px rgba(27, 17, 20, 0.04), inset 0 1px 0 rgba(255, 255, 255, 1)',
        }}
      >
        {/* Top Calibration Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 bg-[#191216]">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-lg bg-[#1b1318] border border-white/10">
              <LogoMark size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-white">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#f5d08a]" />
                Match Evidence Dossier
              </div>
              <div className="text-[11px] text-[#a1a1aa] flex items-center gap-1.5 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#9e2a47] to-[#f5d08a]" />
                Hybrid Evaluation · v2.4
              </div>
            </div>
          </div>

          {/* Tabular Match Score Readout */}
          <div className="flex items-center gap-2.5 bg-[#1b1318] border border-[#9e2a47]/40 px-3 py-1.5 rounded-xl">
            <div className="text-right">
              <div className="text-[9px] uppercase font-semibold tracking-[0.12em] text-[#d4d4d8]">
                Fit Index
              </div>
              <motion.div
                key={selectedRole.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                className="text-lg font-mono font-bold text-[#f5d08a] tabular-nums leading-none mt-0.5"
              >
                {selectedRole.matchScore}%
              </motion.div>
            </div>
          </div>
        </div>

        {/* Interactive Role Switcher with Framer Motion layoutId */}
        <div className="px-5 pt-4 pb-3">
          <div className="text-[10px] font-semibold text-[#a1a1aa] uppercase tracking-[0.11em] mb-2 flex items-center justify-between">
            <span>Target Requisition</span>
            <span className="text-[#f5d08a] font-medium normal-case tracking-normal">
              Select to inspect calibration
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#191216] border border-white/10">
            {DEMO_ROLES.map((role) => {
              const active = role.id === selectedRole.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`relative text-left px-2.5 py-2 rounded-lg transition-transform duration-150 active:scale-[0.975] cursor-pointer ${
                    active ? 'text-[#ffffff]' : 'text-[#d4d4d8] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="hero-role-active-bg"
                      transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                      className="absolute inset-0 rounded-lg bg-[#9e2a47] shadow-sm"
                    />
                  )}
                  <div className="relative z-10 text-[11px] font-semibold truncate leading-tight">
                    {role.title}
                  </div>
                  <div
                    className={`relative z-10 text-[10px] font-mono tabular-nums mt-0.5 truncate ${
                      active ? 'text-[#e3c389]' : 'text-[#a1a1aa]'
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
            <div className="px-5 py-3.5 bg-[#161013] border-y border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-serif-display text-2xl text-white leading-none tracking-[-0.02em]">
                  {selectedRole.title}
                </div>
                <div className="text-xs text-[#d4d4d8] mt-1.5 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#f5d08a] shrink-0" />
                  <span className="font-medium text-white">{selectedRole.company}</span>
                  <span className="text-[#a0aba6]">·</span>
                  <span className="font-mono text-[11px] tabular-nums">{selectedRole.salary}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedRole.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-medium bg-[#1b1318] border border-white/10 text-[#e4e4e7] px-2 py-0.5 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Evidence Breakdown Alignment Bars */}
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold text-white">
                <span className="flex items-center gap-1.5 uppercase tracking-[0.06em]">
                  <Cpu className="w-3.5 h-3.5 text-[#f5d08a]" />
                  Competency Alignment
                </span>
                <span className="text-[10px] font-mono text-[#a1a1aa]">
                  Deterministic + Semantic
                </span>
              </div>

              <div className="space-y-2.5">
                {selectedRole.evidence.map((item, idx) => (
                  <div
                    key={item.category}
                    className="bg-[#191216] p-3 rounded-xl border border-white/10"
                  >
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="font-semibold text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#f5d08a] shrink-0" />
                        {item.category}
                      </span>
                      <span className="font-mono font-semibold text-[#f5d08a] tabular-nums">
                        {item.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-[#e7dedb] h-1.5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.06,
                          ease: [0.23, 1, 0.32, 1],
                        }}
                        className="h-full bg-gradient-to-r from-[#9e2a47] to-[#f5d08a] rounded-full"
                      />
                    </div>
                    <div className="text-[11px] text-[#d4d4d8] mt-1.5 leading-snug">
                      {item.highlight}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Interactive Proof Bar */}
        <div className="px-5 py-3.5 bg-[#120d10] border-t border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-[#d4d4d8] font-medium">
            <ShieldCheck className="w-4 h-4 text-[#f5d08a] shrink-0" />
            <span>Tenant-isolated scoring &amp; audit trail</span>
          </div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#f5d08a] hover:text-white transition-colors group shrink-0"
          >
            <span>Explore Roles</span>
            <ChevronRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
