import Link from 'next/link';
import { ArrowUpRight, Check, ChevronRight, Minus, ShieldCheck } from 'lucide-react';
import { InteractiveHero3D } from '@/components/interactive-hero-3d';
import { EditorialShowcase } from '@/components/editorial-showcase';
import { ScrollReveal, StaggerGroup, StaggerItem } from '@/components/motion-primitives';

const CURATED_MANDATES = [
  {
    title: 'VP of Engineering',
    company: 'Veridian Systems',
    comp: '$310k – $360k + 1.2% Equity',
    location: 'San Francisco · Hybrid',
    fit: '96% Signal Match',
  },
  {
    title: 'Chief Product Officer',
    company: 'Kinetix Cloud',
    comp: '$295k – $340k + 1.5% Equity',
    location: 'New York · Hybrid',
    fit: '94% Signal Match',
  },
  {
    title: 'Principal AI Architect',
    company: 'Aetheris AI',
    comp: '$285k – $330k + 0.8% Equity',
    location: 'Remote (US / EU)',
    fit: '92% Signal Match',
  },
] as const;

export default function HomePage() {
  return (
    <main className="relative overflow-x-clip pb-20">
      {/* =====================================================================
          1. EDITORIAL HERO (Burgundy + Champagne Ivory)
         ===================================================================== */}
      <section className="container pt-10 sm:pt-16 pb-20 sm:pb-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <ScrollReveal className="lg:col-span-6 space-y-7 min-w-0">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#6d1b30] bg-[#f7ebee] border border-[#e9d2d8] px-3.5 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6d1b30]" />
              <span>01 · Evidence-Driven Executive Search</span>
            </div>

            <h1 className="font-serif-display text-display-xl text-[#1b1114] text-balance">
              Hire for proven <em className="italic text-[#6d1b30]">signal</em>, not resume noise.
            </h1>

            <p className="text-base sm:text-lg text-[#665157] leading-relaxed max-w-xl">
              Executive Match brings hiring committees and senior leaders into one calm,
              transparent workspace—where every shortlist is backed by explainable competency
              evidence, structured rubrics, and real-time pipeline clarity.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#6d1b30] text-[#faf7f2] text-sm font-semibold hover:bg-[#4a0f1f] transition-all duration-150 active:scale-[0.975] shadow-sm"
              >
                <span>Start a Search</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#1b1114] border border-[#d0c0c4] text-sm font-semibold hover:border-[#6d1b30] hover:text-[#6d1b30] transition-all duration-150 active:scale-[0.975]"
              >
                <span>Explore Open Roles</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="pt-5 border-t border-[#e7dedb] grid grid-cols-3 gap-4 sm:gap-6 max-w-lg">
              <div className="min-w-0">
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#1b1114] tabular-nums">
                  72 hrs
                </div>
                <div className="text-xs text-[#8d767d] mt-0.5">Median shortlist</div>
              </div>
              <div className="min-w-0">
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#6d1b30] tabular-nums">
                  100%
                </div>
                <div className="text-xs text-[#8d767d] mt-0.5">Explainable scores</div>
              </div>
              <div className="min-w-0">
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#b88b4a] tabular-nums">
                  Isolated
                </div>
                <div className="text-xs text-[#8d767d] mt-0.5">Tenant workspaces</div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-6 min-w-0">
            <InteractiveHero3D />
          </ScrollReveal>
        </div>
      </section>

      {/* =====================================================================
          2. QUIET EDITORIAL THESIS (#product)
         ===================================================================== */}
      <section id="product" className="container py-16 sm:py-24 border-t border-[#e7dedb] scroll-mt-24">
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#8d767d] mb-3">
                Why Traditional Search Breaks
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#1b1114] leading-[1.12] tracking-[-0.02em]">
                Executive hiring fails when signal is buried under keyword theater.
              </h2>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-8 min-w-0">
              <div className="space-y-4">
                <div className="text-xs font-mono uppercase tracking-[0.1em] text-[#8d767d]">
                  Legacy Recruiting
                </div>
                <ul className="space-y-3 text-sm text-[#665157]">
                  {[
                    'Opaque black-box match scores with zero rationale',
                    'Fragmented spreadsheets and stale email threads',
                    'Vague compensation ranges hidden until final round',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Minus className="w-4 h-4 text-[#b5a3a8] shrink-0 mt-0.5" />
                      <span className="min-w-0">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <div className="text-xs font-mono uppercase tracking-[0.1em] text-[#6d1b30]">
                  Executive Match
                </div>
                <ul className="space-y-3 text-sm text-[#1b1114] font-medium">
                  {[
                    'Deterministic + semantic evidence on every candidate',
                    'Live SSE Kanban pipeline with committee audit logs',
                    'Interactive equity & total-comp clarity upfront',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#6d1b30] shrink-0 mt-0.5" />
                      <span className="min-w-0">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* =====================================================================
          3. INTERACTIVE WORKBENCH & AUDIENCE SWITCHER
         ===================================================================== */}
      <ScrollReveal className="py-12 sm:py-16">
        <EditorialShowcase />
      </ScrollReveal>

      {/* =====================================================================
          4. CURATED MANDATES INDEX (Editorial Hairline Rows)
         ===================================================================== */}
      <section className="container py-16 sm:py-24">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#6d1b30] mb-3">
                <span className="w-5 h-px bg-[#6d1b30]" />
                04 · Curated Mandates
              </div>
              <h2 className="font-serif-display text-4xl text-[#1b1114] leading-tight">
                Active leadership searches.
              </h2>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6d1b30] hover:text-[#4a0f1f] transition-colors"
            >
              <span>Browse all open mandates</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </ScrollReveal>

        <StaggerGroup className="border-t border-[#e7dedb]">
          {CURATED_MANDATES.map((role) => (
            <StaggerItem key={role.title}>
              <Link
                href="/jobs"
                className="group py-6 border-b border-[#e7dedb] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#f4eeea]/65 px-3 -mx-3 rounded-xl transition-colors active:scale-[0.995]"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-serif-display text-2xl sm:text-3xl text-[#1b1114] group-hover:text-[#6d1b30] transition-colors">
                      {role.title}
                    </span>
                    <span className="text-sm text-[#665157]">{role.company}</span>
                  </div>
                  <div className="text-xs font-mono text-[#8d767d]">{role.location}</div>
                </div>

                <div className="flex items-center gap-3 sm:gap-5 flex-wrap shrink-0">
                  <span className="font-mono text-xs sm:text-sm font-medium text-[#1b1114] tabular-nums">
                    {role.comp}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#6d1b30] bg-[#f7ebee] border border-[#e9d2d8] px-2.5 py-1 rounded-full">
                    {role.fit}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#8d767d] group-hover:translate-x-0.5 group-hover:text-[#6d1b30] transition-transform" />
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* =====================================================================
          5. DEEP BURGUNDY & CHAMPAGNE FINALE
         ===================================================================== */}
      <section className="container pt-4">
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
                Launch a dedicated workspace in minutes, import your requisition criteria, and review
                evidence-ranked executive shortlists with your hiring committee.
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#faf7f2] text-[#2a0711] text-sm font-semibold hover:bg-[#f2dfb6] transition-all duration-150 active:scale-[0.975]"
                >
                  <span>Create Workspace</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#7c3547] text-[#faf7f2] text-sm font-semibold hover:border-[#e3c389] hover:text-[#e3c389] transition-all duration-150 active:scale-[0.975]"
                >
                  <span>View Pricing</span>
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}
