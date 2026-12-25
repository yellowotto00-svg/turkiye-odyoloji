/**
 * Türkiye Odyoloji — Klinik Web Audio API Sentez ve Akustik Simülasyon Motoru
 * Saf ses (Pure Tone), FM Warble, Kesikli (Pulsed) uyaranlar, Dar Bant Gürültü (NBN) maskeleme,
 * BERA/ABR Klik & Tone-Burst dizileri ve İşitme Cihazı 6-Bant DSP akustik simülasyonu.
 */

class ClinicalAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.calibrationOffsetDb = 0; // Kullanıcı referans kalibrasyon ofseti

    // Sürekli uyaran (Odyometre Present tuşu için)
    this.continuousState = null;
    // Sürekli maske gürültüsü (Kanal 2 için)
    this.maskingState = null;
    // İşitme cihazı canlı önizleme durumu
    this.haPreviewState = null;
    // Beyaz gürültü tamponu
    this.noiseBuffer = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * dB HL değerini güvenli Web Audio doğrusal genliğine (0.00001 - 0.85) dönüştürür.
   * RETSPL yaklaşıklaması ile orta frekanslar doğal duyulabilirlik eğrisine göre dengelenir.
   */
  dbHLToGain(dbHL, freq = 1000) {
    const clampedDb = Math.max(-10, Math.min(115, Number(dbHL) || 0));
    // Frekansa bağlı hafif RETSPL kompanzasyonu (250 ve 8000 Hz'de biraz daha yüksek enerji)
    const retsplOffset =
      freq <= 250 ? 6 :
      freq <= 500 ? 3 :
      freq >= 8000 ? 5 :
      freq >= 6000 ? 3 : 0;

    const effectiveDb = clampedDb + this.calibrationOffsetDb + retsplOffset * 0.35;
    // 85 dB HL -> ~0.45 genlik, her 20 dB'de 10x değişim, üst güvenlik kompresyonu ile
    const normalized = (effectiveDb - 85) / 20;
    const linear = 0.42 * Math.pow(10, normalized);
    return Math.max(0.000008, Math.min(0.82, linear));
  }

  earToPan(ear) {
    if (ear === 'left' || ear === 'L') return -1;
    if (ear === 'right' || ear === 'R') return 1;
    return 0;
  }

  createPanner(ctx, ear) {
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = this.earToPan(ear);
      return panner;
    }
    const merger = ctx.createGain();
    return merger;
  }

  getNoiseBuffer() {
    const ctx = this.ensureContext();
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = ctx.sampleRate * 3; // 3 saniyelik döngüsel gürültü
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Tek seferlik saf ses / FM warble / pulsed uyaran çalar.
   */
  playPureTone({
    freq = 1000,
    dbHL = 40,
    ear = 'right',
    duration = 0.85,
    warble = false,
    pulsed = false
  } = {}) {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const targetGain = this.dbHLToGain(dbHL, freq);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    let lfo = null;
    let lfoGain = null;
    if (warble) {
      // Klinik FM Warble: ±5% frekans sapması, 5 Hz modülasyon
      lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(5, now);
      lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(freq * 0.05, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.00001, now);

    if (pulsed) {
      // 200 ms açık / 200 ms kapalı (2.5 Hz klinik darbeli ton)
      const pulseCycle = 0.4;
      const count = Math.max(1, Math.floor(duration / pulseCycle));
      for (let i = 0; i < count; i++) {
        const pStart = now + i * pulseCycle;
        const pEnd = pStart + 0.2;
        env.gain.setValueAtTime(0.00001, pStart);
        env.gain.linearRampToValueAtTime(targetGain, pStart + 0.02);
        env.gain.setValueAtTime(targetGain, pEnd - 0.025);
        env.gain.linearRampToValueAtTime(0.00001, pEnd);
      }
    } else {
      // Klik artefaktını önleyen 25 ms yükselme/düşme zarfı (ANSI S3.6)
      env.gain.linearRampToValueAtTime(targetGain, now + 0.025);
      env.gain.setValueAtTime(targetGain, Math.max(now + 0.03, now + duration - 0.03));
      env.gain.linearRampToValueAtTime(0.00001, now + duration);
    }

    const panner = this.createPanner(ctx, ear);
    osc.connect(env);
    env.connect(panner);
    panner.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.03);
    if (lfo) lfo.stop(now + duration + 0.03);

    return {
      stop: () => {
        try {
          const t = ctx.currentTime;
          env.gain.cancelScheduledValues(t);
          env.gain.linearRampToValueAtTime(0.00001, t + 0.02);
          osc.stop(t + 0.03);
          if (lfo) lfo.stop(t + 0.03);
        } catch (_) {}
      }
    };
  }

  /**
   * Klinik odyometre "Present / Tone" barına basılı tutulduğunda başlayan sürekli uyaran.
   */
  startContinuousTone({
    freq = 1000,
    dbHL = 40,
    ear = 'right',
    warble = false,
    pulsed = false
  } = {}) {
    this.stopContinuousTone();
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const targetGain = this.dbHLToGain(dbHL, freq);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    let lfo = null;
    if (warble) {
      lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(5, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(freq * 0.05, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
    }

    const pulseGate = ctx.createGain();
    pulseGate.gain.setValueAtTime(1, now);
    let pulseTimer = null;
    if (pulsed) {
      let on = true;
      pulseTimer = setInterval(() => {
        if (!this.ctx) return;
        on = !on;
        const t = this.ctx.currentTime;
        pulseGate.gain.cancelScheduledValues(t);
        pulseGate.gain.linearRampToValueAtTime(on ? 1 : 0.0001, t + 0.02);
      }, 220);
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.00001, now);
    env.gain.linearRampToValueAtTime(targetGain, now + 0.025);

    const panner = this.createPanner(ctx, ear);
    osc.connect(pulseGate);
    pulseGate.connect(env);
    env.connect(panner);
    panner.connect(this.masterGain);
    osc.start(now);

    this.continuousState = { osc, lfo, env, pulseTimer };
  }

  stopContinuousTone() {
    if (!this.continuousState || !this.ctx) return;
    const { osc, lfo, env, pulseTimer } = this.continuousState;
    if (pulseTimer) clearInterval(pulseTimer);
    try {
      const t = this.ctx.currentTime;
      env.gain.cancelScheduledValues(t);
      env.gain.linearRampToValueAtTime(0.00001, t + 0.025);
      osc.stop(t + 0.035);
      if (lfo) lfo.stop(t + 0.035);
    } catch (_) {}
    this.continuousState = null;
  }

  /**
   * Kanal 2 Dar Bant Gürültü (NBN) veya Konuşma Gürültüsü (Speech Noise) maskeleme sesi.
   */
  startMaskingNoise({
    centerFreq = 1000,
    dbEM = 45,
    ear = 'left',
    type = 'nbn'
  } = {}) {
    this.stopMaskingNoise();
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer();
    src.loop = true;

    const filter1 = ctx.createBiquadFilter();
    const filter2 = ctx.createBiquadFilter();
    if (type === 'speech') {
      filter1.type = 'bandpass';
      filter1.frequency.setValueAtTime(900, now);
      filter1.Q.setValueAtTime(0.7, now);
      filter2.type = 'lowpass';
      filter2.frequency.setValueAtTime(3200, now);
    } else {
      // 1/3 oktav yaklaşımlı Dar Bant Gürültü (kaskad bandpass)
      filter1.type = 'bandpass';
      filter1.frequency.setValueAtTime(centerFreq, now);
      filter1.Q.setValueAtTime(4.2, now);
      filter2.type = 'bandpass';
      filter2.frequency.setValueAtTime(centerFreq, now);
      filter2.Q.setValueAtTime(4.2, now);
    }

    const env = ctx.createGain();
    const gainVal = Math.min(0.65, this.dbHLToGain(dbEM, centerFreq) * 2.1);
    env.gain.setValueAtTime(0.00001, now);
    env.gain.linearRampToValueAtTime(gainVal, now + 0.04);

    const panner = this.createPanner(ctx, ear);
    src.connect(filter1);
    filter1.connect(filter2);
    filter2.connect(env);
    env.connect(panner);
    panner.connect(this.masterGain);
    src.start(now);

    this.maskingState = { src, env, filter1, filter2, panner };
  }

  updateMaskingNoise({ centerFreq = 1000, dbEM = 45, ear = 'left' } = {}) {
    if (!this.maskingState || !this.ctx) return;
    const now = this.ctx.currentTime;
    const gainVal = Math.min(0.65, this.dbHLToGain(dbEM, centerFreq) * 2.1);
    this.maskingState.filter1.frequency.setTargetAtTime(centerFreq, now, 0.02);
    if (this.maskingState.filter2.type === 'bandpass') {
      this.maskingState.filter2.frequency.setTargetAtTime(centerFreq, now, 0.02);
    }
    this.maskingState.env.gain.setTargetAtTime(gainVal, now, 0.02);
    if (this.maskingState.panner && this.maskingState.panner.pan) {
      this.maskingState.panner.pan.setTargetAtTime(this.earToPan(ear), now, 0.02);
    }
  }

  stopMaskingNoise() {
    if (!this.maskingState || !this.ctx) return;
    const { src, env } = this.maskingState;
    try {
      const t = this.ctx.currentTime;
      env.gain.cancelScheduledValues(t);
      env.gain.linearRampToValueAtTime(0.00001, t + 0.03);
      src.stop(t + 0.04);
    } catch (_) {}
    this.maskingState = null;
  }

  /**
   * BERA / ABR simülatörü için gerçek uyaran hızında (ör. 21.1/s veya 77.1/s)
   * akustik Klik (100 µs darbe) veya Blackman pencereli Tone-Burst dizisi çalar.
   */
  playABRStimulusTrain({
    dbnHL = 80,
    rate = 21.1,
    ear = 'right',
    stimulusType = 'click',
    toneFreq = 1000,
    polarity = 'rarefaction',
    clampedTube = false,
    durationMs = 900
  } = {}) {
    if (clampedTube) {
      // Hortum kıskaçlandığında hastanın kulağına akustik uyaran ulaşmaz!
      return;
    }
    const ctx = this.ensureContext();
    const sr = ctx.sampleRate;
    const totalSamples = Math.floor((durationMs / 1000) * sr);
    const buffer = ctx.createBuffer(1, totalSamples, sr);
    const out = buffer.getChannelData(0);

    const periodSamples = Math.max(80, Math.floor(sr / Math.max(1, rate)));
    const amp = Math.min(0.75, Math.max(0.008, this.dbHLToGain(dbnHL, toneFreq) * 1.45));
    let pulseIndex = 0;

    for (let start = 0; start < totalSamples; start += periodSamples) {
      let sign = 1;
      if (polarity === 'rarefaction') sign = -1;
      else if (polarity === 'condensation') sign = 1;
      else sign = pulseIndex % 2 === 0 ? -1 : 1; // Alternating
      pulseIndex++;

      if (stimulusType === 'click') {
        // ~100 µs genişbant klik darbesi + hafif kulaklık diyafram sönümlenmesi
        const clickSamples = Math.max(4, Math.round(0.00018 * sr));
        for (let k = 0; k < clickSamples && start + k < totalSamples; k++) {
          const decay = Math.exp(-k / (clickSamples * 0.45));
          out[start + k] = sign * amp * decay;
        }
      } else {
        // 2-1-2 döngü Blackman pencereli Tone-Burst (ör. 500, 1000, 2000, 4000 Hz)
        const cycles = 5;
        const burstDuration = cycles / toneFreq;
        const burstSamples = Math.min(periodSamples - 4, Math.round(burstDuration * sr));
        for (let k = 0; k < burstSamples && start + k < totalSamples; k++) {
          const w = 0.42 - 0.5 * Math.cos((2 * Math.PI * k) / burstSamples) + 0.08 * Math.cos((4 * Math.PI * k) / burstSamples);
          const carrier = Math.sin((2 * Math.PI * toneFreq * k) / sr);
          out[start + k] = sign * amp * w * carrier;
        }
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const panner = this.createPanner(ctx, ear);
    src.connect(panner);
    panner.connect(this.masterGain);
    src.start(ctx.currentTime);
    return src;
  }

  /**
   * İşitme Cihazı Fitting simülatörü için:
   * - 'normal': Normal sağlıklı işitme referansı
   * - 'unaided': Hastanın odyogramına göre filtrelenmiş (cihazsız) boğuk/kayıplı konuşma + kafe gürültüsü
   * - 'aided': Öğrencinin ayarladığı 6-bant kazanç ile kompanze edilmiş cihazlı dinleme (+ olası akustik feedback ıslığı!)
   */
  startHearingAidPreview({
    mode = 'aided',
    audiogram = { 250: 20, 500: 25, 1000: 40, 2000: 55, 4000: 70, 8000: 80 },
    gains = { 250: 5, 500: 10, 1000: 18, 2000: 26, 4000: 32, 8000: 30 },
    feedback = false,
    occlusion = false,
    noiseReduction = true
  } = {}) {
    this.stopHearingAidPreview();
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    // 1. Sentetik konuşma ritmi (formant harmonikli hece kadansı) + ortam uğultusu
    const speechOsc = ctx.createOscillator();
    speechOsc.type = 'sawtooth';
    speechOsc.frequency.setValueAtTime(145, now);

    const formant1 = ctx.createBiquadFilter();
    formant1.type = 'bandpass';
    formant1.frequency.setValueAtTime(650, now);
    formant1.Q.setValueAtTime(3.2, now);

    const formant2 = ctx.createBiquadFilter();
    formant2.type = 'peaking';
    formant2.frequency.setValueAtTime(2150, now);
    formant2.Q.setValueAtTime(2.5, now);
    formant2.gain.setValueAtTime(11, now);

    // Ünsüz/sürtünmeli yüksek frekans konuşma bileşeni (/s/, /ş/, /f/, /t/)
    const consonantSrc = ctx.createBufferSource();
    consonantSrc.buffer = this.getNoiseBuffer();
    consonantSrc.loop = true;

    const consonantFilter = ctx.createBiquadFilter();
    consonantFilter.type = 'bandpass';
    consonantFilter.frequency.setValueAtTime(4200, now);
    consonantFilter.Q.setValueAtTime(1.8, now);

    const speechGate = ctx.createGain();
    speechGate.gain.setValueAtTime(0.16, now);
    const consonantGate = ctx.createGain();
    consonantGate.gain.setValueAtTime(0.02, now);

    // Arka plan restoran/kafe uğultusu
    const babbleSrc = ctx.createBufferSource();
    babbleSrc.buffer = this.getNoiseBuffer();
    babbleSrc.loop = true;
    const babbleFilter = ctx.createBiquadFilter();
    babbleFilter.type = 'lowpass';
    babbleFilter.frequency.setValueAtTime(1100, now);
    const babbleGain = ctx.createGain();
    const nrFactor = mode === 'aided' && noiseReduction ? 0.018 : 0.045;
    babbleGain.gain.setValueAtTime(nrFactor, now);

    // Hece modülasyon zamanlayıcısı (gerçekçi konuşma zarfı + formant geçişi)
    const syllables = [
      { f0: 142, f1: 720, f2: 1250, sibilant: 0.015 },
      { f0: 165, f1: 440, f2: 2350, sibilant: 0.085 },
      { f0: 152, f1: 580, f2: 1850, sibilant: 0.025 },
      { f0: 136, f1: 380, f2: 2650, sibilant: 0.095 },
      { f0: 148, f1: 640, f2: 1520, sibilant: 0.01 }
    ];
    let sylIdx = 0;
    const cadenceTimer = setInterval(() => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const s = syllables[sylIdx % syllables.length];
      sylIdx++;
      speechOsc.frequency.setTargetAtTime(s.f0, t, 0.03);
      formant1.frequency.setTargetAtTime(s.f1, t, 0.035);
      formant2.frequency.setTargetAtTime(s.f2, t, 0.035);
      speechGate.gain.setValueAtTime(0.18, t);
      speechGate.gain.exponentialRampToValueAtTime(0.035, t + 0.21);
      consonantGate.gain.setTargetAtTime(s.sibilant, t + 0.08, 0.02);
    }, 260);

    // 2. 6-Bant Odyolojik Filtre Zinciri (250, 500, 1000, 2000, 4000, 8000 Hz)
    const bands = [250, 500, 1000, 2000, 4000, 8000];
    const eqNodes = bands.map((hz, i) => {
      const f = ctx.createBiquadFilter();
      f.type = i === 0 ? 'lowshelf' : i === bands.length - 1 ? 'highshelf' : 'peaking';
      f.frequency.setValueAtTime(hz, now);
      f.Q.setValueAtTime(1.3, now);

      const loss = Number(audiogram[hz] ?? 20);
      const gain = Number(gains[hz] ?? 0);
      let netDb = 0;
      if (mode === 'unaided') {
        // İşitme kaybı simülasyonu (frekansa bağlı atenüasyon)
        netDb = -Math.max(0, (loss - 15) * 0.55);
      } else if (mode === 'aided') {
        // Kayıp + öğrencinin uyguladığı kazanç + oklüzyon düşük frekans rezonansı
        const residual = -(loss - 15) * 0.55 + gain * 0.85;
        const occBoost = occlusion && hz <= 500 ? 9 : 0;
        netDb = Math.max(-32, Math.min(18, residual + occBoost));
      }
      f.gain.setValueAtTime(netDb, now);
      return f;
    });

    const mixBus = ctx.createGain();
    mixBus.gain.setValueAtTime(0.8, now);

    speechOsc.connect(formant1);
    formant1.connect(formant2);
    formant2.connect(speechGate);
    speechGate.connect(mixBus);

    consonantSrc.connect(consonantFilter);
    consonantFilter.connect(consonantGate);
    consonantGate.connect(mixBus);

    babbleSrc.connect(babbleFilter);
    babbleFilter.connect(babbleGain);
    babbleGain.connect(mixBus);

    let chainHead = mixBus;
    eqNodes.forEach((node) => {
      chainHead.connect(node);
      chainHead = node;
    });

    const outGain = ctx.createGain();
    outGain.gain.setValueAtTime(0.45, now);
    chainHead.connect(outGain);
    outGain.connect(this.masterGain);

    // Olası akustik feedback (3150 Hz ince ıslık - yüksek kazanç + açık kubbe hatasında!)
    let fbOsc = null;
    if (mode === 'aided' && feedback) {
      fbOsc = ctx.createOscillator();
      fbOsc.type = 'sine';
      fbOsc.frequency.setValueAtTime(3150, now);
      const fbGain = ctx.createGain();
      fbGain.gain.setValueAtTime(0.045, now);
      fbOsc.connect(fbGain);
      fbGain.connect(this.masterGain);
      fbOsc.start(now);
    }

    speechOsc.start(now);
    consonantSrc.start(now);
    babbleSrc.start(now);

    this.haPreviewState = {
      speechOsc,
      consonantSrc,
      babbleSrc,
      fbOsc,
      outGain,
      cadenceTimer
    };
  }

  stopHearingAidPreview() {
    if (!this.haPreviewState || !this.ctx) return;
    const { speechOsc, consonantSrc, babbleSrc, fbOsc, outGain, cadenceTimer } = this.haPreviewState;
    if (cadenceTimer) clearInterval(cadenceTimer);
    try {
      const t = this.ctx.currentTime;
      outGain.gain.linearRampToValueAtTime(0.00001, t + 0.03);
      speechOsc.stop(t + 0.04);
      consonantSrc.stop(t + 0.04);
      babbleSrc.stop(t + 0.04);
      if (fbOsc) fbOsc.stop(t + 0.04);
    } catch (_) {}
    this.haPreviewState = null;
  }

  stopAll() {
    this.stopContinuousTone();
    this.stopMaskingNoise();
    this.stopHearingAidPreview();
  }
}

export const audioEngine = new ClinicalAudioEngine();
export default audioEngine;
