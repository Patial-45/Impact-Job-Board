import Link from 'next/link';
import { ArrowUpRight, Check, ChevronRight, Minus, ShieldCheck } from 'lucide-react';
import { InteractiveHero3D } from '@/components/interactive-hero-3d';
import { EditorialShowcase } from '@/components/editorial-showcase';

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
          1. EDITORIAL HERO
         ===================================================================== */}
      <section className="container pt-10 sm:pt-16 pb-20 sm:pb-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#1f5b46] bg-[#eef5f1] border border-[#d6e7dd] px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1f5b46]" />
              <span>01 · Evidence-Driven Executive Search</span>
            </div>

            <h1 className="font-serif-display text-display-xl text-[#141e1a] text-balance">
              Hire for proven <em className="italic text-[#1f5b46]">signal</em>, not resume noise.
            </h1>

            <p className="text-base sm:text-lg text-[#4c5b54] leading-relaxed max-w-xl">
              Executive Match brings hiring committees and senior leaders into one calm,
              transparent workspace—where every shortlist is backed by explainable competency
              evidence, structured rubrics, and real-time pipeline clarity.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#141e1a] text-[#f8f7f3] text-sm font-semibold hover:bg-[#1f5b46] transition-colors duration-150 active:scale-[0.975]"
              >
                <span>Start a Search</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#fefdfb] text-[#141e1a] border border-[#d8d4ca] text-sm font-semibold hover:border-[#141e1a] transition-colors duration-150 active:scale-[0.975]"
              >
                <span>Explore Open Roles</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="pt-5 border-t border-[#e6e3da] grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#141e1a] tabular-nums">
                  72 hrs
                </div>
                <div className="text-xs text-[#6a7771] mt-0.5">Median shortlist</div>
              </div>
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#1f5b46] tabular-nums">
                  100%
                </div>
                <div className="text-xs text-[#6a7771] mt-0.5">Explainable scores</div>
              </div>
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#141e1a] tabular-nums">
                  Tenant
                </div>
                <div className="text-xs text-[#6a7771] mt-0.5">Isolated workspaces</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <InteractiveHero3D />
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. QUIET EDITORIAL THESIS (#product)
         ===================================================================== */}
      <section id="product" className="container py-16 sm:py-24 border-t border-[#e6e3da] scroll-mt-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6a7771] mb-3">
              Why Traditional Search Breaks
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#141e1a] leading-[1.12] tracking-[-0.02em]">
              Executive hiring fails when signal is buried under keyword theater.
            </h2>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="text-xs font-mono uppercase tracking-[0.1em] text-[#73817a]">
                Legacy Recruiting
              </div>
              <ul className="space-y-3 text-sm text-[#55635c]">
                {[
                  'Opaque black-box match scores with zero rationale',
                  'Fragmented spreadsheets and stale email threads',
                  'Vague compensation ranges hidden until final round',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Minus className="w-4 h-4 text-[#9ea8a3] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <div className="text-xs font-mono uppercase tracking-[0.1em] text-[#1f5b46]">
                Executive Match
              </div>
              <ul className="space-y-3 text-sm text-[#141e1a] font-medium">
                {[
                  'Deterministic + semantic evidence on every candidate',
                  'Live SSE Kanban pipeline with committee audit logs',
                  'Interactive equity & total-comp clarity upfront',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1f5b46] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. INTERACTIVE WORKBENCH & AUDIENCE SWITCHER
         ===================================================================== */}
      <div className="py-12 sm:py-16">
        <EditorialShowcase />
      </div>

      {/* =====================================================================
          4. CURATED MANDATES INDEX (Editorial Hairline Rows)
         ===================================================================== */}
      <section className="container py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#1f5b46] mb-3">
              <span className="w-5 h-px bg-[#1f5b46]" />
              04 · Curated Mandates
            </div>
            <h2 className="font-serif-display text-4xl text-[#141e1a] leading-tight">
              Active leadership searches.
            </h2>
          </div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f5b46] hover:text-[#141e1a] transition-colors"
          >
            <span>Browse all open mandates</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="border-t border-[#e2dfd7]">
          {CURATED_MANDATES.map((role) => (
            <Link
              key={role.title}
              href="/jobs"
              className="group py-6 border-b border-[#e2dfd7] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#f3f1eb]/60 px-3 -mx-3 rounded-xl transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-serif-display text-2xl sm:text-3xl text-[#141e1a] group-hover:text-[#1f5b46] transition-colors">
                    {role.title}
                  </span>
                  <span className="text-sm text-[#4c5b54]">{role.company}</span>
                </div>
                <div className="text-xs font-mono text-[#6a7771]">{role.location}</div>
              </div>

              <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
                <span className="font-mono text-xs sm:text-sm font-medium text-[#141e1a] tabular-nums">
                  {role.comp}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#1f5b46] bg-[#eef5f1] border border-[#d6e7dd] px-2.5 py-1 rounded-full">
                  {role.fit}
                </span>
                <ChevronRight className="w-4 h-4 text-[#6a7771] group-hover:translate-x-0.5 group-hover:text-[#141e1a] transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================================
          5. DARK FOREST OBSIDIAN FINALE
         ===================================================================== */}
      <section className="container pt-4">
        <div className="rounded-[28px] bg-[#111c18] text-[#f8f7f3] px-7 sm:px-14 py-14 sm:py-20 relative overflow-hidden">
          <div className="max-w-2xl space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#9ec7b5]">
              <ShieldCheck className="w-4 h-4" />
              <span>Enterprise Ready · Tenant Isolated</span>
            </div>
            <h2 className="font-serif-display text-4xl sm:text-6xl leading-[1.06] tracking-[-0.025em] text-balance">
              Run your next leadership search with <em className="italic text-[#9ec7b5]">total</em> clarity.
            </h2>
            <p className="text-base text-[#c4d1cb] leading-relaxed max-w-xl">
              Launch a dedicated workspace in minutes, import your requisition criteria, and review
              evidence-ranked executive shortlists with your hiring committee.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#f8f7f3] text-[#111c18] text-sm font-semibold hover:bg-[#e3ece7] transition-colors active:scale-[0.975]"
              >
                <span>Create Workspace</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#354c42] text-[#f8f7f3] text-sm font-semibold hover:border-[#9ec7b5] transition-colors active:scale-[0.975]"
              >
                <span>View Pricing</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
