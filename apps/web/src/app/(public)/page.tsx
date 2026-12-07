import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Minus,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { getPublicJobs } from '@/lib/api';
import { EditorialShowcase } from '@/components/editorial-showcase';
import { InteractiveHero3D } from '@/components/interactive-hero-3d';
import { JobsDiscoveryClient, type DiscoveryJobItem } from '@/components/jobs-discovery-client';
import { ScrollReveal } from '@/components/motion-primitives';

const FALLBACK_MANDATES: DiscoveryJobItem[] = [
  {
    id: 'mandate-1',
    slug: 'vp-of-engineering',
    title: 'VP of Engineering',
    companyName: 'Veridian Systems',
    location: 'San Francisco, CA',
    remoteType: 'Hybrid',
    salary: '$310,000 – $360,000',
    postedAt: '2 days ago',
    skills: ['Distributed Systems', 'Org Scaling', 'P&L Ownership', 'Go'],
    isLive: false,
  },
  {
    id: 'mandate-2',
    slug: 'chief-product-officer',
    title: 'Chief Product Officer',
    companyName: 'Kinetix Cloud',
    location: 'New York, NY',
    remoteType: 'Hybrid',
    salary: '$295,000 – $340,000',
    postedAt: '3 days ago',
    skills: ['B2B SaaS', 'Enterprise GTM', 'Platform Strategy'],
    isLive: false,
  },
  {
    id: 'mandate-3',
    slug: 'principal-ai-architect',
    title: 'Principal AI Architect',
    companyName: 'Aetheris AI',
    location: 'Remote (US / EU)',
    remoteType: 'Remote',
    salary: '$285,000 – $330,000',
    postedAt: '5 days ago',
    skills: ['LLM Evaluation', 'Vector Search', 'Python', 'Kubernetes'],
    isLive: false,
  },
];

const QUICK_SEARCHES = ['VP Engineering', 'Staff', 'Remote', 'TypeScript', 'AI'] as const;

export default async function HomePage() {
  const { items: liveJobs } = await getPublicJobs();

  const discoveryJobs: DiscoveryJobItem[] =
    liveJobs.length > 0
      ? liveJobs.slice(0, 6).map((job) => ({
          id: job.id,
          slug: job.slug,
          title: job.title,
          companyName: job.company?.name || 'Confidential',
          companySlug: job.company?.slug,
          location: job.location || 'Remote',
          remoteType:
            job.remoteType === 'ONSITE'
              ? 'On-site'
              : job.remoteType === 'HYBRID'
                ? 'Hybrid'
                : 'Remote',
          salary:
            job.minSalary && job.maxSalary
              ? `$${job.minSalary.toLocaleString()} – $${job.maxSalary.toLocaleString()}`
              : undefined,
          postedAt: job.publishedAt ? new Date(job.publishedAt).toLocaleDateString() : 'Recent',
          skills: job.skills.map((s) => s.name),
          experienceLevel: job.experienceLevel,
          isLive: true,
        }))
      : FALLBACK_MANDATES;

  return (
    <main className="relative overflow-x-clip pb-20">
      {/* =====================================================================
          1. HERO WITH EDITORIAL PHOTOGRAPHY + LIVE JOB SEARCH
         ===================================================================== */}
      <section className="container pt-8 sm:pt-14 pb-16 sm:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <ScrollReveal className="lg:col-span-6 space-y-6 min-w-0">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#6d1b30] bg-[#f7ebee] border border-[#e9d2d8] px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-[#b88b4a]" />
              <span>Evidence-Driven Executive Job Board</span>
            </div>

            <h1 className="font-serif-display text-display-xl text-[#1b1114] text-balance">
              Find roles with <em className="italic text-[#6d1b30]">verified</em> signal, not resume noise.
            </h1>

            <p className="text-base sm:text-lg text-[#665157] leading-relaxed max-w-xl">
              Discover vetted senior engineering and leadership mandates with transparent
              compensation bands, real company context, and explainable match evidence.
            </p>

            {/* Functional Job Search Bar routing directly to /jobs?q=... */}
            <form
              action="/jobs"
              method="GET"
              className="p-2 rounded-2xl bg-white border border-[#e7dedb] shadow-[0_14px_34px_-14px_rgba(27,17,20,0.12)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl"
            >
              <div className="relative flex-1 min-w-0 flex items-center">
                <Search className="w-4 h-4 text-[#8d767d] ml-3 shrink-0" />
                <input
                  type="text"
                  name="q"
                  placeholder="Search title, skill, or company…"
                  aria-label="Search open roles"
                  className="w-full px-3 py-2.5 bg-transparent text-sm text-[#1b1114] placeholder:text-[#8d767d] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6d1b30] text-[#faf7f2] text-sm font-semibold hover:bg-[#4a0f1f] transition-all duration-150 active:scale-[0.975] cursor-pointer shrink-0"
              >
                <span>Search Roles</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick-Click Discovery Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8d767d] mr-1">
                Trending:
              </span>
              {QUICK_SEARCHES.map((term) => (
                <Link
                  key={term}
                  href={`/jobs?q=${encodeURIComponent(term)}`}
                  className="px-3 py-1 rounded-full bg-white border border-[#e7dedb] text-[#432f35] hover:border-[#6d1b30] hover:text-[#6d1b30] transition-colors active:scale-[0.975]"
                >
                  {term}
                </Link>
              ))}
            </div>

            <div className="pt-4 border-t border-[#e7dedb] grid grid-cols-3 gap-4 sm:gap-6 max-w-lg">
              <div className="min-w-0">
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#1b1114] tabular-nums">
                  100%
                </div>
                <div className="text-xs text-[#8d767d] mt-0.5">Salary transparency</div>
              </div>
              <div className="min-w-0">
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#6d1b30] tabular-nums">
                  72 hrs
                </div>
                <div className="text-xs text-[#8d767d] mt-0.5">Median shortlist</div>
              </div>
              <div className="min-w-0">
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#b88b4a] tabular-nums">
                  Direct
                </div>
                <div className="text-xs text-[#8d767d] mt-0.5">Committee review</div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column: Bespoke Editorial Photography + Anchored Signal Badge */}
          <ScrollReveal delay={0.1} className="lg:col-span-6 min-w-0">
            <div className="relative rounded-3xl overflow-hidden border border-[#e7dedb] shadow-[0_24px_54px_-16px_rgba(27,17,20,0.16)] bg-[#f4eeea] group">
              <img
                src="/images/hero-boardroom.jpg"
                alt="Senior technology leaders collaborating in a sunlit modern studio"
                className="w-full h-[360px] sm:h-[440px] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1b1114]/75 via-[#1b1114]/15 to-transparent pointer-events-none" />

              {/* Anchored Floating Glass Dossier Card */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-md border border-white/80 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6d1b30] font-semibold">
                    Verified Mandate · Signal Match
                  </div>
                  <div className="font-serif-display text-xl sm:text-2xl text-[#1b1114] truncate">
                    VP of Engineering · Veridian Systems
                  </div>
                  <div className="text-xs font-mono text-[#665157] mt-0.5 tabular-nums">
                    $310,000 – $360,000 + 1.2% Equity
                  </div>
                </div>
                <Link
                  href="/jobs"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#6d1b30] text-[#faf7f2] text-xs font-semibold hover:bg-[#4a0f1f] transition-all active:scale-[0.975] shrink-0"
                >
                  <span>Inspect Role</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* =====================================================================
          2. LIVE JOB BOARD DISCOVERY (Interactive Search + Filter + Real Links)
         ===================================================================== */}
      <section className="container py-14 sm:py-20 border-t border-[#e7dedb]">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#6d1b30] mb-2">
                <span className="w-5 h-px bg-[#6d1b30]" />
                02 · Live Opportunities
              </div>
              <h2 className="font-serif-display text-4xl text-[#1b1114] leading-tight">
                Explore curated mandates.
              </h2>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6d1b30] hover:text-[#4a0f1f] transition-colors"
            >
              <span>Open full job board</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </ScrollReveal>

        <JobsDiscoveryClient jobs={discoveryJobs} />
      </section>

      {/* =====================================================================
          3. WHAT OTHER JOB BOARDS LACK + STUDIO PHOTOGRAPHY (#product)
         ===================================================================== */}
      <section id="product" className="container py-16 sm:py-24 border-t border-[#e7dedb] scroll-mt-24">
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 min-w-0">
              <div className="rounded-3xl overflow-hidden border border-[#e7dedb] shadow-[0_20px_46px_-16px_rgba(27,17,20,0.14)] bg-[#f4eeea]">
                <img
                  src="/images/culture-studio.jpg"
                  alt="Product and engineering leadership team collaborating in a bright studio"
                  loading="lazy"
                  className="w-full h-[320px] sm:h-[380px] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-7 min-w-0">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6d1b30] mb-2">
                  What Traditional Job Boards Lack
                </div>
                <h2 className="font-serif-display text-3xl sm:text-4xl text-[#1b1114] leading-[1.12] tracking-[-0.02em]">
                  Built to fix the noise, opacity, and ghosting of legacy boards.
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-[#f4eeea]/70 border border-[#e7dedb] space-y-3">
                  <div className="text-xs font-mono uppercase tracking-[0.1em] text-[#8d767d]">
                    Legacy Job Boards
                  </div>
                  <ul className="space-y-2.5 text-sm text-[#665157]">
                    {[
                      '1,000+ unvetted keyword-stuffed applications',
                      'Opaque black-box rankings with zero feedback',
                      'Hidden salary bands & stale ghost listings',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Minus className="w-4 h-4 text-[#b5a3a8] shrink-0 mt-0.5" />
                        <span className="min-w-0">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-[#e9d2d8] space-y-3 shadow-xs">
                  <div className="text-xs font-mono uppercase tracking-[0.1em] text-[#6d1b30] font-semibold">
                    Executive Match
                  </div>
                  <ul className="space-y-2.5 text-sm text-[#1b1114] font-medium">
                    {[
                      'Explainable competency & architecture alignment',
                      'Live SSE Kanban pipeline with direct committee notes',
                      'Upfront compensation & 1x–10x equity modeling',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#6d1b30] shrink-0 mt-0.5" />
                        <span className="min-w-0">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* =====================================================================
          4. INTERACTIVE EVIDENCE DOSSIER + WORKBENCH
         ===================================================================== */}
      <section className="container py-12 sm:py-16 border-t border-[#e7dedb]">
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-10 items-center mb-20">
            <div className="lg:col-span-5 space-y-4 min-w-0">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#6d1b30]">
                <span className="w-5 h-px bg-[#6d1b30]" />
                03 · Explainable Fit Engine
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#1b1114] leading-[1.1]">
                Inspect the exact <em className="italic text-[#6d1b30]">why</em> behind every shortlist.
              </h2>
              <p className="text-sm sm:text-base text-[#665157] leading-relaxed">
                Toggle between executive mandates to see how deterministic career criteria and
                semantic embeddings combine into an auditable alignment dossier.
              </p>
            </div>
            <div className="lg:col-span-7 min-w-0">
              <InteractiveHero3D />
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <EditorialShowcase />
        </ScrollReveal>
      </section>

      {/* =====================================================================
          5. DEEP BURGUNDY & CHAMPAGNE FINALE
         ===================================================================== */}
      <section className="container pt-8">
        <ScrollReveal>
          <div className="rounded-[28px] bg-gradient-to-br from-[#3b0b18] via-[#2a0711] to-[#17050a] text-[#faf7f2] px-7 sm:px-14 py-14 sm:py-20 relative overflow-hidden shadow-[0_24px_60px_-16px_rgba(59,11,24,0.35)]">
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#b88b4a]/15 rounded-full blur-3xl pointer-events-none" />
            <div className="max-w-2xl space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#e3c389]">
                <ShieldCheck className="w-4 h-4" />
                <span>Enterprise Ready · Tenant Isolated</span>
              </div>
              <h2 className="font-serif-display text-4xl sm:text-6xl leading-[1.06] tracking-[-0.025em] text-balance">
                Run your next leadership search with <em className="italic text-[#e3c389]">total</em> clarity.
              </h2>
              <p className="text-base text-[#e7d8dc]/85 leading-relaxed max-w-xl">
                Create your confidential executive dossier or launch a dedicated employer workspace in
                minutes.
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#faf7f2] text-[#2a0711] text-sm font-semibold hover:bg-[#f2dfb6] transition-all duration-150 active:scale-[0.975]"
                >
                  <span>Create Account</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#7c3547] text-[#faf7f2] text-sm font-semibold hover:border-[#e3c389] hover:text-[#e3c389] transition-all duration-150 active:scale-[0.975]"
                >
                  <span>Browse Open Roles</span>
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}
