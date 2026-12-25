/**
 * Türkiye Odyoloji — Online Saf Ses İşitme Tarama Testi Modülü
 * Modifiye Hughson-Westlake (-10 dB azalt / +5 dB artır) klinik tarama algoritması,
 * Stereo Kulaklık Doğrulaması, Canlı ANSI/ISO Odyogram Çizimi, SSO (PTA) Hesabı ve Raporlama.
 */

import { audioEngine } from '../audio-engine.js';

const FREQUENCIES = [1000, 2000, 4000, 8000, 500, 250]; // Klinik test sırası (önce 1000 Hz!)
const DISPLAY_FREQS = [250, 500, 1000, 2000, 4000, 8000];

const DEGREE_BANDS = [
  { min: -10, max: 15, label: 'Normal İşitme', color: 'rgba(46, 160, 115, 0.07)' },
  { min: 16, max: 25, label: 'Çok Hafif Kayıp', color: 'rgba(130, 190, 90, 0.08)' },
  { min: 26, max: 40, label: 'Hafif Derece', color: 'rgba(235, 195, 65, 0.09)' },
  { min: 41, max: 55, label: 'Orta Derece', color: 'rgba(235, 145, 55, 0.09)' },
  { min: 56, max: 70, label: 'Orta-İleri', color: 'rgba(225, 95, 65, 0.09)' },
  { min: 71, max: 90, label: 'İleri Derece', color: 'rgba(205, 55, 65, 0.09)' },
  { min: 91, max: 120, label: 'Çok İleri', color: 'rgba(155, 35, 50, 0.11)' }
];

function classifyPTA(pta) {
  if (pta === null || Number.isNaN(pta)) {
    return { label: 'Henüz Hesaplanmadı', badge: 'status-badge--warn', advice: '4 ana konuşma frekansı (500–4000 Hz) tamamlandığında otomatik hesaplanır.' };
  }
  if (pta <= 15) {
    return {
      label: 'Normal İşitme Sınırları (≤ 15 dB HL)',
      badge: 'status-badge--ok',
      advice: 'Saf ses ortalamanız normal sınırlar içindedir. Tinnitus, kulakta dolgunluk veya gürültüde konuşmayı ayırt etme güçlüğü varsa klinik odyolojik değerlendirme önerilir.'
    };
  }
  if (pta <= 25) {
    return {
      label: 'Çok Hafif İşitme Kaybı (16–25 dB HL)',
      badge: 'status-badge--ok',
      advice: 'Fısıltılı konuşmalarda veya uzak mesafede hafif zorlanma görülebilir. Pediatrik grupta dil ve akademik gelişim açısından klinik önem taşır.'
    };
  }
  if (pta <= 40) {
    return {
      label: 'Hafif Derece İşitme Kaybı (26–40 dB HL)',
      badge: 'status-badge--warn',
      advice: 'Özellikle gürültülü ortamlarda sessiz ünsüzlerin (/s/, /ş/, /f/, /k/) ayırt edilmesi güçleşebilir. KBB hekimi ve odyolog muayenesi önerilir.'
    };
  }
  if (pta <= 55) {
    return {
      label: 'Orta Derece İşitme Kaybı (41–55 dB HL)',
      badge: 'status-badge--warn',
      advice: 'Günlük karşılıklı konuşmaları takip etmekte belirgin zorluk yaşanabilir. Sessiz kabinde tam odyolojik tetkik ve işitme cihazı değerlendirmesi önerilir.'
    };
  }
  if (pta <= 70) {
    return {
      label: 'Orta-İleri Derece İşitme Kaybı (56–70 dB HL)',
      badge: 'status-badge--danger',
      advice: 'Yüksek sesli olmayan konuşmalar işitilemeyebilir. En kısa sürede KBB ve Klinik Odyoloji birimine başvurulması önerilir.'
    };
  }
  return {
    label: 'İleri / Çok İleri Derece Bulgusu (≥ 71 dB HL)',
    badge: 'status-badge--danger',
    advice: 'Belirgin eşik yüksekliği saptandı (kulaklık ses seviyesi kısık kalmış da olabilir). Kalibreli sessiz kabinde kapsamlı odyolojik ve KBB değerlendirmesi gereklidir.'
  };
}

export function initHearingTest(container) {
  if (!container) return;

  const state = {
    phase: 'calibration', // 'calibration' | 'testing' | 'results'
    rightChecked: false,
    leftChecked: false,
    calibrationOffset: 0,
    showSpeechBanana: true,
    currentEar: 'right', // 'right' -> 'left'
    freqOrderIdx: 0,
    currentDb: 40,
    isPlaying: false,
    tonePlayedAtCurrentStep: false,
    // Hughson-Westlake durum takibi
    ascendingPhase: false,
    ascendHits: {}, // { db: hitCount }
    stepCountAtFreq: 0,
    results: {
      right: {}, // { 250: 15, 500: 15, ... }
      left: {}
    }
  };

  container.innerHTML = `
    <div class="section-header">
      <div>
        <span class="section-kicker">WEB AUDIO SAF SES TARAMA MODÜLÜ</span>
        <h2 class="section-title">Online İşitme Tarama Testi &amp; Canlı Odyogram</h2>
        <p class="section-lead">
          Modifiye Hughson-Westlake (10 dB azalt / 5 dB artır) eşik tarama protokolü ile sağ ve sol kulağınızı
          250–8000 Hz konuşma ve tiz frekanslarda test edin, ANSI standartlarında odyogram çıktınızı alın.
        </p>
      </div>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-subtle btn-sm" id="ht-demo-fill-btn">
          Örnek Tarama Sonucu Yükle
        </button>
        <button type="button" class="btn btn-secondary btn-sm" id="ht-reset-all-btn">
          Testi Sıfırla
        </button>
      </div>
    </div>

    <div class="ht-stepper" aria-label="İşitme testi aşamaları">
      <div class="ht-step-pill is-active" id="ht-step-pill-1">
        <span class="ht-step-pill__num">1</span>
        <span>Kulaklık &amp; Kalibrasyon</span>
      </div>
      <div class="ht-step-pill" id="ht-step-pill-2">
        <span class="ht-step-pill__num">2</span>
        <span>Saf Ses Eşik Taraması</span>
      </div>
      <div class="ht-step-pill" id="ht-step-pill-3">
        <span class="ht-step-pill__num">3</span>
        <span>Klinik Odyogram &amp; Rapor</span>
      </div>
    </div>

    <div class="ht-layout">
      <!-- Sol Sütun: Aktif Adım Konsolu -->
      <div id="ht-stage-panel"></div>

      <!-- Sağ Sütun: Canlı ANSI/ISO Odyogram Kartı -->
      <div class="clinical-panel">
        <div class="clinical-panel__title">
          <span>Canlı Saf Ses Odyogramı (dB HL / Hz)</span>
          <label style="font-size:0.78rem; font-weight:600; color:var(--text-secondary); display:inline-flex; align-items:center; gap:0.35rem; cursor:pointer;">
            <input type="checkbox" id="ht-banana-toggle" checked />
            Konuşma Muzu (Speech Banana)
          </label>
        </div>

        <div class="ht-audiogram-canvas-wrap">
          <canvas id="ht-audiogram-canvas" width="560" height="440" aria-label="Saf Ses Odyogram Grafiği"></canvas>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin-top:0.75rem; font-size:0.79rem; color:var(--text-secondary);">
          <div style="display:flex; gap:1rem; align-items:center;">
            <span><strong style="color:var(--ear-right);">◯ Sağ Kulak</strong> (Hava Yolu)</span>
            <span><strong style="color:var(--ear-left);">✕ Sol Kulak</strong> (Hava Yolu)</span>
          </div>
          <button type="button" class="btn btn-subtle btn-sm" id="ht-download-png-btn">
            Odyogramı İndir (PNG)
          </button>
        </div>

        <div class="ht-pta-grid">
          <div class="ht-pta-box ht-pta-box--right">
            <span style="font-size:0.76rem; font-weight:700; color:var(--ear-right); text-transform:uppercase;">Sağ Kulak SSO (PTA)</span>
            <span class="ht-pta-val" id="ht-pta-right">— dB HL</span>
            <span style="font-size:0.78rem; color:var(--text-secondary);" id="ht-deg-right">500–4000 Hz ortalaması</span>
          </div>
          <div class="ht-pta-box ht-pta-box--left">
            <span style="font-size:0.76rem; font-weight:700; color:var(--ear-left); text-transform:uppercase;">Sol Kulak SSO (PTA)</span>
            <span class="ht-pta-val" id="ht-pta-left">— dB HL</span>
            <span style="font-size:0.78rem; color:var(--text-secondary);" id="ht-deg-left">500–4000 Hz ortalaması</span>
          </div>
        </div>

        <div class="clinical-alert clinical-alert--warn" style="margin-top:1rem; font-size:0.8rem;">
          <strong>Klinik Bilgilendirme:</strong> Bu modül kişisel kulaklıklarla ön tarama ve eğitim amaçlıdır.
          Tıbbi tanı için sessiz kabinde (ISO 8253) kalibreli klinik odyometre ve KBB uzman muayenesi esastır.
        </div>
      </div>
    </div>
  `;

  const stagePanel = container.querySelector('#ht-stage-panel');
  const canvas = container.querySelector('#ht-audiogram-canvas');
  const bananaToggle = container.querySelector('#ht-banana-toggle');

  bananaToggle.addEventListener('change', () => {
    state.showSpeechBanana = bananaToggle.checked;
    drawAudiogram();
  });

  container.querySelector('#ht-reset-all-btn').addEventListener('click', () => {
    audioEngine.stopAll();
    state.phase = 'calibration';
    state.currentEar = 'right';
    state.freqOrderIdx = 0;
    state.currentDb = 40;
    state.results = { right: {}, left: {} };
    resetFreqTracker();
    renderAll();
  });

  container.querySelector('#ht-demo-fill-btn').addEventListener('click', () => {
    audioEngine.stopAll();
    state.results = {
      right: { 250: 10, 500: 15, 1000: 15, 2000: 25, 4000: 45, 8000: 50 },
      left: { 250: 15, 500: 15, 1000: 20, 2000: 30, 4000: 50, 8000: 55 }
    };
    state.phase = 'results';
    renderAll();
  });

  container.querySelector('#ht-download-png-btn').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'turkiye-odyoloji-odyogram.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  function resetFreqTracker() {
    state.currentDb = 40;
    state.ascendingPhase = false;
    state.ascendHits = {};
    state.stepCountAtFreq = 0;
    state.tonePlayedAtCurrentStep = false;
  }

  function computePTA(earObj) {
    const ptaFreqs = [500, 1000, 2000, 4000];
    const vals = ptaFreqs.map((f) => earObj[f]).filter((v) => typeof v === 'number');
    if (vals.length === 0) return null;
    const sum = vals.reduce((a, b) => a + b, 0);
    return Math.round(sum / vals.length);
  }

  function updateStepperAndSummary() {
    const p1 = container.querySelector('#ht-step-pill-1');
    const p2 = container.querySelector('#ht-step-pill-2');
    const p3 = container.querySelector('#ht-step-pill-3');

    p1.className = 'ht-step-pill ' + (state.phase === 'calibration' ? 'is-active' : 'is-done');
    p2.className = 'ht-step-pill ' + (state.phase === 'testing' ? 'is-active' : state.phase === 'results' ? 'is-done' : '');
    p3.className = 'ht-step-pill ' + (state.phase === 'results' ? 'is-active' : '');

    const ptaR = computePTA(state.results.right);
    const ptaL = computePTA(state.results.left);

    container.querySelector('#ht-pta-right').textContent = ptaR !== null ? `${ptaR} dB HL` : '— dB HL';
    container.querySelector('#ht-pta-left').textContent = ptaL !== null ? `${ptaL} dB HL` : '— dB HL';

    container.querySelector('#ht-deg-right').textContent = ptaR !== null ? classifyPTA(ptaR).label : '500–4000 Hz ortalaması';
    container.querySelector('#ht-deg-left').textContent = ptaL !== null ? classifyPTA(ptaL).label : '500–4000 Hz ortalaması';
  }

  function renderCalibrationStage() {
    stagePanel.innerHTML = `
      <div class="clinical-panel">
        <div class="clinical-panel__title">
          <span>Adım 1: Ortam &amp; Stereo Kulaklık Doğrulaması</span>
          <span class="status-badge status-badge--ok">ISO Tarama Hazırlığı</span>
        </div>

        <p style="margin-top:0; font-size:0.9rem; color:var(--text-secondary);">
          Doğru frekans ve kulak ayrımı için lütfen <strong>kablolu veya kaliteli stereo kulaklık</strong> takın,
          cihazınızın ses seviyesini <strong>%60–70</strong> düzeyine getirin ve gürültüsüz bir odada bulunun.
        </p>

        <div class="ht-ear-check-grid">
          <div class="ht-ear-card ht-ear-card--right">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="color:var(--ear-right);">Sağ Kanal (R - 1000 Hz)</strong>
              <span class="mono-readout" style="font-size:0.76rem; color:var(--text-muted);" id="ht-r-status">
                ${state.rightChecked ? '✓ Doğrulandı' : 'Bekliyor'}
              </span>
            </div>
            <p style="margin:0; font-size:0.82rem; color:var(--text-secondary);">
              Yalnızca sağ kulağınızdan 1000 Hz referans sesi gelmelidir.
            </p>
            <button type="button" class="btn btn-ear-right btn-sm" id="ht-check-right-btn">
              ▶ Sağ Kulağı Test Et
            </button>
          </div>

          <div class="ht-ear-card ht-ear-card--left">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="color:var(--ear-left);">Sol Kanal (L - 1000 Hz)</strong>
              <span class="mono-readout" style="font-size:0.76rem; color:var(--text-muted);" id="ht-l-status">
                ${state.leftChecked ? '✓ Doğrulandı' : 'Bekliyor'}
              </span>
            </div>
            <p style="margin:0; font-size:0.82rem; color:var(--text-secondary);">
              Yalnızca sol kulağınızdan 1000 Hz referans sesi gelmelidir.
            </p>
            <button type="button" class="btn btn-ear-left btn-sm" id="ht-check-left-btn">
              ▶ Sol Kulağı Test Et
            </button>
          </div>
        </div>

        <div style="margin-bottom:1.25rem; padding:0.9rem 1rem; background:var(--bg-subtle); border-radius:var(--radius-sm); border:1px solid var(--border-subtle);">
          <label class="form-label" for="ht-cal-slider">
            Kulaklık Referans Ses Kalibrasyonu (<span class="mono-readout" id="ht-cal-val">${state.calibrationOffset >= 0 ? '+' : ''}${state.calibrationOffset} dB</span>)
          </label>
          <input
            type="range"
            id="ht-cal-slider"
            min="-15"
            max="15"
            step="5"
            value="${state.calibrationOffset}"
            style="width:100%;"
          />
          <small style="display:block; color:var(--text-muted); font-size:0.77rem; margin-top:0.25rem;">
            40 dB HL referans tonu rahatça duyulabilir orta-hafif bir düzeyde olmalıdır.
          </small>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap;">
          <span style="font-size:0.82rem; color:var(--text-muted);">
            Test sırası: Sağ Kulak → Sol Kulak (1000, 2000, 4000, 8000, 500, 250 Hz)
          </span>
          <button type="button" class="btn btn-primary" id="ht-start-screening-btn">
            İşitme Taramasını Başlat →
          </button>
        </div>
      </div>
    `;

    stagePanel.querySelector('#ht-check-right-btn').addEventListener('click', () => {
      audioEngine.playPureTone({ freq: 1000, dbHL: 50, ear: 'right', duration: 0.9, pulsed: true });
      state.rightChecked = true;
      stagePanel.querySelector('#ht-r-status').textContent = '✓ Doğrulandı';
    });

    stagePanel.querySelector('#ht-check-left-btn').addEventListener('click', () => {
      audioEngine.playPureTone({ freq: 1000, dbHL: 50, ear: 'left', duration: 0.9, pulsed: true });
      state.leftChecked = true;
      stagePanel.querySelector('#ht-l-status').textContent = '✓ Doğrulandı';
    });

    const calSlider = stagePanel.querySelector('#ht-cal-slider');
    calSlider.addEventListener('input', () => {
      state.calibrationOffset = Number(calSlider.value);
      audioEngine.calibrationOffsetDb = state.calibrationOffset;
      stagePanel.querySelector('#ht-cal-val').textContent =
        `${state.calibrationOffset >= 0 ? '+' : ''}${state.calibrationOffset} dB`;
    });

    stagePanel.querySelector('#ht-start-screening-btn').addEventListener('click', () => {
      audioEngine.ensureContext();
      state.phase = 'testing';
      state.currentEar = 'right';
      state.freqOrderIdx = 0;
      resetFreqTracker();
      renderAll();
      playCurrentTestTone();
    });
  }

  function playCurrentTestTone() {
    const freq = FREQUENCIES[state.freqOrderIdx];
    state.isPlaying = true;
    state.tonePlayedAtCurrentStep = true;
    const ind = stagePanel.querySelector('#ht-pulse-ind');
    if (ind) {
      ind.classList.add('is-playing');
      ind.textContent = `● ${freq} Hz Darbeli Saf Ses Çalınıyor...`;
    }
    audioEngine.playPureTone({
      freq,
      dbHL: state.currentDb,
      ear: state.currentEar,
      duration: 1.05,
      pulsed: true
    });
    setTimeout(() => {
      state.isPlaying = false;
      const el = stagePanel.querySelector('#ht-pulse-ind');
      if (el) {
        el.classList.remove('is-playing');
        el.textContent = 'Uyaran tamamlandı — Sesi duydunuz mu?';
      }
    }, 1080);
  }

  function commitThresholdAndAdvance(thresholdDb) {
    const freq = FREQUENCIES[state.freqOrderIdx];
    state.results[state.currentEar][freq] = Math.max(-10, Math.min(110, thresholdDb));
    drawAudiogram();
    updateStepperAndSummary();

    if (state.freqOrderIdx < FREQUENCIES.length - 1) {
      state.freqOrderIdx += 1;
      resetFreqTracker();
      renderTestingStage();
      playCurrentTestTone();
    } else if (state.currentEar === 'right') {
      state.currentEar = 'left';
      state.freqOrderIdx = 0;
      resetFreqTracker();
      renderTestingStage();
      playCurrentTestTone();
    } else {
      state.phase = 'results';
      renderAll();
    }
  }

  function handlePatientHeard(heard) {
    state.stepCountAtFreq += 1;

    if (heard) {
      if (state.ascendingPhase) {
        state.ascendHits[state.currentDb] = (state.ascendHits[state.currentDb] || 0) + 1;
        // Modifiye Hughson-Westlake: yükselen seride aynı düzeyde 2 yanıt veya minimum seviye -> Eşik!
        if (state.ascendHits[state.currentDb] >= 2 || state.currentDb <= 0 || state.stepCountAtFreq >= 9) {
          commitThresholdAndAdvance(state.currentDb);
          return;
        }
      } else if (state.currentDb <= 5) {
        commitThresholdAndAdvance(state.currentDb);
        return;
      }
      // Sesi duyduysa 10 dB azalt (inici faz)
      state.currentDb = Math.max(0, state.currentDb - 10);
    } else {
      // Duyamadıysa yükselen faza geç ve 5 dB artır
      state.ascendingPhase = true;
      if (state.currentDb >= 100 || state.stepCountAtFreq >= 10) {
        commitThresholdAndAdvance(Math.min(105, state.currentDb));
        return;
      }
      state.currentDb = Math.min(100, state.currentDb + 5);
    }

    renderTestingStage();
    playCurrentTestTone();
  }

  function renderTestingStage() {
    const freq = FREQUENCIES[state.freqOrderIdx];
    const earIsRight = state.currentEar === 'right';
    const completedCount =
      Object.keys(state.results.right).length + Object.keys(state.results.left).length;
    const totalCount = FREQUENCIES.length * 2;

    const chipsHtml = DISPLAY_FREQS.map((hz) => {
      const done = typeof state.results[state.currentEar][hz] === 'number';
      const current = hz === freq;
      return `<div class="ht-freq-chip ${current ? 'is-current' : done ? 'is-done' : ''}">${hz} Hz${done ? ` (${state.results[state.currentEar][hz]})` : ''}</div>`;
    }).join('');

    stagePanel.innerHTML = `
      <div class="ht-active-console">
        <div class="ht-console-top">
          <span class="ht-ear-badge ${earIsRight ? 'ht-ear-badge--right' : 'ht-ear-badge--left'}">
            ${earIsRight ? '◯ SAĞ KULAK TEST EDİLİYOR' : '✕ SOL KULAK TEST EDİLİYOR'}
          </span>
          <span class="mono-readout" style="font-size:0.8rem; color:var(--console-muted);">
            İlerleme: ${completedCount} / ${totalCount} Frekans
          </span>
        </div>

        <div class="ht-freq-track">
          ${chipsHtml}
        </div>

        <div class="ht-readout-box">
          <div style="font-size:0.75rem; text-transform:uppercase; letter-spacing:0.08em; color:var(--console-muted); margin-bottom:0.25rem;">
            Test Frekansı &amp; Anlık Uyaran Düzeyi
          </div>
          <div class="ht-readout-hz">${freq} Hz</div>
          <div class="ht-readout-db">${state.currentDb} dB HL (Darbeli Saf Ses)</div>
          <div class="ht-pulse-indicator" id="ht-pulse-ind">
            Sesi dinlemek için "Sesi Tekrar Çal" düğmesine basabilirsiniz
          </div>
        </div>

        <div style="display:flex; justify-content:center; gap:0.65rem; flex-wrap:wrap;">
          <button type="button" class="instrument-btn is-active" id="ht-replay-tone-btn" style="padding:0.6rem 1.2rem; font-size:0.86rem;">
            🔊 Sesi Tekrar Çal
          </button>
          <button type="button" class="instrument-btn" id="ht-direct-mark-btn" title="Mevcut dB düzeyini doğrudan eşik olarak kaydet">
            ✓ ${state.currentDb} dB Olarak Kaydet
          </button>
        </div>

        <div class="ht-response-actions">
          <button type="button" class="btn btn-primary" id="ht-heard-yes-btn" style="padding:0.85rem 1rem; font-size:0.95rem; background:hsl(158, 68%, 32%);">
            ✓ Sesi Duydum (-10 dB İndir)
          </button>
          <button type="button" class="btn btn-secondary" id="ht-heard-no-btn" style="padding:0.85rem 1rem; font-size:0.95rem; background:hsl(210, 18%, 24%); color:#fff; border-color:hsl(210, 16%, 36%);">
            ✕ Duyamadım (+5 dB Artır)
          </button>
        </div>

        <div style="margin-top:1.1rem; padding-top:0.9rem; border-top:1px solid var(--console-border); display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; font-size:0.78rem; color:var(--console-muted);">
          <span>Çok hafif bile olsa bip sesini duyduğunuzda "Sesi Duydum" seçin.</span>
          <button type="button" class="instrument-btn" id="ht-switch-ear-btn">
            ${earIsRight ? 'Sol Kulağa Geç →' : 'Sonuç Raporuna Geç →'}
          </button>
        </div>
      </div>
    `;

    stagePanel.querySelector('#ht-replay-tone-btn').addEventListener('click', playCurrentTestTone);
    stagePanel.querySelector('#ht-heard-yes-btn').addEventListener('click', () => handlePatientHeard(true));
    stagePanel.querySelector('#ht-heard-no-btn').addEventListener('click', () => handlePatientHeard(false));
    stagePanel.querySelector('#ht-direct-mark-btn').addEventListener('click', () => {
      commitThresholdAndAdvance(state.currentDb);
    });
    stagePanel.querySelector('#ht-switch-ear-btn').addEventListener('click', () => {
      if (earIsRight) {
        state.currentEar = 'left';
        state.freqOrderIdx = 0;
        resetFreqTracker();
        renderTestingStage();
        playCurrentTestTone();
      } else {
        state.phase = 'results';
        renderAll();
      }
    });
  }

  function renderResultsStage() {
    const ptaR = computePTA(state.results.right);
    const ptaL = computePTA(state.results.left);
    const evalR = classifyPTA(ptaR);
    const evalL = classifyPTA(ptaL);

    const rowsHtml = DISPLAY_FREQS.map((hz) => {
      const r = state.results.right[hz];
      const l = state.results.left[hz];
      const diff = typeof r === 'number' && typeof l === 'number' ? Math.abs(r - l) : null;
      return `
        <tr>
          <td class="mono-readout"><strong>${hz} Hz</strong></td>
          <td class="mono-readout" style="color:var(--ear-right); font-weight:700;">${typeof r === 'number' ? `${r} dB HL` : '—'}</td>
          <td class="mono-readout" style="color:var(--ear-left); font-weight:700;">${typeof l === 'number' ? `${l} dB HL` : '—'}</td>
          <td class="mono-readout">${diff !== null ? `${diff} dB${diff >= 15 ? ' (Asimetri)' : ''}` : '—'}</td>
        </tr>
      `;
    }).join('');

    stagePanel.innerHTML = `
      <div class="clinical-panel">
        <div class="clinical-panel__title">
          <span>Adım 3: Odyolojik Tarama Özeti &amp; Klinik Yorum</span>
          <span class="status-badge status-badge--ok">Tarama Tamamlandı</span>
        </div>

        <div style="display:grid; gap:0.85rem; margin-bottom:1.15rem;">
          <div style="padding:0.95rem; border-radius:var(--radius-sm); border:1px solid var(--border-subtle); background:var(--ear-right-soft);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <strong style="color:var(--ear-right);">◯ Sağ Kulak Değerlendirmesi (SSO: ${ptaR !== null ? ptaR : '—'} dB HL)</strong>
              <span class="status-badge ${evalR.badge}">${evalR.label}</span>
            </div>
            <p style="margin:0.45rem 0 0; font-size:0.84rem; color:var(--text-primary);">${evalR.advice}</p>
          </div>

          <div style="padding:0.95rem; border-radius:var(--radius-sm); border:1px solid var(--border-subtle); background:var(--ear-left-soft);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <strong style="color:var(--ear-left);">✕ Sol Kulak Değerlendirmesi (SSO: ${ptaL !== null ? ptaL : '—'} dB HL)</strong>
              <span class="status-badge ${evalL.badge}">${evalL.label}</span>
            </div>
            <p style="margin:0.45rem 0 0; font-size:0.84rem; color:var(--text-primary);">${evalL.advice}</p>
          </div>
        </div>

        <div class="clinical-table-wrap" style="margin-bottom:1.15rem;">
          <table class="clinical-table">
            <thead>
              <tr>
                <th>Frekans</th>
                <th>Sağ HY (O)</th>
                <th>Sol HY (X)</th>
                <th>İnteraural Fark</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="ht-print-report-btn">
            Raporu Yazdır / PDF Kaydet
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="ht-retest-btn">
            Testi Yeniden Uygula
          </button>
        </div>
      </div>
    `;

    stagePanel.querySelector('#ht-print-report-btn').addEventListener('click', () => {
      window.print();
    });

    stagePanel.querySelector('#ht-retest-btn').addEventListener('click', () => {
      state.phase = 'testing';
      state.currentEar = 'right';
      state.freqOrderIdx = 0;
      state.results = { right: {}, left: {} };
      resetFreqTracker();
      renderAll();
      playCurrentTestTone();
    });
  }

  function drawAudiogram() {
    const dpr = window.devicePixelRatio || 1;
    const logicalW = 560;
    const logicalH = 440;
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    canvas.style.width = '100%';
    canvas.style.height = 'auto';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, logicalW, logicalH);

    const pad = { top: 38, right: 94, bottom: 36, left: 52 };
    const plotW = logicalW - pad.left - pad.right;
    const plotH = logicalH - pad.top - pad.bottom;

    const xForFreqIdx = (idx) => pad.left + (idx / (DISPLAY_FREQS.length - 1)) * plotW;
    const yForDb = (db) => pad.top + ((db - -10) / (120 - -10)) * plotH;

    // 1. İşitme kaybı derece bantları (Goodman / Clark sınıflaması)
    DEGREE_BANDS.forEach((band) => {
      const y1 = yForDb(band.min);
      const y2 = yForDb(band.max);
      ctx.fillStyle = band.color;
      ctx.fillRect(pad.left, y1, plotW, y2 - y1);

      ctx.fillStyle = 'hsl(210, 16%, 40%)';
      ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(band.label, pad.left + plotW + 6, (y1 + y2) / 2 + 3);
    });

    // 2. Opsiyonel Konuşma Muzu (Speech Banana / LTASS konuşma sesleri bölgesi)
    if (state.showSpeechBanana) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xForFreqIdx(0) + 8, yForDb(32));
      ctx.bezierCurveTo(
        xForFreqIdx(1), yForDb(18),
        xForFreqIdx(3), yForDb(16),
        xForFreqIdx(4) + 12, yForDb(26)
      );
      ctx.bezierCurveTo(
        xForFreqIdx(4) + 22, yForDb(44),
        xForFreqIdx(2), yForDb(52),
        xForFreqIdx(0) + 8, yForDb(45)
      );
      ctx.closePath();
      ctx.fillStyle = 'rgba(18, 122, 145, 0.11)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(18, 122, 145, 0.35)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);

      // Türkçe fonem örnekleri
      const phonemes = [
        { idx: 0.4, db: 38, txt: 'u m b' },
        { idx: 1.2, db: 36, txt: 'o a n' },
        { idx: 2.1, db: 34, txt: 'e i r l' },
        { idx: 3.1, db: 31, txt: 'ç ş p k' },
        { idx: 4.0, db: 26, txt: 'f s t' }
      ];
      ctx.fillStyle = 'hsl(194, 72%, 25%)';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      phonemes.forEach((p) => {
        const px = pad.left + (p.idx / (DISPLAY_FREQS.length - 1)) * plotW;
        ctx.fillText(p.txt, px, yForDb(p.db));
      });
      ctx.restore();
    }

    // 3. Yatay dB HL Izgara Çizgileri (-10 ile 120 dB arası 10 dB adımlar)
    for (let db = -10; db <= 120; db += 10) {
      const y = yForDb(db);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.strokeStyle = db === 0 || db === 20 ? 'hsl(206, 20%, 66%)' : 'hsl(206, 18%, 87%)';
      ctx.lineWidth = db === 0 || db === 20 ? 1.3 : 0.85;
      ctx.stroke();

      ctx.fillStyle = 'hsl(210, 18%, 34%)';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${db}`, pad.left - 8, y + 3.5);
    }

    // 4. Dikey Frekans Çizgileri (250 - 8000 Hz oktav ekseni)
    DISPLAY_FREQS.forEach((hz, idx) => {
      const x = xForFreqIdx(idx);
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.strokeStyle = 'hsl(206, 18%, 85%)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      ctx.fillStyle = 'hsl(210, 28%, 18%)';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(hz >= 1000 ? `${hz / 1000}k` : `${hz}`, x, pad.top - 12);
    });

    // Çerçeve ve eksen etiketleri
    ctx.strokeStyle = 'hsl(210, 22%, 34%)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(pad.left, pad.top, plotW, plotH);

    ctx.save();
    ctx.translate(14, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = 'hsl(210, 22%, 30%)';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('İşitme Düzeyi (dB HL)', 0, 0);
    ctx.restore();

    ctx.fillStyle = 'hsl(210, 22%, 30%)';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Frekans (Hz)', pad.left + plotW / 2, logicalH - 8);

    // 5. Sağ Kulak Çizgisi ve Kırmızı Daire (O) Sembolleri (ANSI Standart)
    const rightPoints = [];
    DISPLAY_FREQS.forEach((hz, idx) => {
      const val = state.results.right[hz];
      if (typeof val === 'number') {
        rightPoints.push({ x: xForFreqIdx(idx), y: yForDb(val), val });
      }
    });

    if (rightPoints.length > 1) {
      ctx.beginPath();
      rightPoints.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = 'hsl(354, 76%, 47%)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    rightPoints.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'hsl(354, 76%, 47%)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });

    // 6. Sol Kulak Çizgisi ve Mavi Çarpı (X) Sembolleri (ANSI Standart)
    const leftPoints = [];
    DISPLAY_FREQS.forEach((hz, idx) => {
      const val = state.results.left[hz];
      if (typeof val === 'number') {
        leftPoints.push({ x: xForFreqIdx(idx), y: yForDb(val), val });
      }
    });

    if (leftPoints.length > 1) {
      ctx.beginPath();
      leftPoints.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = 'hsl(214, 82%, 45%)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    leftPoints.forEach((pt) => {
      const s = 5.8;
      ctx.beginPath();
      ctx.moveTo(pt.x - s, pt.y - s);
      ctx.lineTo(pt.x + s, pt.y + s);
      ctx.moveTo(pt.x + s, pt.y - s);
      ctx.lineTo(pt.x - s, pt.y + s);
      ctx.strokeStyle = 'hsl(214, 82%, 45%)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });

    // Aktif test noktası imleci (test esnasında hafif halka göstergesi)
    if (state.phase === 'testing') {
      const activeFreq = FREQUENCIES[state.freqOrderIdx];
      const fIdx = DISPLAY_FREQS.indexOf(activeFreq);
      if (fIdx !== -1) {
        const ax = xForFreqIdx(fIdx);
        const ay = yForDb(state.currentDb);
        ctx.save();
        ctx.beginPath();
        ctx.arc(ax, ay, 9, 0, Math.PI * 2);
        ctx.strokeStyle = state.currentEar === 'right' ? 'rgba(214, 40, 57, 0.45)' : 'rgba(33, 118, 232, 0.45)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function renderAll() {
    updateStepperAndSummary();
    if (state.phase === 'calibration') renderCalibrationStage();
    else if (state.phase === 'testing') renderTestingStage();
    else renderResultsStage();
    drawAudiogram();
  }

  renderAll();
}
