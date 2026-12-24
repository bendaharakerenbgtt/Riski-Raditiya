/**
 * Riski Raditiya — Minimalist Spatial 3D Portfolio Interactions
 * Typewriter, Project Filter, Track Record Tabs, 1-Click Email Copy,
 * Scroll Reveal, Mobile Drawer, Mailto Contact, Gallery Lightbox
 */
(function () {
  'use strict';

  const PHRASES = {
    id: [
      'Creative Technologist — Web & Spatial AR',
      'Suka Ngulik & Terus Belajar',
      'Web Apps, Otomasi & WebAR 3D',
      'AI-Assisted Web Developer'
    ],
    en: [
      'Creative Technologist — Web & Spatial AR',
      'Curious by Nature & Always Learning',
      'Web Apps, Automation & 3D WebAR',
      'AI-Assisted Web Developer'
    ]
  };

  let currentLang = 'id';
  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typeTimer = null;

  function runTypewriter() {
    const el = document.getElementById('hero-typewriter-text');
    if (!el) return;

    const list = PHRASES[currentLang] || PHRASES.id;
    const full = list[phraseIdx % list.length];
    charIdx = isDeleting ? Math.max(0, charIdx - 1) : Math.min(full.length, charIdx + 1);
    el.textContent = full.slice(0, charIdx);

    let delay = isDeleting ? 38 : 68;
    if (!isDeleting && charIdx === full.length) {
      delay = 2200;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % list.length;
      delay = 320;
    }
    typeTimer = window.setTimeout(runTypewriter, delay);
  }

  window.updateTypewriterLang = function (lang) {
    currentLang = lang === 'en' ? 'en' : 'id';
    phraseIdx = 0;
    charIdx = 0;
    isDeleting = false;
    if (typeTimer) clearTimeout(typeTimer);
    runTypewriter();
  };

  function initProjectFilter() {
    const buttons = Array.from(document.querySelectorAll('.sp-filter-btn'));
    const cards = Array.from(document.querySelectorAll('.sp-card[data-cat]'));
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        cards.forEach((card) => {
          const match = filter === 'all' || card.getAttribute('data-cat') === filter;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  function initTabs() {
    const tabs = Array.from(document.querySelectorAll('.sp-tab-btn'));
    const panels = Array.from(document.querySelectorAll('.sp-tab-panel'));
    if (!tabs.length || !panels.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        panels.forEach((p) => p.classList.toggle('active', p.id === `sp-panel-${target}`));
      });
    });
  }

  function initCopyEmail() {
    const btn = document.getElementById('copy-email-btn');
    const label = document.getElementById('copy-email-label');
    if (!btn || !label) return;

    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('iqirrt@gmail.com');
      } catch (e) {
        const tmp = document.createElement('input');
        tmp.value = 'iqirrt@gmail.com';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      label.textContent = currentLang === 'en' ? 'COPIED ✓' : 'TERSALIN ✓';
      label.style.background = '#38BDF8';
      window.setTimeout(() => {
        label.textContent = currentLang === 'en' ? 'COPY' : 'SALIN';
        label.style.background = '';
      }, 2000);
    });
  }

  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal-sp');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    items.forEach((el) => observer.observe(el));
  }

  function initMobileMenu() {
    const toggle = document.getElementById('sp-menu-toggle');
    const drawer = document.getElementById('sp-mobile-drawer');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initContactForm() {
    const form = document.getElementById('sp-contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('c-name')?.value || '').trim();
      const email = (document.getElementById('c-email')?.value || '').trim();
      const msg = (document.getElementById('c-msg')?.value || '').trim();
      const subject = encodeURIComponent(`Halo Riski! Pesan dari ${name || 'Pengunjung Portofolio'}`);
      const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\nPesan:\n${msg}`);
      window.location.href = `mailto:iqirrt@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  window.openImageLightbox = function (src, caption) {
    let modal = document.getElementById('sp-lightbox-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sp-lightbox-modal';
      modal.className = 'sp-lightbox';
      modal.innerHTML = `
        <div class="sp-lightbox-inner">
          <div class="sp-lightbox-bar">
            <span id="sp-lightbox-caption">Preview</span>
            <button type="button" class="sp-lightbox-close" id="sp-lightbox-close">✕</button>
          </div>
          <img id="sp-lightbox-img" class="sp-lightbox-img" src="" alt="Preview">
        </div>
      `;
      document.body.appendChild(modal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.id === 'sp-lightbox-close') {
          modal.classList.remove('is-open');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') modal.classList.remove('is-open');
      });
    }

    const imgEl = document.getElementById('sp-lightbox-img');
    const capEl = document.getElementById('sp-lightbox-caption');
    if (imgEl) imgEl.src = src;
    if (capEl) capEl.textContent = caption || 'Preview';
    modal.classList.add('is-open');
  };

  document.addEventListener('DOMContentLoaded', () => {
    runTypewriter();
    initProjectFilter();
    initTabs();
    initCopyEmail();
    initScrollReveal();
    initMobileMenu();
    initContactForm();
  });
})();
