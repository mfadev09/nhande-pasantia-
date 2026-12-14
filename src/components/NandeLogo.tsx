import React from 'react';

interface NandeLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'color' | 'light';
}

export const NandeLogo: React.FC<NandeLogoProps> = ({
  size = 'md',
  variant = 'color',
}) => {
  const dims =
    size === 'sm'
      ? 'w-9 h-9'
      : size === 'lg'
        ? 'w-14 h-14'
        : size === 'xl'
          ? 'w-16 h-16'
          : 'w-11 h-11';

  return (
    <div className={`inline-flex items-center justify-center rounded-2xl shrink-0 ${dims}`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nandeGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--accent-start)" />
            <stop offset="52%" stopColor="var(--accent-mid)" />
            <stop offset="100%" stopColor="var(--accent-end)" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="14"
          fill={variant === 'light' ? 'rgba(255,255,255,0.18)' : 'url(#nandeGrad)'}
          stroke={variant === 'light' ? 'rgba(255,255,255,0.4)' : 'none'}
          strokeWidth="1.5"
        />
        <path
          d="M15 33V16.5C15 15.6716 15.6716 15 16.5 15H17.6C18.25 15 18.85 15.32 19.2 15.86L28.8 30.14C29.15 30.68 29.75 31 30.4 31H31.5C32.3284 31 33 30.3284 33 29.5V15"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 10.5C21.5 9 26.5 9 28.5 10.5"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
