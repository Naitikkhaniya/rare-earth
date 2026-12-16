/** Line art: icons, lotus and celestial motifs. All decorative. */
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;

const base = (props: P): P => ({
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
  ...props,
});

export const Arrow = (p: P) => (
  <svg {...base({ width: 22, height: 10, viewBox: '0 0 22 10', ...p })}>
    <path d="M0 5h20M16 1l4.5 4L16 9" />
  </svg>
);

export const Chevron = (p: P) => (
  <svg {...base({ width: 10, height: 10, viewBox: '0 0 10 10', strokeWidth: 1.4, ...p })}>
    <path d="M1.5 3.5 5 7l3.5-3.5" />
  </svg>
);

export const Lotus = (p: P) => (
  <svg {...base({ viewBox: '0 0 200 120', ...p })}>
    <path className="ink" pathLength={1} d="M100 12c-18 24-20 56 0 84 20-28 18-60 0-84Z" />
    <path className="ink" pathLength={1} d="M100 96C74 90 56 66 60 32c22 8 36 28 40 52" />
    <path className="ink" pathLength={1} d="M100 96c26-6 44-30 40-64-22 8-36 28-40 52" />
    <path className="ink" pathLength={1} d="M100 96C68 102 38 86 28 54c22-2 42 8 54 22" />
    <path className="ink" pathLength={1} d="M100 96c32 6 62-10 72-42-22-2-42 8-54 22" />
    <path className="ink" pathLength={1} d="M100 96C72 112 36 110 10 86c18-8 40-6 58 2" />
    <path className="ink" pathLength={1} d="M100 96c28 16 64 14 90-10-18-8-40-6-58 2" />
    <path className="ink" pathLength={1} d="M36 112h128" />
  </svg>
);

export const Sun = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <circle cx="24" cy="24" r="9" />
    <circle cx="24" cy="24" r="2" />
    {Array.from({ length: 16 }, (_, i) => (
      <path key={i} d={i % 2 ? 'M24 9v3' : 'M24 3v9'} transform={`rotate(${i * 22.5} 24 24)`} />
    ))}
  </svg>
);

export const Moon = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <path d="M30 5a20 20 0 1 0 13 28A17 17 0 0 1 30 5Z" />
    <path d="M37 11v6M34 14h6" />
  </svg>
);

export const Saturn = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <circle cx="24" cy="24" r="11" />
    <ellipse cx="24" cy="24" rx="22" ry="6.5" transform="rotate(-20 24 24)" />
  </svg>
);

export const IconTradition = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <path d="M24 30c-7 0-14-3-19-3 2 9 9 14 19 14s17-5 19-14c-5 0-12 3-19 3Z" />
    <path d="M24 5c-5 6-7 10-7 14a7 7 0 0 0 14 0c0-4-2-8-7-14Z" />
    <path d="M24 17v13" />
  </svg>
);

export const IconNature = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <path d="M24 44V10" />
    <path d="M24 20c-9 0-14-5-14-13 9 0 14 5 14 13ZM24 30c9 0 14-5 14-13-9 0-14 5-14 13ZM24 40c-8 0-12-4-12-11 8 0 12 4 12 11Z" />
  </svg>
);

export const IconRitual = (p: P) => (
  <svg {...base({ viewBox: '0 0 48 48', ...p })}>
    <path d="M19 6h10M21 6v8M27 6v8" />
    <path d="M15 22c0-4 3-8 6-8h6c3 0 6 4 6 8v17a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3Z" />
    <path d="M15 26h18M15 35h18" />
  </svg>
);

/** Concentric orbits with small celestial bodies: the brand's geometric motif. */
export const Orbits = (p: P) => (
  <svg {...base({ viewBox: '0 0 400 400', strokeWidth: 0.8, ...p })}>
    <circle className="ink" pathLength={1} cx="200" cy="200" r="196" />
    <circle cx="200" cy="200" r="150" strokeDasharray="2 7" />
    <circle className="ink" pathLength={1} cx="200" cy="200" r="104" />
    <path d="M200 4v392M4 200h392" strokeDasharray="1 9" />
    <path className="ink" pathLength={1} d="M200 96 290 252H110ZM200 304 110 148h180Z" />
    <circle className="ink" pathLength={1} cx="200" cy="4" r="4" fill="currentColor" />
    <circle className="ink" pathLength={1} cx="330" cy="125" r="7" />
    <circle className="ink" pathLength={1} cx="96" cy="200" r="3" fill="currentColor" />
  </svg>
);
