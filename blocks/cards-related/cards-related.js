import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  /* change to ul, li */
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-related-card-image';
      else div.className = 'cards-related-card-body';
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.textContent = '';

  // Create carousel container
  const carouselContainer = document.createElement('div');
  carouselContainer.className = 'cards-related-carousel';
  carouselContainer.append(ul);

  // Create navigation buttons
  const prevBtn = document.createElement('button');
  prevBtn.className = 'cards-related-nav cards-related-prev';
  prevBtn.setAttribute('aria-label', 'Previous items');
  prevBtn.innerHTML = '<span class="nav-arrow">‹</span>';

  const nextBtn = document.createElement('button');
  nextBtn.className = 'cards-related-nav cards-related-next';
  nextBtn.setAttribute('aria-label', 'Next items');
  nextBtn.innerHTML = '<span class="nav-arrow">›</span>';

  // Add click handlers for navigation
  const scrollAmount = 240; // Width of card + gap

  prevBtn.addEventListener('click', () => {
    ul.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    ul.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  });

  // Update button visibility based on scroll position
  const updateNavVisibility = () => {
    const isAtStart = ul.scrollLeft <= 0;
    const isAtEnd = ul.scrollLeft >= ul.scrollWidth - ul.clientWidth - 5;
    prevBtn.style.opacity = isAtStart ? '0.3' : '1';
    prevBtn.style.pointerEvents = isAtStart ? 'none' : 'auto';
    nextBtn.style.opacity = isAtEnd ? '0.3' : '1';
    nextBtn.style.pointerEvents = isAtEnd ? 'none' : 'auto';
  };

  ul.addEventListener('scroll', updateNavVisibility);
  // Initial visibility check after render
  setTimeout(updateNavVisibility, 100);

  block.append(prevBtn);
  block.append(carouselContainer);
  block.append(nextBtn);
}
