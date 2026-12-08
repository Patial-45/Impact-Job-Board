'use client';

import React from 'react';

export interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export function LogoMark({ size = 'md', className = '' }: { size?: LogoProps['size']; className?: string }) {
  const pixelSize = size === 'sm' ? 28 : size === 'md' ? 36 : size === 'lg' ? 48 : 64;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-200 ease-out hover:scale-105 active:scale-95 ${className}`}
      style={{ width: pixelSize, height: pixelSize }}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="emApexAccent" x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5D08A" />
            <stop offset="55%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#9E2A47" />
          </linearGradient>
        </defs>

        {/* Apex Compass Seal */}
        <rect x="6" y="6" width="88" height="88" rx="22" fill="#0D070A" stroke="#9E2A47" strokeWidth="3" />
        <path d="M50 18L76 68L50 55L24 68L50 18Z" fill="url(#emApexAccent)" />
        <path d="M50 55L64 78H36L50 55Z" fill="#FAFAFA" />
      </svg>
    </div>
  );
}

export function Logo({ size = 'md', showText = true, className = '' }: LogoProps) {
  const textClass =
    size === 'sm'
      ? 'text-sm'
      : size === 'md'
        ? 'text-base'
        : size === 'lg'
          ? 'text-xl'
          : 'text-2xl';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none min-w-0 ${className}`}>
      <LogoMark size={size} />
      {showText && (
        <span className={`font-semibold tracking-tight text-[var(--ink)] flex items-baseline whitespace-nowrap ${textClass}`}>
          <span>Executive</span>
          <span className="text-[#f5d08a] ml-1.5 font-extrabold">Match</span>
        </span>
      )}
    </div>
  );
}
