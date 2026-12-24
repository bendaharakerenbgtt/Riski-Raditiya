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

  // 8. Interactive Project Category Filter + Sticky Horizontal Scroll
  let resetHorizontalScroll = null;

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
        if (typeof resetHorizontalScroll === 'function') resetHorizontalScroll();
      });
    });
  }

  // 9. Multi-Layer Hero Scroll Parallax (Lightweight 60fps rAF)
  function initHeroParallax() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = document.getElementById('hero');
    const layers = Array.from(document.querySelectorAll('[data-parallax]'));
    if (!hero || !layers.length) return;

    let ticking = false;
    function update() {
      ticking = false;
      const y = window.scrollY;
      if (y > hero.offsetHeight + 120) return;
      layers.forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax') || '0');
        el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
      });
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
  }

  // 10. Sliding Active Pill in Floating Navbar
  function initNavSlider() {
    const navList = document.getElementById('zine-nav-links');
    const pill = document.getElementById('nav-slider-pill');
    if (!navList || !pill) return;

    const links = Array.from(navList.querySelectorAll('a[href^="#"]'));
    const sections = links
      .map((a) => ({ link: a, el: document.querySelector(a.getAttribute('href')) }))
      .filter((item) => item.el);

    function movePillTo(linkEl) {
      if (!linkEl || window.innerWidth <= 1024) return;
      const navRect = navList.getBoundingClientRect();
      const linkRect = linkEl.getBoundingClientRect();
      pill.style.width = `${linkRect.width}px`;
      pill.style.transform = `translate3d(${linkRect.left - navRect.left}px, 0, 0)`;
      pill.style.opacity = '1';
    }

    let activeLink = links[0];
    links.forEach((link) => {
      link.addEventListener('mouseenter', () => movePillTo(link));
      link.addEventListener('click', () => { activeLink = link; movePillTo(link); });
    });
    navList.addEventListener('mouseleave', () => { if (activeLink) movePillTo(activeLink); });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sections.find((s) => s.el === entry.target);
            if (match) {
              activeLink = match.link;
              movePillTo(activeLink);
            }
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((s) => observer.observe(s.el));
    window.addEventListener('resize', () => { if (activeLink) movePillTo(activeLink); });
    window.setTimeout(() => { if (activeLink) movePillTo(activeLink); }, 120);
  }

  // 11. Interactive 3D Fanning Folders (Click to Open/Close)
  function init3DFolders() {
    const folders = Array.from(document.querySelectorAll('.zine-folder'));
    if (!folders.length) return;

    folders.forEach((folder) => {
      function toggle() {
        const wasOpen = folder.classList.contains('is-open');
        folders.forEach((f) => {
          f.classList.remove('is-open');
          f.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          folder.classList.add('is-open');
          folder.setAttribute('aria-expanded', 'true');
        }
      }

      folder.addEventListener('click', toggle);
      folder.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  // 12. Sticky Horizontal Scroll Showcase for Projects (Desktop)
  function initStickyHorizontalProjects() {
    const outer = document.getElementById('projects-sticky-outer');
    const track = document.getElementById('projects-horizontal-track');
    const fill = document.getElementById('projects-progress-fill');
    if (!outer || !track) return;

    let ticking = false;

    function updateHorizontal() {
      ticking = false;
      if (window.innerWidth <= 1024) {
        track.style.transform = '';
        return;
      }

      const rect = outer.getBoundingClientRect();
      const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const maxShift = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);

      track.style.transform = `translate3d(${-(progress * maxShift).toFixed(1)}px, 0, 0)`;
      if (fill) fill.style.width = `${(progress * 100).toFixed(1)}%`;
    }

    resetHorizontalScroll = function () {
      track.style.transform = 'translate3d(0, 0, 0)';
      if (fill) fill.style.width = '0%';
      window.requestAnimationFrame(updateHorizontal);
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHorizontal);
      }
    }, { passive: true });
    window.addEventListener('resize', updateHorizontal);
    updateHorizontal();
  }

  document.addEventListener('DOMContentLoaded', () => {
    runTypewriter();
    initDraggableStickers();
    initPixelMysteryBlock();
    initProjectFilter();
    initHeroParallax();
    initNavSlider();
    init3DFolders();
    initStickyHorizontalProjects();
    initScrollReveal();
    initMobileMenu();
    initContactForm();
  });
})();
