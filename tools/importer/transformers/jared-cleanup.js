/* eslint-disable */
/* global WebImporter */

/**
 * Transformer for Jared website cleanup
 * Purpose: Remove modals, overlays, and non-content elements
 * Applies to: www.jared.com (all templates)
 * Generated: 2026-01-22
 *
 * SELECTORS EXTRACTED FROM:
 * - Captured DOM during migration workflow
 * - Cleaned HTML from page scraping
 */

const TransformHook = {
  beforeTransform: 'beforeTransform',
  afterTransform: 'afterTransform'
};

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    // Remove modal and overlay elements
    // EXTRACTED: Found in captured DOM
    WebImporter.DOMUtils.remove(element, [
      '.modal-gray-wrapper',
      '.page-overlay',
      '.hide-page-overlay',
      '[class*="modal"]',
      '[class*="overlay"]'
    ]);

    // Remove search modal
    // EXTRACTED: Found <app-signet-search-modal class="gbapi-global-searchBox">
    WebImporter.DOMUtils.remove(element, [
      'app-signet-search-modal',
      '.gbapi-global-searchBox'
    ]);

    // Remove promotional banners
    // EXTRACTED: Found <app-custom-simple-banner> in captured DOM
    WebImporter.DOMUtils.remove(element, [
      'app-custom-simple-banner',
      '.simple-banner-component',
      '.stickyBottomBanner',
      '.HeaderBanner'
    ]);

    // Remove chat and support widgets
    // EXTRACTED: Found virtual sales service elements in captured DOM
    WebImporter.DOMUtils.remove(element, [
      '[class*="chat"]',
      '[class*="virtual-sales"]',
      '#attentive_creative'
    ]);

    // Re-enable scrolling if blocked by modal
    if (element.style && element.style.overflow === 'hidden') {
      element.setAttribute('style', 'overflow: scroll;');
    }
  }

  if (hookName === TransformHook.afterTransform) {
    // Clean up tracking and analytics
    WebImporter.DOMUtils.remove(element, [
      'iframe',
      'link',
      'noscript',
      'script',
      '[class*="tracking"]',
      '[class*="analytics"]'
    ]);

    // Remove empty elements
    const emptyDivs = element.querySelectorAll('div:empty');
    emptyDivs.forEach(div => div.remove());
  }
}
