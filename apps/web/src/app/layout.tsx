import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const instrumentSerif = localFont({
  src: [
    { path: './fonts/instrument-serif-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/instrument-serif-400-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-serif-raw',
  display: 'swap',
});

const manrope = localFont({
  src: './fonts/manrope-var.woff2',
  weight: '200 800',
  style: 'normal',
  variable: '--font-sans-raw',
  display: 'swap',
});

const geistMono = localFont({
  src: './fonts/geist-mono-var.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--font-mono-raw',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://impact-job-board.vercel.app'),
  title: { default: 'Executive Match · Evidence-Driven Executive Search', template: '%s | Executive Match' },
  description:
    'Evidence-driven executive talent acquisition, structured ATS workflows, and transparent hiring intelligence.',
  openGraph: {
    type: 'website',
    title: 'Executive Match · Evidence-Driven Executive Search',
    description:
      'Discover vetted leadership mandates with transparent compensation bands, live committee pipelines, and explainable match evidence.',
    images: [{ url: '/images/hero-boardroom.jpg', width: 1408, height: 768, alt: 'Executive Match Studio' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Executive Match · Evidence-Driven Executive Search',
    description:
      'Evidence-driven executive talent acquisition, structured ATS workflows, and transparent hiring intelligence.',
    images: ['/images/hero-boardroom.jpg'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${manrope.variable} ${geistMono.variable}`}
    >
      <body className="antialiased bg-[#090608] text-[#fafafa] selection:bg-[#9e2a47]/35 selection:text-[#f5d08a]">
        {children}
      </body>
    </html>
  );
}
