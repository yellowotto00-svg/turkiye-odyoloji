/* ==========================================================================
   Türkiye Odyoloji — Simülasyon Laboratuvarı ortak JS
   Global ad alanı: window.Odyo
     Odyo.SIMS            -> simülasyon kayıt listesi (gezinme + hub)
     Odyo.mountChrome()   -> üst menü ve altbilgiyi yerleştirir
     Odyo.audio           -> Web Audio tabanlı ton / gürültü üreteci
     Odyo.Audiogram       -> SVG odyogram bileşeni (ASHA sembolleri)
     Odyo.classify*       -> derece / tip sınıflandırma yardımcıları
     Odyo.svg(), Odyo.$() -> küçük DOM yardımcıları
   ES modülü DEĞİLDİR; dosyalar file:// üzerinden de açılabilsin diye
   klasik <script> olarak yüklenir.
   ========================================================================== */
(function () {
  'use strict';
  const Odyo = (window.Odyo = window.Odyo || {});

  /* ---------------- Kayıt ---------------- */
  Odyo.SIMS = [
    { id: 'odyometri', file: 'odyometri.html', title: 'Saf Ses Odyometri', short: 'Odyometri',
      desc: 'Sanal hastada Hughson-Westlake yöntemiyle hava ve kemik yolu eşiklerini bulun; gerçek tonlar, maskeleme ve geri bildirim.', tags: ['Davranışsal', 'Eşik'] },
    { id: 'odyogram', file: 'odyogram.html', title: 'Odyogram Çiz & Yorumla', short: 'Odyogram',
      desc: 'Odyogramı tıklayarak çizin; derece, tip, konfigürasyon, SSO ve konuşma muzu otomatik yorumlansın.', tags: ['Yorumlama'] },
    { id: 'maskeleme', file: 'maskeleme.html', title: 'Klinik Maskeleme', short: 'Maskeleme',
      desc: 'İnteraural atenüasyon, oklüzyon etkisi ve Hood plato yöntemi; az/aşırı maskeleme ve maskeleme ikilemi.', tags: ['Davranışsal', 'Hesaplayıcı'] },
    { id: 'konusma', file: 'konusma.html', title: 'Konuşma Odyometrisi', short: 'Konuşma',
      desc: 'SRT, SDS, performans-yoğunluk (PI-PB) eğrisi, roll-over indeksi ve SSO–SRT uyumu.', tags: ['Davranışsal'] },
    { id: 'diyapazon', file: 'diyapazon.html', title: 'Diyapazon Testleri', short: 'Diyapazon',
      desc: 'Weber, Rinne, Bing ve Schwabach testlerini farklı patolojilerde uygulayın ve sonuçları yorumlayın.', tags: ['Klinik muayene'] },
    { id: 'timpanometri', file: 'timpanometri.html', title: 'Timpanometri', short: 'Timpanometri',
      desc: 'Basınç taramasını canlı izleyin; Jerger tipleri (A, As, Ad, B, C), Ytm, TPP, ECV ve gradyan.', tags: ['İmmitansmetri', 'Objektif'] },
    { id: 'akustik-refleks', file: 'akustik-refleks.html', title: 'Akustik Refleks', short: 'Refleks',
      desc: 'Stapes refleks arkı; ipsi/kontra refleks paternleri ile lezyon yeri tahmini ve refleks decay.', tags: ['İmmitansmetri', 'Objektif'] },
    { id: 'oae', file: 'oae.html', title: 'Otoakustik Emisyon', short: 'OAE',
      desc: 'DPOAE spektrumu (2f1−f2), DP-gram, gürültü tabanı ve SNR geçme kriterleri; TEOAE mantığı.', tags: ['Objektif', 'Tarama'] },
    { id: 'abr', file: 'abr.html', title: 'İşitsel Beyinsapı Yanıtı (ABR)', short: 'ABR',
      desc: 'Dalga I–V latansları, interpik aralıklar, latans-şiddet fonksiyonu; iletim, koklear ve retrokoklear örüntüler.', tags: ['Elektrofizyoloji', 'Objektif'] },
    { id: 'isitme-kaybi', file: 'isitme-kaybi.html', title: 'İşitme Kaybını Dinle', short: 'Kaybı Dinle',
      desc: 'Bir odyogramın sesleri nasıl değiştirdiğini kendi kulağınızla duyun: filtre, rekrütman ve tinnitus.', tags: ['Farkındalık', 'Ses'] },
    { id: 'ses-fizigi', file: 'ses-fizigi.html', title: 'Ses Fiziği & Desibel', short: 'Ses Fiziği',
      desc: 'Frekans, genlik, dalga formu, dB SPL / HL / SL dönüşümleri, desibel toplama ve ters kare yasası.', tags: ['Temel bilim'] },
  ];

  /* ---------------- DOM yardımcıları ---------------- */
  Odyo.$ = (sel, root = document) => root.querySelector(sel);
  Odyo.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const SVGNS = 'http://www.w3.org/2000/svg';
  Odyo.svg = function (tag, attrs = {}, parent) {
    const el = document.createElementNS(SVGNS, tag);
    for (const k in attrs) {
      if (k === 'text') el.textContent = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(el);
    return el;
  };
  Odyo.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  Odyo.round5 = (v) => Math.round(v / 5) * 5;
  Odyo.fmtHz = (f) => (f >= 1000 ? (f / 1000).toString().replace('.', ',') + ' kHz' : f + ' Hz');
  Odyo.fmtHzShort = (f) => (f >= 1000 ? (f / 1000).toString().replace('.', ',') + 'k' : String(f));
  /** Gauss rastgele sayı (Box-Muller) */
  Odyo.randn = function () {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  /* ---------------- Üst menü + altbilgi ---------------- */
  Odyo.mountChrome = function (activeId) {
    const inSim = location.pathname.includes('/sim/');
    const base = inSim ? '../' : '';
    const simBase = inSim ? '' : 'sim/';
    const header = document.createElement('header');
    header.className = 'sim-header';
    header.innerHTML = `
      <div class="sim-header__in">
        <a class="sim-brand" href="${base}index.html" id="nav-home">
          <span class="sim-brand__mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/></svg>
          </span>
          <span>Odyoloji Simülasyon Lab<small>Türkiye Odyoloji</small></span>
        </a>
        <button class="btn btn--sm sim-menu-btn" id="nav-toggle" aria-label="Menüyü aç">Menü</button>
        <nav class="sim-nav" id="sim-nav" aria-label="Simülasyonlar">
          ${Odyo.SIMS.map((s) => `<a href="${simBase}${s.file}" id="nav-${s.id}" ${s.id === activeId ? 'aria-current="page"' : ''}>${s.short}</a>`).join('')}
        </nav>
      </div>`;
    document.body.prepend(header);
    Odyo.$('#nav-toggle', header).addEventListener('click', () => Odyo.$('#sim-nav').classList.toggle('open'));

    const footer = document.createElement('footer');
    footer.className = 'sim-footer';
    footer.innerHTML = `
      <div class="wrap row between">
        <div>Türkiye Odyoloji · Simülasyon Laboratuvarı — eğitim amaçlıdır, tanı aracı değildir.</div>
        <div>Tarayıcı sesi kalibre değildir; seviyeler göreli olarak üretilir.</div>
      </div>`;
    document.body.appendChild(footer);
  };

  /* ---------------- Ses motoru ---------------- */
  /**
   * Kalibre olmayan, göreli bir ses motoru. dB HL değeri, referans 100 dB HL = 0 dBFS
   * olacak şekilde doğrusal kazanca çevrilir; master ses seviyesi kullanıcı tarafından
   * ayarlanabilir. Kulak seçimi StereoPanner ile yapılır (kulaklık önerilir).
   */
  const audio = (Odyo.audio = {
    ctx: null,
    master: null,
    masterDb: -6,
    REF_HL: 100,
    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = Math.pow(10, this.masterDb / 20);
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -3; comp.ratio.value = 20; comp.attack.value = 0.001;
        this.master.connect(comp).connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    setMasterDb(db) {
      this.masterDb = db;
      if (this.master) this.master.gain.setTargetAtTime(Math.pow(10, db / 20), this.ctx.currentTime, 0.02);
    },
    hlToGain(db) { return Math.pow(10, (Odyo.clamp(db, -20, 120) - this.REF_HL) / 20); },
    /** Kulak: 'R' | 'L' | 'B' */
    panner(ear) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = ear === 'R' ? 1 : ear === 'L' ? -1 : 0;
      return p;
    },
    /**
     * Ton çalar. opts: { freq, db, ear, duration (s), pulsed, warble }
     * Döndürülen nesnenin stop() metodu vardır.
     */
    tone(opts) {
      const ctx = this.ensure();
      const { freq = 1000, db = 40, ear = 'B', duration = 1, pulsed = false, warble = false } = opts;
      const t0 = ctx.currentTime + 0.01;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      let lfo, lfoGain;
      if (warble) {
        lfo = ctx.createOscillator(); lfo.frequency.value = 5;
        lfoGain = ctx.createGain(); lfoGain.gain.value = freq * 0.05;
        lfo.connect(lfoGain).connect(osc.frequency); lfo.start(t0);
      }
      const env = ctx.createGain();
      env.gain.value = 0;
      const peak = this.hlToGain(db);
      const ramp = 0.025;
      if (pulsed) {
        const on = 0.2, off = 0.2;
        let t = t0;
        while (t < t0 + duration) {
          env.gain.setValueAtTime(0, t);
          env.gain.linearRampToValueAtTime(peak, t + ramp);
          env.gain.setValueAtTime(peak, t + on - ramp);
          env.gain.linearRampToValueAtTime(0, t + on);
          t += on + off;
        }
      } else {
        env.gain.setValueAtTime(0, t0);
        env.gain.linearRampToValueAtTime(peak, t0 + ramp);
        env.gain.setValueAtTime(peak, t0 + duration - ramp);
        env.gain.linearRampToValueAtTime(0, t0 + duration);
      }
      osc.connect(env).connect(this.panner(ear)).connect(this.master);
      osc.start(t0);
      osc.stop(t0 + duration + 0.05);
      if (lfo) lfo.stop(t0 + duration + 0.05);
      return {
        stop() {
          try {
            env.gain.cancelScheduledValues(ctx.currentTime);
            env.gain.setTargetAtTime(0, ctx.currentTime, 0.01);
            osc.stop(ctx.currentTime + 0.06);
            if (lfo) lfo.stop(ctx.currentTime + 0.06);
          } catch (e) { /* zaten durmuş */ }
        },
      };
    },
    _noiseBuffer: null,
    noiseBuffer() {
      if (this._noiseBuffer) return this._noiseBuffer;
      const ctx = this.ensure();
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this._noiseBuffer = buf;
      return buf;
    },
    /**
     * Sürekli gürültü. opts: { type: 'white'|'nbn'|'speech', freq, db, ear }
     * NBN: merkez frekansta ~1/3 oktav bant geçiren. Döndürülen: { setDb, stop }
     */
    noise(opts) {
      const ctx = this.ensure();
      const { type = 'nbn', freq = 1000, db = 40, ear = 'L' } = opts;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer(); src.loop = true;
      let node = src;
      if (type === 'nbn') {
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 4.3;
        const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = freq; bp2.Q.value = 4.3;
        node.connect(bp); bp.connect(bp2); node = bp2;
      } else if (type === 'speech') {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1000; lp.Q.value = 0.5;
        node.connect(lp); node = lp;
      }
      const g = ctx.createGain(); g.gain.value = 0;
      const comp = type === 'nbn' ? 4 : 0.6; // dar bantta kaybedilen enerjiyi kabaca telafi et
      g.gain.setTargetAtTime(this.hlToGain(db) * comp, ctx.currentTime, 0.03);
      node.connect(g).connect(this.panner(ear)).connect(this.master);
      src.start();
      const self = this;
      return {
        setDb(v) { g.gain.setTargetAtTime(self.hlToGain(v) * comp, ctx.currentTime, 0.03); },
        stop() { g.gain.setTargetAtTime(0, ctx.currentTime, 0.02); try { src.stop(ctx.currentTime + 0.1); } catch (e) {} },
      };
    },
  });

  /* ---------------- Sınıflandırma ---------------- */
  /** Clark (1981) / ASHA derece sınıflaması (dB HL) */
  Odyo.DEGREES = [
    { max: 15, name: 'Normal', color: 'hsl(150 45% 92%)' },
    { max: 25, name: 'Çok hafif', color: 'hsl(90 45% 92%)' },
    { max: 40, name: 'Hafif', color: 'hsl(55 70% 91%)' },
    { max: 55, name: 'Orta', color: 'hsl(40 80% 91%)' },
    { max: 70, name: 'Orta-ileri', color: 'hsl(25 80% 92%)' },
    { max: 90, name: 'İleri', color: 'hsl(10 75% 93%)' },
    { max: 999, name: 'Çok ileri (total)', color: 'hsl(0 60% 90%)' },
  ];
  Odyo.classifyDegree = function (db) {
    if (db == null || isNaN(db)) return null;
    return Odyo.DEGREES.find((d) => db <= d.max).name;
  };
  /** WHO (2021) sınıflaması — daha iyi kulak, 0,5–1–2–4 kHz ortalaması */
  Odyo.classifyWHO = function (db) {
    if (db == null || isNaN(db)) return null;
    if (db < 20) return 'Normal işitme';
    if (db < 35) return 'Hafif';
    if (db < 50) return 'Orta';
    if (db < 65) return 'Orta-ileri';
    if (db < 80) return 'İleri';
    if (db < 95) return 'Çok ileri';
    return 'Total / tam';
  };
  /** Saf ses ortalaması; varsayılan 500-1000-2000 Hz */
  Odyo.pta = function (thr, freqs = [500, 1000, 2000]) {
    const v = freqs.map((f) => thr[f]).filter((x) => x != null && !isNaN(x));
    if (v.length !== freqs.length) return null;
    return v.reduce((a, b) => a + b, 0) / v.length;
  };
  /**
   * Kayıp tipi: ac ve bc nesneleri {freq: dB}. Hava-kemik aralığı ≥15 dB ise
   * iletim bileşeni kabul edilir (klinik pratikte 10–15 dB eşiği kullanılır).
   */
  Odyo.classifyType = function (ac, bc, freqs = [500, 1000, 2000, 4000]) {
    const acP = Odyo.pta(ac, freqs.filter((f) => ac[f] != null));
    const usable = freqs.filter((f) => ac[f] != null && bc[f] != null);
    if (acP == null) return null;
    if (!usable.length) return acP <= 25 ? 'Normal' : 'Belirlenemedi (kemik yolu yok)';
    const gaps = usable.map((f) => ac[f] - bc[f]);
    const meanGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    const bcMean = usable.reduce((a, f) => a + bc[f], 0) / usable.length;
    const acMean = usable.reduce((a, f) => a + ac[f], 0) / usable.length;
    if (acMean <= 25 && meanGap < 15) return 'Normal';
    if (meanGap >= 15 && bcMean <= 25) return 'İletim tipi';
    if (meanGap >= 15 && bcMean > 25) return 'Mikst tip';
    return 'Sensörinöral';
  };

  /* ---------------- Odyogram bileşeni ---------------- */
  /**
   * new Odyo.Audiogram(container, opts)
   * opts: { freqs, minDb, maxDb, width, height, interactive, onPointClick(freq, db),
   *         showBanana, showDegrees, compact }
   * Veri: setSeries(key, {ear:'R'|'L', kind:'AC'|'BC', masked, points:{f:db}, nr:{f:true}})
   * key örn. 'R-AC'. Çizgiler yalnızca AC serileri için çizilir.
   */
  const AG_FREQS = [125, 250, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000];
  Odyo.AG_FREQS = AG_FREQS;
  Odyo.OCTAVE_FREQS = [125, 250, 500, 1000, 2000, 4000, 8000];

  class Audiogram {
    constructor(container, opts = {}) {
      this.el = typeof container === 'string' ? Odyo.$(container) : container;
      this.o = Object.assign({
        minDb: -10, maxDb: 120, width: 640, height: 520,
        interactive: false, showBanana: false, showDegrees: false, compact: false,
        cursor: null,
      }, opts);
      this.series = {};
      this.pad = this.o.compact ? { l: 34, r: 12, t: 26, b: 12 } : { l: 52, r: 22, t: 40, b: 18 };
      this.svg = Odyo.svg('svg', { viewBox: `0 0 ${this.o.width} ${this.o.height}`, class: 'chart audiogram', role: 'img', 'aria-label': 'Odyogram' });
      this.el.innerHTML = '';
      this.el.appendChild(this.svg);
      this.gBg = Odyo.svg('g', {}, this.svg);
      this.gGrid = Odyo.svg('g', {}, this.svg);
      this.gData = Odyo.svg('g', {}, this.svg);
      this.gCursor = Odyo.svg('g', {}, this.svg);
      this.drawGrid();
      if (this.o.interactive) this.bindInteraction();
    }
    /** Logaritmik frekans ekseni: 125 Hz → 8 kHz (6 oktav) */
    x(f) {
      const { l, r } = this.pad;
      const w = this.o.width - l - r;
      const oct = Math.log2(f / 125);
      return l + 18 + (oct / 6) * (w - 36);
    }
    y(db) {
      const { t, b } = this.pad;
      const h = this.o.height - t - b;
      return t + ((db - this.o.minDb) / (this.o.maxDb - this.o.minDb)) * h;
    }
    dbFromY(py) {
      const { t, b } = this.pad;
      const h = this.o.height - t - b;
      return this.o.minDb + ((py - t) / h) * (this.o.maxDb - this.o.minDb);
    }
    freqFromX(px) {
      let best = AG_FREQS[0], bd = Infinity;
      for (const f of AG_FREQS) { const d = Math.abs(this.x(f) - px); if (d < bd) { bd = d; best = f; } }
      return best;
    }
    drawGrid() {
      const g = this.gGrid; g.innerHTML = ''; this.gBg.innerHTML = '';
      const { l, r, t, b } = this.pad;
      const W = this.o.width, H = this.o.height;
      // Derece bantları
      if (this.o.showDegrees) {
        let prev = this.o.minDb;
        Odyo.DEGREES.forEach((d) => {
          const top = Math.max(prev, this.o.minDb), bot = Math.min(d.max, this.o.maxDb);
          if (bot > top) {
            Odyo.svg('rect', { x: l, y: this.y(top), width: W - l - r, height: this.y(bot) - this.y(top), fill: d.color, opacity: .7 }, this.gBg);
            if (!this.o.compact) Odyo.svg('text', { x: W - r - 6, y: this.y(bot) - 5, 'text-anchor': 'end', text: d.name, style: 'font-size:10px;fill:hsl(210 15% 45%);font-weight:600' }, this.gBg);
          }
          prev = d.max;
        });
      }
      // Konuşma muzu (yaklaşık, Northern & Downs 2002'den uyarlanmış)
      if (this.o.showBanana) {
        const top = [[250, 25], [500, 20], [1000, 20], [2000, 22], [3000, 25], [4000, 28], [6000, 32]];
        const bot = [[6000, 50], [4000, 55], [3000, 58], [2000, 58], [1000, 55], [500, 55], [250, 50]];
        const pts = top.concat(bot).map(([f, d]) => `${this.x(f)},${this.y(d)}`).join(' ');
        Odyo.svg('polygon', { points: pts, fill: 'hsl(45 95% 60% / .28)', stroke: 'hsl(40 90% 45% / .5)', 'stroke-width': 1 }, this.gBg);
        const phon = [['m', 250, 30], ['d', 400, 33], ['b', 450, 38], ['n', 300, 28], ['u', 350, 40], ['a', 800, 48], ['o', 600, 45], ['e', 500, 38], ['i', 300, 32], ['l', 500, 34], ['r', 1000, 36], ['ş', 3000, 42], ['ç', 2500, 32], ['k', 2000, 37], ['g', 1600, 36], ['p', 1800, 30], ['h', 1500, 25], ['t', 3500, 28], ['f', 4500, 24], ['s', 5000, 30], ['th', 6000, 22]];
        phon.forEach(([p, f, d]) => Odyo.svg('text', { x: this.x(f), y: this.y(d) + 4, 'text-anchor': 'middle', text: p, style: 'font-size:11px;fill:hsl(35 70% 32%);font-weight:600;font-style:italic' }, this.gBg));
      }
      // Yatay çizgiler
      for (let db = this.o.minDb; db <= this.o.maxDb; db += 10) {
        Odyo.svg('line', { x1: l, x2: W - r, y1: this.y(db), y2: this.y(db), class: db === 0 ? 'grid-line grid-line--zero' : 'grid-line' }, g);
        Odyo.svg('text', { x: l - 8, y: this.y(db) + 4, 'text-anchor': 'end', text: db }, g);
      }
      // Dikey çizgiler
      AG_FREQS.forEach((f) => {
        const oct = Odyo.OCTAVE_FREQS.includes(f);
        Odyo.svg('line', { x1: this.x(f), x2: this.x(f), y1: t, y2: H - b, class: oct ? 'grid-line' : 'grid-line grid-line--minor' }, g);
        if (oct || !this.o.compact) Odyo.svg('text', { x: this.x(f), y: t - 10, 'text-anchor': 'middle', text: Odyo.fmtHzShort(f), style: oct ? 'font-weight:600;fill:hsl(210 15% 35%)' : 'font-size:9.5px' }, g);
      });
      Odyo.svg('rect', { x: l, y: t, width: W - l - r, height: H - t - b, fill: 'none', stroke: 'hsl(210 15% 70%)', 'stroke-width': 1.2, rx: 2 }, g);
      if (!this.o.compact) {
        Odyo.svg('text', { x: (l + W - r) / 2, y: 13, 'text-anchor': 'middle', class: 'axis-title', text: 'Frekans (Hz)' }, g);
        const tt = Odyo.svg('text', { x: 14, y: (t + H - b) / 2, 'text-anchor': 'middle', class: 'axis-title', transform: `rotate(-90 14 ${(t + H - b) / 2})`, text: 'İşitme Seviyesi (dB HL)' }, g);
      }
    }
    setSeries(key, s) { this.series[key] = s; this.render(); }
    removeSeries(key) { delete this.series[key]; this.render(); }
    clear() { this.series = {}; this.render(); }
    setCursor(freq, db, ear) { this.o.cursor = freq == null ? null : { freq, db, ear }; this.renderCursor(); }
    renderCursor() {
      this.gCursor.innerHTML = '';
      const c = this.o.cursor; if (!c) return;
      const col = c.ear === 'R' ? 'var(--right)' : c.ear === 'L' ? 'var(--left)' : 'var(--ink)';
      Odyo.svg('line', { x1: this.x(c.freq), x2: this.x(c.freq), y1: this.pad.t, y2: this.o.height - this.pad.b, stroke: col, 'stroke-opacity': .25, 'stroke-width': 8 }, this.gCursor);
      Odyo.svg('circle', { cx: this.x(c.freq), cy: this.y(c.db), r: 4, fill: col, 'fill-opacity': .5 }, this.gCursor);
    }
    /** ASHA sembolü çizer */
    symbol(g, f, db, ear, kind, masked, nr, opts = {}) {
      const cx = this.x(f), cy = this.y(db);
      const col = ear === 'R' ? 'var(--right)' : 'var(--left)';
      const s = this.o.compact ? 6 : 8;
      const sw = this.o.compact ? 1.8 : 2.2;
      const grp = Odyo.svg('g', { class: opts.animate ? 'pop' : '', stroke: col, fill: 'none', 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      // Kemik yolu sembolleri çakışmasın diye yatayda kaydırılır
      const off = kind === 'BC' ? (ear === 'R' ? -s * 1.5 : s * 1.5) : 0;
      const x = cx + off;
      if (kind === 'AC') {
        if (ear === 'R' && !masked) Odyo.svg('circle', { cx: x, cy, r: s }, grp);
        else if (ear === 'R' && masked) Odyo.svg('path', { d: `M${x},${cy - s} L${x + s},${cy + s * .8} L${x - s},${cy + s * .8} Z` }, grp);
        else if (ear === 'L' && !masked) Odyo.svg('path', { d: `M${x - s * .8},${cy - s * .8} L${x + s * .8},${cy + s * .8} M${x + s * .8},${cy - s * .8} L${x - s * .8},${cy + s * .8}` }, grp);
        else Odyo.svg('rect', { x: x - s * .85, y: cy - s * .85, width: s * 1.7, height: s * 1.7 }, grp);
      } else if (kind === 'BC') {
        if (!masked) {
          // Sağ: <  Sol: >
          const d = ear === 'R' ? `M${x + s * .5},${cy - s} L${x - s * .6},${cy} L${x + s * .5},${cy + s}` : `M${x - s * .5},${cy - s} L${x + s * .6},${cy} L${x - s * .5},${cy + s}`;
          Odyo.svg('path', { d }, grp);
        } else {
          // Sağ: [  Sol: ]
          const d = ear === 'R' ? `M${x + s * .4},${cy - s} L${x - s * .4},${cy - s} L${x - s * .4},${cy + s} L${x + s * .4},${cy + s}` : `M${x - s * .4},${cy - s} L${x + s * .4},${cy - s} L${x + s * .4},${cy + s} L${x - s * .4},${cy + s}`;
          Odyo.svg('path', { d }, grp);
        }
      }
      if (nr) {
        // Yanıt yok oku (aşağı-dışa doğru)
        const dir = ear === 'R' ? -1 : 1;
        const ax = x + dir * s * .4, ay = cy + s * 1.1;
        Odyo.svg('path', { d: `M${ax},${ay} L${ax + dir * s},${ay + s * 1.3} M${ax + dir * s},${ay + s * 1.3} l${-dir * s * .6},${-s * .05} M${ax + dir * s},${ay + s * 1.3} l${dir * s * .05},${-s * .6}` }, grp);
      }
      return grp;
    }
    render(animateKey) {
      const g = this.gData; g.innerHTML = '';
      Object.entries(this.series).forEach(([key, s]) => {
        const col = s.color || (s.ear === 'R' ? 'var(--right)' : 'var(--left)');
        const freqs = Object.keys(s.points).map(Number).sort((a, b) => a - b);
        if (s.kind === 'AC' && freqs.length > 1 && s.line !== false) {
          const segs = [];
          let cur = [];
          freqs.forEach((f) => {
            if (s.nr && s.nr[f]) { if (cur.length) segs.push(cur); cur = []; }
            else cur.push(f);
          });
          if (cur.length) segs.push(cur);
          segs.forEach((seg) => {
            if (seg.length < 2) return;
            Odyo.svg('polyline', {
              points: seg.map((f) => `${this.x(f)},${this.y(s.points[f])}`).join(' '),
              fill: 'none', stroke: col, 'stroke-width': 1.6, 'stroke-opacity': s.ghost ? .35 : .9,
              'stroke-dasharray': s.ear === 'L' ? '6 4' : 'none',
            }, g);
          });
        }
        freqs.forEach((f) => {
          const grp = this.symbol(g, f, s.points[f], s.ear, s.kind, s.masked && (s.masked === true || s.masked[f]), s.nr && s.nr[f], { animate: key === animateKey && f === s.lastFreq });
          if (s.ghost) grp.setAttribute('opacity', .35);
        });
      });
      this.renderCursor();
    }
    bindInteraction() {
      const svg = this.svg;
      const pt = (e) => {
        const r = svg.getBoundingClientRect();
        const sx = this.o.width / r.width, sy = this.o.height / r.height;
        return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
      };
      const hover = Odyo.svg('g', { 'pointer-events': 'none' }, this.svg);
      svg.style.cursor = 'crosshair';
      svg.addEventListener('mousemove', (e) => {
        const p = pt(e);
        hover.innerHTML = '';
        if (p.y < this.pad.t || p.y > this.o.height - this.pad.b) return;
        const f = this.freqFromX(p.x);
        const db = Odyo.clamp(Odyo.round5(this.dbFromY(p.y)), this.o.minDb, this.o.maxDb);
        Odyo.svg('circle', { cx: this.x(f), cy: this.y(db), r: 9, fill: 'hsl(186 60% 40% / .12)', stroke: 'hsl(186 60% 35% / .5)' }, hover);
        Odyo.svg('text', { x: this.x(f) + 13, y: this.y(db) - 10, text: `${Odyo.fmtHzShort(f)} · ${db} dB`, style: 'font-size:11px;fill:hsl(210 30% 20%);font-weight:600' }, hover);
      });
      svg.addEventListener('mouseleave', () => (hover.innerHTML = ''));
      svg.addEventListener('click', (e) => {
        const p = pt(e);
        if (p.y < this.pad.t - 5 || p.y > this.o.height - this.pad.b + 5) return;
        const f = this.freqFromX(p.x);
        const db = Odyo.clamp(Odyo.round5(this.dbFromY(p.y)), this.o.minDb, this.o.maxDb);
        if (this.o.onPointClick) this.o.onPointClick(f, db, e);
      });
    }
  }
  Odyo.Audiogram = Audiogram;

  /* ---------------- Basit çizgi grafiği yardımcısı ---------------- */
  /**
   * Odyo.plot(container, { width, height, x:{min,max,log,ticks,label,fmt}, y:{min,max,ticks,label,invert,fmt} })
   * Döndürür: { svg, gData, X(v), Y(v), clear() }
   */
  Odyo.plot = function (container, o) {
    const el = typeof container === 'string' ? Odyo.$(container) : container;
    const W = o.width || 640, H = o.height || 360;
    const pad = Object.assign({ l: 52, r: 18, t: 16, b: 42 }, o.pad || {});
    const svg = Odyo.svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart' });
    el.innerHTML = ''; el.appendChild(svg);
    const gGrid = Odyo.svg('g', {}, svg), gData = Odyo.svg('g', {}, svg), gTop = Odyo.svg('g', {}, svg);
    const X = (v) => {
      const a = o.x.log ? Math.log10(o.x.min) : o.x.min, b = o.x.log ? Math.log10(o.x.max) : o.x.max;
      const vv = o.x.log ? Math.log10(v) : v;
      return pad.l + ((vv - a) / (b - a)) * (W - pad.l - pad.r);
    };
    const Y = (v) => {
      const frac = (v - o.y.min) / (o.y.max - o.y.min);
      return o.y.invert ? pad.t + frac * (H - pad.t - pad.b) : H - pad.b - frac * (H - pad.t - pad.b);
    };
    (o.y.ticks || []).forEach((v) => {
      Odyo.svg('line', { x1: pad.l, x2: W - pad.r, y1: Y(v), y2: Y(v), class: v === 0 && o.y.zero !== false ? 'grid-line grid-line--zero' : 'grid-line' }, gGrid);
      Odyo.svg('text', { x: pad.l - 8, y: Y(v) + 4, 'text-anchor': 'end', text: o.y.fmt ? o.y.fmt(v) : v }, gGrid);
    });
    (o.x.ticks || []).forEach((v) => {
      Odyo.svg('line', { x1: X(v), x2: X(v), y1: pad.t, y2: H - pad.b, class: 'grid-line grid-line--minor' }, gGrid);
      Odyo.svg('text', { x: X(v), y: H - pad.b + 16, 'text-anchor': 'middle', text: o.x.fmt ? o.x.fmt(v) : v }, gGrid);
    });
    Odyo.svg('rect', { x: pad.l, y: pad.t, width: W - pad.l - pad.r, height: H - pad.t - pad.b, fill: 'none', stroke: 'hsl(210 15% 75%)' }, gGrid);
    if (o.x.label) Odyo.svg('text', { x: (pad.l + W - pad.r) / 2, y: H - 6, 'text-anchor': 'middle', class: 'axis-title', text: o.x.label }, gGrid);
    if (o.y.label) Odyo.svg('text', { x: 13, y: (pad.t + H - pad.b) / 2, 'text-anchor': 'middle', class: 'axis-title', transform: `rotate(-90 13 ${(pad.t + H - pad.b) / 2})`, text: o.y.label }, gGrid);
    return { svg, gData, gTop, X, Y, W, H, pad, clear() { gData.innerHTML = ''; gTop.innerHTML = ''; } };
  };

  /** Nokta dizisinden SVG path üretir */
  Odyo.pathFrom = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');

  /** Segment kontrolünü bağlar: <div class="seg" data-name="..."><button data-v=".."> */
  Odyo.bindSeg = function (segEl, onChange) {
    const btns = Odyo.$$('button', segEl);
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      onChange(b.dataset.v, b);
    }));
    return {
      set(v) { btns.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === String(v)))); },
      get() { const a = btns.find((x) => x.getAttribute('aria-pressed') === 'true'); return a && a.dataset.v; },
    };
  };

  /** Range + değer etiketi bağlar */
  Odyo.bindRange = function (input, label, fmt, onInput) {
    const upd = () => { if (label) label.textContent = fmt ? fmt(+input.value) : input.value; if (onInput) onInput(+input.value); };
    input.addEventListener('input', upd); upd();
    return upd;
  };
})();
