/**
 * Türkiye Odyoloji — Odyoloji & KBB Akademisi, Canlı Maskeleme Hesaplayıcı ve Vaka Konseyi Modülü
 */

import { CURRICULUM_MODULES } from '../data/curriculum.js';
import { CLINICAL_CASES } from '../data/cases.js';

let moduleState = null;

const OCCLUSION_EFFECT_DB = {
  250: 15,
  500: 15,
  1000: 10,
  2000: 0,
  4000: 0
};

const MASKING_PRESETS = [
  {
    id: 'preset-shadow',
    label: 'Örnek 1: Sol İleri SNHL (Gölge Eğrisi)',
    testEar: 'left',
    mode: 'ac',
    freq: 1000,
    transducer: 'tdh39',
    rightAC: 10,
    rightBC: 10,
    leftAC: 60,
    leftBC: 55
  },
  {
    id: 'preset-otosclerosis',
    label: 'Örnek 2: Sağ Otoskleroz (KY + Oklüzyon)',
    testEar: 'right',
    mode: 'bc',
    freq: 500,
    transducer: 'tdh39',
    rightAC: 50,
    rightBC: 10,
    leftAC: 15,
    leftBC: 15
  },
  {
    id: 'preset-dilemma',
    label: 'Örnek 3: Bilateral İletim İK (Masking Dilemma!)',
    testEar: 'right',
    mode: 'bc',
    freq: 500,
    transducer: 'tdh39',
    rightAC: 60,
    rightBC: 10,
    leftAC: 55,
    leftBC: 10
  }
];

function renderPathwaySVG() {
  const nodes = [
    { x: 24, code: 'KOKLEA', sub: 'İTH & DTH' },
    { x: 130, code: 'E · VIII. SİNİR', sub: 'ABR Dalga I–II' },
    { x: 244, code: 'C · KOKLEAR N.', sub: 'ABR Dalga III' },
    { x: 360, code: 'O · S. OLİVAR K.', sub: 'İlk Binaural / IV' },
    { x: 476, code: 'L/I · LL & İ. KOLL.', sub: 'ABR Dalga V' },
    { x: 596, code: 'M/A · MGB & KORTEKS', sub: 'Heschl (41/42)' }
  ];
  return `
    <figure class="diagram-figure">
      <div class="diagram-figure__toolbar">
        <span class="diagram-figure__title">ŞEMA 1.1 · SANTRAL İŞİTME YOLLARI (E-COLI-MA) VE ABR JENERATÖRLERİ</span>
      </div>
      <div class="diagram-figure__canvas">
        <svg viewBox="0 0 720 132" role="img" aria-label="Santral İşitme Yolları E-COLI-MA Diyagramı">
          ${nodes.map((n, idx) => `
            ${idx < nodes.length - 1 ? `
              <line x1="${n.x + 92}" y1="64" x2="${nodes[idx + 1].x}" y2="64" stroke="hsl(194, 65%, 36%)" stroke-width="2.2" />
              <polygon points="${nodes[idx + 1].x - 6},59 ${nodes[idx + 1].x},64 ${nodes[idx + 1].x - 6},69" fill="hsl(194, 65%, 36%)" />
            ` : ''}
            <rect x="${n.x}" y="30" width="96" height="68" rx="6" fill="hsl(200, 25%, 97%)" stroke="hsl(194, 68%, 28%)" stroke-width="1.6" />
            <text x="${n.x + 48}" y="58" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.2" font-weight="700" fill="hsl(194, 80%, 22%)">${n.code}</text>
            <text x="${n.x + 48}" y="77" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9" fill="hsl(210, 18%, 35%)">${n.sub}</text>
          `).join('')}
        </svg>
      </div>
      <figcaption class="diagram-figure__caption">
        Koklear Nukleus (CN) sonrasında liflerin büyük bölümü trapezoid cisim üzerinden karşı Süperior Olivar Komplekse (SOC) çaprazlaşır; bu nedenle SOC ve üzerindeki lezyonlar bilateral temsil nedeniyle tek taraflı tam sağırlık oluşturmaz.
      </figcaption>
    </figure>
  `;
}

function renderTympanogramSVG(activeFilter = 'ALL') {
  // Basınç: -400 .. +200 daPa -> x: 60 .. 640; Kompliyans: 0 .. 2.2 ml -> y: 215 .. 30
  const xForP = (p) => 60 + ((p - -400) / 600) * 580;
  const yForC = (c) => 215 - (Math.min(2.2, Math.max(0, c)) / 2.2) * 185;

  const buildBell = (peakP, peakC, width, base = 0.08) => {
    const pts = [];
    for (let p = -400; p <= 200; p += 12) {
      const c = base + peakC * Math.exp(-Math.pow((p - peakP) / width, 2));
      pts.push(`${xForP(p).toFixed(1)},${yForC(c).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const curves = [
    { id: 'A', label: 'Tip A (Normal: 0 daPa, 0.85 ml)', color: 'hsl(156, 72%, 32%)', pts: buildBell(0, 0.78, 82) },
    { id: 'As', label: 'Tip As (Otoskleroz: 0 daPa, 0.20 ml)', color: 'hsl(36, 88%, 42%)', pts: buildBell(0, 0.14, 75, 0.06) },
    { id: 'Ad', label: 'Tip Ad (Kemikçik Kopukluğu: 1.95 ml)', color: 'hsl(194, 82%, 28%)', pts: buildBell(-5, 1.88, 68) },
    { id: 'B', label: 'Tip B (EOM / Perforasyon: Düz)', color: 'hsl(354, 75%, 47%)', pts: buildBell(-120, 0.03, 240, 0.09) },
    { id: 'C', label: 'Tip C (Östaki Disf.: -230 daPa)', color: 'hsl(214, 82%, 45%)', pts: buildBell(-230, 0.72, 85) }
  ];

  const filters = ['ALL', 'A', 'As', 'Ad', 'B', 'C'];

  return `
    <figure class="diagram-figure" id="tymp-interactive-figure">
      <div class="diagram-figure__toolbar">
        <span class="diagram-figure__title">ŞEMA 4.1 · JERGER TİMPANOGRAM SINIFLAMASI (226 HZ PROB TON)</span>
        <div class="tymp-filter-group">
          ${filters.map((f) => `
            <button type="button" class="tymp-filter-btn ${activeFilter === f ? 'is-active' : ''}" data-tymp-filter="${f}">
              ${f === 'ALL' ? 'Tüm Tipler' : `Tip ${f}`}
            </button>
          `).join('')}
        </div>
      </div>
      <div class="diagram-figure__canvas">
        <svg viewBox="0 0 700 255" role="img" aria-label="Jerger Timpanogram Eğrileri">
          <!-- Normal Tepe Bölgesi Kutusu (-100 .. +50 daPa, 0.3 .. 1.6 ml) -->
          <rect
            x="${xForP(-100)}"
            y="${yForC(1.6)}"
            width="${xForP(50) - xForP(-100)}"
            height="${yForC(0.3) - yForC(1.6)}"
            fill="rgba(22, 140, 98, 0.08)"
            stroke="rgba(22, 140, 98, 0.35)"
            stroke-dasharray="4 3"
          />
          <text x="${xForP(46)}" y="${yForC(1.48)}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.8" font-weight="600" fill="hsl(156, 65%, 28%)">Normal Alan</text>

          <!-- Basınç Izgarası -->
          ${[-400, -300, -200, -100, 0, 100, 200].map((p) => `
            <line x1="${xForP(p)}" y1="25" x2="${xForP(p)}" y2="215" stroke="${p === 0 ? 'hsl(210, 20%, 62%)' : 'hsl(210, 16%, 88%)'}" stroke-width="${p === 0 ? 1.4 : 0.9}" />
            <text x="${xForP(p)}" y="233" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="hsl(210, 20%, 34%)">${p}</text>
          `).join('')}

          <!-- Kompliyans Izgarası -->
          ${[0, 0.5, 1.0, 1.5, 2.0].map((c) => `
            <line x1="60" y1="${yForC(c)}" x2="640" y2="${yForC(c)}" stroke="hsl(210, 16%, 88%)" stroke-width="0.9" />
            <text x="52" y="${yForC(c) + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10" fill="hsl(210, 20%, 34%)">${c.toFixed(1)}</text>
          `).join('')}

          <rect x="60" y="25" width="580" height="190" fill="none" stroke="hsl(210, 22%, 36%)" stroke-width="1.3" />
          <text x="350" y="250" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="600" fill="hsl(210, 24%, 24%)">Dış Kulak Yolu Basıncı (daPa)</text>
          <text x="16" y="120" text-anchor="middle" transform="rotate(-90 16 120)" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="600" fill="hsl(210, 24%, 24%)">Kompliyans (ml)</text>

          ${curves.map((cv) => {
            const visible = activeFilter === 'ALL' || activeFilter === cv.id;
            const dimmed = activeFilter !== 'ALL' && !visible;
            return `
              <polyline
                fill="none"
                stroke="${cv.color}"
                stroke-width="${activeFilter === cv.id ? 3.2 : 2.3}"
                opacity="${dimmed ? 0.14 : 1}"
                points="${cv.pts}"
              />
            `;
          }).join('')}

          <!-- Sol Üst Temiz Alan Lejantı (-400 .. -230 daPa üst boşluk) -->
          <rect x="68" y="31" width="222" height="92" rx="4" fill="rgba(255,255,255,0.9)" stroke="hsl(210, 16%, 86%)" />
          ${curves.map((cv, idx) => `
            <line x1="76" y1="${43 + idx * 16.5}" x2="92" y2="${43 + idx * 16.5}" stroke="${cv.color}" stroke-width="2.6" />
            <text x="98" y="${46 + idx * 16.5}" font-family="Plus Jakarta Sans, sans-serif" font-size="9.2" font-weight="600" fill="hsl(210, 25%, 20%)">${cv.label}</text>
          `).join('')}
        </svg>
      </div>
      <figcaption class="diagram-figure__caption">
        Üstteki düğmelerden timpanogram tiplerini tek tek filtreleyebilirsiniz. Tip B düz eğride ayırıcı tanı mutlaka <strong>ECV (Dış Kulak Yolu Hacmi)</strong> değerine bakılarak yapılır.
      </figcaption>
    </figure>
  `;
}

function renderCaseAudiogramSVG(audiogram) {
  const freqs = [250, 500, 1000, 2000, 4000, 8000];
  const pad = { l: 44, r: 22, t: 30, b: 28 };
  const w = 460;
  const h = 330;
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;

  const xF = (hz) => pad.l + (freqs.indexOf(hz) / (freqs.length - 1)) * pw;
  const yD = (db) => pad.t + ((db - -10) / 130) * ph;

  const buildLine = (map, color) => {
    if (!map) return '';
    const pts = freqs
      .filter((hz) => typeof map[hz] === 'number')
      .map((hz) => `${xF(hz).toFixed(1)},${yD(map[hz]).toFixed(1)}`);
    if (pts.length < 2) return '';
    return `<polyline fill="none" stroke="${color}" stroke-width="2.1" points="${pts.join(' ')}" />`;
  };

  return `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Vaka Klinik Odyogramı">
      <rect x="${pad.l}" y="${yD(-10)}" width="${pw}" height="${yD(20) - yD(-10)}" fill="rgba(46, 160, 115, 0.08)" />
      ${[-10, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120].map((db) => `
        <line x1="${pad.l}" y1="${yD(db)}" x2="${pad.l + pw}" y2="${yD(db)}" stroke="${db === 20 ? 'hsl(206, 20%, 66%)' : 'hsl(206, 16%, 88%)'}" stroke-width="${db === 20 ? 1.2 : 0.8}" />
        ${db % 20 === 0 || db === -10 ? `<text x="${pad.l - 7}" y="${yD(db) + 3.5}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" fill="hsl(210, 18%, 35%)">${db}</text>` : ''}
      `).join('')}

      ${freqs.map((hz) => `
        <line x1="${xF(hz)}" y1="${pad.t}" x2="${xF(hz)}" y2="${pad.t + ph}" stroke="hsl(206, 16%, 86%)" stroke-width="0.85" />
        <text x="${xF(hz)}" y="${pad.t - 9}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="hsl(210, 28%, 18%)">${hz >= 1000 ? `${hz / 1000}k` : hz}</text>
      `).join('')}

      <rect x="${pad.l}" y="${pad.t}" width="${pw}" height="${ph}" fill="none" stroke="hsl(210, 22%, 34%)" stroke-width="1.3" />

      ${buildLine(audiogram.rightAC, 'hsl(354, 75%, 47%)')}
      ${buildLine(audiogram.leftAC, 'hsl(214, 82%, 45%)')}

      <!-- Sağ HY (O) -->
      ${audiogram.rightAC ? freqs.filter((hz) => typeof audiogram.rightAC[hz] === 'number').map((hz) => `
        <circle cx="${xF(hz)}" cy="${yD(audiogram.rightAC[hz])}" r="5.5" fill="#fff" stroke="hsl(354, 75%, 47%)" stroke-width="2.2" />
      `).join('') : ''}

      <!-- Sol HY (X) -->
      ${audiogram.leftAC ? freqs.filter((hz) => typeof audiogram.leftAC[hz] === 'number').map((hz) => {
        const cx = xF(hz);
        const cy = yD(audiogram.leftAC[hz]);
        return `<path d="M${cx - 5},${cy - 5} L${cx + 5},${cy + 5} M${cx + 5},${cy - 5} L${cx - 5},${cy + 5}" stroke="hsl(214, 82%, 45%)" stroke-width="2.2" />`;
      }).join('') : ''}

      <!-- Sağ Maskeli KY ([) veya Maskesiz KY (<) -->
      ${audiogram.rightBCMasked ? freqs.filter((hz) => typeof audiogram.rightBCMasked[hz] === 'number').map((hz) => `
        <text x="${xF(hz) - 8}" y="${yD(audiogram.rightBCMasked[hz]) + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="hsl(354, 75%, 47%)">[</text>
      `).join('') : ''}
      ${audiogram.rightBC ? freqs.filter((hz) => typeof audiogram.rightBC[hz] === 'number').map((hz) => `
        <text x="${xF(hz) - 8}" y="${yD(audiogram.rightBC[hz]) + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="hsl(354, 75%, 47%)">&lt;</text>
      `).join('') : ''}

      <!-- Sol Maskeli KY (]) veya Maskesiz KY (>) -->
      ${audiogram.leftBCMasked ? freqs.filter((hz) => typeof audiogram.leftBCMasked[hz] === 'number').map((hz) => `
        <text x="${xF(hz) + 8}" y="${yD(audiogram.leftBCMasked[hz]) + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="hsl(214, 82%, 45%)">]</text>
      `).join('') : ''}
      ${audiogram.leftBC ? freqs.filter((hz) => typeof audiogram.leftBC[hz] === 'number').map((hz) => `
        <text x="${xF(hz) + 8}" y="${yD(audiogram.leftBC[hz]) + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="hsl(214, 82%, 45%)">&gt;</text>
      `).join('') : ''}
    </svg>
  `;
}

export function selectAcademyTab(tabId) {
  if (!moduleState) return;
  const valid = ['curriculum', 'masking', 'cases'];
  moduleState.activeTab = valid.includes(tabId) ? tabId : 'curriculum';
  moduleState.updateTabUI();
}

export function initAcademy(container) {
  if (!container) return;

  const state = {
    activeTab: 'curriculum',
    activeChapterId: CURRICULUM_MODULES[0].id,
    searchQuery: '',
    tympFilter: 'ALL',
    quizAnswers: {}, // { 'chapterId_qIdx': selectedIdx }
    // Canlı Maskeleme Hesaplayıcı durumu
    masking: {
      testEar: 'left',
      mode: 'ac', // 'ac' | 'bc'
      freq: 1000,
      transducer: 'tdh39', // 'tdh39' (IA=40) | 'er3a' (IA=60)
      rightAC: 10,
      rightBC: 10,
      leftAC: 60,
      leftBC: 55
    },
    // Vaka Konseyi durumu
    activeCaseId: CLINICAL_CASES[0].id,
    caseAnswers: {} // { 'caseId_stepIdx': selectedIdx }
  };

  container.innerHTML = `
    <div class="academy-root">
      <div class="section-header">
        <div>
          <span class="section-kicker">TÜRKİYE ODYOLOJİ AKADEMİK KÜTÜPHANE &amp; KLİNİK KONSEY</span>
          <h2 class="section-title">Odyoloji &amp; KBB Ansiklopedisi, Maskeleme ve Vakalar</h2>
          <p class="section-lead">
            Temel kulak fizyolojisinden elektrofizyoloji ve vestibüler manevralara kadar 8 kapsamlı ders modülü,
            canlı Hood plato maskeleme hesaplayıcısı ve 8 interaktif klinik vaka konseyi.
          </p>
        </div>
        <div class="academy-header-stats">
          <span class="academy-stat-pill">Ders Bölümü: <strong>8 Modül</strong></span>
          <span class="academy-stat-pill">Vaka Skoru: <strong id="acad-case-score-pill">0 / 16</strong></span>
        </div>
      </div>

      <!-- 3 Ana Akademi Sekmesi -->
      <div class="academy-subnav" role="tablist" aria-label="Akademi Alt Bölümleri">
        <button type="button" class="academy-subnav__btn is-active" id="acad-tab-curriculum" data-acad-tab="curriculum">
          <span class="academy-subnav__label-wrap">
            <span class="academy-subnav__kicker">ANSİKLOPEDİ &amp; DERSLER</span>
            <span class="academy-subnav__title">Odyoloji &amp; KBB Müfredatı</span>
          </span>
          <span class="academy-subnav__count">8 Bölüm</span>
        </button>

        <button type="button" class="academy-subnav__btn" id="acad-tab-masking" data-acad-tab="masking">
          <span class="academy-subnav__label-wrap">
            <span class="academy-subnav__kicker">KLİNİK HESAPLAYICI</span>
            <span class="academy-subnav__title">Hood Plato &amp; Maskeleme Aracı</span>
          </span>
          <span class="academy-subnav__count">HY / KY / OE</span>
        </button>

        <button type="button" class="academy-subnav__btn" id="acad-tab-cases" data-acad-tab="cases">
          <span class="academy-subnav__label-wrap">
            <span class="academy-subnav__kicker">AYIRICI TANI</span>
            <span class="academy-subnav__title">Klinik Vaka Konseyi</span>
          </span>
          <span class="academy-subnav__count">8 Vaka</span>
        </button>
      </div>

      <div class="academy-pane is-active" id="acad-pane-curriculum"></div>
      <div class="academy-pane" id="acad-pane-masking"></div>
      <div class="academy-pane" id="acad-pane-cases"></div>
    </div>
  `;

  const paneCurriculum = container.querySelector('#acad-pane-curriculum');
  const paneMasking = container.querySelector('#acad-pane-masking');
  const paneCases = container.querySelector('#acad-pane-cases');

  function updateTabUI() {
    container.querySelectorAll('[data-acad-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.acadTab === state.activeTab);
    });
    paneCurriculum.classList.toggle('is-active', state.activeTab === 'curriculum');
    paneMasking.classList.toggle('is-active', state.activeTab === 'masking');
    paneCases.classList.toggle('is-active', state.activeTab === 'cases');
  }

  container.querySelectorAll('[data-acad-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.acadTab;
      updateTabUI();
    });
  });

  // =========================================================================
  // 1. MÜFREDAT & ANSİKLOPEDİ RENDER
  // =========================================================================
  function isChapterCompleted(ch) {
    if (!ch.quiz || !ch.quiz.length) return false;
    return ch.quiz.every((q, idx) => state.quizAnswers[`${ch.id}_${idx}`] === q.correctIndex);
  }

  function renderCurriculum() {
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = CURRICULUM_MODULES.filter((ch) => {
      if (!q) return true;
      const hay = `${ch.title} ${ch.lead} ${ch.tags.join(' ')} ${ch.sections.map((s) => s.heading + ' ' + (s.paragraphs || []).join(' ')).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    const activeChapter =
      filtered.find((c) => c.id === state.activeChapterId) ||
      filtered[0] ||
      CURRICULUM_MODULES[0];

    const chapterIdx = CURRICULUM_MODULES.findIndex((c) => c.id === activeChapter.id);
    const prevChapter = chapterIdx > 0 ? CURRICULUM_MODULES[chapterIdx - 1] : null;
    const nextChapter = chapterIdx < CURRICULUM_MODULES.length - 1 ? CURRICULUM_MODULES[chapterIdx + 1] : null;

    paneCurriculum.innerHTML = `
      <div class="curriculum-layout">
        <aside class="curriculum-sidebar" aria-label="Ders İçindekiler">
          <div class="curriculum-search-wrap">
            <label class="form-label" for="acad-search-input">Konu veya KBB Patolojisi Ara</label>
            <input
              type="search"
              id="acad-search-input"
              class="form-input"
              placeholder="Ör: Carhart, ANSD, VEMP, BPPV..."
              value="${state.searchQuery.replace(/"/g, '&quot;')}"
            />
          </div>

          ${filtered.length === 0 ? `
            <div class="curriculum-empty-search">Aramanızla eşleşen bölüm bulunamadı.</div>
          ` : `
            <ul class="curriculum-toc">
              ${filtered.map((ch) => `
                <li>
                  <button
                    type="button"
                    class="curriculum-toc__btn ${ch.id === activeChapter.id ? 'is-active' : ''}"
                    data-chapter-id="${ch.id}"
                  >
                    <span class="curriculum-toc__num">${ch.num}</span>
                    <span class="curriculum-toc__text">${ch.title}</span>
                    ${isChapterCompleted(ch) ? '<span class="curriculum-toc__done">✓</span>' : ''}
                  </button>
                </li>
              `).join('')}
            </ul>
          `}
        </aside>

        <article class="curriculum-article">
          <header class="chapter-head">
            <div class="chapter-head__meta">
              <span class="chapter-head__code">${activeChapter.code}</span>
              <div class="chapter-head__tags">
                ${activeChapter.tags.map((t) => `<span class="spec-tag">${t}</span>`).join('')}
              </div>
            </div>
            <h3 class="chapter-head__title">${activeChapter.title}</h3>
            <p class="chapter-head__lead">${activeChapter.lead}</p>
          </header>

          ${activeChapter.diagramType === 'pathway' ? renderPathwaySVG() : ''}
          ${activeChapter.diagramType === 'tympanogram' ? renderTympanogramSVG(state.tympFilter) : ''}

          ${activeChapter.sections.map((sec, sIdx) => `
            <section class="chapter-section">
              <h4 class="chapter-section__heading">
                <span class="chapter-section__index">${activeChapter.num}.${sIdx + 1}</span>
                <span>${sec.heading}</span>
              </h4>
              <div class="chapter-prose">
                ${(sec.paragraphs || []).map((p) => `<p>${p}</p>`).join('')}
              </div>

              ${sec.bullets ? `
                <ul class="chapter-list">
                  ${sec.bullets.map((b) => `<li>${b}</li>`).join('')}
                </ul>
              ` : ''}

              ${sec.formula ? `
                <div class="formula-strip">
                  <span class="formula-strip__label">${sec.formula.label}</span>
                  <div class="formula-strip__eq">${sec.formula.eq}</div>
                  ${sec.formula.note ? `<p class="formula-strip__note">${sec.formula.note}</p>` : ''}
                </div>
              ` : ''}

              ${sec.table ? `
                <div class="clinical-table-wrap" style="margin:1.1rem 0;">
                  <table class="clinical-table">
                    <thead>
                      <tr>${sec.table.headers.map((h) => `<th>${h}</th>`).join('')}</tr>
                    </thead>
                    <tbody>
                      ${sec.table.rows.map((r) => `<tr>${r.map((cell, ci) => `<td>${ci === 0 ? `<strong>${cell}</strong>` : cell}</td>`).join('')}</tr>`).join('')}
                    </tbody>
                  </table>
                </div>
              ` : ''}

              ${sec.pearl ? `
                <div class="clinical-pearl ${sec.pearl.warn ? 'clinical-pearl--warn' : ''}">
                  <span class="clinical-pearl__title">${sec.pearl.title}</span>
                  <p class="clinical-pearl__body">${sec.pearl.body}</p>
                </div>
              ` : ''}
            </section>
          `).join('')}

          <!-- Bölüm Sonu Klinik Öz-Değerlendirme Soruları -->
          <section class="chapter-quiz">
            <div class="chapter-quiz__header">
              <h4 class="chapter-quiz__title">Bölüm ${activeChapter.num} — Klinik Öz-Değerlendirme Soruları</h4>
              <span class="status-badge ${isChapterCompleted(activeChapter) ? 'status-badge--ok' : 'status-badge--warn'}">
                ${isChapterCompleted(activeChapter) ? '✓ Tamamlandı' : `${activeChapter.quiz.length} Klinik Soru`}
              </span>
            </div>

            ${activeChapter.quiz.map((qz, qIdx) => {
              const key = `${activeChapter.id}_${qIdx}`;
              const chosen = state.quizAnswers[key];
              const answered = typeof chosen === 'number';
              const letters = ['A', 'B', 'C', 'D'];
              return `
                <div class="quiz-question-block">
                  <p class="quiz-question__stem">${qIdx + 1}. ${qz.stem}</p>
                  <div class="quiz-options">
                    ${qz.options.map((opt, oIdx) => {
                      let cls = '';
                      if (answered) {
                        if (oIdx === qz.correctIndex) cls = 'is-correct';
                        else if (oIdx === chosen) cls = 'is-wrong';
                      }
                      return `
                        <button
                          type="button"
                          class="quiz-option-btn ${cls}"
                          data-quiz-key="${key}"
                          data-opt-idx="${oIdx}"
                        >
                          <span class="quiz-option-btn__letter">${letters[oIdx]})</span>
                          <span>${opt}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                  ${answered ? `
                    <div class="quiz-rationale">
                      <strong>${chosen === qz.correctIndex ? 'Doğru Yanıt:' : 'Klinik Açıklama:'}</strong> ${qz.rationale}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </section>

          <footer class="chapter-nav-footer">
            ${prevChapter ? `
              <button type="button" class="btn btn-secondary btn-sm" data-chapter-id="${prevChapter.id}">
                ← Bölüm ${prevChapter.num}: ${prevChapter.title.slice(0, 34)}...
              </button>
            ` : '<span></span>'}
            ${nextChapter ? `
              <button type="button" class="btn btn-primary btn-sm" data-chapter-id="${nextChapter.id}">
                Sonraki: Bölüm ${nextChapter.num} →
              </button>
            ` : ''}
          </footer>
        </article>
      </div>
    `;

    const searchInput = paneCurriculum.querySelector('#acad-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        state.searchQuery = e.target.value;
        renderCurriculum();
        const nextInput = paneCurriculum.querySelector('#acad-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    paneCurriculum.querySelectorAll('[data-chapter-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeChapterId = btn.dataset.chapterId;
        renderCurriculum();
        paneCurriculum.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    paneCurriculum.querySelectorAll('[data-tymp-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tympFilter = btn.dataset.tympFilter;
        renderCurriculum();
      });
    });

    paneCurriculum.querySelectorAll('[data-quiz-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quizAnswers[btn.dataset.quizKey] = Number(btn.dataset.optIdx);
        renderCurriculum();
      });
    });
  }

  // =========================================================================
  // 2. CANLI KLİNİK MASKELEME & HOOD PLATO HESAPLAYICI RENDER
  // =========================================================================
  function computeMaskingModel() {
    const m = state.masking;
    const ia = m.transducer === 'er3a' ? 60 : 40;
    const isTestRight = m.testEar === 'right';
    const testAC = isTestRight ? m.rightAC : m.leftAC;
    const testBC = isTestRight ? m.rightBC : m.leftBC;
    const nonTestAC = isTestRight ? m.leftAC : m.rightAC;
    const nonTestBC = isTestRight ? m.leftBC : m.rightBC;

    const testABG = testAC - testBC;
    const nonTestABG = nonTestAC - nonTestBC;

    const acDiffVsBC = testAC - nonTestBC;
    const acMaskNeeded = acDiffVsBC >= ia;
    const bcMaskNeeded = testABG >= 15;

    // Oklüzyon etkisi: Yalnızca Kemik Yolu testinde VE karşı kulakta iletim tipi kayıp YOKSA (ABG < 15) eklenir!
    const rawOE = OCCLUSION_EFFECT_DB[m.freq] || 0;
    const nonTestConductive = nonTestABG >= 15;
    const appliedOE = m.mode === 'bc' && !nonTestConductive ? rawOE : 0;

    const safetyPad = 15; // 10 dB etkin maske + 5 dB santral/güvenlik payı
    const minMask = nonTestAC + safetyPad + appliedOE;
    const overmaskThreshold = testBC + ia;
    const maxSafeMask = overmaskThreshold - 5;
    const plateauWidth = maxSafeMask - minMask;
    const hasDilemma = minMask >= overmaskThreshold || plateauWidth < 10;

    const plateauSteps = [];
    for (let step = 0; step < 5; step++) {
      const level = minMask + step * 5;
      plateauSteps.push({
        level,
        isOver: level >= overmaskThreshold
      });
    }

    return {
      ia,
      isTestRight,
      testEarLabel: isTestRight ? 'Sağ Kulak' : 'Sol Kulak',
      nonTestEarLabel: isTestRight ? 'Sol Kulak' : 'Sağ Kulak',
      testAC,
      testBC,
      nonTestAC,
      nonTestBC,
      testABG,
      nonTestABG,
      acDiffVsBC,
      acMaskNeeded,
      bcMaskNeeded,
      rawOE,
      nonTestConductive,
      appliedOE,
      minMask,
      overmaskThreshold,
      maxSafeMask,
      plateauWidth,
      hasDilemma,
      plateauSteps
    };
  }

  function renderMaskingCalculator() {
    const m = state.masking;
    const calc = computeMaskingModel();

    // Görsel dB Ölçeği SVG (0 - 120 dB EM)
    const xDb = (val) => 40 + (Math.max(0, Math.min(120, val)) / 120) * 560;
    const safeStart = Math.min(120, Math.max(0, calc.minMask));
    const safeEnd = Math.min(120, Math.max(safeStart, calc.overmaskThreshold));

    paneMasking.innerHTML = `
      <div class="masking-presets-bar">
        <span class="masking-presets-bar__label">Hazır Klinik Senaryolar:</span>
        <div class="masking-presets-list">
          ${MASKING_PRESETS.map((pr) => `
            <button type="button" class="btn btn-subtle btn-sm" data-mask-preset="${pr.id}">
              ${pr.label}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="masking-workstation">
        <!-- Sol Panel: Parametre Girişleri -->
        <div class="clinical-panel">
          <div class="clinical-panel__title">
            <span>Test &amp; Eşik Parametreleri</span>
            <span class="mono-readout" style="font-size:0.76rem; color:var(--accent-primary);">IA = ${calc.ia} dB</span>
          </div>

          <div class="masking-control-group">
            <span class="form-label">Test Edilen Kulak</span>
            <div class="masking-segmented">
              <button type="button" class="masking-seg-btn is-ear-right ${m.testEar === 'right' ? 'is-active' : ''}" id="mask-ear-right-btn">
                ◯ Sağ Kulak
              </button>
              <button type="button" class="masking-seg-btn is-ear-left ${m.testEar === 'left' ? 'is-active' : ''}" id="mask-ear-left-btn">
                ✕ Sol Kulak
              </button>
            </div>
          </div>

          <div class="masking-control-group">
            <span class="form-label">Maskelenecek Ölçüm Yolu</span>
            <div class="masking-segmented">
              <button type="button" class="masking-seg-btn ${m.mode === 'ac' ? 'is-active' : ''}" id="mask-mode-ac-btn">
                Hava Yolu (HY)
              </button>
              <button type="button" class="masking-seg-btn ${m.mode === 'bc' ? 'is-active' : ''}" id="mask-mode-bc-btn">
                Kemik Yolu (KY)
              </button>
            </div>
          </div>

          <div class="masking-control-group">
            <span class="form-label">Maske Kulaklığı (İnteraural Atenüasyon)</span>
            <div class="masking-segmented">
              <button type="button" class="masking-seg-btn ${m.transducer === 'tdh39' ? 'is-active' : ''}" id="mask-tr-tdh-btn">
                TDH-39 (IA = 40 dB)
              </button>
              <button type="button" class="masking-seg-btn ${m.transducer === 'er3a' ? 'is-active' : ''}" id="mask-tr-insert-btn">
                ER-3A Insert (IA = 60 dB)
              </button>
            </div>
          </div>

          <div class="masking-control-group">
            <span class="form-label">Test Frekansı (Oklüzyon Etkisi İçin)</span>
            <div class="freq-pill-row">
              ${[250, 500, 1000, 2000, 4000].map((hz) => `
                <button type="button" class="freq-pill-btn ${m.freq === hz ? 'is-active' : ''}" data-mask-freq="${hz}">
                  ${hz}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Sağ Kulak Eşikleri -->
          <div class="ear-threshold-section">
            <div class="ear-threshold-header">
              <span class="ear-tag ear-tag--right">◯ Sağ Kulak (${m.testEar === 'right' ? 'TEST KULAĞI' : 'KARŞI KULAK'})</span>
              <span class="mono-readout" style="font-size:0.74rem; color:var(--text-muted);">ABG: ${m.rightAC - m.rightBC} dB</span>
            </div>

            <div class="threshold-slider-row">
              <div class="threshold-slider-top">
                <label class="form-label" for="mask-r-ac" style="margin:0;">Sağ Maskesiz HY (dB HL)</label>
              </div>
              <div class="threshold-slider-controls">
                <input type="range" class="threshold-range" id="mask-r-ac" min="0" max="110" step="5" value="${m.rightAC}" data-mask-field="rightAC" />
                <input type="number" class="threshold-num-input" min="0" max="110" step="5" value="${m.rightAC}" data-mask-field="rightAC" aria-label="Sağ HY dB" />
              </div>
            </div>

            <div class="threshold-slider-row">
              <div class="threshold-slider-top">
                <label class="form-label" for="mask-r-bc" style="margin:0;">Sağ KY Eşiği (dB HL)</label>
              </div>
              <div class="threshold-slider-controls">
                <input type="range" class="threshold-range" id="mask-r-bc" min="0" max="75" step="5" value="${m.rightBC}" data-mask-field="rightBC" />
                <input type="number" class="threshold-num-input" min="0" max="75" step="5" value="${m.rightBC}" data-mask-field="rightBC" aria-label="Sağ KY dB" />
              </div>
            </div>
          </div>

          <!-- Sol Kulak Eşikleri -->
          <div class="ear-threshold-section">
            <div class="ear-threshold-header">
              <span class="ear-tag ear-tag--left">✕ Sol Kulak (${m.testEar === 'left' ? 'TEST KULAĞI' : 'KARŞI KULAK'})</span>
              <span class="mono-readout" style="font-size:0.74rem; color:var(--text-muted);">ABG: ${m.leftAC - m.leftBC} dB</span>
            </div>

            <div class="threshold-slider-row">
              <div class="threshold-slider-top">
                <label class="form-label" for="mask-l-ac" style="margin:0;">Sol Maskesiz HY (dB HL)</label>
              </div>
              <div class="threshold-slider-controls">
                <input type="range" class="threshold-range" id="mask-l-ac" min="0" max="110" step="5" value="${m.leftAC}" data-mask-field="leftAC" />
                <input type="number" class="threshold-num-input" min="0" max="110" step="5" value="${m.leftAC}" data-mask-field="leftAC" aria-label="Sol HY dB" />
              </div>
            </div>

            <div class="threshold-slider-row">
              <div class="threshold-slider-top">
                <label class="form-label" for="mask-l-bc" style="margin:0;">Sol KY Eşiği (dB HL)</label>
              </div>
              <div class="threshold-slider-controls">
                <input type="range" class="threshold-range" id="mask-l-bc" min="0" max="75" step="5" value="${m.leftBC}" data-mask-field="leftBC" />
                <input type="number" class="threshold-num-input" min="0" max="75" step="5" value="${m.leftBC}" data-mask-field="leftBC" aria-label="Sol KY dB" />
              </div>
            </div>
          </div>
        </div>

        <!-- Sağ Panel: Adım Adım Klinik Formül ve Hood Plato Grafiği -->
        <div class="masking-results-stack">
          ${calc.hasDilemma ? `
            <div class="dilemma-banner">
              <div>
                <h4 class="dilemma-banner__title">⚠ MASKELEME İKİLEMİ (MASKING DILEMMA) SAPTANDI!</h4>
                <p class="dilemma-banner__desc">
                  Başlangıç maske düzeyi (<strong>${calc.minMask} dB EM</strong>), aşırı maskeleme sınırına
                  (<strong>${calc.overmaskThreshold} dB EM</strong>) çok yakın veya üzerinde! Mevcut kulaklıkla karşı kulağı maskelerken
                  aynı anda test kulağı kokleası da aşırı maskelenir (Overmasking).
                  ${m.transducer === 'tdh39' ? '<strong>Çözüm:</strong> İnteraural atenüasyonu 60 dB’ye çıkarmak için ER-3A Insert kulaklığa geçin!' : 'Bilateral çok geniş ABG nedeniyle dar plato penceresine dikkat edin.'}
                </p>
              </div>
              ${m.transducer === 'tdh39' ? `
                <button type="button" class="btn btn-primary btn-sm" id="mask-fix-insert-btn">
                  ER-3A Insert Kulaklığa Geç →
                </button>
              ` : ''}
            </div>
          ` : ''}

          <div class="masking-steps-grid">
            <div class="masking-step-box">
              <div class="masking-step-box__top">
                <div>
                  <span class="masking-step-box__num">ADIM 01 · HAVA YOLU KRİTERİ</span>
                  <h4 class="masking-step-box__title">HY Maskeleme Gerekli mi?</h4>
                </div>
                <span class="status-badge ${calc.acMaskNeeded ? 'status-badge--danger' : 'status-badge--ok'}">
                  ${calc.acMaskNeeded ? 'GEREKLİ' : 'GEREKMEZ'}
                </span>
              </div>
              <div class="masking-step-box__formula">
                HY(test ${calc.testAC}) − KY(karşı ${calc.nonTestBC}) = ${calc.acDiffVsBC} dB ${calc.acMaskNeeded ? '≥' : '<'} IA (${calc.ia} dB)
              </div>
              <p class="masking-step-box__explain">
                ${calc.acMaskNeeded
                  ? `${calc.testEarLabel} uyaranı kafatasını aşarak ${calc.nonTestEarLabel} kokleasını uyarabilir (çapraz işitme riski aktif).`
                  : `Fark interaural atenüasyon (${calc.ia} dB) altında olduğu için HY testinde çapraz işitme beklenmez.`}
              </p>
            </div>

            <div class="masking-step-box">
              <div class="masking-step-box__top">
                <div>
                  <span class="masking-step-box__num">ADIM 02 · KEMİK YOLU KRİTERİ</span>
                  <h4 class="masking-step-box__title">KY Maskeleme Gerekli mi?</h4>
                </div>
                <span class="status-badge ${calc.bcMaskNeeded ? 'status-badge--danger' : 'status-badge--ok'}">
                  ${calc.bcMaskNeeded ? 'GEREKLİ (ABG ≥ 15)' : 'GEREKMEZ'}
                </span>
              </div>
              <div class="masking-step-box__formula">
                ABG(test) = HY(${calc.testAC}) − KY(${calc.testBC}) = ${calc.testABG} dB (KY IA = 0 dB)
              </div>
              <p class="masking-step-box__explain">
                ${calc.bcMaskNeeded
                  ? `Test kulağında ${calc.testABG} dB hava-kemik aralığı mevcut; gerçek koklear rezervi kanıtlamak için ${calc.nonTestEarLabel} maskelenmelidir.`
                  : 'Anlamlı hava-kemik aralığı (<15 dB) bulunmadığından rutin KY maskelemesi gerekmez.'}
              </p>
            </div>

            <div class="masking-step-box">
              <div class="masking-step-box__top">
                <div>
                  <span class="masking-step-box__num">ADIM 03 · MİNİMUM ETKİN MASKE</span>
                  <h4 class="masking-step-box__title">${calc.nonTestEarLabel} Başlangıç Maskesi</h4>
                </div>
                <span class="status-badge status-badge--ok">${calc.minMask} dB EM</span>
              </div>
              <div class="masking-step-box__formula">
                HY(karşı ${calc.nonTestAC}) + 15 dB${m.mode === 'bc' ? ` + OE(${calc.appliedOE} dB)` : ''} = ${calc.minMask} dB EM
              </div>
              <p class="masking-step-box__explain">
                ${m.mode === 'bc'
                  ? (calc.nonTestConductive
                    ? `Karşı kulakta iletim tipi bileşen (ABG = ${calc.nonTestABG} dB ≥ 15) bulunduğu için ${m.freq} Hz Oklüzyon Etkisi (${calc.rawOE} dB) EKLENMEDİ!`
                    : `${m.freq} Hz Kemik Yolu testinde karşı kulakta iletim kaybı olmadığı için +${calc.appliedOE} dB Oklüzyon Etkisi eklendi.`)
                  : 'Hava yolu maskelemesinde karşı kulak hava yolu eşiğinin 15 dB üzeri başlangıç düzeyi olarak seçildi.'}
              </p>
            </div>

            <div class="masking-step-box">
              <div class="masking-step-box__top">
                <div>
                  <span class="masking-step-box__num">ADIM 04 · AŞIRI MASKELEME SINIRI</span>
                  <h4 class="masking-step-box__title">Maksimum Güvenli Maske</h4>
                </div>
                <span class="status-badge ${calc.hasDilemma ? 'status-badge--danger' : 'status-badge--warn'}">
                  Max: ${calc.maxSafeMask} dB EM
                </span>
              </div>
              <div class="masking-step-box__formula">
                Overmasking ≥ KY(test ${calc.testBC}) + IA(${calc.ia}) = ${calc.overmaskThreshold} dB EM
              </div>
              <p class="masking-step-box__explain">
                Maske ${calc.overmaskThreshold} dB EM ve üzerine çıkarsa gürültü ${calc.testEarLabel} kokleasına geçerek gerçek eşiği yapay olarak yükseltir.
              </p>
            </div>
          </div>

          <!-- Görsel Hood Plato Penceresi Grafiği -->
          <div class="clinical-panel">
            <div class="plateau-visual-header">
              <strong style="font-size:0.95rem;">Hood Plato Güvenli Maskeleme Koridoru (${m.freq} Hz · ${m.mode === 'bc' ? 'Kemik Yolu' : 'Hava Yolu'})</strong>
              <span class="mono-readout" style="font-size:0.8rem; color:${calc.plateauWidth >= 15 ? 'var(--status-ok)' : 'var(--status-danger)'};">
                Plato Genişliği: ${Math.max(0, calc.plateauWidth)} dB
              </span>
            </div>

            <div class="plateau-svg-wrap">
              <svg viewBox="0 0 640 112" role="img" aria-label="Hood Plato Güvenli Maskeleme Aralığı">
                <!-- Yetersiz Maskeleme Bölgesi -->
                <rect x="40" y="28" width="${Math.max(0, xDb(safeStart) - 40)}" height="32" fill="rgba(218, 150, 42, 0.22)" />
                <!-- Geçerli Güvenli Plato Bölgesi -->
                <rect x="${xDb(safeStart)}" y="28" width="${Math.max(2, xDb(safeEnd) - xDb(safeStart))}" height="32" fill="rgba(24, 148, 98, 0.28)" stroke="hsl(156, 70%, 32%)" stroke-width="1.5" />
                <!-- Aşırı Maskeleme (Overmasking) Bölgesi -->
                <rect x="${xDb(safeEnd)}" y="28" width="${Math.max(0, 600 - xDb(safeEnd))}" height="32" fill="rgba(214, 45, 62, 0.22)" />

                <rect x="40" y="28" width="560" height="32" fill="none" stroke="hsl(210, 20%, 42%)" stroke-width="1.2" />

                ${[0, 20, 40, 60, 80, 100, 120].map((d) => `
                  <line x1="${xDb(d)}" y1="60" x2="${xDb(d)}" y2="67" stroke="hsl(210, 22%, 35%)" stroke-width="1.2" />
                  <text x="${xDb(d)}" y="81" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="hsl(210, 20%, 32%)">${d} dB</text>
                `).join('')}

                <text x="${xDb(safeStart)}" y="19" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="hsl(156, 72%, 26%)">Min: ${calc.minMask}</text>
                <text x="${xDb(safeEnd)}" y="19" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="hsl(354, 75%, 42%)">Over: ${calc.overmaskThreshold}</text>

                <text x="115" y="102" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="hsl(36, 85%, 34%)">■ Yetersiz Maske (Undermasking)</text>
                <text x="295" y="102" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="700" fill="hsl(156, 72%, 28%)">■ Geçerli Hood Platosu (≥15 dB)</text>
                <text x="485" y="102" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="hsl(354, 75%, 44%)">■ Aşırı Maske (Overmasking)</text>
              </svg>
            </div>

            <div class="plateau-steps-strip">
              <span style="font-size:0.8rem; font-weight:600; color:var(--text-secondary);">5 dB Plato Basamakları (${calc.nonTestEarLabel} NBN):</span>
              ${calc.plateauSteps.map((st, idx) => `
                <span class="plateau-step-chip ${st.isOver ? 'plateau-step-chip--over' : 'plateau-step-chip--valid'}">
                  ${idx + 1}. Adım: ${st.level} dB EM ${st.isOver ? '(Aşırı!)' : '✓'}
                </span>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    paneMasking.querySelectorAll('[data-mask-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = MASKING_PRESETS.find((p) => p.id === btn.dataset.maskPreset);
        if (found) {
          Object.assign(state.masking, {
            testEar: found.testEar,
            mode: found.mode,
            freq: found.freq,
            transducer: found.transducer,
            rightAC: found.rightAC,
            rightBC: found.rightBC,
            leftAC: found.leftAC,
            leftBC: found.leftBC
          });
          renderMaskingCalculator();
        }
      });
    });

    paneMasking.querySelector('#mask-ear-right-btn').addEventListener('click', () => {
      state.masking.testEar = 'right';
      renderMaskingCalculator();
    });
    paneMasking.querySelector('#mask-ear-left-btn').addEventListener('click', () => {
      state.masking.testEar = 'left';
      renderMaskingCalculator();
    });
    paneMasking.querySelector('#mask-mode-ac-btn').addEventListener('click', () => {
      state.masking.mode = 'ac';
      renderMaskingCalculator();
    });
    paneMasking.querySelector('#mask-mode-bc-btn').addEventListener('click', () => {
      state.masking.mode = 'bc';
      renderMaskingCalculator();
    });
    paneMasking.querySelector('#mask-tr-tdh-btn').addEventListener('click', () => {
      state.masking.transducer = 'tdh39';
      renderMaskingCalculator();
    });
    paneMasking.querySelector('#mask-tr-insert-btn').addEventListener('click', () => {
      state.masking.transducer = 'er3a';
      renderMaskingCalculator();
    });

    const fixInsertBtn = paneMasking.querySelector('#mask-fix-insert-btn');
    if (fixInsertBtn) {
      fixInsertBtn.addEventListener('click', () => {
        state.masking.transducer = 'er3a';
        renderMaskingCalculator();
      });
    }

    paneMasking.querySelectorAll('[data-mask-freq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.masking.freq = Number(btn.dataset.maskFreq);
        renderMaskingCalculator();
      });
    });

    paneMasking.querySelectorAll('[data-mask-field]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const field = inp.dataset.maskField;
        const val = Math.max(0, Math.min(110, Math.round(Number(inp.value) / 5) * 5));
        state.masking[field] = val;
        // Fizyolojik tutarlılık: KY eşiği HY eşiğinden yüksek olamaz
        if (state.masking.rightBC > state.masking.rightAC) state.masking.rightBC = state.masking.rightAC;
        if (state.masking.leftBC > state.masking.leftAC) state.masking.leftBC = state.masking.leftAC;
        renderMaskingCalculator();
      });
      if (inp.type === 'range') {
        inp.addEventListener('input', () => {
          const field = inp.dataset.maskField;
          state.masking[field] = Number(inp.value);
          if (state.masking.rightBC > state.masking.rightAC) state.masking.rightBC = state.masking.rightAC;
          if (state.masking.leftBC > state.masking.leftAC) state.masking.leftBC = state.masking.leftAC;
          renderMaskingCalculator();
        });
      }
    });
  }

  // =========================================================================
  // 3. KLİNİK VAKA KONSEYİ RENDER
  // =========================================================================
  function updateCaseScoreBadge() {
    let correct = 0;
    const total = CLINICAL_CASES.length * 2;
    CLINICAL_CASES.forEach((c) => {
      c.decisions.forEach((d, idx) => {
        if (state.caseAnswers[`${c.id}_${idx}`] === d.correctIndex) correct += 1;
      });
    });
    const el = container.querySelector('#acad-case-score-pill');
    if (el) el.textContent = `${correct} / ${total}`;
  }

  function renderCases() {
    const activeCase = CLINICAL_CASES.find((c) => c.id === state.activeCaseId) || CLINICAL_CASES[0];
    const bothAnswered =
      typeof state.caseAnswers[`${activeCase.id}_0`] === 'number' &&
      typeof state.caseAnswers[`${activeCase.id}_1`] === 'number';

    paneCases.innerHTML = `
      <div class="cases-topbar">
        <div>
          <strong style="font-size:1rem;">KBB – Odyoloji Multidisipliner Vaka Konseyi</strong>
          <span style="font-size:0.84rem; color:var(--text-secondary); margin-left:0.5rem;">
            Anamnez, otoskopi ve odyolojik bataryayı birlikte değerlendirerek 2 aşamalı klinik kararları yanıtlayın.
          </span>
        </div>
      </div>

      <div class="cases-selector-strip">
        ${CLINICAL_CASES.map((c) => {
          const s0 = state.caseAnswers[`${c.id}_0`] === c.decisions[0].correctIndex;
          const s1 = state.caseAnswers[`${c.id}_1`] === c.decisions[1].correctIndex;
          return `
            <button type="button" class="case-tab-btn ${c.id === activeCase.id ? 'is-active' : ''}" data-case-id="${c.id}">
              <span class="case-tab-btn__top">
                <span class="case-tab-btn__code">${c.code}</span>
                ${s0 && s1 ? '<span class="case-tab-btn__status">2/2 ✓</span>' : ''}
              </span>
              <span class="case-tab-btn__title">${c.title}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="case-workspace">
        <!-- Sol Sütun: Hasta Dosyası, Odyogram ve Test Bataryası -->
        <div class="clinical-panel">
          <header class="case-dossier-header">
            <div class="case-patient-meta">
              <span class="status-badge status-badge--ok">${activeCase.patient}</span>
              ${activeCase.tags.map((t) => `<span class="spec-tag">${t}</span>`).join('')}
            </div>
            <h3 class="case-dossier-title">${activeCase.title}</h3>
          </header>

          <div class="case-narrative-list">
            ${activeCase.narrative.map((n) => `
              <div class="case-narrative-item">
                <span class="case-narrative-item__lbl">${n.label}:</span>
                <div>${n.text}</div>
              </div>
            `).join('')}
          </div>

          <div class="case-audiogram-box" style="border:1px solid var(--border-subtle); border-radius:var(--radius-sm); padding:0.75rem; background:#fff; margin-bottom:1rem;">
            ${renderCaseAudiogramSVG(activeCase.audiogram)}
            <div class="case-audiogram-legend" style="display:flex; justify-content:center; gap:1.1rem; flex-wrap:wrap; font-size:0.76rem; color:var(--text-secondary); margin-top:0.35rem;">
              <span class="legend-right" style="color:var(--ear-right); font-weight:600;">◯ Sağ HY · [ Sağ Maskeli KY</span>
              <span class="legend-left" style="color:var(--ear-left); font-weight:600;">✕ Sol HY · ] Sol Maskeli KY</span>
            </div>
          </div>

          <div class="clinical-table-wrap">
            <table class="clinical-table">
              <thead>
                <tr>
                  <th>Klinik Test</th>
                  <th>Elde Edilen Bulgu</th>
                </tr>
              </thead>
              <tbody>
                ${activeCase.testsSummary.map((row) => `
                  <tr>
                    <td><strong>${row[0]}</strong></td>
                    <td>${row[1]}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Sağ Sütun: 2 Adımlı Klinik Karar Konseyi -->
        <div class="case-decision-stack" style="display:flex; flex-direction:column; gap:1.15rem;">
          ${activeCase.decisions.map((dec, dIdx) => {
            const key = `${activeCase.id}_${dIdx}`;
            const chosen = state.caseAnswers[key];
            const answered = typeof chosen === 'number';
            const letters = ['A', 'B', 'C', 'D'];
            return `
              <div class="clinical-panel decision-step-panel">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.55rem;">
                  <span class="section-kicker" style="margin:0;">${dec.stepLabel}</span>
                  ${answered ? `
                    <span class="status-badge ${chosen === dec.correctIndex ? 'status-badge--ok' : 'status-badge--danger'}">
                      ${chosen === dec.correctIndex ? '✓ Doğru Karar' : '✕ Tekrar İnceleyin'}
                    </span>
                  ` : ''}
                </div>

                <p class="quiz-question__stem">${dec.question}</p>
                <div class="quiz-options">
                  ${dec.options.map((opt, oIdx) => {
                    let cls = '';
                    if (answered) {
                      if (oIdx === dec.correctIndex) cls = 'is-correct';
                      else if (oIdx === chosen) cls = 'is-wrong';
                    }
                    return `
                      <button type="button" class="quiz-option-btn ${cls}" data-case-key="${key}" data-opt-idx="${oIdx}">
                        <span class="quiz-option-btn__letter">${letters[oIdx]})</span>
                        <span>${opt}</span>
                      </button>
                    `;
                  }).join('')}
                </div>

                ${answered ? `
                  <div class="quiz-rationale">
                    <strong>Konsey Yorumu:</strong> ${dec.explanation}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}

          ${bothAnswered ? `
            <div class="clinical-pearl">
              <span class="clinical-pearl__title">KONSEY KESİN KARARI &amp; EPİKRİZ ÖZETİ</span>
              <p class="clinical-pearl__body">${activeCase.finalSummary}</p>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    paneCases.querySelectorAll('[data-case-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeCaseId = btn.dataset.caseId;
        renderCases();
      });
    });

    paneCases.querySelectorAll('[data-case-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.caseAnswers[btn.dataset.caseKey] = Number(btn.dataset.optIdx);
        updateCaseScoreBadge();
        renderCases();
      });
    });
  }

  moduleState = {
    get activeTab() {
      return state.activeTab;
    },
    set activeTab(val) {
      state.activeTab = val;
    },
    updateTabUI
  };

  renderCurriculum();
  renderMaskingCalculator();
  renderCases();
  updateCaseScoreBadge();
  updateTabUI();
}
