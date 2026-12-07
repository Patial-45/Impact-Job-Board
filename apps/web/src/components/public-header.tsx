'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Logo } from '@executive-match/ui';
import { EDITORIAL_EASE } from '@/components/motion-primitives';

const NAV_LINKS = [
  { href: '/#product', label: 'Product' },
  { href: '/#candidates', label: 'For Candidates' },
  { href: '/#employers', label: 'For Employers' },
  { href: '/jobs', label: 'Explore Jobs' },
  { href: '/pricing', label: 'Pricing' },
] as const;

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#090608]/85 backdrop-blur-xl border-b border-white/[0.09]">
      <div className="container h-[76px] flex items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="Executive Match Home"
          className="transition-transform hover:opacity-95 shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <Logo size="md" showText={true} />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8 text-[13px] font-semibold" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[#d4d4d8] hover:text-[#f5d08a] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions + Mobile Toggle */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <Link
            href="/login"
            className="hidden sm:inline-flex text-[13px] font-semibold text-[#e4e4e7] hover:text-[#f5d08a] transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#9e2a47] to-[#6d1b30] hover:from-[#b83254] hover:to-[#821e38] text-white text-[13px] font-semibold border border-[#f5d08a]/25 transition-all active:scale-[0.975]"
          >
            <span>Get Started</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#120d10] border border-white/15 text-[#fafafa] hover:border-[#f5d08a]/50 transition-colors active:scale-95 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="lg:hidden overflow-hidden bg-[#0e090c]/98 border-t border-white/10"
          >
            <nav className="container py-5 flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-3 rounded-xl text-sm font-semibold text-[#e4e4e7] hover:text-[#f5d08a] hover:bg-white/[0.04] transition-colors"
                >
                  {item.label}
                </Link>
              ))}

              <div className="pt-4 mt-2 border-t border-white/10 flex flex-col sm:hidden gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-white/15 text-sm font-semibold text-[#fafafa] hover:border-[#f5d08a]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gradient-to-r from-[#9e2a47] to-[#6d1b30] text-sm font-semibold text-white border border-[#f5d08a]/25"
                >
                  <span>Get Started</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
