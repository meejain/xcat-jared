/* eslint-disable */
/* global WebImporter */

/**
 * Parser for accordion-product block
 *
 * Source: https://www.jared.com product detail pages
 * Base Block: accordion
 *
 * Block Structure:
 * - Row 1: Block name header ("Accordion-Product")
 * - Row 2+: Panel title | Panel content
 *
 * Source HTML Pattern:
 * - details/summary elements for accordion panels
 * - Overview, Details, Shipping and Returns, Reviews panels
 *
 * Generated: 2026-01-22
 */
export default function parse(element, { document }) {
  const cells = [];

  // Find all accordion panels (could be details elements or custom structure)
  const panels = element.querySelectorAll('details, [class*="accordion-item"], [class*="tab-panel"]');

  panels.forEach((panel) => {
    // Extract title from summary or heading
    const titleEl = panel.querySelector('summary, h4, [class*="title"], [class*="label"]');
    const title = titleEl ? titleEl.textContent.trim() : 'Panel';

    // Extract content (everything except the title)
    const contentEl = panel.querySelector('[class*="body"], [class*="content"], .accordion-item-body');

    // Clone content to avoid modifying original
    let content = '';
    if (contentEl) {
      content = contentEl.cloneNode(true);
    } else {
      // Fallback: get all content except the summary
      const contentDiv = document.createElement('div');
      [...panel.childNodes].forEach((node) => {
        if (node.nodeName !== 'SUMMARY') {
          contentDiv.appendChild(node.cloneNode(true));
        }
      });
      content = contentDiv;
    }

    cells.push([title, content]);
  });

  // If no panels found, return empty
  if (cells.length === 0) {
    return;
  }

  // Create block using WebImporter utility
  const block = WebImporter.Blocks.createBlock(document, {
    name: 'Accordion-Product',
    cells
  });

  // Replace original element with structured block table
  element.replaceWith(block);
}
