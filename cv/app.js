(() => {
  'use strict';

  const STORAGE_KEY = 'rodel_portfolio_cv_edits_v1';
  const LINKEDIN_URL = 'https://www.linkedin.com/in/rodelmaranon/';

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  // Mobile navigation toggle
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Dismiss LinkedIn note banner
  const dismissBtn = document.getElementById('dismiss-notice');
  const noticeBanner = document.getElementById('linkedin-notice');
  if (dismissBtn && noticeBanner) {
    dismissBtn.addEventListener('click', () => {
      noticeBanner.style.display = 'none';
    });
  }

  // Export PDF / Print buttons
  function triggerPrint() {
    if (document.body.classList.contains('is-editing')) {
      toggleEditMode(false);
    }
    window.print();
  }

  const printBtn = document.getElementById('print-btn');
  const heroPrintBtn = document.getElementById('hero-print-btn');
  if (printBtn) printBtn.addEventListener('click', triggerPrint);
  if (heroPrintBtn) heroPrintBtn.addEventListener('click', triggerPrint);

  // Copy LinkedIn URL
  const copyBtn = document.getElementById('copy-linkedin-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(LINKEDIN_URL);
        showToast('LinkedIn URL copied to clipboard');
      } catch {
        const temp = document.createElement('input');
        temp.value = LINKEDIN_URL;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        temp.remove();
        showToast('LinkedIn URL copied to clipboard');
      }
    });
  }

  // Project filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Active navigation link highlight
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Inline Edit Mode with localStorage persistence
  const editToggle = document.getElementById('edit-toggle');
  const resetBtn = document.getElementById('reset-edits-btn');
  const editableEls = document.querySelectorAll('[data-editable]');

  function loadSavedEdits() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      let hasChanges = false;
      editableEls.forEach((el) => {
        const key = el.dataset.editable;
        if (key && Object.prototype.hasOwnProperty.call(saved, key)) {
          el.innerHTML = saved[key];
          hasChanges = true;
        }
      });
      if (hasChanges && resetBtn) {
        resetBtn.hidden = false;
      }
    } catch {
      // Ignore corrupt storage
    }
  }

  function saveEdits() {
    try {
      const payload = {};
      editableEls.forEach((el) => {
        const key = el.dataset.editable;
        if (key) payload[key] = el.innerHTML;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      if (resetBtn) resetBtn.hidden = false;
    } catch {
      // Ignore storage quota errors
    }
  }

  function toggleEditMode(forceState) {
    const next = typeof forceState === 'boolean'
      ? forceState
      : !document.body.classList.contains('is-editing');

    document.body.classList.toggle('is-editing', next);
    if (editToggle) {
      editToggle.setAttribute('aria-pressed', String(next));
      const label = editToggle.querySelector('.btn-label');
      if (label) label.textContent = next ? 'Done Editing' : 'Edit CV';
    }

    editableEls.forEach((el) => {
      el.setAttribute('contenteditable', String(next));
    });

    if (next) {
      showToast('Edit mode enabled — click any dashed field to update');
    } else {
      saveEdits();
      showToast('Changes saved locally in your browser');
    }
  }

  editableEls.forEach((el) => {
    el.addEventListener('input', saveEdits);
  });

  if (editToggle) {
    editToggle.addEventListener('click', () => toggleEditMode());
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    });
  }

  loadSavedEdits();
})();
