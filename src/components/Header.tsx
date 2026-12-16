import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { categories } from '../data/categories';
import { Chevron, Lotus } from './Art';

const links = [
  { to: '/about', label: 'Our Philosophy' },
  { to: '/founder', label: 'Meet the Founder' },
  { to: '/contact', label: 'Contact' },
];

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display leading-none font-semibold whitespace-nowrap uppercase ${className}`}>
      <span className="tracking-[0.2em]">Rare Earth</span>
      <span className="mt-1.5 block text-[0.5em] font-bold tracking-[0.62em] text-moss">Elements</span>
    </span>
  );
}

function ShopMenu() {
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();
  const root = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const hover = (event: { pointerType: string }, inside: boolean) => {
    if (event.pointerType !== 'mouse') return;
    hovering.current = inside;
    setOpen(inside);
  };

  useEffect(() => setOpen(false), [pathname, search]);

  return (
    <div
      ref={root}
      className="relative flex items-center"
      onPointerEnter={(e) => hover(e, true)}
      onPointerLeave={(e) => hover(e, false)}
      onBlur={(e) => !root.current?.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          root.current?.querySelector('button')?.focus();
        }
      }}
    >
      <NavLink to="/shop" className="underline-hover py-2">
        Shop
      </NavLink>
      <button
        type="button"
        className="grid h-9 w-7 cursor-pointer place-items-center"
        aria-expanded={open}
        aria-controls="shop-menu"
        aria-label="Show product categories"
        // A mouse click must not undo the menu that hovering just opened.
        onClick={(e) => setOpen((v) => (hovering.current && e.detail > 0 ? true : !v))}
      >
        <Chevron className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <div
        id="shop-menu"
        className={`absolute top-full left-1/2 w-76 -translate-x-1/2 pt-4 transition-all duration-300 ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'
        }`}
      >
        <ul className="border border-gold/50 bg-parchment py-3 shadow-[0_24px_50px_-28px_rgba(59,27,20,0.45)]">
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                to={`/shop?category=${c.id}`}
                onClick={() => setOpen(false)}
                className="block px-6 py-2.5 font-display text-xl font-medium tracking-normal normal-case transition-colors hover:bg-blush/45"
              >
                {c.name}
              </Link>
            </li>
          ))}
          <li className="mx-6 mt-2 border-t border-gold/40 pt-3 pb-1">
            <Link to="/shop" onClick={() => setOpen(false)} className="underline-hover text-[0.625rem]">
              View the whole collection
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const item = 'block border-b border-gold/30 py-3 font-display text-[1.75rem] leading-tight';

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-label="Menu"
      onClose={onClose}
      onClick={(e) => {
        // Close on a backdrop tap or on following any link.
        if (e.target === ref.current || (e.target as HTMLElement).closest('a')) onClose();
      }}
    >
      <div className="flex h-full flex-col overflow-y-auto px-7 pt-5 pb-8">
        <div className="mb-6 flex items-center justify-between">
          <Wordmark className="text-lg" />
          <button type="button" onClick={onClose} className="grid h-11 w-11 cursor-pointer place-items-center" aria-label="Close menu">
            <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M3 3l14 14M17 3 3 17" />
            </svg>
          </button>
        </div>
        <nav aria-label="Mobile">
          <NavLink to="/" className={item}>Home</NavLink>
          <details className="group border-b border-gold/30">
            <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-display text-[1.75rem] leading-tight [&::-webkit-details-marker]:hidden">
              Shop
              <Chevron width={14} height={14} className="transition-transform group-open:rotate-180" />
            </summary>
            <ul className="pb-3 pl-3">
              <li><Link to="/shop" className="block py-2.5 text-sm font-bold">All products</Link></li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link to={`/shop?category=${c.id}`} className="block py-2.5 text-sm">{c.name}</Link>
                </li>
              ))}
            </ul>
          </details>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={item}>{l.label}</NavLink>
          ))}
        </nav>
        <Link to="/consultation" className="btn btn-primary mt-8">Consult with the Founder</Link>
        <Lotus className="mx-auto mt-auto w-32 shrink-0 pt-8 text-gold" />
      </div>
    </dialog>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const { pathname, search } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenu(false), [pathname, search]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-500 ${
        scrolled
          ? 'border-gold/35 bg-ivory shadow-[0_12px_30px_-24px_rgba(59,27,20,0.5)]'
          : 'border-transparent bg-linear-to-b from-ivory/85 to-ivory/0 bg-origin-border'
      }`}
    >
      <div className={`mx-auto flex max-w-[96rem] items-center justify-between gap-6 px-5 transition-[height] duration-500 md:px-10 ${scrolled ? 'h-18' : 'h-20 md:h-24'}`}>
        <Link to="/" aria-label="Rare Earth Elements, home">
          <Wordmark className="text-[1.05rem] sm:text-[1.3rem]" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 text-[0.6875rem] font-bold tracking-[0.18em] uppercase nav:flex">
          <NavLink to="/" className="underline-hover py-2">Home</NavLink>
          <ShopMenu />
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className="underline-hover py-2 whitespace-nowrap">{l.label}</NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/consultation" className="btn btn-primary hidden min-h-11! px-5! py-2! tracking-[0.14em]! whitespace-nowrap md:inline-flex">
            Consult with the Founder
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 cursor-pointer place-items-center nav:hidden"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menu}
            onClick={() => setMenu(true)}
          >
            <svg width="26" height="14" viewBox="0 0 26 14" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M0 1h26M6 7h20M0 13h26" />
            </svg>
          </button>
        </div>
      </div>
      <MobileMenu open={menu} onClose={() => setMenu(false)} />
    </header>
  );
}
