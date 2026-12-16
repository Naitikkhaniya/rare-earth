import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../data/site';
import { Placeholder } from './Basics';

const nav = [
  ['/', 'Home'],
  ['/shop', 'Shop'],
  ['/about', 'About Us'],
  ['/founder', 'Meet the Founder'],
  ['/contact', 'Contact'],
];
const care = [
  ['/shipping-returns', 'Shipping & Returns'],
  ['/privacy-policy', 'Privacy Policy'],
  ['/terms', 'Terms of Service'],
];

function LinkRow({ label, links, className = '' }: { label: string; links: string[][]; className?: string }) {
  return (
    <nav aria-label={label}>
      <ul className={`flex flex-wrap gap-x-7 gap-y-3 ${className}`}>
        {links.map(([to, text]) => (
          <li key={to}>
            <Link to={to} className="underline-hover">{text}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const { email, instagram } = site.contact;
  return (
    <footer className="on-dark bg-mahogany text-ivory">
      <div className="shell py-12 md:py-16">
        <div className="flex flex-col gap-9 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-display text-2xl leading-tight font-semibold tracking-[0.18em] uppercase">Rare Earth Elements</p>
            <p className="mt-2 font-display text-lg text-blush italic">{site.philosophy}</p>
          </div>
          <LinkRow label="Explore" links={nav} className="text-sm" />
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-gold/35 pt-7 text-sm lg:flex-row lg:justify-between">
          <LinkRow label="Customer care" links={care} className="text-ivory/85" />
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            <li>
              {email ? <a href={`mailto:${email}`} className="underline-hover">{email}</a> : <Placeholder>[Contact email to be confirmed]</Placeholder>}
            </li>
            <li>
              {instagram ? (
                <a href={instagram} className="underline-hover" target="_blank" rel="noreferrer">Instagram</a>
              ) : (
                <Placeholder>[Instagram link to be confirmed]</Placeholder>
              )}
            </li>
          </ul>
        </div>

        <div className="mt-9 flex flex-col gap-2 text-xs text-ivory/70 md:flex-row md:justify-between md:pr-20">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>Design preview. Products, imagery and bracketed text are sample placeholders.</p>
        </div>
      </div>
    </footer>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => {
        window.scrollTo({ top: 0 });
        document.getElementById('main')?.focus({ preventScroll: true });
      }}
      className={`fixed right-4 bottom-4 z-30 grid h-12 w-12 cursor-pointer place-items-center border border-gold bg-parchment text-mahogany transition-all duration-300 hover:bg-mahogany hover:text-ivory md:right-7 md:bottom-7 ${
        show ? 'visible opacity-100' : 'invisible translate-y-3 opacity-0'
      }`}
    >
      <svg width="14" height="18" viewBox="0 0 14 18" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <path d="M7 17V1M1 7l6-6 6 6" />
      </svg>
    </button>
  );
}
