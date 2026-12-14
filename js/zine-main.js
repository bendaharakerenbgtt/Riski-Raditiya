/**
 * Riski Raditiya — Creative Zine Playground Interactions
 * Typewriter role strip, Draggable Tech Stickers, Scroll Reveal, Mobile Drawer, Contact Mailto, Lightbox
 */
(function () {
  'use strict';

  // 1. Typewriter Role Strip (supports ID & EN live switching)
  const PHRASES = {
    id: [
      'Suka Ngulik & Terus Belajar',
      'Bikin Ide Jadi Produk Nyata',
      'Web, Otomasi & WebAR 3D',
      'AI-Assisted Web Builder'
    ],
    en: [
      'Curious by Nature & Always Learning',
      'Turning Ideas Into Real Products',
      'Web Apps, Automation & WebAR 3D',
      'AI-Assisted Web Builder'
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

    if (isDeleting) {
      charIdx = Math.max(0, charIdx - 1);
    } else {
      charIdx = Math.min(full.length, charIdx + 1);
    }

    el.textContent = full.slice(0, charIdx);

    let delay = isDeleting ? 42 : 78;
    if (!isDeleting && charIdx === full.length) {
      delay = 1900;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % list.length;
      delay = 360;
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

  // 2. Draggable Stickers in Skills Playground
  function initDraggableStickers() {
    const box = document.getElementById('sticker-playground');
    if (!box) return;

    const stickers = Array.from(box.querySelectorAll('.drag-sticker'));
    const resetBtn = document.getElementById('reset-stickers-btn');
    let zTop = 25;

    stickers.forEach((sticker) => {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let baseTx = 0;
      let baseTy = 0;

      sticker.addEventListener('pointerdown', (e) => {
        dragging = true;
        sticker.setPointerCapture(e.pointerId);
        startX = e.clientX;
        startY = e.clientY;
        baseTx = parseFloat(sticker.dataset.tx || '0');
        baseTy = parseFloat(sticker.dataset.ty || '0');
        zTop += 1;
        sticker.style.zIndex = String(zTop);
        sticker.style.transition = 'none';
      });

      sticker.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const nx = baseTx + dx;
        const ny = baseTy + dy;
        sticker.dataset.tx = String(nx);
        sticker.dataset.ty = String(ny);
        sticker.style.transform = `translate(${nx}px, ${ny}px) scale(1.05)`;
      });

      function endDrag() {
        if (!dragging) return;
        dragging = false;
        const nx = parseFloat(sticker.dataset.tx || '0');
        const ny = parseFloat(sticker.dataset.ty || '0');
        sticker.style.transition = 'transform 0.25s cubic-bezier(0.22, 1.4, 0.36, 1)';
        sticker.style.transform = `translate(${nx}px, ${ny}px)`;
      }

      sticker.addEventListener('pointerup', endDrag);
      sticker.addEventListener('pointercancel', endDrag);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stickers.forEach((sticker) => {
          sticker.dataset.tx = '0';
          sticker.dataset.ty = '0';
          sticker.style.transition = 'transform 0.4s cubic-bezier(0.22, 1.4, 0.36, 1)';
          sticker.style.transform = '';
          sticker.style.zIndex = '';
        });
      });
    }
  }

  // 3. Scroll Reveal Observer
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal-zine');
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
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  // 4. Mobile Menu Drawer
  function initMobileMenu() {
    const toggle = document.getElementById('zine-menu-toggle');
    const drawer = document.getElementById('zine-mobile-drawer');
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

  // 5. Contact Form (Mailto Composer)
  function initContactForm() {
    const form = document.getElementById('zine-contact-form');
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

  // 6. Image Lightbox for Project Detail Page
  window.openImageLightbox = function (src, caption) {
    let modal = document.getElementById('zine-lightbox-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'zine-lightbox-modal';
      modal.className = 'zine-lightbox';
      modal.innerHTML = `
        <div class="zine-lightbox-inner">
          <div class="zine-lightbox-bar">
            <span id="zine-lightbox-caption">Preview</span>
            <button type="button" class="zine-lightbox-close" id="zine-lightbox-close">✕</button>
          </div>
          <img id="zine-lightbox-img" class="zine-lightbox-img" src="" alt="Preview">
        </div>
      `;
      document.body.appendChild(modal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.id === 'zine-lightbox-close') {
          modal.classList.remove('is-open');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') modal.classList.remove('is-open');
      });
    }

    const imgEl = document.getElementById('zine-lightbox-img');
    const capEl = document.getElementById('zine-lightbox-caption');
    if (imgEl) imgEl.src = src;
    if (capEl) capEl.textContent = caption || 'Preview';
    modal.classList.add('is-open');
  };

  // 7. Interactive Pixel ? Mystery Block (Education)
  function initPixelMysteryBlock() {
    const btn = document.getElementById('px-mystery-btn');
    const badge = document.getElementById('px-xp-badge');
    if (!btn || !badge) return;
    let xp = 0;

    btn.addEventListener('click', () => {
      xp += 100;
      badge.textContent = xp >= 500 ? `MAX XP: ${xp}!` : `XP: +${xp}`;
      btn.style.transform = 'translateY(-8px)';
      window.setTimeout(() => { btn.style.transform = ''; }, 140);
    });
  }

  // 8. Interactive Project Category Filter
  function initProjectFilter() {
    const buttons = Array.from(document.querySelectorAll('.proj-filter-btn'));
    const cards = Array.from(document.querySelectorAll('.swiss-card[data-cat]'));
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

  document.addEventListener('DOMContentLoaded', () => {
    runTypewriter();
    initDraggableStickers();
    initPixelMysteryBlock();
    initProjectFilter();
    initScrollReveal();
    initMobileMenu();
    initContactForm();
  });
})();
