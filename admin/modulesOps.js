/* ==========================================================================
   KinoMedia Tv Admin Studio — Modules 5–8 Renderers & Controllers
   5. Diagonal IMAX Bannerlar (Live Interactive Diagonal Wipe Preview + Director)
   6. Reels Treylerlar & Fikrlar (Vertical Feed & Comment Moderation)
   7. Moliya, Tariflar & Promokodlar (Click & Payme Monetization)
   8. Foydalanuvchilar & Push (Anti-Sharing Device Limits & Broadcast Center)
   ========================================================================== */

(function attachOpsModules(global) {
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatUzs(num) {
    return `${Number(num || 0).toLocaleString('en-US')} UZS`;
  }

  /* ========================================================================
     MODULE 5: DIAGONAL IMAX BANNERLAR (HERO SHOWCASE DIRECTOR)
     ======================================================================== */
  let imaxAutoTimer = null;

  function clearImaxTimer() {
    if (imaxAutoTimer) {
      clearInterval(imaxAutoTimer);
      imaxAutoTimer = null;
    }
  }

  function renderBanners(ctx) {
    clearImaxTimer();
    const { state, root, api } = ctx;
    const cfg = state.heroBannerConfig;
    const activeSlides = state.heroSlides.filter(s => s.active);
    const displaySlides = activeSlides.length > 0 ? activeSlides : state.heroSlides;
    if (cfg.activeIndex >= displaySlides.length) cfg.activeIndex = 0;
    const initialSlide = displaySlides[cfg.activeIndex] || displaySlides[0];

    root.innerHTML = `
      <section class="grid-imax-split">
        <!-- LEFT: Live Interactive 26px-Rounded Diagonal IMAX Mini-Preview -->
        <div class="card">
          <div class="card-header" style="margin-bottom:12px;">
            <div>
              <h2 class="card-title">Jonli Diagonal IMAX Oldindan Ko'rish</h2>
              <p class="card-subtitle">14px chetki hoshiya &bull; 26px burchak &bull; Yumshoq oq diagonal nur</p>
            </div>
            <span class="badge badge-cyan">${(cfg.autoAdvanceMs / 1000).toFixed(0)}s avto</span>
          </div>

          <div class="imax-phone-shell">
            <div class="imax-phone-header">
              <svg width="24" height="24" viewBox="0 0 100 100" aria-hidden="true">
                <polygon points="12,10 26,22 26,78 12,90" fill="#29B6F6" />
                <polygon points="26,10 40,10 40,90 26,90" fill="#E6ECF2" />
                <polygon points="12,10 26,10 26,22" fill="#0B4F71" />
                <polygon points="12,90 26,78 26,90" fill="#0B4F71" />
                <polygon points="36,56 50,44 86,90 66,90" fill="#E6ECF2" />
                <polygon points="32,60 44,50 68,90 52,90" fill="#29B6F6" />
                <polygon points="34,58 46,48 53,58 41,68" fill="#0B4F71" />
                <polygon points="12,56 58,10 74,10 24,62" fill="#0B4F71" />
                <polygon points="24,52 66,10 86,10 38,60" fill="#F1F5F9" />
                <polygon points="56,10 66,10 52,24 42,24" fill="#29B6F6" />
                <path d="M 65 34 L 91 49 C 94 50.8 94 54.2 91 56 L 65 71 C 62.5 72.4 60 70.8 60 68 L 60 37 C 60 34.2 62.5 32.6 65 34 Z" fill="#F59E0B" />
                <path d="M 62 34.5 L 87 49 C 89.8 50.6 89.8 54.4 87 56 L 62 70.5 C 59.6 71.9 57 70.2 57 67.5 L 57 37.5 C 57 34.8 59.6 33.1 62 34.5 Z" fill="#29B6F6" />
              </svg>
              <span style="font-size:15px; font-weight:800; color:#FFFFFF;">KinoMedia</span>
              <span class="brand-tv-pill" style="font-size:10px; padding:1px 7px;">Tv</span>
            </div>

            <div class="imax-banner-outer">
              <div id="imaxPreviewStage" class="imax-banner-stage" title="Chapga yoki o'ngga suring">
                <img id="imaxBaseImg" class="imax-artwork" src="${esc(global.KinoAdminData.resolveArtUrl(initialSlide?.poster))}" alt="${esc(initialSlide?.title)}" draggable="false" />
                <div id="imaxWipeLayer" class="imax-wipe-layer">
                  <img id="imaxNextImg" src="${esc(global.KinoAdminData.resolveArtUrl(initialSlide?.poster))}" alt="" draggable="false" />
                </div>
                <div id="imaxLightBeam" class="imax-light-beam"></div>
                <div class="imax-vignette">
                  <div id="imaxTitleEl" class="imax-title">${esc(initialSlide?.title || '')}</div>
                </div>
              </div>
            </div>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:14px;">
            <button type="button" id="imaxPrevBtn" class="btn btn-secondary btn-sm">&larr; Orqaga (68&deg;)</button>
            <button type="button" id="imaxToggleAutoBtn" class="btn btn-secondary btn-sm">
              ${cfg.autoPlayPreview ? '&#9208; Avto-slayd: Yoqilgan' : '&#9654; Avto-slayd: Pauza'}
            </button>
            <button type="button" id="imaxNextBtn" class="btn btn-primary btn-sm">Oldinga (112&deg;) &rarr;</button>
          </div>
        </div>

        <!-- RIGHT: Hero Slides Director & Timing Settings -->
        <div style="display:flex; flex-direction:column; gap:18px;">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">IMAX Bannerlar Navbati va Tartibi</h2>
                <p class="card-subtitle">Asosiy ekrandagi bannerlar ketma-ketligini boshqaring va jonli nashr qiling</p>
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" id="openAddBannerBtn" class="btn btn-secondary">+ Yangi Banner</button>
                <button type="button" id="publishBannersBtn" class="btn btn-primary">Ilovaga Nashr Qilish</button>
              </div>
            </div>

            <div class="grid-2" style="margin-bottom:16px;">
              <div class="field-group">
                <label class="field-label" for="imaxIntervalSelect">Avtomatik almashish oralig'i</label>
                <select id="imaxIntervalSelect" class="select">
                  ${[2000, 3000, 4000, 5000]
                    .map(ms => `<option value="${ms}" ${cfg.autoAdvanceMs === ms ? 'selected' : ''}>${ms / 1000} soniya${ms === 3000 ? ' (Tavsiya etiladi)' : ''}</option>`)
                    .join('')}
                </select>
              </div>
              <div class="field-group">
                <label class="field-label">Diagonal Animatsiya Profili</label>
                <div class="input" style="color:#1AD2F3; font-weight:700;">620ms &bull; 112&deg;/68&deg; &bull; Yumshoq oq nur</div>
              </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:10px;">
              ${state.heroSlides
                .map(
                  (sl, idx) => `
                  <div class="imax-slide-item ${initialSlide && initialSlide.id === sl.id ? 'is-selected' : ''}">
                    <div style="display:flex; align-items:center; gap:12px; min-width:0;">
                      <span class="badge badge-slate tabular">#${idx + 1}</span>
                      <img class="poster-thumb-wide" src="${esc(global.KinoAdminData.resolveArtUrl(sl.poster))}" alt="${esc(sl.title)}" />
                      <div style="min-width:0;">
                        <div class="cell-title">${esc(sl.title)}</div>
                        <div class="cell-sub">Bog'langan ID: ${esc(sl.movieId)}</div>
                      </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <button type="button" class="badge badge-clickable ${sl.active ? 'badge-emerald' : 'badge-slate'}" data-banner-toggle="${esc(sl.id)}">${sl.active ? 'Faol' : 'Yashirin'}</button>
                      <button type="button" class="icon-btn" data-banner-up="${idx}" ${idx === 0 ? 'disabled' : ''} title="Yuqoriga">&uarr;</button>
                      <button type="button" class="icon-btn" data-banner-down="${idx}" ${idx === state.heroSlides.length - 1 ? 'disabled' : ''} title="Pastga">&darr;</button>
                      <button type="button" class="btn btn-danger btn-sm" data-banner-del="${esc(sl.id)}">O'chirish</button>
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>
    `;

    // Diagonal IMAX Wipe Animation Controller inside Module 5 Preview
    const stage = root.querySelector('#imaxPreviewStage');
    const baseImg = root.querySelector('#imaxBaseImg');
    const wipeLayer = root.querySelector('#imaxWipeLayer');
    const nextImg = root.querySelector('#imaxNextImg');
    const lightBeam = root.querySelector('#imaxLightBeam');
    const titleEl = root.querySelector('#imaxTitleEl');

    let isAnimating = false;
    let current = cfg.activeIndex;

    function triggerWipe(direction) {
      if (isAnimating || displaySlides.length <= 1 || !baseImg || !wipeLayer || !nextImg || !lightBeam || !titleEl) return;
      isAnimating = true;

      const target = (current + direction + displaySlides.length) % displaySlides.length;
      const targetSlide = displaySlides[target];
      nextImg.src = global.KinoAdminData.resolveArtUrl(targetSlide.poster);

      titleEl.style.opacity = '0';
      titleEl.style.transform = 'translateY(6px)';

      const duration = cfg.wipeDurationMs || 620;
      const start = performance.now();
      const slant = 16;
      let swappedTitle = false;

      function frame(now) {
        const raw = Math.min(1, (now - start) / duration);
        const t = 1 - Math.pow(1 - raw, 3);

        if (direction === 1) {
          const topX = -slant + t * (100 + slant * 2);
          const botX = topX - slant;
          wipeLayer.style.clipPath = `polygon(0% 0%, ${topX}% 0%, ${botX}% 100%, 0% 100%)`;
          lightBeam.style.left = `${(topX + botX) / 2}%`;
          lightBeam.style.transform = 'translateX(-50%) rotate(14deg)';
        } else {
          const topX = 100 + slant - t * (100 + slant * 2);
          const botX = topX + slant;
          wipeLayer.style.clipPath = `polygon(${topX}% 0%, 100% 0%, 100% 100%, ${botX}% 100%)`;
          lightBeam.style.left = `${(topX + botX) / 2}%`;
          lightBeam.style.transform = 'translateX(-50%) rotate(-14deg)';
        }

        lightBeam.style.opacity = String(Math.sin(raw * Math.PI) * 0.9);

        if (!swappedTitle && raw >= 0.42) {
          swappedTitle = true;
          titleEl.textContent = targetSlide.title;
          titleEl.style.opacity = '1';
          titleEl.style.transform = 'translateY(0)';
        }

        if (raw < 1) {
          requestAnimationFrame(frame);
        } else {
          baseImg.src = global.KinoAdminData.resolveArtUrl(targetSlide.poster);
          wipeLayer.style.clipPath = 'polygon(0 0, 0 0, 0 100%, 0 100%)';
          lightBeam.style.opacity = '0';
          titleEl.textContent = targetSlide.title;
          titleEl.style.opacity = '1';
          titleEl.style.transform = 'translateY(0)';
          current = target;
          cfg.activeIndex = target;
          isAnimating = false;
        }
      }

      requestAnimationFrame(frame);
    }

    function restartAuto() {
      clearImaxTimer();
      if (cfg.autoPlayPreview && displaySlides.length > 1) {
        imaxAutoTimer = setInterval(() => {
          if (state.activeModule === 'banners') {
            triggerWipe(1);
          } else {
            clearImaxTimer();
          }
        }, cfg.autoAdvanceMs);
      }
    }

    restartAuto();

    // Pointer swipe inside mini preview
    if (stage) {
      let startX = 0;
      let down = false;
      stage.addEventListener('pointerdown', e => {
        down = true;
        startX = e.clientX;
        clearImaxTimer();
      });
      stage.addEventListener('pointerup', e => {
        if (!down) return;
        down = false;
        const dx = e.clientX - startX;
        if (dx <= -40) triggerWipe(1);
        else if (dx >= 40) triggerWipe(-1);
        restartAuto();
      });
    }

    root.querySelector('#imaxNextBtn')?.addEventListener('click', () => {
      triggerWipe(1);
      restartAuto();
    });
    root.querySelector('#imaxPrevBtn')?.addEventListener('click', () => {
      triggerWipe(-1);
      restartAuto();
    });
    root.querySelector('#imaxToggleAutoBtn')?.addEventListener('click', () => {
      cfg.autoPlayPreview = !cfg.autoPlayPreview;
      api.render();
    });
    root.querySelector('#imaxIntervalSelect')?.addEventListener('change', e => {
      cfg.autoAdvanceMs = Number(e.target.value);
      api.saveState();
      api.toast(`Avto-slayd vaqti ${cfg.autoAdvanceMs / 1000} soniya qilib sozlandi.`, 'info');
      api.render();
    });

    root.querySelector('#publishBannersBtn')?.addEventListener('click', () => {
      api.addAudit('Shoxruz (Super Admin)', 'IMAX Banner', `${activeSlides.length} ta Diagonal IMAX banner ilovaga jonli nashr qilindi`, 'success');
      api.saveState();
      api.toast(`Diagonal IMAX bannerlar (${activeSlides.length} ta slayd) ilovaga nashr qilindi!`, 'success');
    });

    root.querySelectorAll('[data-banner-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sl = state.heroSlides.find(s => s.id === btn.getAttribute('data-banner-toggle'));
        if (sl) {
          sl.active = !sl.active;
          api.saveState();
          api.render();
        }
      });
    });

    root.querySelectorAll('[data-banner-up]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-banner-up'));
        if (i > 0) {
          const tmp = state.heroSlides[i - 1];
          state.heroSlides[i - 1] = state.heroSlides[i];
          state.heroSlides[i] = tmp;
          api.saveState();
          api.render();
        }
      });
    });

    root.querySelectorAll('[data-banner-down]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-banner-down'));
        if (i < state.heroSlides.length - 1) {
          const tmp = state.heroSlides[i + 1];
          state.heroSlides[i + 1] = state.heroSlides[i];
          state.heroSlides[i] = tmp;
          api.saveState();
          api.render();
        }
      });
    });

    root.querySelectorAll('[data-banner-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.heroSlides.length <= 1) {
          api.toast("Kamida bitta faol banner qolishi kerak.", 'warning');
          return;
        }
        const id = btn.getAttribute('data-banner-del');
        state.heroSlides = state.heroSlides.filter(s => s.id !== id);
        api.saveState();
        api.render();
      });
    });

    root.querySelector('#openAddBannerBtn')?.addEventListener('click', () => {
      api.openModal({
        title: "+ Yangi Diagonal IMAX Banner Qo'shish",
        subtitle: "Bosh sahifadagi Diagonal IMAX karuseliga yangi slayd qo'shing",
        bodyHtml: `
          <div class="field-group">
            <label class="field-label" for="newBannerTitle">Banner Sarlavhasi (KATTA HARFLARDA)</label>
            <input id="newBannerTitle" class="input" placeholder="Masalan: MATRITSA: QAYTA YUKLASH" />
          </div>
          <div class="field-group">
            <label class="field-label" for="newBannerMovie">Bog'langan film</label>
            <select id="newBannerMovie" class="select">
              ${state.catalog.map(m => `<option value="${esc(m.id)}">${esc(m.title)}</option>`).join('')}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="newBannerArt">IMAX Fon Rasmi</label>
            <select id="newBannerArt" class="select">
              ${global.KinoAdminData.ART_OPTIONS.map(a => `<option value="${a.key}">${esc(a.label)}</option>`).join('')}
            </select>
          </div>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-modal-close>Bekor qilish</button>
          <button type="button" class="btn btn-primary" id="saveNewBannerBtn">Banner qo'shish</button>
        `,
        onMount: modalEl => {
          modalEl.querySelector('#saveNewBannerBtn')?.addEventListener('click', () => {
            const title = (modalEl.querySelector('#newBannerTitle').value || '').trim().toUpperCase();
            if (!title) {
              api.toast('Banner sarlavhasini kiriting.', 'warning');
              return;
            }
            state.heroSlides.unshift({
              id: `hs-${Date.now()}`,
              movieId: modalEl.querySelector('#newBannerMovie').value,
              title,
              poster: modalEl.querySelector('#newBannerArt').value,
              active: true,
            });
            cfg.activeIndex = 0;
            api.addAudit('Shoxruz (Super Admin)', 'IMAX Banner', `Yangi IMAX banner qo'shildi: "${title}"`, 'success');
            api.closeModal();
            api.saveState();
            api.toast(`"${title}" Diagonal IMAX lentasiga qo'shildi.`, 'success');
            api.render();
          });
        },
      });
    });
  }

  /* ========================================================================
     MODULE 6: REELS TREYLERLAR & FIKRLAR MODERATSIYASI
     ======================================================================== */
  function renderReels(ctx) {
    const { state, root, api } = ctx;
    const cFilter = state.commentFilter || 'Barchasi';
    const filteredComments = state.comments.filter(c => cFilter === 'Barchasi' || c.status === cFilter);

    root.innerHTML = `
      <section class="grid-2">
        <!-- Left: Vertical Reels Feed Manager -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Vertikal Reels Treylerlar Lentasi</h2>
              <p class="card-subtitle">Treyler ko'rishlari, CTR va to'liq filmga o'tish ulanishlari</p>
            </div>
            <button type="button" id="openAddReelBtn" class="btn btn-primary btn-sm">+ Yangi Treyler</button>
          </div>

          <div style="display:flex; flex-direction:column; gap:12px;">
            ${state.reels
              .map(
                r => `
                <div class="reel-card">
                  <img class="reel-thumb" src="${esc(global.KinoAdminData.resolveArtUrl(r.poster))}" alt="${esc(r.title)}" />
                  <div style="flex:1; min-width:0;">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:3px;">
                      <div class="cell-title">${esc(r.title)}</div>
                      <button type="button" class="badge badge-clickable ${r.active ? 'badge-emerald' : 'badge-slate'}" data-reel-toggle="${esc(r.id)}">${r.active ? 'Faol' : 'Pauzada'}</button>
                    </div>
                    <div class="cell-sub" style="margin-bottom:8px;">${esc(r.dubbing)}</div>
                    <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap; font-size:12px; color:#C5D0DF;">
                      <span class="tabular">Ko'rishlar: <strong>${esc(r.views)}</strong></span>
                      <span class="tabular">Layk: <strong>${esc(r.likes)}</strong></span>
                      <span class="badge badge-cyan tabular">CTR: ${esc(r.ctr)}</span>
                    </div>
                  </div>
                  <button type="button" class="btn btn-danger btn-sm" data-reel-del="${esc(r.id)}">O'chirish</button>
                </div>
              `
              )
              .join('')}
          </div>
        </div>

        <!-- Right: Comment Moderation Queue -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Fikrlar Moderatsiyasi Navbati</h2>
              <p class="card-subtitle">Avtomatik spam/spoyler tahlili va 1-bosishda tasdiqlash yoki o'chirish</p>
            </div>
            <span class="badge badge-amber">${state.comments.filter(c => c.status === 'Kutilmoqda' || c.status === 'Shikoyat qilingan').length} ta kutilmoqda</span>
          </div>

          <div class="pill-bar" style="margin-bottom:14px;">
            ${['Barchasi', 'Kutilmoqda', 'Tasdiqlangan', 'Shikoyat qilingan', "O'chirilgan"]
              .map(f => `<button type="button" class="filter-pill ${cFilter === f ? 'is-active' : ''}" data-comment-filter="${f}">${f}</button>`)
              .join('')}
          </div>

          <div style="display:flex; flex-direction:column; gap:10px;">
            ${
              filteredComments.length === 0
                ? `<div class="card-alt" style="text-align:center; color:#8492A6; padding:26px;">Bu toifada fikrlar yo'q.</div>`
                : filteredComments
                    .map(
                      c => `
                  <div class="comment-mod-card">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                      <div>
                        <strong style="color:#FFFFFF;">${esc(c.user)}</strong>
                        <span class="cell-sub"> &bull; ${esc(c.trailer)} &bull; ${esc(c.time)}</span>
                      </div>
                      <div style="display:flex; gap:6px;">
                        <span class="badge ${c.risk === 'Spam' ? 'badge-crimson' : c.risk === 'Tekshiruv kerak' ? 'badge-amber' : 'badge-emerald'}">AI: ${esc(c.risk)}</span>
                        <span class="badge ${c.status === 'Tasdiqlangan' ? 'badge-emerald' : c.status === "O'chirilgan" ? 'badge-crimson' : 'badge-cyan'}">${esc(c.status)}</span>
                      </div>
                    </div>
                    <div style="font-size:13px; color:#E2E8F0; line-height:1.45;">${esc(c.text)}</div>
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                      <button type="button" class="btn btn-emerald btn-sm" data-c-approve="${esc(c.id)}">Tasdiqlash</button>
                      <button type="button" class="btn btn-danger btn-sm" data-c-remove="${esc(c.id)}">O'chirish</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-c-block="${esc(c.id)}">Muallifni bloklash</button>
                    </div>
                  </div>
                `
                    )
                    .join('')
            }
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-reel-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = state.reels.find(x => x.id === btn.getAttribute('data-reel-toggle'));
        if (r) {
          r.active = !r.active;
          api.saveState();
          api.toast(`"${r.title}" ${r.active ? 'faollashtirildi' : 'pauzaga qo\'yildi'}.`, 'info');
          api.render();
        }
      });
    });

    root.querySelectorAll('[data-reel-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-reel-del');
        state.reels = state.reels.filter(x => x.id !== id);
        api.saveState();
        api.toast("Treyler lentadan o'chirildi.", 'warning');
        api.render();
      });
    });

    root.querySelector('#openAddReelBtn')?.addEventListener('click', () => {
      api.openModal({
        title: '+ Yangi Reels Treyler Yuklash',
        subtitle: "Vertikal Reels lentasiga yangi premyera treylerini qo'shing",
        bodyHtml: `
          <div class="field-group">
            <label class="field-label" for="reelTitleInp">Treyler sarlavhasi</label>
            <input id="reelTitleInp" class="input" placeholder="Masalan: Oppenheimer — Rasmiy O'zbekcha Treyler" />
          </div>
          <div class="field-group">
            <label class="field-label" for="reelMovieSel">Bog'langan to'liq film</label>
            <select id="reelMovieSel" class="select">
              ${state.catalog.map(m => `<option value="${esc(m.id)}">${esc(m.title)}</option>`).join('')}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="reelArtSel">Muqova rasmi</label>
            <select id="reelArtSel" class="select">
              ${global.KinoAdminData.ART_OPTIONS.map(a => `<option value="${a.key}">${esc(a.label)}</option>`).join('')}
            </select>
          </div>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-modal-close>Bekor qilish</button>
          <button type="button" class="btn btn-primary" id="saveNewReelBtn">Reels'ga joylash</button>
        `,
        onMount: modalEl => {
          modalEl.querySelector('#saveNewReelBtn')?.addEventListener('click', () => {
            const title = (modalEl.querySelector('#reelTitleInp').value || '').trim();
            if (!title) {
              api.toast('Treyler sarlavhasini kiriting.', 'warning');
              return;
            }
            state.reels.unshift({
              id: `rl-${Date.now()}`,
              movieId: modalEl.querySelector('#reelMovieSel').value,
              title,
              dubbing: "6-ovozli AI O'zbekcha",
              views: '1.2k',
              likes: '340',
              comments: 12,
              ctr: '24.0%',
              poster: modalEl.querySelector('#reelArtSel').value,
              active: true,
            });
            api.addAudit('Shoxruz (Super Admin)', 'Reels', `Yangi Reels treyler joylandi: "${title}"`, 'success');
            api.closeModal();
            api.saveState();
            api.toast(`"${title}" Reels lentasiga joylandi.`, 'success');
            api.render();
          });
        },
      });
    });

    root.querySelectorAll('[data-comment-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.commentFilter = btn.getAttribute('data-comment-filter');
        api.render();
      });
    });

    root.querySelectorAll('[data-c-approve]').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = state.comments.find(x => x.id === btn.getAttribute('data-c-approve'));
        if (c) {
          c.status = 'Tasdiqlangan';
          api.saveState();
          api.toast(`${c.user} fikri tasdiqlandi.`, 'success');
          api.render();
        }
      });
    });

    root.querySelectorAll('[data-c-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = state.comments.find(x => x.id === btn.getAttribute('data-c-remove'));
        if (c) {
          c.status = "O'chirilgan";
          api.addAudit('Shoxruz (Super Admin)', 'Moderatsiya', `${c.user} fikri o'chirildi`, 'warning');
          api.saveState();
          api.toast("Fikr o'chirildi.", 'warning');
          api.render();
        }
      });
    });

    root.querySelectorAll('[data-c-block]').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = state.comments.find(x => x.id === btn.getAttribute('data-c-block'));
        if (c) {
          c.status = "O'chirilgan";
          const matchedUser = state.users.find(u => u.phone === c.phone);
          if (matchedUser) matchedUser.status = 'Bloklangan';
          api.addAudit('Shoxruz (Super Admin)', 'Moderatsiya', `Muallif ${c.user} (${c.phone}) bloklandi`, 'danger');
          api.saveState();
          api.toast(`Muallif ${c.user} bloklandi va fikri o'chirildi.`, 'danger');
          api.render();
        }
      });
    });
  }

  /* ========================================================================
     MODULE 7: MOLIYA, TARIFLAR & PROMOKODLAR (CLICK & PAYME)
     ======================================================================== */
  function renderFinance(ctx) {
    const { state, root, api } = ctx;
    const txFilter = state.txFilter || 'Barchasi';
    const visibleTx = state.transactions.filter(t => txFilter === 'Barchasi' || t.provider === txFilter);

    root.innerHTML = `
      <!-- Monetization KPIs -->
      <section class="grid-4">
        <div class="kpi-card">
          <div class="kpi-label">Click Oylik Tushum</div>
          <div class="kpi-value" style="font-size:20px; color:#1AD2F3;">107,010,000 UZS</div>
          <div class="kpi-meta">58% umumiy ulush</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Payme Oylik Tushum</div>
          <div class="kpi-value" style="font-size:20px; color:#29B6F6;">77,490,000 UZS</div>
          <div class="kpi-meta cyan">42% umumiy ulush</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">O'rtacha Chek (ARPU)</div>
          <div class="kpi-value" style="font-size:20px;">36,400 UZS</div>
          <div class="kpi-meta">+11.2% o'sish</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Obuna Bekor Qilish (Churn)</div>
          <div class="kpi-value" style="font-size:20px;">3.8%</div>
          <div class="kpi-meta amber">Target &lt; 5.0%</div>
        </div>
      </section>

      <!-- Subscription Plans -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">VIP Obuna Tarif Rejalari</h2>
            <p class="card-subtitle">Narxlar, bir vaqtdagi qurilmalar limiti va tarif faolligini boshqaring</p>
          </div>
          <span class="badge badge-emerald">Click &amp; Payme Avto-To'lov Faol</span>
        </div>

        <div class="grid-4">
          ${state.plans
            .map(
              p => `
              <div class="plan-card">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <div class="cell-title" style="font-size:15px;">${esc(p.name)}</div>
                  <button type="button" class="badge badge-clickable ${p.active ? 'badge-emerald' : 'badge-slate'}" data-plan-toggle="${esc(p.id)}">${p.active ? 'Faol' : 'Pauzada'}</button>
                </div>
                <div class="plan-price tabular">${formatUzs(p.priceUzs)}</div>
                <div class="cell-sub">${esc(p.period)} &bull; Maks. ${p.maxDevices} ta qurilma</div>
                <div style="display:flex; flex-direction:column; gap:4px; margin:4px 0;">
                  ${p.features.map(f => `<div class="cell-sub" style="color:#C5D0DF;">&#10003; ${esc(f)}</div>`).join('')}
                </div>
                <div style="margin-top:auto; padding-top:8px; border-top:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:space-between;">
                  <span class="cell-sub tabular">${p.subscribers.toLocaleString('en-US')} obunachi</span>
                  <button type="button" class="btn btn-secondary btn-sm" data-plan-edit="${esc(p.id)}">Tahrirlash</button>
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      </section>

      <!-- Promocodes + Transactions -->
      <section class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Promokodlar Boshqaruvi</h2>
              <p class="card-subtitle">Chegirmalar va bepul sinov kunlarini yaratish</p>
            </div>
            <button type="button" id="openNewPromoBtn" class="btn btn-primary btn-sm">+ Yangi Promokod</button>
          </div>
          <div class="table-scroll">
            <table class="data-table" style="min-width:480px;">
              <thead>
                <tr>
                  <th>Promokod</th>
                  <th>Chegirma</th>
                  <th>Ishlatilgan</th>
                  <th>Holat</th>
                </tr>
              </thead>
              <tbody>
                ${state.promoCodes
                  .map(
                    pr => `
                    <tr>
                      <td>
                        <div class="cell-title" style="color:#1AD2F3; letter-spacing:0.05em;">${esc(pr.code)}</div>
                        <div class="cell-sub">Muddat: ${esc(pr.expiresAt)}</div>
                      </td>
                      <td>${esc(pr.discountLabel)}</td>
                      <td class="tabular">${pr.used} / ${pr.limit}</td>
                      <td>
                        <button type="button" class="badge badge-clickable ${pr.active ? 'badge-emerald' : 'badge-crimson'}" data-promo-toggle="${esc(pr.id)}">${pr.active ? 'Faol' : "O'chirilgan"}</button>
                      </td>
                    </tr>
                  `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">So'nggi Click &amp; Payme Tranzaksiyalari</h2>
              <p class="card-subtitle">Real vaqtdagi to'lovlar ro'yxati</p>
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
              <div class="pill-bar">
                ${['Barchasi', 'Click', 'Payme']
                  .map(f => `<button type="button" class="filter-pill ${txFilter === f ? 'is-active' : ''}" data-tx-filter="${f}">${f}</button>`)
                  .join('')}
              </div>
              <button type="button" id="exportCsvBtn" class="btn btn-secondary btn-sm">CSV</button>
            </div>
          </div>

          <div class="table-scroll">
            <table class="data-table" style="min-width:480px;">
              <thead>
                <tr>
                  <th>ID / Mijoz</th>
                  <th>Tarif</th>
                  <th>Summa</th>
                  <th>Tizim</th>
                  <th>Holat</th>
                </tr>
              </thead>
              <tbody>
                ${visibleTx
                  .map(
                    tx => `
                    <tr>
                      <td>
                        <div class="cell-title tabular">${esc(tx.id)}</div>
                        <div class="cell-sub tabular">${esc(tx.user)} &bull; ${esc(tx.time)}</div>
                      </td>
                      <td>${esc(tx.plan)}</td>
                      <td class="tabular" style="font-weight:800; color:#FFFFFF;">${formatUzs(tx.amount)}</td>
                      <td><span class="badge badge-cyan">${esc(tx.provider)}</span></td>
                      <td>
                        <span class="badge ${tx.status === 'Muvaffaqiyatli' ? 'badge-emerald' : tx.status === 'Kutilmoqda' ? 'badge-amber' : 'badge-crimson'}">${esc(tx.status)}</span>
                      </td>
                    </tr>
                  `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-plan-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.plans.find(x => x.id === btn.getAttribute('data-plan-toggle'));
        if (p) {
          p.active = !p.active;
          api.saveState();
          api.render();
        }
      });
    });

    root.querySelectorAll('[data-plan-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.plans.find(x => x.id === btn.getAttribute('data-plan-edit'));
        if (!p) return;
        api.openModal({
          title: `Tarifni tahrirlash — ${p.name}`,
          subtitle: "Oylik narx va bir vaqtdagi qurilmalar limitini o'zgartiring",
          bodyHtml: `
            <div class="grid-2" style="gap:12px;">
              <div class="field-group">
                <label class="field-label" for="editPlanPrice">Narx (UZS)</label>
                <input id="editPlanPrice" type="number" class="input" value="${p.priceUzs}" />
              </div>
              <div class="field-group">
                <label class="field-label" for="editPlanDevices">Maks. qurilmalar</label>
                <input id="editPlanDevices" type="number" min="1" max="10" class="input" value="${p.maxDevices}" />
              </div>
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-secondary" data-modal-close>Bekor qilish</button>
            <button type="button" class="btn btn-primary" id="savePlanEditBtn">Saqlash</button>
          `,
          onMount: modalEl => {
            modalEl.querySelector('#savePlanEditBtn')?.addEventListener('click', () => {
              p.priceUzs = Math.max(1000, Number(modalEl.querySelector('#editPlanPrice').value) || p.priceUzs);
              p.maxDevices = Math.max(1, Number(modalEl.querySelector('#editPlanDevices').value) || p.maxDevices);
              api.addAudit('Shoxruz (Super Admin)', 'Moliya', `"${p.name}" narxi ${formatUzs(p.priceUzs)} (${p.maxDevices} qurilma) qilib yangilandi`, 'info');
              api.closeModal();
              api.saveState();
              api.toast(`"${p.name}" tarifi yangilandi.`, 'success');
              api.render();
            });
          },
        });
      });
    });

    root.querySelectorAll('[data-promo-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pr = state.promoCodes.find(x => x.id === btn.getAttribute('data-promo-toggle'));
        if (pr) {
          pr.active = !pr.active;
          api.saveState();
          api.render();
        }
      });
    });

    root.querySelector('#openNewPromoBtn')?.addEventListener('click', () => {
      api.openModal({
        title: '+ Yangi Promokod Yaratish',
        subtitle: "Click va Payme to'lovlarida qo'llaniladigan chegirma kodini yarating",
        bodyHtml: `
          <div class="grid-2" style="gap:12px;">
            <div class="field-group">
              <label class="field-label" for="promoCodeInp">Promokod</label>
              <input id="promoCodeInp" class="input" placeholder="KINO2026" />
            </div>
            <div class="field-group">
              <label class="field-label" for="promoDiscInp">Chegirma tavsifi</label>
              <input id="promoDiscInp" class="input" placeholder="25% chegirma" value="25% chegirma" />
            </div>
            <div class="field-group">
              <label class="field-label" for="promoLimitInp">Maksimal foydalanish</label>
              <input id="promoLimitInp" type="number" class="input" value="500" />
            </div>
            <div class="field-group">
              <label class="field-label" for="promoExpInp">Amal qilish muddati</label>
              <input id="promoExpInp" type="date" class="input" value="2026-12-31" />
            </div>
          </div>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-modal-close>Bekor qilish</button>
          <button type="button" class="btn btn-primary" id="savePromoBtn">Promokodni yaratish</button>
        `,
        onMount: modalEl => {
          modalEl.querySelector('#savePromoBtn')?.addEventListener('click', () => {
            const code = (modalEl.querySelector('#promoCodeInp').value || '').trim().toUpperCase();
            if (!code) {
              api.toast('Promokod nomini kiriting.', 'warning');
              return;
            }
            const promo = {
              id: `pr-${Date.now()}`,
              code,
              discountLabel: (modalEl.querySelector('#promoDiscInp').value || '').trim() || '25% chegirma',
              used: 0,
              limit: Math.max(1, Number(modalEl.querySelector('#promoLimitInp').value) || 500),
              expiresAt: modalEl.querySelector('#promoExpInp').value || '2026-12-31',
              active: true,
            };
            state.promoCodes.unshift(promo);
            api.syncBackend('/api/v1/admin/promocodes', 'POST', promo);
            api.addAudit('Shoxruz (Super Admin)', 'Moliya', `Yangi promokod yaratildi: ${promo.code} (${promo.discountLabel})`, 'success');
            api.closeModal();
            api.saveState();
            api.toast(`Promokod ${promo.code} faollashtirildi!`, 'success');
            api.render();
          });
        },
      });
    });

    root.querySelectorAll('[data-tx-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.txFilter = btn.getAttribute('data-tx-filter');
        api.render();
      });
    });

    root.querySelector('#exportCsvBtn')?.addEventListener('click', () => {
      const rows = [
        ['ID', 'Foydalanuvchi', 'Tarif', 'Summa (UZS)', 'Tizim', 'Vaqt', 'Holat'],
        ...visibleTx.map(t => [t.id, t.user, t.plan, t.amount, t.provider, t.time, t.status]),
      ];
      const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kinomedia-tranzaksiyalar.csv';
      a.click();
      URL.revokeObjectURL(url);
      api.toast('Tranzaksiyalar CSV hisoboti yuklab olindi.', 'success');
    });
  }

  /* ========================================================================
     MODULE 8: FOYDALANUVCHILAR & PUSH (ANTI-SHARING & BROADCAST)
     ======================================================================== */
  function openUserDevicesModal(user, ctx) {
    const { api } = ctx;

    function drawModal() {
      const overLimit = user.devices.length > user.maxDevices;
      api.openModal({
        title: `Faol Qurilmalar — ${user.name}`,
        subtitle: `${user.phone} • Tarif: ${user.plan} (Limit: ${user.maxDevices} ta qurilma)`,
        bodyHtml: `
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
            <span class="badge ${overLimit ? 'badge-crimson' : 'badge-emerald'}">
              ${user.devices.length} / ${user.maxDevices} ta faol seans ${overLimit ? '(LIMIT OSHGAN!)' : '(Me\'yorda)'}
            </span>
            ${
              user.devices.length > 0
                ? `<button type="button" class="btn btn-danger btn-sm" id="kickAllDevicesBtn">Barcha seanslarni tugatish</button>`
                : ''
            }
          </div>

          <div style="display:flex; flex-direction:column; gap:9px;">
            ${
              user.devices.length === 0
                ? `<div class="card-alt" style="text-align:center; color:#8492A6; padding:22px;">Faol qurilma seanslari mavjud emas.</div>`
                : user.devices
                    .map(
                      dv => `
                  <div class="toggle-row">
                    <div>
                      <div class="cell-title">${esc(dv.name)}</div>
                      <div class="cell-sub tabular">${esc(dv.os)} &bull; IP: ${esc(dv.ip)} &bull; ${esc(dv.lastSeen)}</div>
                    </div>
                    <button type="button" class="btn btn-danger btn-sm" data-kick-dev="${esc(dv.id)}">Chiqarish</button>
                  </div>
                `
                    )
                    .join('')
            }
          </div>
        `,
        footerHtml: `<button type="button" class="btn btn-secondary" data-modal-close>Yopish</button>`,
        onMount: modalEl => {
          modalEl.querySelectorAll('[data-kick-dev]').forEach(btn => {
            btn.addEventListener('click', () => {
              const did = btn.getAttribute('data-kick-dev');
              const dev = user.devices.find(d => d.id === did);
              user.devices = user.devices.filter(d => d.id !== did);
              if (user.status === 'Limit oshgan' && user.devices.length <= user.maxDevices) {
                user.status = 'Faol';
              }
              api.addAudit('Shoxruz (Super Admin)', 'Anti-Sharing', `${user.name} hisobidan "${dev ? dev.name : did}" seansi uzildi`, 'warning');
              api.saveState();
              api.toast(`Qurilma seansi tugatildi.`, 'info');
              drawModal();
              api.render();
            });
          });

          modalEl.querySelector('#kickAllDevicesBtn')?.addEventListener('click', () => {
            user.devices = [];
            if (user.status === 'Limit oshgan') user.status = 'Faol';
            api.addAudit('Shoxruz (Super Admin)', 'Anti-Sharing', `${user.name} hisobidagi barcha qurilma seanslari yopildi`, 'warning');
            api.saveState();
            api.toast(`${user.name} uchun barcha faol seanslar tugatildi.`, 'success');
            drawModal();
            api.render();
          });
        },
      });
    }

    drawModal();
  }

  function renderUsers(ctx) {
    const { state, root, api } = ctx;
    const uFilter = state.userFilter || 'Barchasi';
    const q = (state.userQuery || '').trim().toLowerCase();
    const overLimitCount = state.users.filter(u => u.devices.length > u.maxDevices).length;

    const filteredUsers = state.users.filter(u => {
      if (uFilter === 'VIP Obuna' && u.tier !== 'OBUNA') return false;
      if (uFilter === 'Bepul' && u.tier !== 'BEPUL') return false;
      if (uFilter === 'Limit oshgan' && u.devices.length <= u.maxDevices) return false;
      if (uFilter === 'Bloklangan' && u.status !== 'Bloklangan') return false;
      if (q && !`${u.name} ${u.phone} ${u.city}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const draft = state.pushDraft;

    root.innerHTML = `
      <!-- Anti-Sharing Policy Bar -->
      <section class="card">
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <h2 class="card-title">Anti-Sharing Qurilma Cheklovlari Siyosati</h2>
            <p class="card-subtitle">Parol tarqatilishini oldini olish va bir vaqtdagi oqimlar sonini nazorat qilish</p>
          </div>
          <span class="badge ${overLimitCount > 0 ? 'badge-crimson' : 'badge-emerald'}">
            ${overLimitCount} ta hisob limitdan oshgan
          </span>
        </div>

        <div class="grid-2">
          <div class="toggle-row">
            <div class="toggle-info">
              <span class="toggle-title">Standart VIP Qurilma Limiti</span>
              <span class="toggle-desc">Yangi VIP obunachilar uchun bir vaqtdagi maksimal qurilmalar soni</span>
            </div>
            <select id="antiSharingLimitSel" class="select" style="width:130px;">
              ${[1, 2, 3, 4]
                .map(n => `<option value="${n}" ${state.antiSharing.maxDevicesDefault === n ? 'selected' : ''}>${n} ta qurilma</option>`)
                .join('')}
            </select>
          </div>

          <div class="toggle-row">
            <div class="toggle-info">
              <span class="toggle-title">Shubhali IP Almashinuvini Bloklash</span>
              <span class="toggle-desc">Bir vaqtda 2+ shahardan kirishda ortiqcha seanslarni avtomatik uzish</span>
            </div>
            <button type="button" id="toggleSuspiciousIp" class="switch-btn ${state.antiSharing.autoTerminateSuspiciousIp ? 'is-on' : ''}" aria-pressed="${state.antiSharing.autoTerminateSuspiciousIp}"><span class="switch-knob"></span></button>
          </div>
        </div>
      </section>

      <!-- Users Table -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Foydalanuvchilar va Faol Qurilmalar Nazorati</h2>
            <p class="card-subtitle">Seanslarni real vaqtda tekshiring, VIP status bering yoki bloklang</p>
          </div>
          <input id="usersSearchInput" type="search" class="input" style="max-width:260px;" placeholder="Ism, telefon yoki shahar..." value="${esc(state.userQuery)}" />
        </div>

        <div class="pill-bar" style="margin-bottom:14px;">
          ${['Barchasi', 'VIP Obuna', 'Bepul', 'Limit oshgan', 'Bloklangan']
            .map(f => `<button type="button" class="filter-pill ${uFilter === f ? 'is-active' : ''}" data-user-filter="${f}">${f}</button>`)
            .join('')}
        </div>

        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Foydalanuvchi</th>
                <th>Tarif</th>
                <th>Faol Qurilmalar</th>
                <th>Hudud</th>
                <th>Holat</th>
                <th style="text-align:right;">Amallar</th>
              </tr>
            </thead>
            <tbody>
              ${filteredUsers
                .map(u => {
                  const over = u.devices.length > u.maxDevices;
                  return `
                    <tr>
                      <td>
                        <div class="cell-title">${esc(u.name)}</div>
                        <div class="cell-sub tabular">${esc(u.phone)}</div>
                      </td>
                      <td>
                        <span class="badge ${u.tier === 'OBUNA' ? 'badge-amber' : 'badge-emerald'}">${esc(u.plan)}</span>
                      </td>
                      <td>
                        <span class="badge ${over ? 'badge-crimson' : 'badge-slate'} tabular">${u.devices.length} / ${u.maxDevices} qurilma</span>
                      </td>
                      <td>${esc(u.city)}</td>
                      <td>
                        <span class="badge ${u.status === 'Faol' ? 'badge-emerald' : u.status === 'Limit oshgan' ? 'badge-amber' : 'badge-crimson'}">${esc(u.status)}</span>
                      </td>
                      <td style="text-align:right; white-space:nowrap;">
                        <button type="button" class="btn btn-secondary btn-sm" data-user-devices="${esc(u.id)}">Qurilmalar</button>
                        <button type="button" class="btn btn-secondary btn-sm" data-user-vip="${esc(u.id)}">${u.tier === 'OBUNA' ? 'Bepulga' : 'VIP berish'}</button>
                        <button type="button" class="btn ${u.status === 'Bloklangan' ? 'btn-emerald' : 'btn-danger'} btn-sm" data-user-block="${esc(u.id)}">${u.status === 'Bloklangan' ? 'Ochish' : 'Bloklash'}</button>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Push Broadcast Composer + History -->
      <section class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Push Xabarnoma Yuborish Markazi</h2>
              <p class="card-subtitle">Segmentlangan auditoriyaga tezkor ilova bildirishnomasi yuboring</p>
            </div>
            <span class="badge badge-cyan">FCM + APNs Tayyor</span>
          </div>

          <div style="display:flex; flex-direction:column; gap:12px;">
            <div class="field-group">
              <label class="field-label" for="pushAudienceSel">Maqsadli auditoriya</label>
              <select id="pushAudienceSel" class="select">
                ${[
                  'Barcha foydalanuvchilar (48,200)',
                  'Faqat VIP Obunachilar (9,412)',
                  'Bepul foydalanuvchilar (38,788)',
                  '7 kundan beri kirmaganlar (6,140)',
                ]
                  .map(a => `<option value="${esc(a)}" ${draft.audience === a ? 'selected' : ''}>${esc(a)}</option>`)
                  .join('')}
              </select>
            </div>

            <div class="field-group">
              <label class="field-label" for="pushTitleInp">Xabarnoma sarlavhasi</label>
              <input id="pushTitleInp" class="input" value="${esc(draft.title)}" />
            </div>

            <div class="field-group">
              <label class="field-label" for="pushBodyInp">Xabarnoma matni</label>
              <textarea id="pushBodyInp" class="textarea">${esc(draft.body)}</textarea>
            </div>

            <div class="field-group">
              <label class="field-label" for="pushMovieSel">Bosilganda ochiladigan film (Deep-link)</label>
              <select id="pushMovieSel" class="select">
                ${state.catalog
                  .map(m => `<option value="${esc(m.id)}" ${draft.movieId === m.id ? 'selected' : ''}>${esc(m.title)}</option>`)
                  .join('')}
              </select>
            </div>

            <!-- Live Mobile Push Preview -->
            <div class="push-preview-box">
              <div class="admin-avatar" style="width:36px; height:36px; font-size:11px;">KM</div>
              <div style="flex:1; min-width:0;">
                <div style="display:flex; justify-content:space-between; gap:8px;">
                  <strong style="font-size:12.5px; color:#1AD2F3;">KinoMedia Tv</strong>
                  <span class="cell-sub">Hozir</span>
                </div>
                <div id="pushPreviewTitle" style="font-weight:800; color:#FFFFFF; font-size:13.5px; margin-top:2px;">${esc(draft.title)}</div>
                <div id="pushPreviewBody" class="cell-sub" style="color:#C5D0DF; margin-top:2px;">${esc(draft.body)}</div>
              </div>
            </div>

            <button type="button" id="sendPushCampaignBtn" class="btn btn-primary">
              Push Xabarnomani Yuborish
            </button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Yuborilgan Kampaniyalar Tarixi</h2>
              <p class="card-subtitle">Yetkazilish va ochilish (Open Rate) natijalari</p>
            </div>
            <span class="badge badge-slate">${state.pushCampaigns.length} ta kampaniya</span>
          </div>

          <div style="display:flex; flex-direction:column; gap:10px;">
            ${state.pushCampaigns
              .map(
                p => `
                <div class="card-alt" style="padding:13px 14px;">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:4px;">
                    <div class="cell-title">${esc(p.title)}</div>
                    <span class="badge badge-emerald">${esc(p.openRate)}</span>
                  </div>
                  <div class="cell-sub" style="color:#C5D0DF; margin-bottom:8px;">${esc(p.body)}</div>
                  <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; font-size:11.5px; color:#8492A6;">
                    <span>${esc(p.audience)}</span>
                    <span class="tabular">Yetkazildi: ${Number(p.delivered).toLocaleString('en-US')} &bull; ${esc(p.sentAt)}</span>
                  </div>
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;

    root.querySelector('#antiSharingLimitSel')?.addEventListener('change', e => {
      state.antiSharing.maxDevicesDefault = Number(e.target.value);
      api.addAudit('Shoxruz (Super Admin)', 'Anti-Sharing', `Standart qurilma limiti ${state.antiSharing.maxDevicesDefault} ta qilib belgilandi`, 'info');
      api.saveState();
      api.toast(`Standart limit ${state.antiSharing.maxDevicesDefault} ta qurilma qilib saqlandi.`, 'success');
    });

    root.querySelector('#toggleSuspiciousIp')?.addEventListener('click', () => {
      state.antiSharing.autoTerminateSuspiciousIp = !state.antiSharing.autoTerminateSuspiciousIp;
      api.saveState();
      api.toast('Anti-Sharing IP nazorati yangilandi.', 'info');
      api.render();
    });

    root.querySelectorAll('[data-user-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.userFilter = btn.getAttribute('data-user-filter');
        api.render();
      });
    });

    const uSearch = root.querySelector('#usersSearchInput');
    if (uSearch) {
      uSearch.addEventListener('input', () => {
        state.userQuery = uSearch.value;
        api.render();
        const fresh = root.querySelector('#usersSearchInput');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
      });
    }

    root.querySelectorAll('[data-user-devices]').forEach(btn => {
      btn.addEventListener('click', () => {
        const u = state.users.find(x => x.id === btn.getAttribute('data-user-devices'));
        if (u) openUserDevicesModal(u, ctx);
      });
    });

    root.querySelectorAll('[data-user-vip]').forEach(btn => {
      btn.addEventListener('click', () => {
        const u = state.users.find(x => x.id === btn.getAttribute('data-user-vip'));
        if (!u) return;
        if (u.tier === 'OBUNA') {
          u.tier = 'BEPUL';
          u.plan = 'Bepul tarif';
          u.maxDevices = 1;
        } else {
          u.tier = 'OBUNA';
          u.plan = 'Oylik VIP';
          u.maxDevices = state.antiSharing.maxDevicesDefault;
        }
        api.addAudit('Shoxruz (Super Admin)', 'Foydalanuvchilar', `${u.name} tarifi "${u.plan}" holatiga o'zgartirildi`, 'info');
        api.saveState();
        api.toast(`${u.name} endi ${u.plan} rejimida.`, 'success');
        api.render();
      });
    });

    root.querySelectorAll('[data-user-block]').forEach(btn => {
      btn.addEventListener('click', () => {
        const u = state.users.find(x => x.id === btn.getAttribute('data-user-block'));
        if (!u) return;
        u.status = u.status === 'Bloklangan' ? 'Faol' : 'Bloklangan';
        if (u.status === 'Bloklangan') u.devices = [];
        api.addAudit('Shoxruz (Super Admin)', 'Foydalanuvchilar', `${u.name} (${u.phone}) ${u.status === 'Bloklangan' ? 'bloklandi' : 'faollashtirildi'}`, u.status === 'Bloklangan' ? 'danger' : 'success');
        api.saveState();
        api.toast(`${u.name}: ${u.status}.`, u.status === 'Bloklangan' ? 'danger' : 'success');
        api.render();
      });
    });

    // Push live preview bindings
    const pTitle = root.querySelector('#pushTitleInp');
    const pBody = root.querySelector('#pushBodyInp');
    const pAud = root.querySelector('#pushAudienceSel');
    const pMov = root.querySelector('#pushMovieSel');

    pTitle?.addEventListener('input', () => {
      draft.title = pTitle.value;
      const pv = root.querySelector('#pushPreviewTitle');
      if (pv) pv.textContent = draft.title;
    });
    pBody?.addEventListener('input', () => {
      draft.body = pBody.value;
      const pv = root.querySelector('#pushPreviewBody');
      if (pv) pv.textContent = draft.body;
    });
    pAud?.addEventListener('change', () => {
      draft.audience = pAud.value;
    });
    pMov?.addEventListener('change', () => {
      draft.movieId = pMov.value;
    });

    root.querySelector('#sendPushCampaignBtn')?.addEventListener('click', () => {
      const title = (draft.title || '').trim();
      const body = (draft.body || '').trim();
      if (!title || !body) {
        api.toast('Sarlavha va matnni kiriting.', 'warning');
        return;
      }
      const d = new Date();
      const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      const campaign = {
        id: `push-${Date.now()}`,
        title,
        body,
        audience: draft.audience,
        movieId: draft.movieId,
        sentAt: `Hozir (${timeStr})`,
        delivered: draft.audience.includes('48,200') ? 47120 : draft.audience.includes('9,412') ? 9340 : 37410,
        openRate: 'Kuzatilmoqda...',
      };
      state.pushCampaigns.unshift(campaign);
      api.syncBackend('/api/v1/admin/push', 'POST', { title, body, audience: draft.audience, movieId: draft.movieId });
      api.addAudit('Shoxruz (Super Admin)', 'Push Markazi', `Push xabarnoma yuborildi: "${title}"`, 'success');
      api.saveState();
      api.toast(`Push xabarnoma (${campaign.delivered.toLocaleString('en-US')} qurilmaga) yuborildi!`, 'success');
      api.render();
    });
  }

  global.KinoAdminOpsModules = {
    renderBanners,
    renderReels,
    renderFinance,
    renderUsers,
    clearImaxTimer,
  };
})(window);
