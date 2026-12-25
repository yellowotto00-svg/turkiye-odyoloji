/**
 * Türkiye Odyoloji — 2 Kanallı Klinik Odyometri Cihazı & Tuş Öğrenme Simülatörü
 * AC40 / Astera2 tarzı çift kanallı konsol, etkileşimli Tuş Öğrenme Rehberi,
 * gerçek zamanlı Çapraz İşitme (Gölge Eğrisi), İnteraural Atenüasyon, Oklüzyon Etkisi,
 * Hood Plato Maskelemesi ve tam ANSI S3.6 / ISO 8253 sembol çizimi.
 */

import { audioEngine } from '../audio-engine.js';

const AUD_FREQS = [250, 500, 1000, 2000, 4000, 8000];
const BC_FREQS = [250, 500, 1000, 2000, 4000];

const OCCLUSION_DB = { 250: 15, 500: 15, 1000: 10, 2000: 0, 4000: 0, 8000: 0 };

const BUTTON_GUIDE_ITEMS = [
  {
    key: 'ch1-ear',
    title: 'Kanal 1 Çıkış Kulağı Seçici (Right / Left)',
    en: 'CHANNEL 1 OUTPUT ROUTING · SAĞ (KIRMIZI) / SOL (MAVİ)',
    desc: 'Test uyaranının hangi kulağa gönderileceğini belirler. Klinik kural olarak hasta bir kulağının daha iyi duyduğunu belirtiyorsa teste daima DAHA İYİ DUYAN KULAKTAN başlanır.',
    clinical: '<strong>Klinik Protokol:</strong> Sağ kulak uluslararası standartta Kırmızı (O / △ / &lt; / [), Sol kulak Mavi (X / □ / &gt; / ]) ile kaydedilir. Kanal 1 hangi kulağa yönlendirilirse Kanal 2 maske gürültüsü otomatik olarak karşı kulağa yönlenir.'
  },
  {
    key: 'transducer',
    title: 'Transdüser Seçici (TDH-39, ER-3A Insert, B-71 Kemik)',
    en: 'TRANSDUCER SELECTOR · INTERAURAL ATTENUATION (IA)',
    desc: 'Hava yolu ölçümünde kulak üstü TDH-39 veya kanal içi sünger uçlu ER-3A Insert kulaklık; iç kulak koklear rezervini doğrudan ölçmek için mastoid çıkıntıya yerleştirilen B-71 Kemik Vibratör kullanılır.',
    clinical: '<strong>İnteraural Atenüasyon (IA):</strong> TDH-39 için min. <strong>40 dB</strong>, ER-3A Insert için <strong>60 dB</strong>, B-71 Kemik Yolu için <strong>0 dB</strong>’dir! Insert kulaklık gölge eğrisi riskini azaltır ve geniş maskeleme platosu sağlar.'
  },
  {
    key: 'stimulus',
    title: 'Uyaran Modülasyonu (Pure Tone, FM Warble, Pulsed)',
    en: 'STIMULUS TYPE · SAF SES / FM WARBLE / KESİKLİ TON',
    desc: 'Standart saf ses (Pure), frekans modülasyonlu (FM Warble ±%5) ve 2.5 Hz darbeli kesikli (Pulsed) uyaran seçenekleridir.',
    clinical: '<strong>Ne Zaman Kullanılır?</strong> Tinnitus (kulak çınlaması) olan hastalarda hasta kendi çınlamasıyla saf sesi karıştırabileceği için <strong>Pulsed (Kesikli)</strong> ton; serbest alan (hoparlör) ölçümlerinde duran dalgaları önlemek için <strong>FM Warble</strong> zorunludur.'
  },
  {
    key: 'ch1-dial',
    title: 'Kanal 1 Şiddet Kadranı (Attenuator Dial)',
    en: 'CH1 ATTENUATOR · -10 İLE 115 dB HL (5 dB ADIM)',
    desc: 'Test uyaranının şiddetini 5 dB HL adımlarla ayarlar. Fare tekerleği, +/- düğmeleri veya klavye Yukarı/Aşağı ok tuşlarıyla döndürülebilir.',
    clinical: '<strong>Hughson-Westlake Kuralı:</strong> Hasta sesi duyduğunda kadran <strong>10 dB azaltılır</strong>, duymadığında <strong>5 dB artırılır</strong>. Yükselen serilerde 3 denemenin en az 2’sinde yanıt alınan en düşük düzey eşik kabul edilir.'
  },
  {
    key: 'present-bar',
    title: 'Uyaran Ver Barı (Present / Interruptor Switch)',
    en: 'TONE PRESENT BAR · 1–2 SANİYE AKUSTİK SUNUM (SPACE)',
    desc: 'Dokunsal uyaran sunum anahtarıdır. Basıldığında veya klavyeden Boşluk (Space) tuşuna basıldığında seçili frekans ve şiddette uyaran hastaya gönderilir.',
    clinical: '<strong>Ritim Hatası Önlemi:</strong> Uyaran süresi 1–2 saniye tutulmalı, sunumlar arasındaki bekleme süresi ritmik olmamalıdır; aksi halde hasta ritme şartlanıp yalancı pozitif butona basabilir.'
  },
  {
    key: 'response-led',
    title: 'Hasta Yanıt Lambası (Patient Response LED)',
    en: 'PATIENT HANDSWITCH INDICATOR · FİZYOLOJİK YANIT',
    desc: 'Sessiz kabindeki hastanın el butonuna bastığını gösteren yeşil LED göstergedir. Sanal hasta sesi (doğrudan veya maskesiz çapraz işitmeyle!) algıladığında yanar.',
    clinical: '<strong>Dikkat:</strong> Maskesiz testte bu lambanın yanması her zaman test kulağının duyduğunu göstermez! Fark ≥ IA ise karşı sağlam koklea çapraz uyarılmış (Gölge Eğrisi) olabilir.'
  },
  {
    key: 'freq-ctrl',
    title: 'Frekans Seçici (250 Hz – 8000 Hz)',
    en: 'FREQUENCY SELECTOR · OKTAV TEST SIRASI',
    desc: 'Odyometrik test frekansını değiştirir. Kemik yolu vibratörü (B-71) fiziksel kalibrasyon gereği yalnızca 250–4000 Hz aralığında aktiftir.',
    clinical: '<strong>Standart Test Sırası:</strong> İnsan kulağının en güvenilir algıladığı <strong>1000 Hz</strong> ile başlanır; sırasıyla 2000 → 4000 → 8000 Hz taranır, 1000 Hz doğrulandıktan sonra 500 → 250 Hz ölçülür.'
  },
  {
    key: 'store-btn',
    title: 'Eşik Kaydet & Sembol Atama (Store / No Response)',
    en: 'STORE THRESHOLD · OTOMATİK ANSI / ISO SEMBOLOJİ',
    desc: 'Bulunan eşiği aktif kulak, transdüser ve Kanal 2 maske durumuna göre doğru klinik sembolle odyograma işler.',
    clinical: '<strong>Semboller:</strong> Maskesiz HY: Sağ <strong>O</strong>, Sol <strong>X</strong> · Maskeli HY: Sağ <strong>△</strong>, Sol <strong>□</strong> · Maskesiz KY: Sağ <strong>&lt;</strong>, Sol <strong>&gt;</strong> · Maskeli KY: Sağ <strong>[</strong>, Sol <strong>]</strong>.'
  },
  {
    key: 'ch2-mask',
    title: 'Kanal 2 Maskeleme Konsolu (NBN & Cont/Rev Maske)',
    en: 'CHANNEL 2 MASKING · DAR BANT GÜRÜLTÜ (dB EM)',
    desc: 'Çapraz işitmeyi önlemek için test edilmeyen karşı kulağa sürekli Dar Bant Gürültü (Narrow-Band Noise) gönderir. Saf ses ölçümünde NBN, konuşma odyometrisinde Speech Noise seçilir.',
    clinical: '<strong>Hood Plato Yöntemi:</strong> Başlangıç maskesi (Karşı HY + 15 dB + varsa KY Oklüzyon Etkisi) açılır. Karşı kulakta maske 5 dB artırıldıkça art arda 3 adımda (15 dB plato) test kulağı eşiği sabit kalıyorsa gerçek maskeli eşiğe ulaşılmıştır!'
  }
];

const VIRTUAL_PATIENTS = [
  {
    id: 'pat-unilateral',
    name: 'Hasta 1: Ahmet B. (34Y) — Sol İleri SNHL & Sağ Normal',
    tag: 'Gölge Eğrisi (Shadow Curve) & HY/KY Maskeleme Pratiği',
    story: 'Sol kulakta çocukluktan beri ileri işitme kaybı, sağ kulak tamamen normal. TDH-39 ile sol kulağı maskesiz ölçerseniz 50–55 dB’de yanıltıcı gölge eğrisi alırsınız! Kanal 2 NBN maskeleme ile gerçek sol eşikleri bulun.',
    // Gerçek koklear (KY) eşikler ve gerçek Hava-Kemik Aralıkları (ABG)
    ears: {
      right: {
        bc: { 250: 10, 500: 10, 1000: 10, 2000: 10, 4000: 15, 8000: 15 },
        abg: { 250: 0, 500: 0, 1000: 0, 2000: 0, 4000: 0, 8000: 0 }
      },
      left: {
        bc: { 250: 70, 500: 75, 1000: 80, 2000: 80, 4000: 85, 8000: 90 },
        abg: { 250: 0, 500: 0, 1000: 0, 2000: 0, 4000: 0, 8000: 0 }
      }
    }
  },
  {
    id: 'pat-otosclerosis',
    name: 'Hasta 2: Elif K. (39Y) — Sağ Otoskleroz (Carhart Çentiği)',
    tag: 'İletim Tipi Kayıp & Kemik Yolu Oklüzyonlu Plato Maskelemesi',
    story: 'Sağ kulakta ilerleyici işitme azlığı, otoskopi doğal, Tip As timpanogram. Sağda 35–40 dB hava-kemik aralığı ve 2000 Hz Carhart çentiği mevcut. Sağ kemik yolunu ölçerken sol kulağı oklüzyon etkisini dikkate alarak maskeleyin!',
    ears: {
      right: {
        bc: { 250: 10, 500: 10, 1000: 15, 2000: 25, 4000: 10, 8000: 15 },
        abg: { 250: 35, 500: 40, 1000: 35, 2000: 20, 4000: 30, 8000: 20 }
      },
      left: {
        bc: { 250: 10, 500: 10, 1000: 10, 2000: 10, 4000: 15, 8000: 15 },
        abg: { 250: 0, 500: 0, 1000: 0, 2000: 0, 4000: 0, 8000: 0 }
      }
    }
  },
  {
    id: 'pat-niht',
    name: 'Hasta 3: Murat T. (48Y) — Bilateral Gürültüye Bağlı İK',
    tag: 'Simetrik 4000 Hz Akustik Travma Çentiği',
    story: '18 yıl tekstil dokuma fabrikasında gürültü maruziyeti ve çınlama. Pulsed (kesikli) uyaran kullanarak 250–8000 Hz eşiklerini çıkarın ve 4000 Hz çentiği ile 8000 Hz toparlanmasını doğrulayın.',
    ears: {
      right: {
        bc: { 250: 10, 500: 15, 1000: 15, 2000: 25, 4000: 60, 8000: 30 },
        abg: { 250: 0, 500: 0, 1000: 0, 2000: 0, 4000: 0, 8000: 0 }
      },
      left: {
        bc: { 250: 15, 500: 15, 1000: 20, 2000: 30, 4000: 65, 8000: 35 },
        abg: { 250: 0, 500: 0, 1000: 0, 2000: 0, 4000: 0, 8000: 0 }
      }
    }
  },
  {
    id: 'pat-presbycusis',
    name: 'Hasta 4: Zeynep S. (67Y) — Bilateral Presbiakuzi',
    tag: 'Yüksek Frekanslara Eğimli Simetrik Sensörinöral Kayıp',
    story: 'Kalabalık ortamlarda ve televizyon izlerken kelimeleri seçememe şikayeti. Alçak frekansları korunmuş, tiz frekanslara doğru kademeli düşen simetrik sensörinöral eşikleri belirleyin.',
    ears: {
      right: {
        bc: { 250: 15, 500: 20, 1000: 30, 2000: 45, 4000: 60, 8000: 75 },
        abg: { 250: 0, 500: 0, 1000: 0, 2000: 0, 4000: 0, 8000: 0 }
      },
      left: {
        bc: { 250: 15, 500: 20, 1000: 35, 2000: 50, 4000: 65, 8000: 75 },
        abg: { 250: 0, 500: 0, 1000: 0, 2000: 0, 4000: 0, 8000: 0 }
      }
    }
  }
];

function renderRotaryDialSVG(dbValue, minDb = -10, maxDb = 115, accentColor = 'hsl(186, 78%, 50%)') {
  const angle = -135 + ((dbValue - minDb) / (maxDb - minDb)) * 270;
  const ticks = [];
  for (let a = -135; a <= 135; a += 22.5) {
    const rad = ((a - 90) * Math.PI) / 180;
    const x1 = 56 + Math.cos(rad) * 46;
    const y1 = 56 + Math.sin(rad) * 46;
    const x2 = 56 + Math.cos(rad) * 51;
    const y2 = 56 + Math.sin(rad) * 51;
    ticks.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(185,210,225,0.4)" stroke-width="1.4" />`);
  }
  return `
    <svg class="aud-dial-svg" viewBox="0 0 112 112" aria-hidden="true">
      ${ticks.join('')}
      <circle cx="56" cy="56" r="41" fill="hsl(210, 22%, 19%)" stroke="hsl(210, 16%, 34%)" stroke-width="2" />
      <circle cx="56" cy="56" r="34" fill="hsl(210, 26%, 13%)" stroke="hsl(210, 16%, 26%)" stroke-width="1.2" />
      <g class="aud-dial-rotor" style="transform: rotate(${angle.toFixed(1)}deg);">
        <line x1="56" y1="22" x2="56" y2="31" stroke="${accentColor}" stroke-width="3.2" stroke-linecap="round" />
      </g>
    </svg>
  `;
}

export function initAudiometerSim(container) {
  if (!container) return;

  const state = {
    patientId: VIRTUAL_PATIENTS[0].id,
    learnMode: true,
    activeGuideIdx: 0,
    audioMonitor: true,
    showEvalOverlay: false,

    // Kanal 1 (Uyaran)
    testEar: 'right', // 'right' | 'left'
    transducer: 'tdh39', // 'tdh39' (IA=40) | 'er3a' (IA=60) | 'bone' (IA=0)
    stimulus: 'pulsed', // 'pure' | 'warble' | 'pulsed'
    freq: 1000,
    ch1Db: 40,

    // Kanal 2 (Maskeleme - otomatik karşı kulağa yönlenir)
    maskingOn: false,
    noiseType: 'nbn', // 'nbn' | 'speech'
    ch2Db: 30,

    // Cihaz Anlık Durumları
    toneActive: false,
    patientResponded: false,
    talkForward: false,
    lastStatusMsg: 'Hazır — Uyaran vermek için PRESENT TONE barına veya Boşluk (Space) tuşuna basın.',
    plateauLog: [], // [{ freq, ear, mode, maskDb, stimDb, heard }]

    // Kayıtlı Odyogram Noktaları: { right: { ac: {1000:{db,masked,nr}}, bc: {...} }, left: {...} }
    recorded: {
      right: { ac: {}, bc: {} },
      left: { ac: {}, bc: {} }
    }
  };

  let pulseTimeout = null;
  let responseTimeout = null;

  function getPatient() {
    return VIRTUAL_PATIENTS.find((p) => p.id === state.patientId) || VIRTUAL_PATIENTS[0];
  }

  function getMaskEar() {
    return state.testEar === 'right' ? 'left' : 'right';
  }

  function getCurrentIA() {
    if (state.transducer === 'bone') return 0;
    if (state.transducer === 'er3a') return 60;
    return 40;
  }

  /**
   * Gerçek Psikoakustik Yanıt, Çapraz İşitme (Gölge Eğrisi), Oklüzyon ve Overmasking Motoru!
   */
  function evaluatePatientPerception() {
    const pat = getPatient();
    const hz = state.freq;
    const testEar = state.testEar;
    const nonTestEar = getMaskEar();

    const trueBC_test = pat.ears[testEar].bc[hz] ?? 15;
    const trueABG_test = pat.ears[testEar].abg[hz] ?? 0;
    const trueBC_nonTest = pat.ears[nonTestEar].bc[hz] ?? 15;
    const trueABG_nonTest = pat.ears[nonTestEar].abg[hz] ?? 0;

    const iaStim = getCurrentIA();
    // Kanal 2 maske kulaklığı IA'sı (Insert seçiliyse 60, TDH veya Kemik testinde karşı kulakta TDH/Insert 40-60)
    const iaMask = state.transducer === 'er3a' ? 60 : 40;

    // 1. Test kulağı kokleasına ulaşan net sinyal
    const signalAtTestCochlea =
      state.transducer === 'bone' ? state.ch1Db : state.ch1Db - trueABG_test;

    // 2. Kafatası üzerinden karşı (test edilmeyen) kokleaya kaçan çapraz sinyal
    const crossSignalAtNonTestCochlea = state.ch1Db - iaStim;

    // 3. Kanal 2 açıksa karşı kokleaya ulaşan etkin maske (KY testinde karşı kulakta ABG < 15 ise OE eklenir!)
    let effectiveMaskAtNonTest = -999;
    let overmaskAtTestCochlea = -999;

    if (state.maskingOn) {
      const oeBonus =
        state.transducer === 'bone' && trueABG_nonTest < 15 ? (OCCLUSION_DB[hz] || 0) : 0;
      // NBN etkin maske düzeyi: dB EM karşı kulak ABG'si kadar azalarak kokleaya iner (OE varsa kemik sinyalini değil kulaklık oklüzyonunu etkiler; pratikte koklear maskeleme = ch2Db - trueABG_nonTest - oePenalty)
      effectiveMaskAtNonTest = state.ch2Db - trueABG_nonTest - oeBonus;
      overmaskAtTestCochlea = state.ch2Db - iaMask;
    }

    const minAudibleAtTest = Math.max(trueBC_test, overmaskAtTestCochlea);
    const minAudibleAtNonTest = Math.max(trueBC_nonTest, effectiveMaskAtNonTest);

    const heardByTestEar = signalAtTestCochlea >= minAudibleAtTest;
    const heardByCrossEar = crossSignalAtNonTestCochlea >= minAudibleAtNonTest;

    return {
      heard: heardByTestEar || heardByCrossEar,
      heardByTestEar,
      heardByCrossEar,
      isOvermasked: state.maskingOn && overmaskAtTestCochlea > trueBC_test
    };
  }

  function syncMaskingAudio() {
    if (state.maskingOn && state.audioMonitor) {
      if (audioEngine.maskingState) {
        audioEngine.updateMaskingNoise({
          centerFreq: state.freq,
          dbEM: state.ch2Db,
          ear: getMaskEar()
        });
      } else {
        audioEngine.startMaskingNoise({
          centerFreq: state.freq,
          dbEM: state.ch2Db,
          ear: getMaskEar(),
          type: state.noiseType
        });
      }
    } else {
      audioEngine.stopMaskingNoise();
    }
  }

  function triggerTonePresentation() {
    if (pulseTimeout) clearTimeout(pulseTimeout);
    if (responseTimeout) clearTimeout(responseTimeout);

    state.toneActive = true;
    state.patientResponded = false;

    if (state.audioMonitor) {
      audioEngine.playPureTone({
        freq: state.freq,
        dbHL: state.ch1Db,
        ear: state.transducer === 'bone' ? 'both' : state.testEar,
        duration: 0.9,
        warble: state.stimulus === 'warble',
        pulsed: state.stimulus === 'pulsed'
      });
    }

    const perception = evaluatePatientPerception();
    updateLEDsUI();

    if (perception.heard) {
      responseTimeout = setTimeout(() => {
        state.patientResponded = true;
        state.lastStatusMsg = `✓ HASTA BUTONA BASTI (${state.freq} Hz · ${state.ch1Db} dB HL${state.maskingOn ? ` · Maske: ${state.ch2Db} dB EM` : ''})`;
        if (state.maskingOn) {
          logPlateauStep(true);
        }
        updateLEDsUI();
      }, 280);
    } else {
      responseTimeout = setTimeout(() => {
        state.lastStatusMsg = `— Yanıt Yok (${state.freq} Hz · ${state.ch1Db} dB HL${state.maskingOn ? ` · Maske: ${state.ch2Db} dB EM` : ''})`;
        if (state.maskingOn) {
          logPlateauStep(false);
        }
        updateLEDsUI();
      }, 450);
    }

    pulseTimeout = setTimeout(() => {
      state.toneActive = false;
      setTimeout(() => {
        state.patientResponded = false;
        updateLEDsUI();
      }, 420);
      updateLEDsUI();
    }, 920);
  }

  function logPlateauStep(heard) {
    const entry = {
      freq: state.freq,
      ear: state.testEar,
      mode: state.transducer === 'bone' ? 'KY' : 'HY',
      maskDb: state.ch2Db,
      stimDb: state.ch1Db,
      heard
    };
    // Aynı maske ve uyaran kombinasyonu varsa güncelle, yoksa ekle
    const existingIdx = state.plateauLog.findIndex(
      (x) => x.freq === entry.freq && x.ear === entry.ear && x.mode === entry.mode && x.maskDb === entry.maskDb
    );
    if (existingIdx !== -1) {
      if (heard) state.plateauLog[existingIdx] = entry;
    } else if (heard) {
      state.plateauLog.push(entry);
      state.plateauLog.sort((a, b) => a.maskDb - b.maskDb);
    }
    renderPlateauStrip();
  }

  function storeCurrentThreshold({ noResponse = false } = {}) {
    const modeKey = state.transducer === 'bone' ? 'bc' : 'ac';
    state.recorded[state.testEar][modeKey][state.freq] = {
      db: state.ch1Db,
      masked: state.maskingOn,
      nr: noResponse,
      maskDb: state.maskingOn ? state.ch2Db : null
    };
    const sym = getSymbolLabel(state.testEar, modeKey, state.maskingOn);
    state.lastStatusMsg = `Kayıt Edildi: ${state.testEar === 'right' ? 'Sağ' : 'Sol'} ${modeKey.toUpperCase()} ${state.freq} Hz = ${state.ch1Db} dB HL (${sym}${noResponse ? ' NR' : ''})`;
    renderAll();
  }

  function getSymbolLabel(ear, modeKey, masked) {
    if (modeKey === 'ac') {
      if (ear === 'right') return masked ? '△' : 'O';
      return masked ? '□' : 'X';
    }
    if (ear === 'right') return masked ? '[' : '<';
    return masked ? ']' : '>';
  }

  function selectGuideKey(key) {
    const idx = BUTTON_GUIDE_ITEMS.findIndex((g) => g.key === key);
    if (idx !== -1) {
      state.activeGuideIdx = idx;
      if (!state.learnMode) state.learnMode = true;
      renderLearnPanel();
      highlightFocusedControl();
    }
  }

  container.innerHTML = `
    <div class="aud-sim-root is-learn-mode" id="aud-sim-root">
      <div class="section-header" style="margin-bottom:0.2rem;">
        <div>
          <span class="section-kicker">PSİKOAKUSTİK SİMÜLASYON · AC-402 ÇİFT KANALLI KONSOL</span>
          <h2 class="section-title">2 Kanallı Klinik Odyometre &amp; Tuş Öğrenme Simülatörü</h2>
          <p class="section-lead">
            Odyometri cihazının tüm tuşlarını etkileşimli rehberle öğrenin; gölge eğrisi, interaural atenüasyon
            ve Hood plato maskelemesini gerçekçi yanıt veren 4 sanal hasta üzerinde uygulayın.
          </p>
        </div>
      </div>

      <!-- Üst Araç Çubuğu -->
      <div class="aud-toolbar" id="aud-toolbar"></div>

      <!-- Hasta Anamnez Şeridi -->
      <div class="aud-patient-banner" id="aud-patient-banner"></div>

      <!-- Etkileşimli Tuş & Kontrol Paneli Öğrenme Rehberi -->
      <div class="aud-learn-panel" id="aud-learn-panel"></div>

      <!-- Ana Çalışma Alanı: Sol 2-Kanallı Donanım Konsolu | Sağ Klinik Odyogram -->
      <div class="aud-workspace">
        <div class="instrument-chassis aud-console" id="aud-console"></div>
        <div class="clinical-panel aud-chart-card" id="aud-chart-card"></div>
      </div>

      <!-- Sanal Hasta Gerçek Eşik Karşılaştırma & Değerlendirme Paneli -->
      <div id="aud-eval-container"></div>
    </div>
  `;

  const rootEl = container.querySelector('#aud-sim-root');
  const toolbarEl = container.querySelector('#aud-toolbar');
  const bannerEl = container.querySelector('#aud-patient-banner');
  const learnPanelEl = container.querySelector('#aud-learn-panel');
  const consoleEl = container.querySelector('#aud-console');
  const chartCardEl = container.querySelector('#aud-chart-card');
  const evalContainerEl = container.querySelector('#aud-eval-container');

  function renderToolbarAndBanner() {
    const pat = getPatient();
    rootEl.classList.toggle('is-learn-mode', state.learnMode);

    toolbarEl.innerHTML = `
      <div class="aud-toolbar__patient">
        <label class="aud-toolbar__label" for="aud-pat-sel">Sanal Hasta:</label>
        <select class="form-select aud-patient-select" id="aud-pat-sel">
          ${VIRTUAL_PATIENTS.map((p) => `
            <option value="${p.id}" ${p.id === pat.id ? 'selected' : ''}>${p.name}</option>
          `).join('')}
        </select>
      </div>

      <div class="aud-toolbar__actions">
        <button type="button" class="aud-mode-btn aud-mode-btn--learn ${state.learnMode ? 'is-on' : ''}" id="aud-toggle-learn-btn">
          🔍 Tuş Öğrenme Rehberi: ${state.learnMode ? 'AÇIK' : 'KAPALI'}
        </button>
        <button type="button" class="aud-mode-btn aud-mode-btn--audio ${state.audioMonitor ? 'is-on' : ''}" id="aud-toggle-audio-btn">
          ${state.audioMonitor ? '🔊 Ses Monitörü: Açık' : '🔇 Ses Monitörü: Sessiz'}
        </button>
        <button type="button" class="aud-mode-btn aud-mode-btn--eval ${state.showEvalOverlay ? 'is-on' : ''}" id="aud-toggle-eval-btn">
          ✓ Gerçek Eşikleri Karşılaştır
        </button>
      </div>
    `;

    bannerEl.innerHTML = `
      <div>
        <div class="aud-patient-banner__meta">
          <span class="aud-patient-banner__name">${pat.name}</span>
          <span class="aud-patient-banner__tag">${pat.tag}</span>
        </div>
        <p class="aud-patient-banner__story">${pat.story}</p>
      </div>
      <div class="aud-patient-banner__shortcuts">
        <strong>Kısayollar:</strong> ↑/↓ Ch1 dB · Space Uyaran Ver · S Kaydet
      </div>
    `;

    toolbarEl.querySelector('#aud-pat-sel').addEventListener('change', (e) => {
      audioEngine.stopAll();
      state.maskingOn = false;
      state.patientId = e.target.value;
      state.recorded = { right: { ac: {}, bc: {} }, left: { ac: {}, bc: {} } };
      state.plateauLog = [];
      state.showEvalOverlay = false;
      renderAll();
    });

    toolbarEl.querySelector('#aud-toggle-learn-btn').addEventListener('click', () => {
      state.learnMode = !state.learnMode;
      renderToolbarAndBanner();
      renderLearnPanel();
      highlightFocusedControl();
    });

    toolbarEl.querySelector('#aud-toggle-audio-btn').addEventListener('click', () => {
      state.audioMonitor = !state.audioMonitor;
      syncMaskingAudio();
      renderToolbarAndBanner();
    });

    toolbarEl.querySelector('#aud-toggle-eval-btn').addEventListener('click', () => {
      state.showEvalOverlay = !state.showEvalOverlay;
      renderToolbarAndBanner();
      drawClinicalAudiogram();
      renderEvaluationPanel();
    });
  }

  function renderLearnPanel() {
    if (!state.learnMode) {
      learnPanelEl.hidden = true;
      return;
    }
    learnPanelEl.hidden = false;
    const item = BUTTON_GUIDE_ITEMS[state.activeGuideIdx] || BUTTON_GUIDE_ITEMS[0];

    learnPanelEl.innerHTML = `
      <div class="aud-learn-panel__top">
        <span class="aud-learn-panel__kicker">
          🔍 ODYOMETRE TUŞ &amp; KONTROL PANELİ ÖĞRENME REHBERİ (CİHAZ ÜZERİNDEKİ '?' İKONLARINA VEYA SEKMELERE TIKLAYIN)
        </span>
        <div class="aud-learn-panel__nav">
          <button type="button" class="btn btn-subtle btn-sm" id="aud-guide-prev">◀ Önceki Tuş</button>
          <span class="aud-learn-panel__counter">${state.activeGuideIdx + 1} / ${BUTTON_GUIDE_ITEMS.length}</span>
          <button type="button" class="btn btn-subtle btn-sm" id="aud-guide-next">Sonraki Tuş ▶</button>
        </div>
      </div>

      <div class="aud-learn-panel__body">
        <div>
          <h3 class="aud-learn-panel__title">${item.title}</h3>
          <span class="aud-learn-panel__en">${item.en}</span>
          <p class="aud-learn-panel__desc">${item.desc}</p>
        </div>
        <div class="aud-learn-panel__clinical">
          ${item.clinical}
        </div>
      </div>

      <div class="aud-learn-panel__chips">
        ${BUTTON_GUIDE_ITEMS.map((g, idx) => `
          <button type="button" class="aud-guide-chip ${idx === state.activeGuideIdx ? 'is-selected' : ''}" data-guide-idx="${idx}">
            ${idx + 1}. ${g.title.split('(')[0].trim()}
          </button>
        `).join('')}
      </div>
    `;

    learnPanelEl.querySelector('#aud-guide-prev').addEventListener('click', () => {
      state.activeGuideIdx = (state.activeGuideIdx - 1 + BUTTON_GUIDE_ITEMS.length) % BUTTON_GUIDE_ITEMS.length;
      renderLearnPanel();
      highlightFocusedControl();
    });
    learnPanelEl.querySelector('#aud-guide-next').addEventListener('click', () => {
      state.activeGuideIdx = (state.activeGuideIdx + 1) % BUTTON_GUIDE_ITEMS.length;
      renderLearnPanel();
      highlightFocusedControl();
    });
    learnPanelEl.querySelectorAll('[data-guide-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeGuideIdx = Number(btn.dataset.guideIdx);
        renderLearnPanel();
        highlightFocusedControl();
      });
    });
  }

  function highlightFocusedControl() {
    const activeKey = BUTTON_GUIDE_ITEMS[state.activeGuideIdx]?.key;
    consoleEl.querySelectorAll('[data-guide-key]').forEach((el) => {
      el.classList.toggle('is-guide-focused', state.learnMode && el.dataset.guideKey === activeKey);
    });
  }

  function updateLEDsUI() {
    const toneLed = consoleEl.querySelector('#aud-led-tone');
    const respLed = consoleEl.querySelector('#aud-led-resp');
    const maskLed = consoleEl.querySelector('#aud-led-mask');
    const statusBar = consoleEl.querySelector('#aud-status-msg');
    if (toneLed) toneLed.classList.toggle('is-lit', state.toneActive);
    if (respLed) respLed.classList.toggle('is-lit', state.patientResponded);
    if (maskLed) maskLed.classList.toggle('is-lit', state.maskingOn);
    if (statusBar) statusBar.textContent = state.lastStatusMsg;
  }

  function renderPlateauStrip() {
    const strip = consoleEl.querySelector('#aud-plateau-steps');
    if (!strip) return;
    const mode = state.transducer === 'bone' ? 'KY' : 'HY';
    const relevant = state.plateauLog.filter(
      (x) => x.freq === state.freq && x.ear === state.testEar && x.mode === mode
    );
    if (relevant.length === 0) {
      strip.innerHTML = `<span class="aud-plateau-empty" style="font-size:0.74rem; color:var(--console-muted);">Kanal 2 Maske açıkken yanıt alınan (Maske dB → Eşik dB) adımları burada otomatik listelenir (Hood 15 dB platosunu izleyin).</span>`;
      return;
    }
    strip.innerHTML = relevant
      .map(
        (r) => `<span class="aud-plateau-pill" style="font-family:var(--font-mono); font-size:0.72rem; padding:0.2rem 0.5rem; border-radius:3px; background:hsl(206,28%,20%); border:1px solid hsl(186,65%,44%); color:#fff;">Maske ${r.maskDb} → Yanıt ${r.stimDb} dB</span>`
      )
      .join('');
  }

  function renderHardwareConsole() {
    const maxCh1 = state.transducer === 'bone' ? 75 : 115;
    if (state.ch1Db > maxCh1) state.ch1Db = maxCh1;
    if (state.transducer === 'bone' && state.freq === 8000) state.freq = 4000;

    const maskEar = getMaskEar();
    const modeKey = state.transducer === 'bone' ? 'bc' : 'ac';
    const nextSymbol = getSymbolLabel(state.testEar, modeKey, state.maskingOn);

    consoleEl.innerHTML = `
      <div class="aud-console__brandbar">
        <div class="aud-console__model">
          <span class="aud-console__model-code">TR-AC402</span>
          <span class="aud-console__model-name">2-Channel Diagnostic Clinical Audiometer</span>
        </div>
        <span class="aud-console__cal">ISO 389-1 / ANSI S3.6 Kalibreli · IA: ${getCurrentIA()} dB</span>
      </div>

      <!-- Dijital LCD Gösterge Ekranı -->
      <div class="aud-lcd">
        <div class="aud-lcd__block">
          <div class="aud-lcd__head">
            <span>CH 1 · UYARAN</span>
            <span class="aud-lcd__ear-pill ${state.testEar === 'right' ? 'is-right' : 'is-left'}">
              ${state.testEar === 'right' ? 'SAĞ (R)' : 'SOL (L)'}
            </span>
          </div>
          <div class="aud-lcd__main-val">${state.ch1Db}<small>dB HL</small></div>
          <div class="aud-lcd__sub">
            <span>${state.transducer === 'tdh39' ? 'TDH-39' : state.transducer === 'er3a' ? 'ER-3A Insert' : 'B-71 Kemik'}</span>
            <span>${state.stimulus.toUpperCase()}</span>
          </div>
        </div>

        <div class="aud-lcd__block aud-lcd__block--center" data-guide-key="response-led">
          <div class="aud-lcd__head" style="justify-content:center; gap:0.4rem;">
            <span>FREKANS &amp; HASTA YANITI</span>
            <button type="button" class="aud-info-pin" data-pin="response-led" title="Hasta Yanıt Lambası Nedir?">?</button>
          </div>
          <div class="aud-lcd__freq-val">${state.freq}<small> Hz</small></div>
          <div class="aud-led-strip">
            <div class="aud-led-unit aud-led-unit--tone ${state.toneActive ? 'is-lit' : ''}" id="aud-led-tone">
              <span class="aud-led-bulb"></span>
              <span>TONE</span>
            </div>
            <div class="aud-led-unit aud-led-unit--response ${state.patientResponded ? 'is-lit' : ''}" id="aud-led-resp">
              <span class="aud-led-bulb"></span>
              <span>HASTA YANITI</span>
            </div>
            <div class="aud-led-unit aud-led-unit--mask ${state.maskingOn ? 'is-lit' : ''}" id="aud-led-mask">
              <span class="aud-led-bulb"></span>
              <span>MASKE</span>
            </div>
          </div>
        </div>

        <div class="aud-lcd__block">
          <div class="aud-lcd__head">
            <span>CH 2 · MASKE</span>
            <span class="aud-lcd__ear-pill ${maskEar === 'right' ? 'is-right' : 'is-left'}">
              ${maskEar === 'right' ? 'SAĞ (R)' : 'SOL (L)'}
            </span>
          </div>
          <div class="aud-lcd__main-val">${state.maskingOn ? state.ch2Db : 'KAPALI'}<small>${state.maskingOn ? 'dB EM' : ''}</small></div>
          <div class="aud-lcd__sub">
            <span>${state.noiseType === 'nbn' ? 'NBN (Dar Bant)' : 'Speech Noise'}</span>
            <span>${state.maskingOn ? 'SÜREKLİ AKTİF' : 'BEKLEMEDE'}</span>
          </div>
        </div>

        <div class="aud-lcd__status-msg">
          <span id="aud-status-msg">${state.lastStatusMsg}</span>
        </div>
      </div>

      <!-- 3 Sütunlu Donanım Güvertesi -->
      <div class="aud-deck">
        <!-- SOL SÜTUN: KANAL 1 (TEST KANALI) -->
        <div class="instrument-subpanel aud-channel">
          <div class="aud-channel__header">
            <h3 class="aud-channel__title">CHANNEL 1 · STIMULUS</h3>
            <button type="button" class="aud-info-pin" data-pin="ch1-ear" title="Kanal 1 Rehberi">?</button>
          </div>

          <div class="aud-control-group" data-guide-key="ch1-ear">
            <span class="aud-control-group__lbl">
              <span>Test Kulağı (Output)</span>
            </span>
            <div class="aud-btn-row aud-btn-row--2">
              <button type="button" class="instrument-btn aud-hw-btn is-right ${state.testEar === 'right' ? 'is-active' : ''}" id="aud-ear-r-btn">
                <span>SAĞ (R)</span>
                <small>Kırmızı</small>
              </button>
              <button type="button" class="instrument-btn aud-hw-btn is-left ${state.testEar === 'left' ? 'is-active' : ''}" id="aud-ear-l-btn">
                <span>SOL (L)</span>
                <small>Mavi</small>
              </button>
            </div>
          </div>

          <div class="aud-control-group" data-guide-key="transducer">
            <span class="aud-control-group__lbl">
              <span>Transdüser (IA Seçimi)</span>
              <button type="button" class="aud-info-pin" data-pin="transducer">?</button>
            </span>
            <div class="aud-btn-row aud-btn-row--3">
              <button type="button" class="instrument-btn aud-hw-btn ${state.transducer === 'tdh39' ? 'is-active' : ''}" data-aud-tr="tdh39">
                <span>TDH-39</span>
                <small>IA:40</small>
              </button>
              <button type="button" class="instrument-btn aud-hw-btn ${state.transducer === 'er3a' ? 'is-active' : ''}" data-aud-tr="er3a">
                <span>Insert</span>
                <small>IA:60</small>
              </button>
              <button type="button" class="instrument-btn aud-hw-btn ${state.transducer === 'bone' ? 'is-active' : ''}" data-aud-tr="bone">
                <span>Kemik</span>
                <small>IA:0</small>
              </button>
            </div>
          </div>

          <div class="aud-control-group" data-guide-key="stimulus">
            <span class="aud-control-group__lbl">
              <span>Uyaran Tipi</span>
              <button type="button" class="aud-info-pin" data-pin="stimulus">?</button>
            </span>
            <div class="aud-btn-row aud-btn-row--3">
              <button type="button" class="instrument-btn aud-hw-btn ${state.stimulus === 'pure' ? 'is-active' : ''}" data-aud-stim="pure">
                <span>Pure</span>
                <small>Saf Ses</small>
              </button>
              <button type="button" class="instrument-btn aud-hw-btn ${state.stimulus === 'pulsed' ? 'is-active' : ''}" data-aud-stim="pulsed">
                <span>Pulsed</span>
                <small>Kesikli</small>
              </button>
              <button type="button" class="instrument-btn aud-hw-btn ${state.stimulus === 'warble' ? 'is-active' : ''}" data-aud-stim="warble">
                <span>Warble</span>
                <small>FM Ton</small>
              </button>
            </div>
          </div>

          <!-- Kanal 1 Döner Atenüatör Kadranı -->
          <div class="aud-dial-box" data-guide-key="ch1-dial">
            <div class="aud-dial-box__top">
              <span>CH1 LEVEL</span>
              <button type="button" class="aud-info-pin" data-pin="ch1-dial">?</button>
            </div>
            <div class="aud-dial-wheel-wrap" id="aud-ch1-wheel" title="Fare tekerleği ile 5 dB artırıp azaltabilirsiniz">
              ${renderRotaryDialSVG(state.ch1Db, -10, maxCh1, 'hsl(186, 82%, 52%)')}
              <div class="aud-dial-readout">
                <span class="aud-dial-readout__num">${state.ch1Db}</span>
                <span class="aud-dial-readout__unit">dB HL</span>
              </div>
            </div>
            <div class="aud-dial-steps">
              <button type="button" class="instrument-btn aud-step-btn" id="aud-ch1-down">-5 dB</button>
              <button type="button" class="instrument-btn aud-step-btn" id="aud-ch1-up">+5 dB</button>
            </div>
          </div>

          <div data-guide-key="present-bar">
            <button type="button" class="aud-present-bar" id="aud-present-btn">
              <span>🔊 UYARAN VER (PRESENT)</span>
              <small>Tıkla veya Space · 1 sn Sunum</small>
            </button>
          </div>
        </div>

        <!-- MERKEZ SÜTUN: FREKANS, EŞİK KAYIT VE İLETİŞİM -->
        <div class="instrument-subpanel aud-channel">
          <div class="aud-channel__header">
            <h3 class="aud-channel__title">FREQUENCY &amp; STORE</h3>
            <button type="button" class="aud-info-pin" data-pin="freq-ctrl">?</button>
          </div>

          <div class="aud-control-group" data-guide-key="freq-ctrl">
            <span class="aud-control-group__lbl">Frekans Değiştir (Hz)</span>
            <div class="aud-freq-stepper">
              <button type="button" class="instrument-btn aud-step-btn" id="aud-freq-prev">◀ Oktav</button>
              <button type="button" class="instrument-btn aud-step-btn" id="aud-freq-next">Oktav ▶</button>
            </div>
            <div class="aud-freq-grid" style="margin-top:0.35rem;">
              ${AUD_FREQS.map((hz) => {
                const disabled = state.transducer === 'bone' && !BC_FREQS.includes(hz);
                const isRec = Boolean(state.recorded[state.testEar][modeKey][hz]);
                return `
                  <button
                    type="button"
                    class="aud-freq-chip ${state.freq === hz ? 'is-active' : ''} ${isRec ? 'is-recorded' : ''}"
                    data-aud-hz="${hz}"
                    ${disabled ? 'disabled' : ''}
                  >
                    ${hz >= 1000 ? `${hz / 1000}k` : hz}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="aud-control-group" data-guide-key="store-btn">
            <span class="aud-control-group__lbl">
              <span>Odyograma İşaretle</span>
              <button type="button" class="aud-info-pin" data-pin="store-btn">?</button>
            </span>
            <button type="button" class="aud-store-btn" id="aud-store-thresh-btn">
              <span>✓ EŞİK KAYDET (${nextSymbol})</span>
              <small>${state.freq} Hz · ${state.ch1Db} dB HL</small>
            </button>

            <div class="aud-center-actions" style="margin-top:0.35rem;">
              <button type="button" class="instrument-btn aud-hw-btn" id="aud-store-nr-btn" title="Maksimum çıkışta yanıt alınamadı (No Response)">
                <span>Yanıt Yok</span>
                <small>${nextSymbol}↘ NR</small>
              </button>
              <button type="button" class="instrument-btn aud-hw-btn" id="aud-del-point-btn">
                <span>Noktayı Sil</span>
                <small>${state.freq} Hz</small>
              </button>
            </div>
          </div>

          <div class="aud-control-group">
            <span class="aud-control-group__lbl">Kabin İletişimi &amp; Sıfırlama</span>
            <button type="button" class="instrument-btn aud-hw-btn aud-talk-btn ${state.talkForward ? 'is-talking' : ''}" id="aud-talk-btn">
              <span>🎙 Talk Forward (Hasta Kabini)</span>
              <small>${state.talkForward ? 'Mikrofon Açık — Talimat Veriliyor' : 'Bas-Konuş Talimat'}</small>
            </button>
            <button type="button" class="instrument-btn aud-hw-btn" id="aud-clear-chart-btn" style="margin-top:0.3rem;">
              <span>Odyogramı Temizle</span>
            </button>
          </div>
        </div>

        <!-- SAĞ SÜTUN: KANAL 2 (MASKELEME KANALI) -->
        <div class="instrument-subpanel aud-channel" data-guide-key="ch2-mask">
          <div class="aud-channel__header">
            <h3 class="aud-channel__title">CHANNEL 2 · MASKING</h3>
            <button type="button" class="aud-info-pin" data-pin="ch2-mask">?</button>
          </div>

          <div class="aud-control-group">
            <span class="aud-control-group__lbl">
              <span>Maskelenen Karşı Kulak</span>
              <strong style="color:${maskEar === 'right' ? 'hsl(354,88%,74%)' : 'hsl(212,92%,76%)'};">
                ${maskEar === 'right' ? '◯ SAĞ KULAK' : '✕ SOL KULAK'}
              </strong>
            </span>
            <div class="aud-btn-row aud-btn-row--2">
              <button type="button" class="instrument-btn aud-hw-btn ${state.noiseType === 'nbn' ? 'is-active' : ''}" data-aud-noise="nbn">
                <span>NB Noise</span>
                <small>Dar Bant</small>
              </button>
              <button type="button" class="instrument-btn aud-hw-btn ${state.noiseType === 'speech' ? 'is-active' : ''}" data-aud-noise="speech">
                <span>Speech N.</span>
                <small>Konuşma</small>
              </button>
            </div>
          </div>

          <!-- Kanal 2 Döner Atenüatör Kadranı -->
          <div class="aud-dial-box">
            <div class="aud-dial-box__top">
              <span>CH2 MASKING LEVEL</span>
              <span>dB EM</span>
            </div>
            <div class="aud-dial-wheel-wrap" id="aud-ch2-wheel" title="Fare tekerleği ile 5 dB maske artır/azalt">
              ${renderRotaryDialSVG(state.ch2Db, 0, 105, 'hsl(38, 92%, 54%)')}
              <div class="aud-dial-readout">
                <span class="aud-dial-readout__num">${state.ch2Db}</span>
                <span class="aud-dial-readout__unit">dB EM</span>
              </div>
            </div>
            <div class="aud-dial-steps">
              <button type="button" class="instrument-btn aud-step-btn" id="aud-ch2-down">-5 dB</button>
              <button type="button" class="instrument-btn aud-step-btn" id="aud-ch2-up">+5 dB</button>
            </div>
          </div>

          <button type="button" class="aud-mask-toggle ${state.maskingOn ? 'is-active' : ''}" id="aud-mask-toggle-btn">
            <span class="aud-mask-toggle__label">
              <span>${state.maskingOn ? '● MASKE AÇIK (CONT ON)' : '○ MASKE KAPALI (CONT OFF)'}</span>
              <small>${maskEar === 'right' ? 'Sağ' : 'Sol'} Kulağa Sürekli NBN</small>
            </span>
            <span class="mono-readout">${state.ch2Db} dB</span>
          </button>
        </div>
      </div>

      <!-- Alt Canlı Hood Plato İzleyici -->
      <div class="aud-plateau-bar">
        <div class="aud-plateau-bar__head" style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
          <span class="aud-plateau-bar__title" style="font-family:var(--font-mono); font-size:0.72rem; font-weight:700; color:hsl(40,90%,74%);">
            HOOD PLATO MASKELEME İZLEYİCİ (${state.testEar === 'right' ? 'SAĞ' : 'SOL'} ${state.transducer === 'bone' ? 'KY' : 'HY'} · ${state.freq} Hz)
          </span>
          <button type="button" class="instrument-btn" id="aud-clear-plateau-btn" style="padding:0.15rem 0.45rem; font-size:0.68rem;">
            Plato Kaydını Sıfırla
          </button>
        </div>
        <div class="aud-plateau-steps" id="aud-plateau-steps" style="display:flex; gap:0.4rem; flex-wrap:wrap;"></div>
      </div>
    `;

    // Event bağlantıları
    consoleEl.querySelectorAll('[data-pin]').forEach((pin) => {
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        selectGuideKey(pin.dataset.pin);
      });
    });

    consoleEl.querySelector('#aud-ear-r-btn').addEventListener('click', () => {
      state.testEar = 'right';
      syncMaskingAudio();
      renderHardwareConsole();
    });
    consoleEl.querySelector('#aud-ear-l-btn').addEventListener('click', () => {
      state.testEar = 'left';
      syncMaskingAudio();
      renderHardwareConsole();
    });

    consoleEl.querySelectorAll('[data-aud-tr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.transducer = btn.dataset.audTr;
        if (state.transducer === 'bone' && state.freq === 8000) state.freq = 4000;
        renderHardwareConsole();
      });
    });

    consoleEl.querySelectorAll('[data-aud-stim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.stimulus = btn.dataset.audStim;
        renderHardwareConsole();
      });
    });

    const adjustCh1 = (delta) => {
      state.ch1Db = Math.max(-10, Math.min(maxCh1, state.ch1Db + delta));
      renderHardwareConsole();
    };
    consoleEl.querySelector('#aud-ch1-down').addEventListener('click', () => adjustCh1(-5));
    consoleEl.querySelector('#aud-ch1-up').addEventListener('click', () => adjustCh1(5));
    consoleEl.querySelector('#aud-ch1-wheel').addEventListener('wheel', (e) => {
      e.preventDefault();
      adjustCh1(e.deltaY < 0 ? 5 : -5);
    });

    const adjustCh2 = (delta) => {
      state.ch2Db = Math.max(0, Math.min(105, state.ch2Db + delta));
      syncMaskingAudio();
      renderHardwareConsole();
    };
    consoleEl.querySelector('#aud-ch2-down').addEventListener('click', () => adjustCh2(-5));
    consoleEl.querySelector('#aud-ch2-up').addEventListener('click', () => adjustCh2(5));
    consoleEl.querySelector('#aud-ch2-wheel').addEventListener('wheel', (e) => {
      e.preventDefault();
      adjustCh2(e.deltaY < 0 ? 5 : -5);
    });

    consoleEl.querySelector('#aud-present-btn').addEventListener('click', triggerTonePresentation);

    consoleEl.querySelector('#aud-mask-toggle-btn').addEventListener('click', () => {
      state.maskingOn = !state.maskingOn;
      syncMaskingAudio();
      renderHardwareConsole();
    });

    consoleEl.querySelectorAll('[data-aud-noise]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.noiseType = btn.dataset.audNoise;
        syncMaskingAudio();
        renderHardwareConsole();
      });
    });

    const activeFreqList = state.transducer === 'bone' ? BC_FREQS : AUD_FREQS;
    consoleEl.querySelector('#aud-freq-prev').addEventListener('click', () => {
      const idx = activeFreqList.indexOf(state.freq);
      if (idx > 0) {
        state.freq = activeFreqList[idx - 1];
        syncMaskingAudio();
        renderHardwareConsole();
        drawClinicalAudiogram();
      }
    });
    consoleEl.querySelector('#aud-freq-next').addEventListener('click', () => {
      const idx = activeFreqList.indexOf(state.freq);
      if (idx < activeFreqList.length - 1) {
        state.freq = activeFreqList[idx + 1];
        syncMaskingAudio();
        renderHardwareConsole();
        drawClinicalAudiogram();
      }
    });
    consoleEl.querySelectorAll('[data-aud-hz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.freq = Number(btn.dataset.audHz);
        syncMaskingAudio();
        renderHardwareConsole();
        drawClinicalAudiogram();
      });
    });

    consoleEl.querySelector('#aud-store-thresh-btn').addEventListener('click', () => storeCurrentThreshold({ noResponse: false }));
    consoleEl.querySelector('#aud-store-nr-btn').addEventListener('click', () => storeCurrentThreshold({ noResponse: true }));
    consoleEl.querySelector('#aud-del-point-btn').addEventListener('click', () => {
      delete state.recorded[state.testEar][modeKey][state.freq];
      renderAll();
    });
    consoleEl.querySelector('#aud-talk-btn').addEventListener('click', () => {
      state.talkForward = !state.talkForward;
      state.lastStatusMsg = state.talkForward
        ? '🎙 Kabin İçi Talk-Forward Açık: "Çok hafif bile olsa bip sesi duyduğunuzda elinizdeki butona basın."'
        : 'Hazır — Kabin mikrofonu kapatıldı.';
      renderHardwareConsole();
    });
    consoleEl.querySelector('#aud-clear-chart-btn').addEventListener('click', () => {
      state.recorded = { right: { ac: {}, bc: {} }, left: { ac: {}, bc: {} } };
      state.plateauLog = [];
      renderAll();
    });
    consoleEl.querySelector('#aud-clear-plateau-btn').addEventListener('click', () => {
      state.plateauLog = [];
      renderPlateauStrip();
    });

    renderPlateauStrip();
    highlightFocusedControl();
  }

  function computeEarPTA(earKey) {
    const ac = state.recorded[earKey].ac;
    const vals = [500, 1000, 2000, 4000]
      .map((f) => ac[f]?.db)
      .filter((v) => typeof v === 'number');
    if (!vals.length) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  function renderChartCard() {
    const ptaR = computeEarPTA('right');
    const ptaL = computeEarPTA('left');

    chartCardEl.innerHTML = `
      <div class="clinical-panel__title">
        <span>Klinik Saf Ses Odyogramı (ANSI / ISO)</span>
        <span class="mono-readout" style="font-size:0.75rem; color:var(--accent-primary);">
          ${state.showEvalOverlay ? 'Gerçek Eşikler Kesikli Çizgiyle Gösteriliyor' : 'Aktif Kayıt Modu'}
        </span>
      </div>

      <div class="aud-canvas-wrap" style="border:1px solid var(--border-subtle); border-radius:var(--radius-xs); padding:0.4rem; background:#fff;">
        <canvas class="aud-audiogram-canvas" id="aud-audiogram-canvas" width="480" height="400"></canvas>
      </div>

      <div class="aud-legend" style="display:grid; grid-template-columns:1fr 1fr; gap:0.35rem 0.75rem; margin-top:0.7rem; font-size:0.75rem; color:var(--text-secondary);">
        <div><strong style="color:var(--ear-right);">O</strong> Sağ HY (Maskesiz) · <strong style="color:var(--ear-right);">△</strong> Sağ HY (Maskeli)</div>
        <div><strong style="color:var(--ear-left);">X</strong> Sol HY (Maskesiz) · <strong style="color:var(--ear-left);">□</strong> Sol HY (Maskeli)</div>
        <div><strong style="color:var(--ear-right);">&lt;</strong> Sağ KY (Maskesiz) · <strong style="color:var(--ear-right);">[</strong> Sağ KY (Maskeli)</div>
        <div><strong style="color:var(--ear-left);">&gt;</strong> Sol KY (Maskesiz) · <strong style="color:var(--ear-left);">]</strong> Sol KY (Maskeli)</div>
      </div>

      <div class="ht-pta-grid" style="margin-top:0.85rem;">
        <div class="ht-pta-box ht-pta-box--right">
          <span style="font-size:0.73rem; font-weight:700; color:var(--ear-right);">SAĞ SSO (PTA)</span>
          <span class="ht-pta-val">${ptaR !== null ? `${ptaR} dB HL` : '— dB HL'}</span>
        </div>
        <div class="ht-pta-box ht-pta-box--left">
          <span style="font-size:0.73rem; font-weight:700; color:var(--ear-left);">SOL SSO (PTA)</span>
          <span class="ht-pta-val">${ptaL !== null ? `${ptaL} dB HL` : '— dB HL'}</span>
        </div>
      </div>
    `;

    drawClinicalAudiogram();
  }

  function drawClinicalAudiogram() {
    const canvas = chartCardEl.querySelector('#aud-audiogram-canvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const W = 480;
    const H = 400;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = '100%';
    canvas.style.height = 'auto';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const pad = { l: 46, r: 22, t: 34, b: 30 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const xF = (hz) => pad.l + (AUD_FREQS.indexOf(hz) / (AUD_FREQS.length - 1)) * pw;
    const yD = (db) => pad.t + ((db - -10) / 130) * ph;

    // Normal bölge gölgesi
    ctx.fillStyle = 'rgba(46, 160, 115, 0.07)';
    ctx.fillRect(pad.l, yD(-10), pw, yD(20) - yD(-10));

    // Yatay dB çizgileri
    for (let db = -10; db <= 120; db += 10) {
      const y = yD(db);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + pw, y);
      ctx.strokeStyle = db === 0 || db === 20 ? 'hsl(206, 20%, 66%)' : 'hsl(206, 16%, 88%)';
      ctx.lineWidth = db === 20 ? 1.25 : 0.85;
      ctx.stroke();

      ctx.fillStyle = 'hsl(210, 18%, 35%)';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${db}`, pad.l - 7, y + 3.5);
    }

    // Dikey frekans çizgileri + aktif frekans vurgusu
    AUD_FREQS.forEach((hz) => {
      const x = xF(hz);
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + ph);
      ctx.strokeStyle = hz === state.freq ? 'rgba(18, 122, 145, 0.45)' : 'hsl(206, 16%, 86%)';
      ctx.lineWidth = hz === state.freq ? 1.8 : 0.85;
      ctx.stroke();

      ctx.fillStyle = hz === state.freq ? 'hsl(194, 82%, 24%)' : 'hsl(210, 28%, 18%)';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(hz >= 1000 ? `${hz / 1000}k` : `${hz}`, x, pad.t - 10);
    });

    ctx.strokeStyle = 'hsl(210, 22%, 34%)';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(pad.l, pad.top || pad.t, pw, ph);

    // Gerçek Eşik Karşılaştırma Katmanı (açıksa yarı saydam kesikli çizgiler)
    if (state.showEvalOverlay) {
      const pat = getPatient();
      ['right', 'left'].forEach((ear) => {
        const col = ear === 'right' ? 'rgba(214, 40, 57, 0.42)' : 'rgba(33, 118, 232, 0.42)';
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        AUD_FREQS.forEach((hz, idx) => {
          const trueAC = pat.ears[ear].bc[hz] + pat.ears[ear].abg[hz];
          const px = xF(hz);
          const py = yD(trueAC);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      });
    }

    // Kaydedilen Hava Yolu Çizgileri ve Sembolleri
    ['right', 'left'].forEach((ear) => {
      const col = ear === 'right' ? 'hsl(354, 76%, 47%)' : 'hsl(214, 82%, 45%)';
      const acMap = state.recorded[ear].ac;
      const pts = AUD_FREQS
        .filter((hz) => acMap[hz] && !acMap[hz].nr)
        .map((hz) => ({ hz, x: xF(hz), y: yD(acMap[hz].db), ...acMap[hz] }));

      if (pts.length > 1) {
        ctx.beginPath();
        pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.1;
        ctx.stroke();
      }

      AUD_FREQS.forEach((hz) => {
        const rec = acMap[hz];
        if (!rec) return;
        const cx = xF(hz);
        const cy = yD(rec.db);
        ctx.strokeStyle = col;
        ctx.fillStyle = '#ffffff';
        ctx.lineWidth = 2.3;

        if (ear === 'right') {
          if (rec.masked) {
            // Sağ Maskeli HY: Kırmızı Üçgen (△)
            ctx.beginPath();
            ctx.moveTo(cx, cy - 6.5);
            ctx.lineTo(cx + 6.2, cy + 5.2);
            ctx.lineTo(cx - 6.2, cy + 5.2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            // Sağ Maskesiz HY: Kırmızı Daire (O)
            ctx.beginPath();
            ctx.arc(cx, cy, 5.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        } else if (rec.masked) {
          // Sol Maskeli HY: Mavi Kare (□)
          ctx.fillRect(cx - 5.4, cy - 5.4, 10.8, 10.8);
          ctx.strokeRect(cx - 5.4, cy - 5.4, 10.8, 10.8);
        } else {
          // Sol Maskesiz HY: Mavi Çarpı (X)
          const s = 5.6;
          ctx.beginPath();
          ctx.moveTo(cx - s, cy - s);
          ctx.lineTo(cx + s, cy + s);
          ctx.moveTo(cx + s, cy - s);
          ctx.lineTo(cx - s, cy + s);
          ctx.stroke();
        }

        if (rec.nr) {
          ctx.beginPath();
          ctx.moveTo(cx + 4, cy + 5);
          ctx.lineTo(cx + 11, cy + 12);
          ctx.stroke();
        }
      });

      // Kemik Yolu Sembolleri (<, [, >, ])
      const bcMap = state.recorded[ear].bc;
      BC_FREQS.forEach((hz) => {
        const rec = bcMap[hz];
        if (!rec) return;
        const cx = xF(hz) + (ear === 'right' ? -10 : 10);
        const cy = yD(rec.db) + 4.5;
        const sym = getSymbolLabel(ear, 'bc', rec.masked);
        ctx.fillStyle = col;
        ctx.font = '700 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sym, cx, cy);
      });
    });

    // Canlı Nişangah İmleci
    const curX = xF(state.freq);
    const curY = yD(state.ch1Db);
    ctx.save();
    ctx.beginPath();
    ctx.arc(curX, curY, 8.5, 0, Math.PI * 2);
    ctx.strokeStyle = state.testEar === 'right' ? 'rgba(214, 40, 57, 0.4)' : 'rgba(33, 118, 232, 0.4)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  function renderEvaluationPanel() {
    if (!state.showEvalOverlay) {
      evalContainerEl.innerHTML = '';
      return;
    }

    const pat = getPatient();
    let testedPoints = 0;
    let accuratePoints = 0;
    const warnings = [];
    const ia = state.transducer === 'er3a' ? 60 : 40;

    ['right', 'left'].forEach((ear) => {
      const opp = ear === 'right' ? 'left' : 'right';
      AUD_FREQS.forEach((hz) => {
        const trueAC = pat.ears[ear].bc[hz] + pat.ears[ear].abg[hz];
        const oppBC = pat.ears[opp].bc[hz];
        const maskRequired = trueAC - oppBC >= ia;
        const rec = state.recorded[ear].ac[hz];
        if (rec) {
          testedPoints++;
          const err = Math.abs(rec.db - trueAC);
          if (err <= 5 && (!maskRequired || rec.masked)) {
            accuratePoints++;
          } else if (maskRequired && !rec.masked) {
            warnings.push(`${ear === 'right' ? 'Sağ' : 'Sol'} HY ${hz} Hz: Çapraz işitme farkı (${trueAC - oppBC} dB ≥ IA) nedeniyle maskesiz ölçüm gölge eğrisinde (${rec.db} dB) kaldı; gerçek eşik ${trueAC} dB HL!`);
          } else if (err > 5) {
            warnings.push(`${ear === 'right' ? 'Sağ' : 'Sol'} HY ${hz} Hz: Kaydedilen ${rec.db} dB HL, gerçek eşik ${trueAC} dB HL (±5 dB dışına çıktı).`);
          }
        }
      });
    });

    const pct = testedPoints > 0 ? Math.round((accuratePoints / testedPoints) * 100) : 0;

    evalContainerEl.innerHTML = `
      <div class="clinical-panel" style="border-left:4px solid var(--accent-primary);">
        <div class="clinical-panel__title">
          <span>Sanal Hasta Gerçek Eşik &amp; Maskeleme Doğruluk Raporu</span>
          <span class="status-badge ${pct >= 80 ? 'status-badge--ok' : 'status-badge--warn'}">
            Doğruluk: %${pct} (${accuratePoints}/${testedPoints} Nokta ±5 dB Uyumlu)
          </span>
        </div>

        <div class="clinical-table-wrap" style="margin-bottom:0.85rem;">
          <table class="clinical-table">
            <thead>
              <tr>
                <th>Kulak / Yol</th>
                ${AUD_FREQS.map((hz) => `<th>${hz} Hz</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong style="color:var(--ear-right);">Sağ Gerçek HY / KY</strong></td>
                ${AUD_FREQS.map((hz) => {
                  const bc = pat.ears.right.bc[hz];
                  const ac = bc + pat.ears.right.abg[hz];
                  return `<td class="mono-readout">${ac} / ${hz <= 4000 ? bc : '—'}</td>`;
                }).join('')}
              </tr>
              <tr>
                <td><strong style="color:var(--ear-left);">Sol Gerçek HY / KY</strong></td>
                ${AUD_FREQS.map((hz) => {
                  const bc = pat.ears.left.bc[hz];
                  const ac = bc + pat.ears.left.abg[hz];
                  return `<td class="mono-readout">${ac} / ${hz <= 4000 ? bc : '—'}</td>`;
                }).join('')}
              </tr>
            </tbody>
          </table>
        </div>

        ${warnings.length > 0 ? `
          <div class="clinical-alert clinical-alert--warn">
            <strong>Klinik Geri Bildirimler:</strong>
            <ul style="margin:0.35rem 0 0; padding-left:1.2rem;">
              ${warnings.slice(0, 5).map((w) => `<li>${w}</li>`).join('')}
            </ul>
          </div>
        ` : testedPoints > 0 ? `
          <div class="clinical-alert clinical-alert--info">
            Kaydettiğiniz tüm eşikler ve maskeleme kararları hastanın gerçek odyolojik profiliyle ±5 dB klinik tolerans içinde tam uyumlu!
          </div>
        ` : `
          <div class="clinical-alert">
            Henüz odyograma eşik kaydetmediniz. Konsoldan uyaran verip <strong>"EŞİK KAYDET"</strong> düğmesiyle noktalarınızı işleyin.
          </div>
        `}
      </div>
    `;
  }

  // Klavye kısayolları (Yalnızca odyometre görünümü aktifken çalışır)
  document.addEventListener('keydown', (e) => {
    if (!container.classList.contains('is-active')) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

    const maxCh1 = state.transducer === 'bone' ? 75 : 115;
    if (e.code === 'Space') {
      e.preventDefault();
      triggerTonePresentation();
    } else if (e.code === 'ArrowUp') {
      e.preventDefault();
      state.ch1Db = Math.max(-10, state.ch1Db - 5);
      renderHardwareConsole();
      drawClinicalAudiogram();
    } else if (e.code === 'ArrowDown') {
      e.preventDefault();
      state.ch1Db = Math.min(maxCh1, state.ch1Db + 5);
      renderHardwareConsole();
      drawClinicalAudiogram();
    } else if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      storeCurrentThreshold({ noResponse: false });
    }
  });

  function renderAll() {
    renderToolbarAndBanner();
    renderLearnPanel();
    renderHardwareConsole();
    renderChartCard();
    renderEvaluationPanel();
  }

  renderAll();
}
