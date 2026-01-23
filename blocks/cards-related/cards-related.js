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

  // Add favorite heart button to each card
  [...ul.children].forEach((li) => {
    const imageDiv = li.querySelector('.cards-related-card-image');
    if (imageDiv) {
      const heartBtn = document.createElement('button');
      heartBtn.className = 'favorite-heart-btn';
      heartBtn.setAttribute('aria-label', 'Add to favorites');
      heartBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
      
      heartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        heartBtn.classList.toggle('active');
        if (heartBtn.classList.contains('active')) {
          heartBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
          heartBtn.setAttribute('aria-label', 'Remove from favorites');
        } else {
          heartBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
          heartBtn.setAttribute('aria-label', 'Add to favorites');
        }
      });
      
      imageDiv.appendChild(heartBtn);
    }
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
  const scrollAmount = 324; // Width of card + gap (300px card + 24px gap)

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

  // Create navigation wrapper
  const navWrapper = document.createElement('div');
  navWrapper.className = 'cards-related-nav-wrapper';
  navWrapper.append(prevBtn);
  navWrapper.append(nextBtn);

  // Create header row with title and navigation
  const headerRow = document.createElement('div');
  headerRow.className = 'cards-related-header';

  // Find the heading - it's a sibling in the parent div
  const parentDiv = block.parentElement;
  if (parentDiv) {
    const heading = parentDiv.querySelector('h2, h3');
    if (heading) {
      headerRow.append(heading);
    }
  }

  headerRow.append(navWrapper);

  block.append(headerRow);
  block.append(carouselContainer);
}
