/**
 * Türkiye Odyoloji — İşitme Cihazı Donanımı, Fiziksel Tuşlar, Kalıp Akustiği,
 * Hasta Uygulama (Fitting) ve Gerçek Kulak Ölçümü (REM / Verifit2 SPL-o-gram) Simülatörü
 */

import { audioEngine } from '../audio-engine.js';

const BANDS = [250, 500, 1000, 2000, 4000, 8000];

const DEVICE_STYLES = {
  ric: {
    id: 'ric',
    code: 'RIC / RITE',
    name: 'Hoparlör Kanal İçi (Receiver-in-Canal)',
    tag: 'Hafif – İleri İK · Kozmetik & Doğal Ses',
    hotspots: [
      {
        id: 'mics',
        x: 175,
        y: 66,
        label: 'Çift Yönlü Mikrofonlar',
        badge: 'GİRİŞ TRANSDÜSERİ · YÖNLÜLÜK',
        desc: 'Ön ve arka mikrofon portları arasındaki milisaniyelik faz gecikmesini kullanarak arka plandaki gürültüyü bastırır ve karşıdaki konuşmacıya odaklanır (Adaptif Beamforming).',
        specs: [
          ['Gürültüde SNR Kazancı', '+3.5 ile +6.0 dB iyileşme'],
          ['Modlar', 'Omni / Sabit Yönlü / Adaptif Otomatik'],
          ['Klinik Bakım', '3 ayda bir mikrofon filtre fırçalaması']
        ]
      },
      {
        id: 'rocker',
        x: 132,
        y: 112,
        label: 'Çok Fonksiyonlu Rocker Tuşu',
        badge: 'KULLANICI KONTROLÜ · SES & PROGRAM',
        desc: 'Kısa basışta ses seviyesini ±2 dB değiştirip onay bipi verir; 2 saniye basılı tutulduğunda dinleme programları (P1–P4) arasında geçiş yapar; 3.5 saniye basılı tutulduğunda cihazı uyku/uçuş moduna alır.',
        specs: [
          ['Kısa Basış (<0.5 sn)', 'Ses +2 dB / -2 dB (Tek bip)'],
          ['Orta Basış (~2 sn)', 'Program Geçişi P1→P2→P3→P4 (Program sayısı kadar bip)'],
          ['Pediatrik Kural', 'Bebeklerde yazılım üzerinden devre dışı bırakılır!']
        ]
      },
      {
        id: 'battery',
        x: 138,
        y: 172,
        label: 'Li-Ion Şarj / 312 Pil Yuvası',
        badge: 'GÜÇ KAYNAĞI & TELECOIL',
        desc: 'Modern RIC cihazlarda 24 saat kullanım sunan endüktif Li-Ion şarj hücresi veya 312 numara (Kahverengi) Çinko-Hava pil kapağı bulunur. Yanında indüksiyon döngüsü için T-Coil bobini yer alır.',
        specs: [
          ['Standart Pil Kodu', '312 Numara — Kahverengi Etiket (1.45V)'],
          ['Çinko-Hava Kuralı', 'Etiket söküldükten sonra oksijen aktivasyonu için 1–2 dk beklenir!'],
          ['Çocuk Kilidi', '36 ay altı çocuklarda Tamper-Proof kilit zorunludur']
        ]
      },
      {
        id: 'wire',
        x: 256,
        y: 95,
        label: 'İnce Receiver Kablosu',
        badge: 'ELEKTRİKSEL İLETİM HATTI',
        desc: 'BTE cihazlardaki akustik ses hortumunun aksine, RIC cihazda gövdeden kanala akustik ses değil elektrik sinyali taşınır; bu sayede hortum rezonans tepecikleri oluşmaz ve geniş bant (8–10 kHz) yanıt elde edilir.',
        specs: [
          ['Boy Ölçüleri', '0, 1, 2, 3, 4 (Pinna anatomisine göre ölçülür)'],
          ['Avantaj', 'Düşük distorsiyon, pürüzsüz yüksek frekans yanıtı'],
          ['Kontrendikasyon', 'Kronik akıntılı (otore) ve timpanik perforasyonlu kulaklar']
        ]
      },
      {
        id: 'receiver',
        x: 332,
        y: 178,
        label: 'Kanal İçi Receiver & Kubbe (Dome)',
        badge: 'ÇIKIŞ TRANSDÜSERİ · S / M / P / UP',
        desc: 'Sesi doğrudan timpanik membrana 4–6 mm mesafede üreten minyatür hoparlör ve silikon kubbedir (Açık, Lale, Kapalı, Power Çift Kubbe veya Mikro-Kalıp). Serümen (buşon) filtresi uç kısmındadır.',
        specs: [
          ['Receiver Güçleri', 'S (60 dB), M (75 dB), P (85 dB), UP (100 dB kalıplı)'],
          ['Açık Kubbe (Open)', 'Alçak frekansları doğal bırakır, oklüzyonu sıfırlar'],
          ['Arıza Nedeni #1', 'Tıkalı Wax-Guard (Serümen filtresi) — Ayda bir değiştirilir']
        ]
      }
    ]
  },
  bte: {
    id: 'bte',
    code: 'BTE + KALIP',
    name: 'Kulak Arkası + Boynuz & Özel Kulak Kalıbı',
    tag: 'Pediatrik Altın Standart · Orta – Çok İleri İK',
    hotspots: [
      {
        id: 'earhook',
        x: 224,
        y: 56,
        label: 'Boynuz (Earhook) & Akustik Damper',
        badge: 'AKUSTİK FİLTRELEME · 680–2200 Ω',
        desc: 'Cihaz içindeki güçlü hoparlörden çıkan sesi #13 hortuma yönlendiren boynuzdur. İçindeki sinterlenmiş metal/ağ Akustik Damper 1000–2000 Hz rezonans sivriliklerini yumuşatır.',
        specs: [
          ['Damper Etkisi', '1–2 kHz orta frekans rezonans tepeciklerini düzleştirir'],
          ['Pediatrik Boynuz', 'Küçük kulak kepçesi için mini pediatrik boynuz seçilir'],
          ['Bakım', 'Nem damlacığı damper filtresini tıkayabilir (Puar ile kurutulur)']
        ]
      },
      {
        id: 'rocker',
        x: 130,
        y: 112,
        label: 'Rocker Ses / Program Tuşu & LED',
        badge: 'FİZİKSEL KONTROL & EBEVEYN LED’İ',
        desc: 'Ses ve program kontrolü sağlar. Pediatrik BTE modellerinde ebeveyn ve öğretmenin cihazın çalıştığını görmesi için gövde üzerinde durum LED’i bulunur.',
        specs: [
          ['Ses Aralığı', 'Başlangıç ayarının ±6 dB çevresinde kademeli değişim'],
          ['Telecoil / Roger-FM', 'Okulda FM / Uzak Mikrofon (DAI) entegrasyonu'],
          ['Dayanıklılık', 'IP68 su, ter ve toz koruması']
        ]
      },
      {
        id: 'battery',
        x: 142,
        y: 178,
        label: '13 / 675 Pil Yuvası & Tamper-Proof Kilit',
        badge: 'YÜKSEK KAPASİTE & PEDİATRİK GÜVENLİK',
        desc: 'Power ve Super-Power BTE cihazlarda yüksek akım ve MPO gereksinimini karşılamak için 13 (Turuncu) veya 675 (Mavi) pil kullanılır. Bebeklerde pil yutma riskine karşı kilitli kapak hayati önemdedir.',
        specs: [
          ['13 Numara Pil', 'Turuncu Etiket (290–310 mAh)'],
          ['675 Numara (SP/UP)', 'Mavi Etiket (600+ mAh — Koklear İmplant ve UP BTE)'],
          ['Güvenlik Standardı', 'IEC 60601-2-66 Çocuk Pil Kilidi']
        ]
      },
      {
        id: 'mold',
        x: 325,
        y: 168,
        label: 'Özel Kulak Kalıbı, Vent & Libby Horn',
        badge: 'SAV AKUSTİĞİ · VENT / DAMPER / BOYNUZ',
        desc: 'Büyüyen çocuk kulağında 3–6 ayda bir yenilenen yumuşak silikon (biopor) veya yetişkinde sert akrilik kalıptır. Vent çapı alçak frekansları, Libby boynuz hortum tiz frekansları şekillendirir.',
        specs: [
          ['Paralel Vent (0.8–3 mm)', '<750 Hz bas kazancını ve oklüzyonu azaltır'],
          ['Libby Horn (2→4 mm)', '3000–6000 Hz yüksek frekansları +8–10 dB güçlendirir'],
          [' Hortum Değişimi', '#13 PVC hortum sertleştiğinde (4–6 ayda bir) yenilenmelidir']
        ]
      }
    ]
  },
  cic: {
    id: 'cic',
    code: 'ITC / CIC',
    name: 'Kanal İçi Özel Kalıp Cihaz (Custom In-Canal)',
    tag: 'Pinna Doğal Yönlülüğü · Hafif – Orta-İleri İK',
    hotspots: [
      {
        id: 'faceplate',
        x: 168,
        y: 120,
        label: 'Ön Yüzey (Faceplate), Mikrofon & Mini Buton',
        badge: 'KONKA / KANAL GİRİŞİ YERLEŞİMİ',
        desc: 'Mikrofon doğrudan dış kulak yolu girişinde yer aldığı için kulak kepçesinin (pinna ve konka) doğal yüksek frekans yönlülük ipuçlarından yararlanır. Çıkarma misinası (removal cord) ve mini program butonu buradadır.',
        specs: [
          ['Pil Tipi', '10 Numara (Sarı Etiket — En küçük pil, 3–5 gün ömür) veya 312'],
          ['Pinna Avantajı', '4–6 kHz doğal aurikula yönlülüğü korunur'],
          ['Kısıtlılık', 'CIC boyutta tek mikrofon bulunduğu için çift mikrofon yönlülüğü yoktur']
        ]
      },
      {
        id: 'ventcanal',
        x: 255,
        y: 148,
        label: 'Akrilik Kabuk & İç Vent Kanalı',
        badge: '3D TARAMA ÖZEL KABUK',
        desc: 'Hastanın kulak izi (silikon ölçü veya 3D lazer kulak taraması) alınarak kişiye özel üretilir. Dar dış kulak yollarında büyük pil ve receiver sığarken yeterli vent açmak zorlaşabilir (oklüzyon riski!).',
        specs: [
          ['Oklüzyon Riski', '500 Hz normal işitenlerde dar ventli CIC kendi sesini yankılatır!'],
          ['Pediatrik Kullanım', '12–14 yaş altı büyüyen DKY ve sert kabuk travma riski nedeniyle UYGUN DEĞİLDİR'],
          ['Serümen Koruması', 'Kanal ucundaki HF3/HF4 filtre düzenli değiştirilmelidir']
        ]
      }
    ]
  }
};

const FITTING_PATIENTS = [
  {
    id: 'fit-kemal',
    tag: 'VAKA 01 · YETİŞKİN PRESBİAKUZİ',
    age: '68 Yaş · Emekli Öğretmen',
    name: 'Kemal Bey — Yüksek Frekans Eğimli SNHL',
    dx: '250–500 Hz Normal, 2–8 kHz Orta-İleri SNHL',
    quote: '“Sesleri duyuyorum ama eşim ve torunlarım konuşurken kelimeleri yuvarlıyorlar gibi geliyor; kulağımı tıkayan bir şey istemiyorum.”',
    isPediatric: false,
    audiogram: { 250: 15, 500: 20, 1000: 35, 2000: 55, 4000: 70, 8000: 80 },
    ucl: { 250: 100, 500: 102, 1000: 104, 2000: 105, 4000: 106, 8000: 105 },
    ideal: {
      style: 'ric',
      power: 'M',
      coupling: 'open_dome',
      formula: 'nal-nl2',
      tamperLock: false
    }
  },
  {
    id: 'fit-selin',
    tag: 'VAKA 02 · AKTİF İŞ YAŞAMI',
    age: '41 Yaş · Avukat',
    name: 'Selin Hanım — Orta-İleri Düz SNHL',
    dx: 'Tüm Frekanslarda 55–75 dB Düz Koklear İK',
    quote: '“Duruşma salonunda ve kalabalık yemeklerde konuşmaları kaçırıyorum. Eski açık kubbeli deneme cihazım sürekli ıslık çalıyordu!”',
    isPediatric: false,
    audiogram: { 250: 55, 500: 60, 1000: 65, 2000: 65, 4000: 70, 8000: 75 },
    ucl: { 250: 106, 500: 108, 1000: 108, 2000: 110, 4000: 110, 8000: 108 },
    ideal: {
      style: 'ric', // veya bte
      power: 'P',
      coupling: 'power_dome', // veya mold_small_vent
      formula: 'nal-nl2',
      tamperLock: false
    }
  },
  {
    id: 'fit-deniz',
    tag: 'VAKA 03 · PEDİATRİK FITTING',
    age: '3.5 Yaş · Okul Öncesi Çocuk',
    name: 'Deniz — Bilateral İleri Derece SNHL',
    dx: '65–90 dB İleri SNHL · Kritik Dil Gelişimi Dönemi',
    quote: 'Ebeveyn Notu: “Kreşte öğretmenini ve tüm konuşma seslerini eksiksiz duymasını, pili ağzına götürememesini istiyoruz.”',
    isPediatric: true,
    audiogram: { 250: 65, 500: 70, 1000: 75, 2000: 80, 4000: 85, 8000: 90 },
    ucl: { 250: 114, 500: 116, 1000: 118, 2000: 120, 4000: 120, 8000: 118 },
    ideal: {
      style: 'bte',
      power: 'UP',
      coupling: 'soft_mold',
      formula: 'dsl-v5',
      tamperLock: true
    }
  }
];

// Ortalama 65 dB SPL konuşma giriş spektrumu (LTASS 1/3 oktav bant seviyeleri dB SPL)
const LTASS_65_SPL = { 250: 56, 500: 61, 1000: 58, 2000: 53, 4000: 48, 8000: 42 };
// dB HL -> Kulak zarı dB SPL dönüşüm ofseti (REDD + doğal REUR yaklaşıklaması)
const HL_TO_EARDRUM_SPL = { 250: 16, 500: 11, 1000: 7, 2000: 11, 4000: 13, 8000: 14 };

function computePrescriptionTargets(audiogram, formula = 'nal-nl2', isPediatric = false) {
  // 65 dB konuşma girişi için hedef REAR (dB SPL) ve hedef IG (Insertion Gain dB)
  const pta = (audiogram[500] + audiogram[1000] + audiogram[2000]) / 3;
  const targetsSPL = {};
  const targetGains = {};

  BANDS.forEach((hz) => {
    const hl = audiogram[hz];
    const threshSPL = hl + HL_TO_EARDRUM_SPL[hz];
    let gain = 0;

    if (formula === 'dsl-v5') {
      // DSL v5.0: tüm konuşma bandını eşik üzerine taşımayı hedefleyen daha yüksek kazanç (özellikle pediatrik)
      const dslFactor = isPediatric ? 0.62 : 0.54;
      gain = Math.max(0, Math.round((hl - 12) * dslFactor + (hz >= 2000 ? 6 : 2)));
    } else {
      // NAL-NL2: modifiye yarım-üçte bir kazanç kuralı + alçak frekans gürlük tasarrufu
      const freqWeight = hz === 250 ? -5 : hz === 500 ? -2 : hz === 1000 ? 1 : hz === 2000 ? 4 : hz === 4000 ? 5 : 2;
      gain = Math.max(0, Math.round(0.31 * hl + 0.15 * pta + freqWeight - 3));
    }

    targetGains[hz] = gain;
    targetsSPL[hz] = Math.min(122, Math.max(threshSPL + 3, LTASS_65_SPL[hz] + gain));
  });

  return { targetGains, targetsSPL };
}

function renderDeviceAnatomySVG(styleKey, selectedHotspotId) {
  const dev = DEVICE_STYLES[styleKey];
  let bodyMarkup = '';

  if (styleKey === 'ric') {
    bodyMarkup = `
      <!-- Kulak arkası zarif RIC gövdesi -->
      <path d="M115,175 C105,125 116,74 162,55 C192,42 218,52 225,74 C210,88 184,108 170,152 C164,172 154,190 132,190 C120,190 117,183 115,175 Z"
        fill="hsl(206, 22%, 28%)" stroke="hsl(208, 28%, 16%)" stroke-width="2.5" />
      <!-- Rocker Tuşu -->
      <rect x="112" y="96" width="11" height="34" rx="4" fill="hsl(194, 72%, 36%)" stroke="#fff" stroke-width="1.2" class="ha-svg-rocker-btn" />
      <!-- İnce Receiver Teli -->
      <path d="M222,68 C268,66 286,115 296,154 C304,178 318,182 332,178" fill="none" stroke="hsl(205, 25%, 52%)" stroke-width="3" />
      <!-- Kanal İçi Receiver ve Açık Silikon Kubbe -->
      <rect x="316" y="169" width="24" height="15" rx="4" fill="hsl(210, 22%, 32%)" />
      <path d="M336,161 C355,163 360,190 336,192 C343,182 343,171 336,161 Z" fill="rgba(18, 128, 152, 0.35)" stroke="hsl(194, 78%, 28%)" stroke-width="2" />
    `;
  } else if (styleKey === 'bte') {
    bodyMarkup = `
      <!-- Güçlü BTE gövdesi -->
      <path d="M108,182 C96,125 110,66 164,46 C194,35 216,45 222,60 C205,82 186,114 176,165 C171,188 156,196 128,196 C114,196 110,190 108,182 Z"
        fill="hsl(208, 24%, 25%)" stroke="hsl(210, 30%, 15%)" stroke-width="2.6" />
      <!-- Boynuz (Earhook + Damper) -->
      <path d="M218,54 C244,44 268,58 272,88" fill="none" stroke="hsl(196, 40%, 62%)" stroke-width="7" stroke-linecap="round" />
      <rect x="242" y="50" width="11" height="8" rx="2" fill="hsl(36, 85%, 50%)" />
      <!-- #13 PVC Hortum -->
      <path d="M272,88 C278,125 288,150 314,164" fill="none" stroke="rgba(95, 165, 185, 0.75)" stroke-width="5.5" />
      <!-- Özel Kulak Kalıbı + Paralel Vent -->
      <path d="M302,142 C336,134 362,155 356,184 C350,204 316,204 304,186 C296,174 296,152 302,142 Z"
        fill="rgba(22, 148, 168, 0.25)" stroke="hsl(194, 76%, 28%)" stroke-width="2.2" />
      <line x1="302" y1="184" x2="355" y2="184" stroke="hsl(354, 75%, 48%)" stroke-width="2.2" stroke-dasharray="4 2" />
      <rect x="105" y="96" width="12" height="38" rx="4" fill="hsl(194, 72%, 36%)" stroke="#fff" stroke-width="1.2" />
    `;
  } else {
    bodyMarkup = `
      <!-- Kanal İçi Özel Kalıp (ITC / CIC) -->
      <path d="M158,76 C182,74 214,88 258,112 C292,130 316,138 320,158 C324,178 296,192 254,186 C206,180 164,172 154,144 C146,120 146,78 158,76 Z"
        fill="hsl(24, 38%, 68%)" stroke="hsl(22, 34%, 38%)" stroke-width="2.4" />
      <!-- Ön Faceplate + Pil Kapağı + Çıkarma Misinası -->
      <ellipse cx="160" cy="126" rx="16" ry="46" fill="hsl(24, 30%, 54%)" stroke="hsl(22, 34%, 32%)" stroke-width="2" />
      <circle cx="160" cy="108" r="6" fill="hsl(210, 24%, 24%)" />
      <path d="M152,154 C124,164 112,182 106,196" fill="none" stroke="hsl(204, 30%, 62%)" stroke-width="2.2" />
      <circle cx="105" cy="197" r="4" fill="hsl(204, 30%, 62%)" />
      <!-- İç Vent Tüpü ve Serümen Filtresi -->
      <line x1="164" y1="154" x2="314" y2="168" stroke="hsl(194, 76%, 30%)" stroke-width="2.4" stroke-dasharray="5 3" />
      <circle cx="318" cy="156" r="6" fill="#ffffff" stroke="hsl(210, 24%, 30%)" stroke-width="2" />
    `;
  }

  return `
    <svg class="ha-device-svg" viewBox="0 0 430 230" role="img" aria-label="${dev.name} Anatomik Şeması">
      <text x="18" y="26" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="hsl(194, 80%, 24%)">${dev.code} · DONANIM ŞEMASI</text>
      ${bodyMarkup}
      ${dev.hotspots.map((hs, i) => `
        <g class="ha-hotspot ${hs.id === selectedHotspotId ? 'is-selected' : ''}" data-ha-hotspot="${hs.id}">
          <circle class="ha-hotspot-ring" cx="${hs.x}" cy="${hs.y}" r="14" />
          <circle class="ha-hotspot-dot" cx="${hs.x}" cy="${hs.y}" r="6" />
          <text x="${hs.x}" y="${hs.y + 19 + (i % 2) * 5}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.2" font-weight="700" fill="hsl(210, 34%, 16%)">${i + 1}</text>
        </g>
      `).join('')}
    </svg>
  `;
}

function renderSAVAcousticsSVG(ventMm, damperOhm, hornOn) {
  // SAV Akustiği Frekans Tepkisi Fark Eğrisi (250 Hz .. 8000 Hz, -18 dB .. +14 dB)
  const freqs = [250, 500, 1000, 1500, 2000, 3000, 4000, 6000];
  const xIdx = (i) => 44 + (i / (freqs.length - 1)) * 336;
  const yDb = (db) => 95 - (db / 18) * 65;

  const pts = freqs.map((hz, i) => {
    let delta = 0;
    // Vent etkisi (<1000 Hz düşük frekans sızıntısı)
    if (hz === 250) delta -= ventMm * 4.5;
    else if (hz === 500) delta -= ventMm * 3.1;
    else if (hz === 1000) delta += ventMm >= 2.0 ? 2.5 : -ventMm * 0.6; // Vent-associated resonance

    // Damper etkisi (1000 - 2000 Hz rezonans sönümlemesi)
    const rawPeak = hz === 1500 ? 6.5 : hz === 1000 || hz === 2000 ? 3.5 : 0;
    const dampCut = damperOhm === 2200 ? 6.2 : damperOhm === 680 ? 3.6 : 0;
    if (rawPeak > 0) delta += Math.max(-1.5, rawPeak - dampCut);

    // Libby Boynuz (Horn) etkisi (3000 - 6000 Hz +9 dB artış)
    if (hornOn) {
      if (hz === 3000) delta += 5.5;
      if (hz === 4000) delta += 9.2;
      if (hz === 6000) delta += 7.5;
    }

    const clamped = Math.max(-16, Math.min(15, delta));
    return `${xIdx(i).toFixed(1)},${yDb(clamped).toFixed(1)}`;
  });

  return `
    <svg viewBox="0 0 405 165" role="img" aria-label="SAV Kalıp Akustiği Frekans Tepki Eğrisi">
      <line x1="44" y1="${yDb(0)}" x2="380" y2="${yDb(0)}" stroke="hsl(210, 18%, 68%)" stroke-width="1.2" stroke-dasharray="4 3" />
      <text x="38" y="${yDb(10) + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="hsl(210,20%,36%)">+10</text>
      <text x="38" y="${yDb(0) + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="hsl(210,20%,36%)">0dB</text>
      <text x="38" y="${yDb(-10) + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="hsl(210,20%,36%)">-10</text>

      ${freqs.map((hz, i) => `
        <line x1="${xIdx(i)}" y1="20" x2="${xIdx(i)}" y2="142" stroke="hsl(210, 16%, 90%)" />
        <text x="${xIdx(i)}" y="156" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.8" fill="hsl(210,24%,24%)">${hz >= 1000 ? `${hz / 1000}k` : hz}</text>
      `).join('')}

      <rect x="44" y="20" width="336" height="122" fill="none" stroke="hsl(210, 20%, 42%)" />
      <polyline fill="none" stroke="hsl(194, 82%, 26%)" stroke-width="2.8" points="${pts.join(' ')}" />
    </svg>
  `;
}

export function initHearingAidSim(container) {
  if (!container) return;

  const firstPat = FITTING_PATIENTS[0];
  const initTargets = computePrescriptionTargets(firstPat.audiogram, 'nal-nl2', false);

  const state = {
    activeStage: 'both', // 'hardware' | 'fitting' | 'both'
    // Bölüm 1: Donanım ve Tuşlar
    hwStyle: 'ric',
    selectedHotspotId: 'rocker',
    devicePowerOn: true,
    flightMode: false,
    programIdx: 0, // 0..3
    volumeTrimDb: 0, // -6 .. +6 dB
    tactileLog: 'Cihaz Açık · P1 (Otomatik Sakin Ortam) · Ses: 0 dB referans',
    ventMm: 2.5,
    damperOhm: 680,
    hornOn: true,

    // Bölüm 2: Hasta Fitting & REM
    patientId: firstPat.id,
    fitStyle: 'ric',
    fitPower: 'M',
    fitCoupling: 'open_dome', // 'open_dome' | 'power_dome' | 'soft_mold' | 'vented_mold'
    fitFormula: 'nal-nl2', // 'nal-nl2' | 'dsl-v5'
    dirMic: true,
    noiseRed: true,
    feedbackMgr: true,
    tamperLock: false,
    gains: { ...initTargets.targetGains },
    compressionRatio: 1.8,
    mpoDbSPL: 102,
    playingAudioMode: null, // 'normal' | 'unaided' | 'aided' | null
    evalReport: null
  };

  const PROGRAMS = [
    'P1 · Otomatik (Sakin Ortam)',
    'P2 · Gürültülü Restoran (Yönlü)',
    'P3 · Telecoil (İndüksiyon Döngüsü)',
    'P4 · Canlı Müzik (Geniş Dinamik)'
  ];

  function getPatient() {
    return FITTING_PATIENTS.find((p) => p.id === state.patientId) || FITTING_PATIENTS[0];
  }

  /**
   * Seçilen kubbe/kalıp akustiği + 6 bant kazanç ayarına göre kulak zarındaki gerçek REAR (dB SPL),
   * akustik feedback riski, oklüzyon riski ve SII (%) değerini hesaplar.
   */
  function computeLiveREM() {
    const pat = getPatient();
    const { targetGains, targetsSPL } = computePrescriptionTargets(
      pat.audiogram,
      state.fitFormula,
      pat.isPediatric
    );

    // Kubbe/kalıp sızıntısı: Açık kubbe 250-500 Hz amplifikasyonunu dışarı kaçırır!
    const couplingVentEffect = {
      open_dome: { 250: -14, 500: -10, 1000: -3, 2000: 0, 4000: 0, 8000: 0 },
      vented_mold: { 250: -8, 500: -5, 1000: -1, 2000: 0, 4000: 0, 8000: 0 },
      power_dome: { 250: -2, 500: -1, 1000: 0, 2000: 0, 4000: 0, 8000: 0 },
      soft_mold: { 250: 0, 500: 0, 1000: 1, 2000: 1, 4000: 2, 8000: 1 }
    }[state.fitCoupling];

    // Receiver tavan gücü sınırı
    const maxGainCap =
      state.fitPower === 'S' ? 35 : state.fitPower === 'M' ? 48 : state.fitPower === 'P' ? 62 : 76;

    const rear65 = {};
    const rear80 = {};
    let sumSqErr = 0;
    let unaidedAudibleSum = 0;
    let aidedAudibleSum = 0;
    const siiWeights = { 250: 0.06, 500: 0.16, 1000: 0.24, 2000: 0.28, 4000: 0.20, 8000: 0.06 };

    BANDS.forEach((hz) => {
      const threshSPL = pat.audiogram[hz] + HL_TO_EARDRUM_SPL[hz];
      const unaidedSpeech = LTASS_65_SPL[hz];
      unaidedAudibleSum += siiWeights[hz] * Math.max(0, Math.min(1, (unaidedSpeech + 12 - threshSPL) / 30));

      const effectiveGain = Math.max(0, Math.min(maxGainCap, state.gains[hz] + couplingVentEffect[hz]));
      const out65 = Math.min(state.mpoDbSPL, Math.max(threshSPL - 10, unaidedSpeech + effectiveGain));
      // 80 dB yüksek ses girişi WDRC kompresyon oranına göre sıkıştırılır: +15 / CR
      const out80 = Math.min(state.mpoDbSPL, out65 + Math.round(15 / state.compressionRatio));

      rear65[hz] = Math.round(out65);
      rear80[hz] = Math.round(out80);

      const diff = rear65[hz] - targetsSPL[hz];
      // Açık kubbede normal alçak frekanslarda doğal işitme korunduğu için 250-500 Hz sapması tolere edilir
      if (!(pat.audiogram[hz] <= 25 && hz <= 500)) {
        sumSqErr += diff * diff;
      }

      aidedAudibleSum += siiWeights[hz] * Math.max(0, Math.min(1, (rear65[hz] + 12 - threshSPL) / 30));
    });

    const rmsError = Number(Math.sqrt(sumSqErr / BANDS.length).toFixed(1));
    const unaidedSII = Math.round(unaidedAudibleSum * 100);
    const aidedSII = Math.round(aidedAudibleSum * 100);

    // Akustik uyarı analizleri
    const highFreqGain = Math.max(state.gains[2000], state.gains[4000]);
    const hasFeedback =
      (state.fitCoupling === 'open_dome' && highFreqGain >= 33 && (!state.feedbackMgr || highFreqGain >= 40)) ||
      (state.fitCoupling === 'vented_mold' && highFreqGain >= 46 && !state.feedbackMgr);

    const hasOcclusion =
      pat.audiogram[250] <= 25 &&
      pat.audiogram[500] <= 25 &&
      (state.fitCoupling === 'power_dome' || state.fitCoupling === 'soft_mold' || state.fitStyle === 'cic');

    const exceedsUCL = BANDS.some((hz) => rear80[hz] > pat.ucl[hz] || state.mpoDbSPL > pat.ucl[hz] + 3);

    return {
      targetGains,
      targetsSPL,
      rear65,
      rear80,
      rmsError,
      unaidedSII,
      aidedSII,
      hasFeedback,
      hasOcclusion,
      exceedsUCL
    };
  }

  container.innerHTML = `
    <div class="ha-studio">
      <div class="section-header" style="margin-bottom:0.2rem;">
        <div>
          <span class="section-kicker">AMPLİFİKASYON &amp; GERÇEK KULAK ÖLÇÜMÜ (REM) STÜDYOSU</span>
          <h2 class="section-title">İşitme Cihazı Donanımı, Kalıp Akustiği &amp; Hasta Fitting Simülatörü</h2>
          <p class="section-lead">
            RIC, BTE ve CIC cihazların fiziksel tuşlarını ve SAV kalıp akustiğini inceleyin; sanal hastalara
            NAL-NL2 / DSL v5.0 hedeflerine göre cihaz takıp Verifit2 SPL-o-gram ve canlı ses DSP farkını deneyimleyin.
          </p>
        </div>
      </div>

      <div class="ha-studio-bar">
        <div class="ha-stage-tabs">
          <button type="button" class="ha-stage-tab is-active" data-ha-stage="both" id="ha-tab-both">
            <span class="ha-stage-tab__num">TÜMÜ</span>
            <span>Tam Stüdyo Görünümü</span>
          </button>
          <button type="button" class="ha-stage-tab" data-ha-stage="hardware" id="ha-tab-hw">
            <span class="ha-stage-tab__num">01</span>
            <span>Cihaz Tuşları &amp; Kalıp Akustiği</span>
          </button>
          <button type="button" class="ha-stage-tab" data-ha-stage="fitting" id="ha-tab-fit">
            <span class="ha-stage-tab__num">02</span>
            <span>Hastaya Cihaz Takma &amp; REM Fitting</span>
          </button>
        </div>
        <div class="ha-studio-bar__hint">
          <span>Web Audio 6-Bant İşitme Kaybı &amp; Cihazlı Dinleme DSP Aktif</span>
        </div>
      </div>

      <!-- BÖLÜM 1: Donanım, Tuşlar ve Kalıp Akustiği -->
      <section class="ha-section-block" id="ha-block-hardware"></section>

      <!-- BÖLÜM 2: Sanal Hasta Seçimi, 6-Bant Fitting & REM -->
      <section class="ha-section-block" id="ha-block-fitting"></section>
    </div>
  `;

  const hwBlockEl = container.querySelector('#ha-block-hardware');
  const fitBlockEl = container.querySelector('#ha-block-fitting');

  container.querySelectorAll('[data-ha-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeStage = btn.dataset.haStage;
      container.querySelectorAll('[data-ha-stage]').forEach((b) => b.classList.toggle('is-active', b === btn));
      hwBlockEl.classList.toggle('is-hidden', state.activeStage === 'fitting');
      fitBlockEl.classList.toggle('is-hidden', state.activeStage === 'hardware');
    });
  });

  // =========================================================================
  // BÖLÜM 1: CİHAZ ANATOMİSİ, ROCKER TUŞU & KALIP AKUSTİĞİ RENDER
  // =========================================================================
  function renderHardwareSection() {
    const dev = DEVICE_STYLES[state.hwStyle];
    const activeHs = dev.hotspots.find((h) => h.id === state.selectedHotspotId) || dev.hotspots[0];

    hwBlockEl.innerHTML = `
      <div class="ha-block-banner">
        <div>
          <span class="ha-block-banner__kicker">BÖLÜM 01 · DONANIM, FİZİKSEL TUŞLAR &amp; SAV KALIP AKUSTİĞİ</span>
          <h3 class="ha-block-banner__title">İşitme Cihazı Parçaları ve Etkileşimli Tuş Simülatörü</h3>
          <p class="ha-block-banner__sub">
            Cihaz tipleri arasında geçiş yapın, numaralı anatomik noktalara tıklayın ve fiziksel Rocker tuşunun
            kısa/uzun basış bip geri bildirimlerini canlı deneyin.
          </p>
        </div>
      </div>

      <div class="ha-hw-grid">
        <div class="clinical-panel">
          <div class="ha-style-switcher">
            ${Object.values(DEVICE_STYLES).map((st) => `
              <button type="button" class="ha-style-card-btn ${st.id === state.hwStyle ? 'is-active' : ''}" data-hw-style="${st.id}">
                <span class="ha-style-card-btn__code">${st.code}</span>
                <span class="ha-style-card-btn__name">${st.name.split('(')[0].trim()}</span>
                <span class="ha-style-card-btn__tag">${st.tag}</span>
              </button>
            `).join('')}
          </div>

          <div class="ha-diagram-stage">
            <div class="ha-diagram-stage__top">
              <span class="ha-diagram-stage__caption">Bileşen detayları için numaralı noktalara tıklayın</span>
              <span class="status-badge status-badge--ok">${dev.code}</span>
            </div>
            <div class="ha-svg-wrap">
              ${renderDeviceAnatomySVG(state.hwStyle, activeHs.id)}
            </div>
            <div class="ha-hotspot-pills">
              ${dev.hotspots.map((hs, idx) => `
                <button type="button" class="ha-hotspot-pill ${hs.id === activeHs.id ? 'is-selected' : ''}" data-ha-hotspot="${hs.id}">
                  ${idx + 1}. ${hs.label}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Fiziksel Rocker Tuş & Akustik Bip Simülatörü -->
          <div class="ha-tactile-console">
            <div class="ha-tactile-console__head">
              <h4 class="ha-tactile-console__title">🎛 Fiziksel Cihaz Tuşu (Rocker Switch) &amp; Bip Simülasyonu</h4>
              <span class="ha-led-indicator">
                <span class="ha-led-dot ${!state.devicePowerOn ? 'is-off' : state.flightMode ? 'is-flight' : ''}"></span>
                <span>${!state.devicePowerOn ? 'KAPALI' : state.flightMode ? 'UÇUŞ MODU' : 'AKTİF'}</span>
              </span>
            </div>

            <div class="ha-lcd-strip">
              <div>
                <span class="ha-lcd-cell__lbl">Aktif Program</span>
                <span class="ha-lcd-cell__val">${state.devicePowerOn ? PROGRAMS[state.programIdx].split('·')[0] : 'OFF'}</span>
              </div>
              <div>
                <span class="ha-lcd-cell__lbl">Kullanıcı Ses Trimi</span>
                <span class="ha-lcd-cell__val">${state.volumeTrimDb >= 0 ? '+' : ''}${state.volumeTrimDb} dB</span>
              </div>
              <div>
                <span class="ha-lcd-cell__lbl">Bluetooth / T-Coil</span>
                <span class="ha-lcd-cell__val">${state.flightMode ? 'Kablosuz Kapalı' : state.programIdx === 2 ? 'T-Coil Aktif' : 'BLE Hazır'}</span>
              </div>
            </div>

            <div class="ha-rocker-actions">
              <button type="button" class="instrument-btn" id="ha-btn-vol-up">
                ▲ Kısa Basış (+) · Ses +2 dB
              </button>
              <button type="button" class="instrument-btn" id="ha-btn-vol-down">
                ▼ Kısa Basış (-) · Ses -2 dB
              </button>
              <button type="button" class="instrument-btn is-active" id="ha-btn-prog-hold">
                ⏱ 2 sn Uzun Basış · Program Değiştir (P1–P4)
              </button>
              <button type="button" class="instrument-btn" id="ha-btn-power-hold">
                ⏻ 3.5 sn Basılı Tut · Aç / Kapat &amp; Uçuş Modu
              </button>
            </div>

            <div class="ha-tactile-log">${state.tactileLog}</div>
          </div>
        </div>

        <!-- Sağ Sütun: Seçili Bileşen Detayı, Pil Tablosu & SAV Kalıp Akustiği -->
        <div class="ha-hw-right">
          <div class="ha-spec-inspector">
            <span class="ha-spec-inspector__badge">${activeHs.badge}</span>
            <h4 class="ha-spec-inspector__title">${activeHs.label}</h4>
            <p class="ha-spec-inspector__desc">${activeHs.desc}</p>
            <ul class="ha-spec-kv-list">
              ${activeHs.specs.map((kv) => `
                <li class="ha-spec-kv-item">
                  <strong>${kv[0]}</strong>
                  <span>${kv[1]}</span>
                </li>
              `).join('')}
            </ul>
          </div>

          <!-- SAV Kalıp Akustiği Laboratuvarı -->
          <div class="clinical-panel">
            <div class="clinical-panel__title">
              <span>Kalıp Akustiği Simülatörü (SAV: Vent · Damper · Boynuz)</span>
            </div>

            <div class="ha-acoustics-controls">
              <div>
                <label class="form-label" for="ha-sav-vent">Vent Çapı (&lt;1 kHz)</label>
                <select class="form-select" id="ha-sav-vent">
                  <option value="0" ${state.ventMm === 0 ? 'selected' : ''}>Kapalı (0 mm)</option>
                  <option value="1.2" ${state.ventMm === 1.2 ? 'selected' : ''}>Dar Vent (1.2 mm)</option>
                  <option value="2.5" ${state.ventMm === 2.5 ? 'selected' : ''}>Geniş Vent (2.5 mm)</option>
                </select>
              </div>
              <div>
                <label class="form-label" for="ha-sav-damper">Damper (1–2 kHz)</label>
                <select class="form-select" id="ha-sav-damper">
                  <option value="0" ${state.damperOhm === 0 ? 'selected' : ''}>Filtresiz (Pikli)</option>
                  <option value="680" ${state.damperOhm === 680 ? 'selected' : ''}>680 Ω Beyaz</option>
                  <option value="2200" ${state.damperOhm === 2200 ? 'selected' : ''}>2200 Ω Yeşil</option>
                </select>
              </div>
              <div>
                <label class="form-label" for="ha-sav-horn">Boynuz (&gt;3 kHz)</label>
                <select class="form-select" id="ha-sav-horn">
                  <option value="1" ${state.hornOn ? 'selected' : ''}>4mm Libby Horn (+)</option>
                  <option value="0" ${!state.hornOn ? 'selected' : ''}>Standart #13 Tüp</option>
                </select>
              </div>
            </div>

            <div class="ha-acoustic-svg-box">
              ${renderSAVAcousticsSVG(state.ventMm, state.damperOhm, state.hornOn)}
            </div>

            <!-- Uluslararası Pil Renk Kodları Hızlı Referans -->
            <div class="clinical-table-wrap" style="margin-top:0.85rem;">
              <table class="clinical-table" style="font-size:0.79rem;">
                <thead>
                  <tr>
                    <th>Pil Kodu &amp; Renk</th>
                    <th>Kullanıldığı Cihaz</th>
                    <th>Ortalama Ömür</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span class="ha-battery-swatch"><span class="ha-battery-dot" style="background:#facc15;"></span>10 · Sarı</span></td>
                    <td>CIC / IIC Kanal İçi</td>
                    <td>3 – 5 Gün</td>
                  </tr>
                  <tr>
                    <td><span class="ha-battery-swatch"><span class="ha-battery-dot" style="background:#854d0e;"></span>312 · Kahverengi</span></td>
                    <td>RIC / ITC / Mini BTE</td>
                    <td>5 – 7 Gün</td>
                  </tr>
                  <tr>
                    <td><span class="ha-battery-swatch"><span class="ha-battery-dot" style="background:#f97316;"></span>13 · Turuncu</span></td>
                    <td>Standart &amp; Power BTE / ITE</td>
                    <td>8 – 12 Gün</td>
                  </tr>
                  <tr>
                    <td><span class="ha-battery-swatch"><span class="ha-battery-dot" style="background:#2563eb;"></span>675 · Mavi</span></td>
                    <td>Ultra-Power BTE &amp; Koklear İmplant</td>
                    <td>12 – 18 Gün (Kİ: 2–3g)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    hwBlockEl.querySelectorAll('[data-hw-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.hwStyle = btn.dataset.hwStyle;
        state.selectedHotspotId = DEVICE_STYLES[state.hwStyle].hotspots[0].id;
        renderHardwareSection();
      });
    });

    hwBlockEl.querySelectorAll('[data-ha-hotspot]').forEach((el) => {
      el.addEventListener('click', () => {
        state.selectedHotspotId = el.dataset.haHotspot;
        renderHardwareSection();
      });
    });

    hwBlockEl.querySelector('#ha-btn-vol-up').addEventListener('click', () => {
      if (!state.devicePowerOn) return;
      state.volumeTrimDb = Math.min(6, state.volumeTrimDb + 2);
      audioEngine.playPureTone({ freq: 1400 + state.volumeTrimDb * 60, dbHL: 52, ear: 'both', duration: 0.14 });
      state.tactileLog = `Kısa Basış (+): Kullanıcı ses seviyesi ${state.volumeTrimDb >= 0 ? '+' : ''}${state.volumeTrimDb} dB düzeyine yükseltildi (Onay bipi çalındı).`;
      renderHardwareSection();
    });

    hwBlockEl.querySelector('#ha-btn-vol-down').addEventListener('click', () => {
      if (!state.devicePowerOn) return;
      state.volumeTrimDb = Math.max(-6, state.volumeTrimDb - 2);
      audioEngine.playPureTone({ freq: 1100 + state.volumeTrimDb * 50, dbHL: 50, ear: 'both', duration: 0.14 });
      state.tactileLog = `Kısa Basış (-): Kullanıcı ses seviyesi ${state.volumeTrimDb >= 0 ? '+' : ''}${state.volumeTrimDb} dB düzeyine kısıldı.`;
      renderHardwareSection();
    });

    hwBlockEl.querySelector('#ha-btn-prog-hold').addEventListener('click', () => {
      if (!state.devicePowerOn) return;
      state.programIdx = (state.programIdx + 1) % PROGRAMS.length;
      const beepCount = state.programIdx + 1;
      for (let b = 0; b < beepCount; b++) {
        setTimeout(() => {
          audioEngine.playPureTone({ freq: 1550, dbHL: 55, ear: 'both', duration: 0.12 });
        }, b * 200);
      }
      state.tactileLog = `2 sn Uzun Basış: ${PROGRAMS[state.programIdx]} aktif edildi (${beepCount} adet program onay bipi çalındı).`;
      renderHardwareSection();
    });

    hwBlockEl.querySelector('#ha-btn-power-hold').addEventListener('click', () => {
      if (state.devicePowerOn && !state.flightMode) {
        state.flightMode = true;
        audioEngine.playPureTone({ freq: 920, dbHL: 54, ear: 'both', duration: 0.35 });
        state.tactileLog = 'Uzun Basış: Bluetooth / Kablosuz radyo kapatıldı (Uçuş Modu Aktif — Amplifikasyon devam ediyor).';
      } else if (state.flightMode) {
        state.devicePowerOn = false;
        state.flightMode = false;
        state.tactileLog = '3.5 sn Basılı Tutuldu: İşitme cihazı uyku moduna alındı (KAPALI). Tekrar açmak için bir kez daha basın.';
      } else {
        state.devicePowerOn = true;
        audioEngine.playPureTone({ freq: 1320, dbHL: 54, ear: 'both', duration: 0.25 });
        state.tactileLog = 'Başlangıç Melodisi: İşitme cihazı açıldı · P1 Otomatik mod aktif.';
      }
      renderHardwareSection();
    });

    hwBlockEl.querySelector('#ha-sav-vent').addEventListener('change', (e) => {
      state.ventMm = Number(e.target.value);
      renderHardwareSection();
    });
    hwBlockEl.querySelector('#ha-sav-damper').addEventListener('change', (e) => {
      state.damperOhm = Number(e.target.value);
      renderHardwareSection();
    });
    hwBlockEl.querySelector('#ha-sav-horn').addEventListener('change', (e) => {
      state.hornOn = e.target.value === '1';
      renderHardwareSection();
    });
  }

  // =========================================================================
  // BÖLÜM 2: SANAL HASTA FITTING & VERIFIT2 REM SPL-O-GRAM RENDER
  // =========================================================================
  function startPreviewMode(mode) {
    const pat = getPatient();
    const rem = computeLiveREM();
    state.playingAudioMode = mode;
    audioEngine.startHearingAidPreview({
      mode,
      audiogram: pat.audiogram,
      gains: state.gains,
      feedback: rem.hasFeedback,
      occlusion: rem.hasOcclusion,
      noiseReduction: state.noiseRed
    });
    renderFittingSection();
  }

  function stopPreviewAudio() {
    audioEngine.stopHearingAidPreview();
    state.playingAudioMode = null;
    renderFittingSection();
  }

  function evaluatePatientFitting() {
    const pat = getPatient();
    const rem = computeLiveREM();
    const rubric = [];
    let total = 0;

    // 1. Cihaz Tipi & Pediatrik Uygunluk (20p)
    if (pat.isPediatric) {
      if (state.fitStyle === 'bte' && state.tamperLock) {
        total += 20;
        rubric.push({ name: 'Cihaz & Güvenlik', pts: '20/20', note: 'Pediatrik BTE + Çocuk Pil Kilidi altın standart seçildi.' });
      } else if (state.fitStyle === 'bte') {
        total += 10;
        rubric.push({ name: 'Cihaz & Güvenlik', pts: '10/20', note: 'BTE doğru ancak 3.5 yaş çocukta Çocuk Pil Kilidi (Tamper-Proof) mutlaka açılmalıdır!' });
      } else {
        rubric.push({ name: 'Cihaz & Güvenlik', pts: '0/20', note: '3.5 yaş çocukta büyüyen DKY ve güvenlik nedeniyle RIC/CIC yerine kilitli BTE seçilmelidir!' });
      }
    } else if (state.fitStyle === 'ric' || state.fitStyle === 'bte') {
      total += 20;
      rubric.push({ name: 'Cihaz Tipi', pts: '20/20', note: `${state.fitStyle.toUpperCase()} hastanın kayıp konfigürasyonu ve yaşam tarzıyla uyumlu.` });
    } else if (rem.hasOcclusion) {
      total += 5;
      rubric.push({ name: 'Cihaz Tipi', pts: '5/20', note: 'CIC kanal içi cihaz normal alçak frekanslı hastada oklüzyon yarattı.' });
    } else {
      total += 15;
      rubric.push({ name: 'Cihaz Tipi', pts: '15/20', note: 'Kabul edilebilir ancak çift mikrofon yönlülüğü için RIC/BTE daha avantajlıdır.' });
    }

    // 2. Akustik Kuplaj (Kubbe / Kalıp / Vent - Oklüzyon ve Feedback kontrolü) (25p)
    if (!rem.hasOcclusion && !rem.hasFeedback) {
      if (pat.isPediatric && state.fitCoupling !== 'soft_mold') {
        total += 10;
        rubric.push({ name: 'Kalıp / Kubbe', pts: '10/25', note: 'Pediatrik ileri kayıpta hazır kubbe yerine Yumuşak Silikon Kulak Kalıbı seçilmelidir.' });
      } else {
        total += 25;
        rubric.push({ name: 'Kalıp / Kubbe', pts: '25/25', note: 'Oklüzyon ve feedback oluşturmayan ideal akustik kuplaj!' });
      }
    } else if (rem.hasFeedback) {
      total += 5;
      rubric.push({ name: 'Kalıp / Kubbe', pts: '5/25', note: 'Yüksek kazançla Açık Kubbe kullanıldığı için 3150 Hz akustik ıslık (feedback) oluştu!' });
    } else {
      total += 8;
      rubric.push({ name: 'Kalıp / Kubbe', pts: '8/25', note: 'Alçak frekansları normal hastaya kapalı kalıp/kubbe takıldığı için oklüzyon oluştu!' });
    }

    // 3. Reçeteleme Formülü (NAL-NL2 vs DSL v5.0) (15p)
    if (state.fitFormula === pat.ideal.formula) {
      total += 15;
      rubric.push({ name: 'Reçeteleme', pts: '15/15', note: `${state.fitFormula.toUpperCase()} bu yaş ve klinik profil için doğru hedef formül.` });
    } else {
      total += 6;
      rubric.push({ name: 'Reçeteleme', pts: '6/15', note: pat.isPediatric ? 'Pediatrik dil gelişiminde konuşma duyulabilirliği için DSL v5.0 tercih edilir.' : 'Yetişkinde dinleme konforu ve anlaşılırlık dengesi için NAL-NL2 önerilir.' });
    }

    // 4. REM REAR Hedef Uyumu (±5 dB RMS) (25p)
    if (rem.rmsError <= 5.0) {
      total += 25;
      rubric.push({ name: 'REM REAR Uyumu', pts: '25/25', note: `REAR eğrisi hedeflere ±${rem.rmsError} dB RMS (≤5 dB klinik kriter) ile tam oturdu!` });
    } else if (rem.rmsError <= 9.0) {
      total += 14;
      rubric.push({ name: 'REM REAR Uyumu', pts: '14/25', note: `Hedeflerden ortalama ±${rem.rmsError} dB sapma var; 6-bant kazançla "+" işaretlerine yaklaşın.` });
    } else {
      total += 4;
      rubric.push({ name: 'REM REAR Uyumu', pts: '4/25', note: `REAR hedef eğriden uzak (±${rem.rmsError} dB). "Hedefe Otomatik Uygula" ile kalibre edin.` });
    }

    // 5. MPO & TED/UCL Güvenliği (15p)
    if (!rem.exceedsUCL) {
      total += 15;
      rubric.push({ name: 'MPO & UCL Tavanı', pts: '15/15', note: 'Yüksek ses çıkışı (80 dB / MPO) hastanın TED (UCL) sınırının altında güvenli.' });
    } else {
      rubric.push({ name: 'MPO & UCL Tavanı', pts: '0/15', note: 'MPO veya yüksek ses çıkışı hastanın rahatsızlık eşiğini (UCL) aşıyor! MPO’yu düşürün.' });
    }

    let patientFeedback = '';
    if (rem.hasFeedback) {
      patientFeedback = '“Kulağıma taktığınız anda ince bir ıslık sesi ötüyor! Açık kubbe yerine daha kapalı/power kubbe veya feedback yönetimi gerekiyor.”';
    } else if (rem.hasOcclusion) {
      patientFeedback = '“Konuşulanları net duyuyorum ama kendi sesim sanki bir fıçının ya da kuyunun içinden konuşuyormuşum gibi beynimde yankılanıyor (Oklüzyon Etkisi)!”';
    } else if (rem.exceedsUCL) {
      patientFeedback = '“Kapı çarpması veya çatal-bıçak sesi kulağıma bıçak gibi batıyor, MPO tavanı çok yüksek kaldı!”';
    } else if (total >= 85) {
      patientFeedback = pat.isPediatric
        ? 'Odyolog & Aile Gözlemi: “REAR eğrisi DSL v5.0 hedeflerine tam oturdu (SII %' + rem.aidedSII + '), yüksek seslerde göz kırpma/rahatsızlık yok ve çocuk kilidi güvenli!”'
        : '“Harika! Kendi sesim son derece doğal, ıslık/ötme yok ve /s/, /ş/, /t/ gibi ince harfleri yıllar sonra ilk kez bu kadar berrak seçebiliyorum!”';
    } else {
      patientFeedback = '“Öncekine göre biraz daha iyi ama bazı kelimeler hâlâ boğuk; REM ekranındaki + hedeflerine biraz daha ince ayar yapabilir miyiz?”';
    }

    state.evalReport = { total, rubric, patientFeedback, hasMajorWarn: rem.hasFeedback || rem.hasOcclusion || rem.exceedsUCL };
    renderFittingSection();
  }

  function renderFittingSection() {
    const pat = getPatient();
    const rem = computeLiveREM();

    fitBlockEl.innerHTML = `
      <div class="ha-block-banner">
        <div>
          <span class="ha-block-banner__kicker">BÖLÜM 02 · SANAL HASTAYA CİHAZ SEÇİMİ, 6-BANT FITTING &amp; GERÇEK KULAK ÖLÇÜMÜ (REM)</span>
          <h3 class="ha-block-banner__title">Sanal Hastaya İşitme Cihazı Takma ve Verifit2 SPL-o-gram Doğrulaması</h3>
          <p class="ha-block-banner__sub">
            3 farklı klinik hastadan birini seçin; cihaz tipi, kubbe/kalıp ve formülü belirleyip 6 bant kazançla
            REAR eğrisini hedef artılara (<strong>+</strong>) oturtun ve hastanın kulağındaki sesi canlı dinleyin.
          </p>
        </div>
      </div>

      <!-- 3 Sanal Hasta Kartı -->
      <div class="ha-patient-cards">
        ${FITTING_PATIENTS.map((p) => `
          <button type="button" class="ha-patient-card ${p.id === pat.id ? 'is-active' : ''}" data-fit-pat="${p.id}">
            <div>
              <div class="ha-patient-card__top">
                <span class="ha-patient-card__tag">${p.tag}</span>
                <span class="ha-patient-card__age">${p.age}</span>
              </div>
              <h4 class="ha-patient-card__name">${p.name}</h4>
              <p class="ha-patient-card__dx">${p.dx}</p>
            </div>
            <p class="ha-patient-card__quote">${p.quote}</p>
            <div class="ha-patient-card__thresholds">
              HY Eşikleri: 250:${p.audiogram[250]} · 500:${p.audiogram[500]} · 1k:${p.audiogram[1000]} · 2k:${p.audiogram[2000]} · 4k:${p.audiogram[4000]} dB
            </div>
          </button>
        `).join('')}
      </div>

      <!-- Ana Fitting & REM Tezgahı -->
      <div class="ha-fitting-workbench">
        <!-- Sol: Verifit2 REM SPL-o-gram Konsolu -->
        <div class="instrument-chassis">
          <div class="ha-rem-header">
            <div>
              <h4 class="ha-rem-header__title">REM · Gerçek Kulak Ölçümü (SPL-o-gram · Prob Mikrofon 65 dB Konuşma)</h4>
              <span class="ha-rem-header__sub">${pat.name} · Aktif Hedef: ${state.fitFormula === 'dsl-v5' ? 'DSL v5.0' : 'NAL-NL2'}</span>
            </div>
            <div class="ha-rem-badges">
              <span class="status-badge ${rem.rmsError <= 5 ? 'status-badge--ok' : 'status-badge--warn'}">
                Hedef RMS Sapma: ±${rem.rmsError} dB
              </span>
            </div>
          </div>

          <div class="ha-rem-canvas-frame">
            <canvas class="ha-rem-canvas" id="ha-rem-canvas" width="660" height="370"></canvas>
            <div class="ha-rem-legend">
              <span class="ha-rem-legend__item"><span class="ha-rem-swatch" style="background:hsl(212,85%,62%);"></span>İşitme Eşiği (dB SPL)</span>
              <span class="ha-rem-legend__item"><span class="ha-rem-swatch ha-rem-swatch--banana"></span>LTASS 65 dB Konuşma Muzu</span>
              <span class="ha-rem-legend__item"><strong style="color:#facc15; font-family:var(--font-mono);">+</strong> ${state.fitFormula.toUpperCase()} Hedef</span>
              <span class="ha-rem-legend__item"><span class="ha-rem-swatch" style="background:#34d399;"></span>REAR (65 dB Cihazlı Çıkış)</span>
              <span class="ha-rem-legend__item"><span class="ha-rem-swatch" style="background:#f87171;"></span>TED / UCL Sınırı</span>
            </div>
          </div>

          <!-- SII Konuşma Anlaşılırlık İndeksi Telemetrisi -->
          <div class="ha-telemetry-row">
            <div class="ha-telemetry-box">
              <span class="ha-telemetry-box__lbl">SII (Konuşma Anlaşılırlık İndeksi)</span>
              <div class="ha-telemetry-box__val">
                <span style="color:var(--console-muted); font-size:0.85rem;">Cihazsız %${rem.unaidedSII} →</span>
                <span style="color:#34d399;">Cihazlı %${rem.aidedSII}</span>
              </div>
              <div class="ha-sii-bar">
                <div class="ha-sii-bar__fill" style="width:${rem.aidedSII}%;"></div>
              </div>
            </div>
            <div class="ha-telemetry-box">
              <span class="ha-telemetry-box__lbl">Hedef Uyumu (±5 dB)</span>
              <div class="ha-telemetry-box__val">±${rem.rmsError} dB</div>
            </div>
            <div class="ha-telemetry-box">
              <span class="ha-telemetry-box__lbl">MPO / Tavan</span>
              <div class="ha-telemetry-box__val" style="color:${rem.exceedsUCL ? '#f87171' : '#fff'};">${state.mpoDbSPL} dB SPL</div>
            </div>
          </div>

          <!-- Canlı Akustik Uyarılar -->
          <div class="ha-live-warnings">
            ${rem.hasFeedback ? `
              <div class="ha-warn-item ha-warn-item--danger">
                <span>⚠ <strong>AKUSTİK FEEDBACK (3150 Hz ISLIK):</strong> Açık kubbe ile yüksek frekans kazancı dışarı sızıyor! Kapalı/Power kubbeye geçin ve Feedback İptalini açın.</span>
              </div>
            ` : ''}
            ${rem.hasOcclusion ? `
              <div class="ha-warn-item ha-warn-item--amber">
                <span>⚠ <strong>OKLÜZYON ETKİSİ RİSKİ:</strong> Hastanın 250–500 Hz işitmesi normal (≤20 dB) iken kulak kanalını kapattınız; hasta kendi sesinin fıçıda gibi yankılandığından şikayet edecek!</span>
              </div>
            ` : ''}
            ${rem.exceedsUCL ? `
              <div class="ha-warn-item ha-warn-item--danger">
                <span>⚠ <strong>TED / UCL AŞIMI:</strong> Yüksek ses çıkışı veya MPO hastanın rahatsızlık eşiğini aşıyor! MPO kaydırıcısını düşürün.</span>
              </div>
            ` : ''}
            ${!rem.hasFeedback && !rem.hasOcclusion && !rem.exceedsUCL && rem.rmsError <= 5 ? `
              <div class="ha-warn-item ha-warn-item--ok">
                <span>✓ <strong>OPTİMAL REM DOĞRULAMASI:</strong> REAR eğrisi ${state.fitFormula.toUpperCase()} hedeflerine ±5 dB toleransla oturdu, feedback ve oklüzyon yok.</span>
              </div>
            ` : ''}
          </div>

          <!-- Canlı Web Audio Dinleme Simülasyonu -->
          <div class="ha-audio-sim-bar">
            <div class="ha-audio-sim-bar__top">
              <span class="ha-audio-sim-bar__title">🔊 Canlı İşitme Kaybı vs. Cihazlı Dinleme Simülatörü (Web Audio DSP)</span>
              <span class="ha-audio-sim-bar__status">
                ${state.playingAudioMode ? `● Çalıyor: ${state.playingAudioMode.toUpperCase()}` : 'Hazır'}
              </span>
            </div>
            <div class="ha-audio-btns">
              <button type="button" class="ha-audio-btn ${state.playingAudioMode === 'normal' ? 'is-playing' : ''}" id="ha-play-normal-btn">
                🎧 Normal Sağlıklı İşitme
              </button>
              <button type="button" class="ha-audio-btn ${state.playingAudioMode === 'unaided' ? 'is-playing' : ''}" id="ha-play-unaided-btn">
                🔇 Hastanın Cihazsız Duyması
              </button>
              <button type="button" class="ha-audio-btn ${state.playingAudioMode === 'aided' ? 'is-playing' : ''}" id="ha-play-aided-btn">
                🦻 Cihazlı Duyması (Ayarlarınla)
              </button>
              <button type="button" class="ha-audio-btn ha-audio-btn--stop" id="ha-play-stop-btn">
                ⏹ Sesi Durdur
              </button>
            </div>
          </div>
        </div>

        <!-- Sağ: Fitting Seçim & 6-Bant Kazanç Kontrol Paneli -->
        <div class="ha-fitting-controls">
          <div class="clinical-panel">
            <div class="clinical-panel__title">
              <span>1. Donanım, Kalıp &amp; Reçeteleme Seçimi</span>
            </div>

            <div class="ha-form-grid-2">
              <div>
                <label class="form-label" for="ha-fit-style-sel">Cihaz Tipi</label>
                <select class="form-select" id="ha-fit-style-sel">
                  <option value="ric" ${state.fitStyle === 'ric' ? 'selected' : ''}>RIC / RITE (Kanal İçi Hoparlör)</option>
                  <option value="bte" ${state.fitStyle === 'bte' ? 'selected' : ''}>BTE (Kulak Arkası + Hortum/Kalıp)</option>
                  <option value="cic" ${state.fitStyle === 'cic' ? 'selected' : ''}>CIC / ITC (Kanal İçi Özel)</option>
                </select>
              </div>

              <div>
                <label class="form-label" for="ha-fit-power-sel">Receiver / Çıkış Gücü</label>
                <select class="form-select" id="ha-fit-power-sel">
                  <option value="S" ${state.fitPower === 'S' ? 'selected' : ''}>S · Standart (Hafif İK)</option>
                  <option value="M" ${state.fitPower === 'M' ? 'selected' : ''}>M · Orta Güç (Orta-İleri İK)</option>
                  <option value="P" ${state.fitPower === 'P' ? 'selected' : ''}>P · Power (İleri İK)</option>
                  <option value="UP" ${state.fitPower === 'UP' ? 'selected' : ''}>UP · Ultra-Power (Kalıplı İleri/Çok İleri)</option>
                </select>
              </div>

              <div>
                <label class="form-label" for="ha-fit-coup-sel">Kubbe (Dome) / Kulak Kalıbı</label>
                <select class="form-select" id="ha-fit-coup-sel">
                  <option value="open_dome" ${state.fitCoupling === 'open_dome' ? 'selected' : ''}>Açık Kubbe (Open Dome - Oklüzyonsuz)</option>
                  <option value="vented_mold" ${state.fitCoupling === 'vented_mold' ? 'selected' : ''}>Geniş Ventli Kalıp (2.5 mm Vent)</option>
                  <option value="power_dome" ${state.fitCoupling === 'power_dome' ? 'selected' : ''}>Kapalı / Çift Katlı Power Dome</option>
                  <option value="soft_mold" ${state.fitCoupling === 'soft_mold' ? 'selected' : ''}>Yumuşak Silikon Kalıp (Dar Vent / Pediatrik)</option>
                </select>
              </div>

              <div>
                <label class="form-label" for="ha-fit-form-sel">Reçeteleme Formülü</label>
                <select class="form-select" id="ha-fit-form-sel">
                  <option value="nal-nl2" ${state.fitFormula === 'nal-nl2' ? 'selected' : ''}>NAL-NL2 (Yetişkin Netlik &amp; Konfor)</option>
                  <option value="dsl-v5" ${state.fitFormula === 'dsl-v5' ? 'selected' : ''}>DSL v5.0 (Pediatrik Maksimum Duyulabilirlik)</option>
                </select>
              </div>
            </div>

            <div class="ha-dsp-toggles">
              <label class="ha-check-card">
                <input type="checkbox" id="ha-chk-dir" ${state.dirMic ? 'checked' : ''} />
                <span>Adaptif Yönlü Mikrofon</span>
              </label>
              <label class="ha-check-card">
                <input type="checkbox" id="ha-chk-nr" ${state.noiseRed ? 'checked' : ''} />
                <span>Dijital Gürültü Azaltma</span>
              </label>
              <label class="ha-check-card">
                <input type="checkbox" id="ha-chk-fb" ${state.feedbackMgr ? 'checked' : ''} />
                <span>Faz Tersleme Feedback İptali</span>
              </label>
              <label class="ha-check-card">
                <input type="checkbox" id="ha-chk-lock" ${state.tamperLock ? 'checked' : ''} />
                <span>Çocuk Pil Kilidi &amp; RECD</span>
              </label>
            </div>
          </div>

          <div class="clinical-panel">
            <div class="ha-eq-head">
              <strong style="font-size:0.94rem;">2. 6-Bant Frekans Kazancı (IG dB), WDRC &amp; MPO</strong>
              <button type="button" class="btn btn-subtle btn-sm" id="ha-autofit-btn">
                ✨ Hedefe Otomatik Uygula (First-Fit)
              </button>
            </div>

            <div class="ha-eq-channels">
              ${BANDS.map((hz) => `
                <div class="ha-eq-strip">
                  <span class="ha-eq-strip__hz">${hz >= 1000 ? `${hz / 1000}k` : hz}</span>
                  <span class="ha-eq-strip__gain" id="ha-gain-lbl-${hz}">+${state.gains[hz]}</span>
                  <button type="button" class="ha-eq-trim-btn" data-gain-step="${hz}:2">+</button>
                  <div class="ha-eq-fader-wrap">
                    <input
                      type="range"
                      class="ha-eq-fader"
                      min="0"
                      max="68"
                      step="1"
                      value="${state.gains[hz]}"
                      data-gain-fader="${hz}"
                      aria-label="${hz} Hz Kazanç"
                    />
                  </div>
                  <button type="button" class="ha-eq-trim-btn" data-gain-step="${hz}:-2">−</button>
                  <span class="ha-eq-strip__target">Hedef<br/>+${rem.targetGains[hz]}</span>
                </div>
              `).join('')}
            </div>

            <div class="ha-dynamics-grid">
              <div>
                <div class="ha-slider-block__head">
                  <label class="ha-slider-block__lbl" for="ha-cr-slider">WDRC Kompresyon (CR)</label>
                  <span class="ha-slider-block__val">${state.compressionRatio.toFixed(1)} : 1</span>
                </div>
                <input type="range" class="ha-range-input" id="ha-cr-slider" min="1.0" max="3.5" step="0.2" value="${state.compressionRatio}" />
                <span class="ha-slider-block__sub">Yüksek sesleri dinamik aralığa sıkıştırır</span>
              </div>

              <div>
                <div class="ha-slider-block__head">
                  <label class="ha-slider-block__lbl" for="ha-mpo-slider">MPO (Maksimum Çıkış)</label>
                  <span class="ha-slider-block__val">${state.mpoDbSPL} dB SPL</span>
                </div>
                <input type="range" class="ha-range-input" id="ha-mpo-slider" min="92" max="128" step="2" value="${state.mpoDbSPL}" />
                <span class="ha-slider-block__sub">TED / UCL eğrisini aşmamalıdır!</span>
              </div>
            </div>
          </div>

          <button type="button" class="btn btn-primary ha-fit-submit-btn" id="ha-evaluate-fit-btn">
            🦻 Hastaya Cihazı Tak &amp; Klinik Fitting Doğrula
          </button>
        </div>
      </div>

      <!-- Değerlendirme Raporu & Hastanın Tepkisi -->
      ${state.evalReport ? `
        <div class="ha-eval-report">
          <div class="ha-eval-top">
            <div>
              <span class="section-kicker" style="margin:0;">KLİNİK FITTING &amp; REM DEĞERLENDİRME SONUCU</span>
              <h4 style="margin:0.2rem 0 0; font-size:1.15rem;">${pat.name} — Uygulama Raporu</h4>
            </div>
            <div class="ha-score-ring ${state.evalReport.total >= 80 ? 'ha-score-ring--high' : state.evalReport.total >= 55 ? 'ha-score-ring--mid' : 'ha-score-ring--low'}">
              <span class="ha-score-ring__num">${state.evalReport.total}</span>
              <span class="ha-score-ring__den">/ 100 Puan</span>
            </div>
          </div>

          <div class="ha-patient-speech-bubble ${state.evalReport.hasMajorWarn ? 'ha-patient-speech-bubble--warn' : ''}">
            <span class="ha-patient-speech-bubble__who">HASTA / EBEVEYN GERİ BİLDİRİMİ:</span>
            <p class="ha-patient-speech-bubble__text">${state.evalReport.patientFeedback}</p>
          </div>

          <div class="ha-rubric-grid">
            ${state.evalReport.rubric.map((r) => `
              <div class="ha-rubric-item">
                <div class="ha-rubric-item__head">
                  <span class="ha-rubric-item__name">${r.name}</span>
                  <span class="ha-rubric-item__pts">${r.pts}</span>
                </div>
                <p class="ha-rubric-item__note">${r.note}</p>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    // Olay dinleyicileri
    fitBlockEl.querySelectorAll('[data-fit-pat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audioEngine.stopHearingAidPreview();
        state.playingAudioMode = null;
        state.patientId = btn.dataset.fitPat;
        state.evalReport = null;
        renderFittingSection();
      });
    });

    fitBlockEl.querySelector('#ha-fit-style-sel').addEventListener('change', (e) => {
      state.fitStyle = e.target.value;
      renderFittingSection();
    });
    fitBlockEl.querySelector('#ha-fit-power-sel').addEventListener('change', (e) => {
      state.fitPower = e.target.value;
      renderFittingSection();
    });
    fitBlockEl.querySelector('#ha-fit-coup-sel').addEventListener('change', (e) => {
      state.fitCoupling = e.target.value;
      if (state.playingAudioMode === 'aided') startPreviewMode('aided');
      else renderFittingSection();
    });
    fitBlockEl.querySelector('#ha-fit-form-sel').addEventListener('change', (e) => {
      state.fitFormula = e.target.value;
      renderFittingSection();
    });

    fitBlockEl.querySelector('#ha-chk-dir').addEventListener('change', (e) => { state.dirMic = e.target.checked; });
    fitBlockEl.querySelector('#ha-chk-nr').addEventListener('change', (e) => {
      state.noiseRed = e.target.checked;
      if (state.playingAudioMode === 'aided') startPreviewMode('aided');
    });
    fitBlockEl.querySelector('#ha-chk-fb').addEventListener('change', (e) => {
      state.feedbackMgr = e.target.checked;
      if (state.playingAudioMode === 'aided') startPreviewMode('aided');
      else renderFittingSection();
    });
    fitBlockEl.querySelector('#ha-chk-lock').addEventListener('change', (e) => { state.tamperLock = e.target.checked; });

    fitBlockEl.querySelector('#ha-autofit-btn').addEventListener('click', () => {
      const p = getPatient();
      const { targetGains } = computePrescriptionTargets(p.audiogram, state.fitFormula, p.isPediatric);
      // Kuplaj sızıntısını mümkün olduğunca telafi eden akıllı first-fit
      state.gains = { ...targetGains };
      state.mpoDbSPL = Math.min(...Object.values(p.ucl)) - 4;
      if (state.playingAudioMode === 'aided') startPreviewMode('aided');
      else renderFittingSection();
    });

    fitBlockEl.querySelectorAll('[data-gain-fader]').forEach((fader) => {
      fader.addEventListener('input', () => {
        const hz = Number(fader.dataset.gainFader);
        state.gains[hz] = Number(fader.value);
        renderFittingSection();
      });
    });

    fitBlockEl.querySelectorAll('[data-gain-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [hzStr, stepStr] = btn.dataset.gainStep.split(':');
        const hz = Number(hzStr);
        state.gains[hz] = Math.max(0, Math.min(68, state.gains[hz] + Number(stepStr)));
        renderFittingSection();
      });
    });

    fitBlockEl.querySelector('#ha-cr-slider').addEventListener('input', (e) => {
      state.compressionRatio = Number(e.target.value);
      renderFittingSection();
    });

    fitBlockEl.querySelector('#ha-mpo-slider').addEventListener('input', (e) => {
      state.mpoDbSPL = Number(e.target.value);
      renderFittingSection();
    });

    fitBlockEl.querySelector('#ha-play-normal-btn').addEventListener('click', () => startPreviewMode('normal'));
    fitBlockEl.querySelector('#ha-play-unaided-btn').addEventListener('click', () => startPreviewMode('unaided'));
    fitBlockEl.querySelector('#ha-play-aided-btn').addEventListener('click', () => startPreviewMode('aided'));
    fitBlockEl.querySelector('#ha-play-stop-btn').addEventListener('click', stopPreviewAudio);
    fitBlockEl.querySelector('#ha-evaluate-fit-btn').addEventListener('click', evaluatePatientFitting);

    drawREMCanvas(pat, rem);
  }

  function drawREMCanvas(pat, rem) {
    const canvas = fitBlockEl.querySelector('#ha-rem-canvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const W = 660;
    const H = 370;
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'hsl(208, 34%, 8.5%)';
    ctx.fillRect(0, 0, W, H);

    const pad = { l: 50, r: 24, t: 24, b: 34 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    // SPL-o-gram yukarı doğru ARTAR! (20 dB SPL altta, 130 dB SPL üstte — odyogramın tersine gerçek SPL grafiği!)
    const xB = (idx) => pad.l + (idx / (BANDS.length - 1)) * pw;
    const ySPL = (spl) => pad.t + ((130 - spl) / 110) * ph;

    // Yatay dB SPL ızgarası
    for (let spl = 20; spl <= 130; spl += 10) {
      const y = ySPL(spl);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + pw, y);
      ctx.strokeStyle = spl % 20 === 0 ? 'rgba(130, 175, 195, 0.2)' : 'rgba(130, 175, 195, 0.08)';
      ctx.stroke();
      if (spl % 20 === 0) {
        ctx.fillStyle = 'hsl(206, 16%, 68%)';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${spl}`, pad.l - 7, y + 3.5);
      }
    }

    // Dikey frekans çizgileri
    BANDS.forEach((hz, i) => {
      const x = xB(i);
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + ph);
      ctx.strokeStyle = 'rgba(130, 175, 195, 0.14)';
      ctx.stroke();

      ctx.fillStyle = 'hsl(204, 24%, 84%)';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(hz >= 1000 ? `${hz / 1000}k Hz` : `${hz} Hz`, x, H - 10);
    });

    // 1. Cihazsız 65 dB LTASS Konuşma Muzu Gölgeli Alanı (+12 / -18 dB konuşma dinamik zarfı)
    ctx.beginPath();
    BANDS.forEach((hz, i) => {
      const x = xB(i);
      const y = ySPL(LTASS_65_SPL[hz] + 10);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    [...BANDS].reverse().forEach((hz, revI) => {
      const i = BANDS.length - 1 - revI;
      ctx.lineTo(xB(i), ySPL(LTASS_65_SPL[hz] - 14));
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(45, 196, 168, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(45, 196, 168, 0.35)';
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Hastanın İşitme Eşiği Eğrisi (dB SPL cinsinden altta mavi eğri)
    ctx.beginPath();
    BANDS.forEach((hz, i) => {
      const spl = pat.audiogram[hz] + HL_TO_EARDRUM_SPL[hz];
      const x = xB(i);
      const y = ySPL(spl);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = 'hsl(212, 88%, 64%)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // 3. Hastanın TED / UCL (Rahatsızlık Eşiği) Tavan Eğrisi (Kırmızı) ve MPO Çizgisi
    ctx.beginPath();
    BANDS.forEach((hz, i) => {
      const x = xB(i);
      const y = ySPL(pat.ucl[hz]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // MPO Tavan Kesikli Çizgi
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.l, ySPL(state.mpoDbSPL));
    ctx.lineTo(pad.l + pw, ySPL(state.mpoDbSPL));
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // 4. Reçeteleme Hedef Artıları (+ NAL-NL2 veya DSL v5.0)
    BANDS.forEach((hz, i) => {
      const tx = xB(i);
      const ty = ySPL(rem.targetsSPL[hz]);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tx - 6.5, ty);
      ctx.lineTo(tx + 6.5, ty);
      ctx.moveTo(tx, ty - 6.5);
      ctx.lineTo(tx, ty + 6.5);
      ctx.stroke();
    });

    // 5. Canlı Cihazlı REAR (65 dB Konuşma Çıkışı - Zümrüt Yeşili Kalın Eğri)
    ctx.beginPath();
    BANDS.forEach((hz, i) => {
      const x = xB(i);
      const y = ySPL(rem.rear65[hz]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.stroke();

    BANDS.forEach((hz, i) => {
      ctx.beginPath();
      ctx.arc(xB(i), ySPL(rem.rear65[hz]), 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#34d399';
      ctx.fill();
    });

    // 6. 80 dB Yüksek Ses Çıkış Eğrisi (İnce Turuncu - UCL aşımını görselleştirir)
    ctx.beginPath();
    BANDS.forEach((hz, i) => {
      const x = xB(i);
      const y = ySPL(rem.rear80[hz]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  renderHardwareSection();
  renderFittingSection();
}
