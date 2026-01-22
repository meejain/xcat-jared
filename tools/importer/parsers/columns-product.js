/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-product block
 *
 * Source: https://www.jared.com/casio-gshock-analogdigital-mens-watch-ga2100ws7a/p/V-302766201
 * Base Block: columns
 *
 * Block Structure (from columns block example):
 * - Row 1: Block name header ("Columns-Product")
 * - Row 2+: Content columns (image | product details)
 *
 * Source HTML Pattern (extracted from captured DOM):
 * - .product-gallery contains thumbnail images
 * - .product-detail__summary contains product info (title, price, badge)
 * - .product-detail__intro contains item number
 *
 * Generated: 2026-01-22
 */
export default function parse(element, { document }) {
  // Extract product image - main gallery image
  // VALIDATED: Found in captured DOM - .product-gallery .swiper-slide img
  const mainImage = element.querySelector('.product-gallery img') ||
                    element.querySelector('app-product-gallery img') ||
                    element.querySelector('[class*="product-image"] img') ||
                    element.querySelector('img[alt*="Thumbnail"]');

  // Extract product title
  // VALIDATED: Found in captured DOM - .product-detail__summary--name h1
  const title = element.querySelector('.product-detail__summary--name h1') ||
                element.querySelector('.product-detail__summary h1') ||
                element.querySelector('h1');

  // Extract product badge (e.g., "Online Only")
  // VALIDATED: Found in captured DOM - .product-detail__summary--special
  const badge = element.querySelector('.product-detail__summary--special') ||
                element.querySelector('[class*="summary--special"]');

  // Extract price
  // VALIDATED: Found in captured DOM - .product-price__price
  const price = element.querySelector('.product-price__price') ||
                element.querySelector('.product-price') ||
                element.querySelector('[class*="price"]');

  // Extract item number
  // VALIDATED: Found in captured DOM - .product-detail__intro--productcode
  const itemCode = element.querySelector('.product-detail__intro--productcode') ||
                   element.querySelector('[class*="productcode"]');

  // Extract description (if available)
  // May be in different locations depending on page structure
  const description = element.querySelector('.product-detail__description') ||
                      element.querySelector('[class*="description"]');

  // Build cells array matching columns block structure
  // Two columns: image | product info

  // Column 1: Product image
  const imageCell = [];
  if (mainImage) {
    imageCell.push(mainImage.cloneNode(true));
  }

  // Column 2: Product information
  const infoCell = [];

  if (badge) {
    const badgeText = document.createElement('strong');
    badgeText.textContent = badge.textContent.trim();
    infoCell.push(badgeText);
  }

  if (title) {
    const titleEl = document.createElement('h2');
    titleEl.textContent = title.textContent.trim();
    infoCell.push(titleEl);
  }

  if (itemCode) {
    const itemText = document.createElement('p');
    itemText.textContent = itemCode.textContent.trim();
    infoCell.push(itemText);
  }

  if (price) {
    const priceEl = document.createElement('h3');
    // Clean price text (remove screen reader text)
    const priceText = price.textContent.replace(/Discounted Price/gi, '').trim();
    priceEl.textContent = priceText;
    infoCell.push(priceEl);
  }

  if (description) {
    const descEl = document.createElement('p');
    descEl.textContent = description.textContent.trim();
    infoCell.push(descEl);
  }

  // Build cells: single row with two columns
  const cells = [
    [imageCell, infoCell]
  ];

  // Create block using WebImporter utility
  const block = WebImporter.Blocks.createBlock(document, { name: 'Columns-Product', cells });

  // Replace original element with structured block table
  element.replaceWith(block);
}
