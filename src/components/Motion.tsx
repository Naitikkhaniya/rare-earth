/** Reveal primitives. All use transform, opacity or clip-path and play once. */
import type { ElementType, ReactNode } from 'react';
import { useInView } from '../lib/motion';

const state = (visible: boolean) => (visible ? 'is-visible' : '');

/** Fades content up once as it enters the viewport. */
export function Reveal({
  as: Tag = 'div',
  className = '',
  delay = 0,
  children,
}: {
  as?: ElementType;
  className?: string;
  delay?: number;
  children: ReactNode;
}) {
  const [ref, visible] = useInView<HTMLElement>();
  return (
    <Tag ref={ref} data-inview="" className={`reveal ${state(visible)} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/** A heading whose authored lines rise into view one after another. */
export function Lines({
  as: Tag = 'h2',
  lines,
  className = '',
  delay = 0,
  id,
}: {
  as?: ElementType;
  lines: ReactNode[];
  className?: string;
  delay?: number;
  id?: string;
}) {
  const [ref, visible] = useInView<HTMLElement>();
  return (
    <Tag ref={ref} id={id} data-inview="" className={`lines ${state(visible)} ${className}`}>
      {lines.map((line, i) => (
        <span key={i}>
          <span className="line-mask">
            <span className="line" style={{ transitionDelay: `${delay + i * 130}ms` }}>{line}</span>
          </span>{' '}
        </span>
      ))}
    </Tag>
  );
}

/** Uncovers an image with a soft clipping mask while it settles from a slight zoom. */
export function Unveil({ className = '', delay = 0, children }: { className?: string; delay?: number; children: ReactNode }) {
  const [ref, visible] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} data-inview="" className={`unveil ${state(visible)} ${className}`}>
      <div className="unveil-mask" style={{ transitionDelay: `${delay}ms` }}>{children}</div>
    </div>
  );
}

/** Draws the fine lines of any SVG inside it. */
export function Draw({ className = '', children }: { className?: string; children: ReactNode }) {
  const [ref, visible] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} data-inview="" aria-hidden="true" className={`draw ${state(visible)} ${className}`}>
      {children}
    </div>
  );
}

/** A hairline divider that extends from the left. */
export function Rule({ className = '' }: { className?: string }) {
  const [ref, visible] = useInView<HTMLDivElement>();
  return <div ref={ref} data-inview="" aria-hidden="true" className={`rule ${state(visible)} ${className}`} />;
}
