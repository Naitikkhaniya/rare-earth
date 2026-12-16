import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from './Art';
import { Lines, Reveal } from './Motion';

export { Reveal };

export function ArrowLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`link-arrow ${className}`}>
      {children}
      <Arrow />
    </Link>
  );
}

/** Marks bracketed, not-yet-supplied content. */
export function Placeholder({ children }: { children: ReactNode }) {
  return <span className="placeholder">{children}</span>;
}

export function SectionHeading({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
      <Lines className="display-lg" lines={[title]} />
    </div>
  );
}

/** Opening block shared by the interior pages. `title` may be split into authored lines. */
export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string | string[]; children?: ReactNode }) {
  return (
    <header className="shell pt-36 pb-12 text-center md:pt-48 md:pb-20">
      <Reveal>
        <p className="eyebrow mb-6">{eyebrow}</p>
      </Reveal>
      <Lines as="h1" className="display-xl mx-auto max-w-4xl" lines={[title].flat()} />
      {children && (
        <Reveal delay={260}>
          <p className="lede mx-auto mt-6 max-w-xl">{children}</p>
        </Reveal>
      )}
    </header>
  );
}
