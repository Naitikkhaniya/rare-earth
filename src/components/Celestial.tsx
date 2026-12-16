/**
 * Astronomical-notebook drawings of the Sun, Moon and Saturn.
 * Solid strokes carry className="ink" pathLength={1} so they can be drawn on; dashed guides do not.
 */
import type { SVGProps } from 'react';

function Plate({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 320 320" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" aria-hidden="true" focusable="false" {...props}>
      <path d="M160 4v312M4 160h312" strokeDasharray="1 8" />
      <circle cx="160" cy="160" r="150" className="ink" pathLength={1} />
      {Array.from({ length: 72 }, (_, i) => (
        <path key={i} d={i % 6 ? 'M160 10v5' : 'M160 10v11'} transform={`rotate(${i * 5} 160 160)`} strokeWidth="0.6" />
      ))}
      {children}
    </svg>
  );
}

export function SunPlate(props: SVGProps<SVGSVGElement>) {
  return (
    <Plate {...props}>
      <circle cx="160" cy="160" r="46" className="ink" pathLength={1} />
      <circle cx="160" cy="160" r="38" className="ink" pathLength={1} />
      <circle cx="160" cy="160" r="3.5" fill="currentColor" />
      {Array.from({ length: 24 }, (_, i) => (
        <path key={i} d={i % 2 ? 'M160 104V88' : 'M160 104V68'} transform={`rotate(${i * 15} 160 160)`} className="ink" pathLength={1} />
      ))}
      <circle cx="160" cy="160" r="112" strokeDasharray="2 6" />
      <path d="M160 48 257 216H63Z" className="ink" pathLength={1} strokeWidth="0.6" />
      <circle cx="257" cy="216" r="5" className="ink" pathLength={1} />
    </Plate>
  );
}

export function MoonPlate(props: SVGProps<SVGSVGElement>) {
  return (
    <Plate {...props}>
      <path d="M176 94a70 70 0 1 0 50 112 58 58 0 0 1-50-112Z" className="ink" pathLength={1} />
      <circle cx="160" cy="160" r="112" strokeDasharray="2 6" />
      <path d="M40 176C74 62 246 62 280 176" className="ink" pathLength={1} strokeWidth="0.6" />
      {[
        [56, 139],
        [96, 101],
        [160, 88],
        [224, 101],
        [264, 139],
      ].map(([x, y], i) => (
        <g key={x}>
          <circle cx={x} cy={y} r="8" className="ink" pathLength={1} />
          {/* Waxing through full to waning. */}
          {i === 2 ? (
            <circle cx={x} cy={y} r="4.5" fill="currentColor" />
          ) : (
            <path d={`M${x} ${y - 8}a8 8 0 0 ${i < 2 ? 1 : 0} 0 16a${i % 2 ? 3 : 8} 8 0 0 ${i < 2 ? (i % 2 ? 0 : 1) : i % 2 ? 1 : 0} 0-16Z`} fill="currentColor" stroke="none" />
          )}
        </g>
      ))}
      <path d="M222 236v12M216 242h12M84 222v8M80 226h8" className="ink" pathLength={1} />
    </Plate>
  );
}

export function SaturnPlate(props: SVGProps<SVGSVGElement>) {
  return (
    <Plate {...props}>
      <circle cx="160" cy="160" r="44" className="ink" pathLength={1} />
      <path d="M122 140c26 8 50 8 76 0M118 172c28 10 56 10 84 0" className="ink" pathLength={1} strokeWidth="0.6" />
      <ellipse cx="160" cy="160" rx="96" ry="25" transform="rotate(-20 160 160)" className="ink" pathLength={1} />
      <ellipse cx="160" cy="160" rx="78" ry="19" transform="rotate(-20 160 160)" className="ink" pathLength={1} />
      <ellipse cx="160" cy="160" rx="132" ry="52" transform="rotate(-20 160 160)" strokeDasharray="2 6" />
      <path d="M160 40 264 220H56ZM160 280 56 100h208Z" className="ink" pathLength={1} strokeWidth="0.45" />
      <circle cx="284" cy="115" r="5" fill="currentColor" />
    </Plate>
  );
}
