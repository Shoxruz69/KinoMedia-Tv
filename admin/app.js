/* ==========================================================================
   KinoMedia Tv — Enterprise OTT Admin Studio Controller
   State persistence, optional live Express API sync, routing, search, modals
   ========================================================================== */

(function initAdminStudio(global) {
  const STORAGE_KEY = 'kinomedia_admin_studio_v1';

  const MODULE_META = {
    dashboard: { title: 'Boshqaruv Markazi' },
    dubbing: { title: 'AI Dublyaj Studiyasi' },
    drm: { title: 'Encoding & DRM Himoya' },
    catalog: { title: 'Kinolar, Seriallar & Vitrina' },
    banners: { title: 'Diagonal IMAX Bannerlar' },
    reels: { title: 'Reels Treylerlar & Fikrlar' },
    finance: { title: 'Moliya, Tariflar & Promokodlar' },
    users: { title: 'Foydalanuvchilar & Push' },
  };

  function loadInitialState() {
    const fallback = global.KinoAdminData.createDefaultState();
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        kpis: { ...fallback.kpis, ...(parsed.kpis || {}) },
        drm: { ...fallback.drm, ...(parsed.drm || {}) },
        dubbing: { ...fallback.dubbing, ...(parsed.dubbing || {}), renderStatus: 'idle', renderProgress: 0, renderStageIndex: -1 },
        heroBannerConfig: { ...fallback.heroBannerConfig, ...(parsed.heroBannerConfig || {}) },
        antiSharing: { ...fallback.antiSharing, ...(parsed.antiSharing || {}) },
        pushDraft: { ...fallback.pushDraft, ...(parsed.pushDraft || {}) },
      };
    } catch (_err) {
      return fallback;
    }
  }

  const state = loadInitialState();

  const root = document.getElementById('moduleRoot');
  const topbarTitle = document.getElementById('topbarModuleTitle');
  const sidebar = document.getElementById('adminSidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const openSidebarBtn = document.getElementById('openSidebarBtn');
  const closeSidebarBtn = document.getElementById('closeSidebarBtn');
  const pendingCommentsBadge = document.getElementById('sidebarPendingComments');
  const globalSearchInput = document.getElementById('globalSearchInput');
  const globalSearchResults = document.getElementById('globalSearchResults');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalTitle = document.getElementById('modalTitle');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalBody = document.getElementById('modalBody');
  const modalFooter = document.getElementById('modalFooter');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const toastStack = document.getElementById('toastStack');

  function saveState() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // ignore quota errors
    }
  }

  function syncBackend(endpoint, method, payload) {
    if (!global.location || global.location.protocol === 'file:') return;
    fetch(endpoint, {
      method: method || 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload ? JSON.stringify(payload) : undefined,
    }).catch(() => {
      // gracefully continue with local state if offline
    });
  }

  function toast(message, type) {
    if (!toastStack) return;
    const item = document.createElement('div');
    item.className = `toast-item ${type || 'info'}`;
    item.innerHTML = `<span>${String(message).replace(/</g, '&lt;')}</span>`;
    toastStack.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transition = 'opacity 0.2s ease';
      setTimeout(() => item.remove(), 220);
    }, 3400);
  }

  function addAudit(actor, moduleName, action, severity) {
    const d = new Date();
    const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
    state.auditLog.unshift({
      id: `au-${Date.now()}`,
      time,
      actor,
      module: moduleName,
      action,
      severity: severity || 'info',
    });
    if (state.auditLog.length > 35) {
      state.auditLog = state.auditLog.slice(0, 35);
    }
  }

  function openModal({ title, subtitle, bodyHtml, footerHtml, onMount }) {
    if (!modalBackdrop) return;
    modalTitle.textContent = title || '';
    modalSubtitle.textContent = subtitle || '';
    modalBody.innerHTML = bodyHtml || '';
    modalFooter.innerHTML = footerHtml || '';
    modalBackdrop.classList.remove('hidden');

    modalBackdrop.querySelectorAll('[data-modal-close]').forEach(btn => {
      btn.addEventListener('click', closeModal);
    });

    if (typeof onMount === 'function') {
      onMount(modalBackdrop);
    }
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.add('hidden');
  }

  modalCloseBtn?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', e => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (modalBackdrop && !modalBackdrop.classList.contains('hidden')) {
      closeModal();
    } else if (sidebar && sidebar.classList.contains('is-open')) {
      closeMobileDrawer();
    }
  });

  // Intercept browser/Android hardware Back when Admin drawer or modal is open
  global.addEventListener('popstate', () => {
    if (modalBackdrop && !modalBackdrop.classList.contains('hidden')) {
      closeModal();
    } else if (sidebar && sidebar.classList.contains('is-open')) {
      closeMobileDrawer();
    }
  });

  function closeMobileDrawer() {
    sidebar?.classList.remove('is-open');
    sidebarOverlay?.classList.remove('is-open');
  }

  openSidebarBtn?.addEventListener('click', () => {
    sidebar?.classList.add('is-open');
    sidebarOverlay?.classList.add('is-open');
    if (global.history && typeof global.history.pushState === 'function') {
      global.history.pushState({ adminDrawer: true }, '');
    }
  });
  closeSidebarBtn?.addEventListener('click', closeMobileDrawer);
  sidebarOverlay?.addEventListener('click', closeMobileDrawer);

  function updateSidebarBadges() {
    if (pendingCommentsBadge) {
      const pending = state.comments.filter(
        c => c.status === 'Kutilmoqda' || c.status === 'Shikoyat qilingan'
      ).length;
      pendingCommentsBadge.textContent = String(pending);
      pendingCommentsBadge.classList.toggle('hidden', pending === 0);
    }
  }

  function switchModule(modKey) {
    if (!MODULE_META[modKey]) return;
    if (state.activeModule === 'banners' && modKey !== 'banners') {
      global.KinoAdminOpsModules.clearImaxTimer();
    }
    if (state.activeModule === 'dubbing' && modKey !== 'dubbing') {
      global.KinoVoiceEngine.stopPreview();
    }
    state.activeModule = modKey;
    saveState();
    closeMobileDrawer();
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const api = {
    render,
    switchModule,
    saveState,
    syncBackend,
    toast,
    addAudit,
    openModal,
    closeModal,
  };

  function render() {
    if (!root) return;
    const mod = state.activeModule || 'dashboard';
    const meta = MODULE_META[mod] || MODULE_META.dashboard;
    if (topbarTitle) topbarTitle.textContent = meta.title;

    document.querySelectorAll('.nav-item[data-module]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-module') === mod);
    });

    updateSidebarBadges();

    const ctx = { state, root, api };
    switch (mod) {
      case 'dashboard':
        global.KinoAdminCoreModules.renderDashboard(ctx);
        break;
      case 'dubbing':
        global.KinoAdminCoreModules.renderDubbing(ctx);
        break;
      case 'drm':
        global.KinoAdminCoreModules.renderDrm(ctx);
        break;
      case 'catalog':
        global.KinoAdminCoreModules.renderCatalog(ctx);
        break;
      case 'banners':
        global.KinoAdminOpsModules.renderBanners(ctx);
        break;
      case 'reels':
        global.KinoAdminOpsModules.renderReels(ctx);
        break;
      case 'finance':
        global.KinoAdminOpsModules.renderFinance(ctx);
        break;
      case 'users':
        global.KinoAdminOpsModules.renderUsers(ctx);
        break;
      default:
        global.KinoAdminCoreModules.renderDashboard(ctx);
    }
  }

  // Bind Sidebar Navigation
  document.querySelectorAll('.nav-item[data-module]').forEach(btn => {
    btn.addEventListener('click', () => {
      switchModule(btn.getAttribute('data-module'));
    });
  });

  // Global Quick Search across Catalog, Users, Promocodes, and Reels
  if (globalSearchInput && globalSearchResults) {
    globalSearchInput.addEventListener('input', () => {
      const q = globalSearchInput.value.trim().toLowerCase();
      if (!q) {
        globalSearchResults.classList.add('hidden');
        globalSearchResults.innerHTML = '';
        return;
      }

      const hits = [];
      state.catalog.forEach(m => {
        if (`${m.title} ${m.genre}`.toLowerCase().includes(q)) {
          hits.push({ title: m.title, sub: `Katalog • ${m.tier} • ★ ${m.rating}`, mod: 'catalog', query: m.title });
        }
      });
      state.users.forEach(u => {
        if (`${u.name} ${u.phone} ${u.city}`.toLowerCase().includes(q)) {
          hits.push({ title: u.name, sub: `Foydalanuvchi • ${u.phone}`, mod: 'users', query: u.name });
        }
      });
      state.promoCodes.forEach(p => {
        if (`${p.code} ${p.discountLabel}`.toLowerCase().includes(q)) {
          hits.push({ title: p.code, sub: `Promokod • ${p.discountLabel}`, mod: 'finance', query: '' });
        }
      });
      state.reels.forEach(r => {
        if (r.title.toLowerCase().includes(q)) {
          hits.push({ title: r.title, sub: `Reels Treyler • ${r.views}`, mod: 'reels', query: '' });
        }
      });

      if (hits.length === 0) {
        globalSearchResults.innerHTML = `<div style="padding:12px 14px; color:#8492A6; font-size:12.5px;">"${q.replace(/</g, '&lt;')}" bo'yicha natija topilmadi</div>`;
      } else {
        globalSearchResults.innerHTML = hits
          .slice(0, 7)
          .map(
            (h, idx) => `
            <button type="button" class="search-result-item" data-hit-idx="${idx}">
              <div>
                <div style="font-weight:700; font-size:13px;">${h.title.replace(/</g, '&lt;')}</div>
                <div class="search-result-sub">${h.sub.replace(/</g, '&lt;')}</div>
              </div>
              <span class="badge badge-cyan">&rarr;</span>
            </button>
          `
          )
          .join('');
        globalSearchResults.querySelectorAll('[data-hit-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            const hit = hits[Number(btn.getAttribute('data-hit-idx'))];
            if (!hit) return;
            if (hit.mod === 'catalog') state.catalogQuery = hit.query;
            if (hit.mod === 'users') state.userQuery = hit.query;
            globalSearchInput.value = '';
            globalSearchResults.classList.add('hidden');
            switchModule(hit.mod);
          });
        });
      }
      globalSearchResults.classList.remove('hidden');
    });

    document.addEventListener('click', e => {
      if (!globalSearchResults.contains(e.target) && e.target !== globalSearchInput) {
        globalSearchResults.classList.add('hidden');
      }
    });
  }

  // Hydrate live state from Express backend when hosted over HTTP
  if (global.location && global.location.protocol !== 'file:') {
    fetch('/api/v1/admin/state')
      .then(res => (res.ok ? res.json() : null))
      .then(remote => {
        if (!remote) return;
        if (typeof remote.aiDubbedCount === 'number' && remote.aiDubbedCount > state.kpis.aiDubbedCount) {
          state.kpis.aiDubbedCount = remote.aiDubbedCount;
        }
        if (remote.drm) {
          state.drm = { ...state.drm, ...remote.drm };
        }
        render();
      })
      .catch(() => {
        // offline fallback already rendered
      });
  }

  // Initial Render
  render();
})(window);
