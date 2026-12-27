/* ==========================================================================
   RiskiOS - Lightweight Window Manager, Desktop Icons, Marquee, Context Menu
   & 5 Native Software Apps (Creator Feed, Notes, Store, Messenger, CV Reader)
   ========================================================================== */
(function () {
  'use strict';

  const MOBILE_BP = 768;
  const TOPBAR_H = 38;
  const DOCK_RESERVE = 86;

  let topZ = 20;
  let activeLang = 'id';
  let cvZoom = 100;
  const dragState = new WeakMap();
  const iconPos = new WeakMap();
  const pendingTimers = new WeakMap();

  const isMobile = () => window.innerWidth <= MOBILE_BP;
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const HASH_MAP = {
    '#projects': 'win-projects',
    '#karya': 'win-projects',
    '#about': 'win-about',
    '#notes': 'win-about',
    '#tentang': 'win-about',
    '#services': 'win-services',
    '#store': 'win-services',
    '#layanan': 'win-services',
    '#contact': 'win-contact',
    '#chat': 'win-contact',
    '#kontak': 'win-contact',
    '#cv': 'win-cv',
    '#apps': 'win-apps',
    '#aplikasi': 'win-apps',
    '#lounge': 'win-lounge',
    '#discord': 'win-lounge',
    '#guestbook': 'win-lounge',
    '#komentar': 'win-lounge'
  };

  const WALLPAPERS = [
    { key: 'sage', label: 'Sage Hills' },
    { key: 'sunset', label: 'Warm Sunset' },
    { key: 'sky', label: 'Daylight Sky' },
    { key: 'midnight', label: 'Midnight Slate' }
  ];

  const DEFAULT_LAYOUT = {
    'win-projects': { left: 122, top: 52, width: 655, height: 585, open: true },
    'win-about': { left: 794, top: 52, width: 500, height: 585, open: true },
    'win-services': { left: 155, top: 68, width: 830, height: 560, open: false },
    'win-contact': { left: 225, top: 74, width: 700, height: 525, open: false },
    'win-cv': { left: 195, top: 60, width: 760, height: 575, open: false },
    'win-apps': { left: 175, top: 62, width: 780, height: 550, open: false },
    'win-lounge': { left: 155, top: 54, width: 840, height: 575, open: false }
  };

  function getActiveLang() {
    const lang = document.documentElement.getAttribute('lang');
    return lang === 'en' ? 'en' : 'id';
  }

  function applyWallpaper(key) {
    const found = WALLPAPERS.find((w) => w.key === key) || WALLPAPERS[0];
    document.body.setAttribute('data-wallpaper', found.key);
    const btn = document.getElementById('ctx-cycle-wallpaper');
    if (btn) btn.textContent = `Ganti Wallpaper: ${found.label}`;
    try {
      localStorage.setItem('riskios_wallpaper', found.key);
    } catch (e) {}
  }

  function cycleWallpaper() {
    hideContextMenu();
    const cur = document.body.getAttribute('data-wallpaper') || WALLPAPERS[0].key;
    const idx = WALLPAPERS.findIndex((w) => w.key === cur);
    const next = WALLPAPERS[(idx + 1) % WALLPAPERS.length];
    applyWallpaper(next.key);
  }

  function clearPendingTimer(el) {
    const t = pendingTimers.get(el);
    if (t) {
      window.clearTimeout(t);
      pendingTimers.delete(el);
    }
  }

  function setHomeInert(locked) {
    const home = document.getElementById('mobile-ios-home');
    if (!home) return;
    home.setAttribute('aria-hidden', locked ? 'true' : 'false');
    if (locked) {
      home.setAttribute('inert', '');
    } else {
      home.removeAttribute('inert');
    }
  }

  function clearUrlHash() {
    if (!window.location.hash) return;
    try {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch (e) {}
  }

  function stopAllInlineVideos() {
    document.querySelectorAll('.os-video-host.is-playing').forEach((host) => {
      host.classList.remove('is-playing');
      host.querySelectorAll('.os-inline-video, .os-video-close-btn').forEach((el) => el.remove());
    });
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

      const maxBtn = win.querySelector('[data-max-window]');
      if (maxBtn) {
        const label = maxBtn.getAttribute('data-max-label') || win.getAttribute('data-window') || 'jendela';
        maxBtn.setAttribute(
          'aria-label',
          win.classList.contains('is-maximized') ? `Kembalikan ukuran ${label}` : `Perbesar ${label}`
        );
      }
    });

    windows.forEach((win) => {
      win.classList.toggle('is-active', win === frontWin);
    });

    document.querySelectorAll('.os-menu-btn[data-open-window]').forEach((btn) => {
      btn.classList.toggle('is-active', Boolean(frontWin && btn.getAttribute('data-open-window') === frontWin.id));
    });

    const activeLabel = document.getElementById('os-active-app');
    if (activeLabel) {
      const sheetTitle = frontWin && frontWin.querySelector('.os-mobile-sheet-title');
      activeLabel.textContent = frontWin
        ? ((sheetTitle && sheetTitle.textContent.trim()) || frontWin.getAttribute('data-window') || 'Desktop')
        : 'Desktop';
    }
  }

  function applyDesktopGeometry(win, cfg) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const availW = Math.max(360, vw - 140);
    const availH = Math.max(320, vh - TOPBAR_H - DOCK_RESERVE);

    if (win.id === 'win-projects' && vw >= 1024) {
      const projW = Math.min(cfg.width, Math.round(availW * 0.56));
      const projH = Math.min(cfg.height, availH);
      win.style.left = '122px';
      win.style.top = `${TOPBAR_H + 14}px`;
      win.style.width = `${projW}px`;
      win.style.height = `${projH}px`;
    } else if (win.id === 'win-about' && vw >= 1024) {
      const projW = Math.min(DEFAULT_LAYOUT['win-projects'].width, Math.round(availW * 0.56));
      const gap = 16;
      const aboutLeft = 122 + projW + gap;
      const aboutW = Math.min(cfg.width, Math.max(340, vw - aboutLeft - 16));
      const aboutH = Math.min(cfg.height, availH);
      win.style.left = `${aboutLeft}px`;
      win.style.top = `${TOPBAR_H + 14}px`;
      win.style.width = `${aboutW}px`;
      win.style.height = `${aboutH}px`;
    } else {
      const w = Math.min(cfg.width, Math.max(320, vw - 148));
      const h = Math.min(cfg.height, availH);
      const left = Math.max(122, Math.min(cfg.left, vw - w - 16));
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

  function hideContextMenu() {
    const menu = document.getElementById('os-context-menu');
    if (menu) menu.hidden = true;
  }

  function openWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;

    hideContextMenu();
    clearPendingTimer(win);
    win.classList.remove('is-minimizing', 'is-closing');

    if (isMobile()) {
      document.querySelectorAll('.os-window.is-mobile-open').forEach((other) => {
        if (other !== win) other.classList.remove('is-mobile-open');
      });
      win.style.transform = '';
      win.hidden = false;
      win.classList.remove('is-minimized');
      win.classList.add('is-mobile-open');
      document.body.style.overflow = 'hidden';
      setHomeInert(true);
      const backBtn = win.querySelector('.os-mobile-back');
      if (backBtn) backBtn.focus({ preventScroll: true });
      return;
    }

    const wasHidden = win.hidden;
    const wasMin = win.classList.contains('is-minimized');
    win.hidden = false;
    win.classList.remove('is-minimized');
    if (wasHidden && DEFAULT_LAYOUT[id]) {
      applyDesktopGeometry(win, DEFAULT_LAYOUT[id]);
    } else if (wasMin) {
      const pos = dragState.get(win) || { x: 0, y: 0 };
      win.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0px)`;
    }
    focusWindow(win);
    if (win.id === 'win-lounge' && typeof window.loadLoungeComments === 'function') {
      window.loadLoungeComments(false);
    }

    if ((wasHidden || wasMin) && !prefersReducedMotion()) {
      win.classList.add('is-opening');
      pendingTimers.set(win, window.setTimeout(() => {
        win.classList.remove('is-opening');
      }, 200));
    }
  }

  function closeWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;
    if (id === 'win-projects') stopAllInlineVideos();

    clearPendingTimer(win);

    if (isMobile()) {
      win.classList.remove('is-mobile-open', 'is-maximized', 'is-minimized', 'is-closing', 'is-minimizing');
      win.hidden = true;
      document.body.style.overflow = '';
      setHomeInert(false);
      clearUrlHash();
      syncIndicators();
      return;
    }

    if (prefersReducedMotion()) {
      win.classList.remove('is-maximized', 'is-minimized');
      win.hidden = true;
      syncIndicators();
      return;
    }

    const pos = dragState.get(win) || { x: 0, y: 0 };
    win.classList.add('is-closing');
    win.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0px) scale(0.92)`;

    pendingTimers.set(win, window.setTimeout(() => {
      win.classList.remove('is-closing', 'is-maximized', 'is-minimized');
      win.hidden = true;
      win.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0px)`;
      syncIndicators();
    }, 155));
  }

  function minimizeWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;
    if (id === 'win-projects') stopAllInlineVideos();
    if (isMobile()) {
      closeWindow(id);
      return;
    }

    clearPendingTimer(win);

    if (prefersReducedMotion()) {
      win.classList.add('is-minimized');
      win.classList.remove('is-active');
      syncIndicators();
      return;
    }

    const pos = dragState.get(win) || { x: 0, y: 0 };
    win.classList.add('is-minimizing');
    win.style.transform = `translate3d(${pos.x}px, ${pos.y + 180}px, 0px) scale(0.26)`;

    pendingTimers.set(win, window.setTimeout(() => {
      win.classList.remove('is-minimizing', 'is-active');
      win.classList.add('is-minimized');
      win.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0px)`;
      syncIndicators();
    }, 225));
  }

  function toggleMaximize(id) {
    const win = document.getElementById(id);
    if (!win || isMobile()) return;
    win.classList.toggle('is-maximized');
    focusWindow(win);
    if (win.id === 'win-lounge' && typeof window.loadLoungeComments === 'function') {
      window.loadLoungeComments(false);
    }
  }

  function resetDesktopLayout() {
    hideContextMenu();
    stopAllInlineVideos();
    document.querySelectorAll('.os-window[data-window]').forEach((win) => {
      clearPendingTimer(win);
      const cfg = DEFAULT_LAYOUT[win.id];
      if (!cfg) return;
      win.classList.remove('is-maximized', 'is-minimized', 'is-mobile-open', 'is-closing', 'is-minimizing');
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
     Smooth Window Dragging (translate3d, viewport clamped)
     ------------------------------------------------------------------------ */
  function setupDragging() {
    document.querySelectorAll('.os-window').forEach((win) => {
      const bar = win.querySelector('.os-window-bar');
      if (!bar) return;

      dragState.set(win, { x: 0, y: 0 });

      win.addEventListener('pointerdown', () => {
        if (!isMobile()) {
          hideContextMenu();
          focusWindow(win);
    if (win.id === 'win-lounge' && typeof window.loadLoungeComments === 'function') {
      window.loadLoungeComments(false);
    }
        }
      });

      bar.addEventListener('pointerdown', (e) => {
        if (isMobile()) return;
        if (e.target.closest('button, a')) return;
        if (win.classList.contains('is-maximized')) return;

        focusWindow(win);
    if (win.id === 'win-lounge' && typeof window.loadLoungeComments === 'function') {
      window.loadLoungeComments(false);
    }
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
          dragState.set(win, { x: nx, y: ny });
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
     Desktop Icon Select, Drag-to-Move, Marquee & Right-Click Context Menu
     ------------------------------------------------------------------------ */
  function clearIconSelection() {
    document.querySelectorAll('.os-desktop-icons .os-icon-btn.is-selected').forEach((el) => {
      el.classList.remove('is-selected');
    });
  }

  function alignDesktopIcons() {
    hideContextMenu();
    document.querySelectorAll('.os-desktop-icons .os-icon-btn').forEach((icon) => {
      iconPos.set(icon, { x: 0, y: 0 });
      icon.style.transform = 'translate3d(0px, 0px, 0px)';
    });
  }

  function activateDesktopIcon(icon) {
    const winId = icon.getAttribute('data-open-window');
    if (winId) {
      openWindow(winId);
      return;
    }
    if (icon.tagName === 'A' && icon.href) {
      window.open(icon.href, '_blank', 'noopener,noreferrer');
    }
  }

  function setupDesktopIcons() {
    const icons = document.querySelectorAll('.os-desktop-icons .os-icon-btn');
    icons.forEach((icon) => {
      iconPos.set(icon, { x: 0, y: 0 });
      let didDrag = false;

      icon.addEventListener('pointerdown', (e) => {
        if (isMobile() || e.button !== 0) return;
        hideContextMenu();
        didDrag = false;

        const startX = e.clientX;
        const startY = e.clientY;
        const base = iconPos.get(icon) || { x: 0, y: 0 };
        const rect = icon.getBoundingClientRect();
        const minDx = -rect.left + 8;
        const maxDx = window.innerWidth - rect.right - 8;
        const minDy = TOPBAR_H + 8 - rect.top;
        const maxDy = window.innerHeight - DOCK_RESERVE - rect.bottom;

        icon.setPointerCapture(e.pointerId);

        function onMove(ev) {
          const rawDx = ev.clientX - startX;
          const rawDy = ev.clientY - startY;
          if (!didDrag && Math.hypot(rawDx, rawDy) > 5) {
            didDrag = true;
            clearIconSelection();
            icon.classList.add('is-selected', 'is-dragging');
          }
          if (!didDrag) return;
          const dx = Math.max(minDx, Math.min(maxDx, rawDx));
          const dy = Math.max(minDy, Math.min(maxDy, rawDy));
          const nx = base.x + dx;
          const ny = base.y + dy;
          icon.style.transform = `translate3d(${nx}px, ${ny}px, 0px)`;
          iconPos.set(icon, { x: nx, y: ny });
        }

        function onUp(ev) {
          if (icon.hasPointerCapture(ev.pointerId)) {
            icon.releasePointerCapture(ev.pointerId);
          }
          icon.classList.remove('is-dragging');
          icon.removeEventListener('pointermove', onMove);
          icon.removeEventListener('pointerup', onUp);
          icon.removeEventListener('pointercancel', onUp);
        }

        icon.addEventListener('pointermove', onMove);
        icon.addEventListener('pointerup', onUp);
        icon.addEventListener('pointercancel', onUp);
      });

      icon.addEventListener('click', (e) => {
        if (isMobile()) return;
        if (didDrag) {
          e.preventDefault();
          didDrag = false;
          return;
        }
        if (icon.classList.contains('is-selected')) {
          activateDesktopIcon(icon);
          return;
        }
        e.preventDefault();
        e.stopImmediatePropagation();
        clearIconSelection();
        icon.classList.add('is-selected');
      });

      icon.addEventListener('dblclick', (e) => {
        if (isMobile()) return;
        e.preventDefault();
        activateDesktopIcon(icon);
      });

      icon.addEventListener('keydown', (e) => {
        if (isMobile()) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateDesktopIcon(icon);
        }
      });
    });
  }

  function setupMarqueeAndContextMenu() {
    const desktop = document.getElementById('os-desktop');
    const marquee = document.getElementById('os-marquee');
    const menu = document.getElementById('os-context-menu');
    if (!desktop) return;

    if (marquee) {
      desktop.addEventListener('pointerdown', (e) => {
        if (isMobile() || e.button !== 0) return;
        if (e.target.closest('.os-window, .os-icon-btn, .os-dock-wrap, .os-context-menu, .ios-home')) {
          return;
        }

        hideContextMenu();
        clearIconSelection();
        const startX = e.clientX;
        const startY = e.clientY;
        let active = false;

        function onMove(ev) {
          const w = Math.abs(ev.clientX - startX);
          const h = Math.abs(ev.clientY - startY);
          if (!active && (w > 4 || h > 4)) {
            active = true;
            marquee.hidden = false;
          }
          if (!active) return;

          const left = Math.min(startX, ev.clientX);
          const top = Math.min(startY, ev.clientY);
          marquee.style.left = `${left}px`;
          marquee.style.top = `${top}px`;
          marquee.style.width = `${w}px`;
          marquee.style.height = `${h}px`;

          const mRect = { left, top, right: left + w, bottom: top + h };
          document.querySelectorAll('.os-desktop-icons .os-icon-btn').forEach((icon) => {
            const r = icon.getBoundingClientRect();
            const hit = !(r.right < mRect.left || r.left > mRect.right || r.bottom < mRect.top || r.top > mRect.bottom);
            icon.classList.toggle('is-selected', hit);
          });
        }

        function onUp() {
          marquee.hidden = true;
          document.removeEventListener('pointermove', onMove);
          document.removeEventListener('pointerup', onUp);
        }

        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
      });
    }

    if (menu) {
      desktop.addEventListener('contextmenu', (e) => {
        if (isMobile()) return;
        if (e.target.closest('.os-window, .os-dock-wrap')) return;
        e.preventDefault();
        menu.hidden = false;
        const mw = menu.offsetWidth || 215;
        const mh = menu.offsetHeight || 250;
        const x = Math.min(e.clientX, window.innerWidth - mw - 10);
        const y = Math.min(e.clientY, window.innerHeight - mh - 10);
        menu.style.left = `${Math.max(8, x)}px`;
        menu.style.top = `${Math.max(TOPBAR_H + 6, y)}px`;
      });

      document.getElementById('ctx-align-icons')?.addEventListener('click', alignDesktopIcons);
      document.getElementById('ctx-reset-layout')?.addEventListener('click', resetDesktopLayout);
      document.getElementById('ctx-cycle-wallpaper')?.addEventListener('click', cycleWallpaper);
      document.getElementById('ctx-toggle-lang')?.addEventListener('click', () => {
        hideContextMenu();
        const target = getActiveLang() === 'id' ? 'en' : 'id';
        const btn = document.querySelector(`.os-topbar .lang-opt[data-lang="${target}"]`);
        if (btn) btn.click();
      });

      document.addEventListener('click', (e) => {
        if (!menu.hidden && !e.target.closest('#os-context-menu')) {
          hideContextMenu();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     App 1: Karya.app - Creator Feed (Search, Filter, Grid/List, Inline Video)
     ------------------------------------------------------------------------ */
  function playInlineVideo(host) {
    if (!host) return;
    const src = host.getAttribute('data-video-src');
    const poster = host.getAttribute('data-video-poster') || '';
    if (!src) return;

    stopAllInlineVideos();
    host.classList.add('is-playing');

    const video = document.createElement('video');
    video.className = 'os-inline-video';
    video.src = src;
    if (poster) video.poster = poster;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'os-video-close-btn';
    closeBtn.textContent = getActiveLang() === 'en' ? 'Close Video' : 'Tutup Video';
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      stopAllInlineVideos();
    });

    host.appendChild(video);
    host.appendChild(closeBtn);
    video.play().catch(() => {});
  }

  function setupCreatorFeed() {
    const filterBtns = document.querySelectorAll('.os-filter-btn');
    const searchInput = document.getElementById('proj-search-input');
    const cards = document.querySelectorAll('.os-proj-card');
    const spotlight = document.getElementById('proj-spotlight');
    const emptyState = document.getElementById('proj-empty-state');
    const resetBtn = document.getElementById('proj-reset-search');
    const grid = document.getElementById('os-proj-grid');
    const gridBtn = document.getElementById('proj-view-grid');
    const listBtn = document.getElementById('proj-view-list');

    let currentFilter = 'all';

    function applyFilter() {
      const q = (searchInput?.value || '').trim().toLowerCase();
      let visibleCount = 0;

      cards.forEach((card) => {
        const cat = card.getAttribute('data-category') || '';
        const hasVideo = card.getAttribute('data-has-video') === 'true';
        const hay = ((card.getAttribute('data-search') || '') + ' ' + card.textContent).toLowerCase();

        const matchCat = currentFilter === 'all'
          || (currentFilter === 'video' ? hasVideo : cat === currentFilter);
        const matchQuery = !q || hay.includes(q);
        const show = matchCat && matchQuery;

        card.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (spotlight) {
        const showSpotlight = !q && (currentFilter === 'all' || currentFilter === 'video' || currentFilter === 'ar');
        spotlight.hidden = !showSpotlight;
      }

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentFilter = btn.getAttribute('data-filter') || 'all';
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        currentFilter = 'all';
        filterBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-filter') === 'all'));
        applyFilter();
      });
    }

    if (grid && gridBtn && listBtn) {
      gridBtn.addEventListener('click', () => {
        grid.classList.remove('is-list-view');
        gridBtn.classList.add('is-active');
        listBtn.classList.remove('is-active');
      });
      listBtn.addEventListener('click', () => {
        grid.classList.add('is-list-view');
        listBtn.classList.add('is-active');
        gridBtn.classList.remove('is-active');
      });
    }

    document.querySelectorAll('[data-play-inline]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        playInlineVideo(btn.closest('.os-video-host'));
      });
    });

    document.querySelectorAll('[data-spotlight-play-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const host = spotlight?.querySelector('.os-video-host');
        playInlineVideo(host);
      });
    });
  }

  /* ------------------------------------------------------------------------
     App 2: Notes.app (Sidebar/Segmented Tabs + Tool Usage Explorer)
     ------------------------------------------------------------------------ */
  function setupNotesApp() {
    const tabBtns = document.querySelectorAll('.os-tab-btn');
    const panels = document.querySelectorAll('.os-tab-panel');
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

    const toolChips = document.querySelectorAll('.os-tool-chip');
    const readout = document.getElementById('os-tool-readout');
    toolChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        toolChips.forEach((c) => c.classList.toggle('is-active', c === chip));
        if (readout) {
          const isEn = getActiveLang() === 'en';
          readout.textContent = (isEn ? chip.getAttribute('data-tool-info-en') : chip.getAttribute('data-tool-info')) || '';
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     App 3: Store.app (Selectable Packages + Addons + Checkout to Messenger)
     ------------------------------------------------------------------------ */
  function setupStoreCalculator() {
    const cards = document.querySelectorAll('.os-tier-card[data-tier-id]');
    const addons = document.querySelectorAll('.os-addon-check input[type="checkbox"]');
    const nameEl = document.getElementById('store-selected-name');
    const metaEl = document.getElementById('store-selected-meta');
    const checkoutBtn = document.getElementById('store-checkout-btn');
    const termsDetails = document.getElementById('store-terms-details');

    if (termsDetails && !isMobile()) {
      termsDetails.setAttribute('open', '');
    }

    function getSelectedCard() {
      return document.querySelector('.os-tier-card.is-selected') || cards[0];
    }

    function updateSummary() {
      const card = getSelectedCard();
      if (!card) return;
      const isEn = getActiveLang() === 'en';
      const name = (isEn && card.getAttribute('data-tier-name-en')) || card.getAttribute('data-tier-name') || 'Full Build';
      const price = card.getAttribute('data-tier-price') || 'Rp 550.000';
      const dur = (isEn && card.getAttribute('data-tier-duration-en')) || card.getAttribute('data-tier-duration') || '3-6 minggu';
      const dp = (isEn && card.getAttribute('data-tier-dp-en')) || card.getAttribute('data-tier-dp') || '';
      if (nameEl) nameEl.textContent = `${name} (${price})`;
      if (metaEl) metaEl.textContent = `${dur} • ${dp}`;
    }

    cards.forEach((card) => {
      function select() {
        cards.forEach((c) => {
          const active = c === card;
          c.classList.toggle('is-selected', active);
          c.setAttribute('aria-checked', String(active));
        });
        updateSummary();
      }
      card.addEventListener('click', select);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });
    });

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        const card = getSelectedCard();
        const name = card?.getAttribute('data-tier-name') || 'Full Build';
        const price = card?.getAttribute('data-tier-price') || 'Rp 550.000';
        const picked = Array.from(addons).filter((i) => i.checked).map((i) => i.value);
        const scopeText = picked.length ? `\nCakupan: ${picked.join(', ')}.` : '';
        const lang = getActiveLang();

        const msg = lang === 'en'
          ? `Hi Riski, I'm interested in the ${name} package (${price}).${scopeText}\nBrief about my project: `
          : `Halo Riski, aku tertarik dengan paket ${name} (${price}).${scopeText}\nGambaran singkat proyekku: `;

        openWindow('win-contact');
        const textarea = document.getElementById('contact-msg');
        if (textarea) {
          textarea.value = msg;
          textarea.dispatchEvent(new Event('input'));
          textarea.focus();
        }
      });
    }

    updateSummary();
  }

  /* ------------------------------------------------------------------------
     App 4: Messenger (Quick Topic Chips, Live Draft Bubble, WA + Email Send)
     ------------------------------------------------------------------------ */
  function setupMessenger() {
    const copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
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
        copyBtn.classList.add('is-copied');
        copyBtn.textContent = lang === 'en' ? 'Copied!' : 'Tersalin!';
        window.setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyBtn.textContent = getActiveLang() === 'en' ? 'Copy' : 'Salin';
        }, 1800);
      });
    }

    const textarea = document.getElementById('contact-msg');
    const preview = document.getElementById('os-bubble-preview');
    const previewText = document.getElementById('os-bubble-preview-text');
    const topicChips = document.querySelectorAll('.os-topic-chip');

    function syncDraftBubble() {
      if (!textarea || !preview || !previewText) return;
      const val = textarea.value.trim();
      preview.hidden = !val;
      previewText.textContent = val;
    }

    if (textarea) {
      textarea.addEventListener('input', syncDraftBubble);
    }

    topicChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        topicChips.forEach((c) => c.classList.toggle('is-active', c === chip));
        if (textarea) {
          const isEn = getActiveLang() === 'en';
          textarea.value = (isEn ? chip.getAttribute('data-topic-msg-en') : chip.getAttribute('data-topic-msg')) || '';
          syncDraftBubble();
          textarea.focus();
        }
      });
    });

    const waBtn = document.getElementById('send-wa-btn');
    const status = document.getElementById('os-form-status');
    if (waBtn) {
      waBtn.addEventListener('click', () => {
        const name = (document.getElementById('contact-name')?.value || '').trim();
        const msg = (textarea?.value || '').trim();
        const lang = getActiveLang();
        if (!msg) {
          if (status) {
            status.textContent = lang === 'en' ? 'Please type a message first.' : 'Ketik pesan dulu ya.';
          }
          textarea?.focus();
          return;
        }
        const fullText = name ? `Halo Riski, aku ${name}.\n${msg}` : msg;
        if (status) {
          status.textContent = lang === 'en' ? 'Opening WhatsApp...' : 'Membuka WhatsApp...';
        }
        window.open(`https://wa.me/6285972535329?text=${encodeURIComponent(fullText)}`, '_blank', 'noopener,noreferrer');
      });
    }

    const form = document.getElementById('os-contact-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (document.getElementById('contact-name')?.value || '').trim();
        const email = (document.getElementById('contact-email')?.value || '').trim();
        const msg = (textarea?.value || '').trim();
        const lang = getActiveLang();

        if (!name || !email || !msg) {
          if (status) {
            status.textContent = lang === 'en'
              ? 'Please fill in name, email, and message first.'
              : 'Mohon lengkapi nama, email, dan pesan dulu ya.';
          }
          return;
        }

        const subject = encodeURIComponent(`[iqos Portfolio] Pesan dari ${name}`);
        const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\n${msg}`);
        if (status) {
          status.textContent = lang === 'en'
            ? 'Opening your email app...'
            : 'Membuka aplikasi email kamu...';
        }
        window.location.href = `mailto:iqirrt@gmail.com?subject=${subject}&body=${body}`;
      });
    }
  }

  /* ------------------------------------------------------------------------
     Lounge.app - Discord-Style Public Guestbook (Google Apps Script + Anti-Spam)
     ------------------------------------------------------------------------ */
  const GUESTBOOK_API_URL =
    'https://script.google.com/macros/s/AKfycbzwbEXB4S1abszgZ2Ibam7IdMT-OMlliraayWn-0yhsJHL1r93aGwMnohfRJC79UAO1/exec';
  const GB_COOLDOWN_MS = 30000;
  const GB_COOLDOWN_KEY = 'riskios_gb_last_post';
  const DC_AVATAR_COLORS = ['#5865F2', '#23A55A', '#F0B232', '#EB459E', '#3BA55D', '#00AFF4', '#ED4245'];

  const DC_CHANNELS = {
    'buku-tamu': {
      id: 'Tinggalkan sapaan atau jejak di portofolio ini.',
      en: 'Leave a greeting or note in this portfolio.'
    },
    'feedback': {
      id: 'Saran tampilan, UX, atau ide fitur untuk iqos.',
      en: 'Share UI, UX, or feature ideas for iqos.'
    },
    'perkenalan': {
      id: 'Kenalan singkat? Tulis nama & asalmu di sini!',
      en: 'Say hi and tell where you are visiting from!'
    }
  };

  function escapeGbText(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hashColor(name) {
    let h = 0;
    const s = String(name || 'T');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return DC_AVATAR_COLORS[h % DC_AVATAR_COLORS.length];
  }

  function hasSpamLink(text) {
    return /(https?:\/\/|www\.|bit\.ly|tinyurl\.com|t\.me\/|wa\.me\/|discord\.gg\/)/i.test(text);
  }

  function formatGbTime(raw) {
    if (!raw) return '';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return String(raw);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  const GB_CACHE_KEY = 'riskios_gb_cache_v1';

  function setupGuestbook() {
    const list = document.getElementById('gb-list');
    const countBadge = document.getElementById('dc-count-badge');
    const refreshBtn = document.getElementById('gb-refresh-btn');
    const form = document.getElementById('os-gb-form');
    const submitBtn = document.getElementById('gb-submit-btn');
    const status = document.getElementById('gb-status');
    const channelBtns = document.querySelectorAll('.dc-channel[data-dc-channel]');
    const chNameEl = document.getElementById('dc-active-channel-name');
    const chDescEl = document.getElementById('dc-active-channel-desc');
    const msgInput = document.getElementById('gb-message');

    if (!list) return;

    let activeChannel = 'buku-tamu';
    let allComments = [];
    let loadedOnce = false;
    let loadFailed = false;
    let isFetching = false;
    let hasCache = false;

    try {
      const cachedRaw = localStorage.getItem(GB_CACHE_KEY);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          allComments = parsed;
          hasCache = true;
        }
      }
    } catch (e) {}

    function setStateMessage(text) {
      list.innerHTML = `<p class="dc-state">${escapeGbText(text)}</p>`;
    }

    function updateChannelHeader() {
      const isEn = getActiveLang() === 'en';
      if (chNameEl) chNameEl.textContent = activeChannel;
      if (chDescEl && DC_CHANNELS[activeChannel]) {
        chDescEl.textContent = isEn ? DC_CHANNELS[activeChannel].en : DC_CHANNELS[activeChannel].id;
      }
      if (msgInput) {
        msgInput.placeholder = isEn
          ? `Message #${activeChannel}...`
          : `Kirim pesan ke #${activeChannel}...`;
      }
    }

    function renderComments() {
      const isEn = getActiveLang() === 'en';
      if (loadFailed) {
        setStateMessage(
          isEn
            ? 'Could not load comments yet. Paste & deploy Code.gs (doGet/doPost) in your Google Apps Script.'
            : 'Komentar belum bisa dimuat. Paste & deploy Code.gs (doGet/doPost) di Google Apps Script kamu dulu ya.'
        );
        return;
      }

      const visible = allComments.filter((item) => {
        const st = String(item.status || 'SHOW').toUpperCase();
        if (st === 'HIDE' || st === 'HIDDEN' || st === 'FALSE') return false;
        const ch = String(item.channel || 'buku-tamu').toLowerCase();
        return ch === activeChannel;
      });

      if (countBadge) {
        const totalShow = allComments.filter((i) => String(i.status || 'SHOW').toUpperCase() !== 'HIDE').length;
        countBadge.textContent = String(totalShow);
      }

      const welcomeHtml = `
        <div class="dc-welcome">
          <div class="dc-welcome-hash" aria-hidden="true">#</div>
          <h3>${isEn ? `Welcome to #${activeChannel}!` : `Selamat datang di #${activeChannel}!`}</h3>
          <p>${escapeGbText(DC_CHANNELS[activeChannel] ? (isEn ? DC_CHANNELS[activeChannel].en : DC_CHANNELS[activeChannel].id) : '')}</p>
        </div>
      `;

      if (!visible.length) {
        list.innerHTML = welcomeHtml + `<p class="dc-state">${escapeGbText(isEn ? 'No messages in this channel yet. Start the conversation!' : 'Belum ada pesan di channel ini. Mulai ngobrol duluan yuk!')}</p>`;
        return;
      }

      const msgsHtml = visible
        .map((item) => {
          const name = escapeGbText(item.name || item.nama || 'Tamu');
          const role = escapeGbText(item.role || item.peran || '');
          const message = escapeGbText(item.message || item.pesan || '');
          const time = escapeGbText(formatGbTime(item.timestamp || item.created_at || item.date));
          const initial = (name.trim().charAt(0) || '?').toUpperCase();
          const bg = hashColor(name);
          return `
            <article class="dc-msg">
              <div class="dc-avatar" style="background:${bg}" aria-hidden="true">${initial}</div>
              <div class="dc-msg-body">
                <div class="dc-msg-head">
                  <strong class="dc-username">${name}</strong>
                  ${role ? `<span class="dc-role-badge">${role}</span>` : ''}
                  ${time ? `<span class="dc-timestamp">${time}</span>` : ''}
                </div>
                <p class="dc-msg-text">${message}</p>
              </div>
            </article>
          `;
        })
        .join('');

      list.innerHTML = welcomeHtml + msgsHtml;
    }

    function setRefreshState(busy) {
      if (!refreshBtn) return;
      const isEn = getActiveLang() === 'en';
      refreshBtn.disabled = busy;
      refreshBtn.textContent = busy
        ? (isEn ? 'Syncing...' : 'Memuat...')
        : (isEn ? 'Refresh' : 'Muat Ulang');
    }

    async function loadComments(force) {
      if (isFetching) return;
      if (loadedOnce && !force) return;
      isFetching = true;
      loadFailed = false;
      const isEn = getActiveLang() === 'en';

      // Show cached messages immediately instead of blanking out
      if (hasCache && !loadedOnce) {
        renderComments();
      } else if (!allComments.length) {
        setStateMessage(isEn ? 'Loading messages...' : 'Memuat pesan...');
      }
      setRefreshState(true);

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? window.setTimeout(() => controller.abort(), 12000) : null;

      try {
        const res = await fetch(`${GUESTBOOK_API_URL}?action=list&_t=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
          signal: controller ? controller.signal : undefined
        });
        const text = await res.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseErr) {
          throw new Error('non-json');
        }
        const items = Array.isArray(data) ? data : (data.comments || data.data || []);
        allComments = items;
        hasCache = items.length > 0;
        loadedOnce = true;
        try {
          localStorage.setItem(GB_CACHE_KEY, JSON.stringify(items.slice(0, 100)));
        } catch (err) {}
        renderComments();
      } catch (err) {
        if (!hasCache) {
          loadFailed = true;
          if (countBadge) countBadge.textContent = '0';
        }
        renderComments();
      } finally {
        if (timeoutId) window.clearTimeout(timeoutId);
        isFetching = false;
        setRefreshState(false);
      }
    }

    window.loadLoungeComments = loadComments;

    channelBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = btn.getAttribute('data-dc-channel');
        if (!ch) return;
        activeChannel = ch;
        channelBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        updateChannelHeader();
        if (loadedOnce || hasCache) renderComments();
      });
    });

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => loadComments(true));
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const isEn = getActiveLang() === 'en';
        const honeypot = (document.getElementById('gb-website')?.value || '').trim();
        if (honeypot) {
          // Silently ignore bot submissions
          form.reset();
          return;
        }

        const lastPost = Number(localStorage.getItem(GB_COOLDOWN_KEY) || 0);
        const waitMs = GB_COOLDOWN_MS - (Date.now() - lastPost);
        if (waitMs > 0) {
          const sec = Math.ceil(waitMs / 1000);
          if (status) {
            status.textContent = isEn
              ? `Please wait ${sec}s before posting again.`
              : `Tunggu ${sec} detik sebelum kirim pesan lagi ya.`;
          }
          return;
        }

        const nameEl = document.getElementById('gb-name');
        const roleEl = document.getElementById('gb-role');
        const name = (nameEl?.value || '').trim();
        const role = (roleEl?.value || '').trim();
        const message = (msgInput?.value || '').trim();

        if (!name || !message) {
          if (status) {
            status.textContent = isEn
              ? 'Please enter your name and message first.'
              : 'Isi nama dan pesan dulu ya.';
          }
          return;
        }

        if (hasSpamLink(message) || hasSpamLink(name)) {
          if (status) {
            status.textContent = isEn
              ? 'Links are blocked to prevent spam.'
              : 'Link tidak diizinkan untuk mencegah spam.';
          }
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = isEn ? 'Sending...' : 'Mengirim...';
        }
        if (status) status.textContent = '';

        try {
          const res = await fetch(GUESTBOOK_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'add',
              channel: activeChannel,
              name,
              role,
              message
            })
          });
          const text = await res.text();
          let data;
          try {
            data = JSON.parse(text);
          } catch (parseErr) {
            throw new Error('non-json');
          }
          if (data && data.ok === false) {
            throw new Error(data.error || 'failed');
          }
          try { localStorage.setItem(GB_COOLDOWN_KEY, String(Date.now())); } catch (err) {}
          if (msgInput) msgInput.value = '';
          if (status) {
            status.textContent = isEn ? 'Message posted!' : 'Pesan berhasil terkirim!';
          }
          await loadComments(true);
        } catch (err) {
          if (status) {
            status.textContent = isEn
              ? 'Failed to post. Make sure Apps Script doPost is deployed.'
              : 'Gagal mengirim. Pastikan Code.gs (doPost) sudah di-deploy.';
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = isEn ? 'Send' : 'Kirim';
          }
        }
      });
    }

    updateChannelHeader();
    if (hasCache) renderComments();

    // Warm up Google Apps Script in background so opening Obrolan.app feels instant
    window.setTimeout(() => {
      if (!loadedOnce) loadComments(false);
    }, 1200);
  }

  /* ------------------------------------------------------------------------
     App 5: CV.pdf Reader (Zoom Controls + Filename Sync)
     ------------------------------------------------------------------------ */
  function setupCvReader() {
    const sheet = document.getElementById('os-pdf-sheet');
    const zoomLabel = document.getElementById('cv-zoom-label');
    const zoomOut = document.getElementById('cv-zoom-out');
    const zoomIn = document.getElementById('cv-zoom-in');
    if (!sheet || !zoomLabel) return;

    function applyZoom() {
      zoomLabel.textContent = `${cvZoom}%`;
      sheet.style.transform = isMobile() ? 'none' : `scale(${cvZoom / 100})`;
    }

    zoomOut?.addEventListener('click', () => {
      cvZoom = Math.max(85, cvZoom - 10);
      applyZoom();
    });

    zoomIn?.addEventListener('click', () => {
      cvZoom = Math.min(115, cvZoom + 10);
      applyZoom();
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
    const isEn = activeLang === 'en';
    const copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn && !copyBtn.classList.contains('is-copied')) {
      copyBtn.textContent = isEn ? 'Copy' : 'Salin';
    }
    const cvName = document.getElementById('cv-filename-label');
    if (cvName) {
      cvName.textContent = isEn ? 'CV_Riski_Raditiya_EN.pdf' : 'CV_Riski_Raditiya_ID.pdf';
    }
    const activeTool = document.querySelector('.os-tool-chip.is-active');
    const readout = document.getElementById('os-tool-readout');
    if (activeTool && readout) {
      readout.textContent = (isEn ? activeTool.getAttribute('data-tool-info-en') : activeTool.getAttribute('data-tool-info')) || '';
    }
    const selectedTier = document.querySelector('.os-tier-card.is-selected');
    const nameEl = document.getElementById('store-selected-name');
    const metaEl = document.getElementById('store-selected-meta');
    if (selectedTier && nameEl && metaEl) {
      const tName = (isEn && selectedTier.getAttribute('data-tier-name-en')) || selectedTier.getAttribute('data-tier-name') || 'Full Build';
      const tPrice = selectedTier.getAttribute('data-tier-price') || '';
      const tDur = (isEn && selectedTier.getAttribute('data-tier-duration-en')) || selectedTier.getAttribute('data-tier-duration') || '';
      const tDp = (isEn && selectedTier.getAttribute('data-tier-dp-en')) || selectedTier.getAttribute('data-tier-dp') || '';
      nameEl.textContent = `${tName} (${tPrice})`;
      metaEl.textContent = `${tDur} • ${tDp}`;
    }
    const wpBtn = document.getElementById('ctx-cycle-wallpaper');
    if (wpBtn) {
      const cur = document.body.getAttribute('data-wallpaper') || WALLPAPERS[0].key;
      const found = WALLPAPERS.find((w) => w.key === cur) || WALLPAPERS[0];
      wpBtn.textContent = isEn ? `Switch Wallpaper: ${found.label}` : `Ganti Wallpaper: ${found.label}`;
    }
  };

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function initAppsLauncher() {
    const win = document.getElementById('win-apps');
    if (!win) return;
    const chips = win.querySelectorAll('.lp-chip[data-app-filter]');
    const cards = win.querySelectorAll('#lp-apps-grid .lp-app-card[data-app-type]');
    if (!chips.length || !cards.length) return;

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const filter = chip.getAttribute('data-app-filter') || 'all';
        chips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle('is-active', active);
          c.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        cards.forEach((card) => {
          const type = card.getAttribute('data-app-type');
          const show = filter === 'all' || type === filter;
          card.hidden = !show;
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateClock();
    window.setInterval(updateClock, 15000);

    try {
      const savedWp = localStorage.getItem('riskios_wallpaper');
      applyWallpaper(savedWp || WALLPAPERS[0].key);
    } catch (e) {
      applyWallpaper(WALLPAPERS[0].key);
    }

    if (document.querySelector('.os-desktop-icons')) {
      setupDesktopIcons();
    }

    document.querySelectorAll('[data-open-window]').forEach((btn) => {
      if (btn.closest('.os-desktop-icons')) return;
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-window');
        if (id) openWindow(id);
      });
    });

    document.querySelectorAll('[data-close-window]').forEach((btn) => {
      btn.addEventListener('click', () => closeWindow(btn.getAttribute('data-close-window')));
    });
    document.querySelectorAll('[data-min-window]').forEach((btn) => {
      btn.addEventListener('click', () => minimizeWindow(btn.getAttribute('data-min-window')));
    });
    document.querySelectorAll('[data-max-window]').forEach((btn) => {
      btn.addEventListener('click', () => toggleMaximize(btn.getAttribute('data-max-window')));
    });

    document.getElementById('os-reset-layout')?.addEventListener('click', resetDesktopLayout);

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      hideContextMenu();
      const lb = document.getElementById('riskios-lightbox');
      if (lb && !lb.hidden) {
        lb.hidden = true;
        document.body.style.overflow = '';
        return;
      }
      const openSheet = document.querySelector('.os-window.is-mobile-open');
      if (openSheet) closeWindow(openSheet.id);
    });

    if (document.querySelector('.os-window[data-window]')) {
      setupDragging();
      setupMarqueeAndContextMenu();
      setupCreatorFeed();
      setupNotesApp();
      setupStoreCalculator();
      setupMessenger();
      setupCvReader();
      initAppsLauncher();
      setupGuestbook();

      if (!isMobile()) {
        resetDesktopLayout();
        const hashTarget = HASH_MAP[(window.location.hash || '').toLowerCase()];
        if (hashTarget) openWindow(hashTarget);
      } else {
        document.querySelectorAll('.os-window[data-window]').forEach((w) => {
          w.classList.remove('is-mobile-open');
          w.hidden = true;
        });
        setHomeInert(false);
        clearUrlHash();
      }

      window.addEventListener('hashchange', () => {
        if (isMobile()) return;
        const hashTarget = HASH_MAP[(window.location.hash || '').toLowerCase()];
        if (hashTarget) openWindow(hashTarget);
      });

      window.addEventListener('resize', () => {
        hideContextMenu();
        if (!isMobile()) {
          document.body.style.overflow = '';
          setHomeInert(false);
          document.querySelectorAll('.os-window.is-mobile-open').forEach((w) => {
            w.classList.remove('is-mobile-open');
          });
          document.querySelectorAll('.os-window[data-window]').forEach((w) => {
            if (!w.hidden && DEFAULT_LAYOUT[w.id] && !w.style.left) {
              applyDesktopGeometry(w, DEFAULT_LAYOUT[w.id]);
            }
          });
          syncIndicators();
        }
      });
    }
  });
})();
