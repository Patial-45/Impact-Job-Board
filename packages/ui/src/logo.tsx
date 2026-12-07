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
          <linearGradient id="emBurgundySeal" x1="12" y1="8" x2="88" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B223D" />
            <stop offset="55%" stopColor="#6D1B30" />
            <stop offset="100%" stopColor="#3B0B18" />
          </linearGradient>
          <linearGradient id="emChampagneGold" x1="28" y1="22" x2="72" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5E5C0" />
            <stop offset="50%" stopColor="#D8B476" />
            <stop offset="100%" stopColor="#B08642" />
          </linearGradient>
        </defs>

        {/* Architectural Rounded Seal */}
        <rect x="6" y="6" width="88" height="88" rx="22" fill="url(#emBurgundySeal)" />
        <rect
          x="7.5"
          y="7.5"
          width="85"
          height="85"
          rx="20.5"
          stroke="rgba(245, 229, 192, 0.28)"
          strokeWidth="1.5"
        />

        {/* Precision Champagne-Gold Diamond & Inner Core */}
        <path
          d="M50 20L76 50L50 80L24 50L50 20Z"
          stroke="url(#emChampagneGold)"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path d="M38 50L50 36L62 50L50 64L38 50Z" fill="url(#emChampagneGold)" />
        <circle cx="50" cy="50" r="4.5" fill="#3B0B18" />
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
          <span className="text-[#f5d08a] ml-1.5 font-extrabold">
            Match
          </span>
        </span>
      )}
    </div>
  );
}
