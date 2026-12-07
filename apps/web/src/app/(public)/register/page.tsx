import type { Metadata } from 'next';
import { ShieldCheck, UserCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import { LogoMark } from '@executive-match/ui';
import { AuthForm } from '@/components/auth-form';
import { ScrollReveal, StaggerGroup, StaggerItem } from '@/components/motion-primitives';

export const metadata: Metadata = { title: 'Create an account · Executive Match' };

export default function RegisterPage() {
  return (
    <main className="min-h-[calc(100dvh-86px)] flex items-center justify-center p-4 sm:p-6 lg:p-10 relative overflow-x-clip">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left Form Panel */}
        <ScrollReveal className="lg:col-span-6 flex">
          <section className="w-full rounded-3xl p-7 sm:p-10 bg-[#120d10] border border-white/10 shadow-[0_18px_42px_-16px_rgba(27,17,20,0.08)] flex flex-col justify-center">
            <div className="mb-7">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#f5d08a] bg-[#2a141b] px-3 py-1 rounded-full border border-[#9e2a47]/40 inline-block mb-3">
                Get Started
              </span>
              <h1 className="font-serif-display text-3xl sm:text-4xl text-white tracking-[-0.025em] leading-tight">
                Make your <em className="italic text-[#f5d08a]">next</em> leadership move.
              </h1>
              <p className="text-sm text-[#d4d4d8] mt-2 leading-relaxed">
                Create an account to join the Executive Match network or launch a hiring workspace.
              </p>
            </div>

            <AuthForm mode="register" />
          </section>
        </ScrollReveal>

        {/* Right Deep Burgundy Showcase Aside */}
        <ScrollReveal delay={0.08} className="lg:col-span-6 flex">
          <aside className="w-full rounded-3xl p-7 sm:p-10 bg-gradient-to-br from-[#3b0b18] via-[#2a0711] to-[#17050a] text-[#faf7f2] shadow-[0_24px_54px_-14px_rgba(59,11,24,0.35)] relative overflow-hidden flex flex-col justify-between min-h-[460px]">
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#b88b4a]/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-[#8f2842]/25 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-7">
                <div className="p-1.5 rounded-xl bg-white/10 border border-[#f2dfb6]/25">
                  <LogoMark size="md" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm tracking-wide text-[#faf7f2] uppercase">
                    Executive Match
                  </div>
                  <div className="text-[11px] font-mono text-[#e3c389]">
                    Career Narrative &amp; Evidence
                  </div>
                </div>
              </div>

              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#faf7f2] leading-snug mb-3">
                A better match begins with <em className="italic text-[#e3c389]">structured</em> context.
              </h2>
              <p className="text-[#e7d8dc]/85 text-xs sm:text-sm leading-relaxed mb-7">
                Build your executive profile with verified engineering scale, leadership scope, and career
                trajectories. Be ready when tier-one companies evaluate candidates.
              </p>

              <StaggerGroup className="space-y-2.5">
                {[
                  { icon: UserCheck, text: 'Structured professional dossier with verified taxonomy' },
                  { icon: Sparkles, text: 'Transparent match explanations before applying' },
                  { icon: ShieldCheck, text: 'Granular privacy controls & search visibility toggle' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <StaggerItem key={item.text}>
                      <div className="flex items-center gap-3 text-xs text-[#f7ebee] bg-white/[0.06] border border-white/10 p-3 rounded-xl">
                        <Icon className="w-4 h-4 text-[#e3c389] shrink-0" />
                        <span className="min-w-0">{item.text}</span>
                      </div>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>

            <div className="relative z-10 pt-6 border-t border-white/10 mt-6 flex items-center justify-between text-xs text-[#e3c389]/90 font-mono">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#e3c389]" />
                Private &amp; Secure By Default
              </span>
              <span>Free for Candidates</span>
            </div>
          </aside>
        </ScrollReveal>
      </div>
    </main>
  );
}
