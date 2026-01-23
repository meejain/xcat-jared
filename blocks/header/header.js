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

// media query match that indicates mobile/tablet width
const isDesktop = window.matchMedia('(min-width: 900px)');

function closeOnEscape(e) {
  if (e.code === 'Escape') {
    const nav = document.getElementById('nav');
    const navSections = nav.querySelector('.nav-sections');
    const navSectionExpanded = navSections.querySelector('[aria-expanded="true"]');
    if (navSectionExpanded && isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleAllNavSections(navSections);
      navSectionExpanded.focus();
    } else if (!isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleMenu(nav, navSections);
      nav.querySelector('button').focus();
    }
  }
}

function closeOnFocusLost(e) {
  const nav = e.currentTarget;
  if (!nav.contains(e.relatedTarget)) {
    const navSections = nav.querySelector('.nav-sections');
    const navSectionExpanded = navSections.querySelector('[aria-expanded="true"]');
    if (navSectionExpanded && isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleAllNavSections(navSections, false);
    } else if (!isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleMenu(nav, navSections, false);
    }
  }
}

function openOnKeydown(e) {
  const focused = document.activeElement;
  const isNavDrop = focused.className === 'nav-drop';
  if (isNavDrop && (e.code === 'Enter' || e.code === 'Space')) {
    const dropExpanded = focused.getAttribute('aria-expanded') === 'true';
    // eslint-disable-next-line no-use-before-define
    toggleAllNavSections(focused.closest('.nav-sections'));
    focused.setAttribute('aria-expanded', dropExpanded ? 'false' : 'true');
  }
}

function focusNavSection() {
  document.activeElement.addEventListener('keydown', openOnKeydown);
}

/**
 * Toggles all nav sections
 * @param {Element} sections The container element
 * @param {Boolean} expanded Whether the element should be expanded or collapsed
 */
function toggleAllNavSections(sections, expanded = false) {
  sections.querySelectorAll('.nav-sections .default-content-wrapper > ul > li').forEach((section) => {
    section.setAttribute('aria-expanded', expanded);
  });
}

/**
 * Toggles the entire nav
 * @param {Element} nav The container element
 * @param {Element} navSections The nav sections within the container element
 * @param {*} forceExpanded Optional param to force nav expand behavior when not null
 */
function toggleMenu(nav, navSections, forceExpanded = null) {
  const expanded = forceExpanded !== null ? !forceExpanded : nav.getAttribute('aria-expanded') === 'true';
  const button = nav.querySelector('.nav-hamburger button');
  document.body.style.overflowY = (expanded || isDesktop.matches) ? '' : 'hidden';
  nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  toggleAllNavSections(navSections, expanded || isDesktop.matches ? 'false' : 'true');
  button.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  // enable nav dropdown keyboard accessibility
  const navDrops = navSections.querySelectorAll('.nav-drop');
  if (isDesktop.matches) {
    navDrops.forEach((drop) => {
      if (!drop.hasAttribute('tabindex')) {
        drop.setAttribute('tabindex', 0);
        drop.addEventListener('focus', focusNavSection);
      }
    });
  } else {
    navDrops.forEach((drop) => {
      drop.removeAttribute('tabindex');
      drop.removeEventListener('focus', focusNavSection);
    });
  }

  // enable menu collapse on escape keypress
  if (!expanded || isDesktop.matches) {
    // collapse menu on escape press
    window.addEventListener('keydown', closeOnEscape);
    // collapse menu on focus lost
    nav.addEventListener('focusout', closeOnFocusLost);
  } else {
    window.removeEventListener('keydown', closeOnEscape);
    nav.removeEventListener('focusout', closeOnFocusLost);
  }
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  // load nav as fragment
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const fragment = await loadFragment(navPath);

  // decorate nav DOM
  block.textContent = '';
  const nav = document.createElement('nav');
  nav.id = 'nav';
  while (fragment.firstElementChild) nav.append(fragment.firstElementChild);

  // Convert :icon-name: syntax to spans and decorate icons
  convertIconSyntax(nav);
  // Only decorate icons that don't already have images
  const iconsToDecorate = nav.querySelectorAll('span.icon');
  iconsToDecorate.forEach((icon) => {
    // Skip if icon already has an img element
    if (icon.querySelector('img')) return;
    
    const iconName = Array.from(icon.classList).find((c) => c.startsWith('icon-'))?.substring(5);
    if (iconName) {
      const img = document.createElement('img');
      img.dataset.iconName = iconName;
      img.src = `${window.hlx.codeBasePath}/icons/${iconName}.svg`;
      img.alt = '';
      img.loading = 'lazy';
      img.width = 16;
      img.height = 16;
      icon.append(img);
    }
  });

  // 4-row header structure:
  // Row 0: Promo banner carousel
  // Row 1: Utility links (Find a Store, Help Center, etc.)
  // Row 2: Brand (Logo) + Tools (Favorites, Cart)
  // Row 3: Main navigation sections
  const sections = [...nav.children];

  // First section: promo banner carousel
  if (sections[0]) {
    sections[0].classList.add('nav-promo');
    // Set up carousel functionality
    const promoItems = sections[0].querySelectorAll('li');
    if (promoItems.length > 1) {
      let currentSlide = 0;
      let isPlaying = true;
      let autoRotateInterval;

      // Initialize slides with animation classes
      promoItems.forEach((item, index) => {
        item.classList.add('promo-slide');
        if (index === 0) {
          item.classList.add('active');
        }
      });

      // Function to show a specific slide with animation
      const showSlide = (index) => {
        const prevSlide = currentSlide;
        currentSlide = index;
        if (currentSlide < 0) currentSlide = promoItems.length - 1;
        if (currentSlide >= promoItems.length) currentSlide = 0;

        // Animate out the previous slide (slide left)
        promoItems[prevSlide].classList.add('slide-out');
        promoItems[prevSlide].classList.remove('active');

        // Animate in the new slide (from right)
        promoItems[currentSlide].classList.add('active');

        // Clean up slide-out class after animation
        setTimeout(() => {
          promoItems[prevSlide].classList.remove('slide-out');
        }, 500);
      };

      // Auto-rotate function
      const startAutoRotate = () => {
        autoRotateInterval = setInterval(() => {
          showSlide(currentSlide + 1);
        }, 5000);
      };

      const stopAutoRotate = () => {
        clearInterval(autoRotateInterval);
      };

      // Start auto-rotation
      startAutoRotate();

      // Create carousel controls container
      const carouselControls = document.createElement('div');
      carouselControls.className = 'promo-carousel-controls';

      // Play/Pause button (on the left)
      const playPauseBtn = document.createElement('button');
      playPauseBtn.className = 'promo-play-pause';
      playPauseBtn.setAttribute('aria-label', 'Pause carousel');
      playPauseBtn.innerHTML = `
        <span class="play-icon" style="display: none;">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="1.5"/>
            <polygon points="10,8 16,12 10,16" fill="currentColor"/>
          </svg>
        </span>
        <span class="pause-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="1.5"/>
            <rect x="8" y="7" width="3" height="10" fill="currentColor"/>
            <rect x="13" y="7" width="3" height="10" fill="currentColor"/>
          </svg>
        </span>
      `;
      playPauseBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        const playIcon = playPauseBtn.querySelector('.play-icon');
        const pauseIcon = playPauseBtn.querySelector('.pause-icon');
        if (isPlaying) {
          startAutoRotate();
          playIcon.style.display = 'none';
          pauseIcon.style.display = 'inline-flex';
          playPauseBtn.setAttribute('aria-label', 'Pause carousel');
        } else {
          stopAutoRotate();
          playIcon.style.display = 'inline-flex';
          pauseIcon.style.display = 'none';
          playPauseBtn.setAttribute('aria-label', 'Play carousel');
        }
      });

      // Next button (on the right)
      const nextBtn = document.createElement('button');
      nextBtn.className = 'promo-nav-btn promo-next';
      nextBtn.setAttribute('aria-label', 'Next slide');
      nextBtn.innerHTML = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
          <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
        </svg>
      `;
      nextBtn.addEventListener('click', () => {
        showSlide(currentSlide + 1);
        if (isPlaying) {
          stopAutoRotate();
          startAutoRotate();
        }
      });

      // Append controls: play/pause on left, next on right
      carouselControls.appendChild(playPauseBtn);
      carouselControls.appendChild(nextBtn);
      sections[0].appendChild(carouselControls);
    }
  }

  // Second section: utility bar (Find a Store, Help Center, etc.)
  if (sections[1]) {
    sections[1].classList.add('nav-utility');
  }

  // Third section: brand (logo) + tools
  if (sections[2]) {
    sections[2].classList.add('nav-brand');
    const brandLink = sections[2].querySelector('.button');
    if (brandLink) {
      brandLink.className = '';
      brandLink.closest('.button-container').className = '';
    }

    // Convert search link to search form
    const searchLink = sections[2].querySelector('a[href*="/search"]');
    if (searchLink) {
      const searchForm = document.createElement('form');
      searchForm.className = 'nav-search';
      searchForm.action = '/search';
      searchForm.method = 'get';
      searchForm.innerHTML = `
        <span class="icon icon-search"></span>
        <input type="search" name="q" placeholder="What can we help you find?" aria-label="Search">
      `;
      searchLink.parentElement.replaceWith(searchForm);
      // Only decorate search icon if it doesn't have an image
      const searchIcon = searchForm.querySelector('.icon-search');
      if (searchIcon && !searchIcon.querySelector('img')) {
        const img = document.createElement('img');
        img.dataset.iconName = 'search';
        img.src = `${window.hlx.codeBasePath}/icons/search.svg`;
        img.alt = '';
        img.loading = 'lazy';
        img.width = 18;
        img.height = 18;
        searchIcon.append(img);
      }
    }
  }

  // Fourth section: main navigation
  if (sections[3]) {
    sections[3].classList.add('nav-sections');
  }

  const navSections = nav.querySelector('.nav-sections');
  if (navSections) {
    // Set up main navigation items with dropdowns
    navSections.querySelectorAll(':scope .default-content-wrapper > ul > li').forEach((navSection) => {
      if (navSection.querySelector('ul')) {
        navSection.classList.add('nav-drop');

        // On desktop, use hover for mega-menu
        if (isDesktop.matches) {
          navSection.addEventListener('mouseenter', () => {
            toggleAllNavSections(navSections);
            navSection.setAttribute('aria-expanded', 'true');
          });

          navSection.addEventListener('mouseleave', () => {
            navSection.setAttribute('aria-expanded', 'false');
          });
        }
      }

      // Click handler for mobile and fallback
      navSection.addEventListener('click', (e) => {
        if (isDesktop.matches) {
          // On desktop, clicking the main link should navigate
          if (e.target.closest('a') && e.target.closest('li') === navSection) {
            return;
          }
          const expanded = navSection.getAttribute('aria-expanded') === 'true';
          toggleAllNavSections(navSections);
          navSection.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        } else {
          // On mobile, toggle the dropdown
          const expanded = navSection.getAttribute('aria-expanded') === 'true';
          toggleAllNavSections(navSections);
          navSection.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        }
      });
    });
  }

  // hamburger for mobile
  const hamburger = document.createElement('div');
  hamburger.classList.add('nav-hamburger');
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.addEventListener('click', () => toggleMenu(nav, navSections));
  nav.prepend(hamburger);
  nav.setAttribute('aria-expanded', 'false');

  // prevent mobile nav behavior on window resize
  toggleMenu(nav, navSections, isDesktop.matches);
  isDesktop.addEventListener('change', () => toggleMenu(nav, navSections, isDesktop.matches));

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);
}
