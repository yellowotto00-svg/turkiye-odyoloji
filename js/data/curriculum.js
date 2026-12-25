/**
 * Türkiye Odyoloji — Kapsamlı Odyoloji ve KBB (ENT) Akademik Ders Müfredatı
 * 8 Ana Bölüm: Anatomi & Fizyoloji, Saf Ses & Konuşma Odyometrisi, Klinik Maskeleme,
 * Akustik İmmitansmetri, OAE, İşitsel Uyarılmış Potansiyeller (ABR/ASSR/EcochG),
 * Vestibüler Sistem (VNG/vHIT/VEMP/BPPV) ve KBB Patolojileri & Amplifikasyon.
 */

export const CURRICULUM_MODULES = [
  {
    id: 'anatomi-fizyoloji',
    num: '01',
    code: 'BÖLÜM 01 · TEMEL BİLİMLER',
    title: 'Kulak Anatomisi, İşitme Fizyolojisi ve Santral İşitme Yolları',
    tags: ['Dış/Orta/İç Kulak', 'Koklear Amplifikatör', 'E-COLI-MA'],
    lead: 'Akustik dalganın aurikuladan başlayarak orta kulak empedans eşleştirmesi, koklear hidromekanik/elektromotil dönüşüm ve beyin sapı çekirdekleri üzerinden Heschl girusuna ulaşan nörofizyolojik yolculuğu.',
    diagramType: 'pathway',
    sections: [
      {
        heading: 'Dış Kulak ve Orta Kulak Empedans Eşleştirme Mekanizması',
        paragraphs: [
          'Dış kulak; aurikula (kulak kepçesi) ve yaklaşık 2.5–3 cm uzunluğundaki S-şekilli dış kulak yolundan (DKY) oluşur. Bir ucu kapalı tüp akustiği gösteren DKY, ortalama 2700–3000 Hz civarında doğal rezonans oluşturarak bu frekans bandında timpanik membran önünde 15–20 dB SPL akustik kazanç sağlar. Konka rezonansı ise 4500–5000 Hz bandına katkıda bulunur.',
          'Hava ortamındaki düşük akustik empedanslı ses enerjisinin, iç kulaktaki yüksek empedanslı koklear sıvılara (perilenf) doğrudan çarpması durumunda enerjinin %99.9’u geri yansır (~30 dB kayıp). Orta kulak kemikçik zinciri (Malleus, İnkus, Stapes) bu kaybı üç mekanizmayla telafi eder:'
        ],
        bullets: [
          '<strong>Alan Oranı (En Büyük Katkı):</strong> Timpanik membranın efektif titreşim alanının (~55 mm²) stapes tabanı alanına (~3.2 mm²) oranı yaklaşık <strong>17:1</strong> olup ~24.6 dB kazanç üretir.',
          '<strong>Kemikçik Kaldıraç Etkisi:</strong> Malleus kolunun inkus uzun koluna oranı (<strong>1.3:1</strong>) yaklaşık 2.3 dB ek kuvvet kazancı sağlar.',
          '<strong>Timpanik Membran Kavis (Buckling) Etkisi:</strong> Konik zar yapısı ek ~2 dB katkı sunarak toplamda <strong>27–30 dB</strong> orta kulak transformatör kazancına ulaşılır.'
        ],
        formula: {
          label: 'ORTA KULAK TRANSFORMATÖR KAZANCI',
          eq: 'Kazanç (dB) = 20 × log10(17 × 1.3) ≈ 26.9 dB  (Kavis etkisiyle ~28–30 dB)',
          note: 'Kemikçik zincir kopukluğunda (özellikle tam zar arkasında inkudostapedial eklem ayrılmasında) maksimum ~60 dB hava-kemik aralığı (ABG) görülmesinin temel biyofiziksel nedeni faz farkı ve empedans kaybıdır.'
        }
      },
      {
        heading: 'Koklear Fizyoloji, İyon Dengesi ve Prestin Elektromotilitesi',
        paragraphs: [
          'Koklea 2.5–2.75 tur dönen kemik labirent içinde üç sıvı kompartımanına ayrılır: Reissner membranı üzerindeki Skala Vestibuli ve baziler membran altındaki Skala Timpani yüksek Sodyum (Na⁺ ~140 mM), düşük Potasyum (K⁺ ~5 mM) içeren Perilenf ile doludur. Ortadaki Skala Media (Koklear Duktus) ise Stria Vaskülaris tarafından salgılanan yüksek Potasyum (K⁺ ~150 mM) içeren Endolenf barındırır ve +80 mV Endokoklear Potansiyel üretir.',
          'Baziler membran bazalde (oval pencere komşuluğu) dar ve sert olduğu için yüksek frekanslara (20 kHz), apikalde (helikotrema) geniş ve esnek olduğu için düşük frekanslara (20 Hz) maksimum yanıt verir (Békésy gezici dalga ve tonotopik organizasyon).'
        ],
        table: {
          headers: ['Özellik', 'İç Tüy Hücreleri (İTH)', 'Dış Tüy Hücreleri (DTH)'],
          rows: [
            ['Sayı ve Dizilim', '~3.500 hücre, tek sıra', '~12.000 hücre, 3–4 sıra (W/V stereosilya)'],
            ['Temel Görev', 'Gerçek duyusal transdüksiyon (beyne bilgi iletimi)', 'Koklear Amplifikatör (50 dB kazanç & keskin frekans seçiciliği)'],
            ['Aferent İnnervasyon', 'Tip I spiral ganglion liflerinin %90–95’i (miyelinizeli)', 'Tip II liflerin %5–10’u (miyelinsiz)'],
            ['Eferent İnnervasyon', 'Lateral Olivokoklear (LOC) demet (akson üzerinde)', 'Medial Olivokoklear (MOC) demet (doğrudan hücre gövdesinde)'],
            ['Özgün Molekül / Test', 'Glutamat salınımı; kaybında ağır eşik yükselmesi + ANSD', 'Prestin motor proteini; OAE (Otoakustik Emisyon) kaynağı']
          ]
        },
        pearl: {
          warn: false,
          title: 'KLİNİK İPUCU · DTH KAYBI VE REKRUİTMAN',
          body: 'Saf dış tüy hücresi hasarında (ör. erken ototoksisite veya gürültü hasarı) işitme eşikleri en fazla 50–55 dB HL’ye kadar yükselir, otoakustik emisyonlar kaybolur ve yüksek seslerde anormal gürlük artışı (rekruitman) ortaya çıkar. 60 dB HL üzerindeki sensörinöral kayıplarda mutlaka İç Tüy Hücresi (İTH) veya nöral kayıp da tabloya eklenmiştir.'
        }
      },
      {
        heading: 'Santral İşitme Yolları (E-COLI-MA Nöroanatomik Sıralaması)',
        paragraphs: [
          'Kokleadan çıkan işitsel uyaran, işitsel kortekse ulaşana kadar beyin sapı ve talamusta zengin çaprazlaşmalar (deküzasyon) yapar. Koklear Nukleus üzerindeki tüm lezyonlarda hem ipsilateral hem kontralateral lifler taşındığı için tek taraflı santral lezyonlar saf ses odyogramında sağırlık yapmaz; bunun yerine gürültüde konuşmayı anlama ve dikotik dinleme bozulur.'
        ],
        bullets: [
          '<strong>E — Sekizinci Kranial Sinir (N. Vestibulocochlearis):</strong> ABR I. dalga (distal/koklear uç) ve II. dalga (proksimal/beyin sapı girişi) jeneratörüdür.',
          '<strong>C — Koklear Nukleus (CN - Pons-Medulla sınırı):</strong> Tüm aferent liflerin zorunlu sinaps yaptığı ilk duraktır (ABR III. dalga).',
          '<strong>O — Süperior Olivar Kompleks (SOC - Pons):</strong> Her iki kulaktan eşzamanlı girdi alan <strong>ilk binaural duraktır</strong>; İnteraural Zaman (ITD - MSO) ve Şiddet (ILD - LSO) farklarıyla ses yönü tayinini ve akustik refleks arkını yönetir (ABR IV. dalga).',
          '<strong>L — Lateral Lemniskus (LL):</strong> Beyin sapı yükselen traktusu (ABR V. dalga sonlanması).',
          '<strong>I — İnferior Kollikulus (IC - Mezensefalon):</strong> Tüm yükselen işitsel yolların birleştiği orta beyin merkezi (ABR V. dalga yavaş negatif komponenti).',
          '<strong>M — Medial Genikulat Cisim (MGB - Talamus) &amp; A — İşitsel Korteks (Brodmann 41–42 / Heschl Girusu):</strong> Orta (AMLR) ve Geç (ALR: P1-N1-P2, P300) latanslı potansiyellerin kaynağıdır.'
        ]
      }
    ],
    quiz: [
      {
        stem: 'Her iki kulaktan gelen akustik bilgiyi ilk kez birleştirerek sesin yatay düzlemde lokalizasyonunu (ITD ve ILD analizi) sağlayan beyin sapı durağı hangisidir?',
        options: [
          'Ventral Koklear Nukleus',
          'Süperior Olivar Kompleks (SOC)',
          'Medial Genikulat Cisim (MGB)',
          'Spiral Ganglion'
        ],
        correctIndex: 1,
        rationale: 'Süperior Olivar Kompleks (SOC), sağ ve sol koklear çekirdeklerden bilateral girdi alan ilk merkezdir; Medial SOC düşük frekans zaman farkını (ITD), Lateral SOC yüksek frekans şiddet farkını (ILD) çözümler.'
      },
      {
        stem: 'Orta kulak empedans eşleştirme mekanizmasında (~28–30 dB kazanç) en büyük akustik katkıyı sağlayan faktör hangisidir?',
        options: [
          'Dış kulak yolu S-şekilli eğriliği',
          'Malleus ve inkus arasındaki 1.3:1 kaldıraç oranı',
          'Timpanik membran efektif alanı ile stapes tabanı arasındaki 17:1 alan oranı',
          'Stapes kası kontraksiyonu'
        ],
        correctIndex: 2,
        rationale: 'Timpanik membran efektif alanı (~55 mm²) ile oval pencere/stapes tabanı (~3.2 mm²) arasındaki 17:1 hidrolik alan oranı tek başına ~24.6 dB kazanç sağlayarak en büyük katkıyı üretir.'
      }
    ]
  },
  {
    id: 'saf-ses-konusma-odyometrisi',
    num: '02',
    code: 'BÖLÜM 02 · PSİKOAKUSTİK TANI',
    title: 'Saf Ses Odyometrisi, Konuşma Odyometrisi ve Odyogram Yorumlama',
    tags: ['HY & KY Eşikleri', 'Carhart & 4kHz Çentiği', 'SRT / WRS / Roll-Over'],
    lead: 'İşitme kaybının derecesi, tipi ve konfigürasyonunun belirlenmesi; konuşmayı alma eşiği (KAE/SRT), konuşmayı ayırt etme oranı (KAyO/WRS) ve retrokoklear patolojilerde Roll-Over analizi.',
    sections: [
      {
        heading: 'İşitme Kaybı Tipleri ve Goodman/Clark Derecelendirmesi',
        paragraphs: [
          'Saf ses odyometrisinde Hava Yolu (HY / Air Conduction: 125–8000 Hz) tüm işitme sistemini, Kemik Yolu (KY / Bone Conduction: 250–4000 Hz) ise dış ve orta kulağı baypas ederek doğrudan koklea ve nöral yolları değerlendirir. Hava yolu ile kemik yolu eşikleri arasındaki fark Hava-Kemik Aralığı (ABG / Air-Bone Gap) olarak adlandırılır.',
          'Saf Ses Ortalaması (SSO / PTA) standart olarak 500, 1000, 2000 ve 4000 Hz eşiklerinin aritmetik ortalamasıyla hesaplanır:'
        ],
        table: {
          headers: ['SSO Aralığı (dB HL)', 'İşitme Kaybı Derecesi (Clark / ASHA)', 'Klinik İletişim Etkisi'],
          rows: [
            ['-10 ile 15 dB HL', 'Normal İşitme', 'Tüm konuşma sesleri zahmetsiz duyulur (pediatrik üst sınır 15 dB).'],
            ['16 ile 25 dB HL', 'Çok Hafif (Slight) İK', 'Uzak mesafe, fısıltı ve sınıf içi gürültüde hafif zorlanma.'],
            ['26 ile 40 dB HL', 'Hafif (Mild) İK', 'Sessiz ünsüzler (/f/, /s/, /t/, /ş/) gürültüde kaçırılır.'],
            ['41 ile 55 dB HL', 'Orta (Moderate) İK', 'Normal konuşma şiddetinin (%50–70) anlaşılması cihazsız güçtür.'],
            ['56 ile 70 dB HL', 'Orta-İleri (Moderately Severe) İK', 'Yüksek sesle konuşulmadıkça grup iletişimi kopar; amplifikasyon şarttır.'],
            ['71 ile 90 dB HL', 'İleri (Severe) İK', 'Yalnızca kulağa yakın yüksek sesler algılanır; güçlü cihaz / Kİ adayı.'],
            ['91+ dB HL', 'Çok İleri (Profound) İK', 'İşitsel algıdan çok vibrotaktil algı baskındır; Koklear İmplant değerlendirmesi.']
          ]
        },
        bullets: [
          '<strong>İletim Tipi İK:</strong> KY eşikleri normal (≤15–20 dB HL), HY eşikleri patolojik (>20 dB HL) ve <strong>ABG ≥ 15 dB</strong> (Ör. Buşon, EOM, Otoskleroz, Timpanik perforasyon, Kemikçik kopukluğu).',
          '<strong>Sensörinöral İK (SNHL):</strong> Hem HY hem KY eşikleri patolojik (>20 dB HL) ve <strong>ABG ≤ 10 dB</strong> (Ör. Presbiakuzi, Ototoksisite, Meniere, Akustik Travma, Vestibüler Schwannom).',
          '<strong>Mikst Tip İK:</strong> Hem HY hem KY eşikleri >20 dB HL olup aralarında <strong>≥ 15 dB ABG</strong> bulunmasıdır (Ör. İlerlemiş koklear otoskleroz veya kronik otitis media + koklear hasar).'
        ]
      },
      {
        heading: 'Özgün Odyogram Konfigürasyonları ve Klinik İmzalar',
        bullets: [
          '<strong>Carhart Çentiği (2000 Hz Kemik Yolu Çentiği):</strong> Stapes fiksasyonunda (Otoskleroz) orta kulak kemikçik atalet rezonansının kaybolmasına bağlı olarak 2000 Hz kemik yolu eşiğinde görülen ~15–25 dB’lik mekanik (psödo-sensörinöral) düşüştür; başarılı stapedotomi sonrası düzelir.',
          '<strong>4000 Hz Akustik Çentik (Boiler’s Notch):</strong> Gürültüye bağlı işitme kaybı ve akut akustik travmada DKY rezonansının bir üst oktavı olan 4000 Hz’de derinleşip 8000 Hz’de toparlanan karakteristik V-şekilli sensörinöral çentiktir.',
          '<strong>Yükselen (Rising / Düşük Frekans) SNHL:</strong> Erken evre <strong>Meniere hastalığında (Endolenfatik hidrops)</strong> kokleanın apikal ucundaki geniş baziler membranın hidrops basıncından ilk etkilenmesiyle 250–500 Hz’de belirginleşir.'
        ]
      },
      {
        heading: 'Konuşma Odyometrisi ve Roll-Over Fenomeni',
        paragraphs: [
          'Konuşma odyometrisi hem saf ses eşiklerinin güvenilirliğini (fonksiyonel/psikojenik kayıp kontrolü) doğrular hem de santral/retrokoklear nöral senkronizasyonu ölçer.'
        ],
        formula: {
          label: 'ROLL-OVER İNDEKSİ (JERGER & JERGER — RETROKOKLEAR TARAMA)',
          eq: 'Roll-Over İndeksi (RI) = (PBmax − PBmin) / PBmax',
          note: 'Sunum şiddeti PBmax düzeyinin üzerine çıkarıldığında konuşmayı ayırt etme skoru belirgin düşüyorsa (RI > 0.40–0.45), 8. kranial sinir patolojisi (Vestibüler Schwannom) lehine güçlü bulgudur.'
        },
        pearl: {
          warn: true,
          title: 'KLİNİK TUZAK · SSO – SRT UYUMSUZLUĞU',
          body: 'Konuşmayı Alma Eşiği (SRT / KAE; 3 heceli spondee kelimelerin %50 tekrarlandığı düzey), 500–1000–2000 Hz saf ses ortalaması ile ±10 dB uyum içinde olmalıdır. SRT değerinin SSO’dan ≥15 dB daha iyi çıkması fonksiyonel (organik olmayan / temaruz) işitme kaybının en klasik işaretidir.'
        }
      }
    ],
    quiz: [
      {
        stem: 'Sağ kulakta iletim tipi işitme kaybı olan 34 yaşındaki kadın hastada 2000 Hz kemik yolu eşiğinde 25 dB HL mekanik çentik saptanması ve stapes reflekslerinin alınamaması en güçlü olarak hangi patolojiyi düşündürür?',
        options: [
          'Gürültüye bağlı işitme kaybı',
          'Otoskleroz (Stapes tabanı fiksasyonu - Carhart çentiği)',
          'Erken evre Meniere hastalığı',
          'Kemikçik zincir kopukluğu (Tip Ad)'
        ],
        correctIndex: 1,
        rationale: 'Otosklerozda stapes tabanı oval pencereye fikse olduğu için kemik iletiminin orta kulak kemikçik atalet bileşeni (2000 Hz rezonansı) kaybolur ve Carhart çentiği oluşur.'
      },
      {
        stem: 'Konuşma odyometrisinde 70 dB HL’de %84 olan Konuşmayı Ayırt Etme Oranının (PBmax), uyaran şiddeti 90 dB HL’ye çıkarıldığında %36’ya (PBmin) düşmesi hangi fenomeni tanımlar?',
        options: [
          'Carhart fenomeni',
          'Tulio fenomeni',
          'Roll-Over fenomeni (Retrokoklear / 8. sinir patolojisi şüphesi)',
          'Stenger pozitifliği'
        ],
        correctIndex: 2,
        rationale: 'RI = (84 - 36) / 84 = 0.57 (>0.45). Yüksek şiddette nöral liflerin senkronizasyon kaybına bağlı ayırt etme düşüşü Roll-Over fenomenidir ve retrokoklear lezyonları işaret eder.'
      }
    ]
  },
  {
    id: 'klinik-maskeleme',
    num: '03',
    code: 'BÖLÜM 03 · KLİNİK METODOLOJİ',
    title: 'Klinik Maskeleme İlkeleri, İnteraural Atenüasyon ve Hood Plato Tekniği',
    tags: ['IA: 40 / 60 / 0 dB', 'Oklüzyon Etkisi', 'Masking Dilemma'],
    lead: 'Test edilen kulaktan verilen uyaranın kafatası kemik iletimiyle karşı kokleayı uyarmasını (çapraz işitme / gölge eğrisi) önlemek için uygulanan Dar Bant Gürültü (NBN) maskeleme kuralları.',
    sections: [
      {
        heading: 'Çapraz İşitme (Cross-Hearing) ve İnteraural Atenüasyon (IA)',
        paragraphs: [
          'Bir kulağa yüksek şiddette akustik uyaran verildiğinde ses enerjisi kafatası kemiklerini titreştirerek karşı (test edilmeyen) kulağın kokleasına yani kemik yoluna ulaşır. Sesin karşı kokleaya geçerken kaybettiği enerjiye İnteraural Atenüasyon (IA) denir. Çapraz işitme daima karşı kulağın KEMİK YOLU eşiği üzerinden gerçekleşir!'
        ],
        table: {
          headers: ['Transdüser Tipi', 'Klinik Güvenli Min. IA', 'Ortalama IA Aralığı', 'Klinik Avantajı'],
          rows: [
            ['TDH-39 / TDH-49 (Supra-aural)', '40 dB', '45–60 dB', 'Standart kulak üstü; kolay yerleşim ancak düşük IA.'],
            ['ER-3A (Insert Kulaklık)', '55–60 dB (Düşük Hz 70 dB)', '55–75 dB', 'Geniş maskeleme platosu sağlar, Masking Dilemma riskini azaltır.'],
            ['B-71 / B-81 (Kemik Vibratör)', '0 dB', '0–10 dB', 'Kafatası bütün titreşir; ABG varlığında her zaman maskeleme gerekir!']
          ]
        }
      },
      {
        heading: 'Maskeleme Ne Zaman Gerekir? (Altın Klinik Kurallar)',
        formula: {
          label: 'KURAL 1 & 2 · HAVA YOLU VE KEMİK YOLU MASKELEME KRİTERLERİ',
          eq: 'HY Maskeleme:  HY(test) − KY(karşı) ≥ IA     |     KY Maskeleme:  HY(test) − KY(test) ≥ 15 dB',
          note: 'Karşı kulağın maskesiz KY eşiği bilinmiyorsa daha düşük olabileceği varsayılarak HY(test) − HY(karşı) ≥ IA kontrolüyle de ön tarama yapılır.'
        },
        bullets: [
          '<strong>Başlangıç Etkin Maske Düzeyi (HY Testinde):</strong> Karşı kulağın hava yolu eşiğinin üzerine 10–15 dB güvenlik payı eklenir: <code>MinEM = HY(karşı) + 15 dB</code>.',
          '<strong>Kemik Yolu Testinde Oklüzyon Etkisi (OE):</strong> Kemik yolu test edilirken karşı kulağa kulaklık kapatıldığında DKY içinde hapsolan düşük frekans kemik iletimi enerjisi artar. Karşı kulak normal veya SNHL ise başlangıç maskesine mutlaka OE eklenir: <strong>250 Hz: +15–20 dB</strong>, <strong>500 Hz: +15 dB</strong>, <strong>1000 Hz: +10 dB</strong> (2000–4000 Hz: 0 dB).',
          '<strong>Kritik İstisna:</strong> Karşı kulakta zaten <strong>İletim Tipi İK (ABG ≥ 15 dB)</strong> varsa patolojinin kendisi kulağı oklüde ettiği için başlangıç maskesine tekrar OE <strong>EKLENMEZ!</strong>'
        ]
      },
      {
        heading: 'Hood Plato Yöntemi ve Aşırı Maskeleme (Overmasking)',
        paragraphs: [
          'Başlangıç maske düzeyi karşı kulağa verilir ve test kulağı eşiği yeniden bulunur. Eğer önceki yanıt çapraz işitme (gölge eğrisi) idiyse eşik yükselir. Karşı kulaktaki maske 5 dB adımlarla artırılır. Art arda en az 3 kez 5 dB maske artışında (toplam 15 dB genişliğinde) test kulağı eşiğinin sabit kaldığı düzlüğe Gerçek Maskeli Eşik (Hood Platosu) denir.'
        ],
        formula: {
          label: 'AŞIRI MASKELEME (OVERMASKING) SINIRI',
          eq: 'Maksimum Güvenli Maske < KY(test) + IA',
          note: 'Karşı kulağa verilen maske gürültüsü KY(test) + IA düzeyine ulaşırsa gürültü kafatasını aşıp TEST KULAĞI kokleasını maskeler ve eşiği yapay olarak yükseltir. Bilateral ağır iletim tipi kayıplarda MinMaske ≥ MaksMaske olmasına "Maskeleme İkilemi (Masking Dilemma)" denir; çözümü ER-3A Insert kulaklık kullanmaktır.'
        }
      }
    ],
    quiz: [
      {
        stem: 'TDH-39 kulaklıkla (IA = 40 dB) 500 Hz’de Sağ HY = 55 dB, Sağ KY = 10 dB; Sol HY = 15 dB, Sol KY = 15 dB olan hastada Sağ Kemik Yolu maskelemesi için sol kulağa verilecek başlangıç maske düzeyi kaç dB EM olmalıdır (500 Hz OE = 15 dB, güvenlik payı = 15 dB)?',
        options: [
          '25 dB EM',
          '30 dB EM',
          '45 dB EM',
          '65 dB EM'
        ],
        correctIndex: 2,
        rationale: 'Sağda ABG = 45 dB (≥15 dB) olduğu için KY maskelemesi şarttır. Sol kulakta iletim tipi kayıp olmadığı için OE eklenir: MinMaske = Sol HY (15) + Güvenlik (15) + 500 Hz OE (15) = 45 dB EM.'
      },
      {
        stem: 'Bilateral 55 dB hava-kemik aralığı (HY = 65 dB, KY = 10 dB) olan hastada TDH-39 kulaklıkla (IA = 40 dB) ortaya çıkan "Maskeleme İkilemini (Masking Dilemma)" aşmak için en doğru klinik adım hangisidir?',
        options: [
          'Maske düzeyini 95 dB EM’ye çıkarmak',
          'Maskeleme yapmadan maskesiz eşiği kabul etmek',
          'İnteraural atenüasyonu 60–70 dB’ye çıkaran ER-3A Insert kulaklığa geçmek',
          'Dar bant gürültü yerine saf sesle maskelemek'
        ],
        correctIndex: 2,
        rationale: 'TDH-39 ile başlangıç maskesi (65+15=80 dB), aşırı maskeleme sınırını (KY_test 10 + IA 40 = 50 dB) aşar. ER-3A Insert kulaklık IA’yı ~65–70 dB’ye çıkararak geçerli plato penceresi açar.'
      }
    ]
  },
  {
    id: 'akustik-immitansmetri',
    num: '04',
    code: 'BÖLÜM 04 · ORTA KULAK FİZYOLOJİSİ',
    title: 'Akustik İmmitansmetri: Timpanometri, Akustik Refleks ve Östaki Testleri',
    tags: ['Jerger Tip A/As/Ad/B/C', '1000 Hz Yenidoğan Prob', 'Refleks Arkı & Decay'],
    lead: 'Dış kulak yolu basınç değişimi altında orta kulak kompliyansının objektif ölçümü, ECV ile perforasyon ayrımı ve stapes refleks paternleriyle 7.–8. sinir topografik tanısı.',
    diagramType: 'tympanogram',
    sections: [
      {
        heading: 'Timpanometri İlkeleri ve Jerger Sınıflaması',
        paragraphs: [
          'Yetişkinlerde ve 6 aydan büyük çocuklarda orta kulak sertlik (stiffness) baskın sistem olduğu için standart 226 Hz (85 dB SPL) prob ton kullanılır. Ancak 0–6 ay arasındaki yenidoğan ve bebeklerde DKY kıkırdak duvarı çok esnek (kütle baskın) olduğundan 226 Hz yalancı normal (Tip A) sonuç verebilir; bu yaş grubunda mutlaka 1000 Hz Yüksek Frekans Prob Ton kullanılmalıdır!'
        ],
        table: {
          headers: ['Timpanogram Tipi', 'Tepe Basıncı (TPP)', 'Statik Kompliyans', 'Tipik Klinik Patolojiler'],
          rows: [
            ['Tip A', '-100 ile +50 daPa', '0.3 – 1.6 ml (Normal)', 'Normal orta kulak fonksiyonu veya saf Sensörinöral İK.'],
            ['Tip As (Shallow)', '-100 ile +50 daPa', '< 0.3 ml (Düşük)', 'Otoskleroz (stapes fiksasyonu), timpanoskleroz, kalınlaşmış zar.'],
            ['Tip Ad (Deep)', '-100 ile +50 daPa', '> 1.6 ml (Çok Yüksek)', 'Kemikçik zincir kopukluğu (disartikülasyon), atrofik/monomerik zar.'],
            ['Tip B (Düz - Düşük ECV)', 'Tepe Yok', 'Düz (< 0.2 ml)', 'Tam tıkayıcı buşon (serümen) veya prob ucunun kanal duvarına dayanması.'],
            ['Tip B (Düz - Normal ECV)', 'Tepe Yok', 'Düz (ECV: 0.6–1.5 ml)', 'Efüzyonlu Otitis Media (orta kulakta sıvı), kolesteatom/kitle.'],
            ['Tip B (Düz - Yüksek ECV)', 'Tepe Yok', 'Düz (ECV > 2.0–2.5 ml)', 'Timpanik membran perforasyonu veya açık (patent) ventilasyon tüpü!'],
            ['Tip C', '< -100 daPa (Negatif)', '0.3 – 1.6 ml', 'Östaki tüpü disfonksiyonu, orta kulak negatif basıncı / erken AOM.']
          ]
        }
      },
      {
        heading: 'Akustik Stapes Refleksi ve Beyin Sapı Refleks Arkı',
        paragraphs: [
          'Sağlıklı bir kulakta işitme eşiğinin yaklaşık 70–95 dB üzerinde (85–95 dB HL) uyaran verildiğinde her iki orta kulaktaki Stapes kası (N. Facialis / VII. sinir motor dalı ile) bilateral olarak kasılır ve orta kulak kompliyansını azaltır.',
          'İpsilateral Ark: 8. Sinir → Ventral CN → İpsilateral SOC → İpsilateral 7. Sinir çekirdeği → Stapes kası. Kontralateral Ark: 8. Sinir → Ventral CN → Trapezoid cisim üzerinden çaprazlaşarak Kontralateral SOC → Kontralateral 7. Sinir → Karşı Stapes kası.'
        ],
        bullets: [
          '<strong>Metz Rekruitman Testi:</strong> Koklear kayıpta saf ses eşiği ile akustik refleks eşiği arasındaki farkın (dinamik aralık) <strong>≤ 60 dB SL</strong>’ye daralması koklear rekruitmanı objektif olarak kanıtlar.',
          '<strong>Akustik Refleks Decay (Yorulma) Testi:</strong> 500 ve 1000 Hz’de refleks eşiğinin +10 dB üzerinde 10 saniye sürekli uyaran verildiğinde amplitüdün ilk 5 saniyede <strong>%50’den fazla düşmesi</strong> pozitif kabul edilir ve 8. sinir (Vestibüler Schwannom) patolojisini düşündürür.'
        ],
        pearl: {
          warn: false,
          title: 'KLİNİK İPUCU · KONTRALATERAL REFLEKS İSİMLENDİRME STANDARTI',
          body: 'Uluslararası klinik kayıtta refleks genellikle "Uyaran Kulak (Stimulus Ear)" veya "Prob Kulak" kuralına göre açık yazılmalıdır. Sağ orta kulak patolojisinde (ör. Sağ Otoskleroz) prob sağdayken hiçbir refleks kaydedilemez (Sağ İpsi YOK, Sol Uyaran→Sağ Prob Kontra YOK); prob soldayken sağdan yüksek şiddet uyaran kaybı aşabiliyorsa refleks alınabilir ancak fasiyal paralizide etkilenen taraftaki stapes kası hiç kasılamaz.'
        }
      }
    ],
    quiz: [
      {
        stem: '4 yaşındaki çocukta düz (Tip B) timpanogram elde edilmiş ve Dış Kulak Yolu Hacmi (ECV) 3.4 ml olarak ölçülmüştür. Bu bulgu en güçlü olarak neyi gösterir?',
        options: [
          'Dış kulak yolunu tıkayan buşon',
          'Sağlam zar arkasında seröz sıvı (Efüzyonlu Otitis Media)',
          'Timpanik membran perforasyonu veya açık (çalışan) ventilasyon tüpü',
          'Otoskleroz'
        ],
        correctIndex: 2,
        rationale: 'Çocukta normal ECV 0.4–1.0 ml’dir. ECV’nin 3.4 ml çıkması prob sesinin zardaki açıklıktan orta kulak ve mastoid hava hücreleri hacmini de birlikte ölçtüğünü (perforasyon veya açık tüp) kanıtlar.'
      },
      {
        stem: '2 aylık bir bebeğin orta kulak değerlendirmesinde timpanometri için hangi prob ton frekansı seçilmelidir?',
        options: [
          '125 Hz',
          '226 Hz',
          '678 Hz',
          '1000 Hz'
        ],
        correctIndex: 3,
        rationale: '0–6 ay bebeklerde dış kulak yolu ve orta kulak kütle-baskın yumuşak dokuya sahip olduğundan efüzyonu atlamamak için 1000 Hz yüksek frekans prob ton zorunludur.'
      }
    ]
  },
  {
    id: 'otoakustik-emisyonlar',
    num: '05',
    code: 'BÖLÜM 05 · PRE-NÖRAL OBJEKTİF TESTLER',
    title: 'Otoakustik Emisyonlar (SOAE, TEOAE ve DPOAE)',
    tags: ['David Kemp Ekosu', '2f1 - f2 DPOAE', 'Yenidoğan Tarama & ANSD'],
    lead: 'Dış tüy hücrelerinin (DTH) elektromotil aktif mekanizması sonucu kokleada üretilip orta kulak üzerinden dış kulak yoluna geri yayılan akustik enerjinin klinik analizi.',
    sections: [
      {
        heading: 'Otoakustik Emisyon Türleri ve Fizyolojik Kökeni',
        paragraphs: [
          '1978’de David Kemp tarafından tanımlanan Otoakustik Emisyonlar (OAE), doğrudan Dış Tüy Hücrelerinin (DTH) prestin aracılı elektromotilitesini yansıtan pre-nöral (sinir öncesi) koklear yanıtlardır. OAE bir işitme testi değil, koklear DTH ve orta kulak iletim bütünlüğü testidir! Emisyonun DKY’deki mikrofona ulaşabilmesi için orta kulağın sağlıklı olması şarttır; küçük bir orta kulak efüzyonu bile OAE’yi tamamen silebilir.'
        ],
        table: {
          headers: ['OAE Türü', 'Uyaran Parametresi', 'Frekans Aralığı', 'Kaybolma Sınırı & Klinik Kullanımı'],
          rows: [
            ['SOAE (Spontan)', 'Dış uyaran yok', '1000 – 4000 Hz dar pikler', 'Normal işitenlerin ~%50–60’ında bulunur; klinik yokluğu patolojik sayılmaz.'],
            ['TEOAE (Geçici Uyarılmış)', '80–84 dB peSPL doğrusal olmayan Klik', '1000 – 4000 Hz', '> 30 dB HL koklear kayıpta kaybolur! Yenidoğan taramasında çok duyarlıdır.'],
            ['DPOAE (Distorsiyon Ürünü)', 'f2/f1 = 1.22 oranlı iki saf ses (L1=65, L2=55 dB SPL)', '1000 – 8000+ Hz (2f1−f2 kübik fark)', '45–50 dB HL kayba kadar izlenebilir; ototoksisite ve tiz frekans takibinde üstündür.']
          ]
        },
        formula: {
          label: 'DPOAE EN GÜÇLÜ KÜBİK DİSTORSİYON BİLEŞENİ VE GEÇME KRİTERİ',
          eq: 'f_DP = 2f1 − f2   (f2 / f1 ≈ 1.22,  L1 = 65 dB SPL, L2 = 55 dB SPL)   |   Geçme: SNR ≥ 6 dB',
          note: 'Test edilen frekans bantlarının en az %70–75’inde Sinyal/Gürültü Oranının (SNR) ≥ 6 dB ve mutlak emisyon amplitüdünün klinik gürültü tabanının üzerinde olması beklenir.'
        }
      },
      {
        heading: 'Yenidoğan İşitme Taraması ve ANSD Klinik Tuzağı',
        pearl: {
          warn: true,
          title: 'HAYATİ KLİNİK KURAL · YENİDOĞAN YOĞUN BAKIM (NICU) BEBEKLERİNDE ABR ZORUNLULUĞU',
          body: 'Hiperbilirubinemi, prematürite, hipoksi veya ototoksik ilaç öyküsü olan Yenidoğan Yoğun Bakım bebeklerinde İşitsel Nöropati Spektrum Bozukluğu (ANSD) riski yüksektir. ANSD’de Dış Tüy Hücreleri sağlam olduğu için bebek TEOAE/DPOAE taramasından "GEÇTİ" sonucu alır ancak İTH-sinaps veya 8. sinir senkronizasyonu bozuk olduğu için konuşmayı anlayamaz! Bu nedenle riskli bebeklerde tarama mutlaka Otomatik ABR (AABR) ile yapılmalıdır.'
        }
      }
    ],
    quiz: [
      {
        stem: 'Sisplatin kemoterapisi gören bir onkoloji hastasında erken koklear dış tüy hücresi ototoksisitesini 4000–8000 Hz bandında frekansa özgü izlemek için en uygun OAE yöntemi hangisidir?',
        options: [
          'Spontan OAE (SOAE)',
          'Distorsiyon Ürünü OAE (DPOAE; f2/f1 = 1.22)',
          'Yalnızca 500 Hz TEOAE',
          'Akustik refleks decay'
        ],
        correctIndex: 1,
        rationale: 'Sisplatin bazal kıvrımdan (yüksek frekanslardan) başlayarak DTH hasarı yapar; DPOAE 6000–8000+ Hz yüksek frekansları frekansa özgü ve yüksek SNR ile izleyebildiği için ototoksisite takibinde altın standarttır.'
      }
    ]
  },
  {
    id: 'elektrofizyolojik-testler-abr',
    num: '06',
    code: 'BÖLÜM 06 · ELEKTROFİZYOLOJİ',
    title: 'İşitsel Uyarılmış Potansiyeller: BERA / ABR, EcochG, ASSR ve Kortikal Yanıtlar',
    tags: ['Dalga I–V Latansları', 'Klik & Tone-Burst', 'Koklear Mikrofonik & EcochG'],
    lead: 'Uzak alan yüzey elektrotlarıyla ilk 10–15 milisaniyede kaydedilen beyin sapı potansiyellerinin eşik tahmini, nörolojik ayırıcı tanı ve ANSD protokollerinde kullanımı.',
    sections: [
      {
        heading: 'ABR (BERA) Dalga Jeneratörleri ve Normatif İnterpik Latanslar',
        paragraphs: [
          'ABR (Auditory Brainstem Response / BERA), akustik uyaran sonrası ilk 10–15 ms içinde binlerce nöronun eşzamanlı (senkron) ateşlemesiyle oluşan mikrovolt (< 1 µV) düzeyindeki potansiyellerin 1000–2000 kez averajlanmasıyla elde edilir. Elektrot empedansları < 5 kΩ ve elektrotlar arası fark < 2 kΩ olmalıdır. Uyaran hızı olarak 50 Hz şebeke elektriği harmonikleriyle çakışmayan asal/ondalıklı hızlar (ör. 11.1/s, 21.1/s, 27.7/s) seçilir.'
        ],
        table: {
          headers: ['Parametre (80 dB nHL Klik, Yetişkin)', 'Normal Ortalama', 'Patolojik Üst Sınır', 'Klinik Yorum'],
          rows: [
            ['I. Dalga Mutlak Latansı (Distal 8. Sinir)', '~1.55 – 1.65 ms', '> 1.90 ms', 'İletim tipi kayıpta I, III, V paralel gecikir!'],
            ['III. Dalga Mutlak Latansı (Koklear Nukleus)', '~3.65 – 3.80 ms', '> 4.15 ms', 'Alt beyin sapı iletim kontrol noktası.'],
            ['V. Dalga Mutlak Latansı (LL / İnferior Kollikulus)', '~5.55 – 5.75 ms', '> 6.10 ms', 'Eşik takibinde en dirençli, en son kaybolan dalgadır.'],
            ['I–III İnterpik Latansı', '~2.0 – 2.1 ms', '> 2.4 – 2.5 ms', '8. sinir / pontoserebellar köşe (Vestibüler Schwannom) uzaması!'],
            ['III–V İnterpik Latansı', '~1.8 – 1.9 ms', '> 2.2 – 2.3 ms', 'Üst beyin sapı (pons-mezensefalon) plak/kitle lezyonları.'],
            ['I–V İnterpik Latansı', '~4.0 ms', '> 4.4 – 4.5 ms', 'Retrokoklear iletim süresinin temel göstergesi (yenidoğanda ~4.8–5.0 ms normaldir!).'],
            ['IT5 (İnteraural V. Dalga Farkı)', '0.0 – 0.2 ms', '> 0.3 – 0.4 ms', 'Simetrik eşiklerde tek taraflı Vestibüler Schwannom için çok duyarlı!']
          ]
        }
      },
      {
        heading: 'Klik ABR, Frekans-Spesifik Tone-Burst / Chirp ABR ve ANSD Protokolü',
        bullets: [
          '<strong>Klik ABR (100 µs):</strong> Genişbant uyaran olmasına karşın bazal kokleanın yüksek senkronizasyonu nedeniyle ağırlıklı olarak <strong>2000–4000 Hz</strong> işitme eşiklerini yansıtır; alçak frekans işitme hakkında bilgi vermez!',
          '<strong>Tone-Burst / NB CE-Chirp ABR (500, 1000, 2000, 4000 Hz):</strong> Bebeklerde işitme cihazı reçeteleme için odyogram tahmini (dB eHL dönüşümü: 500 Hz’de -15/-20 dB, 1000 Hz’de -10/-15 dB, 2000–4000 Hz’de -5/-10 dB düzeltme faktörleri) sağlar. 500 Hz TB kaydında V. dalga 8–11 ms’ye uzadığı için kayıt penceresi mutlaka <strong>15–20 ms</strong> yapılmalıdır.',
          '<strong>Polarite ve Koklear Mikrofonik (CM):</strong> ANSD şüphesinde 80–90 dB nHL Klik ile <strong>Rarefaction (-)</strong> ve <strong>Condensation (+)</strong> ayrı ayrı kaydedilir. İlk 1–3 ms içinde polariteyle 180° ters dönen sinüzoidal dalga Koklear Mikrofoniktir; insert kulaklık hortumu kıskaçlandığında (Clamp Tube) bu dalganın kaybolması gerçek fizyolojik CM olduğunu kanıtlar.'
        ]
      },
      {
        heading: 'EcochG (Elektrokokleografi) ve ASSR',
        formula: {
          label: 'ELEKTROKOKLEOGRAFİ (ECOCHG) · ENDOLENFATİK HİDROPS KRİTERİ',
          eq: 'SP / AP Amplitüd Oranı > 0.40 – 0.45   (Timpanik / Ekstratimpanik Elektrot)',
          note: 'Meniere hastalığında baziler membranın hidrops basıncıyla asimetrik yer değiştirmesi Sumasyon Potansiyelini (SP) büyütür ve SP/AP oranını yükseltir.'
        },
        paragraphs: [
          'ASSR (Auditory Steady-State Response): Aynı anda her iki kulakta 500, 1000, 2000 ve 4000 Hz’i 110–120 dB HL yüksek şiddetlere kadar istatistiksel faz-genlik kilitlenmesiyle test eder; ABR’de yanıt alınamayan ileri/çok ileri kayıplı bebeklerde rezidüel işitmeyi ve Koklear İmplant adaylığını belirlemede çok değerlidir (uyuyan bebekte 80–90 Hz modülasyon hızı kullanılır).'
        ]
      }
    ],
    quiz: [
      {
        stem: '80 dB nHL Klik ABR kaydında Sağ kulakta I. dalga = 2.65 ms, III. dalga = 4.75 ms, V. dalga = 6.65 ms olarak işaretlenmiştir. I–V interpik latansı 4.00 ms hesaplandığına göre en olası klinik tablo nedir?',
        options: [
          'Sağ Vestibüler Schwannom (Retrokoklear patoloji)',
          'Sağ İletim Tipi İşitme Kaybı (ör. Efüzyonlu Otitis Media)',
          'İşitsel Nöropati Spektrum Bozukluğu (ANSD)',
          'Üst beyin sapı demiyelinizan lezyonu'
        ],
        correctIndex: 1,
        rationale: 'İletim tipi kayıpta kokleaya ulaşan efektif uyaran şiddeti azaldığı için I. dalga dahil tüm mutlak latanslar eşit miktarda (~1.0 ms) sağa kayar ancak nöral iletim sağlam olduğundan I–V interpik süresi (6.65 - 2.65 = 4.00 ms) tamamen normal kalır!'
      },
      {
        stem: 'ANSD şüphesiyle yapılan ABR testinde Alternating (±) polarite kullanılması neden klinik bir hatadır?',
        options: [
          'Elektrot empedansını yükseltir',
          'Zıt fazlı Rarefaction ve Condensation yanıtlarını toplayarak tanısal Koklear Mikrofoniği (CM) birbirine sıfırlatıp gizler',
          'V. dalga latansını 4 ms kısaltır',
          'Kemik yolu vibratörünü bozar'
        ],
        correctIndex: 1,
        rationale: 'Koklear mikrofonik uyaran polaritesini birebir takip eder; Alternating modda (+) ve (-) fazlar toplanıp ortalandığı için CM silinir. Bu nedenle R ve C ayrı ayrı kaydedilmelidir.'
      }
    ]
  },
  {
    id: 'vestibuler-sistem-denge',
    num: '07',
    code: 'BÖLÜM 07 · VESTİBÜLER ODYOLOJİ',
    title: 'Vestibüler Sistem, BPPV Manevraları ve Denge Testleri (VNG, vHIT, VEMP)',
    tags: ['Dix-Hallpike & Epley', 'Kalorik Test & vHIT', 'cVEMP & oVEMP'],
    lead: 'Semisirküler kanallar ile otolit organların (utrikül ve sakkül) fizyolojisi, BPPV kanal-spesifik repozisyon manevraları ve 5 vestibüler end-organın objektif haritalanması.',
    sections: [
      {
        heading: 'BPPV (Benign Paroksismal Pozisyonel Vertigo) Tanı ve Manevra Algoritması',
        paragraphs: [
          'Periferik vertigonun en sık nedeni olan BPPV, utrikül makulasından kopan otokonilerin (kalsiyum karbonat kristalleri) semisirküler kanallara kaçmasıyla oluşur (%85–90 Posterior kanal, %10–12 Lateral kanal, %1–2 Anterior kanal).'
        ],
        table: {
          headers: ['Tutulan Kanal', 'Tanısal Provokasyon Testi', 'Gözlenen Karakteristik Nistagmus', 'Tedavi (Repozisyon) Manevrası'],
          rows: [
            ['Posterior SSK (%85–90)', 'Dix-Hallpike Manevrası', 'Yukarı vuran (Upbeat) + Etkilenen kulağa doğru Torsiyonel (<60 sn kanalolitiazis)', 'Epley Manevrası veya Semont Serbestleştirici Manevra'],
            ['Lateral SSK — Geotropik', 'Supine Roll (Pagnini-McClure)', 'Her iki yana çevirmede yere vuran (Geotropik); Nistagmusun DAHA ŞİDDETLİ olduğu taraf hasta kulaktır!', 'Barbecue (Lempert 270–360°) veya Gufoni (Sağlam tarafa yatış)'],
            ['Lateral SSK — Apogeotropik', 'Supine Roll (Kupulolitiazis / Ön kol)', 'Tavandan yana (Apogeotropik); Nistagmusun DAHA ZAYIF olduğu taraf hasta kulaktır (Ewald II. Yasası)!', 'Modifiye Gufoni (Hasta tarafa yatış) / Zuma Manevrası'],
            ['Anterior SSK (Nadir)', 'Dix-Hallpike / Straight Head Hanging', 'Aşağı vuran (Downbeat) + hafif torsiyonel (Santral patoloji mutlaka dışlanmalıdır!)', 'Yacovino Manevrası']
          ]
        }
      },
      {
        heading: 'VNG Kalorik Test, vHIT ve VEMP (cVEMP vs oVEMP) Topografik Özeti',
        formula: {
          label: 'JONGKEES FORMÜLÜ · BİTERMAL KALORİK KANAL PAREZİSİ (0.003 Hz DÜŞÜK FREKANS)',
          eq: 'Kanal Parezisi (%) = [ (RW + RC) − (LW + LC) ] / (RW + RC + LW + LC) × 100',
          note: 'Tek taraflı zayıflık > %22–25 ise patolojiktir (Yalnızca Lateral SSK ve Süperior Vestibüler Siniri düşük frekansta değerlendirir; COWS: Soğuk Karşıya, Sıcak Aynı Yöne hızlı faz üretir).'
        },
        bullets: [
          '<strong>vHIT (Video Head Impulse Test - 5 Hz Yüksek Frekans):</strong> 6 semisirküler kanalın tamamını LARP ve RALP düzlemlerinde fizyolojik yüksek hızda ölçer. VOR kazancının <strong>&lt; 0.80</strong> (dikey kanallarda &lt; 0.70) olması ve baş hareketi sırasında <strong>Covert</strong> / hareket sonrasında <strong>Overt</strong> düzeltici sakkadların görülmesi kanal hipofonksiyonunu gösterir.',
          '<strong>cVEMP (Servikal VEMP):</strong> Yüksek şiddet 500 Hz TB uyaranla kasılmış Sternokleidomastoid (SKM) kasından <strong>ipsilateral</strong> kaydedilen <strong>p13–n23</strong> inhibitör potansiyeldir; <strong>Sakkül + İnferior Vestibüler Siniri</strong> test eder.',
          '<strong>oVEMP (Oküler VEMP):</strong> Yukarı bakışta alt göz kapağı (inferior oblik kası) üzerinden <strong>kontralateral</strong> kaydedilen <strong>n10–p15</strong> eksitatör potansiyeldir; <strong>Utrikül + Süperior Vestibüler Siniri</strong> test eder. <strong>Süperior Semisirküler Kanal Dehisansında (SSCD - 3. pencere sendromu)</strong> VEMP eşikleri anormal düşer (≤65–70 dB nHL) ve oVEMP amplitüdü devleşir!'
        ]
      }
    ],
    quiz: [
      {
        stem: 'Supine Roll (Pagnini-McClure) testinde baş sağa çevrildiğinde şiddetli (38 °/sn) geotropik (yere vuran), sola çevrildiğinde daha hafif (14 °/sn) geotropik horizontal nistagmus gözleniyor. Tanı ve etkilenen kulak hangisidir?',
        options: [
          'Sol Lateral Kanal Kupulolitiazis',
          'Sağ Lateral Kanal Kanalolitiazis',
          'Sağ Posterior Kanal BPPV',
          'Santral Serebellar Enfarkt'
        ],
        correctIndex: 1,
        rationale: 'Lateral kanalda Ewald II. yasasına göre ampullopetal akım (kanalolitiaziste baş hasta kulağa çevrildiğinde) daha güçlü eksitatör yanıt üretir; geotropik tipte nistagmusun daha şiddetli olduğu SAĞ taraf etkilenen kulaktır.'
      },
      {
        stem: 'Süperior Semisirküler Kanal Dehisansı (SSCD) şüphesi olan, kendi kalp atışını ve göz hareketlerini kulağında duyan (otofoni + Tulio fenomeni) hastada VEMP testinde beklenen karakteristik bulgu nedir?',
        options: [
          'VEMP yanıtlarının tamamen kaybolması',
          'Normal eşik ve uzamış p13 latansı',
          'Anormal derecede düşmüş VEMP eşiği (≤70 dB nHL) ve çok yüksek oVEMP/cVEMP amplitüdü',
          'Yalnızca yüksek frekans DPOAE kaybı'
        ],
        correctIndex: 2,
        rationale: 'Kemik kapsüldeki üçüncü mobil pencere akustik enerjinin vestibüler labirente düşük dirençle kaçmasına yol açar; bu nedenle otolit organlar aşırı uyarılır, VEMP eşiği düşer ve oVEMP n10 amplitüdü belirgin artar.'
      }
    ]
  },
  {
    id: 'kbb-patolojileri-amplifikasyon',
    num: '08',
    code: 'BÖLÜM 08 · KBB KLİNİĞİ & AMPLİFİKASYON',
    title: 'KBB (ENT) Hastalıkları Atlası, İşitme Cihazı Akustiği, REM ve Koklear İmplant',
    tags: ['Ani İK & Meniere & Kolesteatom', 'Vent / Boynuz / Damper', 'NAL-NL2 · DSL v5 · Kİ'],
    lead: 'Temel otolojik KBB hastalıklarının klinik ayırıcı tanısı, işitme cihazı kalıp akustiği, gerçek kulak ölçümleri (REM) ve implante edilebilir işitme sistemleri.',
    sections: [
      {
        heading: 'Klinik KBB (Otolojik & Nörootolojik) Patolojiler Özeti',
        table: {
          headers: ['KBB Patolojisi', 'Klinik Tablo & Otoskopi', 'Odyolojik İmza', 'Tedavi & KBB Yaklaşımı'],
          rows: [
            ['Efüzyonlu Otitis Media (EOM)', 'Ağrısız işitme azlığı; mat/kehribar zar, hava-sıvı seviyesi.', '15–40 dB İletim Tipi İK + Tip B (Normal ECV) + Refleks YOK.', 'Takip; ≥3 ay bilateral devam ederse Miringotomi + Ventilasyon Tüpü (± Adenoidektomi).'],
            ['Kronik OM & Kolesteatom', 'Kötü kokulu otore, attik retraksiyon cebi ve keratin lamelleri.', 'İletim veya Mikst İK; kemik erozyonu ve fasiyal sinir/labirent fistülü riski!', 'Kesin cerrahi (Timpanoplasti / Timpanomastoidektomi).'],
            ['Otoskleroz', 'Genç kadın, gebelikle artış, Paracusis Willisii, Schwartze hiperemisi.', 'İletim/Mikst İK + 2000 Hz Carhart çentiği + Tip As + Refleks YOK.', 'Stapedotomi (piston protezi), Sodyum florür veya İşitme Cihazı.'],
            ['Meniere Hastalığı', '20 dk–12 saat rotatuar vertigo atağı, fluktuan İK, uğultu tinnitus, dolgunluk.', 'Düşük frekans SNHL + Rekruitman + EcochG SP/AP > 0.45.', 'Tuz kısıtlaması, Betahistin/Diüretik, İntratimpanik Steroid/Gentamisin.'],
            ['İdiyopatik Ani İşitme Kaybı', 'KBB ACİLİ! ≤72 saatte gelişen ≥3 ardışık frekansta ≥30 dB SNHL.', 'Tek taraflı SNHL, Tip A timpanogram, Weber sağlam kulağa.', 'İlk 7–14 günde Sistemik ve/veya İntratimpanik Kortikosteroid + HBOT + Kİ MR.'],
            ['Vestibüler Schwannom', 'Tek taraflı progresif SNHL ve çınlama, dengesizlik, fasiyal hipoestezi.', 'Asimetrik SNHL, düşük WRS + Roll-over, Refleks Decay (+), ABR I–V & IT5 uzaması.', 'Kontrastlı İAK MRG ile kesin tanı; izlem, Gamma-Knife veya mikrocerrahi.']
          ]
        }
      },
      {
        heading: 'İşitme Cihazı Kalıp Akustiği, Reçeteleme Formülleri ve REM',
        paragraphs: [
          'İşitme cihazı uygulamasında (fitting) kulak kalıbı veya kubbe (dome) üzerindeki fiziksel değişiklikler frekans yanıtını doğrudan şekillendirir (SAV kuralı: Vent = Alçak frekans, Damper = Orta frekans, Boynuz = Yüksek frekans):'
        ],
        bullets: [
          '<strong>Vent (Havalandırma Kanalı - &lt;1000 Hz):</strong> Alçak frekans kazancını düşürür, hastanın kendi sesinin yankılanmasını (oklüzyon etkisini) giderir ancak çok geniş vent yüksek kazançta akustik feedback (ıslık) sınırını düşürür.',
          '<strong>Akustik Damper (Filtre - 1000–2000 Hz):</strong> Boynuz veya tüp içindeki 680–2200 Ohm akustik direnç elemanları orta frekans rezonans sivriliklerini törpüleyerek ses kalitesini doğal hale getirir ve MPO’yu yumuşatır.',
          '<strong>Boynuz Etkisi (Libby Horn - &gt;2500 Hz):</strong> Kalıp kanal çapının kademeli olarak 2 mm’den 3–4 mm’ye genişlemesi 3000–6000 Hz yüksek frekans kazancını +8–10 dB artırır (ters boynuz ise tizleri kısar).',
          '<strong>NAL-NL2 vs DSL v5.0:</strong> Yetişkinlerde gürlük konforunu koruyarak konuşma anlaşılırlığını maksimize eden <strong>NAL-NL2</strong>; bebek ve çocuklarda dil gelişimi için tüm konuşma spektrumunun duyulabilirliğini ön planda tutan (daha yüksek kazançlı) <strong>DSL v5.0</strong> tercih edilir.',
          '<strong>Gerçek Kulak Ölçümü (REM):</strong> Prob mikrofon zarın 3–5 mm önüne yerleştirilerek <strong>REUR</strong> (cihazsız doğal rezonans), <strong>REOR</strong> (oklüde kayıp), <strong>REAR</strong> (cihazlı gerçek SPL çıktısı - hedefe ±5 dB oturmalı!) ve bebeklerde kuplör dönüşümü için <strong>RECD</strong> ölçülür.'
        ]
      },
      {
        heading: 'Koklear İmplant (Kİ) ve İşitsel Beyin Sapı İmplantı (ABI)',
        paragraphs: [
          'Bilateral ileri veya çok ileri sensörinöral işitme kaybı olup optimum uyarlanmış işitme cihazlarından yeterli konuşmayı ayırt etme faydası göremeyen (yetişkinde cümle tanıma ≤%50, konjenital çok ileri kayıplı bebeklerde ideal olarak 9–12. ay civarı) hastalarda skala timpaniye yerleştirilen elektrot dizisi doğrudan spiral ganglion liflerini elektriksel olarak uyarır. Koklea aplazisi (Michel deformitesi), koklear sinir agenezisi veya NF-2 tümör cerrahisi sonrası 8. sinir bütünlüğü olmayan olgularda ise doğrudan Koklear Nukleus üzerine ABI uygulanır.'
        ]
      }
    ],
    quiz: [
      {
        stem: '48 saat önce sabah uyandığında sol kulağında ani başlayan uğultu ve işitme kaybı tarifleyen hastada otoskopi normal, Weber sağa lateralize ve solda ortalama 65 dB SNHL saptanıyor. İlk yaklaşım ne olmalıdır?',
        options: [
          '3 ay bekleyip düzelmezse ventilasyon tüpü takmak',
          'KBB acili (İdiyopatik Ani İşitme Kaybı) kabul ederek erken dönem kortikosteroid tedavisi planlamak ve retrokoklear patoloji için kontrastlı İAK MRG istemek',
          'Hemen sol stapedotomi ameliyatı yapmak',
          'Yalnızca burun spreyi verip göndermek'
        ],
        correctIndex: 1,
        rationale: '3 gün içinde 3 ardışık frekansta ≥30 dB gelişen SNHL otolojik acildir; ilk 1–2 hafta içinde başlanan sistemik/intratimpanik steroid prognozu belirler ve %1–3 oranında ilk bulgusu ani İK olan Vestibüler Schwannom mutlaka MRG ile dışlanmalıdır.'
      },
      {
        stem: 'İşitme cihazı kalıbında 1000–2000 Hz orta frekans bölgesindeki rahatsız edici rezonans piklerini yumuşatmak için kullanılan akustik modifikasyon hangisidir?',
        options: [
          '3.0 mm geniş paralel vent açmak',
          '4 mm Libby Horn (boynuz) tüp kullanmak',
          'Boynuz/hortum hattına Akustik Damper (680–2200 Ω filtre) yerleştirmek',
          'Pil numarasını 312’den 675’e değiştirmek'
        ],
        correctIndex: 2,
        rationale: 'SAV akustiği gereği Vent <1 kHz alçak frekansları, Damper (filtre) 1–2 kHz orta frekans rezonans tepeciklerini, Libby Boynuz ise >2.5–3 kHz yüksek frekansları şekillendirir.'
      }
    ]
  }
];

export default CURRICULUM_MODULES;
