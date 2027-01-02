/**
 * SCROLL HELPER UTILITY
 * Ensures every tab, modal, and page always loads from the very TOP (scrollTop = 0).
 */

export function scrollToTop(container?: HTMLElement | null): void {
  try {
    // Chromium scrollTo already resets the root scroller. Avoid redundant layout flushes.
    if (typeof window !== 'undefined' && (window.scrollY || window.scrollX)) {
      window.scrollTo(0, 0);
    }

    const scroller = container ?? document.querySelector<HTMLElement>(
      '.aastha-canvas-bg > main > div[aria-hidden="false"]'
    );
    if (scroller && scroller.scrollTop !== 0) scroller.scrollTop = 0;
  } catch (e) {
    // Graceful fallback
  }
}
