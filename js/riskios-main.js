/* ==========================================================================
   RiskiOS — Lightweight Window Manager, Mobile iOS Sheets & Interactions
   Zero WebGL, zero heavy timers, GPU translate3d drag only.
   ========================================================================== */
(function () {
  'use strict';

  const MOBILE_BP = 768;
  const TOPBAR_H = 38;
  const DOCK_RESERVE = 86;

  let topZ = 20;
  let activeLang = 'id';
  const dragState = new WeakMap();

  const isMobile = () => window.innerWidth <= MOBILE_BP;

  const HASH_MAP = {
    '#projects': 'win-projects',
    '#karya': 'win-projects',
    '#about': 'win-about',
    '#tentang': 'win-about',
    '#services': 'win-services',
    '#layanan': 'win-services',
    '#contact': 'win-contact',
    '#kontak': 'win-contact'
  };

  const DEFAULT_LAYOUT = {
    'win-projects': { left: 118, top: 58, width: 650, height: 560, open: true },
    'win-about': { left: 790, top: 58, width: 490, height: 560, open: true },
    'win-services': { left: 170, top: 76, width: 820, height: 545, open: false },
    'win-contact': { left: 260, top: 88, width: 660, height: 510, open: false }
  };

  function getActiveLang() {
    const lang = document.documentElement.getAttribute('lang');
    return lang === 'en' ? 'en' : 'id';
  }

  /* ------------------------------------------------------------------------
     Live Depok WIB Clock
     ------------------------------------------------------------------------ */
  function updateClock() {
    const desktopClock = document.getElementById('os-clock');
    const mobileClock = document.getElementById('ios-clock');
    if (!desktopClock && !mobileClock) return;

    const now = new Date();
    let hm = '';
    try {
      hm = new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(now).replace('.', ':');
    } catch (e) {
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      hm = `${hh}:${mm}`;
    }

    if (desktopClock) desktopClock.textContent = `${hm} WIB`;
    if (mobileClock) mobileClock.textContent = hm;
  }

  /* ------------------------------------------------------------------------
     Window State Helpers
     ------------------------------------------------------------------------ */
  function syncIndicators() {
    const windows = document.querySelectorAll('.os-window[data-window]');
    let frontWin = null;
    let maxZ = -1;

    windows.forEach((win) => {
      const id = win.id;
      const isClosed = win.hidden;
      const isMin = win.classList.contains('is-minimized');
      const isOpen = !isClosed && !isMin;
      const z = parseInt(win.style.zIndex || '0', 10);

      if (isOpen && z >= maxZ) {
        maxZ = z;
        frontWin = win;
      }

      document.querySelectorAll(`[data-open-window="${id}"]`).forEach((btn) => {
        if (btn.classList.contains('os-dock-item')) {
          btn.classList.toggle('is-open', isOpen);
          btn.classList.toggle('is-minimized', !isClosed && isMin);
        }
        if (btn.classList.contains('os-menu-btn')) {
          btn.classList.toggle('is-active', isOpen && frontWin === win);
        }
      });
    });

    windows.forEach((win) => {
      win.classList.toggle('is-active', win === frontWin);
    });

    document.querySelectorAll('.os-menu-btn[data-open-window]').forEach((btn) => {
      btn.classList.toggle('is-active', frontWin && btn.getAttribute('data-open-window') === frontWin.id);
    });

    const activeLabel = document.getElementById('os-active-app');
    if (activeLabel) {
      activeLabel.textContent = frontWin ? (frontWin.getAttribute('data-window') || 'Desktop') : 'Desktop';
    }
  }

  function applyDesktopGeometry(win, cfg) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const availW = Math.max(360, vw - 128);
    const availH = Math.max(320, vh - TOPBAR_H - DOCK_RESERVE);

    if (win.id === 'win-projects' && vw >= 1024) {
      const projW = Math.min(cfg.width, Math.round(availW * 0.56));
      const projH = Math.min(cfg.height, availH);
      win.style.left = '112px';
      win.style.top = `${TOPBAR_H + 16}px`;
      win.style.width = `${projW}px`;
      win.style.height = `${projH}px`;
    } else if (win.id === 'win-about' && vw >= 1024) {
      const projW = Math.min(DEFAULT_LAYOUT['win-projects'].width, Math.round(availW * 0.56));
      const gap = 16;
      const aboutLeft = 112 + projW + gap;
      const aboutW = Math.min(cfg.width, Math.max(340, vw - aboutLeft - 16));
      const aboutH = Math.min(cfg.height, availH);
      win.style.left = `${aboutLeft}px`;
      win.style.top = `${TOPBAR_H + 16}px`;
      win.style.width = `${aboutW}px`;
      win.style.height = `${aboutH}px`;
    } else {
      const w = Math.min(cfg.width, Math.max(320, vw - 136));
      const h = Math.min(cfg.height, availH);
      const left = Math.max(112, Math.min(cfg.left, vw - w - 16));
      const top = Math.max(TOPBAR_H + 12, Math.min(cfg.top, vh - DOCK_RESERVE - h));
      win.style.left = `${left}px`;
      win.style.top = `${top}px`;
      win.style.width = `${w}px`;
      win.style.height = `${h}px`;
    }

    win.style.transform = 'translate3d(0px, 0px, 0px)';
    dragState.set(win, { x: 0, y: 0 });
  }

  function focusWindow(win) {
    if (!win) return;
    topZ += 1;
    win.style.zIndex = String(topZ);
    syncIndicators();
  }

  function openWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;

    if (isMobile()) {
      document.querySelectorAll('.os-window.is-mobile-open').forEach((other) => {
        if (other !== win) other.classList.remove('is-mobile-open');
      });
      win.hidden = false;
      win.classList.remove('is-minimized');
      win.classList.add('is-mobile-open');
      document.body.style.overflow = 'hidden';
      const backBtn = win.querySelector('.os-mobile-back');
      if (backBtn) backBtn.focus({ preventScroll: true });
      return;
    }

    const wasHidden = win.hidden;
    win.hidden = false;
    win.classList.remove('is-minimized');
    if (wasHidden && DEFAULT_LAYOUT[id]) {
      applyDesktopGeometry(win, DEFAULT_LAYOUT[id]);
    }
    focusWindow(win);
  }

  function closeWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;
    win.classList.remove('is-mobile-open', 'is-maximized', 'is-minimized');
    win.hidden = true;
    document.body.style.overflow = '';
    syncIndicators();
  }

  function minimizeWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;
    if (isMobile()) {
      closeWindow(id);
      return;
    }
    win.classList.add('is-minimized');
    win.classList.remove('is-active');
    syncIndicators();
  }

  function toggleMaximize(id) {
    const win = document.getElementById(id);
    if (!win || isMobile()) return;
    win.classList.toggle('is-maximized');
    focusWindow(win);
  }

  function resetDesktopLayout() {
    document.querySelectorAll('.os-window[data-window]').forEach((win) => {
      const cfg = DEFAULT_LAYOUT[win.id];
      if (!cfg) return;
      win.classList.remove('is-maximized', 'is-minimized', 'is-mobile-open');
      win.hidden = !cfg.open;
      applyDesktopGeometry(win, cfg);
    });
    const proj = document.getElementById('win-projects');
    const about = document.getElementById('win-about');
    if (about) {
      topZ += 1;
      about.style.zIndex = String(topZ);
    }
    if (proj) {
      topZ += 1;
      proj.style.zIndex = String(topZ);
    }
    document.body.style.overflow = '';
    syncIndicators();
  }

  /* ------------------------------------------------------------------------
     Smooth Pointer Dragging (translate3d, viewport clamped)
     ------------------------------------------------------------------------ */
  function setupDragging() {
    document.querySelectorAll('.os-window').forEach((win) => {
      const bar = win.querySelector('.os-window-bar');
      if (!bar) return;

      dragState.set(win, { x: 0, y: 0 });

      win.addEventListener('pointerdown', () => {
        if (!isMobile()) focusWindow(win);
      });

      bar.addEventListener('pointerdown', (e) => {
        if (isMobile()) return;
        if (e.target.closest('button, a')) return;
        if (win.classList.contains('is-maximized')) return;

        focusWindow(win);
        const current = dragState.get(win) || { x: 0, y: 0 };
        const startX = e.clientX;
        const startY = e.clientY;
        const rect = win.getBoundingClientRect();
        const minDx = -rect.left + 8;
        const maxDx = window.innerWidth - rect.right - 8;
        const minDy = TOPBAR_H + 4 - rect.top;
        const maxDy = window.innerHeight - 60 - rect.top;

        bar.setPointerCapture(e.pointerId);

        function onMove(ev) {
          const dx = Math.max(minDx, Math.min(maxDx, ev.clientX - startX));
          const dy = Math.max(minDy, Math.min(maxDy, ev.clientY - startY));
          const nx = current.x + dx;
          const ny = current.y + dy;
          win.style.transform = `translate3d(${nx}px, ${ny}px, 0px)`;
          dragState.set(win, { x: nx, y: ny, pending: true });
        }

        function onUp(ev) {
          if (bar.hasPointerCapture(ev.pointerId)) {
            bar.releasePointerCapture(ev.pointerId);
          }
          bar.removeEventListener('pointermove', onMove);
          bar.removeEventListener('pointerup', onUp);
          bar.removeEventListener('pointercancel', onUp);
        }

        bar.addEventListener('pointermove', onMove);
        bar.addEventListener('pointerup', onUp);
        bar.addEventListener('pointercancel', onUp);
      });

      bar.addEventListener('dblclick', (e) => {
        if (e.target.closest('button, a')) return;
        toggleMaximize(win.id);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Project Filter, About Tabs, Service Pre-Fill, Copy Email, Mailto Form
     ------------------------------------------------------------------------ */
  function setupProjectFilter() {
    const btns = document.querySelectorAll('.os-filter-btn');
    const cards = document.querySelectorAll('.os-proj-card');
    if (!btns.length || !cards.length) return;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        cards.forEach((card) => {
          const cat = card.getAttribute('data-category') || '';
          card.hidden = !(filter === 'all' || cat === filter);
        });
      });
    });
  }

  function setupAboutTabs() {
    const tabBtns = document.querySelectorAll('.os-tab-btn');
    const panels = document.querySelectorAll('.os-tab-panel');
    if (!tabBtns.length || !panels.length) return;

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-tab-target');
        tabBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        panels.forEach((p) => {
          p.hidden = p.id !== targetId;
        });
      });
    });
  }

  function setupServicePrefill() {
    document.querySelectorAll('[data-service-prefill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pkg = btn.getAttribute('data-service-prefill') || 'Project';
        const textarea = document.getElementById('contact-msg');
        openWindow('win-contact');
        if (textarea) {
          const lang = getActiveLang();
          textarea.value = lang === 'en'
            ? `Hi Riski, I'm interested in the ${pkg} package. Here is a quick brief about my project: `
            : `Halo Riski, aku tertarik dengan paket ${pkg}. Ini sedikit gambaran singkat tentang proyekku: `;
          textarea.focus();
        }
      });
    });
  }

  function setupCopyEmail() {
    const btn = document.getElementById('copy-email-btn');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      const email = 'iqirrt@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
      } catch (e) {
        const temp = document.createElement('textarea');
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(temp);
      }
      const lang = getActiveLang();
      btn.classList.add('is-copied');
      btn.textContent = lang === 'en' ? 'Copied!' : 'Tersalin!';
      window.setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.textContent = getActiveLang() === 'en' ? 'Copy' : 'Salin';
      }, 1800);
    });
  }

  function setupContactForm() {
    const form = document.getElementById('os-contact-form');
    const status = document.getElementById('os-form-status');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('contact-name')?.value || '').trim();
      const email = (document.getElementById('contact-email')?.value || '').trim();
      const msg = (document.getElementById('contact-msg')?.value || '').trim();
      const lang = getActiveLang();

      if (!name || !email || !msg) {
        if (status) {
          status.textContent = lang === 'en'
            ? 'Please fill in all fields first.'
            : 'Mohon lengkapi nama, email, dan pesan dulu ya.';
        }
        return;
      }

      const subject = encodeURIComponent(`[RiskiOS Portfolio] Pesan dari ${name}`);
      const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\n${msg}`);
      if (status) {
        status.textContent = lang === 'en'
          ? 'Opening your email app...'
          : 'Membuka aplikasi email kamu...';
      }
      window.location.href = `mailto:iqirrt@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  /* ------------------------------------------------------------------------
     Accessible Image Lightbox (Used by js/detail.js)
     ------------------------------------------------------------------------ */
  window.openImageLightbox = function (src, caption) {
    let overlay = document.getElementById('riskios-lightbox');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'riskios-lightbox';
      overlay.className = 'lightbox-backdrop';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Pratinjau gambar');
      overlay.innerHTML = `
        <div class="lightbox-dialog">
          <button type="button" class="lightbox-close-btn" aria-label="Tutup pratinjau">&times;</button>
          <img class="lightbox-img" src="" alt="">
          <p class="lightbox-caption"></p>
        </div>
      `;
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.closest('.lightbox-close-btn')) {
          overlay.hidden = true;
          document.body.style.overflow = '';
        }
      });
      document.body.appendChild(overlay);
    }

    const img = overlay.querySelector('.lightbox-img');
    const cap = overlay.querySelector('.lightbox-caption');
    img.src = src;
    img.alt = caption || 'Pratinjau karya';
    cap.textContent = caption || '';
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = overlay.querySelector('.lightbox-close-btn');
    if (closeBtn) closeBtn.focus();
  };

  /* ------------------------------------------------------------------------
     Compatibility hook for js/i18n.js
     ------------------------------------------------------------------------ */
  window.updateTypewriterLang = function (lang) {
    activeLang = lang === 'en' ? 'en' : 'id';
    const copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn && !copyBtn.classList.contains('is-copied')) {
      copyBtn.textContent = activeLang === 'en' ? 'Copy' : 'Salin';
    }
  };

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    updateClock();
    window.setInterval(updateClock, 15000);

    // Wire open triggers (topbar menu, desktop icons, dock, iOS icons)
    document.querySelectorAll('[data-open-window]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-window');
        if (id) openWindow(id);
      });
    });

    // Wire window controls
    document.querySelectorAll('[data-close-window]').forEach((btn) => {
      btn.addEventListener('click', () => closeWindow(btn.getAttribute('data-close-window')));
    });
    document.querySelectorAll('[data-min-window]').forEach((btn) => {
      btn.addEventListener('click', () => minimizeWindow(btn.getAttribute('data-min-window')));
    });
    document.querySelectorAll('[data-max-window]').forEach((btn) => {
      btn.addEventListener('click', () => toggleMaximize(btn.getAttribute('data-max-window')));
    });

    const resetBtn = document.getElementById('os-reset-layout');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetDesktopLayout);
    }

    // Keyboard Escape closes lightbox or mobile sheet
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const lb = document.getElementById('riskios-lightbox');
      if (lb && !lb.hidden) {
        lb.hidden = true;
        document.body.style.overflow = '';
        return;
      }
      const openSheet = document.querySelector('.os-window.is-mobile-open');
      if (openSheet) {
        closeWindow(openSheet.id);
      }
    });

    // Only run desktop layout manager on index page with OS windows
    if (document.querySelector('.os-window[data-window]')) {
      setupDragging();
      setupProjectFilter();
      setupAboutTabs();
      setupServicePrefill();
      setupCopyEmail();
      setupContactForm();

      if (!isMobile()) {
        resetDesktopLayout();
      } else {
        // Ensure clean home screen start on mobile
        document.querySelectorAll('.os-window[data-window]').forEach((w) => {
          w.classList.remove('is-mobile-open');
        });
      }

      // Hash deep-link support (e.g. from project-detail.html back links)
      const hashTarget = HASH_MAP[(window.location.hash || '').toLowerCase()];
      if (hashTarget) {
        openWindow(hashTarget);
      }

      window.addEventListener('resize', () => {
        if (!isMobile()) {
          document.body.style.overflow = '';
          document.querySelectorAll('.os-window.is-mobile-open').forEach((w) => {
            w.classList.remove('is-mobile-open');
          });
          syncIndicators();
        }
      });
    }
  });
})();
