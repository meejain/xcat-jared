import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

/**
 * Convert :icon-name: syntax to span.icon.icon-name elements
 * @param {Element} element Element to process for icon syntax
 */
function convertIconSyntax(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, null, false);
  const nodesToProcess = [];

  while (walker.nextNode()) {
    if (walker.currentNode.nodeValue.includes(':') && /:[\w-]+:/.test(walker.currentNode.nodeValue)) {
      nodesToProcess.push(walker.currentNode);
    }
  }

  nodesToProcess.forEach((textNode) => {
    const text = textNode.nodeValue;
    const parts = text.split(/(:[a-z-]+:)/gi);
    if (parts.length > 1) {
      const fragment = document.createDocumentFragment();
      parts.forEach((part) => {
        if (/^:[a-z-]+:$/i.test(part)) {
          const iconName = part.slice(1, -1);
          const span = document.createElement('span');
          span.className = `icon icon-${iconName}`;
          fragment.appendChild(span);
        } else if (part) {
          fragment.appendChild(document.createTextNode(part));
        }
      });
      textNode.parentNode.replaceChild(fragment, textNode);
    }
  });
}

/**
 * Decorate icons by loading SVG images
 * @param {Element} element Element containing icons to decorate
 */
function decorateIcons(element) {
  const icons = element.querySelectorAll('span.icon');
  icons.forEach((icon) => {
    if (icon.querySelector('img')) return;
    const iconName = Array.from(icon.classList).find((c) => c.startsWith('icon-'))?.substring(5);
    if (iconName) {
      const img = document.createElement('img');
      img.dataset.iconName = iconName;
      img.src = `${window.hlx.codeBasePath}/icons/${iconName}.svg`;
      img.alt = iconName;
      img.loading = 'lazy';
      img.width = 24;
      img.height = 24;
      icon.append(img);
    }
  });
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  // load footer as fragment
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/content/footer';
  const fragment = await loadFragment(footerPath);

  // decorate footer DOM
  block.textContent = '';
  const footer = document.createElement('div');
  while (fragment.firstElementChild) footer.append(fragment.firstElementChild);

  // Convert :icon-name: syntax and decorate icons
  convertIconSyntax(footer);
  decorateIcons(footer);

  // Reorganize footer content into columns
  // Find the main content wrapper (first default-content-wrapper)
  const mainWrapper = footer.querySelector('.default-content-wrapper');
  if (mainWrapper) {
    const columns = [];
    let currentColumn = null;

    // Group h2 + following ul into column divs
    Array.from(mainWrapper.children).forEach((child) => {
      if (child.tagName === 'H2') {
        // Start a new column
        currentColumn = document.createElement('div');
        currentColumn.className = 'footer-column';
        currentColumn.appendChild(child.cloneNode(true));
        columns.push(currentColumn);
      } else if (child.tagName === 'UL' && currentColumn) {
        // Add list to current column
        currentColumn.appendChild(child.cloneNode(true));
      }
    });

    // Replace main wrapper content with columns
    mainWrapper.innerHTML = '';
    columns.forEach((col) => {
      // Check if this is the "Follow Us" section
      const heading = col.querySelector('h2');
      if (heading && heading.textContent.trim().toLowerCase() === 'follow us') {
        col.classList.add('footer-social');
      }
      mainWrapper.appendChild(col);
    });
  }

  block.append(footer);
}
