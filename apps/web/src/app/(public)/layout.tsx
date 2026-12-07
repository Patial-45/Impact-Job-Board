import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@executive-match/ui';
import { ScrollProgressBar } from '@/components/motion-primitives';
import { PublicHeader } from '@/components/public-header';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ScrollProgressBar />
      <PublicHeader />

      {children}

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Link href="/" aria-label="Executive Match Home" className="transition-transform hover:opacity-95">
              <Logo size="sm" showText={true} />
            </Link>
            <p className="footer-tagline">
              Evidence-driven talent matching and structured hiring workflows. Built for clarity, transparency, and human decisions.
            </p>
            <small className="footer-copy">© {new Date().getFullYear()} Executive Match. All rights reserved.</small>
          </div>

          <div className="footer-col">
            <h4>Product</h4>
            <nav aria-label="Product navigation">
              <Link href="/jobs">Discover Roles</Link>
              <Link href="/#candidates">Candidate Profiles</Link>
              <Link href="/#employers">Hiring Workspace</Link>
              <Link href="/pricing">Workspace Pricing</Link>
            </nav>
          </div>

          <div className="footer-col">
            <h4>Workflows</h4>
            <nav aria-label="Workflows navigation">
              <Link href="/#matching">Evidence Matching</Link>
              <Link href="/#features">ATS Pipeline</Link>
              <Link href="/#features">Structured Scoring</Link>
              <Link href="/#features">Collaborative Review</Link>
            </nav>
          </div>

          <div className="footer-col">
            <h4>Company & Trust</h4>
            <nav aria-label="Company navigation">
              <Link href="/about">About Us</Link>
              <Link href="/login">Platform Access</Link>
              <span className="footer-legal-note">Privacy First · Tenant Isolated</span>
            </nav>
          </div>
        </div>
      </footer>
    </>
  );
}
