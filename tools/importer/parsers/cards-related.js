/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-related block
 *
 * Source: https://www.jared.com product detail pages
 * Base Block: cards
 *
 * Block Structure:
 * - Row 1: Block name header ("Cards-Related")
 * - Row 2+: Image | Product title + price
 *
 * Source HTML Pattern:
 * - Product recommendation carousel
 * - Each product has image, title, and price
 *
 * Generated: 2026-01-22
 */
export default function parse(element, { document }) {
  const cells = [];

  // Find all product cards in the carousel/grid
  const products = element.querySelectorAll('a[href*="/p/"], [class*="product-card"], [class*="recommendation-item"]');

  products.forEach((product) => {
    // Extract image
    const img = product.querySelector('img');
    const imageCell = [];
    if (img) {
      imageCell.push(img.cloneNode(true));
    }

    // Extract title and price
    const titleEl = product.querySelector('p:first-of-type, [class*="title"], [class*="name"]');
    const priceEl = product.querySelector('p:last-of-type, [class*="price"]');

    const contentCell = document.createElement('div');

    if (titleEl) {
      const title = document.createElement('strong');
      title.textContent = titleEl.textContent.trim();
      contentCell.appendChild(title);
    }

    if (priceEl) {
      const price = document.createElement('p');
      price.textContent = priceEl.textContent.trim();
      contentCell.appendChild(price);
    }

    if (imageCell.length > 0 || contentCell.hasChildNodes()) {
      cells.push([imageCell, contentCell]);
    }
  });

  // If no products found, return empty
  if (cells.length === 0) {
    return;
  }

  // Create block using WebImporter utility
  const block = WebImporter.Blocks.createBlock(document, {
    name: 'Cards-Related',
    cells
  });

  // Replace original element with structured block table
  element.replaceWith(block);
}
