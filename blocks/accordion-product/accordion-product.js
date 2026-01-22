/*
 * Accordion-Product Block
 * Product detail page accordion
 */

export default function decorate(block) {
  [...block.children].forEach((row) => {
    // decorate accordion item label
    const label = row.children[0];
    const summary = document.createElement('summary');
    summary.className = 'accordion-product-item-label';
    summary.append(...label.childNodes);
    // decorate accordion item body
    const body = row.children[1];
    body.className = 'accordion-product-item-body';
    // decorate accordion item
    const details = document.createElement('details');
    details.className = 'accordion-product-item';
    details.append(summary, body);
    row.replaceWith(details);
  });
}
