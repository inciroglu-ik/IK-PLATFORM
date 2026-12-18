/* =============================================================================
   İnciroğlu Otomotiv · 360 DERECE DEĞERLENDİRME — MODEL, KURAL SETİ VE RAPOR MOTORU (saf; Firebase içermez)
   Kullananlar: d360.html (portal modülü) ve d360-anket.html (değerlendiricinin bağlantıyla açtığı anket).
   • Yetkinlik modeli v1: 9 yetkinlik × 4 davranış maddesi (36) + 3 açık uçlu soru. Madde anahtarları
     guvenlik/firestore.rules → d360Maddeler() listesiyle BİREBİR aynıdır (biri değişirse öteki de değişmeli).
   • Ölçek: 5'li davranış sıklığı (1 Hiçbir zaman … 5 Her zaman) + 0 = "Gözlemleme fırsatım olmadı".
   • Kural seti, süreç, araştırma notları ve kaynaklar bu dosyadadır; modülün "Yöntem ve Kurallar" sekmesi buradan çizilir.
   • raporHesapla(): anonimlik eşiği, grup birleştirme, madde/yetkinlik eşiği, kör nokta, gizli güçlü yön, görüş birliği.
     Çıktıda değerlendirici kimliği ve tek tek yanıt YOKTUR (yalnız toplu değerler + moderasyonlu yorumlar).
   ============================================================================= */

export const MODEL_SURUM = 'v1';

/* ---------------------------------------------------------------- ölçek */
export const OLCEK = [
  { v: 1, ad: 'Hiçbir zaman', kisa: 'Hiç' },
  { v: 2, ad: 'Nadiren', kisa: 'Nadiren' },
  { v: 3, ad: 'Bazen', kisa: 'Bazen' },
  { v: 4, ad: 'Çoğu zaman', kisa: 'Çoğu zaman' },
  { v: 5, ad: 'Her zaman', kisa: 'Her zaman' }
];
export const GOZLEM_YOK = { v: 0, ad: 'Gözlemleme fırsatım olmadı', kisa: 'Gözlemlemedim' };

/* ---------------------------------------------------------------- değerlendirici grupları */
export const GRUPLAR = {
  oz:       { k: 'oz', ad: 'Kendisi', cogul: 'Öz değerlendirme', min: 1, max: 1, anonim: false, sira: 0,
              rol: 'Kendinizi değerlendiriyorsunuz', aciklama: 'Kişinin kendini aynı sorularla değerlendirmesi. Kör nokta ve gizli güçlü yönler bu karşılaştırmadan çıkar.' },
  yonetici: { k: 'yonetici', ad: 'Yönetici', cogul: 'Yönetici', min: 1, max: 1, anonim: false, sira: 1,
              rol: 'Bu kişiyi bağlı olduğu yönetici olarak değerlendiriyorsunuz',
              aciklama: 'Kişinin bağlı olduğu yönetici. Tek kişi olduğu için puanı ayrı gösterilir; yönetici bunu anketin başında bilir.' },
  ast:      { k: 'ast', ad: 'Ekip üyesi', cogul: 'Ekip üyeleri (astlar)', min: 3, max: 8, anonim: true, sira: 2,
              rol: 'Bu kişiyi ekibinde çalışan biri olarak değerlendiriyorsunuz',
              aciklama: 'Kişiye doğrudan bağlı çalışanlar. Liderlik davranışını en iyi gören gruptur.' },
  esduzey:  { k: 'esduzey', ad: 'Eş düzey', cogul: 'Eş düzey çalışma arkadaşları', min: 3, max: 6, anonim: true, sira: 3,
              rol: 'Bu kişiyi eş düzeydeki bir çalışma arkadaşı olarak değerlendiriyorsunuz',
              aciklama: 'Aynı kademedeki, birlikte iş yürüten yöneticiler (ör. aynı direktörlükteki diğer müdürler).' },
  diger:    { k: 'diger', ad: 'Diğer / iç müşteri', cogul: 'Diğer çalışma arkadaşları (iç müşteri)', min: 0, max: 4, anonim: true, sira: 4,
              rol: 'Bu kişiyle birlikte çalışan (iç müşteri) olarak değerlendiriyorsunuz',
              aciklama: 'Kişinin hizmet verdiği ya da sık iş yürüttüğü diğer birimlerden çalışanlar (satış ↔ servis, yedek parça, hasar, muhasebe…).' }
};
export const GRUP_SIRA = ['oz', 'yonetici', 'ast', 'esduzey', 'diger'];
export const DEGERLENDIRICI_GRUPLARI = ['yonetici', 'ast', 'esduzey', 'diger'];
export const ANONIM_GRUPLAR = ['ast', 'esduzey', 'diger'];

/* ---------------------------------------------------------------- yetkinlik modeli v1
   Eksen: şirketin Yetenek Havuzu modeli (Potansiyel · Öğrenme Çevikliği · Teknik) ile eşleşme. */
export const YETKINLIKLER = [
  { k: 'so', ad: 'Sonuç ve Hedef Odaklılık', eksen: 'Potansiyel',
    tanim: 'Hedefleri netleştirir, gidişatı izler, sapmada zamanında önlem alır ve sonucun sorumluluğunu üstlenir.',
    maddeler: [
      { k: 'so1', m: 'Ekibine hedefleri ve öncelikleri açık biçimde anlatır.' },
      { k: 'so2', m: 'Hedeflerin gidişatını düzenli olarak takip eder.' },
      { k: 'so3', m: 'Hedeften sapma olduğunda zamanında önlem alır.' },
      { k: 'so4', m: 'Olumsuz sonuçların sorumluluğunu üstlenir.' }],
    gelisim: { y70: 'Bir sonraki ayın hedefini ekibinle birlikte haftalık ara hedeflere böl; her pazartesi 15 dakikalık gidişat toplantısı yap.',
               y20: 'Hedef takibinde güçlü bir yöneticiyle ayda bir görüş; takip tablonu ona göster ve önerisini al.',
               y10: 'Hedef yönetimi ve performans takibi eğitimi (OKR/KPI temelleri).' } },
  { k: 'ey', ad: 'Ekibini Yönetme ve Geliştirme', eksen: 'Potansiyel',
    tanim: 'İşi doğru kişiye verir, düzenli geri bildirim ve takdirle ekibini geliştirir.',
    maddeler: [
      { k: 'ey1', m: 'Görevleri ekip üyelerinin yetkinliğine göre dağıtır.' },
      { k: 'ey2', m: 'Ekip üyelerine düzenli ve yapıcı geri bildirim verir.' },
      { k: 'ey3', m: 'Ekip üyelerinin gelişimi için fırsat (eğitim, yeni sorumluluk) yaratır.' },
      { k: 'ey4', m: 'İyi yapılan işi fark eder ve takdir eder.' }],
    gelisim: { y70: 'Ekibinden bir kişiye yeni bir sorumluluk devret; ilk ay haftada bir kısa takip görüşmesi yap.',
               y20: 'Her ekip üyesiyle ayda bir 20 dakikalık birebir gelişim görüşmesi yap; İK’dan koçluk desteği iste.',
               y10: 'Geri bildirim verme ve koçluk becerileri eğitimi.' } },
  { k: 'il', ad: 'İletişim ve Dinleme', eksen: 'Potansiyel',
    tanim: 'Dinler, bilgiyi zamanında paylaşır, kararlarını açıklar, zor konuları saygıyla konuşur.',
    maddeler: [
      { k: 'il1', m: 'Farklı görüşleri sözünü kesmeden dinler.' },
      { k: 'il2', m: 'Bilgiyi ihtiyaç duyan kişilerle zamanında paylaşır.' },
      { k: 'il3', m: 'Aldığı kararların gerekçesini açıklar.' },
      { k: 'il4', m: 'Zor konuları açık ve saygılı bir dille konuşur.' }],
    gelisim: { y70: 'Toplantılarda önce ekibin görüşünü al, en son sen konuş; kararın gerekçesini yazılı olarak da paylaş.',
               y20: 'Güvendiğin bir çalışma arkadaşından toplantılarda dinleme davranışını gözlemleyip geri bildirim vermesini iste.',
               y10: 'Etkili iletişim ve zor konuşmalar eğitimi.' } },
  { k: 'ib', ad: 'İşbirliği', eksen: 'Potansiyel',
    tanim: 'Birimler arasında ortak çözüm arar, şirketin bütününü gözetir, taleplere zamanında döner.',
    maddeler: [
      { k: 'ib1', m: 'Diğer birimlerle (satış, servis, yedek parça, hasar, muhasebe…) ortak çözüm arar.' },
      { k: 'ib2', m: 'Kararlarında kendi biriminin yanında şirketin bütününü gözetir.' },
      { k: 'ib3', m: 'Başka birimlerden gelen taleplere zamanında dönüş yapar.' },
      { k: 'ib4', m: 'Anlaşmazlıkları yapıcı biçimde çözer.' }],
    gelisim: { y70: 'Sık iş yürüttüğün bir birimle ortak bir iyileştirme işi başlat (ör. teslim süresi, iş emri akışı).',
               y20: 'Diğer birim yöneticisiyle ayda bir kısa koordinasyon görüşmesi yap.',
               y10: 'Kurum içi müşteri ve çatışma yönetimi eğitimi.' } },
  { k: 'kv', ad: 'Karar Verme ve Problem Çözme', eksen: 'Potansiyel',
    tanim: 'Veriye dayanır, zamanında karar alır, sorunun kök nedenine iner ve kararının arkasında durur.',
    maddeler: [
      { k: 'kv1', m: 'Karar vermeden önce gerekli bilgi ve veriyi toplar.' },
      { k: 'kv2', m: 'Gerektiğinde zamanında karar alır.' },
      { k: 'kv3', m: 'Sorunların yalnız sonucunu değil nedenini çözer.' },
      { k: 'kv4', m: 'Aldığı kararın arkasında durur.' }],
    gelisim: { y70: 'Tekrarlayan bir sorunu seç; ekibinle kök neden analizi (5 Neden) yapıp kalıcı önlemi uygula.',
               y20: 'Önemli bir kararı vermeden önce deneyimli bir yöneticiyle senaryoları konuş.',
               y10: 'Problem çözme ve karar verme teknikleri eğitimi.' } },
  { k: 'do', ad: 'Değişime Uyum ve Öğrenme Çevikliği', eksen: 'Öğrenme Çevikliği',
    tanim: 'Yeniliğe açıktır, değişimi ekibine benimsetir, hatalarından öğrenir ve geri bildirim ister.',
    maddeler: [
      { k: 'do1', m: 'Yeni sistem ve yöntemleri öğrenmeye isteklidir.' },
      { k: 'do2', m: 'Değişiklikleri ekibine benimsetir.' },
      { k: 'do3', m: 'Hatalarından ders çıkarır.' },
      { k: 'do4', m: 'Kendisi hakkında geri bildirim ister.' }],
    gelisim: { y70: 'Biriminde yeni bir sistem ya da yöntemin pilot uygulamasını üstlen ve ekibine sen öğret.',
               y20: 'Her ay ekibinden birine “neyi daha iyi yapabilirim?” diye sor; cevabı not al ve bir adım at.',
               y10: 'Değişim yönetimi ve öğrenme çevikliği eğitimi.' } },
  { k: 'ge', ad: 'Güvenilirlik, Adalet ve Kurallara Uyum', eksen: 'Potansiyel',
    tanim: 'Sözünü tutar, herkese adil davranır, şirket ve İSG kurallarında örnek olur, gizliliği korur.',
    maddeler: [
      { k: 'ge1', m: 'Sözünü tutar.' },
      { k: 'ge2', m: 'Ekip üyelerine eşit ve tutarlı davranır.' },
      { k: 'ge3', m: 'Şirket kurallarına ve iş sağlığı-güvenliği kurallarına uyulmasında örnek olur.' },
      { k: 'ge4', m: 'Kendisiyle paylaşılan gizli bilgileri korur.' }],
    gelisim: { y70: 'Verdiğin sözleri bir listede tut; haftalık olarak kontrol et ve gecikeni önceden haber ver.',
               y20: 'İSG sorumlusuyla birlikte ayda bir saha turu yap; eksikleri ekibinle birlikte kapat.',
               y10: 'İş etiği, adil yönetim ve İSG yöneticisi eğitimi.' } },
  { k: 'mo', ad: 'Müşteri Odaklılık', eksen: 'Teknik',
    tanim: 'Müşteri sorununu sahiplenir, verilen sözü takip eder, geri bildirimi iyileştirmeye çevirir.',
    maddeler: [
      { k: 'mo1', m: 'Müşteri şikâyetlerini sahiplenir ve sonuçlanana kadar takip eder.' },
      { k: 'mo2', m: 'Kararlarında müşteri memnuniyetine etkisini göz önünde bulundurur.' },
      { k: 'mo3', m: 'Müşteriye verilen sözlerin zamanında yerine getirilmesini takip eder.' },
      { k: 'mo4', m: 'Müşteri geri bildirimlerini iyileştirme fırsatı olarak kullanır.' }],
    gelisim: { y70: 'Son üç ayın müşteri şikâyetlerini ekibinle incele; en sık iki nedene kalıcı çözüm üret.',
               y20: 'Müşteri memnuniyeti yüksek bir şubenin/birimin yöneticisini bir gün gözlemle.',
               y10: 'Müşteri deneyimi ve şikâyet yönetimi eğitimi (marka eğitimleri dahil).' } },
  { k: 'mu', ad: 'Mesleki Uzmanlık', eksen: 'Teknik',
    tanim: 'İşinde doğru bilgi verir, marka ve şirket standartlarını uygular, bilgisini ekibine aktarır.',
    maddeler: [
      { k: 'mu1', m: 'İşiyle ilgili sorularda doğru ve güvenilir bilgi verir.' },
      { k: 'mu2', m: 'Marka ve şirket standartlarını işinde uygular.' },
      { k: 'mu3', m: 'Bilgisini ve deneyimini ekibine aktarır.' },
      { k: 'mu4', m: 'Sektördeki ve markadaki yenilikleri takip eder.' }],
    gelisim: { y70: 'Ekibine ayda bir kısa “bilgi paylaşım” oturumu yap; konu başlıklarını ekip belirlesin.',
               y20: 'Marka bölge sorumlusu ya da distribütör eğitmeniyle düzenli görüş.',
               y10: 'Markanın güncel teknik ve süreç eğitimleri.' } }
];
export const MADDELER = YETKINLIKLER.flatMap((y) => y.maddeler.map((x) => Object.assign({ y: y.k }, x)));
export const MADDE_ANAHTARLARI = MADDELER.map((x) => x.k);
export const MADDE = Object.fromEntries(MADDELER.map((x) => [x.k, x]));
export const YETKINLIK = Object.fromEntries(YETKINLIKLER.map((y) => [y.k, y]));

export const ACIK_UCLU = [
  { k: 'devam', ad: 'Sürdürmeli', soru: 'Bu kişinin en güçlü yönü nedir? Neyi aynen sürdürmeli?', ozSoru: 'En güçlü yönünüz nedir? Neyi aynen sürdürmelisiniz?' },
  { k: 'basla', ad: 'Başlamalı / geliştirmeli', soru: 'Daha etkili olması için neye başlamalı ya da neyi geliştirmeli?', ozSoru: 'Daha etkili olmak için neye başlamalı ya da neyi geliştirmelisiniz?' },
  { k: 'birak', ad: 'Bırakmalı / azaltmalı', soru: 'Neyi bırakmalı ya da azaltmalı?', ozSoru: 'Neyi bırakmalı ya da azaltmalısınız?' }
];
export const ACIK_SINIR = 1000;

/* ---------------------------------------------------------------- kural sabitleri (KURAL_SETI ile birebir) */
export const KURAL = {
  ANONIM_ESIK: 3,             /* anonim grup ve madde için en az yanıt */
  RAPOR_MIN: 3,               /* rapor için kendisi ve yönetici DIŞINDA en az geçerli yanıt */
  KURUM_MIN: 5,               /* kurum raporu ve alt kırılımlar için en az katılımcı */
  TOPLAM_MIN: 8, TOPLAM_MAX: 15,   /* kendisi hariç değerlendirici sayısı */
  YUK_SINIRI: 6,              /* bir kişiye düşen en fazla anket (kendi öz değerlendirmesi hariç) */
  BIRLIKTE_AY: 3,             /* değerlendirici en az 3 aydır birlikte çalışıyor olmalı */
  GECERLI_ORAN: 0.5,          /* yanıtın geçerli olması için puanlanan madde oranı (gözlemlemedim hariç) */
  FARK_ESIK: 0.5,             /* kör nokta / gizli güçlü yön için kendisi ↔ diğerleri farkı */
  LISTE_BOY: 5,               /* en yüksek / en düşük / kör nokta listeleri */
  UYUM: { yuksek: 0.6, orta: 1.0 },   /* standart sapma: ≤0,6 yüksek · ≤1,0 orta · üstü düşük (görüş ayrılığı) */
  ANKET_GUN: 14, UZATMA_GUN: 7, HATIRLATMA_GUN: [3, 7, 12],
  ADAY_GUN: 7, ONAY_GUN: 3, RAPOR_GUN: 7, GORUSME_GUN: 14, PLAN_GUN: 30, TAKIP_GUN: [90, 180],
  TEKRAR_AY: 12, HAM_IMHA_GUN: 30, SAKLAMA_AY: 24, KATILIM_HEDEF: 0.8,
  PLAN_ALAN_MAX: 3
};

/* ---------------------------------------------------------------- süreç (dönem aşamaları) */
export const ASAMALAR = [
  { k: 'hazirlik', ad: 'Hazırlık', sure: '1–2 hafta', kim: 'İK',
    yapilir: 'Dönem açılır, kapsam (katılımcılar) ve yöneticileri belirlenir, üst yönetim duyurusu ve bilgilendirme yapılır.' },
  { k: 'aday', ad: 'Değerlendirici seçimi', sure: '7 gün + yönetici onayı 3 iş günü', kim: 'Katılımcı → yöneticisi → İK',
    yapilir: 'İK listeyi organizasyon verisinden önerir; katılımcı düzenleyip yöneticisine gönderir; yönetici onaylar ya da düzeltme ister; İK kurallara göre kesinleştirir.' },
  { k: 'anket', ad: 'Anket', sure: '14 gün (+7 gün uzatma)', kim: 'Değerlendiriciler',
    yapilir: 'Kişiye özel tek kullanımlık bağlantılar gönderilir (e-posta, WhatsApp ya da basılı QR kart). 3., 7. ve 12. günlerde hatırlatma; İK eşikleri izler.' },
  { k: 'rapor', ad: 'Raporlama', sure: '7 gün', kim: 'İK',
    yapilir: 'Raporlar hesaplanır, açık uçlu yorumlar kimlik ele vermeyecek biçimde denetlenir, kurum raporu hazırlanır.' },
  { k: 'gelisim', ad: 'Geri bildirim ve gelişim', sure: 'Görüşme 14 gün · plan 30 gün içinde', kim: 'İK + katılımcı + yöneticisi',
    yapilir: 'Rapor birebir görüşmede birlikte okunur ve sonra kişiye açılır. Kişi 30 gün içinde gelişim planını yazar, yöneticisi onaylar, kişi ekibine teşekkür edip taahhüdünü paylaşır.' },
  { k: 'kapandi', ad: 'Takip ve kapanış', sure: '3. ve 6. ay', kim: 'Katılımcı + yöneticisi',
    yapilir: '3. ve 6. ayda ilerleme notu girilir; ham yanıtlar en geç 30 gün içinde imha edilir; 12 ay sonra aynı sorularla yeniden ölçülür.' }
];
export const ASAMA_SIRA = ASAMALAR.map((a) => a.k);

/* ---------------------------------------------------------------- kaynaklar (yalnız gerçekten okunup doğrulanan) */
export const KAYNAKLAR = {
  ccl_sayi: { ad: 'How many raters should I add?', kurum: 'Center for Creative Leadership (CCL)', url: 'https://resources.ccl.org/kb/how-many-raters-should-i-add/' },
  ccl_durum: { ad: 'Why can’t I see if a specific rater has returned a survey?', kurum: 'CCL', url: 'https://resources.ccl.org/kb/why-cant-i-see-if-a-specific-rater-has-returned-a-survey/' },
  ccl_anonim: { ad: 'Is rater feedback anonymous?', kurum: 'CCL', url: 'https://resources.ccl.org/kb/is-rater-feedback-anonymous/' },
  ccl_bench: { ad: 'Benchmarks for Managers – Scoring Rules Matrix', kurum: 'CCL', url: 'https://resources.ccl.org/?p=794' },
  ccl_702010: { ad: 'What’s the 70-20-10 Framework?', kurum: 'CCL', url: 'https://www.ccl.org/articles/leading-effectively-articles/70-20-10-rule/' },
  ccl_360: { ad: '360 Assessment (makale)', kurum: 'CCL', url: 'https://www.ccl.org/articles/leadership-tools/360-assessment/' },
  zf_el: { ad: 'The Extraordinary Leader 360', kurum: 'Zenger Folkman', url: 'https://zengerfolkman.com/solutions/360-degree-feedback-experiences/extraordinary-leader/' },
  zf_guc: { ad: 'Developing Strengths or Weaknesses (white paper, 2019)', kurum: 'Zenger Folkman', url: 'https://zengerfolkman.com/wp-content/uploads/2019/04/White-Paper_-Developing-Strengths-or-Weaknesses.pdf' },
  zf_12: { ad: 'The 12 Components of the Best 360 Degree Assessments', kurum: 'Zenger Folkman', url: 'https://zengerfolkman.com/wp-content/uploads/2021/04/The-12-Components-of-the-Best-360-Degree-Assessments-040221.pdf' },
  kf_kor: { ad: 'Self-awareness and company financial performance (basın bülteni)', kurum: 'Korn Ferry Institute', url: 'https://www.kornferry.com/press/korn-ferry-institute-study-shows-link-between-self-awareness-and-company-financial-performance' },
  kf_ornek: { ad: 'KF360 örnek rapor', kurum: 'Korn Ferry (UC Berkeley HR yayını)', url: 'https://hr.berkeley.edu/sites/default/files/kf360_sample_report.pdf' },
  ddi: { ad: 'All Your 360 Degree Feedback Process Questions Answered', kurum: 'DDI', url: 'https://ddiworld.com/blog/all-your-360-degree-feedback-process-questions-answered' },
  google: { ad: 're:Work — Managers give feedback to managers (Upward Feedback)', kurum: 'Google', url: 'https://rework.withgoogle.com/en/guides/managers-give-feedback-to-managers' },
  google_qz: { ad: 'Google çalışanları yöneticilerini 13 soruyla değerlendiriyor', kurum: 'Quartz', url: 'https://qz.com/1058760/manager-feedback-at-google-employees-are-asked-13-questions-about-their-bosses-as-part-of-a-semi-annual-review-goog-googl' },
  qualtrics: { ad: '360 degree feedback: what it is and how to run it', kurum: 'Qualtrics', url: 'https://www.qualtrics.com/en-gb/articles/employee-experience/360-degree-feedback' },
  shrm_gel: { ad: '360-degree feedback: a powerful leadership development tool', kurum: 'SHRM', url: 'https://www.shrm.org/topics-tools/news/organizational-employee-development/360-degree-feedback-powerful-leadership-development-tool' },
  shrm_ucret: { ad: 'Assess the pros and cons of 360-degree performance appraisal', kurum: 'SHRM', url: 'https://shrm.org/topics-tools/news/employee-relations/assess-pros-cons-360-degree-performance-appraisal' },
  cultureamp: { ad: 'Effectiveness 360 FAQ for employees', kurum: 'Culture Amp', url: 'https://support.cultureamp.com/en/articles/7048501-effectiveness-360-faq-for-employees' },
  uw: { ad: '360 feedback — selecting raters', kurum: 'University of Washington HR (POD)', url: 'https://hr.uw.edu/pod/?p=7212' },
  decisionwise: { ad: 'How to select 360 degree feedback raters', kurum: 'DecisionWise', url: 'https://decisionwise.com/resources/articles/how-to-select-360-degree-feedback-raters/' },
  spidergap: { ad: 'Avoid rater fatigue', kurum: 'Spidergap', url: 'https://docs.spidergap.com/avoid-rater-fatigue' },
  kluger: { ad: 'The effects of feedback interventions on performance (Psychological Bulletin, 1996)', kurum: 'Kluger & DeNisi', url: 'https://cris.huji.ac.il/en/publications/the-effects-of-feedback-interventions-on-performance-a-historical/' },
  smither: { ad: 'Does performance improve following multisource feedback? (Personnel Psychology, 2005)', kurum: 'Smither, London & Reilly', url: 'https://leeds-faculty.colorado.edu/dahe7472/Smither%20performance.pdf' },
  goldsmith: { ad: 'Leadership Is a Contact Sport: The “Follow-up Factor” (strategy+business, 2004)', kurum: 'Goldsmith & Morgan', url: 'https://www.strategy-business.com/article/04307' },
  bracken: { ad: 'The Evolution and Devolution of 360° Feedback (IOP, 2016)', kurum: 'Bracken, Rose & Church', url: 'https://doi.org/10.1017/iop.2016.93' },
  turkcell: { ad: 'Turkcell lider yönetici yetiştirme programı (Electronic Journal of Vocational Colleges, 2013)', kurum: 'DergiPark', url: 'https://dergipark.org.tr/tr/download/article-file/62554' },
  turkcell_hr: { ad: 'Eğitimciler Zirve’de Buluştu (Turkcell lider gelişim programı sunumu)', kurum: 'HR Dergi', url: 'https://hrdergi.com/egitimciler-zirve-de-bulustu' },
  garanti: { ad: '2025 Entegre Faaliyet Raporu (performans ve 360° geri bildirim)', kurum: 'Garanti BBVA', url: 'https://www.garantibbvainvestorrelations.com/tr/images/pdf/GarantiBBVA-2025-Entegre-Faaliyet-Raporu.pdf' },
  sayistay: { ad: '360 derece performans değerlendirme — Osmangazi Belediyesi örneği (Sayıştay Dergisi)', kurum: 'Sayıştay', url: 'https://www.sayistay.gov.tr/files/5784_M3.pdf' },
  otomotiv: { ad: 'Türk otomotiv sektöründe yetkinlik bazlı performans yönetimi (akademik çalışma)', kurum: 'DergiPark', url: 'https://dergipark.org.tr/en/download/article-file/98200' },
  shl_tr: { ad: '360 Geri Bildirim — Türkçe örnek rapor (Performans ve Potansiyel)', kurum: 'SHL', url: 'https://service.shl.com/docs/MFS_Sample_Report_PandPwithDevTips_TUR.pdf' },
  eilead: { ad: 'EILEAD 360° envanteri', kurum: 'Assessment Systems (Türkiye)', url: 'https://www.assessment.com.tr/tr/envanterler/360-derece/eilead-360' },
  kvkk_404: { ad: 'Kurul Kararı 2020/404 (çalışandan alınan genel “battaniye” rıza)', kurum: 'KVKK', url: 'https://www.kvkk.gov.tr/Icerik/6913/2020-404' },
  kvkk_1258: { ad: 'Kurul Kararı 2021/1258 (aydınlatma ve açık rızanın ayrı yapılması)', kurum: 'KVKK', url: 'https://www.kvkk.gov.tr/Icerik/7286/2021-1258' },
  kvkk_imha: { ad: 'Kişisel Veri Saklama ve İmha Politikası', kurum: 'KVKK', url: 'https://www.kvkk.gov.tr/Icerik/5386/KVKK-KISISEL-VERI-SAKLAMA-ve-IMHA-POLITIKASI' },
  rehber: { ad: '360 Derece Değerlendirme Rehberi (11.11.2026, şirket içi çalışma notu)', kurum: 'İnciroğlu Otomotiv İK', url: '' }
};

/* ---------------------------------------------------------------- KURAL SETİ (modülün uyguladığı kurallar) */
export const KURAL_SETI = [
  { no: 1, bolum: 'Amaç', baslik: 'Yalnız gelişim amaçlı',
    kural: '360 sonuçları prim, ücret artışı, terfi, disiplin ya da fesih kararlarında kullanılmaz; rapor kişinin gelişimi içindir. Bu, anketin ilk ekranında değerlendiricilere de yazılı olarak söylenir.',
    neden: 'Karar amaçlı kullanımda puanlar şişer, kayırma ve “anlaşmalı puan” başlar. Google upward feedback’i açıkça yalnız gelişim amaçlı tutar; SHRM ve Qualtrics ücret ve terfiden ayırmayı önerir. Anonim ve öznel puanlar 4857 m.18’in aradığı objektif ölçütü tek başına karşılamaz.',
    kaynak: ['google_qz', 'shrm_ucret', 'qualtrics', 'rehber'] },
  { no: 2, bolum: 'Kapsam', baslik: 'İlk tur: müdür ve direktörler',
    kural: 'İlk dönemde ekip yöneten müdür ve direktörler değerlendirilir; şef/sorumlular ikinci turda eklenir. Deneme süresindeki ya da ayrılış sürecindeki yönetici kapsama alınmaz.',
    neden: 'Önce liderlik davranışı en çok etkileyen kademe; süreç oturduktan sonra yaygınlaştırma. Rehberdeki şirket rakamlarıyla ilk tur yaklaşık 25–35 kişi, 250–350 anket eder.',
    kaynak: ['rehber'] },
  { no: 3, bolum: 'Değerlendiriciler', baslik: 'Grup ve sayılar',
    kural: 'Kendisi 1 (zorunlu) · Yönetici 1 (zorunlu) · Ekip üyeleri en az 3, en çok 8 · Eş düzey en az 3, en çok 6 · Diğer/iç müşteri en çok 4. Kendisi hariç toplam 8–15 değerlendirici.',
    neden: 'Uygulamada 4–8 ile 7–15 arası önerilir (Spidergap, DecisionWise); University of Washington en az 4 ast ve 3 çalışma arkadaşı ister. Eşik 3 yanıt olduğundan her anonim grupta eşikten fazla kişi davet edilir.',
    kaynak: ['spidergap', 'decisionwise', 'uw', 'ccl_sayi'] },
  { no: 4, bolum: 'Değerlendiriciler', baslik: 'Eşikten fazla davet',
    kural: 'Ekip üyeleri ve eş düzey gruplarına mümkünse en az 4–5 kişi davet edilir (eşik 3 yanıttır). Ekibi 3 kişiden küçük yöneticide ekip üyeleri ayrı grup olarak raporlanmaz (Kural 9).',
    neden: 'Herkes yanıt vermez; “3 yanıt gerekiyorsa 5 kişi davet et” önerisi ve UW’nin “en azdan fazlasını seçin” uyarısı.',
    kaynak: ['uw', 'ccl_sayi'] },
  { no: 5, bolum: 'Değerlendiriciler', baslik: 'Kim değerlendirebilir?',
    kural: 'Değerlendirici kişiyle en az 3 aydır birlikte çalışıyor olmalı. Stajyer, deneme süresindeki ve ayrılış sürecindeki çalışan davet edilmez. Aile bağı ya da çıkar çatışması olan kişi değerlendirmez. Kişi kendi listesinde yer almaz.',
    neden: 'Davranışı gözlemleyecek kadar süre ve tarafsızlık; kısa süreli ya da tek projelik tanışıklık önerilmez (DecisionWise).',
    kaynak: ['decisionwise'] },
  { no: 6, bolum: 'Değerlendiriciler', baslik: 'Kişi başına anket sınırı',
    kural: 'Bir kişiye kendi öz değerlendirmesi hariç en fazla 6 anket düşer. Sınırı aşan değerlendirici için katılımcıdan başka bir isim istenir.',
    neden: 'Anket yorgunluğu özensiz cevap üretir; Spidergap 10 talebi uyarı eşiği sayar, rehberimiz 5–6 önerir.',
    kaynak: ['spidergap', 'rehber'] },
  { no: 7, bolum: 'Değerlendiriciler', baslik: 'Seçim akışı: kişi önerir → yönetici onaylar → İK kesinleştirir',
    kural: 'İK organizasyon verisinden öneri listesini hazırlar. Katılımcı listeyi düzenleyip yöneticisine gönderir; yönetici onaylar ya da gerekçe yazarak düzeltme ister. İK kurallara uygunluğu denetleyip listeyi kesinleştirir. Süre dolarsa İK listeyi kendisi tamamlar.',
    neden: 'Kişinin sahiplenmesi ile “yalnız sevdiklerini seçme” riskinin dengesi: önerilen hibrit model (DecisionWise). DDI, değerlendiricileri kişinin kendisinin davet etmesinin yanıt oranını artırdığını belirtir.',
    kaynak: ['decisionwise', 'ddi'] },
  { no: 8, bolum: 'Anonimlik', baslik: 'Eşik: en az 3 yanıt',
    kural: 'Ekip üyeleri, eş düzey ve diğer grupları en az 3 yanıt varsa ayrı gösterilir. Madde bazında da bir grubun ortalaması en az 3 geçerli (gözlemlemedim olmayan) yanıtla gösterilir. Yöneticinin puanı tek kişi olduğu için ayrı ve açık gösterilir; yönetici bunu ankette bilir.',
    neden: 'Google raporu en az 3 yanıtla üretir; CCL anonimliği korumak için grup bazında asgari sayı ister ve yönetici kategorisini tek başına gösterir; 3 kişi, tek yanıtın tahmin edilemediği en küçük grup olarak kabul edilir.',
    kaynak: ['google', 'ccl_anonim', 'ccl_sayi'] },
  { no: 9, bolum: 'Anonimlik', baslik: 'Birleştirme ve çıkarma koruması',
    kural: 'Eşiğin altında kalan gruplar birleştirilir; birleşik grup da 3’ün altındaysa en büyük gruba katılır. Hiçbir durumda toplamdan çıkarma yaparak 3’ten az kişinin ortalaması hesaplanamaz. “Tüm değerlendiriciler” madde ortalaması da yönetici dışında en az 3 geçerli yanıt ister.',
    neden: 'UW eşik altı grubu toplamın içinde tutup ayrı göstermez; Medallia rapor ve grup için ayrı asgari ayarı kullanır. Çıkarma koruması bunun kurumsal uygulamasıdır.',
    kaynak: ['uw', 'cultureamp'] },
  { no: 10, bolum: 'Anonimlik', baslik: 'Rapor için asgari yanıt',
    kural: 'Kendisi ve yöneticisi dışında en az 3 geçerli yanıt yoksa rapor üretilmez; İK süreyi uzatır ya da yeni değerlendirici ekler.',
    neden: 'CCL Benchmarks for Managers “tüm değerlendiriciler” puanı için en az 4 değerlendirici ister (yönetici dahil). Bizim kuralımız: yönetici + en az 3.',
    kaynak: ['ccl_bench'] },
  { no: 11, bolum: 'Anonimlik', baslik: 'Kimin yanıt verdiği gösterilmez',
    kural: 'Katılımcı yanıt durumunu yalnız grup bazında (ör. “Ekip üyeleri 4/5”) görür; kimin yanıtladığını görmez. Kişi bazındaki durum yalnız 360 yöneticisinin (İK) hatırlatma ekranındadır; hiçbir ekranda kimin ne puan verdiği gösterilmez.',
    neden: 'CCL, anonimliği korumak için dönüş durumunu kişi adıyla değil değerlendirici grubu bazında gösterir.',
    kaynak: ['ccl_durum'] },
  { no: 12, bolum: 'Anonimlik', baslik: 'Açık uçlu yorumlar',
    kural: 'Yorumlar yönetici yorumu dışında grup etiketi olmadan ve karışık sırayla gösterilir. Yayından önce İK, kimliği ele veren ifadeleri ve özel nitelikli kişisel veriyi (sağlık, din, sendika vb.) maskeler; anlamı değiştirmez. Sistem kişi adı ve hassas kelime geçen yorumları otomatik işaretler.',
    neden: 'Uygulamada yorumların rastgele sırayla raporlanması önerilir; Culture Amp küçük gruplarda yorumun dolaylı olarak kişiye bağlanabileceğini uyarır. KVKK açısından özel nitelikli veri ayıklanmalıdır.',
    kaynak: ['ddi', 'cultureamp', 'rehber'] },
  { no: 13, bolum: 'Anket', baslik: 'Ölçek ve sorular',
    kural: '9 yetkinlik × 4 davranış maddesi (36) + 3 açık uçlu soru (sürdür · başla · bırak). Ölçek 5’li davranış sıklığı (Hiçbir zaman → Her zaman) ve “Gözlemleme fırsatım olmadı”. Her madde tek bir gözlenebilir davranıştır. Yanıtın geçerli olması için maddelerin en az yarısı puanlanmalıdır; yeterli gözlemi olmayan “Bu kişiyi değerlendiremiyorum” der.',
    neden: 'Qualtrics 30–40 madde ve 8–10 yetkinlik önerir; davranışsal sıklık ölçeği ve “gözlemlemedim” seçeneği zorla puan vermeyi önler.',
    kaynak: ['qualtrics', 'zf_12', 'rehber'] },
  { no: 14, bolum: 'Anket', baslik: 'Süre ve hatırlatma',
    kural: 'Anket 14 gün açıktır; gerekirse 7 gün uzatılır. Bekleyenlere 3., 7. ve 12. günde hatırlatma gider. Süre bitince bağlantılar kendiliğinden kapanır.',
    neden: 'DDI üç haftalık pencere ve sık ilerleme takibi önerir; rehberimiz 2–3 hafta öngörür.',
    kaynak: ['ddi', 'rehber'] },
  { no: 15, bolum: 'Anket', baslik: 'Katılım hedefi',
    kural: 'Genel yanıt oranı hedefi %80. Her katılımcının her anonim grubunda eşik (3) sağlanmalıdır; sağlanmayan grup İK ekranında kırmızıyla işaretlenir.',
    neden: 'Rehberdeki hedef; düşük katılım hem raporu hem anonimliği zayıflatır.',
    kaynak: ['rehber'] },
  { no: 16, bolum: 'Rapor', baslik: 'Raporun içeriği',
    kural: 'Rapor: katılım özeti, yetkinlik bazında kendisi ↔ yönetici ↔ gruplar ↔ tüm değerlendiriciler, en yüksek ve en düşük 5 davranış, kör noktalar (kendi puanı diğerlerinden ≥0,5 yüksek), gizli güçlü yönler (≥0,5 düşük), görüş birliği, açık uçlu yorumlar, varsa kurum ortalaması ve önceki dönemle kıyas, 70-20-10 gelişim önerileri.',
    neden: 'Korn Ferry ve Zenger Folkman raporlarının ortak iskeleti: kendisi ↔ diğerleri, en güçlü/en zayıf beceri, görüş birliği, norm. Korn Ferry yöneticilerin %79’unda en az bir kör nokta bulur.',
    kaynak: ['kf_ornek', 'kf_kor', 'zf_el'] },
  { no: 17, bolum: 'Rapor', baslik: 'Güçlü yönden başla',
    kural: 'Rapor ve görüşme önce güçlü yönlerle başlar; gelişim planı 1–3 alanla sınırlıdır ve en az biri bir güçlü yönü daha da büyütmeye ayrılabilir. Ciddi bir zayıflık (ör. güven, adalet) varsa önce o ele alınır.',
    neden: 'Zenger Folkman: liderleri farklı kılan birkaç belirgin güçlü yöndür; ancak liderlerin yaklaşık üçte birinde önce belirgin zayıflığın düzeltilmesi gerekir.',
    kaynak: ['zf_guc'] },
  { no: 18, bolum: 'Rapor', baslik: 'Rapor kişinindir; görüşmede teslim edilir',
    kural: 'Rapor kişiye habersizce açılmaz: İK 14 gün içinde 60–90 dakikalık birebir geri bildirim görüşmesi yapar ve raporu görüşmede yayınlar. Kişinin yöneticisi raporu görmez; yalnız kişinin paylaştığı gelişim planını görür.',
    neden: 'Kluger & DeNisi: geri bildirim müdahalelerinin üçte birinden fazlası performansı düşürür; kolaylaştırıcı eşliğinde davranışa odaklanan görüşme bu riski azaltır. CCL’de 360 geri bildirimine koçluk hemen her programın parçasıdır.',
    kaynak: ['kluger', 'ccl_360'] },
  { no: 19, bolum: 'Gelişim', baslik: 'Gelişim planı 30 gün içinde',
    kural: 'Kişi görüşmeden sonra 30 gün içinde 1–3 alanlı gelişim planı yazar: hedef davranış, 70-20-10 eylemleri (iş içinde deneyim · ilişki/mentor · eğitim), başarı ölçütü, tarih. Yöneticisi onaylar ya da düzeltme ister.',
    neden: 'Smither ve arkadaşları (24 boylamsal çalışma): gelişim ortalamada küçüktür; hedef koyan ve eyleme geçenlerde belirgindir. CCL: hedef ve gelişim planı ölçüm kadar önemlidir; 70-20-10 çerçevesi.',
    kaynak: ['smither', 'ccl_702010', 'ccl_360'] },
  { no: 20, bolum: 'Gelişim', baslik: 'Ekibe dönüş ve takip',
    kural: 'Kişi değerlendiricilerine teşekkür eder ve 1–2 taahhüdünü paylaşır. 3. ve 6. ayda kısa ilerleme notu girilir (kişi ve yöneticisi).',
    neden: 'Goldsmith & Morgan (8 şirket, 86.000+ yanıt): önceliklerini çalışma arkadaşlarıyla konuşan ve düzenli takip eden liderler belirgin biçimde gelişti; fark yaratan değişken takipti.',
    kaynak: ['goldsmith'] },
  { no: 21, bolum: 'Sıklık', baslik: 'Her 12 ayda bir',
    kural: 'Tam 360 her 12 ayda bir (Ocak–Şubat) yapılır; aynı sorularla ölçülür ve önceki dönemle kıyaslanır. Arada gelişim, birebir görüşmeler ve 3./6. ay takibiyle sürer.',
    neden: 'Qualtrics 12–24 ay önerir ve arada düzenli takip ister; SHRM yalnız yıllık döngünün yetmeyeceğini vurgular; Google yöneticiler için yılda iki kez kısa anket kullanır.',
    kaynak: ['qualtrics', 'shrm_gel', 'google'] },
  { no: 22, bolum: 'Kurum raporu', baslik: 'En az 5 katılımcı',
    kural: 'Kurum raporu (isimsiz, toplu) en az 5 katılımcı varsa üretilir; birim kırılımı da en az 5 katılımcıyla gösterilir. Kurum raporu direktörlere ve İK’ya açılır; kişi adı içermez.',
    neden: 'Küçük kırılımda kişiler tanınır; eğitim bütçesi ve ortak gelişim alanları için toplu görünüm yeterlidir.',
    kaynak: ['rehber'] },
  { no: 23, bolum: 'KVKK', baslik: 'Erişim, saklama ve imha',
    kural: 'Ham yanıtlara yalnız 360 yöneticisi (İK) sistemsel olarak erişir ve bunları hiçbir ekranda kişi bazında göstermez. Raporlar yayınlandıktan sonra en geç 30 gün içinde ham yanıtlar imha edilir; geriye yalnız toplu raporlar kalır. Raporlar ve gelişim planları iki ölçüm dönemi (24 ay) saklanır, sonra silinir. Çalışan aydınlatma metni bu işleme amacını içermelidir.',
    neden: 'KVKK: mevzuatta süre yoksa makul süre belirlenip sonunda silme/anonimleştirme; geniş kapsamlı “battaniye rıza” yetersizdir; aydınlatma ile açık rıza ayrı yapılır.',
    kaynak: ['kvkk_imha', 'kvkk_404', 'kvkk_1258', 'rehber'] },
  { no: 24, bolum: 'İletişim', baslik: 'Duyuru, eğitim ve zamanlama',
    kural: 'Süreç üst yönetim mesajıyla duyurulur; değerlendiricilere anketin başında adil puanlama notu gösterilir (yakın geçmiş, tek olay, herkese aynı puan, merkeze kaçma). Yıl sonu kapanışı, bayram ve Yetenek Havuzu turu ile çakıştırılmaz.',
    neden: 'SHRM: ilk adım amacı yöneticilere anlatmak ve beklentiyi hazırlamaktır. Sayıştay çalışması: nesnellik ve anonimlik güvencesi başarının koşuludur.',
    kaynak: ['shrm_gel', 'sayistay', 'rehber'] }
];

/* ---------------------------------------------------------------- araştırma notları (Yöntem ve Kurallar sekmesi) */
export const ARASTIRMA = [
  { bolum: 'Uluslararası uygulayıcılar ve sağlayıcılar', maddeler: [
    { baslik: 'Center for Creative Leadership (CCL) — Benchmarks, Skillscope',
      metin: 'Her değerlendirici grubu için asgari ve önerilen yanıt sayısı tanımlar; anonimliği korumak için dönüş durumu kişi adıyla değil grup bazında gösterilir; yönetici kategorisi tek başına görünür. Benchmarks for Managers’da “tüm değerlendiriciler” puanı için en az 4 değerlendirici gerekir. 360 geri bildirimine koçluk neredeyse tüm programların parçasıdır; hedef ve gelişim planı ölçüm kadar önemli sayılır; gelişim 70-20-10 çerçevesiyle (deneyim · ilişki · eğitim) planlanır.',
      kaynak: ['ccl_sayi', 'ccl_durum', 'ccl_anonim', 'ccl_bench', 'ccl_360', 'ccl_702010'] },
    { baslik: 'Zenger Folkman — The Extraordinary Leader',
      metin: '16 ayırt edici yetkinlik; rapor kendisi ↔ toplam diğerleri karşılaştırması ve %75/%90 dilim normlarıyla kıyas içerir. Araştırmaları liderleri farklı kılanın birkaç belirgin güçlü yön (4–5) olduğunu, ancak liderlerin yaklaşık üçte birinde önce belirgin zayıflığın düzeltilmesi gerektiğini söyler; insanlar ne güçlü ne zayıf yönlerini doğru algılar.',
      kaynak: ['zf_el', 'zf_guc', 'zf_12'] },
    { baslik: 'Korn Ferry — KF360 (eski adı VOICES)',
      metin: 'Rapor kendi puanı ile diğerlerinin toplamını karşılaştırır; en yüksek beceri, en önemli beceri, aşırı kullanım riski ve değerlendiriciler arası görüş birliği bölümleri vardır. Kör nokta: kişinin güçlü saydığı ama çevresinin zayıf gördüğü beceri; gizli güçlü yön tersidir. Yöneticilerin %79’unda en az bir kör nokta, %40’ında en az bir gizli güçlü yön bulunur; finansal performansı zayıf şirketlerin çalışanlarında %20 daha fazla kör nokta görülmüştür (486 halka açık şirket).',
      kaynak: ['kf_ornek', 'kf_kor'] },
    { baslik: 'DDI',
      metin: 'Üç haftalık anket penceresi ve yöneticiye sık ilerleme bilgisi önerir; değerlendiricileri kişinin kendisinin davet etmesi yanıt oranını artırır. Liderlere tek yoruma takılmadan değerlendiriciler arasındaki ortak örüntüye bakmaları öğretilir.',
      kaynak: ['ddi'] },
    { baslik: 'Google — Project Oxygen ve Upward Feedback Survey',
      metin: 'Çalışanlar yöneticilerini yılda iki kez gizli bir ankette değerlendirir; yönetici en az 3 yanıt gelirse anonim ve toplu raporunu alır. Sonuç tamamen gelişim amaçlıdır ve performans ya da ücret değerlendirmesinde doğrudan kullanılmaz. Eşik küçük ekiplerin de yararlanması için 3’e indirilmiştir.',
      kaynak: ['google', 'google_qz'] },
    { baslik: 'Qualtrics, Culture Amp ve SHRM (platform ve meslek kuruluşu)',
      metin: 'Qualtrics: 360 bir gelişim aracıdır, ücret ve terfi kararlarından ayrı tutulmalı ve bu her iletişimde söylenmelidir; 30–40 madde ve 8–10 yetkinlik; 12–24 ayda bir, arada düzenli takip. Culture Amp: yorumlar değerlendirici türüne göre gruplanır; küçük grupta yanıt dolaylı olarak kişiye bağlanabilir. SHRM: 360 sık sık performans yönetimi aracı olarak yanlış kullanılır; ücrete bağlamak dikkatle düşünülmelidir; ilk adım amacı yöneticilere anlatmaktır.',
      kaynak: ['qualtrics', 'cultureamp', 'shrm_gel', 'shrm_ucret'] },
    { baslik: 'Değerlendirici seçimi ve yük (DecisionWise, Spidergap, University of Washington)',
      metin: 'En dengeli model: kişi önerir, yöneticisi gözden geçirip birkaç isim ekler ya da değiştirir. 4–8 ya da 7–15 değerlendirici; bir kişiye 10’dan fazla talep düşerse alternatif isim istenir; en çok 35 puanlama sorusu ve 2–3 açık uçlu soru. UW en az 4 ast ve 3 çalışma arkadaşı ister, eşik sağlanmazsa grup ayrı gösterilmez ama toplamda kalır.',
      kaynak: ['decisionwise', 'spidergap', 'uw'] }
  ] },
  { bolum: 'Akademik bulgular', maddeler: [
    { baslik: 'Kluger & DeNisi (1996) — geri bildirim her zaman işe yaramaz',
      metin: '607 etki büyüklüğü, 23.663 gözlem: geri bildirim ortalamada performansı orta düzeyde artırır (d = 0,41) ama müdahalelerin üçte birinden fazlası performansı düşürür. Çıkarım: geri bildirim kişiliğe değil davranışa odaklanmalı, eğitimli biriyle birlikte okunmalı ve hedefe bağlanmalıdır.',
      kaynak: ['kluger'] },
    { baslik: 'Smither, London & Reilly (2005) — 360 sonrası gelişim',
      metin: '24 boylamsal çalışmanın meta-analizi: puanlardaki gelişim genelde küçüktür; geniş çaplı büyük sıçrama beklenmemelidir. Gelişim; geri bildirim değişim gerektiğini gösterdiğinde, kişi geri bildirime olumlu yaklaştığında, değişimin mümkün olduğuna inandığında, hedef koyup eyleme geçtiğinde ortaya çıkar.',
      kaynak: ['smither'] },
    { baslik: 'Goldsmith & Morgan (2004) — takip faktörü',
      metin: '8 büyük şirket, 86.000’den fazla çalışma arkadaşı yanıtı: 360 sonrası önceliklerini çalışma arkadaşlarıyla konuşan ve düzenli takip eden liderler belirgin biçimde gelişti; fark yaratan değişken takipti. Katılımcılar 1–3 alan seçti, 3–15 ay sonra kısa anketle yeniden ölçüldü.',
      kaynak: ['goldsmith'] },
    { baslik: 'Bracken, Rose & Church (2016) — 360’ın tanımı ve evrimi',
      metin: '360 geri bildiriminin tarihçesini ve uygulama eğilimlerini özetleyip yeni bir tanım önerir; stratejik 360 yaklaşımı (kurumun yetkinlik modeline bağlı, tutarlı uygulanan, sonuçları izlenen süreç) için temel kaynaktır.',
      kaynak: ['bracken'] }
  ] },
  { bolum: 'Türkiye’den örnekler', maddeler: [
    { baslik: 'Turkcell — lider yönetici yetiştirme programı',
      metin: 'Adaylar gelişim merkezi, yetkinlik bazlı mülakat, 360 derece değerlendirme, kişilik envanterleri ve İngilizce seviye testinden geçer; ardından geri bildirim görüşmeleri ve gelişim planı toplantıları yapılır. 360 tek başına karar aracı değil, gelişim merkezinin bir bileşenidir.',
      kaynak: ['turkcell', 'turkcell_hr'] },
    { baslik: 'Garanti BBVA — performans ve 360° geri bildirim',
      metin: 'Entegre faaliyet raporuna göre performans değerlendirme ve 360° geri bildirim süreciyle hedefler, değerler, yetkinlikler ve gelişim potansiyeli değerlendirilir; sonuçlar ücret, kariyer ve gelişim için girdi olarak kullanılır. Bu, yıllardır oturmuş bir sistemde 360’ın karar girdisine dönüştüğü örnektir; ilk turda bizim için önerilen yalnız gelişim amaçlı kullanımdır (Kural 1).',
      kaynak: ['garanti'] },
    { baslik: 'Kamu ve akademik çalışmalar',
      metin: 'Sayıştay Dergisi’ndeki Osmangazi Belediyesi çalışması: nesnellik ve anonimlik sağlanırsa 360 başarıyla uygulanabilir. Türk otomotiv sektörü çalışması: yönetsel yetkinlikler tüm kademelerde önemli görülüyor ama performans değerlendirmesine yansıtılmıyor — 360 bu boşluğu doldurur.',
      kaynak: ['sayistay', 'otomotiv'] },
    { baslik: 'Türkiye’deki sağlayıcılar',
      metin: 'SHL Türkçe 360 raporu (performans ve potansiyel, gelişim önerileriyle) ve Assessment Systems’ın EILEAD 360° envanteri gibi yerelleştirilmiş araçlar vardır. Bu modül, firma teklifleri gelene kadar ya da onların yerine, aynı süreç kurallarını şirket içinde uygular.',
      kaynak: ['shl_tr', 'eilead'] }
  ] },
  { bolum: 'Hukuki çerçeve (KVKK ve iş hukuku)', maddeler: [
    { baslik: 'Kişisel veri',
      metin: 'Puanlar, yorumlar ve değerlendirici bilgisi kişisel veridir. Çalışan aydınlatma metninde “performans ve gelişim değerlendirmesi” işleme amacı yer almalıdır. Kurul kararlarına göre geniş kapsamlı genel rıza yetersizdir; aydınlatma ve açık rıza ayrı yapılır. Mevzuatta süre yoksa makul bir saklama süresi belirlenir ve sonunda silinir ya da anonimleştirilir.',
      kaynak: ['kvkk_404', 'kvkk_1258', 'kvkk_imha'] },
    { baslik: 'İş hukuku',
      metin: 'Performansa dayalı geçerli fesihte yargı objektif, ölçülebilir ve önceden bildirilmiş ölçüt ile savunma arar (4857 m.18–19). Anonim 360 puanları bu ölçütü tek başına karşılamaz; bu yüzden fesih ve disiplin gerekçesi yapılmaz. Uygulama herkese aynı kurallarla yapılır (m.5 eşit davranma).',
      kaynak: ['rehber'] }
  ] }
];

/* ---------------------------------------------------------------- değerlendiriciye adil puanlama notları + SSS */
export const PUANLAMA_IPUCLARI = [
  'Son 6–12 ayın genel davranışını düşünün; yalnız son haftaya ya da tek bir olaya göre puan vermeyin.',
  'Her maddeyi ayrı düşünün: kişiyi genel olarak sevmeniz ya da sevmemeniz her maddeye yansımasın.',
  'Herkese aynı puanı ya da hep ortayı vermeyin; gerçekten gördüğünüz sıklığı işaretleyin.',
  'Görmediğiniz bir davranışta “Gözlemleme fırsatım olmadı”yı seçin; tahmin etmeyin.',
  'Yorumlarda davranışı ve etkisini yazın (“toplantılarda sözü keserek…”); isim, sağlık, din gibi kişisel bilgi yazmayın.'
];
export const SSS = [
  { s: 'Kimin ne puan verdiğini kimse görebilir mi?', c: 'Hayır. Ekip üyeleri, eş düzey ve diğer gruplarının sonucu en az 3 yanıtla ve yalnız ortalama olarak gösterilir. Yalnız yöneticinin puanı tek kişi olduğu için ayrı görünür. Rapor hesaplandıktan sonra ham yanıtlar imha edilir.' },
  { s: 'Sonuçlar primimi, terfimi ya da işimi etkiler mi?', c: 'Hayır. 360 yalnız gelişim amaçlıdır; prim, ücret, terfi, disiplin ya da fesih kararlarında kullanılmaz.' },
  { s: 'Raporumu kim görür?', c: 'Raporu siz ve geri bildirim görüşmesini yapan İK uzmanı görür. Yöneticiniz raporu görmez; yalnız sizin yazdığınız gelişim planını görür ve onaylar.' },
  { s: 'Değerlendiricilerimi ben mi seçiyorum?', c: 'İK organizasyon verisinden bir öneri listesi hazırlar; siz düzenleyip yöneticinize gönderirsiniz. Yöneticiniz onaylar, İK kurallara uygunluğu denetleyip kesinleştirir.' },
  { s: 'Bir kişiyi yeterince tanımıyorum, ne yapmalıyım?', c: 'Ankette “Bu kişiyi değerlendiremiyorum” bağlantısını kullanın ya da tek tek maddelerde “Gözlemleme fırsatım olmadı”yı seçin. Maddelerin en az yarısını puanlayamıyorsanız anketi değerlendiremiyorum olarak kapatın.' },
  { s: 'Anket ne kadar sürer?', c: '36 kısa madde ve 3 isteğe bağlı açık uçlu soru; yaklaşık 10–15 dakika. Yanıtlarınız siz gönderene kadar yalnız kendi cihazınızda taslak olarak tutulur.' },
  { s: 'Bağlantıyı kaybettim ya da süre doldu.', c: 'İnsan Kaynakları ile görüşün; anket açıkken bağlantınız yeniden gönderilebilir. Gönderdiğiniz anket değiştirilemez.' }
];

/* ---------------------------------------------------------------- küçük yardımcılar */
export function anahtarUret() {
  const b = new Uint8Array(16);
  (globalThis.crypto || window.crypto).getRandomValues(b);
  return 'd_' + Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
export const anahtarGecerli = (t) => /^d_[0-9a-f]{32}$/.test(String(t || ''));
export function metinTemizle(s, n) {
  return String(s == null ? '' : s).replace(/[<>]/g, ' ').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, n || ACIK_SINIR);
}
export const ondalik = (n, h) => (n == null || !isFinite(n) ? '—' : Number(n).toFixed(h == null ? 2 : h).replace('.', ','));
export const isaretli = (n, h) => (n == null || !isFinite(n) ? '—' : (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(h == null ? 2 : h).replace('.', ','));
const ort = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
const sapma = (a) => { if (a.length < 2) return null; const m = ort(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / (a.length - 1)); };
const yuvarla = (n) => (n == null ? null : Math.round(n * 100) / 100);
const katla = (s) => String(s || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLocaleLowerCase('tr').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/\s+/g, ' ').trim();
export const adAnahtari = katla;

/** Yanıt geçerli mi? (kural: tüm maddeler 0–5, en az yarısı puanlı; açık uçlular metin) → '' ya da hata */
export function cevapDenetle(c) {
  if (!c || typeof c !== 'object' || !c.p || typeof c.p !== 'object') return 'yanıt yok';
  const k = Object.keys(c.p);
  if (k.length !== MADDE_ANAHTARLARI.length || MADDE_ANAHTARLARI.some((x) => !(x in c.p))) return 'madde listesi eksik';
  if (k.some((x) => !Number.isInteger(c.p[x]) || c.p[x] < 0 || c.p[x] > 5)) return 'puan aralığı';
  if (puanliSayi(c.p) < Math.ceil(MADDE_ANAHTARLARI.length * KURAL.GECERLI_ORAN)) return 'maddelerin en az yarısı puanlanmalı';
  for (const a of ACIK_UCLU) { const v = c[a.k]; if (typeof v !== 'string' || v.length > ACIK_SINIR || /[<>]/.test(v)) return 'açık uçlu: ' + a.k; }
  return '';
}
export const puanliSayi = (p) => MADDE_ANAHTARLARI.filter((x) => p && p[x] > 0).length;

/* ---------------------------------------------------------------- değerlendirici listesi denetimi (Kural 3–6) */
/** liste: [{ k, ad, grup, unvan, dept, giris? }] · ops: { katilimciAd, yuk: Map(adAnahtari → sayı, bu katılımcı DAHİL), bugun }
    → { sayilar:{grup:n}, toplam, sorunlar:[{ tur:'hata'|'uyari', metin }] } */
export function listeDenetle(liste, ops) {
  const o = ops || {};
  const L = Array.isArray(liste) ? liste : [];
  const sayilar = { yonetici: 0, ast: 0, esduzey: 0, diger: 0 };
  const sorunlar = [];
  const gor = new Map();
  L.forEach((x) => {
    if (!x || typeof x !== 'object' || typeof x.grup !== 'string' || !Object.prototype.hasOwnProperty.call(sayilar, x.grup)) { sorunlar.push({ tur: 'hata', metin: 'Listede geçersiz bir satır var (' + (x && x.grup === 'oz' ? 'öz değerlendirme listeye eklenmez' : 'grup tanımsız') + '); satırı silip yeniden ekleyin.' }); return; }
    if (!String(x.ad || '').trim()) { sorunlar.push({ tur: 'hata', metin: 'Listede adı boş bir satır var.' }); return; }
    sayilar[x.grup]++;
    const a = katla(x.ad);
    if (a && gor.has(a)) sorunlar.push({ tur: 'hata', metin: x.ad + ' listede iki kez var (' + GRUPLAR[gor.get(a)].ad + ' ve ' + GRUPLAR[x.grup].ad + ').' });
    gor.set(a, x.grup);
    if (o.katilimciAd && a === katla(o.katilimciAd)) sorunlar.push({ tur: 'hata', metin: 'Kişi kendi listesinde yer alamaz (öz değerlendirme ayrıca yapılır).' });
    if (/stajyer|stj\b|analist ogrenci|cirak/.test(katla(x.unvan))) sorunlar.push({ tur: 'hata', metin: x.ad + ': stajyer / öğrenci değerlendirici olamaz (Kural 5).' });
    if (x.giris && o.bugun) {
      const d = tarihCoz(x.giris);
      if (d && (o.bugun - d) / 864e5 < KURAL.BIRLIKTE_AY * 30) sorunlar.push({ tur: 'uyari', metin: x.ad + ': işe girişi 3 aydan kısa; birlikte çalışma süresi yetersiz olabilir (Kural 5).' });
    }
    if (o.yuk && a && (o.yuk.get(a) || 0) > KURAL.YUK_SINIRI) sorunlar.push({ tur: 'uyari', metin: x.ad + ' bu dönemde ' + o.yuk.get(a) + ' ankete atanmış; sınır ' + KURAL.YUK_SINIRI + ' (Kural 6). Başka bir isim önerin.' });
  });
  if (sayilar.yonetici !== 1) sorunlar.push({ tur: 'hata', metin: sayilar.yonetici ? 'Listede tek bir yönetici olmalı.' : 'Yönetici seçilmedi.' });
  [['ast', 'Ekip üyeleri'], ['esduzey', 'Eş düzey']].forEach(([g, ad]) => {
    const G = GRUPLAR[g];
    if (sayilar[g] > G.max) sorunlar.push({ tur: 'hata', metin: ad + ' en çok ' + G.max + ' kişi olabilir (şu an ' + sayilar[g] + ').' });
    else if (sayilar[g] < G.min) sorunlar.push({ tur: g === 'ast' ? 'uyari' : 'hata', metin: ad + ' en az ' + G.min + ' kişi olmalı (şu an ' + sayilar[g] + ')' + (g === 'ast' ? '; ekibi küçükse ekip üyeleri ayrı raporlanmaz, diğer gruplarla birleştirilir.' : '.') });
    else if (sayilar[g] < G.min + 1) sorunlar.push({ tur: 'uyari', metin: ad + ': eşik 3 yanıt; herkes yanıt vermeyebileceği için en az ' + (G.min + 1) + ' kişi önerilir (Kural 4).' });
  });
  if (sayilar.diger > GRUPLAR.diger.max) sorunlar.push({ tur: 'hata', metin: 'Diğer / iç müşteri en çok ' + GRUPLAR.diger.max + ' kişi olabilir.' });
  const toplam = sayilar.yonetici + sayilar.ast + sayilar.esduzey + sayilar.diger;
  if (toplam > KURAL.TOPLAM_MAX) sorunlar.push({ tur: 'hata', metin: 'Toplam değerlendirici en çok ' + KURAL.TOPLAM_MAX + ' olabilir (şu an ' + toplam + ').' });
  else if (toplam < KURAL.TOPLAM_MIN) sorunlar.push({ tur: 'uyari', metin: 'Toplam değerlendirici ' + toplam + '; önerilen en az ' + KURAL.TOPLAM_MIN + ' (Kural 3).' });
  return { sayilar, toplam, sorunlar, hata: sorunlar.some((s) => s.tur === 'hata') };
}
export function tarihCoz(s) {
  if (!s) return null;
  if (s instanceof Date) return s;
  if (typeof s.toDate === 'function') return s.toDate();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s));
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(String(s));
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  return null;
}

/* ---------------------------------------------------------------- RAPOR MOTORU (Kural 8–12, 16) */
/** Gösterim grupları: anonim gruplardan eşiği (3) sağlayanlar ayrı; kalanlar birleşik; birleşik <3 ise en büyük gruba katılır.
    sayilar: { ast:n, esduzey:n, diger:n } → [{ k, ad, icerik:[gruplar], n }] ya da null (yönetici dışı toplam < 3) */
export function gosterimGruplari(sayilar) {
  const E = KURAL.ANONIM_ESIK;
  const n = (g) => sayilar[g] || 0;
  const toplam = ANONIM_GRUPLAR.reduce((s, g) => s + n(g), 0);
  if (toplam < KURAL.RAPOR_MIN) return null;
  const ayri = ANONIM_GRUPLAR.filter((g) => n(g) >= E).map((g) => ({ k: g, ad: GRUPLAR[g].cogul, icerik: [g], n: n(g) }));
  const kalan = ANONIM_GRUPLAR.filter((g) => n(g) > 0 && n(g) < E);
  const r = kalan.reduce((s, g) => s + n(g), 0);
  if (r === 0) return ayri;
  if (!ayri.length) return [{ k: 'birlesik', ad: 'Çalışma arkadaşları (birleşik)', icerik: kalan, n: r }];
  if (r >= E) return ayri.concat([{ k: 'birlesik', ad: kalan.map((g) => GRUPLAR[g].ad).join(' + ') + ' (birleşik)', icerik: kalan, n: r }]);
  /* r 1–2: en büyük ayrı gruba katılır (çıkarma yoluyla 3’ten az kişinin ortalaması bulunamasın) */
  const en = ayri.slice().sort((a, b) => b.n - a.n)[0];
  en.icerik = en.icerik.concat(kalan); en.n += r; en.ad = en.icerik.map((g) => GRUPLAR[g].ad).join(' + ') + ' (birleşik)'; en.k = 'birlesik_' + en.icerik.join('_');
  return ayri;
}
function karistir(a) {
  const x = a.slice();
  const r = new Uint32Array(x.length || 1); (globalThis.crypto || window.crypto).getRandomValues(r);
  for (let i = x.length - 1; i > 0; i--) { const j = r[i] % (i + 1); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
/** yanitlar: [{ grup, cevaplar:{ p, devam, basla, birak } }] (yalnız tamamlanmış) · davetler: [{ grup, durum }]
    → rapor nesnesi ya da { yetersiz:true, neden, sayilar } */
export function raporHesapla(yanitlar, davetler, ops) {
  const o = ops || {};
  const gecerli = (yanitlar || []).filter((y) => y && y.cevaplar && y.cevaplar.p && puanliSayi(y.cevaplar.p) >= Math.ceil(MADDE_ANAHTARLARI.length * KURAL.GECERLI_ORAN));
  const by = (g) => gecerli.filter((y) => y.grup === g);
  const sayilar = {}; GRUP_SIRA.forEach((g) => { sayilar[g] = by(g).length; });
  const katilim = GRUP_SIRA.map((g) => {
    const d = (davetler || []).filter((x) => x.grup === g && x.durum !== 'iptal');
    return { g, davet: d.length, yanit: sayilar[g], cekildi: d.filter((x) => x.durum === 'cekildi').length };
  });
  const goster = gosterimGruplari(sayilar);
  if (!goster) return { yetersiz: true, neden: 'Kendisi ve yöneticisi dışında en az ' + KURAL.RAPOR_MIN + ' geçerli yanıt gerekiyor (şu an ' + ANONIM_GRUPLAR.reduce((s, g) => s + sayilar[g], 0) + ').', sayilar, katilim };
  const gruplar = [];
  if (sayilar.oz) gruplar.push({ k: 'oz', ad: 'Kendisi', n: sayilar.oz, anonim: false, icerik: ['oz'] });
  if (sayilar.yonetici) gruplar.push({ k: 'yonetici', ad: 'Yönetici', n: sayilar.yonetici, anonim: false, icerik: ['yonetici'] });
  goster.forEach((g) => gruplar.push({ k: g.k, ad: g.ad, n: g.n, anonim: true, icerik: g.icerik }));
  const digerleri = gecerli.filter((y) => y.grup !== 'oz');
  const anonimler = digerleri.filter((y) => y.grup !== 'yonetici');
  gruplar.push({ k: 'tum', ad: 'Tüm değerlendiriciler (kendisi hariç)', n: digerleri.length, anonim: true, icerik: DEGERLENDIRICI_GRUPLARI.slice() });
  const uyeler = (g) => (g.k === 'tum' ? digerleri : gecerli.filter((y) => g.icerik.indexOf(y.grup) >= 0));
  const E = KURAL.ANONIM_ESIK;
  /* Çıkarma koruması (Kural 9): bir maddede/yetkinlikte yanıtı olan anonim gruplardan biri eşik altında kalıp gizlenirse,
     o satırda tüm anonim gruplar gizlenir; böylece "tüm − yönetici − görünen gruplar" farkıyla 3’ten az kişinin ortalaması bulunamaz. */
  const anonGos = gruplar.filter((g) => g.anonim && g.k !== 'tum');
  const cikarmaKoru = (s) => { if (anonGos.some((g) => s[g.k].n > 0 && s[g.k].o == null)) anonGos.forEach((g) => { s[g.k] = { o: null, n: s[g.k].n }; }); return s; };
  /* madde bazında */
  const madde = {};
  MADDELER.forEach((m) => {
    const s = {};
    gruplar.forEach((g) => {
      const v = uyeler(g).map((y) => y.cevaplar.p[m.k]).filter((x) => x > 0);
      let goster = v.length > 0;
      if (g.anonim && g.k !== 'tum' && v.length < E) goster = false;
      if (g.k === 'tum') { const vAnon = anonimler.map((y) => y.cevaplar.p[m.k]).filter((x) => x > 0); if (vAnon.length < E) goster = false; }
      s[g.k] = goster ? { o: yuvarla(ort(v)), n: v.length } : { o: null, n: v.length };
    });
    cikarmaKoru(s);
    /* Görüş birliği yalnız kategori olarak saklanır: sayısal sapma + ortalama + görünen yönetici puanı birlikte 3 kişilik
       anonim grubun puan dağılımını ele verebilir (denetim 18.12.2026). */
    const vt = digerleri.map((y) => y.cevaplar.p[m.k]).filter((x) => x > 0);
    const sd = s.tum && s.tum.o != null ? sapma(vt) : null;
    s.uyum = sd == null ? null : sd <= KURAL.UYUM.yuksek ? 'yuksek' : sd <= KURAL.UYUM.orta ? 'orta' : 'dusuk';
    s.gy = digerleri.filter((y) => !(y.cevaplar.p[m.k] > 0)).length;   /* gözlemlemedim sayısı */
    madde[m.k] = s;
  });
  /* yetkinlik ve genel: değerlendirici başına ortalama → grup ortalaması (eşik: puan veren kişi sayısı) */
  const kisiOrt = (y, anahtarlar) => ort(anahtarlar.map((k) => y.cevaplar.p[k]).filter((x) => x > 0));
  const grupSkor = (anahtarlar) => {
    const s = {};
    gruplar.forEach((g) => {
      const v = uyeler(g).map((y) => kisiOrt(y, anahtarlar)).filter((x) => x != null);
      let gs = v.length > 0;
      if (g.anonim && g.k !== 'tum' && v.length < E) gs = false;
      if (g.k === 'tum' && anonimler.map((y) => kisiOrt(y, anahtarlar)).filter((x) => x != null).length < E) gs = false;
      s[g.k] = gs ? { o: yuvarla(ort(v)), n: v.length } : { o: null, n: v.length };
    });
    return cikarmaKoru(s);
  };
  const yetkinlik = {};
  YETKINLIKLER.forEach((y) => { yetkinlik[y.k] = grupSkor(y.maddeler.map((m) => m.k)); });
  const genel = grupSkor(MADDE_ANAHTARLARI);
  /* listeler */
  const tumO = (k) => (madde[k].tum ? madde[k].tum.o : null);
  const ozO = (k) => (madde[k].oz ? madde[k].oz.o : null);
  const puanli = MADDE_ANAHTARLARI.filter((k) => tumO(k) != null);
  const sirali = puanli.slice().sort((a, b) => tumO(b) - tumO(a) || MADDE_ANAHTARLARI.indexOf(a) - MADDE_ANAHTARLARI.indexOf(b));
  const L = KURAL.LISTE_BOY;
  const enYuksek = sirali.slice(0, Math.min(L, Math.floor(sirali.length / 2)));
  const enDusuk = sirali.slice().reverse().filter((k) => enYuksek.indexOf(k) < 0).slice(0, Math.min(L, Math.floor(sirali.length / 2)));
  const farklar = puanli.filter((k) => ozO(k) != null).map((k) => ({ k, fark: yuvarla(ozO(k) - tumO(k)) }));
  const korNokta = farklar.filter((x) => x.fark >= KURAL.FARK_ESIK).sort((a, b) => b.fark - a.fark).slice(0, L);
  const gizliGuc = farklar.filter((x) => -x.fark >= KURAL.FARK_ESIK).sort((a, b) => a.fark - b.fark).slice(0, L);
  /* yorumlar: yönetici etiketli; diğerleri etiketsiz ve karışık; öz değerlendirme ayrı */
  const yorumlar = [];
  ACIK_UCLU.forEach((a) => {
    const ekle = (liste, kaynak) => liste.forEach((y) => { const m = metinTemizle(y.cevaplar[a.k]); if (m) yorumlar.push({ t: a.k, k: kaynak, m, gizli: false }); });
    ekle(by('oz'), 'oz');
    ekle(by('yonetici'), 'yonetici');
    const anon = [];
    anonimler.forEach((y) => { const m = metinTemizle(y.cevaplar[a.k]); if (m) anon.push({ t: a.k, k: 'diger', m, gizli: false }); });
    karistir(anon).forEach((x) => yorumlar.push(x));
  });
  yorumlar.forEach((x, i) => { x.i = i + 1; });
  return {
    surum: MODEL_SURUM, hesap: new Date().toISOString(),
    gruplar, katilim, madde, yetkinlik, genel,
    listeler: { enYuksek, enDusuk, korNokta, gizliGuc },
    yorumlar, norm: null, onceki: null
  };
}

/** Kurum ortalaması (norm): katılımcı başına "tüm değerlendiriciler" puanının ortalaması; en az KURUM_MIN katılımcıyla */
export function normHesapla(raporlar) {
  const R = (raporlar || []).filter((r) => r && !r.yetersiz && r.genel && r.genel.tum && r.genel.tum.o != null);
  if (R.length < KURAL.KURUM_MIN) return null;
  const y = {}; YETKINLIKLER.forEach((x) => { const v = R.map((r) => r.yetkinlik[x.k] && r.yetkinlik[x.k].tum && r.yetkinlik[x.k].tum.o).filter((v) => v != null); y[x.k] = v.length >= KURAL.KURUM_MIN ? yuvarla(ort(v)) : null; });
  const m = {}; MADDE_ANAHTARLARI.forEach((k) => { const v = R.map((r) => r.madde[k] && r.madde[k].tum && r.madde[k].tum.o).filter((v) => v != null); m[k] = v.length >= KURAL.KURUM_MIN ? yuvarla(ort(v)) : null; });
  return { n: R.length, yetkinlik: y, madde: m, genel: yuvarla(ort(R.map((r) => r.genel.tum.o))) };
}

/** Kurum raporu (Kural 22): yalnız toplu ve isimsiz. kayitlar: [{ rapor, birim }] */
export function kurumHesapla(kayitlar, ops) {
  const o = ops || {};
  const K = (kayitlar || []).filter((x) => x && x.rapor && !x.rapor.yetersiz && x.rapor.genel && x.rapor.genel.tum && x.rapor.genel.tum.o != null);
  if (K.length < KURAL.KURUM_MIN) return { yetersiz: true, n: K.length, neden: 'Kurum raporu için en az ' + KURAL.KURUM_MIN + ' katılımcının raporu gerekiyor (şu an ' + K.length + ').' };
  const R = K.map((x) => x.rapor);
  const norm = normHesapla(R);
  const yetkinlik = {};
  YETKINLIKLER.forEach((y) => {
    const tum = R.map((r) => r.yetkinlik[y.k].tum && r.yetkinlik[y.k].tum.o).filter((v) => v != null);
    const oz = R.map((r) => r.yetkinlik[y.k].oz && r.yetkinlik[y.k].oz.o).filter((v) => v != null);
    const ust = R.filter((r) => ustAlt(r, 'ust').indexOf(y.k) >= 0).length;
    const alt = R.filter((r) => ustAlt(r, 'alt').indexOf(y.k) >= 0).length;
    const kor = R.filter((r) => (r.listeler.korNokta || []).some((x) => MADDE[x.k] && MADDE[x.k].y === y.k)).length;
    yetkinlik[y.k] = { tum: tum.length >= KURAL.KURUM_MIN ? yuvarla(ort(tum)) : null, oz: oz.length >= KURAL.KURUM_MIN ? yuvarla(ort(oz)) : null, ust, alt, kor };
  });
  const madde = norm.madde;
  const sirali = MADDE_ANAHTARLARI.filter((k) => madde[k] != null).sort((a, b) => madde[b] - madde[a]);
  const katilim = { davet: 0, yanit: 0, gruplar: {} };
  GRUP_SIRA.forEach((g) => { katilim.gruplar[g] = { davet: 0, yanit: 0 }; });
  R.forEach((r) => (r.katilim || []).forEach((x) => { katilim.gruplar[x.g].davet += x.davet; katilim.gruplar[x.g].yanit += x.yanit; if (x.g !== 'oz') { katilim.davet += x.davet; katilim.yanit += x.yanit; } }));
  const birimler = {};
  K.forEach((x) => { const b = x.birim || 'Diğer'; (birimler[b] = birimler[b] || []).push(x.rapor); });
  /* Tamamlayıcı gizleme (denetim 18.12.2026): gizlenen birimlerin toplamı 1–4 kişiyse "kurum − görünen birimler" farkıyla o
     küçük grubun ortalaması bulunabilir. Bu durumda gizlenenlerin toplamı eşiği geçene dek en küçük görünen birim de gizlenir. */
  const gorunen = Object.keys(birimler).filter((b) => birimler[b].length >= KURAL.KURUM_MIN).sort((a, b) => birimler[a].length - birimler[b].length || (a < b ? -1 : 1));
  let gizliToplam = K.length - gorunen.reduce((s, b) => s + birimler[b].length, 0);
  while (gizliToplam > 0 && gizliToplam < KURAL.KURUM_MIN && gorunen.length) { gizliToplam += birimler[gorunen.shift()].length; }
  const kirilim = Object.keys(birimler).filter((b) => gorunen.indexOf(b) >= 0).map((b) => {
    const n = normHesapla(birimler[b]);
    return { ad: b, n: birimler[b].length, yetkinlik: n ? n.yetkinlik : null, genel: n ? n.genel : null };
  });
  const ozGenel = R.map((r) => r.genel.oz && r.genel.oz.o).filter((v) => v != null);
  return {
    surum: MODEL_SURUM, hesap: new Date().toISOString(), n: K.length, katilimciSayisi: o.katilimciSayisi || K.length,
    genel: norm.genel, genelOz: ozGenel.length >= KURAL.KURUM_MIN ? yuvarla(ort(ozGenel)) : null,
    yetkinlik, enYuksek: sirali.slice(0, KURAL.LISTE_BOY).map((k) => ({ k, o: madde[k] })),
    enDusuk: sirali.slice().reverse().slice(0, KURAL.LISTE_BOY).map((k) => ({ k, o: madde[k] })),
    katilim, kirilim, gizlenenKirilim: Object.keys(birimler).length - kirilim.length
  };
}
/** Bir raporun en güçlü (ust) ya da en zayıf (alt) 3 yetkinliği ("tüm değerlendiriciler" puanına göre) */
export function ustAlt(r, yon) {
  const v = YETKINLIKLER.map((y) => ({ k: y.k, o: r.yetkinlik[y.k] && r.yetkinlik[y.k].tum ? r.yetkinlik[y.k].tum.o : null })).filter((x) => x.o != null);
  v.sort((a, b) => (yon === 'ust' ? b.o - a.o : a.o - b.o));
  return v.slice(0, 3).map((x) => x.k);
}

/* ---------------------------------------------------------------- yorum denetimi (Kural 12) */
/* Kök eşleşmesi (kelime başı) yalnız başka anlama kaymayan köklerde; kısa ve çok anlamlı olanlar (din → "dinlemek",
   kürt → "kurtarmak", sağlık → "sağlıklı iletişim", ceza → "cezalandırıcı tavır") yalnız tam kelime olarak aranır. */
const HASSAS_KOK = ['hasta', 'rapor al', 'ilac', 'hamile', 'gebe', 'engelli', 'namaz', 'oruc', 'mezhep', 'alevi', 'sunni', 'sendika', 'siyasi', 'siyaset', 'etnik', 'sabika', 'bosan', 'ozel hayat', 'cinsel', 'tedavi', 'ameliyat', 'psikiyatr'];
const HASSAS_TAM = ['din', 'dini', 'dinini', 'dinine', 'dindar', 'kurt', 'kurtce', 'irk', 'irki', 'irkci', 'irkcilik', 'parti', 'partili', 'partisi', 'ceza', 'cezasi', 'hapis', 'saglik', 'sagligi', 'sagligini', 'saglik sorunu'];
/** metin + bilinen ad listesi → [{ tur:'ad'|'hassas', ifade }] (İK yayından önce bakar; otomatik değiştirmez) */
export function yorumUyarilari(metin, adlar) {
  const k = ' ' + katla(metin).replace(/[^a-z0-9çğöşü\s]/g, ' ').replace(/\s+/g, ' ') + ' ';
  const u = [];
  (adlar || []).forEach((ad) => {
    const parca = katla(ad).split(' ').filter((p) => p.length >= 3);
    const bulunan = parca.filter((p) => k.indexOf(' ' + p + ' ') >= 0);
    if (parca.length && bulunan.length) u.push({ tur: 'ad', ifade: bulunan.join(' ') });
  });
  HASSAS_KOK.forEach((h) => { if (k.indexOf(' ' + h) >= 0) u.push({ tur: 'hassas', ifade: h }); });
  HASSAS_TAM.forEach((h) => { if (k.indexOf(' ' + h + ' ') >= 0) u.push({ tur: 'hassas', ifade: h }); });
  const tekil = new Map(); u.forEach((x) => tekil.set(x.tur + '|' + x.ifade, x));
  return [...tekil.values()];
}
