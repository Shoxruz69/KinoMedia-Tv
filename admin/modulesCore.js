/* ==========================================================================
   KinoMedia Tv Admin Studio — Modules 1–4 Renderers & Controllers
   1. Boshqaruv Markazi (Executive Command & Real-Time QoE)
   2. AI Dublyaj Studiyasi (6-Voice Neural Dubbing & Mastering Pipeline)
   3. Encoding & DRM Himoya (Adaptive HLS & Anti-Piracy)
   4. Kinolar, Seriallar & Vitrina (Catalog, Multi-Season Modal & 3-Col Grid)
   ========================================================================== */

(function attachCoreModules(global) {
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
     MODULE 1: BOSHQARUV MARKAZI
     ======================================================================== */
  function renderDashboard(ctx) {
    const { state, root, api } = ctx;
    const period = state.revenuePeriod || '7d';
    const series = global.KinoAdminData.REVENUE_SERIES[period] || global.KinoAdminData.REVENUE_SERIES['7d'];
    const totalClick = series.reduce((s, d) => s + d.click, 0);
    const totalPayme = series.reduce((s, d) => s + d.payme, 0);
    const totalAll = totalClick + totalPayme;
    const maxVal = Math.max(...series.map(d => Math.max(d.click, d.payme)), 1);
    const clickPct = Math.round((totalClick / Math.max(1, totalAll)) * 100);
    const paymePct = 100 - clickPct;

    root.innerHTML = `
      <!-- 5 Live KPI Cards -->
      <section class="grid-5" aria-label="Asosiy ko'rsatkichlar">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Jonli Tomoshabinlar</span>
            <span class="kpi-icon-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </span>
          </div>
          <div class="kpi-value">${state.kpis.liveViewers.toLocaleString('en-US')}</div>
          <div class="kpi-meta">+18.4% hozir onlayn</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Oylik Daromad (Click &amp; Payme)</span>
            <span class="kpi-icon-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
            </span>
          </div>
          <div class="kpi-value" style="font-size:20px;">${formatUzs(state.kpis.monthlyRevenueUzs)}</div>
          <div class="kpi-meta">+24.1% o'tgan oyga nisbatan</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Faol VIP Obunachilar</span>
            <span class="kpi-icon-box" style="color:#F59E0B;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </span>
          </div>
          <div class="kpi-value">${state.kpis.activeVip.toLocaleString('en-US')}</div>
          <div class="kpi-meta amber">Retention: 86.4%</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">AI Dublyaj Qilingan Filmlar</span>
            <span class="kpi-icon-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
            </span>
          </div>
          <div class="kpi-value">${state.kpis.aiDubbedCount} ta</div>
          <div class="kpi-meta cyan">6 ovozli neyron tizim</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">AI GPU &amp; CDN Yuklanishi</span>
            <span class="kpi-icon-box" style="color:#10B981;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>
            </span>
          </div>
          <div class="kpi-value">${state.kpis.gpuLoadPct}%</div>
          <div class="kpi-meta">NVIDIA H100 Cluster &bull; Faol</div>
        </div>
      </section>

      <!-- Interactive Revenue Chart -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Daromad va To'lov Tizimlari Taqsimoti (Click &amp; Payme)</h2>
            <p class="card-subtitle">Real vaqtdagi obuna tushumlari (mln UZS hisobida) &mdash; ustunlarga kursorni olib boring</p>
          </div>
          <div class="pill-bar" role="group" aria-label="Davr tanlash">
            <button type="button" class="filter-pill ${period === '7d' ? 'is-active' : ''}" data-period="7d">7 kunlik</button>
            <button type="button" class="filter-pill ${period === '30d' ? 'is-active' : ''}" data-period="30d">30 kunlik</button>
            <button type="button" class="filter-pill ${period === '1y' ? 'is-active' : ''}" data-period="1y">Yillik</button>
          </div>
        </div>

        <div class="chart-summary-strip">
          <span class="legend-item">
            <span class="legend-swatch" style="background:#1AD2F3;"></span>
            Click: <strong class="tabular" style="color:#FFFFFF;">${totalClick.toFixed(1)} mln UZS (${clickPct}%)</strong>
          </span>
          <span class="legend-item">
            <span class="legend-swatch" style="background:#29B6F6; opacity:0.75;"></span>
            Payme: <strong class="tabular" style="color:#FFFFFF;">${totalPayme.toFixed(1)} mln UZS (${paymePct}%)</strong>
          </span>
          <span class="badge badge-emerald tabular">Jami: ${totalAll.toFixed(1)} mln UZS</span>
        </div>

        <div class="bar-chart-stage" id="revenueChartStage">
          <div class="chart-tooltip hidden" id="revenueTooltip"></div>
          ${series
            .map((item, idx) => {
              const clickH = Math.max(8, Math.round((item.click / maxVal) * 100));
              const paymeH = Math.max(8, Math.round((item.payme / maxVal) * 100));
              return `
                <div class="bar-group" data-bar-idx="${idx}" tabindex="0">
                  <div class="bar-pair">
                    <div class="bar-col click" style="height:${clickH}%;"></div>
                    <div class="bar-col payme" style="height:${paymeH}%;"></div>
                  </div>
                  <span class="bar-label">${esc(item.label)}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <!-- Reels Conversion Funnel & Live Audit Log -->
      <section class="grid-sidebar-split">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Reels Treyler Konversiya Voronkasi</h2>
              <p class="card-subtitle">Vertikal treylerlardan to'liq film va VIP obuna xaridigacha o'tish ko'rsatkichlari</p>
            </div>
            <span class="badge badge-cyan">Reels &rarr; VIP</span>
          </div>

          <div class="funnel-list">
            <div class="funnel-step">
              <div class="funnel-top">
                <span class="funnel-name">1. Treyler ko'rishlar (Reels lentasi)</span>
                <span class="funnel-val tabular">482,400 &bull; 100%</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:100%;"></div></div>
            </div>

            <div class="funnel-step">
              <div class="funnel-top">
                <span class="funnel-name">2. "To'liq filmni ko'rish" tugmasini bosish</span>
                <span class="funnel-val tabular">118,900 &bull; 24.6% CTR</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:54%;"></div></div>
            </div>

            <div class="funnel-step">
              <div class="funnel-top">
                <span class="funnel-name">3. VIP Obuna xaridi (Click &amp; Payme)</span>
                <span class="funnel-val tabular" style="color:#10B981;">14,280 &bull; 12.0% Konversiya</span>
              </div>
              <div class="progress-track"><div class="progress-fill emerald" style="width:26%;"></div></div>
            </div>
          </div>

          <div class="grid-3" style="margin-top:16px;">
            <div class="card-alt" style="padding:12px;">
              <div class="cell-sub">Tashkent Edge</div>
              <div class="cell-title tabular" style="color:#10B981; margin-top:2px;">18 ms</div>
            </div>
            <div class="card-alt" style="padding:12px;">
              <div class="cell-sub">Rebuffering darajasi</div>
              <div class="cell-title tabular" style="color:#1AD2F3; margin-top:2px;">0.14%</div>
            </div>
            <div class="card-alt" style="padding:12px;">
              <div class="cell-sub">4K HDR oqim ulushi</div>
              <div class="cell-title tabular" style="color:#F59E0B; margin-top:2px;">38.2%</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Jonli Audit Jurnali</h2>
              <p class="card-subtitle">Adminlar, AI Dublyaj va to'lov tizimlari harakatlari</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="jumpToDubbingBtn">AI Studiyaga o'tish</button>
          </div>
          <div class="audit-list">
            ${state.auditLog
              .map(
                entry => `
                <div class="audit-row">
                  <span class="audit-dot ${esc(entry.severity || 'info')}"></span>
                  <div class="audit-body">
                    <div class="audit-meta">
                      <span class="audit-actor">${esc(entry.actor)}</span>
                      <span class="badge badge-slate">${esc(entry.module)}</span>
                      <span class="audit-time tabular">${esc(entry.time)}</span>
                    </div>
                    <div class="audit-text">${esc(entry.action)}</div>
                  </div>
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;

    // Bind period buttons
    root.querySelectorAll('[data-period]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.revenuePeriod = btn.getAttribute('data-period');
        api.render();
      });
    });

    // Hover / Focus Tooltip on Revenue Chart
    const tooltip = root.querySelector('#revenueTooltip');
    root.querySelectorAll('.bar-group').forEach(group => {
      const showTip = () => {
        const idx = Number(group.getAttribute('data-bar-idx'));
        const item = series[idx];
        if (!item || !tooltip) return;
        const sum = item.click + item.payme;
        tooltip.innerHTML = `
          <div style="font-weight:800; color:#FFFFFF; margin-bottom:3px;">${esc(item.label)} &mdash; ${sum.toFixed(1)} mln UZS</div>
          <div style="color:#1AD2F3;">Click: <strong>${item.click.toFixed(1)} mln UZS</strong></div>
          <div style="color:#29B6F6;">Payme: <strong>${item.payme.toFixed(1)} mln UZS</strong></div>
        `;
        tooltip.classList.remove('hidden');
      };
      group.addEventListener('mouseenter', showTip);
      group.addEventListener('focus', showTip);
      group.addEventListener('mouseleave', () => tooltip && tooltip.classList.add('hidden'));
      group.addEventListener('blur', () => tooltip && tooltip.classList.add('hidden'));
    });

    const jumpBtn = root.querySelector('#jumpToDubbingBtn');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => api.switchModule('dubbing'));
    }
  }

  /* ========================================================================
     MODULE 2: AI DUBLYAJ STUDIYASI (6-VOICE NEURAL DUBBING & MASTERING)
     ======================================================================== */
  let dubRenderInterval = null;

  function renderDubbing(ctx) {
    const { state, root, api } = ctx;
    const d = state.dubbing;
    const voices = global.KinoVoiceEngine.VOICES_LIST;
    const playingId = global.KinoVoiceEngine.getActiveVoiceId();

    const stages = [
      { idx: 0, title: '1. SFX va Fon Musiqasini Ajratish', range: '0% – 25%' },
      { idx: 1, title: "2. Badiiy O'zbekcha Tarjima", range: '25% – 50%' },
      { idx: 2, title: '3. 6-Ovozli Neyron Sintez', range: '50% – 75%' },
      { idx: 3, title: '4. Lip-Sync & Audio Mastering', range: '75% – 100%' },
    ];

    const effectiveTitle = (d.customTitle || '').trim() || d.selectedMovie;

    root.innerHTML = `
      <!-- STEP 1: Video Source & Neural Audio Pre-Processing -->
      <section class="card">
        <div class="card-header">
          <div class="step-header-flex">
            <span class="pipeline-step-badge">1</span>
            <div>
              <h2 class="card-title">Video Manba va Neyron Audio Tahlil</h2>
              <p class="card-subtitle">Mavjud filmni tanlang yoki yangi video/HLS oqim manbasini kiriting</p>
            </div>
          </div>
          <span class="badge badge-cyan">NVIDIA H100 Neural Pipeline</span>
        </div>

        <div class="grid-3" style="margin-bottom:14px;">
          <div class="field-group">
            <label class="field-label" for="dubMovieSelect">Katalogdan film tanlash</label>
            <select id="dubMovieSelect" class="select">
              ${Object.keys(global.KinoAdminData.DUBBING_TEMPLATES)
                .map(
                  m =>
                    `<option value="${esc(m)}" ${d.selectedMovie === m ? 'selected' : ''}>${esc(m)}</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="field-group">
            <label class="field-label" for="dubCustomTitle">Yoki yangi film nomi (ixtiyoriy)</label>
            <input
              id="dubCustomTitle"
              type="text"
              class="input"
              placeholder="Masalan: Avatar: Olov va Kul"
              value="${esc(d.customTitle)}"
            />
          </div>

          <div class="field-group">
            <label class="field-label" for="dubStreamUrl">HLS / MP4 Manba Havolasi</label>
            <input
              id="dubStreamUrl"
              type="text"
              class="input"
              placeholder="https://cdn.kinomedia.uz/master.m3u8"
              value="${esc(d.streamUrl)}"
            />
          </div>
        </div>

        <div class="dropzone-box" id="dubDropzone" role="button" tabindex="0">
          <input id="dubFileInput" type="file" accept="video/*,.mkv,.mp4,.mov" class="hidden" />
          <div style="font-weight:700; color:#FFFFFF; margin-bottom:3px;">
            ${
              d.uploadedFileName
                ? `Tanlangan video fayl: <span style="color:#1AD2F3;">${esc(d.uploadedFileName)}</span>`
                : 'Video faylni bu yerga tashlang yoki kompyuterdan yuklash uchun bosing (.MP4, .MKV, .MOV)'
            }
          </div>
          <div class="cell-sub">Maksimal hajm: 50 GB &bull; Avtomatik 5.1 Surround / Stereo audio ajratish</div>
        </div>

        <div class="grid-2" style="margin-top:14px;">
          <div class="toggle-row">
            <div class="toggle-info">
              <span class="toggle-title">Audio Stem Separation</span>
              <span class="toggle-desc">SFX &amp; Fon musiqasini 100% saqlash (faqat dialog yo'lagini ajratish)</span>
            </div>
            <button
              type="button"
              id="toggleStemSep"
              class="switch-btn ${d.stemSeparation ? 'is-on' : ''}"
              aria-pressed="${d.stemSeparation}"
              aria-label="Audio Stem Separation"
            ><span class="switch-knob"></span></button>
          </div>

          <div class="toggle-row">
            <div class="toggle-info">
              <span class="toggle-title">AI Lip-Sync Mastering</span>
              <span class="toggle-desc">Lab harakatlarini o'zbekcha nutq ritmiga neyron moslashtirish</span>
            </div>
            <button
              type="button"
              id="toggleLipSync"
              class="switch-btn ${d.lipSyncMastering ? 'is-on' : ''}"
              aria-pressed="${d.lipSyncMastering}"
              aria-label="AI Lip-Sync Mastering"
            ><span class="switch-knob"></span></button>
          </div>
        </div>

        <div style="margin-top:16px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
          <span class="cell-sub">Joriy loyiha: <strong style="color:#FFFFFF;">${esc(effectiveTitle)}</strong></span>
          <button type="button" id="runAiAnalyzeBtn" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            AI Video va Dialog Tahlilini Boshlash
          </button>
        </div>
      </section>

      <!-- STEP 2: 6 Professional AI Voices Library (Web Audio API Preview) -->
      <section class="card">
        <div class="card-header">
          <div class="step-header-flex">
            <span class="pipeline-step-badge">2</span>
            <div>
              <h2 class="card-title">6 ta Professional AI Ovoz Kutubxonasi</h2>
              <p class="card-subtitle">Har bir ovoz aktyorini Web Audio API orqali darhol oflayn eshitib ko'ring</p>
            </div>
          </div>
          <span class="badge badge-emerald">Web Audio API &bull; Oflayn Tayyor</span>
        </div>

        <div class="grid-3" id="voiceCardsGrid">
          ${voices
            .map(v => {
              const isPlaying = playingId === v.id;
              return `
                <div class="voice-card ${isPlaying ? 'is-playing' : ''}" data-voice-card="${esc(v.id)}">
                  <div class="voice-card-top">
                    <div class="voice-avatar" style="background-color:${esc(v.color)};">${esc(v.initials)}</div>
                    <div style="min-width:0;">
                      <div class="voice-name">${esc(v.name)}</div>
                      <div class="voice-role">${esc(v.role)}</div>
                    </div>
                  </div>
                  <div class="waveform-bars" aria-hidden="true">
                    ${Array.from({ length: 12 })
                      .map((_, i) => `<span class="wave-bar" style="height:${24 + ((i * 19) % 45)}%;"></span>`)
                      .join('')}
                  </div>
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                    <span class="cell-sub tabular">${v.baseFreq} Hz &bull; Neyron HD</span>
                    <button
                      type="button"
                      class="btn ${isPlaying ? 'btn-primary' : 'btn-secondary'} btn-sm"
                      data-preview-voice="${esc(v.id)}"
                    >
                      ${isPlaying ? '&#9632; To\'xtatish' : '&#9654; Eshitib ko\'rish'}
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <!-- STEP 3: Character Casting & Editable Timestamped Uzbek Script -->
      <section class="card">
        <div class="card-header">
          <div class="step-header-flex">
            <span class="pipeline-step-badge">3</span>
            <div>
              <h2 class="card-title">Qahramonlarga Ovoz Biriktirish va O'zbekcha Ssenariy</h2>
              <p class="card-subtitle">Aniqlangan rollarga 6 ovozdan birini tanlang, tezlik (0.85x–1.25x) va emotsiyani sozlang</p>
            </div>
          </div>
          <button type="button" id="addScriptLineBtn" class="btn btn-secondary btn-sm">+ Yangi dialog satri</button>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:18px;">
          ${d.characters
            .map(
              ch => `
              <div class="casting-row" data-char-id="${esc(ch.id)}">
                <div>
                  <div class="cell-title">${esc(ch.name)}</div>
                  <div class="cell-sub">Aniqlangan spiker</div>
                </div>
                <select class="select" data-cast-voice="${esc(ch.id)}" aria-label="${esc(ch.name)} ovozi">
                  ${voices
                    .map(
                      v =>
                        `<option value="${esc(v.id)}" ${ch.voiceId === v.id ? 'selected' : ''}>${esc(v.name)}</option>`
                    )
                    .join('')}
                </select>
                <div>
                  <div class="cell-sub" style="display:flex; justify-content:space-between; margin-bottom:3px;">
                    <span>Tezlik</span>
                    <strong class="tabular" style="color:#1AD2F3;" data-speed-readout="${esc(ch.id)}">${Number(ch.speed).toFixed(2)}x</strong>
                  </div>
                  <input
                    type="range"
                    min="0.85"
                    max="1.25"
                    step="0.01"
                    value="${Number(ch.speed)}"
                    data-cast-speed="${esc(ch.id)}"
                    style="width:100%; accent-color:#1AD2F3;"
                  />
                </div>
                <select class="select" data-cast-emotion="${esc(ch.id)}" aria-label="${esc(ch.name)} emotsiyasi">
                  ${['Dramatik', 'Xotirjam', 'Hayajonli', 'Shivirlab']
                    .map(em => `<option value="${em}" ${ch.emotion === em ? 'selected' : ''}>${em}</option>`)
                    .join('')}
                </select>
                <button type="button" class="btn btn-secondary btn-sm" data-cast-preview="${esc(ch.id)}">&#9654; Sinash</button>
              </div>
            `
            )
            .join('')}
        </div>

        <div style="font-size:13px; font-weight:800; color:#FFFFFF; margin-bottom:10px;">
          Vaqt belgili tahrirlanuvchi o'zbekcha tarjima satrlari (${d.script.length} ta)
        </div>
        <div style="display:flex; flex-direction:column; gap:9px;">
          ${d.script
            .map(line => {
              const speaker = d.characters.find(c => c.id === line.characterId) || d.characters[0];
              return `
                <div class="script-row">
                  <span class="timestamp-pill tabular">${esc(line.start)} &rarr; ${esc(line.end)}</span>
                  <select class="select" data-line-char="${esc(line.id)}">
                    ${d.characters
                      .map(
                        c =>
                          `<option value="${esc(c.id)}" ${line.characterId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`
                      )
                      .join('')}
                  </select>
                  <input
                    type="text"
                    class="input"
                    data-line-text="${esc(line.id)}"
                    value="${esc(line.text)}"
                    aria-label="O'zbekcha dialog matni"
                  />
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    data-line-play="${esc(speaker ? speaker.id : '')}"
                    title="Ushbu satr ovozini tinglash"
                  >&#9654;</button>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <!-- STEP 4: 4-Stage AI Mastering & 1-Click Catalog Publish -->
      <section class="card">
        <div class="card-header">
          <div class="step-header-flex">
            <span class="pipeline-step-badge">4</span>
            <div>
              <h2 class="card-title">4-Bosqichli AI Mastering va Katalogga 1-Bosishda Joylash</h2>
              <p class="card-subtitle">SFX saqlash, badiiy tarjima, 6-ovozli sintez va Lip-Sync sinxronlash</p>
            </div>
          </div>
          <button
            type="button"
            id="startDubbingRenderBtn"
            class="btn btn-primary"
            ${d.renderStatus === 'running' ? 'disabled' : ''}
          >
            ${
              d.renderStatus === 'running'
                ? `Mastering ketmoqda (${d.renderProgress}%)...`
                : 'AI Dublyajni Ishga Tushirish'
            }
          </button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="cell-sub">Umumiy tayyorlik darajasi</span>
          <strong class="tabular" style="color:${d.renderProgress === 100 ? '#10B981' : '#1AD2F3'}; font-size:15px;">${d.renderProgress}%</strong>
        </div>
        <div class="progress-track" style="height:10px;">
          <div class="progress-fill ${d.renderProgress === 100 ? 'emerald' : ''}" style="width:${d.renderProgress}%;"></div>
        </div>

        <div class="stage-grid-4">
          ${stages
            .map(st => {
              const isDone = d.renderStatus === 'complete' || d.renderStageIndex > st.idx;
              const isActive = d.renderStatus === 'running' && d.renderStageIndex === st.idx;
              return `
                <div class="render-stage-box ${isDone ? 'is-done' : isActive ? 'is-active' : ''}">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <span class="badge ${isDone ? 'badge-emerald' : isActive ? 'badge-cyan' : 'badge-slate'}">
                      ${isDone ? 'Tayyor' : isActive ? 'Jarayonda' : 'Kutilmoqda'}
                    </span>
                    <span class="cell-sub tabular">${st.range}</span>
                  </div>
                  <div class="cell-title" style="font-size:12.5px;">${esc(st.title)}</div>
                </div>
              `;
            })
            .join('')}
        </div>

        ${
          d.renderStatus === 'complete'
            ? `
          <div class="dub-success-banner">
            <div>
              <div style="font-size:15px; font-weight:800; color:#34D399; margin-bottom:3px;">
                &#10003; "${esc(effectiveTitle)}" — 6-Ovozli AI Dublyaj &amp; Lip-Sync 100% Yakunlandi!
              </div>
              <div class="cell-sub">Audio Stem Separation + Dolby 5.1 Mastering tayyor. Katalogga joylash uchun tarifni tanlang:</div>
            </div>
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <select id="dubPublishTier" class="select" style="width:130px;">
                <option value="OBUNA" ${d.publishTier === 'OBUNA' ? 'selected' : ''}>OBUNA (VIP)</option>
                <option value="BEPUL" ${d.publishTier === 'BEPUL' ? 'selected' : ''}>BEPUL</option>
              </select>
              <button type="button" id="publishDubbedCatalogBtn" class="btn btn-emerald">
                KinoMedia Tv Katalogiga Joylash
              </button>
            </div>
          </div>
        `
            : ''
        }
      </section>
    `;

    // Bind Step 1 controls
    const movieSel = root.querySelector('#dubMovieSelect');
    if (movieSel) {
      movieSel.addEventListener('change', () => {
        d.selectedMovie = movieSel.value;
        const tpl = global.KinoAdminData.DUBBING_TEMPLATES[d.selectedMovie];
        if (tpl) {
          d.characters = JSON.parse(JSON.stringify(tpl.characters));
          d.script = JSON.parse(JSON.stringify(tpl.script));
          d.renderStatus = 'idle';
          d.renderProgress = 0;
          d.renderStageIndex = -1;
        }
        api.render();
      });
    }

    const customTitleInput = root.querySelector('#dubCustomTitle');
    if (customTitleInput) {
      customTitleInput.addEventListener('input', () => {
        d.customTitle = customTitleInput.value;
      });
    }

    const streamInput = root.querySelector('#dubStreamUrl');
    if (streamInput) {
      streamInput.addEventListener('input', () => {
        d.streamUrl = streamInput.value;
      });
    }

    const dropzone = root.querySelector('#dubDropzone');
    const fileInput = root.querySelector('#dubFileInput');
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          fileInput.click();
        }
      });
      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) {
          d.uploadedFileName = `${fileInput.files[0].name} (${(fileInput.files[0].size / (1024 * 1024)).toFixed(1)} MB)`;
          api.toast(`Video fayl yuklashga tayyorlandi: ${fileInput.files[0].name}`, 'info');
          api.render();
        }
      });
    }

    root.querySelector('#toggleStemSep')?.addEventListener('click', () => {
      d.stemSeparation = !d.stemSeparation;
      api.render();
    });
    root.querySelector('#toggleLipSync')?.addEventListener('click', () => {
      d.lipSyncMastering = !d.lipSyncMastering;
      api.render();
    });

    root.querySelector('#runAiAnalyzeBtn')?.addEventListener('click', () => {
      const targetName = (d.customTitle || '').trim() || d.selectedMovie;
      const tpl =
        global.KinoAdminData.DUBBING_TEMPLATES[targetName] ||
        global.KinoAdminData.DUBBING_TEMPLATES[d.selectedMovie] ||
        global.KinoAdminData.DUBBING_TEMPLATES['Gladiator II'];

      d.characters = JSON.parse(JSON.stringify(tpl.characters));
      d.script = JSON.parse(JSON.stringify(tpl.script));
      if ((d.customTitle || '').trim()) {
        d.script[0].text = `"${d.customTitle.trim()}" — KinoMedia Tv maxsus 6-ovozli o'zbekcha tarjima premyerasi!`;
      }
      d.analyzed = true;
      d.renderStatus = 'idle';
      d.renderProgress = 0;
      d.renderStageIndex = -1;
      api.addAudit('AI Dublyaj Engine', 'AI Dublyaj', `"${targetName}" uchun neyron spiker diarizatsiyasi yakunlandi (${d.characters.length} ovoz)`, 'info');
      api.toast(`"${targetName}" tahlil qilindi: ${d.characters.length} ta qahramon va ${d.script.length} ta dialog topildi.`, 'success');
      api.render();
    });

    // Bind Step 2: 6-Voice Web Audio API Preview Cards
    const updateVoiceCardUi = activeId => {
      root.querySelectorAll('[data-voice-card]').forEach(card => {
        const vid = card.getAttribute('data-voice-card');
        const btn = card.querySelector('[data-preview-voice]');
        const active = activeId === vid;
        card.classList.toggle('is-playing', active);
        if (btn) {
          btn.classList.toggle('btn-primary', active);
          btn.classList.toggle('btn-secondary', !active);
          btn.innerHTML = active ? "&#9632; To'xtatish" : "&#9654; Eshitib ko'rish";
        }
      });
    };

    root.querySelectorAll('[data-preview-voice]').forEach(btn => {
      btn.addEventListener('click', () => {
        const vid = btn.getAttribute('data-preview-voice');
        global.KinoVoiceEngine.playVoicePreview(vid, {
          onStateChange: updateVoiceCardUi,
        });
      });
    });

    // Bind Step 3: Character Casting & Editable Script
    root.querySelectorAll('[data-cast-voice]').forEach(sel => {
      sel.addEventListener('change', () => {
        const ch = d.characters.find(c => c.id === sel.getAttribute('data-cast-voice'));
        if (ch) ch.voiceId = sel.value;
      });
    });

    root.querySelectorAll('[data-cast-speed]').forEach(rng => {
      rng.addEventListener('input', () => {
        const cid = rng.getAttribute('data-cast-speed');
        const ch = d.characters.find(c => c.id === cid);
        if (ch) {
          ch.speed = Number(rng.value);
          const readout = root.querySelector(`[data-speed-readout="${cid}"]`);
          if (readout) readout.textContent = `${ch.speed.toFixed(2)}x`;
        }
      });
    });

    root.querySelectorAll('[data-cast-emotion]').forEach(sel => {
      sel.addEventListener('change', () => {
        const ch = d.characters.find(c => c.id === sel.getAttribute('data-cast-emotion'));
        if (ch) ch.emotion = sel.value;
      });
    });

    root.querySelectorAll('[data-cast-preview], [data-line-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cast-preview') || btn.getAttribute('data-line-play');
        const ch = d.characters.find(c => c.id === cid) || d.characters[0];
        if (!ch) return;
        global.KinoVoiceEngine.playVoicePreview(ch.voiceId, {
          speed: ch.speed,
          emotion: ch.emotion,
          onStateChange: updateVoiceCardUi,
        });
      });
    });

    root.querySelectorAll('[data-line-char]').forEach(sel => {
      sel.addEventListener('change', () => {
        const line = d.script.find(l => l.id === sel.getAttribute('data-line-char'));
        if (line) line.characterId = sel.value;
      });
    });

    root.querySelectorAll('[data-line-text]').forEach(inp => {
      inp.addEventListener('input', () => {
        const line = d.script.find(l => l.id === inp.getAttribute('data-line-text'));
        if (line) line.text = inp.value;
      });
    });

    root.querySelector('#addScriptLineBtn')?.addEventListener('click', () => {
      const idx = d.script.length + 1;
      const sec = String((idx * 7) % 52).padStart(2, '0');
      const secEnd = String((idx * 7 + 5) % 58).padStart(2, '0');
      d.script.push({
        id: `sc-${Date.now()}`,
        start: `00:02:${sec}`,
        end: `00:02:${secEnd}`,
        characterId: d.characters[0]?.id || 'ch-1',
        text: "Yangi o'zbekcha dialog satrini kiriting...",
      });
      api.render();
    });

    // Bind Step 4: 4-Stage AI Mastering Pipeline
    root.querySelector('#startDubbingRenderBtn')?.addEventListener('click', () => {
      if (d.renderStatus === 'running') return;
      clearInterval(dubRenderInterval);
      d.renderStatus = 'running';
      d.renderProgress = 5;
      d.renderStageIndex = 0;
      api.toast(`"${effectiveTitle}" uchun 4-bosqichli AI Dublyaj boshlandi...`, 'info');
      api.render();

      dubRenderInterval = setInterval(() => {
        d.renderProgress = Math.min(100, d.renderProgress + 9);
        if (d.renderProgress < 25) d.renderStageIndex = 0;
        else if (d.renderProgress < 50) d.renderStageIndex = 1;
        else if (d.renderProgress < 75) d.renderStageIndex = 2;
        else d.renderStageIndex = 3;

        if (d.renderProgress >= 100) {
          clearInterval(dubRenderInterval);
          dubRenderInterval = null;
          d.renderStatus = 'complete';
          d.renderStageIndex = 4;
          api.addAudit(
            'AI Dublyaj Engine',
            'AI Dublyaj',
            `"${effectiveTitle}" 6-ovozli neyron dublyaj va Lip-Sync mastering 100% yakunlandi`,
            'success'
          );
          api.toast(`"${effectiveTitle}" AI dublyaji 100% tayyor! Endi katalogga joylashingiz mumkin.`, 'success');
        }
        if (state.activeModule === 'dubbing') {
          api.render();
        }
      }, 240);
    });

    const tierSel = root.querySelector('#dubPublishTier');
    if (tierSel) {
      tierSel.addEventListener('change', () => {
        d.publishTier = tierSel.value;
      });
    }

    root.querySelector('#publishDubbedCatalogBtn')?.addEventListener('click', () => {
      const titleToPublish = (d.customTitle || '').trim() || d.selectedMovie;
      const tpl = global.KinoAdminData.DUBBING_TEMPLATES[d.selectedMovie];
      const tier = d.publishTier === 'BEPUL' ? 'BEPUL' : 'OBUNA';

      const existing = state.catalog.find(
        m => m.title.toLowerCase() === titleToPublish.toLowerCase()
      );
      if (existing) {
        existing.aiDubbed = true;
        existing.tier = tier;
      } else {
        state.catalog.unshift({
          id: `kadr-ai-${Date.now()}`,
          title: titleToPublish,
          type: 'movie',
          year: new Date().getFullYear(),
          genre: tpl ? tpl.genre : 'Fantastika, Drama',
          rating: 9.0,
          tier,
          aiDubbed: true,
          section: 'Yangi premyeralar',
          poster: tpl ? tpl.poster : 'wallpaper-dune.jpg',
        });
      }

      state.kpis.aiDubbedCount += 1;
      d.publishedJustNow = true;
      api.syncBackend('/api/v1/admin/dubbing/publish', 'POST', {
        title: titleToPublish,
        tier,
        genre: tpl ? tpl.genre : 'Fantastika, Drama',
        poster: tpl ? tpl.poster : 'wallpaper-dune.jpg',
      });
      api.addAudit(
        'Shoxruz (Super Admin)',
        'AI Dublyaj',
        `"${titleToPublish}" 6-ovozli AI dublyaj bilan KinoMedia Tv katalogiga (${tier}) joylandi`,
        'success'
      );
      api.saveState();
      api.toast(`"${titleToPublish}" muvaffaqiyatli KinoMedia Tv katalogiga (${tier}) joylandi!`, 'success');
      api.switchModule('catalog');
    });
  }

  /* ========================================================================
     MODULE 3: ENCODING & DRM HIMOYA
     ======================================================================== */
  function renderDrm(ctx) {
    const { state, root, api } = ctx;
    const drm = state.drm;
    const enabledCount = [
      drm.signedTokenUrls,
      drm.dynamicWatermark,
      drm.blockScreenRecord,
      drm.geoRestrictionCis,
    ].filter(Boolean).length;
    const securityScore = 40 + enabledCount * 15;

    root.innerHTML = `
      <!-- DRM Status Strip -->
      <section class="grid-4">
        <div class="kpi-card">
          <div class="kpi-label">DRM Himoya Balli</div>
          <div class="kpi-value" style="color:${securityScore >= 85 ? '#10B981' : '#F59E0B'};">${securityScore}/100</div>
          <div class="kpi-meta">${enabledCount}/4 himoya moduli faol</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Transcoding Katalogi</div>
          <div class="kpi-value">${state.encodingQueue.length} ta</div>
          <div class="kpi-meta cyan">H.265 HEVC &amp; AV1 Adaptive HLS</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Bloklangan Pirat Urinishlar</div>
          <div class="kpi-value">1,284</div>
          <div class="kpi-meta amber">So'nggi 24 soatda</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Signed Token Amal Qilishi</div>
          <div class="kpi-value">${drm.tokenTtlMinutes} daq</div>
          <div class="kpi-meta">HMAC-SHA256 kalit</div>
        </div>
      </section>

      <!-- Adaptive Bitrate HLS Transcoding Queue -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Adaptive Bitrate HLS Transcoding Navbati</h2>
            <p class="card-subtitle">480p, 720p, 1080p Full HD va 4K HDR (H.265 / AV1) ko'p bosqichli oqim konvertatsiyasi</p>
          </div>
          <button type="button" id="openNewTranscodeBtn" class="btn btn-primary">+ Yangi Transcoding Vazifasi</button>
        </div>

        <div style="display:flex; flex-direction:column; gap:14px;">
          ${state.encodingQueue
            .map(
              job => `
              <div class="card-alt">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:10px;">
                  <div>
                    <div class="cell-title" style="font-size:15px;">${esc(job.movieTitle)}</div>
                    <div class="cell-sub">Kodek: <strong style="color:#1AD2F3;">${esc(job.codec)}</strong> &bull; HLS Multi-Audio</div>
                  </div>
                  <div style="display:flex; align-items:center; gap:10px;">
                    <span class="badge ${job.status === 'Tayyor' ? 'badge-emerald' : 'badge-cyan'}">${esc(job.status)} &bull; ${job.progress}%</span>
                  </div>
                </div>
                <div class="progress-track" style="margin-bottom:12px;">
                  <div class="progress-fill ${job.status === 'Tayyor' ? 'emerald' : ''}" style="width:${job.progress}%;"></div>
                </div>
                <div class="grid-4">
                  ${job.renditions
                    .map(
                      r => `
                      <div style="background:#0B1018; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:10px 12px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                          <strong style="color:#FFFFFF; font-size:13px;">${esc(r.label)}</strong>
                          <span class="badge ${r.status === 'Tayyor' ? 'badge-emerald' : r.status === 'Jarayonda' ? 'badge-cyan' : 'badge-amber'}">${esc(r.status)}</span>
                        </div>
                        <div class="cell-sub tabular">${esc(r.bitrate)} &bull; ${esc(r.size)}</div>
                      </div>
                    `
                    )
                    .join('')}
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      </section>

      <!-- Anti-Piracy & DRM Protection Controls -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Anti-Piracy va DRM Himoya Nazorati</h2>
            <p class="card-subtitle">KinoMedia Tv kontentini noqonuniy yuklab olish va ekran yozuvidan himoyalash</p>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="cell-sub">Token TTL:</span>
            <select id="drmTtlSelect" class="select" style="width:125px;">
              ${[15, 30, 60]
                .map(m => `<option value="${m}" ${drm.tokenTtlMinutes === m ? 'selected' : ''}>${m} daqiqa</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div class="toggle-row">
            <div class="toggle-info">
              <span class="toggle-title">Signed Token URLs</span>
              <span class="toggle-desc">To'g'ridan-to'g'ri video havolasini ko'chirish va tarqatishni bloklash</span>
            </div>
            <button type="button" class="switch-btn ${drm.signedTokenUrls ? 'is-on' : ''}" data-drm-key="signedTokenUrls" aria-pressed="${drm.signedTokenUrls}"><span class="switch-knob"></span></button>
          </div>

          <div class="toggle-row">
            <div class="toggle-info">
              <span class="toggle-title">Dinamik Foydalanuvchi ID Watermark</span>
              <span class="toggle-desc">Ekran yozuvidan himoya uchun harakatlanuvchi shaxsiy ID belgi</span>
            </div>
            <button type="button" class="switch-btn ${drm.dynamicWatermark ? 'is-on' : ''}" data-drm-key="dynamicWatermark" aria-pressed="${drm.dynamicWatermark}"><span class="switch-knob"></span></button>
          </div>

          <div class="toggle-row">
            <div class="toggle-info">
              <span class="toggle-title">Screen-Record &amp; DevTools Bloklash</span>
              <span class="toggle-desc">iOS/Android ekran yozuvi va brauzer DevTools inspektorini to'xtatish</span>
            </div>
            <button type="button" class="switch-btn ${drm.blockScreenRecord ? 'is-on' : ''}" data-drm-key="blockScreenRecord" aria-pressed="${drm.blockScreenRecord}"><span class="switch-knob"></span></button>
          </div>

          <div class="toggle-row">
            <div class="toggle-info">
              <span class="toggle-title">Geo-Cheklov (O'zbekiston va MDH)</span>
              <span class="toggle-desc">Faqat O'zbekiston va MDH hududidagi ruxsat etilgan IP'larga oqim berish</span>
            </div>
            <button type="button" class="switch-btn ${drm.geoRestrictionCis ? 'is-on' : ''}" data-drm-key="geoRestrictionCis" aria-pressed="${drm.geoRestrictionCis}"><span class="switch-knob"></span></button>
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-drm-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-drm-key');
        state.drm[key] = !state.drm[key];
        api.syncBackend('/api/v1/admin/drm', 'PATCH', { [key]: state.drm[key] });
        api.addAudit(
          'Shoxruz (Super Admin)',
          'DRM Himoya',
          `${key} himoya moduli ${state.drm[key] ? 'yoqildi' : "o'chirildi"}`,
          state.drm[key] ? 'success' : 'warning'
        );
        api.saveState();
        api.toast(`DRM himoya sozlamasi saqlandi.`, 'info');
        api.render();
      });
    });

    root.querySelector('#drmTtlSelect')?.addEventListener('change', e => {
      state.drm.tokenTtlMinutes = Number(e.target.value);
      api.syncBackend('/api/v1/admin/drm', 'PATCH', { tokenTtlMinutes: state.drm.tokenTtlMinutes });
      api.saveState();
      api.toast(`Signed Token amal qilish muddati ${state.drm.tokenTtlMinutes} daqiqa qilib belgilandi.`, 'success');
      api.render();
    });

    root.querySelector('#openNewTranscodeBtn')?.addEventListener('click', () => {
      api.openModal({
        title: 'Yangi HLS Transcoding Vazifasi',
        subtitle: "480p, 720p, 1080p Full HD va 4K HDR oqimlarini navbatga qo'shish",
        bodyHtml: `
          <div class="field-group">
            <label class="field-label" for="encMovieName">Film yoki serial nomi</label>
            <input id="encMovieName" class="input" placeholder="Masalan: Interstellar (4K IMAX Remaster)" value="Interstellar (4K IMAX Remaster)" />
          </div>
          <div class="field-group">
            <label class="field-label" for="encCodec">Video Kodek Profili</label>
            <select id="encCodec" class="select">
              <option value="H.265 / AV1">H.265 HEVC + AV1 (Tavsiya etiladi)</option>
              <option value="H.265 HEVC">H.265 HEVC 10-bit</option>
              <option value="AV1 10-bit">AV1 10-bit Ultra Efficiency</option>
            </select>
          </div>
        `,
        footerHtml: `
          <button type="button" class="btn btn-secondary" data-modal-close>Bekor qilish</button>
          <button type="button" class="btn btn-primary" id="confirmTranscodeBtn">Navbatga qo'shish</button>
        `,
        onMount: modalEl => {
          modalEl.querySelector('#confirmTranscodeBtn')?.addEventListener('click', () => {
            const title = (modalEl.querySelector('#encMovieName').value || '').trim();
            const codec = modalEl.querySelector('#encCodec').value;
            if (!title) {
              api.toast('Film nomini kiriting.', 'warning');
              return;
            }
            const newJob = {
              id: `enc-${Date.now()}`,
              movieTitle: title,
              codec,
              renditions: [
                { label: '480p', bitrate: '1.3 Mbps', size: '0.8 GB', status: 'Tayyor' },
                { label: '720p', bitrate: '3.1 Mbps', size: '1.7 GB', status: 'Jarayonda' },
                { label: '1080p Full HD', bitrate: '6.6 Mbps', size: '3.8 GB', status: 'Navbatda' },
                { label: '4K HDR', bitrate: '18.2 Mbps', size: '11.0 GB', status: 'Navbatda' },
              ],
              progress: 28,
              status: 'Jarayonda',
            };
            state.encodingQueue.unshift(newJob);
            api.addAudit('Shoxruz (Super Admin)', 'Encoding', `"${title}" (${codec}) HLS transcoding navbatiga qo'shildi`, 'info');
            api.closeModal();
            api.saveState();
            api.toast(`"${title}" transcoding jarayoni ishga tushdi.`, 'success');
            api.render();

            // Live simulate encoding progress
            const encTimer = setInterval(() => {
              newJob.progress = Math.min(100, newJob.progress + 18);
              if (newJob.progress >= 45) newJob.renditions[1].status = 'Tayyor';
              if (newJob.progress >= 65) newJob.renditions[2].status = 'Jarayonda';
              if (newJob.progress >= 82) {
                newJob.renditions[2].status = 'Tayyor';
                newJob.renditions[3].status = 'Jarayonda';
              }
              if (newJob.progress >= 100) {
                newJob.status = 'Tayyor';
                newJob.renditions[3].status = 'Tayyor';
                clearInterval(encTimer);
                api.saveState();
                api.toast(`"${title}" barcha 480p–4K HDR formatlari tayyor!`, 'success');
              }
              if (state.activeModule === 'drm') api.render();
            }, 900);
          });
        },
      });
    });
  }

  /* ========================================================================
     MODULE 4: KINOLAR, SERIALLAR & VITRINA (CATALOG & SEASONS MANAGER)
     ======================================================================== */
  function openSeasonsModal(movie, ctx) {
    const { api } = ctx;
    if (!movie.seasons || !movie.seasons.length) {
      movie.seasons = [
        {
          seasonNumber: 1,
          episodes: [
            { id: `ep-${Date.now()}`, number: 1, title: '1-Qism (Boshlanish)', duration: '45:00', tier: 'BEPUL' },
          ],
        },
      ];
    }
    let activeSeasonIdx = 0;

    function drawModal() {
      const season = movie.seasons[activeSeasonIdx] || movie.seasons[0];
      api.openModal({
        title: `Fasllar va Qismlar — ${movie.title}`,
        subtitle: "Har bir qismning tarifi (BEPUL / OBUNA) va davomiyligini boshqaring",
        bodyHtml: `
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
            <div class="pill-bar">
              ${movie.seasons
                .map(
                  (s, idx) =>
                    `<button type="button" class="filter-pill ${idx === activeSeasonIdx ? 'is-active' : ''}" data-season-tab="${idx}">${s.seasonNumber}-Fasl (${s.episodes.length})</button>`
                )
                .join('')}
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="addSeasonBtn">+ Yangi Fasl</button>
          </div>

          <div style="display:flex; flex-direction:column; gap:8px;">
            ${season.episodes
              .map(
                ep => `
                <div class="toggle-row" style="padding:10px 12px;">
                  <div>
                    <div class="cell-title">${ep.number}-Qism &bull; ${esc(ep.title)}</div>
                    <div class="cell-sub tabular">Davomiyligi: ${esc(ep.duration)}</div>
                  </div>
                  <div style="display:flex; align-items:center; gap:8px;">
                    <button
                      type="button"
                      class="badge badge-clickable ${ep.tier === 'BEPUL' ? 'badge-emerald' : 'badge-amber'}"
                      data-ep-tier="${esc(ep.id)}"
                    >${esc(ep.tier)}</button>
                    <button type="button" class="btn btn-danger btn-sm" data-ep-del="${esc(ep.id)}">O'chirish</button>
                  </div>
                </div>
              `
              )
              .join('')}
          </div>

          <div class="card-alt" style="margin-top:4px;">
            <div class="cell-title" style="margin-bottom:10px;">+ ${season.seasonNumber}-Faslga yangi qism qo'shish</div>
            <div class="grid-2" style="gap:10px;">
              <input id="newEpNum" type="number" min="1" class="input" placeholder="Qism raqami" value="${season.episodes.length + 1}" />
              <input id="newEpTitle" type="text" class="input" placeholder="Qism nomi" />
              <input id="newEpDur" type="text" class="input" placeholder="Davomiyligi (masalan: 48:15)" value="46:00" />
              <select id="newEpTier" class="select">
                <option value="OBUNA">OBUNA</option>
                <option value="BEPUL">BEPUL</option>
              </select>
            </div>
            <div style="margin-top:10px; display:flex; justify-content:flex-end;">
              <button type="button" class="btn btn-primary btn-sm" id="addEpisodeBtn">Qismni saqlash</button>
            </div>
          </div>
        `,
        footerHtml: `<button type="button" class="btn btn-secondary" data-modal-close>Yopish</button>`,
        onMount: modalEl => {
          modalEl.querySelectorAll('[data-season-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
              activeSeasonIdx = Number(btn.getAttribute('data-season-tab'));
              drawModal();
            });
          });

          modalEl.querySelector('#addSeasonBtn')?.addEventListener('click', () => {
            const nextNum = movie.seasons.length + 1;
            movie.seasons.push({ seasonNumber: nextNum, episodes: [] });
            activeSeasonIdx = movie.seasons.length - 1;
            api.saveState();
            api.toast(`${movie.title} uchun ${nextNum}-fasl qo'shildi.`, 'success');
            drawModal();
          });

          modalEl.querySelectorAll('[data-ep-tier]').forEach(btn => {
            btn.addEventListener('click', () => {
              const ep = season.episodes.find(e => e.id === btn.getAttribute('data-ep-tier'));
              if (ep) {
                ep.tier = ep.tier === 'OBUNA' ? 'BEPUL' : 'OBUNA';
                api.saveState();
                drawModal();
              }
            });
          });

          modalEl.querySelectorAll('[data-ep-del]').forEach(btn => {
            btn.addEventListener('click', () => {
              const eid = btn.getAttribute('data-ep-del');
              season.episodes = season.episodes.filter(e => e.id !== eid);
              api.saveState();
              drawModal();
            });
          });

          modalEl.querySelector('#addEpisodeBtn')?.addEventListener('click', () => {
            const num = Number(modalEl.querySelector('#newEpNum').value) || season.episodes.length + 1;
            const title = (modalEl.querySelector('#newEpTitle').value || '').trim() || `${num}-Qism`;
            const dur = (modalEl.querySelector('#newEpDur').value || '').trim() || '45:00';
            const tier = modalEl.querySelector('#newEpTier').value === 'BEPUL' ? 'BEPUL' : 'OBUNA';
            season.episodes.push({ id: `ep-${Date.now()}`, number: num, title, duration: dur, tier });
            movie.type = 'series';
            api.addAudit('Shoxruz (Super Admin)', 'Katalog', `"${movie.title}" ${season.seasonNumber}-fasliga "${title}" qo'shildi`, 'success');
            api.saveState();
            api.toast(`Yangi qism qo'shildi: ${title}`, 'success');
            drawModal();
            api.render();
          });
        },
      });
    }

    drawModal();
  }

  function openMovieFormModal(existingMovie, ctx) {
    const { state, api } = ctx;
    const isEdit = Boolean(existingMovie);
    const m = existingMovie || {
      title: '',
      type: 'movie',
      year: 2026,
      genre: 'Fantastika, Jangari',
      rating: 8.8,
      tier: 'OBUNA',
      aiDubbed: true,
      section: 'Hozir trendda',
      poster: 'poster-gladiator2.jpg',
    };

    api.openModal({
      title: isEdit ? `Tahrirlash — ${m.title}` : "+ Yangi Kino / Serial Qo'shish",
      subtitle: "KinoMedia Tv katalogi va 3-ustunli bosh sahifa vitrinasini sozlash",
      bodyHtml: `
        <div class="grid-2" style="gap:12px;">
          <div class="field-group">
            <label class="field-label" for="catTitle">Kino / Serial nomi</label>
            <input id="catTitle" class="input" value="${esc(m.title)}" placeholder="Masalan: Gladiator II" />
          </div>
          <div class="field-group">
            <label class="field-label" for="catType">Kontent turi</label>
            <select id="catType" class="select">
              <option value="movie" ${m.type === 'movie' ? 'selected' : ''}>Film</option>
              <option value="series" ${m.type === 'series' ? 'selected' : ''}>Serial (Ko'p faslli)</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="catYear">Chiqish yili</label>
            <input id="catYear" type="number" class="input" value="${esc(m.year)}" />
          </div>
          <div class="field-group">
            <label class="field-label" for="catRating">IMDb Reytingi</label>
            <input id="catRating" type="number" step="0.1" min="1" max="10" class="input" value="${esc(m.rating)}" />
          </div>
          <div class="field-group">
            <label class="field-label" for="catGenre">Janrlar</label>
            <input id="catGenre" class="input" value="${esc(m.genre)}" placeholder="Fantastika, Drama" />
          </div>
          <div class="field-group">
            <label class="field-label" for="catTier">Kirish tarifi</label>
            <select id="catTier" class="select">
              <option value="OBUNA" ${m.tier === 'OBUNA' ? 'selected' : ''}>OBUNA (VIP)</option>
              <option value="BEPUL" ${m.tier === 'BEPUL' ? 'selected' : ''}>BEPUL</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="catSection">Bosh sahifa vitrinasi</label>
            <select id="catSection" class="select">
              ${['Hozir trendda', 'Yangi premyeralar', 'Yuqori reytingli durdonalar', 'Bolalar uchun']
                .map(s => `<option value="${s}" ${m.section === s ? 'selected' : ''}>${s}</option>`)
                .join('')}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="catPoster">Muqova (Poster) rasmi</label>
            <select id="catPoster" class="select">
              ${global.KinoAdminData.ART_OPTIONS.map(
                opt => `<option value="${opt.key}" ${m.poster === opt.key ? 'selected' : ''}>${esc(opt.label)}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div class="toggle-row">
          <div class="toggle-info">
            <span class="toggle-title">AI Dublyaj Belgisi</span>
            <span class="toggle-desc">6-ovozli rasmiy o'zbekcha AI dublyaj nishonini ko'rsatish</span>
          </div>
          <button type="button" id="catAiToggle" class="switch-btn ${m.aiDubbed ? 'is-on' : ''}" aria-pressed="${m.aiDubbed}"><span class="switch-knob"></span></button>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>Bekor qilish</button>
        <button type="button" class="btn btn-primary" id="saveMovieModalBtn">${isEdit ? 'Saqlash' : "Katalogga qo'shish"}</button>
      `,
      onMount: modalEl => {
        let aiFlag = Boolean(m.aiDubbed);
        const aiBtn = modalEl.querySelector('#catAiToggle');
        aiBtn?.addEventListener('click', () => {
          aiFlag = !aiFlag;
          aiBtn.classList.toggle('is-on', aiFlag);
          aiBtn.setAttribute('aria-pressed', String(aiFlag));
        });

        modalEl.querySelector('#saveMovieModalBtn')?.addEventListener('click', () => {
          const title = (modalEl.querySelector('#catTitle').value || '').trim();
          if (!title) {
            api.toast('Kino yoki serial nomini kiriting.', 'warning');
            return;
          }
          const payload = {
            title,
            type: modalEl.querySelector('#catType').value,
            year: Number(modalEl.querySelector('#catYear').value) || 2026,
            rating: Number(modalEl.querySelector('#catRating').value) || 8.5,
            genre: (modalEl.querySelector('#catGenre').value || '').trim() || 'Drama',
            tier: modalEl.querySelector('#catTier').value === 'BEPUL' ? 'BEPUL' : 'OBUNA',
            section: modalEl.querySelector('#catSection').value,
            poster: modalEl.querySelector('#catPoster').value,
            aiDubbed: aiFlag,
          };

          if (isEdit) {
            Object.assign(existingMovie, payload);
            api.addAudit('Shoxruz (Super Admin)', 'Katalog', `"${title}" ma'lumotlari yangilandi`, 'info');
            api.toast(`"${title}" muvaffaqiyatli yangilandi.`, 'success');
          } else {
            const newItem = {
              id: `kadr-cat-${Date.now()}`,
              ...payload,
              seasons:
                payload.type === 'series'
                  ? [{ seasonNumber: 1, episodes: [{ id: `ep-${Date.now()}`, number: 1, title: '1-Qism', duration: '45:00', tier: 'BEPUL' }] }]
                  : undefined,
            };
            state.catalog.unshift(newItem);
            api.syncBackend('/api/v1/admin/catalog', 'POST', payload);
            api.addAudit('Shoxruz (Super Admin)', 'Katalog', `Yangi kontent qo'shildi: "${title}" (${payload.tier})`, 'success');
            api.toast(`"${title}" katalogga qo'shildi.`, 'success');
          }
          api.closeModal();
          api.saveState();
          api.render();
        });
      },
    });
  }

  function renderCatalog(ctx) {
    const { state, root, api } = ctx;
    const filter = state.catalogFilter || 'Barchasi';
    const q = (state.catalogQuery || '').trim().toLowerCase();

    const filtered = state.catalog.filter(m => {
      if (filter === 'OBUNA' && m.tier !== 'OBUNA') return false;
      if (filter === 'BEPUL' && m.tier !== 'BEPUL') return false;
      if (filter === 'Seriallar' && m.type !== 'series') return false;
      if (filter === 'AI Dublyaj' && !m.aiDubbed) return false;
      if (q && !`${m.title} ${m.genre} ${m.section}`.toLowerCase().includes(q)) return false;
      return true;
    });

    root.innerHTML = `
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Kinolar, Seriallar va 3-Ustunli Bosh Sahifa Vitrinasi</h2>
            <p class="card-subtitle">Jami ${state.catalog.length} ta kontent &bull; BEPUL / OBUNA nishonini 1 bosishda almashtiring</p>
          </div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <div class="pill-bar">
              <button type="button" class="filter-pill ${state.catalogView === 'table' ? 'is-active' : ''}" data-cat-view="table">Jadval</button>
              <button type="button" class="filter-pill ${state.catalogView === 'grid3' ? 'is-active' : ''}" data-cat-view="grid3">3-Ustunli Vitrina</button>
            </div>
            <button type="button" id="openAddMovieBtn" class="btn btn-primary">+ Yangi Kino / Serial Qo'shish</button>
          </div>
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:16px;">
          <div class="pill-bar">
            ${['Barchasi', 'OBUNA', 'BEPUL', 'Seriallar', 'AI Dublyaj']
              .map(
                f =>
                  `<button type="button" class="filter-pill ${filter === f ? 'is-active' : ''}" data-cat-filter="${f}">${f}</button>`
              )
              .join('')}
          </div>
          <input
            id="catalogSearchInput"
            type="search"
            class="input"
            style="max-width:270px;"
            placeholder="Katalogdan qidirish..."
            value="${esc(state.catalogQuery)}"
          />
        </div>

        ${
          state.catalogView === 'grid3'
            ? `
          <div class="showcase-grid-3">
            ${filtered
              .map(
                m => `
                <div class="showcase-poster-card">
                  <div class="showcase-poster-media">
                    <img src="${esc(global.KinoAdminData.resolveArtUrl(m.poster))}" alt="${esc(m.title)}" />
                    <div class="showcase-poster-overlay">
                      <div style="display:flex; justify-content:space-between; gap:6px;">
                        <button type="button" class="badge badge-clickable ${m.tier === 'BEPUL' ? 'badge-emerald' : 'badge-amber'}" data-toggle-tier="${esc(m.id)}">${esc(m.tier)}</button>
                        ${m.aiDubbed ? '<span class="badge badge-cyan">AI DUBLYAJ</span>' : ''}
                      </div>
                      <div>
                        <div style="font-size:15px; font-weight:800; color:#FFFFFF;">${esc(m.title)}</div>
                        <div class="cell-sub" style="color:#CBD5E1;">&#9733; ${Number(m.rating).toFixed(1)} &bull; ${esc(m.section)}</div>
                      </div>
                    </div>
                  </div>
                  <div class="showcase-poster-footer">
                    <button type="button" class="btn btn-secondary btn-sm" data-open-seasons="${esc(m.id)}">Fasllar</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-edit-movie="${esc(m.id)}">Tahrirlash</button>
                  </div>
                </div>
              `
              )
              .join('')}
          </div>
        `
            : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kino / Serial</th>
                  <th>Janr va Vitrina</th>
                  <th>Reyting</th>
                  <th>AI Dublyaj</th>
                  <th>Tarif (1-bosish)</th>
                  <th style="text-align:right;">Amallar</th>
                </tr>
              </thead>
              <tbody>
                ${
                  filtered.length === 0
                    ? `<tr><td colspan="6" style="text-align:center; padding:32px; color:#8492A6;">Mos keladigan kontent topilmadi.</td></tr>`
                    : filtered
                        .map(
                          m => `
                      <tr>
                        <td>
                          <div class="movie-cell">
                            <img class="poster-thumb" src="${esc(global.KinoAdminData.resolveArtUrl(m.poster))}" alt="${esc(m.title)}" />
                            <div>
                              <div class="cell-title">${esc(m.title)}</div>
                              <div class="cell-sub">${m.year} &bull; ${m.type === 'series' ? `Serial (${(m.seasons || []).length} fasl)` : 'Film'}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style="color:#FFFFFF; font-weight:600;">${esc(m.genre)}</div>
                          <div class="cell-sub">${esc(m.section)}</div>
                        </td>
                        <td class="tabular" style="font-weight:800; color:#FBBF24;">&#9733; ${Number(m.rating).toFixed(1)}</td>
                        <td>
                          ${
                            m.aiDubbed
                              ? '<span class="badge badge-cyan">AI DUBLYAJ</span>'
                              : '<span class="badge badge-slate">Original</span>'
                          }
                        </td>
                        <td>
                          <button
                            type="button"
                            class="badge badge-clickable ${m.tier === 'BEPUL' ? 'badge-emerald' : 'badge-amber'}"
                            data-toggle-tier="${esc(m.id)}"
                            title="Tarifni almashtirish uchun bosing"
                          >${esc(m.tier)}</button>
                        </td>
                        <td style="text-align:right; white-space:nowrap;">
                          <button type="button" class="btn btn-secondary btn-sm" data-open-seasons="${esc(m.id)}">Fasllar</button>
                          <button type="button" class="btn btn-secondary btn-sm" data-edit-movie="${esc(m.id)}">Tahrirlash</button>
                          <button type="button" class="btn btn-danger btn-sm" data-del-movie="${esc(m.id)}">O'chirish</button>
                        </td>
                      </tr>
                    `
                        )
                        .join('')
                }
              </tbody>
            </table>
          </div>
        `
        }
      </section>
    `;

    root.querySelectorAll('[data-cat-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.catalogFilter = btn.getAttribute('data-cat-filter');
        api.render();
      });
    });

    root.querySelectorAll('[data-cat-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.catalogView = btn.getAttribute('data-cat-view');
        api.render();
      });
    });

    const searchInp = root.querySelector('#catalogSearchInput');
    if (searchInp) {
      searchInp.addEventListener('input', () => {
        state.catalogQuery = searchInp.value;
        api.render();
        const fresh = root.querySelector('#catalogSearchInput');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
      });
    }

    root.querySelector('#openAddMovieBtn')?.addEventListener('click', () => openMovieFormModal(null, ctx));

    root.querySelectorAll('[data-toggle-tier]').forEach(btn => {
      btn.addEventListener('click', () => {
        const movie = state.catalog.find(m => m.id === btn.getAttribute('data-toggle-tier'));
        if (!movie) return;
        movie.tier = movie.tier === 'OBUNA' ? 'BEPUL' : 'OBUNA';
        api.syncBackend(`/api/v1/admin/catalog/${encodeURIComponent(movie.id)}/tier`, 'PATCH', { tier: movie.tier });
        api.addAudit('Shoxruz (Super Admin)', 'Katalog', `"${movie.title}" tarifi ${movie.tier} qilib belgilandi`, 'info');
        api.saveState();
        api.toast(`"${movie.title}" endi ${movie.tier} rejimida.`, 'success');
        api.render();
      });
    });

    root.querySelectorAll('[data-open-seasons]').forEach(btn => {
      btn.addEventListener('click', () => {
        const movie = state.catalog.find(m => m.id === btn.getAttribute('data-open-seasons'));
        if (movie) openSeasonsModal(movie, ctx);
      });
    });

    root.querySelectorAll('[data-edit-movie]').forEach(btn => {
      btn.addEventListener('click', () => {
        const movie = state.catalog.find(m => m.id === btn.getAttribute('data-edit-movie'));
        if (movie) openMovieFormModal(movie, ctx);
      });
    });

    root.querySelectorAll('[data-del-movie]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-movie');
        const target = state.catalog.find(m => m.id === id);
        if (!target) return;
        state.catalog = state.catalog.filter(m => m.id !== id);
        api.addAudit('Shoxruz (Super Admin)', 'Katalog', `"${target.title}" katalogdan o'chirildi`, 'warning');
        api.saveState();
        api.toast(`"${target.title}" o'chirildi.`, 'warning');
        api.render();
      });
    });
  }

  global.KinoAdminCoreModules = {
    renderDashboard,
    renderDubbing,
    renderDrm,
    renderCatalog,
  };
})(window);
