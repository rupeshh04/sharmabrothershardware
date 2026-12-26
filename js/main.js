// Mobile navigation toggle with Escape, outside click, and link close
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

function setMenuOpen(isOpen) {
  if (!menuButton || !nav) return;
  nav.classList.toggle('open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  menuButton.textContent = isOpen ? '×' : '☰';
}

if (menuButton && nav) {
  menuButton.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = !nav.classList.contains('open');
    setMenuOpen(isOpen);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('click', (event) => {
    if (nav.classList.contains('open') && !nav.contains(event.target) && !menuButton.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 820 && nav.classList.contains('open')) {
      setMenuOpen(false);
    }
  });
}

// Dynamic copyright year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Product catalog filtering & search (products.html)
const filterButtons = document.querySelectorAll('[data-filter]');
const searchInput = document.getElementById('product-search');
const productCards = Array.from(document.querySelectorAll('.product-card[data-category]'));
const categorySections = Array.from(document.querySelectorAll('.catalog-group[data-group]'));
const resultsCount = document.getElementById('results-count');
const emptyState = document.getElementById('empty-state');
const resetButton = document.getElementById('reset-filters');

if (productCards.length > 0 && filterButtons.length > 0) {
  let activeCategory = 'all';

  const validFilters = new Set(Array.from(filterButtons, (btn) => btn.dataset.filter));

  function updateFilterUI() {
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visibleTotal = 0;

    productCards.forEach((card) => {
      const cat = card.dataset.category || '';
      const haystack = [
        card.dataset.name || '',
        card.dataset.tags || '',
        card.textContent || ''
      ].join(' ').toLowerCase();

      const matchesCategory = activeCategory === 'all' || cat === activeCategory;
      const matchesQuery = query === '' || haystack.includes(query);
      const show = matchesCategory && matchesQuery;

      card.hidden = !show;
      if (show) visibleTotal += 1;
    });

    categorySections.forEach((group) => {
      const visibleInGroup = group.querySelectorAll('.product-card:not([hidden])').length;
      group.hidden = visibleInGroup === 0;
      const countBadge = group.querySelector('.group-count');
      if (countBadge) {
        countBadge.textContent = `${visibleInGroup} ${visibleInGroup === 1 ? 'item' : 'items'}`;
      }
    });

    filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === activeCategory;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    if (resultsCount) {
      if (query) {
        resultsCount.textContent = `Showing ${visibleTotal} ${visibleTotal === 1 ? 'result' : 'results'} for "${searchInput.value.trim()}"`;
      } else if (activeCategory === 'all') {
        resultsCount.textContent = `Showing all ${visibleTotal} products`;
      } else {
        const activeBtn = Array.from(filterButtons).find((btn) => btn.dataset.filter === activeCategory);
        const label = activeBtn ? activeBtn.textContent.trim() : activeCategory;
        resultsCount.textContent = `Showing ${visibleTotal} ${visibleTotal === 1 ? 'product' : 'products'} in ${label}`;
      }
    }

    if (emptyState) {
      emptyState.hidden = visibleTotal > 0;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.filter || 'all';
      if (!validFilters.has(next)) return;
      activeCategory = next;
      updateFilterUI();
      if (next !== 'all') {
        const target = document.getElementById(next);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', updateFilterUI);
  }

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      activeCategory = 'all';
      if (searchInput) searchInput.value = '';
      updateFilterUI();
      if (searchInput) searchInput.focus();
    });
  }

  // Respect incoming URL hash without hiding other sections if user wants to scroll
  updateFilterUI();
}

// Product image lightbox preview
const lightbox = document.getElementById('product-lightbox');
if (lightbox) {
  const lbMedia = lightbox.querySelector('.lightbox-media');
  const lbImg = lightbox.querySelector('.lightbox-img');
  const lbTitle = lightbox.querySelector('.lightbox-title');
  const lbCategory = lightbox.querySelector('.lightbox-category');
  const lbDesc = lightbox.querySelector('.lightbox-desc');
  const lbEnquire = lightbox.querySelector('.lightbox-enquire');
  const lbClose = lightbox.querySelector('.lightbox-close');
  let lastTrigger = null;

  function openLightbox({ src, alt, title, category, desc, href, contain, trigger }) {
    if (lbImg) {
      lbImg.src = src;
      lbImg.alt = alt || '';
    }
    if (lbMedia) lbMedia.classList.toggle('is-contain', Boolean(contain));
    if (lbTitle) lbTitle.textContent = title || '';
    if (lbCategory) lbCategory.textContent = category || '';
    if (lbDesc) lbDesc.textContent = desc || '';
    if (lbEnquire && href) lbEnquire.href = href;

    lastTrigger = trigger || null;
    lightbox.hidden = false;
    document.body.classList.add('modal-open');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  document.querySelectorAll('[data-lightbox-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const card = trigger.closest('.product-card');
      if (!card) return;
      const img = card.querySelector('img');
      const titleEl = card.querySelector('h3');
      const catEl = card.querySelector('.product-cat-tag');
      const descEl = card.querySelector('.product-desc');
      const waLink = card.querySelector('.product-enquire');

      openLightbox({
        src: img ? (img.currentSrc || img.src) : '',
        alt: img ? img.alt : '',
        title: titleEl ? titleEl.textContent : '',
        category: catEl ? catEl.textContent : '',
        desc: descEl ? descEl.textContent : '',
        href: waLink ? waLink.href : 'https://wa.me/916203340195',
        contain: false,
        trigger
      });
    });
  });

  if (lbClose) {
    lbClose.addEventListener('click', closeLightbox);
  }

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !lightbox.hidden) {
      closeLightbox();
    }
  });

  // Expose helper for shop gallery slider zoom button
  window.openGalleryLightbox = openLightbox;
}

// Responsive Shop Photo Gallery Slider (index.html)
const shopSlider = document.querySelector('[data-slider]');
if (shopSlider) {
  const track = shopSlider.querySelector('.slider-track');
  const slides = Array.from(shopSlider.querySelectorAll('.slider-slide'));
  const thumbs = Array.from(shopSlider.querySelectorAll('.slider-thumb'));
  const prevBtn = shopSlider.querySelector('.slider-prev');
  const nextBtn = shopSlider.querySelector('.slider-next');
  const counterEl = document.getElementById('slider-counter');
  const titleEl = document.getElementById('slider-title');
  const descEl = document.getElementById('slider-desc');
  const toggleBtn = shopSlider.querySelector('.slider-toggle');
  const zoomBtn = shopSlider.querySelector('.slider-zoom');
  const viewport = shopSlider.querySelector('.slider-viewport');

  let index = 0;
  let timerId = null;
  let isPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isHovered = false;
  let touchStartX = 0;
  let touchDeltaX = 0;

  function renderSlide(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    if (track) {
      track.style.transform = `translateX(-${index * 100}%)`;
    }
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === index);
      slide.setAttribute('aria-hidden', String(i !== index));
    });
    thumbs.forEach((thumb, i) => {
      const active = i === index;
      thumb.classList.toggle('is-active', active);
      thumb.setAttribute('aria-selected', String(active));
      if (active) {
        thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
    const activeSlide = slides[index];
    if (counterEl) counterEl.textContent = `${index + 1} / ${slides.length}`;
    if (titleEl && activeSlide) titleEl.textContent = activeSlide.dataset.title || '';
    if (descEl && activeSlide) descEl.textContent = activeSlide.dataset.desc || '';
  }

  function updateToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.textContent = isPaused ? 'Play' : 'Pause';
    toggleBtn.setAttribute('aria-pressed', String(isPaused));
    toggleBtn.setAttribute('aria-label', isPaused ? 'Resume auto-slide' : 'Pause auto-slide');
  }

  function stopAuto() {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startAuto() {
    stopAuto();
    if (isPaused || isHovered || slides.length < 2) return;
    timerId = window.setInterval(() => {
      renderSlide(index + 1);
    }, 4500);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      renderSlide(index - 1);
      startAuto();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      renderSlide(index + 1);
      startAuto();
    });
  }

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const target = Number(thumb.dataset.slide);
      if (!Number.isNaN(target)) {
        renderSlide(target);
        startAuto();
      }
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      updateToggleUI();
      if (isPaused) stopAuto();
      else startAuto();
    });
  }

  if (zoomBtn) {
    zoomBtn.addEventListener('click', () => {
      const slide = slides[index];
      const img = slide ? slide.querySelector('.slider-img') : null;
      if (!img || !window.openGalleryLightbox) return;
      stopAuto();
      window.openGalleryLightbox({
        src: img.currentSrc || img.src,
        alt: img.alt,
        title: slide.dataset.title || 'Shop Photo',
        category: `Inside Sharma Brothers (${index + 1} / ${slides.length})`,
        desc: slide.dataset.desc || '',
        href: 'https://wa.me/916203340195?text=Hello%20Sharma%20Brothers%2C%20I%20saw%20your%20shop%20photo%20and%20want%20to%20enquire.',
        contain: true,
        trigger: zoomBtn
      });
    });
  }

  shopSlider.addEventListener('mouseenter', () => {
    isHovered = true;
    stopAuto();
  });

  shopSlider.addEventListener('mouseleave', () => {
    isHovered = false;
    startAuto();
  });

  shopSlider.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      renderSlide(index - 1);
      startAuto();
    } else if (event.key === 'ArrowRight') {
      renderSlide(index + 1);
      startAuto();
    }
  });

  // Touch swipe support on mobile
  if (viewport) {
    viewport.addEventListener('touchstart', (event) => {
      touchStartX = event.touches[0].clientX;
      touchDeltaX = 0;
      stopAuto();
    }, { passive: true });

    viewport.addEventListener('touchmove', (event) => {
      touchDeltaX = event.touches[0].clientX - touchStartX;
    }, { passive: true });

    viewport.addEventListener('touchend', () => {
      if (Math.abs(touchDeltaX) > 45) {
        renderSlide(touchDeltaX < 0 ? index + 1 : index - 1);
      }
      touchDeltaX = 0;
      startAuto();
    });
  }

  // Also allow tapping active photo directly to zoom
  slides.forEach((slide) => {
    const img = slide.querySelector('.slider-img');
    if (img) {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => {
        if (zoomBtn) zoomBtn.click();
      });
    }
  });

  renderSlide(0);
  updateToggleUI();
  startAuto();
}
