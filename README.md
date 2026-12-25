# Türkiye Odyoloji — Klinik Odyoloji, KBB Akademisi & Simülasyon Platformu

**Türkiye Odyoloji**, odyoloji öğrencileri, klinik odyologlar, KBB (Kulak Burun Boğaz / ENT) uzmanlık öğrencileri ve işitme sağlığı danışanları için geliştirilmiş kapsamlı Türkçe klinik eğitim ve interaktif cihaz simülasyon platformudur.

## Öne Çıkan Modüller ve Simülatörler

1. **Uçtan Uca Klinik BERA / ABR İş İstasyonu Simülatörü (`#abr-sim`)**
   - Nuprep cilt temizliği, `Cz/Fz`, `Fpz`, `M1`, `M2` elektrot montajı ve canlı `kΩ` empedans kontrolü
   - Klik (`100 µs`) ve Frekans-Spesifik Tone-Burst (`500–4000 Hz`) uyaranlar, `Rarefaction / Condensation / Alternating` polarite ve **Insert Tüp Kıskaçlama (Koklear Mikrofonik - CM Kontrolü)**
   - Gerçek zamanlı EEG averajlama (`1/√N` SNR iyileşmesi), `I, II, III, IV, V, V'` dalga kürsör işaretleme, otomatik `I–III`, `III–V`, `I–V` interpik ve `IT5` interaural latans analizi, Latans-Şiddet (L-I) fonksiyon grafiği
   - 5 sanal klinik vaka: *Normal Yenidoğan*, *Koklear Sensörinöral İK*, *Efüzyonlu Otitis Media (İletim Tipi)*, *Sağ Vestibüler Schwannom (Retrokoklear)* ve *İşitsel Nöropati Spektrum Bozukluğu (ANSD)*.

2. **2 Kanallı Klinik Odyometri Cihazı & Tuş Öğrenme Simülatörü (`#audiometer-sim`)**
   - **Tuş Öğrenme Rehberi**: Cihaz üzerindeki tüm kadran, transdüser, uyaran ve maskeleme tuşlarının klinik işlevlerini etkileşimli açıklama modu
   - İnteraural atenüasyon (`TDH-39: 40 dB`, `ER-3A Insert: 60 dB`, `B-71 Kemik: 0 dB`), gölge eğrisi (*shadow curve*), oklüzyon etkisi, *undermasking*, **Hood Plato Yöntemi** ve *overmasking* fiziğini gerçek zamanlı simüle eden psikoakustik hasta motoru
   - Uluslararası ANSI S3.6 / ISO 8253 maskeli ve maskesiz odyogram sembolojisi (`O`, `X`, `△`, `□`, `<`, `>`, `[`, `]`).

3. **İşitme Cihazı Donanımı, Kalıp Akustiği & REM Fitting Stüdyosu (`#hearing-aid-sim`)**
   - `RIC / RITE`, `BTE` ve `ITC / CIC` işitme cihazlarının fiziksel tuşları, çift mikrofon yönlülüğü, pil kodları ve kalıp akustiği (*Vent*, *Libby Boynuz*, *Damper*) inceleme laboratuvarı
   - Sanal hastalara cihaz seçimi, `NAL-NL2` ve pediatrik `DSL v5.0` reçeteleme hedefleri, 6 bant kazanç / kompresyon / MPO ayarı, canlı **REAR SPL-o-gram (Konuşma Muzu & SII %)** ve Web Audio DSP ile cihazsız vs. cihazlı dinleme simülasyonu.

4. **Web Audio Tabanlı Online Saf Ses İşitme Tarama Testi (`#hearing-test`)**
   - Stereo kulaklık doğrulaması, Modifiye Hughson-Westlake (`-10 dB / +5 dB`) eşik taraması (`250–8000 Hz`), canlı konuşma muzu (*Speech Banana*) katmanlı odyogram, SSO (PTA) hesabı ve indirilebilir PNG/PDF raporu.

5. **KBB & Odyoloji Ansiklopedisi, Canlı Maskeleme Hesaplayıcı ve Vaka Konseyi (`#academy`, `#masking`, `#cases`)**
   - 8 kapsamlı akademik ders bölümü (Kulak Anatomisi & Fizyolojisi, Saf Ses & Konuşma Odyometrisi, Klinik Maskeleme, Akustik İmmitansmetri, OAE, ABR/ASSR/EcochG, Vestibüler Sistem/VNG/vHIT/VEMP/BPPV, KBB Patolojileri & İşitme Cihazları/Koklear İmplant)
   - Canlı Hood Plato ve Maskeleme İkilemi (*Masking Dilemma*) hesaplayıcısı
   - 8 interaktif klinik vaka konseyi ve ayırıcı tanı değerlendirmesi.

## Çalıştırma ve Dağıtım (GitHub Pages Uyumlu)

Proje saf **HTML5, Vanilla CSS ve ES6 Modülleri + Web Audio API** ile sıfır derleme bağımlılığıyla geliştirilmiştir; doğrudan **GitHub Pages** üzerinden yayınlanabilir veya yerel bir statik sunucuyla çalıştırılabilir:

```bash
npm run dev
# veya
python3 -m http.server 8080
```

> **Klinik Uyarı:** Bu platformdaki online işitme taraması ve cihaz simülatörleri akademik eğitim ve ön farkındalık amaçlıdır. Tıbbi tanı ve tedavi için kalibreli sessiz kabinde Klinik Odyolog ve KBB Uzmanı muayenesi esastır.
