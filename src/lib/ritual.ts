/** The app's side of the opening sequence. The sequence itself is inline in index.html. */
declare global {
  interface Window {
    ritual?: { first: boolean; ready(): void };
  }
}

/**
 * Tells the loader the page can be shown. The first visit also waits for fonts and
 * the opening photograph. Later loads wait only for the app: the loader must never
 * fade in over a page that is already drawn.
 */
export async function announceReady() {
  if (window.ritual?.first) {
    const lead = document.querySelector<HTMLImageElement>('main img[fetchpriority="high"]');
    await Promise.all([document.fonts.ready, lead?.decode().catch(() => {})]);
  }
  window.ritual?.ready();
}

/** Runs the callback once the loader is out of the way; returns a cancel function. */
export function afterRitual(callback: () => void) {
  if (!document.documentElement.hasAttribute('data-ritual')) {
    callback();
    return () => {};
  }
  window.addEventListener('ritual:lift', callback, { once: true });
  return () => window.removeEventListener('ritual:lift', callback);
}
