'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { EDITORIAL_EASE } from '@/components/motion-primitives';

export interface DiscoveryJobItem {
  id: string;
  slug: string;
  title: string;
  companyName: string;
  companySlug?: string;
  location: string;
  remoteType: 'Remote' | 'Hybrid' | 'On-site';
  salary?: string;
  postedAt: string;
  skills: string[];
  experienceLevel?: string;
  isLive: boolean;
}

const WORK_MODES = ['All', 'Remote', 'Hybrid', 'On-site'] as const;

export function filterDiscoveryJobs(
  jobs: DiscoveryJobItem[],
  query: string,
  workMode: (typeof WORK_MODES)[number],
): DiscoveryJobItem[] {
  const q = query.trim().toLowerCase();
  return jobs.filter((job) => {
    const matchesMode = workMode === 'All' || job.remoteType === workMode;
    if (!matchesMode) return false;
    if (!q) return true;
    return (
      job.title.toLowerCase().includes(q) ||
      job.companyName.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q) ||
      job.skills.some((s) => s.toLowerCase().includes(q))
    );
  });
}

export function JobsDiscoveryClient({
  jobs,
  initialQuery = '',
}: {
  jobs: DiscoveryJobItem[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [workMode, setWorkMode] = useState<(typeof WORK_MODES)[number]>('All');

  const filtered = useMemo(
    () => filterDiscoveryJobs(jobs, query, workMode),
    [jobs, query, workMode],
  );

  return (
    <div className="space-y-6">
      {/* Interactive Search & Filter Toolbar */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white border border-[#e7dedb] shadow-[0_10px_28px_-14px_rgba(27,17,20,0.08)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#8d767d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by role, company, location, or skill (e.g. TypeScript, VP)…"
            aria-label="Search roles"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#faf7f2] border border-[#e7dedb] text-sm text-[#1b1114] placeholder:text-[#8d767d] focus:outline-none focus:border-[#6d1b30] transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8d767d] hover:text-[#1b1114] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-[#f4eeea] border border-[#e7dedb]">
            {WORK_MODES.map((mode) => {
              const active = workMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setWorkMode(mode)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer active:scale-[0.975] ${
                    active ? 'text-[#faf7f2]' : 'text-[#665157] hover:text-[#1b1114]'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="jobs-mode-pill"
                      transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 rounded-lg bg-[#6d1b30]"
                    />
                  )}
                  <span className="relative z-10">{mode}</span>
                </button>
              );
            })}
          </div>

          <span className="text-xs font-mono text-[#6d1b30] font-semibold tabular-nums px-2">
            {filtered.length} {filtered.length === 1 ? 'role' : 'roles'}
          </span>
        </div>
      </div>

      {/* Results List */}
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-10 rounded-2xl bg-white border border-[#e7dedb] text-center space-y-3"
          >
            <Briefcase className="w-8 h-8 text-[#b88b4a] mx-auto" />
            <h3 className="font-serif-display text-2xl text-[#1b1114]">
              No matching mandates found
            </h3>
            <p className="text-sm text-[#665157] max-w-md mx-auto">
              Try clearing a filter or searching another competency.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setWorkMode('All');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6d1b30] text-[#faf7f2] text-xs font-semibold hover:bg-[#4a0f1f] transition-colors active:scale-[0.975] cursor-pointer"
            >
              Reset filters
            </button>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            {filtered.map((job) => (
              <motion.article
                layout
                key={job.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                className="group p-5 sm:p-6 rounded-2xl bg-white border border-[#e7dedb] hover:border-[#6d1b30]/45 shadow-[0_6px_20px_-10px_rgba(27,17,20,0.07)] hover:shadow-[0_14px_32px_-12px_rgba(109,27,48,0.14)] transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#f7ebee] border border-[#e9d2d8] text-[#6d1b30] flex items-center justify-center shrink-0 font-serif-display text-xl">
                    {job.companyName.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6d1b30]">
                        <Building2 className="w-3.5 h-3.5" />
                        {job.companyName}
                      </span>
                      <span className="text-[#d0c0c4]">·</span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#665157]">
                        <MapPin className="w-3.5 h-3.5" />
                        {job.location}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#faf7f2] border border-[#e7dedb] text-[#432f35]">
                        {job.remoteType}
                      </span>
                    </div>

                    <h2 className="font-serif-display text-2xl sm:text-[26px] text-[#1b1114] group-hover:text-[#6d1b30] transition-colors leading-tight">
                      <Link href={job.isLive ? `/jobs/${job.slug}` : '/register'}>
                        {job.title}
                      </Link>
                    </h2>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {job.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#faf7f2] border border-[#e7dedb] text-[#432f35]"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skills.length > 4 && (
                        <span className="text-[11px] font-mono text-[#8d767d] px-1">
                          +{job.skills.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#f0e8e6]">
                  <div className="text-left md:text-right">
                    {job.salary ? (
                      <div className="font-mono text-sm font-bold text-[#1b1114] tabular-nums">
                        {job.salary}
                      </div>
                    ) : (
                      <div className="font-mono text-xs text-[#665157]">Executive Package</div>
                    )}
                    <div className="text-[11px] font-mono text-[#8d767d] mt-0.5">
                      Posted {job.postedAt}
                    </div>
                  </div>

                  <Link
                    href={job.isLive ? `/jobs/${job.slug}` : '/register'}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1b1114] text-[#faf7f2] group-hover:bg-[#6d1b30] text-xs font-semibold transition-all duration-150 active:scale-[0.975]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#e3c389]" />
                    <span>{job.isLive ? 'View Requisition' : 'View Alignment'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
