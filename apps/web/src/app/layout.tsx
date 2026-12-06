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
