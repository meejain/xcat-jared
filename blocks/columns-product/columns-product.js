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

  // Add zoom effect to main product image
  const mainImageCol = block.querySelector(':scope > div > div:nth-child(2)');
  if (mainImageCol) {
    const mainImage = mainImageCol.querySelector('img');
    if (mainImage) {
      // Create container for zoom effect
      mainImageCol.style.overflow = 'hidden';
      mainImageCol.style.cursor = 'zoom-in';
      
      mainImageCol.addEventListener('mousemove', (e) => {
        const rect = mainImageCol.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        
        // Constrain the translation to keep the watch visible
        // Limit movement to 5% on each side (so we keep 95% centered)
        const maxTranslate = 5;
        const translateX = Math.max(-maxTranslate, Math.min(maxTranslate, (50 - x) / 2));
        const translateY = Math.max(-maxTranslate, Math.min(maxTranslate, (50 - y) / 2));
        
        mainImage.style.transform = `scale(2) translate(${translateX}%, ${translateY}%)`;
        mainImage.style.transformOrigin = 'center center';
      });
      
      mainImageCol.addEventListener('mouseleave', () => {
        mainImage.style.transform = 'scale(1)';
        mainImage.style.transformOrigin = 'center center';
      });
      
      mainImageCol.addEventListener('mouseenter', () => {
        mainImageCol.style.cursor = 'zoom-in';
      });
    }
  }

  // Add favorite heart button
  const productDetailsCol = block.querySelector(':scope > div > div:nth-child(3)');
  if (productDetailsCol) {
    const heartButton = document.createElement('button');
    heartButton.className = 'favorite-heart-btn';
    heartButton.setAttribute('aria-label', 'Add to favorites');
    heartButton.innerHTML = '<i class="fa-regular fa-heart"></i>';
    
    // Toggle favorite state on click
    let isFavorite = false;
    heartButton.addEventListener('click', () => {
      isFavorite = !isFavorite;
      if (isFavorite) {
        heartButton.innerHTML = '<i class="fa-solid fa-heart"></i>';
        heartButton.classList.add('active');
        heartButton.setAttribute('aria-label', 'Remove from favorites');
      } else {
        heartButton.innerHTML = '<i class="fa-regular fa-heart"></i>';
        heartButton.classList.remove('active');
        heartButton.setAttribute('aria-label', 'Add to favorites');
      }
    });
    
    productDetailsCol.style.position = 'relative';
    productDetailsCol.appendChild(heartButton);
    
    // Wrap shipping/returns paragraphs in a container div
    const allParagraphs = [...productDetailsCol.querySelectorAll('p')];
    const shippingParagraphs = allParagraphs.filter(p => {
      const img = p.querySelector('img');
      if (!img) return false;
      const text = p.textContent.trim().toLowerCase();
      return text.includes('shipping') || text.includes('return');
    });
    
    if (shippingParagraphs.length >= 2) {
      const wrapper = document.createElement('div');
      wrapper.className = 'shipping-returns-wrapper';
      
      // Insert wrapper before first shipping paragraph
      shippingParagraphs[0].parentNode.insertBefore(wrapper, shippingParagraphs[0]);
      
      // Move all shipping/returns paragraphs into wrapper
      shippingParagraphs.forEach(p => {
        wrapper.appendChild(p);
      });
    }
  }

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
