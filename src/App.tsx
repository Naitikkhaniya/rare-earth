import { useEffect, useLayoutEffect, useRef } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { BackToTop } from './components/Footer';
import Footer from './components/Footer';
import Header from './components/Header';
import { site } from './data/site';
import { getProduct } from './data/products';
import { announceReady } from './lib/ritual';
import About from './pages/About';
import Consultation from './pages/Consultation';
import Contact from './pages/Contact';
import Founder from './pages/Founder';
import Home from './pages/Home';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';
import Product from './pages/Product';
import Shop from './pages/Shop';

const titles: Record<string, string> = {
  '/shop': 'Shop',
  '/about': 'About Us',
  '/founder': 'Meet the Founder',
  '/consultation': 'Guided Consultation',
  '/contact': 'Contact',
  '/shipping-returns': 'Shipping & Returns',
  '/privacy-policy': 'Privacy Policy',
  '/terms': 'Terms of Service',
};

/** New pages start at the top; Back/Forward keep the browser's position. */
function useRouteEffects() {
  const { pathname, hash } = useLocation();
  const action = useNavigationType();
  const first = useRef(true);

  useLayoutEffect(() => {
    if (action !== 'POP' && !hash) window.scrollTo({ top: 0, behavior: 'instant' });
    if (first.current) first.current = false;
    else document.getElementById('main')?.focus({ preventScroll: true });
    // Only a change of page should move the reader, not a change of filters.
  }, [pathname]);

  useEffect(() => {
    const product = pathname.startsWith('/products/') ? getProduct(pathname.split('/')[2]) : undefined;
    const title = product?.name ?? titles[pathname];
    document.title = title ? `${title} | ${site.name}` : `${site.name} | ${site.philosophy}`;
  }, [pathname]);
}

export default function App() {
  useRouteEffects();
  useEffect(() => void announceReady(), []);
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="sr-only z-50 bg-mahogany px-5 py-3 text-ivory focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <div key={pathname} className="page-in">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/products/:slug" element={<Product />} />
          <Route path="/about" element={<About />} />
          <Route path="/founder" element={<Founder />} />
          <Route path="/consultation" element={<Consultation />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/shipping-returns" element={<Legal policy="shipping" />} />
          <Route path="/privacy-policy" element={<Legal policy="privacy" />} />
          <Route path="/terms" element={<Legal policy="terms" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </div>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
