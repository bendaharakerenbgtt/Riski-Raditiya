/**
 * Riski Raditiya — Subtle Spider-Verse Editorial Interactions
 * Typewriter, Sliding Nav Pill, Project Filter, Track Record Tabs,
 * 1-Click Email Copy, Lightweight rAF Parallax, Scroll Reveal, Mobile Drawer, Mailto, Lightbox
 */
(function () {
  'use strict';

  // 1. Typewriter Role Strip (ID & EN live switching)
  const PHRASES = {
    id: [
      'Suka Ngulik & Terus Belajar',
      'Web, Otomasi & WebAR 3D',
      'AI-Assisted Web Builder',
      'Bikin Ide Jadi Produk Nyata'
    ],
    en: [
      'Curious by Nature & Always Learning',
      'Web Apps, Automation & WebAR 3D',
      'AI-Assisted Web Builder',
      'Turning Ideas Into Real Products'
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

    let delay = isDeleting ? 40 : 75;
    if (!isDeleting && charIdx === full.length) {
      delay = 1900;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % list.length;
      delay = 340;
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

  // 2. Sliding Active Pill in Navbar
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
      links.forEach((l) => l.classList.toggle('active', l === linkEl));
    }

    let activeLink = links[0];
    links.forEach((link) => {
      link.addEventListener('mouseenter', () => movePillTo(link));
      link.addEventListener('click', () => { activeLink = link; movePillTo(link); });
    });
    navList.addEventListener('mouseleave', () => { if (activeLink) movePillTo(activeLink); });

    if ('IntersectionObserver' in window) {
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
    }

    window.addEventListener('resize', () => { if (activeLink) movePillTo(activeLink); });
    window.setTimeout(() => { if (activeLink) movePillTo(activeLink); }, 100);
  }

  // 3. Bento Project Category Filter
  function initProjectFilter() {
    const buttons = Array.from(document.querySelectorAll('.filter-btn'));
    const cards = Array.from(document.querySelectorAll('.panel-card[data-cat]'));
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

  // 4. Interactive Track Record Tabs (Experience vs Education)
  function initTimelineTabs() {
    const tabs = Array.from(document.querySelectorAll('.t-tab-btn'));
    const panels = Array.from(document.querySelectorAll('.timeline-panel'));
    if (!tabs.length || !panels.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        panels.forEach((p) => p.classList.toggle('active', p.id === `panel-${target}`));
      });
    });
  }

  // 5. 1-Click Copy Email with Feedback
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
      const prev = label.textContent;
      label.textContent = currentLang === 'en' ? 'COPIED ✓' : 'TERSALIN ✓';
      label.style.background = '#00E5FF';
      window.setTimeout(() => {
        label.textContent = prev === 'TERSALIN ✓' || prev === 'COPIED ✓' ? 'SALIN' : prev;
        label.style.background = '';
      }, 2000);
    });
  }

  // 6. Lightweight Hero Multi-Layer Parallax (60fps rAF)
  function initHeroParallax() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = document.getElementById('hero');
    const layers = Array.from(document.querySelectorAll('[data-parallax]'));
    if (!hero || !layers.length) return;

    let ticking = false;
    function update() {
      ticking = false;
      const y = window.scrollY;
      if (y > hero.offsetHeight + 100) return;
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

  // 7. Scroll Reveal
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal-sv');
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

  // 8. Mobile Drawer
  function initMobileMenu() {
    const toggle = document.getElementById('sv-menu-toggle');
    const drawer = document.getElementById('sv-mobile-drawer');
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

  // 9. Contact Form (Mailto Composer)
  function initContactForm() {
    const form = document.getElementById('sv-contact-form');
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

  // 10. Image Lightbox (Project Detail Gallery)
  window.openImageLightbox = function (src, caption) {
    let modal = document.getElementById('sv-lightbox-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sv-lightbox-modal';
      modal.className = 'sv-lightbox';
      modal.innerHTML = `
        <div class="sv-lightbox-inner">
          <div class="sv-lightbox-bar">
            <span id="sv-lightbox-caption">Preview</span>
            <button type="button" class="sv-lightbox-close" id="sv-lightbox-close">✕</button>
          </div>
          <img id="sv-lightbox-img" class="sv-lightbox-img" src="" alt="Preview">
        </div>
      `;
      document.body.appendChild(modal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.id === 'sv-lightbox-close') {
          modal.classList.remove('is-open');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') modal.classList.remove('is-open');
      });
    }

    const imgEl = document.getElementById('sv-lightbox-img');
    const capEl = document.getElementById('sv-lightbox-caption');
    if (imgEl) imgEl.src = src;
    if (capEl) capEl.textContent = caption || 'Preview';
    modal.classList.add('is-open');
  };

  document.addEventListener('DOMContentLoaded', () => {
    runTypewriter();
    initNavSlider();
    initProjectFilter();
    initTimelineTabs();
    initCopyEmail();
    initHeroParallax();
    initScrollReveal();
    initMobileMenu();
    initContactForm();
  });
})();
