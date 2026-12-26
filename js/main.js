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
  const lbImg = lightbox.querySelector('.lightbox-img');
  const lbTitle = lightbox.querySelector('.lightbox-title');
  const lbCategory = lightbox.querySelector('.lightbox-category');
  const lbDesc = lightbox.querySelector('.lightbox-desc');
  const lbEnquire = lightbox.querySelector('.lightbox-enquire');
  const lbClose = lightbox.querySelector('.lightbox-close');
  let lastTrigger = null;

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

      if (img && lbImg) {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
      }
      if (lbTitle && titleEl) lbTitle.textContent = titleEl.textContent;
      if (lbCategory && catEl) lbCategory.textContent = catEl.textContent;
      if (lbDesc && descEl) lbDesc.textContent = descEl.textContent;
      if (lbEnquire && waLink) lbEnquire.href = waLink.href;

      lastTrigger = trigger;
      lightbox.hidden = false;
      document.body.classList.add('modal-open');
      if (lbClose) lbClose.focus();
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
}
