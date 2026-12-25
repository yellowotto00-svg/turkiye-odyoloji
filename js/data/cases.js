/**
 * Türkiye Odyoloji — İnteraktif Klinik Vaka Konseyi Veri Seti (8 Gerçekçi KBB & Odyoloji Vakası)
 */

export const CLINICAL_CASES = [
  {
    id: 'case-otoskleroz',
    code: 'VAKA 01 · OTOLOJİ',
    title: 'Sağ İlerleyici İletim Tipi Kayıp ve Paracusis Willisii',
    patient: '33 Yaş Kadın · İlkokul Öğretmeni',
    tags: ['Carhart Çentiği', 'Tip As', 'Stapedotomi'],
    narrative: [
      { label: 'ANAMNEZ', text: 'Son 2 yıldır özellikle ikinci gebeliğinden sonra belirginleşen sağ kulakta işitme azlığı ve hafif uğultu tarzı tinnitus. Gürültülü okul koridorunda öğrencilerini sessiz ortama göre daha rahat duyduğunu (Paracusis Willisii) ifade ediyor. Ailede teyzesinde kulak ameliyatı öyküsü mevcut.' },
      { label: 'KBB OTOSKOPİ & DİYAPAZON', text: 'Her iki timpanik membran sağlam, sağda promontoryum üzerinde hafif pembemsi hiperemi (Schwartze belirtisi). 512 Hz Weber sağa lateralize, Rinne sağda negatif (-), solda pozitif (+).' }
    ],
    audiogram: {
      rightAC: { 250: 45, 500: 50, 1000: 50, 2000: 45, 4000: 40, 8000: 35 },
      rightBCMasked: { 250: 10, 500: 10, 1000: 15, 2000: 25, 4000: 10 },
      leftAC: { 250: 10, 500: 10, 1000: 10, 2000: 10, 4000: 15, 8000: 15 },
      leftBC: { 250: 10, 500: 10, 1000: 10, 2000: 10, 4000: 10 }
    },
    testsSummary: [
      ['Konuşma Odyometrisi', 'Sağ SRT: 50 dB, WRS: %96 (85 dB’de) · Sol SRT: 10 dB, WRS: %100'],
      ['Timpanometri (226 Hz)', 'Sağ: Tip As (Kompliyans: 0.21 ml, TPP: -10 daPa) · Sol: Tip A (0.82 ml)'],
      ['Akustik Refleksler', 'Sağ probda İpsi/Kontra YOK (bifazik on-off izi); Sol İpsi MEVCUT'],
      ['OAE (TEOAE)', 'Sağ: YOK (orta kulak iletim engeli) · Sol: GEÇTİ']
    ],
    decisions: [
      {
        stepLabel: 'ADIM 1 · ODYOLOJİK METODOLOJİ VE BULGU ANALİZİ',
        question: 'Sağ kulak kemik yolu test edilirken 2000 Hz’de gözlenen 25 dB HL maskeli eşik düşüşü ve maskeleme gerekliliği hakkında hangisi doğrudur?',
        options: [
          '2000 Hz’deki çentik kalıcı koklear tüy hücresi ölümünü gösterir; maskelemeye gerek yoktur.',
          'Sağda ABG ≥ 15 dB olduğu için sol kulağa NBN maske verilerek KY ölçülmüştür; 2000 Hz’deki düşüş stapes fiksasyonuna bağlı mekanik Carhart çentiğidir.',
          'Sağ kulakta Tip Ad timpanogram beklenir ve akustik travma çentiğidir.',
          'Sol kulakta iletim tipi kayıp olduğu için oklüzyon etkisi eklenmemelidir.'
        ],
        correctIndex: 1,
        explanation: 'Kemik yolunda IA = 0 dB kabul edildiğinden sağda 35–40 dB ABG varken sol kulak mutlaka maskelenmelidir (sol kulak normal olduğu için 250–1000 Hz’de oklüzyon etkisi de eklenir). 2000 Hz’deki KY çentiği Carhart çentiğidir ve cerrahi sonrası düzelir.'
      },
      {
        stepLabel: 'ADIM 2 · KESİN ÖN TANI VE KBB YAKLAŞIMI',
        question: 'Tüm klinik, otoskopik ve odyolojik bulgular ışığında en olası tanı ve tedavi seçenekleri hangisidir?',
        options: [
          'Sağ Otoskleroz — Cerrahi Stapedotomi (piston protezi) veya işitme cihazı amplifikasyonu seçeneği sunulması',
          'Sağ Kemikçik Zincir Kopukluğu — Acil ventilasyon tüpü takılması',
          'Sağ Meniere Hastalığı — Tuz kısıtlaması ve intratimpanik gentamisin',
          'Sağ Vestibüler Schwannom — Gamma-Knife radyocerrahisi'
        ],
        correctIndex: 0,
        explanation: 'Genç kadın hasta, gebelikle progresyon, Schwartze belirtisi, Paracusis Willisii, Tip As timpanogram, mükemmel WRS (%96) ve 2000 Hz Carhart çentiği fenestral Otosklerozun klasik tablosudur.'
      }
    ],
    finalSummary: 'Klinik Tanı: Sağ Fenestral Otoskleroz. Mükemmel koklear rezerv (%96 WRS) nedeniyle stapedotomi cerrahisi veya hasta cerrahi istemezse işitme cihazı ile çok yüksek başarı elde edilir.'
  },
  {
    id: 'case-schwannom',
    code: 'VAKA 02 · NÖROOTOLOJİ',
    title: 'Tek Taraflı Yüksek Frekans SNHL, Tinnitus ve Orantısız Düşük WRS',
    patient: '47 Yaş Erkek · Makine Mühendisi',
    tags: ['Roll-Over (+)', 'ABR I–V Uzaması', 'Kontrastlı İAK MRG'],
    narrative: [
      { label: 'ANAMNEZ', text: '1.5 yıldır sağ kulakta giderek artan çınlama, telefonla sağ kulaktan konuşurken sesleri duymasına rağmen kelimeleri seçememe ve karanlıkta yürürken hafif dengesizlik tarifliyor. Akut rotatuar vertigo atağı yok.' },
      { label: 'KBB MUAYENESİ', text: 'Bilateral otoskopi doğal. Sağ kornea refleksinde hafif azalma şüphesi, fasiyal motor fonksiyon House-Brackmann Evre I (normal).' }
    ],
    audiogram: {
      rightAC: { 250: 20, 500: 25, 1000: 35, 2000: 50, 4000: 65, 8000: 75 },
      rightBCMasked: { 250: 20, 500: 25, 1000: 35, 2000: 50, 4000: 65 },
      leftAC: { 250: 10, 500: 10, 1000: 15, 2000: 15, 4000: 20, 8000: 20 },
      leftBC: { 250: 10, 500: 10, 1000: 15, 2000: 15, 4000: 20 }
    },
    testsSummary: [
      ['Konuşma Odyometrisi', 'Sağ SRT: 38 dB, PBmax: %44 (75 dB’de), 95 dB’de %16 (Roll-Over RI = 0.64!) · Sol WRS: %96'],
      ['İmmitansmetri & Decay', 'Bilateral Tip A; Sağ uyaranla Refleks Eşiği 100 dB ve 1000 Hz Refleks Decay POZİTİF (+)'],
      ['80 dB nHL Klik ABR', 'Sağ: I = 1.60 ms, III = 4.30 ms, V = 6.58 ms (I–V = 4.98 ms, IT5 = 1.02 ms) · Sol: I–V = 3.96 ms']
    ],
    decisions: [
      {
        stepLabel: 'ADIM 1 · ELEKTROFİZYOLOJİK VE KONUŞMA ODYOMETRİSİ YORUMU',
        question: 'Saf ses ortalaması hafif-orta derecede olmasına karşın WRS’nin %44 kalması, Roll-Over İndeksinin 0.64 çıkması ve ABR’de I. dalga normalken I–V süresinin 4.98 ms’ye uzaması nereyi işaret eder?',
        options: [
          'Saf orta kulak kemikçik patolojisi',
          'Dış tüy hücresi sınırlı koklear presbiakuzi',
          'Sağ 8. kranial sinir / pontoserebellar köşe kaynaklı Retrokoklear Patoloji',
          'Bilateral santral işitsel işlemleme bozukluğu'
        ],
        correctIndex: 2,
        explanation: 'Koklear kayıplarda bu eşik düzeyinde WRS genellikle %75–90 korunur ve ABR I–V interpik süresi normaldir. Belirgin Roll-over, pozitif refleks decay ve uzamış I–III / I–V / IT5 klasik 8. sinir basısı bulgusudur.'
      },
      {
        stepLabel: 'ADIM 2 · ALTIN STANDART TANI ARACI',
        question: 'Bu hastada KBB hekiminin kesin tanı için istemesi gereken altın standart görüntüleme yöntemi hangisidir?',
        options: [
          'Schüller direkt mastoid grafisi',
          'Gadolinyum kontrastlı İnternal Akustik Kanal (İAK) / Pontoserebellar Köşe MRG',
          'Kontrastsız paranazal sinüs BT',
          'Karotis Doppler USG'
        ],
        correctIndex: 1,
        explanation: 'Asimetrik SNHL ve retrokoklear ABR/konuşma bulgularında Gadolinyumlu İAK MRG milimetrik intrakanaliküler Vestibüler Schwannomları dahi saptayan altın standart yöntemdir.'
      }
    ],
    finalSummary: 'Klinik Tanı: Sağ Vestibüler Schwannom (Akustik Nörinom). Kontrastlı MRG ile tümör boyutu belirlenerek mikrocerrahi, stereotaktik radyocerrahi veya yakın MR izlemi planlanır.'
  },
  {
    id: 'case-ansd',
    code: 'VAKA 03 · PEDİATRİK ODYOLOJİ',
    title: 'Yenidoğan Yoğun Bakım Öykülü Bebekte OAE Geçti / ABR Kaldı Uyumsuzluğu',
    patient: '5 Aylık Erkek Bebek · 31 Haftalık Prematüre & Hiperbilirubinemi Öyküsü',
    tags: ['ANSD', 'Koklear Mikrofonik (+)', 'OAE Var / ABR Yok'],
    narrative: [
      { label: 'ANAMNEZ', text: 'Doğum sonrası 18 gün Yenidoğan Yoğun Bakım Ünitesinde (NICU) izlenen ve fototerapi/kan değişimi gerektiren hiperbilirubinemi geçiren bebek. Dış merkezde yalnızca TEOAE yapılıp "işitmesi normal" denmiş ancak aile yüksek seslere tepkilerinin tutarsız olduğunu fark etmiş.' },
      { label: 'OTOSKOPİ & İMMİTANSMETRİ', text: 'Bilateral dış kulak yolu açık, zarlar doğal. 1000 Hz prob ton timpanometride bilateral normal tek tepeli eğri; ancak ipsilateral akustik refleksler bilateral YOK.' }
    ],
    audiogram: {
      rightAC: { 250: 55, 500: 60, 1000: 65, 2000: 60, 4000: 65, 8000: 65 },
      leftAC: { 250: 60, 500: 60, 1000: 65, 2000: 65, 4000: 60, 8000: 65 }
    },
    testsSummary: [
      ['TEOAE & DPOAE', 'Bilateral tüm frekanslarda güçlü yanıt MEVCUT (SNR > 12 dB - GEÇTİ)'],
      ['Klik ABR (90 dB nHL)', 'Nöral I–III–V dalgaları YOK; Rarefaction ve Condensation kayıtlarında 0.5–2.5 ms’de faz değiştiren belirgin dalgalanma mevcut'],
      ['Clamp Tube (Hortum Kıskaçlama)', 'Insert kulaklık hortumu kıskaçlandığında erken faz değiştiren dalga tamamen KAYBOLUYOR']
    ],
    decisions: [
      {
        stepLabel: 'ADIM 1 · ABR POLARİTE VE TÜP KISKAÇLAMA BULGUSU',
        question: 'Rarefaction ve Condensation polaritelerinde 180° faz değiştiren ve tüp kıskaçlandığında kaybolan erken dalga nedir?',
        options: [
          'Elektromanyetik kulaklık artefaktı',
          'Postauriküler kas (PAM) artefaktı',
          'Sağlam Dış Tüy Hücrelerinden kaynaklanan fizyolojik Koklear Mikrofonik (CM)',
          'Normal gecikmiş V. dalga'
        ],
        correctIndex: 2,
        explanation: 'Tüp kıskaçlandığında devam etseydi elektromanyetik artefakt olurdu; akustik yol kapatılınca kaybolması ve polariteyle ters dönmesi bunun gerçek fizyolojik Koklear Mikrofonik (CM) olduğunu kanıtlar.'
      },
      {
        stepLabel: 'ADIM 2 · TANI VE REHABİLİTASYON İLKESİ',
        question: 'Bu bebeğin tanısı ve odyolojik takip yaklaşımı için hangisi doğrudur?',
        options: [
          'Bilateral İşitsel Nöropati Spektrum Bozukluğu (ANSD) — ABR eşikleri davranışsal işitme eşiğini doğrudan yansıtmadığı için VRA/davranışsal odyometri olgunlaşana dek hemen yüksek kazançlı cihaz takılmaz; davranışsal eşiklerle yakın izlem ve gerekirse Kİ değerlendirilir.',
          'Normal işitme — OAE geçtiği için takibe gerek yoktur.',
          'Bilateral Efüzyonlu Otitis Media — Acil ventilasyon tüpü takılmalıdır.',
          'Hemen 90 dB ABR sonucuna göre tam güç (UP) işitme cihazı uygulanmalıdır.'
        ],
        correctIndex: 0,
        explanation: 'ANSD’de ABR nöral desenkronizasyon nedeniyle 90 dB’de bile düz çıkarken davranışsal saf ses eşikleri hafiften çok ileriye kadar değişebilir! Bu nedenle ABR’ye bakılarak aşırı amplifikasyon yapılmaz; güvenilir davranışsal eşikler (VRA) elde edilerek rehabilitasyon ve ileride konuşma algısı gelişmezse Koklear İmplant planlanır.'
      }
    ],
    finalSummary: 'Klinik Tanı: Bilateral İşitsel Nöropati Spektrum Bozukluğu (ANSD). NICU bebeklerinde yalnızca OAE ile tarama yapmanın neden yetersiz olduğunu gösteren en kritik klinik tablodur.'
  },
  {
    id: 'case-meniere',
    code: 'VAKA 04 · VESTİBÜLER & KOKLEAR',
    title: 'Ataklar Halinde Rotatuar Vertigo, Kulakta Dolgunluk ve Alçak Frekans İK',
    patient: '41 Yaş Kadın · Grafik Tasarımcı',
    tags: ['Endolenfatik Hidrops', 'Düşük Frekans SNHL', 'EcochG SP/AP > 0.45'],
    narrative: [
      { label: 'ANAMNEZ', text: 'Son 8 ayda 4 kez tekrarlayan, öncesinde sol kulakta basınç/dolgunluk hissi ve deniz kabuğu uğultusu şeklinde tinnitus artışı ile başlayan, yaklaşık 3–4 saat süren şiddetli baş dönmesi, bulantı-kusma ve atak sırasında sol kulakta işitme düşüşü.' },
      { label: 'MUAYENE', text: 'Atak dışı dönemde otoskopi normal. Akut atak videosunda sağa vuran (irritatif faz sonrası paralitik faz) horizontal-torsiyonel spontan nistagmus izlenmiş.' }
    ],
    audiogram: {
      rightAC: { 250: 10, 500: 10, 1000: 10, 2000: 15, 4000: 15, 8000: 15 },
      leftAC: { 250: 50, 500: 45, 1000: 35, 2000: 20, 4000: 20, 8000: 25 },
      leftBCMasked: { 250: 50, 500: 45, 1000: 35, 2000: 20, 4000: 20 }
    },
    testsSummary: [
      ['Odyogram Konfigürasyonu', 'Sol kulakta yükselen (Rising) alçak-orta frekans Sensörinöral İşitme Kaybı'],
      ['Metz Akustik Refleks', 'Sol 500 Hz eşik 45 dB HL iken refleks 85 dB HL’de alındı (SL = 40 dB → Rekruitman +)'],
      ['Elektrokokleografi (EcochG)', 'Sol SP/AP amplitüd oranı = 0.54 (Normal < 0.40) · Sağ SP/AP = 0.24']
    ],
    decisions: [
      {
        stepLabel: 'ADIM 1 · PATOFİZYOLOJİ VE ECOCHG ANALİZİ',
        question: 'Sol kulakta 250–1000 Hz alçak frekansların seçici olarak etkilenmesi ve EcochG’de SP/AP oranının 0.54 çıkmasının temel mekanizması nedir?',
        options: [
          'Stapes tabanının oval pencereye kireçlenmesi',
          'Skala mediadaki Endolenfatik Hidrops basıncının kokleanın daha geniş ve esnek olan apikal (alçak frekans) baziler membranını erken dönemde germesi',
          'Sakkül otokonilerinin posterior kanala kaçması',
          'Östaki tüpü tıkanıklığı'
        ],
        correctIndex: 1,
        explanation: 'Kokleanın apikal ucu (alçak frekanslar) daha geniş ve kompliyan olduğu için endolenfatik sıvı basıncı artışından ilk etkilenir; baziler membranın asimetrik statik kayması da EcochG’de Sumasyon Potansiyelini (SP) büyütür.'
      },
      {
        stepLabel: 'ADIM 2 · KESİN KLİNİK TANI VE TEDAVİ BASAMAKLARI',
        question: 'Bárány Cemiyeti kriterlerine göre kesin tanı ve ilk basamak profilaktik yaklaşım hangisidir?',
        options: [
          'Kesin Sol Meniere Hastalığı — Tuz/kafein kısıtlaması, yaşam tarzı düzenlemesi, Betahistin/diüretik medikal tedavi; dirençli olgularda intratimpanik kortikosteroid',
          'Sol BPPV — Epley repozisyon manevrası',
          'Vestibüler Nörinit — Tek doz antibiyotik',
          'Akustik Travma — Yalnızca kulak tıkacı'
        ],
        correctIndex: 0,
        explanation: '20 dk–12 saat süren ≥2 spontan vertigo atağı + atakla ilişkili dokümante edilmiş alçak-orta frekans SNHL + fluktuan işitsel semptomlar (tinnitus/dolgunluk) Kesin Meniere Hastalığı tanı kriterlerini karşılar.'
      }
    ],
    finalSummary: 'Klinik Tanı: Sol Meniere Hastalığı (Endolenfatik Hidrops). Fluktuan seyir nedeniyle seri odyogramlarla işitme takibi yapılır ve ablatif olmayan basamaklı tedaviler öncelenir.'
  },
  {
    id: 'case-pediatrik-eom',
    code: 'VAKA 05 · PEDİATRİK KBB',
    title: 'Okul Öncesi Çocukta Ağrısız İşitme Azlığı, Horlama ve Konuşma Gecikmesi',
    patient: '4.5 Yaş Kız Çocuk · Anaokulu Öğrencisi',
    tags: ['Tip B (Normal ECV)', 'Bilateral İletim İK', 'Ventilasyon Tüpü & Adenoid'],
    narrative: [
      { label: 'ANAMNEZ', text: 'Son 4 aydır televizyonu yakından izleme, seslenildiğinde "efendim?" diye tekrarlatma ve geceleri ağzı açık uyuma/horlama şikayetiyle getirildi. Son dönemde ateşli akut kulak ağrısı olmamış.' },
      { label: 'KBB MUAYENESİ', text: 'Bilateral timpanik membranlar mat, kehribar renginde, ışık üçgeni kaybolmuş ve hafif retrakte; sağ zar arkasında hava kabarcıkları izleniyor. Nazofarenks endoskopisinde koanayı %80 kapatan adenoid vejetasyon mevcut.' }
    ],
    audiogram: {
      rightAC: { 250: 35, 500: 40, 1000: 35, 2000: 30, 4000: 35, 8000: 30 },
      rightBCMasked: { 250: 5, 500: 10, 1000: 5, 2000: 10, 4000: 5 },
      leftAC: { 250: 30, 500: 35, 1000: 35, 2000: 25, 4000: 30, 8000: 30 },
      leftBCMasked: { 250: 5, 500: 5, 1000: 10, 2000: 5, 4000: 5 }
    },
    testsSummary: [
      ['Oyun Odyometrisi (CPA)', 'Bilateral ~33–35 dB HL hafif derece İletim Tipi İşitme Kaybı'],
      ['Timpanometri (226 Hz)', 'Sağ: Tip B (ECV: 0.72 ml) · Sol: Tip B (ECV: 0.68 ml)'],
      ['Akustik Refleks & TEOAE', 'Bilateral İpsi/Kontra Refleks YOK · TEOAE orta kulak efüzyonu nedeniyle YOK']
    ],
    decisions: [
      {
        stepLabel: 'ADIM 1 · TİMPANOMETRİ VE ECV YORUMU',
        question: 'Her iki kulakta düz (Tip B) timpanogramla birlikte ECV değerlerinin 0.68–0.72 ml (normal çocuk aralığı) ölçülmesi neyi doğrular?',
        options: [
          'Bilateral geniş zar perforasyonunu',
          'Sağlam timpanik membran arkasında orta kulak sıvı birikimini (Efüzyonlu Otitis Media)',
          'Prob ucunun serümenle tıkandığını',
          'Kemikçik zincir kopukluğunu'
        ],
        correctIndex: 1,
        explanation: 'Tip B eğride ECV normalse zar sağlamdır ve orta kulak boşluğu sıvı ile dolu olduğu için zar hareket edemiyordur.'
      },
      {
        stepLabel: 'ADIM 2 · KBB TEDAVİ KARARI',
        question: '4 aydır düzelmeyen, bilateral >30 dB işitme kaybı ve obstrüktif adenoid hipertrofisi yapan bu tabloda standart KBB yaklaşımı nedir?',
        options: [
          'Bilateral Miringotomi + Ventilasyon (Grommet) Tüpü Tatbiki ve Adenoidektomi',
          'Kalıcı koklear implantasyon',
          'Tedavisiz 2 yıl daha beklemek',
          'Yüksek doz ototoksik aminoglikozid damla'
        ],
        correctIndex: 0,
        explanation: '3 aydan uzun süren, dil gelişimini etkileyen bilateral kronik EOM ve eşlik eden obstrüktif adenoid varlığında ventilasyon tüpü + adenoidektomi orta kulak havalanmasını ve işitmeyi hızla normale döndürür.'
      }
    ],
    finalSummary: 'Klinik Tanı: Kronik Bilateral Efüzyonlu Otitis Media (Seröz Otitis Media) + Adenoid Hipertrofisi. Tüp tatbiki sonrası ABG kapanır ve konuşma/akademik gelişim korunur.'
  },
  {
    id: 'case-ani-ik',
    code: 'VAKA 06 · OTOLOJİK ACİL',
    title: 'Sabah Uyanınca Fark Edilen Tek Taraflı Ani İşitme Kaybı ve Çınlama',
    patient: '52 Yaş Erkek · Banka Yöneticisi',
    tags: ['30-3-3 Kuralı', 'Acil Kortikosteroid', 'Gölge Eğrisi Maskelemesi'],
    narrative: [
      { label: 'ANAMNEZ', text: '36 saat önce sabah uyandığında sol kulağında yüksek perdeli çınlama, tıkanıklık hissi ve telefon sesini hiç duyamama şikayeti başlamış. Travma, barotravma veya otore öyküsü yok.' },
      { label: 'KBB MUAYENESİ', text: 'Sol dış kulak yolu açık, timpanik membran tamamen normal ve sedefi parlak! 512 Hz Weber kesin olarak SAĞ (sağlam) kulağa lateralize.' }
    ],
    audiogram: {
      rightAC: { 250: 10, 500: 10, 1000: 15, 2000: 15, 4000: 20, 8000: 25 },
      rightBC: { 250: 10, 500: 10, 1000: 15, 2000: 15, 4000: 20 },
      leftAC: { 250: 70, 500: 75, 1000: 80, 2000: 80, 4000: 85, 8000: 90 },
      leftBCMasked: { 250: 65, 500: 70, 1000: 75, 2000: 75, 4000: 75 }
    },
    testsSummary: [
      ['Maskesiz Ön Gözlem', 'TDH-39 ile maskesiz bakıldığında sol HY 50–55 dB’de yanıt vermişti (Gölge Eğrisi!); sağa NBN maske verilince gerçek eşikler 75–85 dB HL’ye çıktı'],
      ['Konuşma Odyometrisi', 'Sağ WRS: %96 · Sol (sağ maskeli) SRT: 80 dB, WRS: %24'],
      ['Timpanometri (226 Hz)', 'Bilateral Tip A (Normal orta kulak kompliyansı)']
    ],
    decisions: [
      {
        stepLabel: 'ADIM 1 · GÖLGE EĞRİSİ (SHADOW CURVE) VE MASKELEME',
        question: 'Sol kulak TDH-39 (IA ≈ 40–45 dB) ile maskesiz test edildiğinde neden 55 dB HL’de yanıltıcı yanıt alınmıştır?',
        options: [
          'Cihaz arızalı olduğu için',
          '55 dB uyaran kafatası üzerinden ~45 dB kaybederek 10 dB düzeyindeki sağlam SAĞ kokleayı çapraz uyardığı için',
          'Sol orta kulakta sıvı olduğu için',
          'Oklüzyon etkisi nedeniyle'
        ],
        correctIndex: 1,
        explanation: 'Sol HY (55 dB) - Sağ KY (10 dB) = 45 dB ≥ IA (40 dB). Sağ kulak maskelenmezse hasta sesi sağlam sağ kokleasıyla duyar ve ileri derece SNHL yanlışlıkla orta derece iletim/mikst kayıp sanılabilir!'
      },
      {
        stepLabel: 'ADIM 2 · ACİL KBB YÖNETİMİ',
        question: 'Otoskopisi ve timpanogramı normal olan hastada 36 saatte gelişen bu tablonun tanısı ve acil tedavisi nedir?',
        options: [
          'Sol Buşon — Gliserin damla verip 2 hafta sonra çağırmak',
          'Sol Östaki Disfonksiyonu — Dekonjestan burun spreyi başlamak',
          'Sol İdiyopatik Ani Sensörinöral İşitme Kaybı — Acil sistemik ve/veya intratimpanik kortikosteroid protokolü (± HBOT) ve İAK MRG planlamak',
          'Presbiakuzi — Hemen çift taraflı işitme cihazı vermek'
        ],
        correctIndex: 2,
        explanation: 'Ani işitme kaybında kulakta "tıkanıklık/dolgunluk" hissi çok sık olduğundan otoskopi/odyometri yapılmadan östaki tıkanıklığı sanılması en tehlikeli gecikme nedenidir; ilk günlerde başlanan steroid tedavisi iyileşme şansını belirgin artırır.'
      }
    ],
    finalSummary: 'Klinik Tanı: Sol İdiyopatik Ani Sensörinöral İşitme Kaybı. Erken steroid + kurtarma intratimpanik enjeksiyon / hiperbarik oksijen tedavisi ve seri odyometri ile takip edilir.'
  },
  {
    id: 'case-bppv',
    code: 'VAKA 07 · VESTİBÜLER KLİNİK',
    title: 'Yatakta Sağa Dönünce 30 Saniye Süren Şiddetli Baş Dönmesi',
    patient: '58 Yaş Kadın · Ev Hanımı',
    tags: ['Posterior SSK BPPV', 'Dix-Hallpike (+)', 'Epley Manevrası'],
    narrative: [
      { label: 'ANAMNEZ', text: '5 gündür sabah yataktan kalkarken, başını yukarı kaldırıp rafa uzanırken ve yatakta sağa dönerken başlayan, yaklaşık 20–30 saniye süren etrafın fırıldak gibi dönmesi şikayeti var. İşitme kaybı, tinnitus veya kulakta dolgunluk yok.' },
      { label: 'NÖROLOJİK & VNG BULGULARI', text: 'Spontan ve gaze nistagmus YOK, sakkad/pursuit okülomotor testler normal. Sağ Dix-Hallpike pozisyonunda 3 saniye latansla başlayan, yukarı ve sağa torsiyonel vuran, 25 saniyede kreşendo-dekreşendo yapıp sönen ve oturunca yön değiştiren nistagmus saptandı.' }
    ],
    audiogram: {
      rightAC: { 250: 10, 500: 15, 1000: 15, 2000: 15, 4000: 25, 8000: 30 },
      leftAC: { 250: 10, 500: 10, 1000: 15, 2000: 20, 4000: 25, 8000: 30 }
    },
    testsSummary: [
      ['Saf Ses & İmmitansmetri', 'Yaşa uyumlu bilateral normal işitme eşikleri, Bilateral Tip A timpanogram'],
      ['Sağ Dix-Hallpike', 'POZİTİF (+): 3 sn latans, Upbeat + Sağa Torsiyonel, 25 sn süre, tekrarlayınca yorulma (+)'],
      ['Sol Dix-Hallpike & Supine Roll', 'NEGATİF (-), Nistagmus veya vertigo gözlenmedi']
    ],
    decisions: [
      {
        stepLabel: 'ADIM 1 · KANAL VE MEKANİZMA LOKALİZASYONU',
        question: 'Sağ Dix-Hallpike testinde kısa latansla başlayıp <60 saniyede sönen yukarı-sağa torsiyonel nistagmus hangi patolojiyi tanımlar?',
        options: [
          'Sağ Posterior Semisirküler Kanal Kanalolitiazisi',
          'Sol Lateral Kanal Kupulolitiazisi',
          'Vestibüler Migren',
          'Serebellar Vermis Lezyonu'
        ],
        correctIndex: 0,
        explanation: 'Sağ Dix-Hallpike düzlemi sağ posterior kanalı uyarır; serbest otokonilerin ampullofugal hareketi birkaç saniye latansla eksitatör yukarı + sağa (alt kulağa) torsiyonel nistagmus doğurur ve <60 sn içinde söner.'
      },
      {
        stepLabel: 'ADIM 2 · ETKİN TEDAVİ YÖNTEMİ',
        question: 'Bu hastada ilk ve en etkili kanıta dayalı tedavi yaklaşımı hangisidir?',
        options: [
          '3 hafta boyunca yüksek doz vestibüler süpresan (dimenhidrinat) kullanmak',
          'Sağ Epley (Kanalit Repozisyon) Manevrası uygulamak',
          'Barbecue 360° yatay yuvarlanma manevrası yapmak',
          'İntratimpanik gentamisin enjeksiyonu'
        ],
        correctIndex: 1,
        explanation: 'Sağ Posterior Kanal BPPV’de Epley repozisyon manevrası tek seansta %80–90 üzerinde başarı sağlar; uzun süreli vestibüler süpresan ilaçlar santral kompanzasyonu geciktirdiği için rutin önerilmez.'
      }
    ],
    finalSummary: 'Klinik Tanı: Sağ Posterior Semisirküler Kanal BPPV (Kanalolitiazis). Sağ Epley manevrası ile otokoniler komün krus üzerinden utriküle geri yönlendirildi.'
  },
  {
    id: 'case-akustik-travma',
    code: 'VAKA 08 · ENDÜSTRİYEL ODYOLOJİ',
    title: 'Bilateral 4000 Hz Çentiği ve Sürekli Tiz Çınlama',
    patient: '44 Yaş Erkek · Metal Pres Atölyesi Ustası (16 Yıl Maruziyet)',
    tags: ['4000 Hz Çentiği', 'DTH Hasarı', 'DPOAE Çöküşü'],
    narrative: [
      { label: 'ANAMNEZ', text: '16 yıldır günde 8 saat >92 dBA endüstriyel gürültülü atölyede düzensiz kulak koruyucu kullanımıyla çalışıyor. Her iki kulakta sürekli tiz "ıslık" şeklinde çınlama ve kalabalık aile yemeklerinde konuşulanları karıştırma şikayeti mevcut.' },
      { label: 'MUAYENE', text: 'Bilateral otoskopi normal. Weber orta hatta, Rinne bilateral pozitif (+).' }
    ],
    audiogram: {
      rightAC: { 250: 10, 500: 15, 1000: 15, 2000: 25, 4000: 60, 8000: 30 },
      rightBC: { 250: 10, 500: 15, 1000: 15, 2000: 25, 4000: 60 },
      leftAC: { 250: 15, 500: 15, 1000: 20, 2000: 30, 4000: 65, 8000: 35 },
      leftBC: { 250: 15, 500: 15, 1000: 20, 2000: 30, 4000: 65 }
    },
    testsSummary: [
      ['Odyogram Özelliği', 'Bilateral simetrik 4000 Hz derin SNHL çentiği (60–65 dB HL) ve 8000 Hz’de 30–35 dB HL’ye belirgin toparlanma'],
      ['DPOAE (1–8 kHz)', '1000–2000 Hz’de mevcut, 3000–6000 Hz bandında bilateral KAYIP (SNR < 0 dB)'],
      ['Gürültüde Konuşma (SIN)', 'Sessizde WRS %92 iken gürültüde ayırt etme skorunda belirgin düşüş']
    ],
    decisions: [
      {
        stepLabel: 'ADIM 1 · 4000 HZ ÇENTİĞİNİN AKUSTİK NEDENİ',
        question: 'Gürültüye bağlı işitme kaybının (GBİK) presbiakuziden farklı olarak 8000 Hz yerine öncelikle 4000 Hz bölgesinde V-şekilli çentik oluşturmasının temel nedeni nedir?',
        options: [
          'Dış kulak yolunun ~2700–3000 Hz doğal rezonans kazancının kokleada yarım-bir oktav bazalinde (4000 Hz bölgesinde) maksimum mekanik ve metabolik DTH stresi yaratması',
          '4000 Hz tüy hücrelerinin apikal helikotremada yer alması',
          'Stapes tabanının yalnızca 4000 Hz’i geçirmesi',
          'Orta kulak efüzyonunun 4000 Hz’i tutması'
        ],
        correctIndex: 0,
        explanation: 'DKY ~2.7–3 kHz bandını 15–20 dB güçlendirir; Békésy gezici dalga zarfı mekaniği nedeniyle maksimum baziler membran makaslama kuvveti uyaran frekansının yaklaşık yarım oktav bazalinde (4000 Hz) oluşur.'
      },
      {
        stepLabel: 'ADIM 2 · KORUNMA VE AMPLİFİKASYON YAKLAŞIMI',
        question: 'Bu hastada iş sağlığı önlemi ve sosyal ortamlar için amplifikasyon planlanırsa hangi akustik kuplaj seçilmelidir?',
        options: [
          'İş yerinde NRR sertifikalı kişisel kulak koruyucu + sosyal yaşam için alçak frekansları kapatmayan Açık Kubbe (Open-Fit) RIC yüksek frekans amplifikasyonu ve tinnitus danışmanlığı',
          'Tam kapalı ventsiz kulak kalıbı ile 250–500 Hz’e 40 dB kazanç vermek',
          'Koklear implant ameliyatı',
          'Gürültüye alışması için kulak koruyucuyu bırakmasını önermek'
        ],
        correctIndex: 0,
        explanation: '250–1000 Hz eşikleri tamamen normal (10–20 dB HL) olduğu için kapalı kalıp şiddetli oklüzyon yapar; açık kubbe (open dome) RIC cihaz doğal alçak frekansları korurken 3–6 kHz konuşma ünsüzlerini ve tinnitus maskelemesini destekler.'
      }
    ],
    finalSummary: 'Klinik Tanı: Kronik Gürültüye Bağlı Sensörinöral İşitme Kaybı (4000 Hz Akustik Çentik). Yıllık işitme koruma programı takibi, sertifikalı işitme koruyucu ve açık-fit RIC rehabilitasyonu önerilir.'
  }
];

export default CLINICAL_CASES;
