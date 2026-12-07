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
    <main className="relative overflow-x-clip bg-[#090608] text-[#fafafa] pb-24">
      {/* =====================================================================
          1. 21ST.DEV OBSIDIAN TERMINAL HERO + RADIAL SPOTLIGHT + SEARCH
         ===================================================================== */}
      <section className="relative bg-grid-obsidian border-b border-white/[0.08]">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_80%_55%_at_50%_-10%,rgba(158,42,71,0.28),transparent_70%)]"
        />

        <div className="container relative z-10 pt-12 sm:pt-20 pb-20 sm:pb-28">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <ScrollReveal className="lg:col-span-6 space-y-7 min-w-0">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#f5d08a] bg-[#191115] border border-[#9e2a47]/50 px-3.5 py-1.5 rounded-full shadow-[0_0_20px_-6px_rgba(158,42,71,0.5)]">
                <Sparkles className="w-3.5 h-3.5 text-[#f5d08a]" />
                <span>Evidence-Driven Executive Job Board</span>
              </div>

              <h1 className="font-serif-display text-display-xl text-white text-balance leading-[1.03]">
                Find roles with{' '}
                <em className="italic bg-gradient-to-r from-[#f5d08a] via-[#fb7185] to-[#f5d08a] bg-clip-text text-transparent animate-gradient">
                  verified signal
                </em>
                , not resume noise.
              </h1>

              <p className="text-base sm:text-lg text-[#d4d4d8] leading-relaxed max-w-xl">
                Discover vetted leadership &amp; principal engineering mandates with transparent
                compensation bands, live committee pipelines, and explainable match evidence.
              </p>

              {/* Functional Search Bar -> /jobs?q=... */}
              <form
                action="/jobs"
                method="GET"
                className="p-2 rounded-2xl bg-[#120d10]/95 border border-white/15 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.7)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl focus-within:border-[#f5d08a]/60 transition-colors"
              >
                <div className="relative flex-1 min-w-0 flex items-center">
                  <Search className="w-4 h-4 text-[#a1a1aa] ml-3 shrink-0" />
                  <input
                    type="text"
                    name="q"
                    placeholder="Search title, skill, or company…"
                    aria-label="Search open roles"
                    className="w-full px-3 py-2.5 bg-transparent text-sm text-white placeholder:text-[#71717a] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#9e2a47] to-[#6d1b30] hover:from-[#b83254] hover:to-[#821e38] text-white text-sm font-semibold border border-[#f5d08a]/25 transition-all duration-150 active:scale-[0.975] cursor-pointer shrink-0 shadow-[0_6px_20px_-4px_rgba(158,42,71,0.55)]"
                >
                  <span>Search Roles</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>

              {/* Quick-Click Discovery Pills */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa] mr-1">
                  Trending:
                </span>
                {QUICK_SEARCHES.map((term) => (
                  <Link
                    key={term}
                    href={`/jobs?q=${encodeURIComponent(term)}`}
                    className="px-3 py-1 rounded-full bg-[#161013] border border-white/10 text-[#e4e4e7] hover:border-[#f5d08a]/60 hover:text-[#f5d08a] transition-colors active:scale-[0.975]"
                  >
                    {term}
                  </Link>
                ))}
              </div>

              <div className="pt-5 border-t border-white/10 grid grid-cols-3 gap-4 sm:gap-6 max-w-lg">
                <div className="min-w-0">
                  <div className="font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                    100%
                  </div>
                  <div className="text-xs text-[#a1a1aa] mt-0.5">Salary transparency</div>
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-xl sm:text-2xl font-bold text-[#fb7185] tabular-nums">
                    72 hrs
                  </div>
                  <div className="text-xs text-[#a1a1aa] mt-0.5">Median shortlist</div>
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-xl sm:text-2xl font-bold text-[#f5d08a] tabular-nums">
                    Direct
                  </div>
                  <div className="text-xs text-[#a1a1aa] mt-0.5">Committee review</div>
                </div>
              </div>
            </ScrollReveal>

            {/* Right Column: Editorial Photography + Dark Glass Dossier */}
            <ScrollReveal delay={0.1} className="lg:col-span-6 min-w-0">
              <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.8)] bg-[#120d10] group">
                <img
                  src="/images/hero-boardroom.jpg"
                  alt="Senior technology leaders collaborating in a modern studio"
                  className="w-full h-[360px] sm:h-[450px] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090608] via-[#090608]/30 to-transparent pointer-events-none" />

                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 p-4 sm:p-5 rounded-2xl bg-[#120d10]/90 backdrop-blur-xl border border-white/15 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#f5d08a] font-semibold">
                      Verified Mandate · 96% Signal Match
                    </div>
                    <div className="font-serif-display text-xl sm:text-2xl text-white truncate mt-0.5">
                      VP of Engineering · Veridian Systems
                    </div>
                    <div className="text-xs font-mono text-[#d4d4d8] mt-0.5 tabular-nums">
                      $310,000 – $360,000 + 1.2% Equity
                    </div>
                  </div>
                  <Link
                    href="/jobs"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#9e2a47] to-[#6d1b30] text-white text-xs font-semibold border border-[#f5d08a]/25 hover:brightness-110 transition-all active:scale-[0.975] shrink-0"
                  >
                    <span>Inspect Role</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. LIVE JOB BOARD DISCOVERY
         ===================================================================== */}
      <section className="container py-16 sm:py-24">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#f5d08a] mb-2">
                <span className="w-5 h-px bg-[#9e2a47]" />
                02 · Live Opportunities
              </div>
              <h2 className="font-serif-display text-4xl text-white leading-tight">
                Explore curated mandates.
              </h2>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f5d08a] hover:text-white transition-colors"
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
      <section id="product" className="container py-16 sm:py-24 border-t border-white/[0.08] scroll-mt-24">
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 min-w-0">
              <div className="rounded-3xl overflow-hidden border border-white/15 shadow-[0_24px_54px_-16px_rgba(0,0,0,0.75)] bg-[#120d10]">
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
                <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#f5d08a] mb-2">
                  What Legacy Job Boards Lack
                </div>
                <h2 className="font-serif-display text-3xl sm:text-4xl text-white leading-[1.12] tracking-[-0.02em]">
                  Built to eliminate the noise, opacity, and ghosting of legacy boards.
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-[#120d10] border border-white/10 space-y-3">
                  <div className="text-xs font-mono uppercase tracking-[0.1em] text-[#a1a1aa]">
                    Legacy Job Boards
                  </div>
                  <ul className="space-y-2.5 text-sm text-[#a1a1aa]">
                    {[
                      '1,000+ unvetted keyword-stuffed applications',
                      'Opaque black-box rankings with zero feedback',
                      'Hidden salary bands & stale ghost listings',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Minus className="w-4 h-4 text-[#71717a] shrink-0 mt-0.5" />
                        <span className="min-w-0">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-[#231018] to-[#120d10] border border-[#9e2a47]/45 space-y-3">
                  <div className="text-xs font-mono uppercase tracking-[0.1em] text-[#f5d08a] font-semibold">
                    Executive Match
                  </div>
                  <ul className="space-y-2.5 text-sm text-white font-medium">
                    {[
                      'Explainable competency & architecture alignment',
                      'Live SSE Kanban pipeline with direct committee notes',
                      'Upfront compensation & 1x–10x equity modeling',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#fb7185] shrink-0 mt-0.5" />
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
      <section className="container py-14 sm:py-20 border-t border-white/[0.08]">
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-10 items-center mb-20">
            <div className="lg:col-span-5 space-y-4 min-w-0">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#f5d08a]">
                <span className="w-5 h-px bg-[#9e2a47]" />
                03 · Explainable Fit Engine
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-white leading-[1.1]">
                Inspect the exact{' '}
                <em className="italic bg-gradient-to-r from-[#f5d08a] to-[#fb7185] bg-clip-text text-transparent">
                  why
                </em>{' '}
                behind every shortlist.
              </h2>
              <p className="text-sm sm:text-base text-[#d4d4d8] leading-relaxed">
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
          5. LUMINOUS BURGUNDY & CHAMPAGNE FINALE
         ===================================================================== */}
      <section className="container pt-8">
        <ScrollReveal>
          <div className="rounded-[28px] bg-gradient-to-br from-[#3b0b18] via-[#220911] to-[#120d10] border border-[#9e2a47]/40 text-white px-7 sm:px-14 py-14 sm:py-20 relative overflow-hidden shadow-[0_24px_60px_-16px_rgba(158,42,71,0.3)]">
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#f5d08a]/15 rounded-full blur-3xl pointer-events-none" />
            <div className="max-w-2xl space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#f5d08a]">
                <ShieldCheck className="w-4 h-4" />
                <span>Enterprise Ready · Tenant Isolated</span>
              </div>
              <h2 className="font-serif-display text-4xl sm:text-6xl leading-[1.06] tracking-[-0.025em] text-balance text-white">
                Run your next leadership search with{' '}
                <em className="italic text-[#f5d08a]">total</em> clarity.
              </h2>
              <p className="text-base text-[#e4e4e7] leading-relaxed max-w-xl">
                Create your confidential executive dossier or launch a dedicated employer workspace in
                minutes.
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#f5d08a] text-[#120d10] text-sm font-bold hover:bg-[#120d10] transition-all duration-150 active:scale-[0.975]"
                >
                  <span>Create Account</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/25 text-white text-sm font-semibold hover:border-[#f5d08a] hover:text-[#f5d08a] transition-all duration-150 active:scale-[0.975]"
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
