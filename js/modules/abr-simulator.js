/**
 * Türkiye Odyoloji — Uçtan Uca Klinik BERA / ABR İş İstasyonu Simülatörü
 * Cilt temizliği (Nuprep), Cz-Fpz-M1-M2 elektrot montajı ve kΩ empedans ölçümünden
 * Klik / Tone-Burst averajlamaya, Koklear Mikrofonik (CM) tüp kıskaçlama kontrolüne,
 * Dalga I–V kürsör işaretlemesine, L–I fonksiyonuna ve klinik raporlamaya kadar tam ABR deneyimi.
 */

import { audioEngine } from '../audio-engine.js';

const ABR_PATIENTS = [
  {
    id: 'p1-normal',
    code: 'VAKA 01 · PEDİATRİK NORMAL',
    name: '3 Aylık Bebek — Doğal Uykuda Tarama',
    tag: 'Normal Elektrofizyolojik Bulgular',
    story: 'Yenidoğan taramasından tek kulak referansla yönlendirilen 3 aylık bebek. Otoskopi ve 1000 Hz timpanometri bilateral normal. Doğal uykuda eşik ve dalga morfolojisi doğrulaması isteniyor.',
    norms: '80 dB Klik Norm: I ≈ 1.65 ms · III ≈ 3.80 ms · V ≈ 5.75 ms · I–V ≤ 4.40 ms · IT5 ≤ 0.30 ms',
    expectedDiagnosis: 'normal',
    ears: {
      right: { type: 'normal', thresholdAC: 15, thresholdBC: 15, conductiveShift: 0, retroDelayIII: 0, retroDelayV: 0, hasCM: false },
      left: { type: 'normal', thresholdAC: 15, thresholdBC: 15, conductiveShift: 0, retroDelayIII: 0, retroDelayV: 0, hasCM: false }
    },
    infantOffset: 0.14
  },
  {
    id: 'p2-cochlear',
    code: 'VAKA 02 · SENSÖRİNÖRAL',
    name: '52 Yaş Kadın — Sağ Koklear İK',
    tag: 'Sağ Orta-İleri SNHL · Normal I–V',
    story: 'Sağ kulakta 3 yıldır ilerleyen işitme azlığı ve çınlama. Davranışsal testte tutarsız yanıtlar nedeniyle objektif eşik ve retrokoklear dışlama amaçlı BERA istendi.',
    norms: 'Yetişkin 80 dB Klik Norm: I ≈ 1.55 ms · III ≈ 3.68 ms · V ≈ 5.58 ms · I–V ≈ 4.00 ms (≤4.40)',
    expectedDiagnosis: 'cochlear',
    ears: {
      right: { type: 'cochlear', thresholdAC: 60, thresholdBC: 60, conductiveShift: 0, retroDelayIII: 0, retroDelayV: 0, hasCM: false },
      left: { type: 'normal', thresholdAC: 15, thresholdBC: 15, conductiveShift: 0, retroDelayIII: 0, retroDelayV: 0, hasCM: false }
    },
    infantOffset: 0
  },
  {
    id: 'p3-conductive',
    code: 'VAKA 03 · İLETİM TİPİ',
    name: '4 Yaş Çocuk — Sağ Efüzyonlu OM',
    tag: 'Paralel Mutlak Latans Uzaması · Normal I–V',
    story: 'Sağ kulakta Tip B timpanogram ve mat zar saptanan kooperasyonu kısıtlı 4 yaşında çocuk. Hava yolu ve B-71 kemik yolu ABR ile koklear rezervin objektif değerlendirilmesi isteniyor.',
    norms: 'İletim İK İmzası: I, III ve V mutlak latansları birlikte sağa kayar (~+1.0 ms); I–V interpik normal kalır!',
    expectedDiagnosis: 'conductive',
    ears: {
      right: { type: 'conductive', thresholdAC: 50, thresholdBC: 15, conductiveShift: 35, retroDelayIII: 0, retroDelayV: 0, hasCM: false },
      left: { type: 'normal', thresholdAC: 15, thresholdBC: 15, conductiveShift: 0, retroDelayIII: 0, retroDelayV: 0, hasCM: false }
    },
    infantOffset: 0.04
  },
  {
    id: 'p4-retrocochlear',
    code: 'VAKA 04 · RETROKOKLEAR',
    name: '46 Yaş Erkek — Sağ 8. Sinir Şüphesi',
    tag: 'Uzamış I–III, I–V (>4.8 ms) & IT5',
    story: 'Sağ kulakta çınlama ve konuşmayı ayırt etme skorunda belirgin düşüş (%42 WRS, Roll-over +). Pontoserebellar köşe / Vestibüler Schwannom ön tanısıyla nörotolojik ABR uygulanıyor.',
    norms: 'Retrokoklear Kriter: I–V > 4.45 ms · I–III > 2.45 ms · IT5 > 0.30 ms · 77.1/s hızda aşırı V gecikmesi',
    expectedDiagnosis: 'retrocochlear',
    ears: {
      right: { type: 'retrocochlear', thresholdAC: 45, thresholdBC: 45, conductiveShift: 0, retroDelayIII: 0.62, retroDelayV: 0.98, hasCM: false },
      left: { type: 'normal', thresholdAC: 15, thresholdBC: 15, conductiveShift: 0, retroDelayIII: 0, retroDelayV: 0, hasCM: false }
    },
    infantOffset: 0
  },
  {
    id: 'p5-ansd',
    code: 'VAKA 05 · İŞİTSEL NÖROPATİ',
    name: '6 Aylık NICU Bebeği — TEOAE Geçti!',
    tag: 'ANSD · Nöral ABR Yok · Faz Değiştiren CM (+)',
    story: 'Prematürite ve kan değişimi gerektiren hiperbilirubinemi öyküsü. Dış merkezde TEOAE bilateral "GEÇTİ" olmasına rağmen sese tepkisiz! Rarefaction, Condensation ve Tüp Kıskaçlama protokolü uygulayın.',
    norms: 'ANSD Protokolü: 80–90 dB Klikte R (-) ve C (+) ayrı kaydedilir; 0.5–2.6 ms’de ters dönen CM ve tüp kıskaç kontrolü yapılır.',
    expectedDiagnosis: 'ansd',
    ears: {
      right: { type: 'ansd', thresholdAC: 110, thresholdBC: 110, conductiveShift: 0, retroDelayIII: 0, retroDelayV: 0, hasCM: true },
      left: { type: 'ansd', thresholdAC: 110, thresholdBC: 110, conductiveShift: 0, retroDelayIII: 0, retroDelayV: 0, hasCM: true }
    },
    infantOffset: 0.1
  }
];

const STIMULUS_OPTIONS = [
  { id: 'click', label: 'Click (100 µs Genişbant)', freq: 3000, latOffset: 0, widthScale: 1.0 },
  { id: 'tb4000', label: 'Tone-Burst 4000 Hz', freq: 4000, latOffset: 0.25, widthScale: 1.15 },
  { id: 'tb2000', label: 'Tone-Burst 2000 Hz', freq: 2000, latOffset: 0.72, widthScale: 1.35 },
  { id: 'tb1000', label: 'Tone-Burst 1000 Hz', freq: 1000, latOffset: 1.65, widthScale: 1.75 },
  { id: 'tb500', label: 'Tone-Burst 500 Hz', freq: 500, latOffset: 2.95, widthScale: 2.35 }
];

const ELECTRODE_SITES = [
  { id: 'cz', code: 'Cz / Fz', role: 'Aktif (+)', dotClass: 'abr-site-dot--cz' },
  { id: 'fpz', code: 'Fpz', role: 'Toprak (G)', dotClass: 'abr-site-dot--fpz' },
  { id: 'm2', code: 'M2 (Sağ)', role: 'Sağ Ref (-)', dotClass: 'abr-site-dot--m2' },
  { id: 'm1', code: 'M1 (Sol)', role: 'Sol Ref (-)', dotClass: 'abr-site-dot--m1' }
];

function gaussian(t, center, width) {
  const z = (t - center) / width;
  return Math.exp(-0.5 * z * z);
}

/**
 * Verilen hasta, kulak ve cihaz parametreleri için gerçekçi fizyolojik ABR dalga formu (240 örnek) üretir.
 */
function synthesizeABRWaveform({ patient, ear, transducer, stimId, polarity, dbnHL, rate, clampedTube, windowMs }) {
  const samplesCount = 260;
  const dt = windowMs / (samplesCount - 1);
  const cleanSignal = new Float32Array(samplesCount);

  const earProfile = patient.ears[ear];
  const stim = STIMULUS_OPTIONS.find((s) => s.id === stimId) || STIMULUS_OPTIONS[0];

  if (clampedTube) {
    // Hortum kıskaçlıyken akustik uyaran kulağa gitmez -> düz taban (CM dahil tüm fizyolojik yanıtlar kaybolur!)
    return { cleanSignal, truePeaks: {}, hasResponse: false };
  }

  // Kemik yolunda maksimum çıkış ~60 dB nHL, fakat iletim kaybını tamamen baypas eder!
  const effectiveThreshold = transducer === 'bone' ? earProfile.thresholdBC : earProfile.thresholdAC;
  const effectiveConductiveLoss = transducer === 'bone' ? 0 : earProfile.conductiveShift;

  // 1. ANSD veya yüksek şiddette erken Koklear Mikrofonik (CM) sentezi (0.45 – 2.65 ms)
  if (earProfile.hasCM && dbnHL >= 65 && polarity !== 'alternating') {
    const polSign = polarity === 'rarefaction' ? 1 : -1;
    const cmAmp = 0.44 * ((dbnHL - 55) / 35);
    for (let i = 0; i < samplesCount; i++) {
      const t = i * dt;
      if (t >= 0.35 && t <= 2.75) {
        const env = Math.sin(((t - 0.35) / 2.4) * Math.PI);
        cleanSignal[i] += polSign * cmAmp * env * Math.sin(2 * Math.PI * 1.15 * (t - 0.35));
      }
    }
  }

  // ANSD'de senkron nöral I-V yanıtı oluşmaz
  if (earProfile.type === 'ansd' || dbnHL < effectiveThreshold) {
    return { cleanSignal, truePeaks: {}, hasResponse: false };
  }

  // 2. Nöral Dalga I – V Latans ve Amplitüd Hesaplaması
  // Kokleaya ulaşan efektif şiddet (dB nHL)
  const cochlearDb = dbnHL - effectiveConductiveLoss;
  // 80 dB nHL referansına göre şiddet-latans kayması (~0.34 ms / 10 dB; koklear kayıpta yüksek şiddette rekruitmanla normale yaklaşır)
  const dbBelow80 = Math.max(-10, 80 - cochlearDb);
  const intensityShift =
    earProfile.type === 'cochlear'
      ? Math.max(0, dbBelow80 * 0.022) // Yüksek şiddette normal latansa yaklaşan dik koklear L-I
      : Math.max(-0.18, dbBelow80 * 0.035);

  // Uyaran hızı (Rate) etkisi: 21.1/s baz, 27.7/s +0.11 ms, 77.1/s +0.44 ms (Retrokoklearda +0.96 ms bozulma!)
  let rateShiftV = 0;
  let rateAmpScale = 1.0;
  if (rate >= 70) {
    rateShiftV = earProfile.type === 'retrocochlear' ? 0.96 : 0.44;
    rateAmpScale = earProfile.type === 'retrocochlear' ? 0.45 : 0.74;
  } else if (rate >= 27) {
    rateShiftV = 0.11;
    rateAmpScale = 0.93;
  } else if (rate <= 12) {
    rateShiftV = -0.05;
  }

  // Polarite ince farkı (Rarefaction ~0.06 ms daha erken I. dalga)
  const polLatShift = polarity === 'condensation' ? 0.06 : polarity === 'alternating' ? 0.03 : 0;

  const baseI = 1.56 + patient.infantOffset * 0.35 + intensityShift + polLatShift + stim.latOffset * 0.45;
  const baseII = baseI + 1.05;
  const baseIII = 3.68 + patient.infantOffset * 0.7 + intensityShift + earProfile.retroDelayIII + rateShiftV * 0.45 + stim.latOffset * 0.72;
  const baseIV = baseIII + 1.12 + (earProfile.retroDelayV - earProfile.retroDelayIII) * 0.55;
  const baseV = 5.58 + patient.infantOffset + intensityShift + earProfile.retroDelayV + rateShiftV + stim.latOffset;

  const sl = dbnHL - effectiveThreshold; // Eşik üstü duyum düzeyi (dB SL)
  const ampScale = Math.min(1.15, (0.22 + (sl / 65) * 0.85)) * rateAmpScale;
  const wScale = stim.widthScale;

  // Eşik yakınında (<25 dB SL) veya düşük frekans TB'de yalnızca V - V' (SN10) belirgindir
  const showEarlyWaves = stimId === 'click' && cochlearDb >= 55 && sl >= 15;
  const truePeaks = {};

  for (let i = 0; i < samplesCount; i++) {
    const t = i * dt;
    let v = 0;

    if (showEarlyWaves) {
      // Dalga I ve I'
      const ampI = (earProfile.type === 'cochlear' ? 0.16 : 0.28) * ampScale;
      v += ampI * gaussian(t, baseI, 0.18 * wScale);
      v -= ampI * 0.55 * gaussian(t, baseI + 0.36, 0.20 * wScale);

      // Dalga II
      if (cochlearDb >= 70) {
        v += 0.13 * ampScale * gaussian(t, baseII, 0.19 * wScale);
      }

      // Dalga III ve III'
      const ampIII = 0.31 * ampScale;
      v += ampIII * gaussian(t, baseIII, 0.21 * wScale);
      v -= ampIII * 0.65 * gaussian(t, baseIII + 0.42, 0.24 * wScale);

      // Dalga IV omuzu
      if (cochlearDb >= 65) {
        v += 0.22 * ampScale * gaussian(t, baseIV, 0.22 * wScale);
      }
    }

    // Dalga V zirvesi ve belirgin V' / SN10 negatif çukuru (en dirençli tanısal komponent)
    const ampV = 0.48 * ampScale;
    v += ampV * gaussian(t, baseV, 0.26 * wScale);
    v -= ampV * 1.15 * gaussian(t, baseV + 0.72 * wScale, 0.45 * wScale);

    cleanSignal[i] += v;
  }

  if (showEarlyWaves) {
    truePeaks.I = Number(baseI.toFixed(2));
    if (cochlearDb >= 70) truePeaks.II = Number(baseII.toFixed(2));
    truePeaks.III = Number(baseIII.toFixed(2));
    if (cochlearDb >= 65) truePeaks.IV = Number(baseIV.toFixed(2));
  }
  truePeaks.V = Number(baseV.toFixed(2));
  truePeaks.Vp = Number((baseV + 0.72 * wScale).toFixed(2));

  return { cleanSignal, truePeaks, hasResponse: true };
}

export function initABRSimulator(container) {
  if (!container) return;

  const state = {
    activePatientId: ABR_PATIENTS[0].id,
    // Adım 1: Cilt temizliği ve elektrot montajı
    sitesCleaned: { cz: false, fpz: false, m2: false, m1: false },
    electrodesPlaced: false,
    impedanceChecked: false,
    impedances: { cz: 18.4, fpz: 16.9, m2: 19.2, m1: 17.6 },
    eegCalm: true, // true = Doğal Uyku (±8 µV), false = Uyanık Kas Artefaktı (±42 µV)

    // Adım 2: Cihaz parametreleri
    ear: 'right',
    transducer: 'insert', // 'insert' | 'bone'
    stimId: 'click',
    polarity: 'rarefaction', // 'rarefaction' | 'condensation' | 'alternating'
    clampedTube: false,
    dbnHL: 80,
    rate: 21.1,
    hpf: 100,
    lpf: 3000,
    windowMs: 10,
    targetSweeps: 2000,
    audioMonitor: true,

    // Averajlama ve Trase Yönetimi
    isRecording: false,
    currentSweeps: 0,
    rejectedSweeps: 0,
    animFrameId: null,
    traces: [], // Kayıtlı dalgalar
    selectedTraceId: null,
    overlayPolarityMode: false, // R & C üst üste çakıştırma modu (ANSD CM için harika!)
    activeMarkerTool: 'V', // 'I' | 'II' | 'III' | 'IV' | 'V' | 'Vp'

    // Adım 4: Klinik Rapor
    reportRightThresh: '20',
    reportLeftThresh: '20',
    reportDiagnosis: 'normal',
    reportNotes: '',
    evaluationResult: null
  };

  let traceSeq = 1;

  function getActivePatient() {
    return ABR_PATIENTS.find((p) => p.id === state.activePatientId) || ABR_PATIENTS[0];
  }

  function computeImpedanceValues() {
    ELECTRODE_SITES.forEach((s, idx) => {
      if (!state.electrodesPlaced) {
        state.impedances[s.id] = 25.0;
      } else if (state.sitesCleaned[s.id]) {
        state.impedances[s.id] = Number((1.4 + idx * 0.22).toFixed(1));
      } else {
        state.impedances[s.id] = Number((13.8 + idx * 1.3).toFixed(1));
      }
    });
  }

  function isPrepOptimal() {
    return (
      state.electrodesPlaced &&
      ELECTRODE_SITES.every((s) => state.sitesCleaned[s.id] && state.impedances[s.id] <= 5.0)
    );
  }

  container.innerHTML = `
    <div class="abr-workstation">
      <div class="section-header" style="margin-bottom:0.25rem;">
        <div>
          <span class="section-kicker">ELEKTROFİZYOLOJİ LABORATUVARI · EP25 KLİNİK İŞ İSTASYONU</span>
          <h2 class="section-title">Uçtan Uca BERA / ABR Cihazı ve Hasta Simülatörü</h2>
          <p class="section-lead">
            Sanal hastayı seçin, Nuprep ile cilt temizliği yapıp elektrot empedanslarını (&lt;5 kΩ) doğrulayın;
            Klik veya Tone-Burst uyaranlarla averajlama alıp I–III–V dalgalarını işaretleyerek tanı koyun.
          </p>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="abr-quick-prep-btn">
            ⚡ Cilt &amp; Elektrotları Hızlı Hazırla (&lt;2.2 kΩ)
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="abr-clear-traces-btn">
            Traseleri Temizle
          </button>
        </div>
      </div>

      <!-- 1. Üst Hasta Seçici & Klinik Protokol Çubuğu -->
      <div class="abr-top-deck" id="abr-top-deck"></div>

      <!-- 2. Adım 1: Hasta Hazırlığı, Elektrot Montajı ve Empedans Ölçer -->
      <div class="clinical-panel" id="abr-prep-panel"></div>

      <!-- 3. Ana BERA Cihaz Şasisi (Sol Kontrol Konsolu + Sağ Osiloskop & L-I Analizi) -->
      <div class="instrument-chassis abr-main-chassis">
        <div class="abr-console-column" id="abr-console-col"></div>
        <div class="abr-display-column" id="abr-display-col"></div>
      </div>

      <!-- 4. Adım 4: Klinik Raporlama ve Doğrulama -->
      <div class="clinical-panel" id="abr-report-panel"></div>
    </div>
  `;

  const topDeckEl = container.querySelector('#abr-top-deck');
  const prepPanelEl = container.querySelector('#abr-prep-panel');
  const consoleColEl = container.querySelector('#abr-console-col');
  const displayColEl = container.querySelector('#abr-display-col');
  const reportPanelEl = container.querySelector('#abr-report-panel');

  container.querySelector('#abr-quick-prep-btn').addEventListener('click', () => {
    state.sitesCleaned = { cz: true, fpz: true, m2: true, m1: true };
    state.electrodesPlaced = true;
    state.impedanceChecked = true;
    state.eegCalm = true;
    computeImpedanceValues();
    renderAll();
  });

  container.querySelector('#abr-clear-traces-btn').addEventListener('click', () => {
    stopActiveRecording();
    state.traces = [];
    state.selectedTraceId = null;
    renderAll();
  });

  function stopActiveRecording() {
    if (state.animFrameId) {
      cancelAnimationFrame(state.animFrameId);
      state.animFrameId = null;
    }
    state.isRecording = false;
  }

  function renderTopDeck() {
    const patient = getActivePatient();
    const prepDone = isPrepOptimal();
    const hasTraces = state.traces.length > 0;
    const hasMarkers = state.traces.some((tr) => Object.keys(tr.markers).length > 0);

    topDeckEl.innerHTML = `
      <div class="abr-top-deck__header">
        <span class="mono-readout" style="font-size:0.76rem; font-weight:700; color:var(--accent-primary); text-transform:uppercase;">
          SİMÜLASYON HASTASI SEÇİMİ (5 KLİNİK VAKA)
        </span>
        <span style="font-size:0.79rem; color:var(--text-muted);">
          Vaka değiştirdiğinizde yeni hastanın elektrofizyolojik profili yüklenir.
        </span>
      </div>

      <div class="abr-patient-tabs">
        ${ABR_PATIENTS.map((p) => `
          <button
            type="button"
            class="abr-patient-card-btn ${p.id === patient.id ? 'is-active' : ''}"
            id="abr-pat-btn-${p.id}"
            data-abr-patient="${p.id}"
          >
            <span class="abr-patient-card-btn__code">${p.code}</span>
            <span class="abr-patient-card-btn__name">${p.name}</span>
            <span class="abr-patient-card-btn__tag">${p.tag}</span>
          </button>
        `).join('')}
      </div>

      <div class="abr-patient-dossier">
        <div>
          <h3 class="abr-dossier-title">
            <span>${patient.name}</span>
            <span class="status-badge status-badge--ok">${patient.code}</span>
          </h3>
          <p class="abr-dossier-story">${patient.story}</p>
        </div>
        <div class="abr-norm-card">
          <span class="abr-norm-card__label">KLİNİK REFERANS &amp; PROTOKOL İPUCU</span>
          <div class="abr-norm-card__values">${patient.norms}</div>
        </div>
      </div>

      <div class="abr-workflow-bar">
        <div class="abr-step-chip ${prepDone ? 'is-done' : 'is-active'}">
          <span class="abr-step-chip__num">1</span>
          <span>Cilt &amp; Empedans (&lt;5 kΩ)</span>
        </div>
        <div class="abr-step-chip ${hasTraces ? 'is-done' : prepDone ? 'is-active' : ''}">
          <span class="abr-step-chip__num">2</span>
          <span>Uyaran &amp; Averajlama</span>
        </div>
        <div class="abr-step-chip ${hasMarkers ? 'is-done' : hasTraces ? 'is-active' : ''}">
          <span class="abr-step-chip__num">3</span>
          <span>Dalga I–III–V İşaretleme</span>
        </div>
        <div class="abr-step-chip ${state.evaluationResult ? 'is-done' : hasMarkers ? 'is-active' : ''}">
          <span class="abr-step-chip__num">4</span>
          <span>Klinik Rapor Doğrulama</span>
        </div>
      </div>
    `;

    topDeckEl.querySelectorAll('[data-abr-patient]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopActiveRecording();
        state.activePatientId = btn.dataset.abrPatient;
        state.traces = [];
        state.selectedTraceId = null;
        state.evaluationResult = null;
        state.clampedTube = false;
        renderAll();
      });
    });
  }

  function renderPrepPanel() {
    computeImpedanceValues();
    const allCleaned = ELECTRODE_SITES.every((s) => state.sitesCleaned[s.id]);
    const vals = Object.values(state.impedances);
    const maxDiff = (Math.max(...vals) - Math.min(...vals)).toFixed(1);
    const optimal = isPrepOptimal();
    const eegUv = state.eegCalm ? 8 : 38;

    prepPanelEl.innerHTML = `
      <div class="clinical-panel__title">
        <span>Adım 1: Hasta Cilt Hazırlığı, 2-Kanallı Elektrot Montajı ve Empedans Kontrolü</span>
        <span class="status-badge ${optimal ? 'status-badge--ok' : 'status-badge--warn'}">
          ${optimal ? '✓ Empedans Optimal (<5 kΩ · Fark ' + maxDiff + ' kΩ)' : 'Hazırlık Bekleniyor (Hedef <5 kΩ)'}
        </span>
      </div>

      <div class="abr-prep-grid">
        <div class="abr-montage-box">
          <div class="abr-head-svg-wrap">
            <svg class="abr-head-svg" viewBox="0 0 220 220" role="img" aria-label="ABR Elektrot Montaj Şeması">
              <!-- Kulaklar -->
              <ellipse cx="32" cy="116" rx="12" ry="26" fill="hsl(210, 18%, 24%)" stroke="hsl(214, 82%, 58%)" stroke-width="2" />
              <ellipse cx="188" cy="116" rx="12" ry="26" fill="hsl(210, 18%, 24%)" stroke="hsl(354, 78%, 58%)" stroke-width="2" />
              <text x="16" y="119" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="hsl(214, 88%, 72%)">L</text>
              <text x="197" y="119" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="hsl(354, 88%, 74%)">R</text>

              <!-- Baş Çevresi ve Burun Yönü -->
              <polygon points="102,22 110,8 118,22" fill="hsl(210, 18%, 34%)" />
              <circle cx="110" cy="114" r="76" fill="hsl(210, 20%, 20%)" stroke="hsl(206, 20%, 42%)" stroke-width="2.2" />

              <!-- Elektrot Kablo Hatları (yerleştirildiyse) -->
              ${state.electrodesPlaced ? `
                <line x1="110" y1="68" x2="110" y2="206" stroke="rgba(248,250,252,0.45)" stroke-width="1.6" stroke-dasharray="3 2" />
                <line x1="110" y1="44" x2="92" y2="206" stroke="rgba(34,197,94,0.5)" stroke-width="1.6" stroke-dasharray="3 2" />
                <line x1="42" y1="126" x2="72" y2="206" stroke="rgba(59,130,246,0.6)" stroke-width="1.8" />
                <line x1="178" y1="126" x2="148" y2="206" stroke="rgba(239,68,68,0.6)" stroke-width="1.8" />
              ` : ''}

              <!-- Fpz (Alt Alın - Toprak) -->
              <g class="abr-electrode-node" data-clean-site="fpz">
                <circle cx="110" cy="46" r="11" fill="${state.sitesCleaned.fpz ? '#16a34a' : 'hsl(38, 85%, 45%)'}" stroke="#ffffff" stroke-width="${state.electrodesPlaced ? 2.5 : 1.2}" />
                <text x="110" y="49.5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#fff">Fpz</text>
              </g>

              <!-- Cz / Fz (Yüksek Alın / Verteks - Aktif +) -->
              <g class="abr-electrode-node" data-clean-site="cz">
                <circle cx="110" cy="84" r="12" fill="${state.sitesCleaned.cz ? '#f8fafc' : 'hsl(38, 85%, 45%)'}" stroke="#dc2626" stroke-width="2.6" />
                <text x="110" y="87.5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#0f172a">Cz+</text>
              </g>

              <!-- M1 (Sol Mastoid - Mavi) -->
              <g class="abr-electrode-node" data-clean-site="m1">
                <circle cx="44" cy="126" r="11" fill="${state.sitesCleaned.m1 ? 'hsl(214, 82%, 48%)' : 'hsl(38, 85%, 45%)'}" stroke="#ffffff" stroke-width="${state.electrodesPlaced ? 2.4 : 1.2}" />
                <text x="44" y="129.5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#fff">M1</text>
              </g>

              <!-- M2 (Sağ Mastoid - Kırmızı) -->
              <g class="abr-electrode-node" data-clean-site="m2">
                <circle cx="176" cy="126" r="11" fill="${state.sitesCleaned.m2 ? 'hsl(354, 76%, 48%)' : 'hsl(38, 85%, 45%)'}" stroke="#ffffff" stroke-width="${state.electrodesPlaced ? 2.4 : 1.2}" />
                <text x="176" y="129.5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#fff">M2</text>
              </g>
            </svg>
            <div class="abr-svg-caption">Noktalara tıklayarak tek tek de temizleyebilirsiniz</div>
          </div>

          <div class="abr-prep-controls">
            <div class="abr-prep-btn-row">
              <button type="button" class="btn ${allCleaned ? 'btn-subtle' : 'btn-primary'} btn-sm abr-prep-btn" id="abr-clean-skin-btn">
                <span>1. Nuprep Abraziv Jel ile Cilt Temizle</span>
                <span>${allCleaned ? '✓ Temizlendi' : 'Uygula'}</span>
              </button>
              <button type="button" class="btn ${state.electrodesPlaced ? 'btn-subtle' : 'btn-primary'} btn-sm abr-prep-btn" id="abr-place-elec-btn">
                <span>2. Ag/AgCl Elektrotları &amp; Kulaklığı Tak</span>
                <span>${state.electrodesPlaced ? '✓ Yerleştirildi' : 'Yerleştir'}</span>
              </button>
              <button type="button" class="btn btn-secondary btn-sm abr-prep-btn" id="abr-check-imp-btn">
                <span>3. Empedans Ölçümü (Impedance Test)</span>
                <span>kΩ Ölç</span>
              </button>
            </div>

            <div class="abr-site-legend">
              ${ELECTRODE_SITES.map((s) => `
                <div class="abr-site-pill" data-clean-site="${s.id}" title="${s.code} bölgesini temizle">
                  <span style="display:inline-flex; align-items:center; gap:0.35rem;">
                    <span class="abr-site-dot ${s.dotClass}"></span>
                    <strong>${s.code}</strong>
                  </span>
                  <span class="mono-readout" style="font-size:0.7rem; color:${state.sitesCleaned[s.id] ? 'var(--status-ok)' : 'var(--status-warn)'};">
                    ${state.sitesCleaned[s.id] ? 'Temiz' : 'Yağlı'}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Sağ: Canlı kΩ Empedans Monitörü & EEG Kas Artefakt Durumu -->
        <div class="abr-impedance-console">
          <div>
            <div class="abr-imp-header">
              <span class="abr-imp-title">ELEKTROT EMPEDANS METRE (HEDEF &lt; 5.0 kΩ)</span>
              <span class="mono-readout" style="font-size:0.72rem; color:${optimal ? 'hsl(156, 72%, 66%)' : 'hsl(38, 92%, 68%)'};">
                Elektrotlar Arası Fark: ${state.electrodesPlaced ? maxDiff + ' kΩ' : 'Açık Devre'}
              </span>
            </div>

            <div class="abr-imp-meters" style="margin-top:0.55rem;">
              ${ELECTRODE_SITES.map((s) => {
                const val = state.impedances[s.id];
                const pct = Math.min(100, (val / 25) * 100);
                const statusCls = val <= 5 ? 'is-ok' : val <= 10 ? 'is-warn' : 'is-danger';
                return `
                  <div class="abr-imp-row">
                    <div class="abr-imp-row__top">
                      <span>${s.code} <small style="color:var(--console-muted);">(${s.role})</small></span>
                      <strong>${state.electrodesPlaced ? val.toFixed(1) + ' kΩ' : '>25 kΩ'}</strong>
                    </div>
                    <div class="abr-imp-bar-track">
                      <div class="abr-imp-bar-fill ${statusCls}" style="width:${pct}%;"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="abr-eeg-box">
            <div class="abr-eeg-toggle-row">
              <button type="button" class="instrument-btn ${state.eegCalm ? 'is-active' : ''}" id="abr-eeg-calm-btn">
                😴 Doğal Uyku / Sakin EEG (±8 µV)
              </button>
              <button type="button" class="instrument-btn ${!state.eegCalm ? 'is-active' : ''}" id="abr-eeg-noisy-btn">
                😣 Uyanık / Kas Artefaktı (±38 µV)
              </button>
            </div>
            <div class="abr-eeg-meter-wrap">
              <div class="abr-eeg-meter-labels">
                <span>CANLI EEG GÜRÜLTÜ &amp; ARTEFAKT REDDİ (±20 µV SINIRI)</span>
                <span>Anlık EEG: ±${eegUv} µV ${!state.eegCalm ? '(Yüksek Red!)' : '(Optimal)'}</span>
              </div>
              <div class="abr-eeg-track">
                <div class="abr-eeg-threshold-tick" title="±20 µV Artefakt Reddi Eşiği"></div>
                <div class="abr-eeg-fill ${!state.eegCalm ? 'is-rejecting' : ''}" style="width:${Math.min(100, (eegUv / 50) * 100)}%;"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    prepPanelEl.querySelector('#abr-clean-skin-btn').addEventListener('click', () => {
      state.sitesCleaned = { cz: true, fpz: true, m2: true, m1: true };
      renderPrepPanel();
      renderTopDeck();
    });

    prepPanelEl.querySelector('#abr-place-elec-btn').addEventListener('click', () => {
      state.electrodesPlaced = true;
      renderPrepPanel();
      renderTopDeck();
    });

    prepPanelEl.querySelector('#abr-check-imp-btn').addEventListener('click', () => {
      state.impedanceChecked = true;
      if (!state.electrodesPlaced) state.electrodesPlaced = true;
      renderPrepPanel();
      renderTopDeck();
    });

    prepPanelEl.querySelectorAll('[data-clean-site]').forEach((el) => {
      el.addEventListener('click', () => {
        const site = el.dataset.cleanSite;
        state.sitesCleaned[site] = true;
        renderPrepPanel();
        renderTopDeck();
      });
    });

    prepPanelEl.querySelector('#abr-eeg-calm-btn').addEventListener('click', () => {
      state.eegCalm = true;
      renderPrepPanel();
    });

    prepPanelEl.querySelector('#abr-eeg-noisy-btn').addEventListener('click', () => {
      state.eegCalm = false;
      renderPrepPanel();
    });
  }

  function startAcquisition({ instant = false } = {}) {
    stopActiveRecording();
    const patient = getActivePatient();
    const stim = STIMULUS_OPTIONS.find((s) => s.id === state.stimId) || STIMULUS_OPTIONS[0];

    // Kemik yolu maksimum 60 dB nHL sınırı
    const effectiveDb = state.transducer === 'bone' ? Math.min(65, state.dbnHL) : state.dbnHL;

    if (state.audioMonitor) {
      audioEngine.playABRStimulusTrain({
        dbnHL: effectiveDb,
        rate: state.rate,
        ear: state.ear,
        stimulusType: state.stimId === 'click' ? 'click' : 'toneburst',
        toneFreq: stim.freq,
        polarity: state.polarity,
        clampedTube: state.clampedTube,
        durationMs: instant ? 420 : 1200
      });
    }

    const { cleanSignal, truePeaks, hasResponse } = synthesizeABRWaveform({
      patient,
      ear: state.ear,
      transducer: state.transducer,
      stimId: state.stimId,
      polarity: state.polarity,
      dbnHL: effectiveDb,
      rate: state.rate,
      clampedTube: state.clampedTube,
      windowMs: state.windowMs
    });

    // Baz rezidüel gürültü vektörü (cilt temizlenmediyse veya hasta hareketliyse daha gürültülü!)
    const prepPenalty = isPrepOptimal() ? 1.0 : 2.9;
    const eegPenalty = state.eegCalm ? 1.0 : 2.4;
    const noiseSeed = new Float32Array(cleanSignal.length);
    for (let i = 0; i < noiseSeed.length; i++) {
      noiseSeed[i] = (Math.random() * 2 - 1) * 0.55 + Math.sin(i * 0.37) * 0.18;
    }

    const newTrace = {
      id: `tr-${traceSeq++}`,
      ear: state.ear,
      transducer: state.transducer,
      stimId: state.stimId,
      stimLabel: state.stimId === 'click' ? 'Click' : `${stim.freq}Hz`,
      polarity: state.polarity,
      clampedTube: state.clampedTube,
      dbnHL: effectiveDb,
      rate: state.rate,
      windowMs: state.windowMs,
      cleanSignal,
      noiseSeed,
      noiseFactor: prepPenalty * eegPenalty,
      sweeps: instant ? state.targetSweeps : 20,
      targetSweeps: state.targetSweeps,
      truePeaks,
      hasResponse,
      markers: {} // { I: ms, III: ms, V: ms, Vp: ms }
    };

    state.traces.unshift(newTrace);
    state.selectedTraceId = newTrace.id;

    if (instant) {
      state.currentSweeps = state.targetSweeps;
      state.rejectedSweeps = state.eegCalm ? 14 : 380;
      renderAll();
      return;
    }

    state.isRecording = true;
    state.currentSweeps = 20;
    state.rejectedSweeps = 0;
    renderConsoleColumn();
    renderDisplayColumn();

    const stepSweeps = () => {
      if (!state.isRecording) return;
      const increment = Math.round(state.targetSweeps / 42);
      state.currentSweeps = Math.min(state.targetSweeps, state.currentSweeps + increment);
      if (!state.eegCalm) state.rejectedSweeps += Math.round(increment * 0.28);
      else if (Math.random() < 0.25) state.rejectedSweeps += 1;

      newTrace.sweeps = state.currentSweeps;

      const progFill = displayColEl.querySelector('#abr-sweep-fill');
      const sweepTxt = displayColEl.querySelector('#abr-sweep-txt');
      const rejTxt = displayColEl.querySelector('#abr-rej-txt');
      if (progFill) progFill.style.width = `${(state.currentSweeps / state.targetSweeps) * 100}%`;
      if (sweepTxt) sweepTxt.textContent = `${state.currentSweeps} / ${state.targetSweeps} Sweep`;
      if (rejTxt) rejTxt.textContent = `Red: ${state.rejectedSweeps}`;

      drawOscilloscope();

      if (state.currentSweeps >= state.targetSweeps) {
        state.isRecording = false;
        state.animFrameId = null;
        renderAll();
      } else {
        state.animFrameId = requestAnimationFrame(stepSweeps);
      }
    };

    state.animFrameId = requestAnimationFrame(stepSweeps);
  }

  function getTraceCurrentWaveform(trace) {
    const out = new Float32Array(trace.cleanSignal.length);
    // 1 / sqrt(N) averajlama gürültü sönümlemesi! 2000 sweep'te ~0.035 µV temiz iz, 50 sweep'te kaba EEG dalgası
    const snrShrink = Math.sqrt(45 / Math.max(25, trace.sweeps)) * 0.16 * trace.noiseFactor;
    for (let i = 0; i < out.length; i++) {
      out[i] = trace.cleanSignal[i] + trace.noiseSeed[i] * snrShrink;
    }
    return out;
  }

  function renderConsoleColumn() {
    const maxDb = state.transducer === 'bone' ? 65 : 95;
    if (state.dbnHL > maxDb) state.dbnHL = maxDb;

    consoleColEl.innerHTML = `
      <div class="instrument-subpanel">
        <h3 class="abr-subpanel-title">
          <span>ADIM 2 · UYARAN &amp; KANAL PARAMETRELERİ</span>
          <span>CH-1 / CH-2</span>
        </h3>

        <div class="abr-control-group">
          <span class="abr-control-label">Test Kulağı (Stimulus Ear)</span>
          <div class="abr-btn-grid-2">
            <button type="button" class="instrument-btn is-right ${state.ear === 'right' ? 'is-active' : ''}" id="abr-ear-right-btn">
              ◯ Sağ Kulak (R)
            </button>
            <button type="button" class="instrument-btn is-left ${state.ear === 'left' ? 'is-active' : ''}" id="abr-ear-left-btn">
              ✕ Sol Kulak (L)
            </button>
          </div>
        </div>

        <div class="abr-control-group">
          <span class="abr-control-label">Transdüser</span>
          <div class="abr-btn-grid-2">
            <button type="button" class="instrument-btn ${state.transducer === 'insert' ? 'is-active' : ''}" id="abr-tr-insert-btn">
              ER-3A Insert
            </button>
            <button type="button" class="instrument-btn ${state.transducer === 'bone' ? 'is-active' : ''}" id="abr-tr-bone-btn">
              B-71 Kemik Yolu
            </button>
          </div>
        </div>

        <div class="abr-control-group">
          <label class="abr-control-label" for="abr-stim-select">Uyaran Tipi (Klik / Tone-Burst)</label>
          <select class="abr-console-select" id="abr-stim-select">
            ${STIMULUS_OPTIONS.map((s) => `
              <option value="${s.id}" ${state.stimId === s.id ? 'selected' : ''}>${s.label}</option>
            `).join('')}
          </select>
        </div>

        <div class="abr-control-group">
          <span class="abr-control-label">Polarite (ANSD / CM İçin Ayrı Kaydedin)</span>
          <div class="abr-btn-grid-3">
            <button type="button" class="instrument-btn ${state.polarity === 'rarefaction' ? 'is-active' : ''}" id="abr-pol-rare-btn">
              Rare (-)
            </button>
            <button type="button" class="instrument-btn ${state.polarity === 'condensation' ? 'is-active' : ''}" id="abr-pol-cond-btn">
              Cond (+)
            </button>
            <button type="button" class="instrument-btn ${state.polarity === 'alternating' ? 'is-active' : ''}" id="abr-pol-alt-btn">
              Alt (±)
            </button>
          </div>

          <label class="abr-clamp-toggle ${state.clampedTube ? 'is-clamped' : ''}" for="abr-clamp-checkbox">
            <input type="checkbox" id="abr-clamp-checkbox" ${state.clampedTube ? 'checked' : ''} />
            <span>Insert Hortumunu Kıskaçla (Clamp Tube · CM Kontrolü)</span>
          </label>
        </div>

        <div class="abr-control-group">
          <span class="abr-control-label">
            <span>Uyaran Şiddeti</span>
            <span>${state.transducer === 'bone' ? 'Max 65 dB (B-71)' : '10 – 95 dB nHL'}</span>
          </span>
          <div class="abr-intensity-box">
            <div class="abr-intensity-lcd">
              <span class="abr-intensity-val">${state.dbnHL}</span>
              <span class="abr-intensity-unit">dB nHL</span>
            </div>
            <input
              type="range"
              class="abr-intensity-slider"
              id="abr-db-slider"
              min="10"
              max="${maxDb}"
              step="5"
              value="${state.dbnHL}"
            />
            <div class="abr-btn-grid-4">
              <button type="button" class="instrument-btn" data-db-step="-10">-10</button>
              <button type="button" class="instrument-btn" data-db-step="-5">-5</button>
              <button type="button" class="instrument-btn" data-db-step="5">+5</button>
              <button type="button" class="instrument-btn" data-db-step="10">+10</button>
            </div>
          </div>
        </div>
      </div>

      <div class="instrument-subpanel">
        <h3 class="abr-subpanel-title">
          <span>HIZ, FİLTRE &amp; AVERAJLAMA</span>
          <span>${state.windowMs} ms</span>
        </h3>

        <div class="abr-control-group">
          <span class="abr-control-label">Uyaran Hızı (Rate / sn)</span>
          <div class="abr-btn-grid-4">
            ${[11.1, 21.1, 27.7, 77.1].map((r) => `
              <button type="button" class="instrument-btn ${state.rate === r ? 'is-active' : ''}" data-abr-rate="${r}">
                ${r}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="abr-filter-grid" style="margin-bottom:0.65rem;">
          <div>
            <label class="abr-control-label" for="abr-window-select">Zaman Penceresi</label>
            <select class="abr-console-select" id="abr-window-select">
              <option value="10" ${state.windowMs === 10 ? 'selected' : ''}>10 ms (Klik)</option>
              <option value="15" ${state.windowMs === 15 ? 'selected' : ''}>15 ms (Pediatrik/TB)</option>
              <option value="20" ${state.windowMs === 20 ? 'selected' : ''}>20 ms (500Hz TB)</option>
            </select>
          </div>
          <div>
            <label class="abr-control-label" for="abr-sweeps-select">Hedef Sweep</label>
            <select class="abr-console-select" id="abr-sweeps-select">
              <option value="1000" ${state.targetSweeps === 1000 ? 'selected' : ''}>1000 Sweep</option>
              <option value="2000" ${state.targetSweeps === 2000 ? 'selected' : ''}>2000 Sweep</option>
            </select>
          </div>
        </div>

        <label class="abr-clamp-toggle" for="abr-audio-mon-chk" style="margin-bottom:0.75rem;">
          <input type="checkbox" id="abr-audio-mon-chk" ${state.audioMonitor ? 'checked' : ''} />
          <span>🔊 Akustik Uyaran Sesi Monitörü Açık</span>
        </label>

        <div class="abr-acquire-actions">
          <button type="button" class="abr-btn-record ${state.isRecording ? 'is-recording' : ''}" id="abr-start-rec-btn">
            ${state.isRecording ? '⏹ Averajlamayı Durdur' : '▶ Kaydı Başlat (Canlı Averajlama)'}
          </button>
          <button type="button" class="instrument-btn abr-btn-fast" id="abr-instant-rec-btn" style="padding:0.55rem;">
            ⚡ Hızlı Tamamla (2000 Sweep Anında Kaydet)
          </button>
        </div>
      </div>
    `;

    consoleColEl.querySelector('#abr-ear-right-btn').addEventListener('click', () => {
      state.ear = 'right';
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-ear-left-btn').addEventListener('click', () => {
      state.ear = 'left';
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-tr-insert-btn').addEventListener('click', () => {
      state.transducer = 'insert';
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-tr-bone-btn').addEventListener('click', () => {
      state.transducer = 'bone';
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-stim-select').addEventListener('change', (e) => {
      state.stimId = e.target.value;
      if ((state.stimId === 'tb500' || state.stimId === 'tb1000') && state.windowMs < 15) {
        state.windowMs = 15;
      }
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-pol-rare-btn').addEventListener('click', () => {
      state.polarity = 'rarefaction';
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-pol-cond-btn').addEventListener('click', () => {
      state.polarity = 'condensation';
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-pol-alt-btn').addEventListener('click', () => {
      state.polarity = 'alternating';
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-clamp-checkbox').addEventListener('change', (e) => {
      state.clampedTube = e.target.checked;
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-db-slider').addEventListener('input', (e) => {
      state.dbnHL = Number(e.target.value);
      renderConsoleColumn();
    });
    consoleColEl.querySelectorAll('[data-db-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.dbStep);
        state.dbnHL = Math.max(10, Math.min(maxDb, state.dbnHL + delta));
        renderConsoleColumn();
      });
    });
    consoleColEl.querySelectorAll('[data-abr-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.rate = Number(btn.dataset.abrRate);
        renderConsoleColumn();
      });
    });
    consoleColEl.querySelector('#abr-window-select').addEventListener('change', (e) => {
      state.windowMs = Number(e.target.value);
      renderConsoleColumn();
      drawOscilloscope();
    });
    consoleColEl.querySelector('#abr-sweeps-select').addEventListener('change', (e) => {
      state.targetSweeps = Number(e.target.value);
      renderConsoleColumn();
    });
    consoleColEl.querySelector('#abr-audio-mon-chk').addEventListener('change', (e) => {
      state.audioMonitor = e.target.checked;
    });
    consoleColEl.querySelector('#abr-start-rec-btn').addEventListener('click', () => {
      if (state.isRecording) {
        stopActiveRecording();
        renderAll();
      } else {
        startAcquisition({ instant: false });
      }
    });
    consoleColEl.querySelector('#abr-instant-rec-btn').addEventListener('click', () => {
      startAcquisition({ instant: true });
    });
  }

  function getSelectedTrace() {
    return state.traces.find((t) => t.id === state.selectedTraceId) || state.traces[0] || null;
  }

  function computeInterpeakMetrics(trace) {
    if (!trace) return { i_iii: null, iii_v: null, i_v: null, it5: null };
    const m = trace.markers;
    const i_iii = typeof m.I === 'number' && typeof m.III === 'number' ? Number((m.III - m.I).toFixed(2)) : null;
    const iii_v = typeof m.III === 'number' && typeof m.V === 'number' ? Number((m.V - m.III).toFixed(2)) : null;
    const i_v = typeof m.I === 'number' && typeof m.V === 'number' ? Number((m.V - m.I).toFixed(2)) : null;

    // Karşı kulakta aynı şiddette (±5 dB) işaretlenmiş V. dalga varsa IT5 hesapla
    const oppTrace = state.traces.find(
      (t) => t.ear !== trace.ear && Math.abs(t.dbnHL - trace.dbnHL) <= 5 && typeof t.markers.V === 'number'
    );
    const it5 =
      typeof m.V === 'number' && oppTrace
        ? Number(Math.abs(m.V - oppTrace.markers.V).toFixed(2))
        : null;

    return { i_iii, iii_v, i_v, it5 };
  }

  function renderDisplayColumn() {
    const sel = getSelectedTrace();
    const metrics = computeInterpeakMetrics(sel);

    displayColEl.innerHTML = `
      <div class="abr-scope-topbar">
        <div class="abr-sweep-telemetry">
          <div class="abr-sweep-progress-wrap">
            <div class="abr-sweep-progress-bar">
              <div class="abr-sweep-progress-fill" id="abr-sweep-fill" style="width:${sel ? (sel.sweeps / sel.targetSweeps) * 100 : 0}%;"></div>
            </div>
            <span id="abr-sweep-txt">${sel ? `${sel.sweeps} / ${sel.targetSweeps} Sweep` : 'Kayıt Bekleniyor'}</span>
          </div>
          <span id="abr-rej-txt" style="color:var(--console-muted);">Red: ${state.rejectedSweeps}</span>
          <span style="color:hsl(156, 72%, 68%);">Fsp SNR: ${sel && sel.hasResponse ? '> 3.4 (Geçerli)' : sel ? '1.05 (Düşük)' : '—'}</span>
        </div>

        <div class="abr-scope-view-btns">
          <button
            type="button"
            class="instrument-btn ${!state.overlayPolarityMode ? 'is-active' : ''}"
            id="abr-view-waterfall-btn"
          >
            Şelale (Waterfall) Dizilim
          </button>
          <button
            type="button"
            class="instrument-btn ${state.overlayPolarityMode ? 'is-active' : ''}"
            id="abr-view-overlay-btn"
            title="Rarefaction ve Condensation kayıtlarını aynı eksende üst üste çakıştırır (ANSD CM tespiti)"
          >
            R / C Üst Üste Çakıştır (CM)
          </button>
        </div>
      </div>

      <!-- Osiloskop Ekranı -->
      <div class="abr-scope-screen">
        <canvas class="abr-oscilloscope-canvas" id="abr-scope-canvas" width="840" height="420"></canvas>
        <div class="abr-trace-strip">
          ${state.traces.length === 0 ? `
            <span style="font-size:0.76rem; color:var(--console-muted);">
              Henüz kayıtlı trase yok — Sol panelden şiddet seçip "Kaydı Başlat" veya "Hızlı Tamamla" düğmesine basın.
            </span>
          ` : state.traces.map((tr) => {
            const polShort = tr.polarity === 'rarefaction' ? 'R(-)' : tr.polarity === 'condensation' ? 'C(+)' : 'Alt(±)';
            const trShort = tr.transducer === 'bone' ? 'KY' : 'HY';
            return `
              <button
                type="button"
                class="abr-trace-chip ${tr.ear === 'right' ? 'abr-trace-chip--right' : 'abr-trace-chip--left'} ${sel && sel.id === tr.id ? 'is-selected' : ''}"
                data-select-trace="${tr.id}"
              >
                <span>${tr.ear === 'right' ? 'R' : 'L'}·${tr.dbnHL}dB·${tr.stimLabel}·${polShort}${tr.clampedTube ? '·[KISKAÇ]' : `·${trShort}`}</span>
                ${typeof tr.markers.V === 'number' ? `<strong style="color:hsl(166,78%,72%);">V:${tr.markers.V}</strong>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Dalga Kürsör İşaretleme Araç Çubuğu -->
      <div class="abr-cursor-toolbar">
        <div class="abr-cursor-group">
          <span class="abr-cursor-label">AKTİF DALGA KÜRSÖRÜ:</span>
          ${['I', 'II', 'III', 'IV', 'V', 'Vp'].map((mk) => `
            <button
              type="button"
              class="instrument-btn abr-marker-btn ${state.activeMarkerTool === mk ? 'is-active' : ''}"
              data-marker-tool="${mk}"
            >
              ${mk === 'Vp' ? "V'" : mk}
            </button>
          `).join('')}
        </div>

        <div class="abr-cursor-group">
          <button type="button" class="instrument-btn is-active" id="abr-automark-btn" ${!sel ? 'disabled' : ''}>
            ✨ Seçili Traseyi Oto-İşaretle
          </button>
          <button type="button" class="instrument-btn" id="abr-clear-markers-btn" ${!sel ? 'disabled' : ''}>
            Kürsörleri Sil
          </button>
        </div>

        <div class="abr-cursor-hint">
          <strong>İşaretleme Kılavuzu:</strong> Yukarıdan dalga numarasını (<strong>I, III, V</strong>) seçip doğrudan osiloskop üzerindeki dalga tepesine tıklayın veya <em>"Seçili Traseyi Oto-İşaretle"</em> asistanını kullanın.
        </div>
      </div>

      <!-- Alt Analitik Izgara: İnterpik Latans Kartları + Tablo & Latans-Şiddet (L-I) Grafiği -->
      <div class="abr-analytics-grid">
        <div class="instrument-subpanel">
          <h4 class="abr-subpanel-title">
            <span>MUTLAK &amp; İNTERPİK LATANS ANALİZİ (SEÇİLİ TRASE)</span>
            <span>${sel ? `${sel.ear === 'right' ? 'SAĞ' : 'SOL'} ${sel.dbnHL} dB` : '—'}</span>
          </h4>

          <div class="abr-metrics-cards">
            <div class="abr-metric-box">
              <span class="abr-metric-box__lbl">I–III İnterpik</span>
              <span class="abr-metric-box__val">${metrics.i_iii !== null ? metrics.i_iii + ' ms' : '—'}</span>
              ${metrics.i_iii !== null ? `
                <span class="abr-metric-box__badge ${metrics.i_iii <= 2.45 ? 'abr-metric-box__badge--ok' : 'abr-metric-box__badge--warn'}">
                  ${metrics.i_iii <= 2.45 ? 'Normal (≤2.45)' : 'Uzamış!'}
                </span>
              ` : ''}
            </div>

            <div class="abr-metric-box">
              <span class="abr-metric-box__lbl">III–V İnterpik</span>
              <span class="abr-metric-box__val">${metrics.iii_v !== null ? metrics.iii_v + ' ms' : '—'}</span>
              ${metrics.iii_v !== null ? `
                <span class="abr-metric-box__badge ${metrics.iii_v <= 2.25 ? 'abr-metric-box__badge--ok' : 'abr-metric-box__badge--warn'}">
                  ${metrics.iii_v <= 2.25 ? 'Normal (≤2.25)' : 'Uzamış!'}
                </span>
              ` : ''}
            </div>

            <div class="abr-metric-box">
              <span class="abr-metric-box__lbl">I–V İnterpik</span>
              <span class="abr-metric-box__val">${metrics.i_v !== null ? metrics.i_v + ' ms' : '—'}</span>
              ${metrics.i_v !== null ? `
                <span class="abr-metric-box__badge ${metrics.i_v <= 4.45 ? 'abr-metric-box__badge--ok' : 'abr-metric-box__badge--warn'}">
                  ${metrics.i_v <= 4.45 ? 'Normal (≤4.45)' : 'Retrokoklear!'}
                </span>
              ` : ''}
            </div>

            <div class="abr-metric-box">
              <span class="abr-metric-box__lbl">IT5 (R–L Farkı)</span>
              <span class="abr-metric-box__val">${metrics.it5 !== null ? metrics.it5 + ' ms' : '—'}</span>
              ${metrics.it5 !== null ? `
                <span class="abr-metric-box__badge ${metrics.it5 <= 0.35 ? 'abr-metric-box__badge--ok' : 'abr-metric-box__badge--warn'}">
                  ${metrics.it5 <= 0.35 ? 'Simetrik' : 'Asimetrik (>0.35)'}
                </span>
              ` : ''}
            </div>
          </div>

          <div class="abr-console-table-wrap">
            <table class="abr-console-table">
              <thead>
                <tr>
                  <th>Trase</th>
                  <th>Polarite</th>
                  <th>I (ms)</th>
                  <th>III (ms)</th>
                  <th>V (ms)</th>
                  <th>I–V (ms)</th>
                </tr>
              </thead>
              <tbody>
                ${state.traces.length === 0 ? `
                  <tr><td colspan="6" style="color:var(--console-muted); text-align:center;">Kayıtlı ölçüm bulunmuyor</td></tr>
                ` : state.traces.map((tr) => {
                  const iv = typeof tr.markers.I === 'number' && typeof tr.markers.V === 'number'
                    ? (tr.markers.V - tr.markers.I).toFixed(2)
                    : '—';
                  return `
                    <tr class="${sel && sel.id === tr.id ? 'is-active-row' : ''}" data-select-trace="${tr.id}" style="cursor:pointer;">
                      <td style="color:${tr.ear === 'right' ? 'hsl(354,88%,74%)' : 'hsl(214,90%,76%)'}; font-weight:700;">
                        ${tr.ear === 'right' ? 'R' : 'L'} ${tr.dbnHL} dB (${tr.transducer === 'bone' ? 'KY' : tr.stimLabel})
                      </td>
                      <td>${tr.clampedTube ? 'Kıskaçlı' : tr.polarity.slice(0, 4)}</td>
                      <td>${tr.markers.I ?? '—'}</td>
                      <td>${tr.markers.III ?? '—'}</td>
                      <td><strong>${tr.markers.V ?? '—'}</strong></td>
                      <td>${iv}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Sağ: Latans-Şiddet (L-I) Fonksiyon Grafiği -->
        <div class="instrument-subpanel">
          <h4 class="abr-subpanel-title">
            <span>V. DALGA LATANS – ŞİDDET (L–I) FONKSİYONU</span>
            <span>Norm Koridoru</span>
          </h4>
          <div class="abr-li-canvas-wrap">
            <canvas class="abr-li-canvas" id="abr-li-canvas" width="380" height="235"></canvas>
          </div>
          <div class="abr-li-legend">
            <span>■ Gri-Turkuaz Bant: Normal V. Dalga Koridoru</span>
            <span><strong style="color:hsl(354,85%,72%);">● Sağ V</strong> · <strong style="color:hsl(214,88%,74%);">● Sol V</strong></span>
          </div>
        </div>
      </div>
    `;

    displayColEl.querySelector('#abr-view-waterfall-btn').addEventListener('click', () => {
      state.overlayPolarityMode = false;
      renderDisplayColumn();
    });
    displayColEl.querySelector('#abr-view-overlay-btn').addEventListener('click', () => {
      state.overlayPolarityMode = true;
      renderDisplayColumn();
    });

    displayColEl.querySelectorAll('[data-select-trace]').forEach((el) => {
      el.addEventListener('click', () => {
        state.selectedTraceId = el.dataset.selectTrace;
        renderDisplayColumn();
      });
    });

    displayColEl.querySelectorAll('[data-marker-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeMarkerTool = btn.dataset.markerTool;
        renderDisplayColumn();
      });
    });

    const autoBtn = displayColEl.querySelector('#abr-automark-btn');
    if (autoBtn) {
      autoBtn.addEventListener('click', () => {
        const active = getSelectedTrace();
        if (!active) return;
        if (active.hasResponse && Object.keys(active.truePeaks).length > 0) {
          active.markers = { ...active.truePeaks };
        }
        renderDisplayColumn();
        renderTopDeck();
      });
    }

    const clearMkBtn = displayColEl.querySelector('#abr-clear-markers-btn');
    if (clearMkBtn) {
      clearMkBtn.addEventListener('click', () => {
        const active = getSelectedTrace();
        if (!active) return;
        active.markers = {};
        renderDisplayColumn();
      });
    }

    const scopeCanvas = displayColEl.querySelector('#abr-scope-canvas');
    scopeCanvas.addEventListener('click', (ev) => {
      const active = getSelectedTrace();
      if (!active) return;
      const rect = scopeCanvas.getBoundingClientRect();
      const relX = (ev.clientX - rect.left) / rect.width;
      const padL = 56 / 840;
      const padR = 24 / 840;
      const plotFrac = (relX - padL) / (1 - padL - padR);
      if (plotFrac < 0 || plotFrac > 1) return;
      const clickedMs = Number((plotFrac * state.windowMs).toFixed(2));
      active.markers[state.activeMarkerTool] = clickedMs;
      renderDisplayColumn();
      renderTopDeck();
    });

    drawOscilloscope();
    drawLatencyIntensityGraph();
  }

  function drawOscilloscope() {
    const canvas = displayColEl.querySelector('#abr-scope-canvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const W = 840;
    const H = 420;
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'hsl(206, 34%, 8%)';
    ctx.fillRect(0, 0, W, H);

    const pad = { l: 56, r: 24, t: 26, b: 34 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const winMs = state.windowMs;
    const xForMs = (ms) => pad.l + (ms / winMs) * pw;

    // 1. Dikey 1 ms osiloskop ızgarası
    for (let ms = 0; ms <= winMs; ms += 1) {
      const x = xForMs(ms);
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + ph);
      ctx.strokeStyle = ms % 5 === 0 ? 'rgba(120, 175, 195, 0.24)' : 'rgba(120, 175, 195, 0.10)';
      ctx.lineWidth = ms % 5 === 0 ? 1.2 : 0.8;
      ctx.stroke();

      ctx.fillStyle = 'hsl(206, 18%, 68%)';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${ms} ms`, x, H - 11);
    }

    // Yatay referans çizgileri
    for (let r = 0; r <= 6; r++) {
      const y = pad.t + (r / 6) * ph;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + pw, y);
      ctx.strokeStyle = 'rgba(120, 175, 195, 0.09)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // 0.25 µV Kalibrasyon Ölçek Çubuğu
    ctx.strokeStyle = 'hsl(186, 72%, 62%)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W - 44, pad.t + 12);
    ctx.lineTo(W - 44, pad.t + 46);
    ctx.stroke();
    ctx.fillStyle = 'hsl(186, 72%, 68%)';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('0.3 µV', W - 49, pad.t + 32);

    if (state.traces.length === 0) {
      ctx.fillStyle = 'rgba(180, 205, 220, 0.55)';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Kayıt başlatıldığında BERA / ABR dalga formları bu ekranda gerçek zamanlı averajlanır.', pad.l + pw / 2, pad.t + ph / 2);
      return;
    }

    // Traseleri şiddete göre yukarıdan aşağıya sırala (90 dB üstte, 20 dB altta)
    const ordered = [...state.traces].sort((a, b) => b.dbnHL - a.dbnHL);
    const sel = getSelectedTrace();
    const ampPx = state.overlayPolarityMode ? 115 : Math.min(82, Math.max(40, ph / (ordered.length + 1) * 1.35));

    ordered.forEach((tr, idx) => {
      const baseY = state.overlayPolarityMode
        ? pad.t + ph * 0.5
        : pad.t + ((idx + 0.65) / Math.max(1, ordered.length)) * ph;

      const wave = getTraceCurrentWaveform(tr);
      const dt = tr.windowMs / (wave.length - 1);
      const isSelected = sel && sel.id === tr.id;

      // Taban çizgisi ve etiket
      ctx.beginPath();
      ctx.moveTo(pad.l, baseY);
      ctx.lineTo(pad.l + pw, baseY);
      ctx.strokeStyle = isSelected ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      const earColor =
        tr.ear === 'right'
          ? (tr.polarity === 'condensation' ? 'hsl(26, 92%, 62%)' : 'hsl(354, 86%, 62%)')
          : (tr.polarity === 'condensation' ? 'hsl(186, 86%, 56%)' : 'hsl(212, 92%, 64%)');

      ctx.fillStyle = earColor;
      ctx.font = `${isSelected ? '700' : '600'} 10px "JetBrains Mono", monospace`;
      ctx.textAlign = 'right';
      const labelY = state.overlayPolarityMode ? pad.t + 18 + idx * 15 : baseY + 3;
      ctx.fillText(`${tr.ear === 'right' ? 'R' : 'L'} ${tr.dbnHL}`, pad.l - 7, labelY);

      // Dalga çizimi
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < wave.length; i++) {
        const ms = i * dt;
        if (ms > winMs) break;
        const x = xForMs(ms);
        const y = baseY - wave[i] * ampPx;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = earColor;
      ctx.lineWidth = isSelected ? 2.5 : 1.65;
      ctx.stroke();

      // İşaretlenmiş Dalga Kürsörleri (I, II, III, IV, V, V')
      Object.entries(tr.markers).forEach(([mk, latMs]) => {
        if (typeof latMs !== 'number' || latMs > winMs) return;
        const sampleIdx = Math.min(wave.length - 1, Math.max(0, Math.round(latMs / dt)));
        const mx = xForMs(latMs);
        const my = baseY - wave[sampleIdx] * ampPx;

        ctx.beginPath();
        ctx.moveTo(mx, my - 11);
        ctx.lineTo(mx, my + 11);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(mx, my, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = mk === 'V' ? 'hsl(162, 84%, 55%)' : '#ffffff';
        ctx.fill();

        ctx.fillStyle = mk === 'V' ? 'hsl(162, 88%, 74%)' : '#ffffff';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(mk === 'Vp' ? "V'" : mk, mx, mk === 'Vp' ? my + 18 : my - 13);
      });
    });
  }

  function drawLatencyIntensityGraph() {
    const canvas = displayColEl.querySelector('#abr-li-canvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const W = 380;
    const H = 235;
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'hsl(206, 34%, 8%)';
    ctx.fillRect(0, 0, W, H);

    const pad = { l: 42, r: 16, t: 18, b: 30 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const xForDb = (db) => pad.l + ((db - 10) / 85) * pw; // 10..95 dB nHL
    const yForMs = (ms) => pad.t + ((9.5 - ms) / 5.0) * ph; // 4.5..9.5 ms (yukarıda uzun latans!)

    // Izgara
    [20, 40, 60, 80].forEach((db) => {
      const x = xForDb(db);
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + ph);
      ctx.strokeStyle = 'rgba(120, 175, 195, 0.14)';
      ctx.stroke();
      ctx.fillStyle = 'hsl(206, 16%, 66%)';
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${db}dB`, x, H - 9);
    });

    [5, 6, 7, 8, 9].forEach((ms) => {
      const y = yForMs(ms);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + pw, y);
      ctx.strokeStyle = 'rgba(120, 175, 195, 0.14)';
      ctx.stroke();
      ctx.fillStyle = 'hsl(206, 16%, 66%)';
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${ms}ms`, pad.l - 5, y + 3);
    });

    // Normal V. Dalga Latans-Şiddet Gölgeli Koridoru
    const normPts = [15, 30, 50, 70, 90];
    ctx.beginPath();
    normPts.forEach((db, i) => {
      const upper = 5.95 + (80 - db) * 0.036;
      const x = xForDb(db);
      const y = yForMs(upper);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    [...normPts].reverse().forEach((db) => {
      const lower = 5.25 + (80 - db) * 0.032;
      ctx.lineTo(xForDb(db), yForMs(lower));
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(34, 184, 207, 0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 184, 207, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Öğrencinin işaretlediği V. dalga noktaları
    ['right', 'left'].forEach((ear) => {
      const pts = state.traces
        .filter((t) => t.ear === ear && t.transducer === 'insert' && typeof t.markers.V === 'number')
        .sort((a, b) => a.dbnHL - b.dbnHL);

      const col = ear === 'right' ? 'hsl(354, 86%, 62%)' : 'hsl(212, 92%, 64%)';
      if (pts.length > 1) {
        ctx.beginPath();
        pts.forEach((p, idx) => {
          const px = xForDb(p.dbnHL);
          const py = yForMs(Math.min(9.4, Math.max(4.6, p.markers.V)));
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      pts.forEach((p) => {
        const px = xForDb(p.dbnHL);
        const py = yForMs(Math.min(9.4, Math.max(4.6, p.markers.V)));
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      });
    });
  }

  function evaluateClinicalReport() {
    const patient = getActivePatient();
    const checks = [];
    let score = 0;

    // 1. Cilt temizliği ve empedans (20 puan)
    if (isPrepOptimal()) {
      score += 20;
      checks.push({ status: 'pass', text: 'Cilt temizliği ve elektrot empedansları (<5 kΩ, dengeli montaj) klinik standartta hazırlandı (+20p).' });
    } else {
      checks.push({ status: 'warn', text: 'Kayıt öncesi tüm elektrot bölgeleri temizlenip empedans <5 kΩ düzeyine indirilmelidir (0/20p).' });
    }

    // 2. Yeterli trase ve özel protokol kontrolü (25 puan)
    if (patient.expectedDiagnosis === 'ansd') {
      const hasRare = state.traces.some((t) => t.polarity === 'rarefaction' && !t.clampedTube);
      const hasCond = state.traces.some((t) => t.polarity === 'condensation' && !t.clampedTube);
      const hasClamp = state.traces.some((t) => t.clampedTube);
      if (hasRare && hasCond && hasClamp) {
        score += 25;
        checks.push({ status: 'pass', text: 'ANSD protokolü eksiksiz uygulandı: Rarefaction, Condensation ve Insert Hortum Kıskaçlama (CM kontrolü) kaydedildi (+25p).' });
      } else if (hasRare && hasCond) {
        score += 15;
        checks.push({ status: 'warn', text: 'Rarefaction ve Condensation ayrı kaydedildi ancak elektromanyetik artefaktı dışlamak için "Insert Hortumunu Kıskaçla" kontrol kaydı da alınmalıdır (+15/25p).' });
      } else {
        checks.push({ status: 'fail', text: 'ANSD şüphesinde yüksek şiddette Rarefaction (-) ve Condensation (+) ayrı kaydedilmeli ve tüp kıskaçlama kontrolü yapılmalıdır (0/25p).' });
      }
    } else {
      const markedCount = state.traces.filter((t) => typeof t.markers.V === 'number').length;
      if (state.traces.length >= 2 && markedCount >= 1) {
        score += 25;
        checks.push({ status: 'pass', text: `${state.traces.length} farklı trase kaydedildi ve tanısal dalga kürsör işaretlemesi yapıldı (+25p).` });
      } else {
        score += state.traces.length >= 1 ? 10 : 0;
        checks.push({ status: 'warn', text: 'Eşik ve L–I analizi için en az 2 farklı şiddet/kulak trasesi kaydedip V. dalga kürsörünü işaretlemeniz önerilir.' });
      }
    }

    // 3. Eşik tahmini doğruluğu (25 puan)
    const trueR = patient.ears.right.thresholdAC;
    const trueL = patient.ears.left.thresholdAC;
    const userR = state.reportRightThresh === 'NR' ? 110 : Number(state.reportRightThresh);
    const userL = state.reportLeftThresh === 'NR' ? 110 : Number(state.reportLeftThresh);
    const rOk = Math.abs(userR - trueR) <= 10;
    const lOk = Math.abs(userL - trueL) <= 10;

    if (rOk && lOk) {
      score += 25;
      checks.push({ status: 'pass', text: `Sağ ve Sol elektrofizyolojik eşik tahminleriniz gerçek değerlerle (±10 dB tolerans) tam uyumlu (+25p).` });
    } else {
      if (rOk || lOk) score += 12;
      const fmtT = (v) => (v >= 105 ? 'Yanıt Yok (NR)' : `${v} dB nHL`);
      checks.push({ status: 'warn', text: `Gerçek Klik ABR eşikleri → Sağ: ${fmtT(trueR)}, Sol: ${fmtT(trueL)}. Eşik çevresinde 10 dB indir / 5 dB artır adımlarıyla V. dalgayı takip edin.` });
    }

    // 4. Klinik patoloji yorumu (30 puan)
    if (state.reportDiagnosis === patient.expectedDiagnosis) {
      score += 30;
      checks.push({ status: 'pass', text: `Klinik elektrofizyolojik yorumunuz (${patient.tag}) tamamen doğru (+30p)!` });
    } else {
      checks.push({ status: 'fail', text: `Seçilen tanı vaka bulgularıyla uyuşmuyor. Beklenen klinik tablo: ${patient.tag} (0/30p).` });
    }

    state.evaluationResult = { score, checks };
    renderReportPanel();
    renderTopDeck();
  }

  function renderReportPanel() {
    const threshOpts = ['15', '20', '30', '40', '45', '50', '60', '70', '80', '90', 'NR'];

    reportPanelEl.innerHTML = `
      <div class="clinical-panel__title">
        <span>Adım 4: Elektrofizyolojik Eşik &amp; Klinik BERA Raporu Doğrulama</span>
        <span class="status-badge status-badge--ok">Klinik Değerlendirme</span>
      </div>

      <div class="abr-report-grid">
        <div>
          <div class="abr-report-form-row">
            <div class="abr-ear-select-card abr-ear-select-card--right">
              <label class="form-label" for="abr-rep-r-sel" style="color:var(--ear-right);">◯ Sağ Kulak Tahmini ABR Eşiği</label>
              <select class="form-select" id="abr-rep-r-sel">
                ${threshOpts.map((o) => `
                  <option value="${o}" ${state.reportRightThresh === o ? 'selected' : ''}>
                    ${o === 'NR' ? 'Yanıt Yok (90 dB nHL NR)' : `${o} dB nHL`}
                  </option>
                `).join('')}
              </select>
            </div>

            <div class="abr-ear-select-card abr-ear-select-card--left">
              <label class="form-label" for="abr-rep-l-sel" style="color:var(--ear-left);">✕ Sol Kulak Tahmini ABR Eşiği</label>
              <select class="form-select" id="abr-rep-l-sel">
                ${threshOpts.map((o) => `
                  <option value="${o}" ${state.reportLeftThresh === o ? 'selected' : ''}>
                    ${o === 'NR' ? 'Yanıt Yok (90 dB nHL NR)' : `${o} dB nHL`}
                  </option>
                `).join('')}
              </select>
            </div>
          </div>

          <div style="margin-bottom:0.85rem;">
            <label class="form-label" for="abr-rep-dx-sel">Elektrofizyolojik Ön Tanı / Patoloji Lokalizasyonu</label>
            <select class="form-select" id="abr-rep-dx-sel">
              <option value="normal" ${state.reportDiagnosis === 'normal' ? 'selected' : ''}>Bilateral Normal Elektrofizyolojik Bulgular</option>
              <option value="cochlear" ${state.reportDiagnosis === 'cochlear' ? 'selected' : ''}>Koklear (Sensörinöral) İşitme Kaybı — Normal I–V İnterpik</option>
              <option value="conductive" ${state.reportDiagnosis === 'conductive' ? 'selected' : ''}>İletim Tipi Patoloji — Paralel Uzamış Mutlak Latanslar &amp; Normal I–V</option>
              <option value="retrocochlear" ${state.reportDiagnosis === 'retrocochlear' ? 'selected' : ''}>Retrokoklear Patoloji Şüphesi (8. Sinir / Uzamış I–V &amp; IT5)</option>
              <option value="ansd" ${state.reportDiagnosis === 'ansd' ? 'selected' : ''}>İşitsel Nöropati Spektrum Bozukluğu (ANSD — Nöral ABR Yok, CM +)</option>
            </select>
          </div>

          <div>
            <label class="form-label" for="abr-rep-notes">Odyolog Klinik Rapor Notu (Opsiyonel)</label>
            <textarea
              class="abr-report-textarea"
              id="abr-rep-notes"
              placeholder="Ör: 80 dB nHL Klik uyaranda sağda I–V interpik latansı 4.96 ms uzamış olup kontrastlı İAK MRG ile KBB konsültasyonu önerilir..."
            >${state.reportNotes}</textarea>
          </div>

          <div class="abr-report-actions">
            <button type="button" class="btn btn-primary" id="abr-verify-report-btn">
              ✓ Klinik Raporu Doğrula &amp; Puanla
            </button>
          </div>
        </div>

        <div class="abr-eval-box">
          ${state.evaluationResult ? `
            <div class="abr-eval-score-banner">
              <div>
                <span class="section-kicker" style="margin:0;">KLİNİK SİMÜLASYON PUANI</span>
                <strong style="font-size:0.95rem;">Odyolojik Protokol &amp; Tanı Doğruluğu</strong>
              </div>
              <span class="abr-eval-score-num">${state.evaluationResult.score} / 100</span>
            </div>

            <ul class="abr-eval-checklist" style="gap:0.55rem;">
              ${state.evaluationResult.checks.map((c) => `
                <li class="abr-eval-item abr-eval-item--${c.status}" style="padding:0.65rem 0.8rem; border-radius:var(--radius-xs); font-size:0.83rem; background:var(--bg-surface); border:1px solid var(--border-subtle); border-left:4px solid ${c.status === 'pass' ? 'var(--status-ok)' : c.status === 'warn' ? 'var(--status-warn)' : 'var(--status-danger)'};">
                  ${c.text}
                </li>
              `).join('')}
            </ul>
          ` : `
            <div style="padding:1.25rem; text-align:center; color:var(--text-secondary); font-size:0.88rem;">
              <strong>Henüz Rapor Doğrulaması Yapılmadı</strong>
              <p style="margin:0.5rem 0 0;">
                Elektrot empedanslarını hazırlayıp yüksek şiddet (80 dB nHL) ve eşik çevresi traselerinizi kaydettikten sonra
                sol taraftan eşik ve patoloji kararınızı seçerek <strong>"Klinik Raporu Doğrula"</strong> düğmesine basın.
              </p>
            </div>
          `}
        </div>
      </div>
    `;

    reportPanelEl.querySelector('#abr-rep-r-sel').addEventListener('change', (e) => {
      state.reportRightThresh = e.target.value;
    });
    reportPanelEl.querySelector('#abr-rep-l-sel').addEventListener('change', (e) => {
      state.reportLeftThresh = e.target.value;
    });
    reportPanelEl.querySelector('#abr-rep-dx-sel').addEventListener('change', (e) => {
      state.reportDiagnosis = e.target.value;
    });
    reportPanelEl.querySelector('#abr-rep-notes').addEventListener('input', (e) => {
      state.reportNotes = e.target.value;
    });
    reportPanelEl.querySelector('#abr-verify-report-btn').addEventListener('click', evaluateClinicalReport);
  }

  function renderAll() {
    renderTopDeck();
    renderPrepPanel();
    renderConsoleColumn();
    renderDisplayColumn();
    renderReportPanel();
  }

  renderAll();
}
