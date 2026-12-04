/**
 * SCROLL HELPER UTILITY
 * Ensures every tab, modal, and page always loads from the very TOP (scrollTop = 0).
 */

export function scrollToTop(container?: HTMLElement | null): void {
  try {
    // 1. Reset Window & Document Root Scroll
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
    if (typeof document !== 'undefined') {
      if (document.documentElement) {
        document.documentElement.scrollTop = 0;
      }
      if (document.body) {
        document.body.scrollTop = 0;
      }
    }

    // 2. Reset Container Scroll if provided
    if (container) {
      container.scrollTop = 0;
    }
  } catch (e) {
    // Graceful fallback
  }
}
