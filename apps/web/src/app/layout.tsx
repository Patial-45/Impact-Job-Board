import type { Metadata } from 'next';
import { Instrument_Serif, Manrope, Geist_Mono } from 'next/font/google';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif-raw',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans-raw',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono-raw',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Executive Match', template: '%s | Executive Match' },
  description:
    'Evidence-driven executive talent acquisition, structured ATS workflows, and transparent hiring intelligence.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${manrope.variable} ${geistMono.variable}`}
    >
      <body className="antialiased selection:bg-emerald-900/15 selection:text-emerald-950">
        {children}
      </body>
    </html>
  );
}
