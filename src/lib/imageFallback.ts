const FALLBACK = '/placeholder.svg';

/**
 * A photograph that fails to load shows the brand placeholder, never a broken
 * icon. Decorative overlays (empty alt, such as the card hover view) are hidden
 * so the main photograph underneath stays visible.
 */
export function installImageFallback() {
  // Image errors do not bubble, so listen during the capture phase.
  document.addEventListener(
    'error',
    (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || image.dataset.failed) return;
      image.dataset.failed = image.getAttribute('src') ?? 'unknown';
      image.parentElement?.querySelectorAll(':scope > source').forEach((source) => source.remove());
      if (image.alt === '') image.style.display = 'none';
      else image.src = FALLBACK;
    },
    true,
  );
}
