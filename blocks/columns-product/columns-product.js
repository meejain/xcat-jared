export default function decorate(block) {
  const cols = [...block.firstElementChild.children];
  block.classList.add(`columns-product-${cols.length}-cols`);

  // setup image columns
  [...block.children].forEach((row) => {
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      if (pic) {
        const picWrapper = pic.closest('div');
        if (picWrapper && picWrapper.children.length === 1) {
          // picture is only content in column
          picWrapper.classList.add('columns-product-img-col');
        }
      }
    });
  });

  // On desktop, move the accordion block into the right column (3rd column)
  if (window.innerWidth >= 900) {
    // Use setTimeout to ensure accordion block is decorated first
    setTimeout(() => {
      const accordionSection = block.parentElement.parentElement.nextElementSibling;
      const accordionBlock = accordionSection?.querySelector('.accordion-product');
      const productDetailsCol = block.querySelector(':scope > div > div:nth-child(3)');
      
      if (accordionBlock && productDetailsCol) {
        // Check if accordion is loaded/decorated
        const isLoaded = accordionBlock.dataset.blockStatus === 'loaded';
        
        if (isLoaded) {
          // Move accordion into the product details column
          productDetailsCol.appendChild(accordionBlock);
          // Hide the now-empty accordion section
          if (accordionSection) {
            accordionSection.style.display = 'none';
          }
        } else {
          // If not loaded yet, wait for it
          const observer = new MutationObserver((mutations) => {
            if (accordionBlock.dataset.blockStatus === 'loaded') {
              productDetailsCol.appendChild(accordionBlock);
              if (accordionSection) {
                accordionSection.style.display = 'none';
              }
              observer.disconnect();
            }
          });
          
          observer.observe(accordionBlock, {
            attributes: true,
            attributeFilter: ['data-block-status'],
          });
        }
      }
    }, 100);
  }
}
