/* =============================================================================
   İnciroğlu Otomotiv · Oryantasyon Formları — VERİ YAPISI ve KARŞILAŞTIRMA (saf; Firebase içermez)
   oryantasyon.html kullanır. Ana form (İK) ile bir müdürün düzenlediği kopya arasındaki farkı çıkarır:
   değişen alanlar, eklenen / silinen maddeler, yeri (sırası ya da bölümü) değişen maddeler, bölüm adı
   değişiklikleri, eklenen / silinen bölümler, üst bilgi alanı değişiklikleri.

   Form yapısı:
   { alanlar:  [{ id, ad }],                                   // formun üstündeki personel bilgi alanları
     bolumler: [{ id, ad, maddeler: [{ id, plan, kapsam, termin, saat, sure, sorumlu, aciklama }] }] }
   Kimlikler (id) kalıcıdır; karşılaştırma kimlikle yapılır.
   TUTARLILIK İLKESİ: sayaçtaki her sayı, inceleme ekranında aynı sayıda işarete karşılık gelir
   (sarı = degisen, yeşil = eklenen, üstü çizili = silinen, "Yeri değişti" = sira, bölüm işaretleri = bolum*).
   ============================================================================= */

/** Unvan kataloğu (29.12.2026): şirketteki tüm unvanlar (stajyer, V.İ. ve yönetim kurulu başkanı hariç).
    İlk 7 kayıt ilk etaptan gelir (2026'da en çok alım yapılan 5 unvan + satış ve servis müdürü, 13.11.2026);
    kodları ve adları DEĞİŞMEZ — Firestore'daki ana formlar ve kişiye özel formlar bu kodlarla bağlıdır.
    bolumler: unvanın göründüğü bölümler (ilk sıradaki = asıl bölüm; birden çok bölümde çalışan unvan iki bölümde de görünür)
    seviye:   5 üst yönetim · 4 müdür / yönetici · 3 şef / formen · 2 uzman / danışman · 1 operasyon / teknik ekip
    ara:      arama kutusunda bu unvanı bulduran ek sözcükler (eş anlamlılar, sektördeki karşılıklar) */
export const UNVANLAR = [
  { kod: 'otomotiv-mekanikcisi', ad: 'Otomotiv Mekanikçisi', bolumler: ['servis'], seviye: 1, ara: ['mekanik', 'usta', 'teknisyen', 'tamirci'] },
  { kod: 'satis-danismani', ad: 'Satış Danışmanı', bolumler: ['satis'], seviye: 2, ara: ['satış', 'showroom', 'danışman', 'satış temsilcisi'] },
  { kod: 'oto-yikama-elemani', ad: 'Oto Yıkama Elemanı', bolumler: ['servis', 'satis'], seviye: 1, ara: ['yıkama', 'temizlik', 'detay', 'car care'] },
  { kod: 'servis-danismani', ad: 'Servis Danışmanı', bolumler: ['servis'], seviye: 2, ara: ['servis', 'danışman', 'iş emri', 'servis temsilcisi'] },
  { kod: 'resepsiyonist', ad: 'Resepsiyonist', bolumler: ['satis', 'servis'], seviye: 2, ara: ['karşılama', 'ön büro', 'santral', 'danışma'] },
  { kod: 'satis-muduru', ad: 'Satış Müdürü', bolumler: ['satis'], seviye: 4, ara: ['satış müdürü', 'showroom müdürü', 'satış yöneticisi'] },
  { kod: 'servis-muduru', ad: 'Servis Müdürü', bolumler: ['servis'], seviye: 4, ara: ['servis müdürü', 'satış sonrası', 'servis yöneticisi'] },
  { kod: 'arac-alim-uzmani', ad: 'Araç Alım Uzmanı', bolumler: ['satis'], seviye: 2, ara: ['2. el', 'ikinci el', 'araç alım', 'takas', 'ihale'] },
  { kod: 'arac-alim-yoneticisi', ad: 'Araç Alım Yöneticisi', bolumler: ['satis'], seviye: 4, ara: ['2. el', 'ikinci el', 'araç alım', 'takas', '2. el müdürü'] },
  { kod: 'arac-hazirlama-uzmani', ad: 'Araç Hazırlama Uzmanı', bolumler: ['satis'], seviye: 1, ara: ['2. el', 'hazırlık', 'detaylı temizlik', 'teşhir'] },
  { kod: 'filo-satis-yoneticisi', ad: 'Filo Satış Yöneticisi', bolumler: ['satis'], seviye: 4, ara: ['filo', 'kurumsal satış', 'key account', 'kiralama'] },
  { kod: 'ikram-gorevlisi', ad: 'İkram Görevlisi', bolumler: ['satis', 'servis'], seviye: 1, ara: ['ikram', 'çay ocağı', 'misafir', 'bekleme salonu'] },
  { kod: 'kidemli-satis-danismani', ad: 'Kıdemli Satış Danışmanı', bolumler: ['satis'], seviye: 2, ara: ['satış danışmanı', 'kıdemli', 'senior'] },
  { kod: 'kredi-gorevlisi', ad: 'Kredi Görevlisi', bolumler: ['satis'], seviye: 2, ara: ['kredi', 'finansman', 'kredi tahsis', 'banka', 'sigorta'] },
  { kod: 'lojistik-uzmani', ad: 'Lojistik Uzmanı', bolumler: ['satis'], seviye: 2, ara: ['lojistik', 'satış destek', 'evrak', 'devir', 'stok', 'noter'] },
  { kod: 'satis-sefi', ad: 'Satış Şefi', bolumler: ['satis'], seviye: 3, ara: ['satış şefi', 'showroom şefi', 'satış ekibi'] },
  { kod: 'showroom-elemani', ad: 'Showroom Elemanı', bolumler: ['satis', 'servis'], seviye: 1, ara: ['showroom', 'teşhir', 'temizlik'] },
  { kod: 'otomotiv-elektrik-teknisyeni', ad: 'Otomotiv Elektrik Teknisyeni', bolumler: ['servis'], seviye: 1, ara: ['elektrik', 'elektronik', 'oto elektrik', 'teknisyen'] },
  { kod: 'otomotiv-kaporta-teknisyeni', ad: 'Otomotiv Kaporta Teknisyeni', bolumler: ['servis'], seviye: 1, ara: ['kaporta', 'hasar', 'kaportacı', 'teknisyen'] },
  { kod: 'otomotiv-boya-teknisyeni', ad: 'Otomotiv Boya Teknisyeni', bolumler: ['servis'], seviye: 1, ara: ['boya', 'boyacı', 'hasar', 'teknisyen'] },
  { kod: 'on-duzen-balans-ayarcisi', ad: 'Ön Düzen ve Balans Ayarcısı', bolumler: ['servis'], seviye: 1, ara: ['rot', 'balans', 'lastik', 'ön düzen'] },
  { kod: 'lpg-bakim-teknisyeni', ad: 'LPG Bakım Teknisyeni', bolumler: ['servis'], seviye: 1, ara: ['lpg', 'otogaz', 'teknisyen'] },
  { kod: 'otomotiv-mekanik-formeni', ad: 'Otomotiv Mekanik Formeni', bolumler: ['servis'], seviye: 3, ara: ['formen', 'ustabaşı', 'mekanik', 'atölye'] },
  { kod: 'otomotiv-boya-formeni', ad: 'Otomotiv Boya Formeni', bolumler: ['servis'], seviye: 3, ara: ['formen', 'boya', 'hasar', 'ustabaşı'] },
  { kod: 'atolye-sefi', ad: 'Atölye Şefi', bolumler: ['servis'], seviye: 3, ara: ['atölye', 'şef', 'formen', 'ustabaşı'] },
  { kod: 'atolye-takip-uzmani', ad: 'Atölye Takip Uzmanı', bolumler: ['servis'], seviye: 2, ara: ['atölye takip', 'iş takibi', 'planlama'] },
  { kod: 'garanti-uzmani', ad: 'Garanti Uzmanı', bolumler: ['servis'], seviye: 2, ara: ['garanti', 'kleym', 'claim', 'geri çağırma'] },
  { kod: 'garanti-uzman-yardimcisi', ad: 'Garanti Uzman Yardımcısı', bolumler: ['servis'], seviye: 2, ara: ['garanti', 'kleym', 'claim'] },
  { kod: 'hasar-servis-danismani', ad: 'Hasar Servis Danışmanı', bolumler: ['servis'], seviye: 2, ara: ['hasar', 'sigorta', 'kasko', 'eksper'] },
  { kod: 'hasar-servis-muduru', ad: 'Hasar Servis Müdürü', bolumler: ['servis'], seviye: 4, ara: ['hasar', 'kaporta boya', 'sigorta', 'müdür'] },
  { kod: 'kidemli-servis-danismani', ad: 'Kıdemli Servis Danışmanı', bolumler: ['servis'], seviye: 2, ara: ['servis danışmanı', 'kıdemli', 'senior'] },
  { kod: 'musteri-iletisim-merkezi-yetkilisi', ad: 'Müşteri İletişim Merkezi Yetkilisi', bolumler: ['servis'], seviye: 2, ara: ['çağrı merkezi', 'iletişim merkezi', 'randevu', 'telefon'] },
  { kod: 'musteri-iliskileri-sorumlusu', ad: 'Müşteri İlişkileri Sorumlusu', bolumler: ['servis', 'satis'], seviye: 2, ara: ['mis', 'müşteri memnuniyeti', 'csi', 'şikâyet', 'anket'] },
  { kod: 'randevu-planlama-sorumlusu', ad: 'Randevu Planlama Sorumlusu', bolumler: ['servis'], seviye: 2, ara: ['randevu', 'planlama', 'kapasite'] },
  { kod: 'servis-resepsiyonist', ad: 'Servis Resepsiyonist', bolumler: ['servis'], seviye: 2, ara: ['resepsiyon', 'karşılama', 'servis karşılama'] },
  { kod: 'servis-teknik-danisman', ad: 'Servis Teknik Danışman', bolumler: ['servis'], seviye: 2, ara: ['teknik danışman', 'teknik uzman', 'teşhis'] },
  { kod: 'servis-yoneticisi', ad: 'Servis Yöneticisi', bolumler: ['servis'], seviye: 4, ara: ['servis yöneticisi', 'servis müdürü', 'satış sonrası'] },
  { kod: 'yedek-parca-danismani', ad: 'Yedek Parça Danışmanı', bolumler: ['servis'], seviye: 2, ara: ['yedek parça', 'parça', 'depo', 'tezgâh'] },
  { kod: 'yedek-parca-yoneticisi', ad: 'Yedek Parça Yöneticisi', bolumler: ['servis'], seviye: 4, ara: ['yedek parça', 'parça müdürü', 'depo', 'stok'] },
  { kod: 'expertiz-uzmani', ad: 'Expertiz Uzmanı', bolumler: ['servis', 'satis'], seviye: 2, ara: ['ekspertiz', 'eksper', '2. el', 'd-expert'] },
  { kod: 'teslimat-sorumlusu', ad: 'Teslimat Sorumlusu', bolumler: ['servis', 'satis'], seviye: 2, ara: ['teslimat', 'araç teslim', 'pdi'] },
  { kod: 'direktor', ad: 'Direktör', bolumler: ['idari'], seviye: 5, ara: ['direktör', 'icra kurulu', 'üst yönetim', 'servis direktörü', 'satış direktörü'] },
  { kod: 'marka-direktoru', ad: 'Marka Direktörü', bolumler: ['idari'], seviye: 5, ara: ['marka direktörü', 'marka müdürü', 'icra kurulu', 'bayi'] },
  { kod: 'mali-isler-gmy', ad: 'Mali İşler Genel Müdür Yardımcısı', bolumler: ['idari'], seviye: 5, ara: ['mali işler', 'gmy', 'cfo', 'finans', 'muhasebe'] },
  { kod: 'dijital-donusum-gmy', ad: 'Dijital Dönüşüm & Pazarlama & Strateji Genel Müdür Yardımcısı', bolumler: ['idari'], seviye: 5, ara: ['dijital dönüşüm', 'strateji', 'pazarlama', 'gmy', 'dijital'] },
  { kod: 'finans-yoneticisi', ad: 'Finans Yöneticisi', bolumler: ['idari'], seviye: 4, ara: ['finans', 'nakit', 'banka', 'hazine'] },
  { kod: 'finans-uzmani', ad: 'Finans Uzmanı', bolumler: ['idari'], seviye: 2, ara: ['finans', 'banka', 'nakit', 'ödeme'] },
  { kod: 'muhasebe-yoneticisi', ad: 'Muhasebe Yöneticisi', bolumler: ['idari'], seviye: 4, ara: ['muhasebe', 'vergi', 'mali tablo', 'beyanname'] },
  { kod: 'marka-muhasebe-sorumlusu', ad: 'Marka Muhasebe Sorumlusu', bolumler: ['idari'], seviye: 2, ara: ['muhasebe', 'marka muhasebe', 'mutabakat'] },
  { kod: 'marka-muhasebe-uzman-yardimcisi', ad: 'Marka Muhasebe Uzman Yardımcısı', bolumler: ['idari'], seviye: 2, ara: ['muhasebe', 'marka muhasebe'] },
  { kod: 'vezne', ad: 'Vezne', bolumler: ['idari'], seviye: 2, ara: ['vezne', 'kasa', 'tahsilat', 'veznedar'] },
  { kod: 'ic-denetim-uzmani', ad: 'İç Denetim Uzmanı', bolumler: ['idari'], seviye: 2, ara: ['iç denetim', 'denetim', 'kontrol'] },
  { kod: 'is-gelistirme-uzmani', ad: 'İş Geliştirme Uzmanı', bolumler: ['idari'], seviye: 2, ara: ['iş geliştirme', 'verimlilik', 'süreç', 'proje'] },
  { kod: 'pazarlama-muduru', ad: 'Pazarlama Müdürü', bolumler: ['idari'], seviye: 4, ara: ['pazarlama', 'reklam', 'marka iletişimi', 'sosyal medya'] },
  { kod: 'pazarlama-uzmani', ad: 'Pazarlama Uzmanı', bolumler: ['idari'], seviye: 2, ara: ['pazarlama', 'dijital', 'sosyal medya', 'reklam'] },
  { kod: 'pazarlama-uzman-yardimcisi', ad: 'Pazarlama Uzman Yardımcısı', bolumler: ['idari'], seviye: 2, ara: ['pazarlama', 'sosyal medya', 'içerik'] },
  { kod: 'bilgi-islem-yoneticisi', ad: 'Bilgi İşlem Yöneticisi', bolumler: ['idari'], seviye: 4, ara: ['bilgi işlem', 'it', 'bt', 'sistem', 'ağ'] },
  { kod: 'bilgi-islem-yardimcisi', ad: 'Bilgi İşlem Yardımcısı', bolumler: ['idari'], seviye: 2, ara: ['bilgi işlem', 'it', 'destek', 'teknik destek'] },
  { kod: 'bordro-ozluk-uzmani', ad: 'Bordro ve Özlük İşleri Uzmanı', bolumler: ['idari'], seviye: 2, ara: ['bordro', 'özlük', 'puantaj', 'sgk', 'maaş'] },
  { kod: 'ik-uzman-yardimcisi', ad: 'İnsan Kaynakları Uzman Yardımcısı', bolumler: ['idari'], seviye: 2, ara: ['insan kaynakları', 'ik', 'işe alım', 'özlük'] },
  { kod: 'plaka-tescil-sorumlusu', ad: 'Plaka Tescil Sorumlusu', bolumler: ['idari'], seviye: 2, ara: ['tescil', 'plaka', 'ruhsat', 'trafik'] },
  { kod: 'satin-alma-yoneticisi', ad: 'Satın Alma Yöneticisi', bolumler: ['idari'], seviye: 4, ara: ['satın alma', 'idari işler', 'tedarik'] },
  { kod: 'bina-elektrik-bakim-teknisyeni', ad: 'Bina-Elektrik Bakım Teknisyeni', bolumler: ['idari'], seviye: 1, ara: ['elektrik', 'bakım', 'bina', 'teknik'] },
  { kod: 'plaza-bakim-teknisyeni', ad: 'Plaza Bakım Teknisyeni', bolumler: ['idari'], seviye: 1, ara: ['bakım', 'plaza', 'tamir', 'teknik'] },
  { kod: 'bahcivan', ad: 'Bahçıvan', bolumler: ['idari'], seviye: 1, ara: ['bahçe', 'peyzaj', 'bahçıvan'] }
];

/** Panonun ilk ekranındaki üç büyük bölüm */
export const BOLUMLER = [
  { k: 'satis', ad: 'Satış', aciklama: 'Showroom, 2. el, filo, kredi, lojistik ve teslimat' },
  { k: 'servis', ad: 'Servis', aciklama: 'Atölye, hasar, garanti, yedek parça ve müşteri ilişkileri' },
  { k: 'idari', ad: 'İdari', aciklama: 'Üst yönetim, mali işler, insan kaynakları, bilgi işlem, pazarlama ve satın alma' }
];
export const BOLUM_AD = Object.fromEntries(BOLUMLER.map((b) => [b.k, b.ad]));
/** Bölüm sayfasındaki gruplar (yukarıdan aşağı) */
export const SEVIYELER = [
  { s: 5, ad: 'Üst yönetim', kisa: 'üst yönetim', aciklama: 'Genel müdür yardımcıları ve direktörler' },
  { s: 4, ad: 'Müdür ve yöneticiler', kisa: 'müdür / yönetici', aciklama: 'Birim müdürleri ve yöneticiler' },
  { s: 3, ad: 'Şef ve formenler', kisa: 'şef / formen', aciklama: 'Ekip yöneten şef ve formenler' },
  { s: 2, ad: 'Uzman ve danışmanlar', kisa: 'uzman / danışman', aciklama: 'Uzman, danışman, sorumlu ve yardımcılar' },
  { s: 1, ad: 'Operasyon ve teknik ekip', kisa: 'operasyon / teknik', aciklama: 'Atölye, plaza ve saha çalışanları' }
];
/** Bir unvanın kaydı (yoksa null) */
export const unvanBul = (kod) => UNVANLAR.find((u) => u.kod === kod) || null;
/** Unvanın asıl bölümü (dönüş adresi için) */
export const asilBolum = (kod) => { const u = unvanBul(kod); return (u && u.bolumler && u.bolumler[0]) || 'satis'; };
/* Ad karşılaştırması: Türkçe harf, büyük / küçük harf ve noktalama duyarsız ("OTOMOTİV MEKANİKÇİSİ" = "Otomotiv Mekanikçisi") */
const adKatla = (s) => String(s == null ? '' : s).toLocaleLowerCase('tr').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim();
const AD_KOD = new Map(UNVANLAR.map((u) => [adKatla(u.ad), u.kod]));
/** Personel listesindeki (Kolay İK) unvan metni → katalogdaki unvan kodu; katalogda yoksa null (ör. stajyer) */
export const unvanKodu = (metin) => AD_KOD.get(adKatla(metin)) || null;
/** Personel listesindeki bölüm metni ("Satış" / "Servis" / "İdari") → bölüm anahtarı; tanınmazsa '' */
export const bolumKodu = (metin) => { const k = adKatla(metin); return BOLUMLER.some((b) => b.k === k) ? k : ''; };
/** Bir bölümde görünen unvan kodları. Güvenlik kuralındaki oryUnvanIzinli listeleri bununla BİREBİR aynı olmalıdır (test denetler). */
export const bolumKodlari = (k) => UNVANLAR.filter((u) => u.bolumler.includes(k)).map((u) => u.kod);

/** Madde alanları (Excel formundaki sütunlar) — sıra = ekrandaki sıra */
export const ALANLAR = [
  { k: 'plan', ad: 'Gün planı' },
  { k: 'kapsam', ad: 'Kapsam' },
  { k: 'termin', ad: 'Tarih' },
  { k: 'saat', ad: 'Saat' },
  { k: 'sure', ad: 'Süre' },
  { k: 'sorumlu', ad: 'Oryantasyon sorumlusu' },
  { k: 'aciklama', ad: 'Açıklama / yorum' }
];
export const ALAN_AD = Object.fromEntries(ALANLAR.map((a) => [a.k, a.ad]));

/* Elle yazılmayan, listeden seçilen alanlar (kullanıcı kararı 13.11.2026):
   Tarih → takvimden (YYYY-AA-GG saklanır) · Saat → 15 dakikada bir · Süre → sabit seçenekler · Sorumlu → aktif personel listesi */
export const SAATLER = Array.from({ length: 96 }, (_, i) => String(Math.floor(i / 4)).padStart(2, '0') + ':' + String((i % 4) * 15).padStart(2, '0'));
export const SURELER = ['30 dk', '1 saat', '2 saat', '4 saat', '8 saat', '2 gün', '3 gün'];
/** Birden çok sorumlu tek alanda " & " ile ayrılır */
export const SORUMLU_AYRAC = ' & ';
export const sorumlular = (v) => String(v || '').split(/\s*&\s*/).map((x) => x.trim()).filter(Boolean);
/** Tarih alanını gösterir: "2026-11-20" → "20.11.2026"; eski serbest metin olduğu gibi */
export function tarihGoster(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '').trim());
  return m ? m[3] + '.' + m[2] + '.' + m[1] : String(v || '');
}
export const SINIR = 2000;            /* bir alanın en fazla karakteri */
export const EN_FAZLA = { alan: 30, bolum: 40 };   /* güvenlik kuralıyla aynı */

export function yeniKimlik(on = 'y') {
  const b = new Uint8Array(6);
  crypto.getRandomValues(b);
  return on + '_' + Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
export const kopya = (o) => JSON.parse(JSON.stringify(o == null ? null : o));
/** Karşılaştırma için metin: boşluklar sadeleşir, baş/son boşluk yok */
export const sade = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
/** Kaydedilecek metin: satır sonları korunur, < > yok, sınırlı */
export const temiz = (v, n = SINIR) => String(v == null ? '' : v).replace(/[<>]/g, ' ').replace(/\r\n?/g, '\n').slice(0, n);

/** Formu kaydetmeden / göstermeden önce düzenler: eksik alanları tamamlar, metinleri temizler,
    boş ya da TEKRARLANAN kimliğe yenisini verir (bozuk bir kayıt ekranı çökertmesin). Aynı girdiye hep aynı çıktıyı verir. */
export function formuDuzenle(f) {
  const g = f && typeof f === 'object' && !Array.isArray(f) ? f : {};
  const gorulen = new Set();
  const kimlik = (v, on) => { let id = v == null || v === '' ? '' : String(v).slice(0, 40); if (!id || gorulen.has(id)) { let i = 1; do { id = on + '_t' + (gorulen.size + i++); } while (gorulen.has(id)); } gorulen.add(id); return id; };
  const dizi = (x) => (Array.isArray(x) ? x : []);
  return {
    alanlar: dizi(g.alanlar).slice(0, EN_FAZLA.alan).map((a) => ({ id: kimlik(a && a.id, 'a'), ad: temiz(a && a.ad, 200) })),
    bolumler: dizi(g.bolumler).slice(0, EN_FAZLA.bolum).map((b) => ({
      id: kimlik(b && b.id, 'b'), ad: temiz(b && b.ad, 200),
      maddeler: dizi(b && b.maddeler).map((m) => {
        const x = { id: kimlik(m && m.id, 'm') };
        ALANLAR.forEach((a) => { x[a.k] = temiz(m && m[a.k]); });
        return x;
      })
    }))
  };
}
export const maddeSayisi = (f) => ((f && f.bolumler) || []).reduce((s, b) => s + ((b.maddeler || []).length), 0);
/** İki form içerik olarak aynı mı (boşluk farkı yok sayılır, sıra dahil) */
export function ayniMi(a, b) { return farkHesapla(a, b).sayac.toplam === 0; }

/* En uzun artan alt dizi: yerinde kalan maddeleri bulur; geri kalanlar "yeri değişti" sayılır (en az hareket).
   Eşitlikte sonraki öğeler yerinde sayılır: yan yana iki madde yer değiştirdiğinde etiket öne (yukarı) gelen maddeye düşer. */
function yerindeKalanlar(dizi) {
  const n = dizi.length, uz = new Array(n).fill(1), once = new Array(n).fill(-1);
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (dizi[j] < dizi[i] && uz[j] + 1 >= uz[i]) { uz[i] = uz[j] + 1; once[i] = j; }
  let en = -1; for (let i = 0; i < n; i++) if (en < 0 || uz[i] >= uz[en]) en = i;
  const s = new Set(); while (en >= 0) { s.add(en); en = once[en]; }
  return s;
}

/** farkHesapla(taban, yeni) → ayrıntılı karşılaştırma
    {
      madde:  { [maddeId]: { tur:'yeni'|'degisti'|'ayni', eski:{alan:eskiDeger}, siraDegisti:bool, tasindi:bool, eskiBolum, eskiSira (ana formdaki 0 tabanlı sıra) } },
      bolum:  { [bolumId]: { tur:'yeni'|'degisti'|'ayni', eskiAd } },
      alan:   { [alanId]: { tur:'yeni'|'degisti'|'ayni', eskiAd } },
      silinenMaddeler: [{ madde, bolumId, bolumAd, sira }],     // YALNIZ duran bölümlerden silinenler
      silinenBolumler: [{ bolum, sira, maddeler:[…] }],         // bölümle birlikte silinen maddeler burada (ayrıca sayılmaz)
      silinenAlanlar:  [{ alan, sira }],
      sayac: { degisen, eklenen, silinen, sira, bolumDegisen, bolumEklenen, bolumSilinen, bolumMaddeSilinen (bilgi; toplama girmez), alanDegisen, alanEklenen, alanSilinen, toplam }
    } */
export function farkHesapla(taban, yeni) {
  const T = formuDuzenle(taban), Y = formuDuzenle(yeni);
  const sonuc = { madde: {}, bolum: {}, alan: {}, silinenMaddeler: [], silinenBolumler: [], silinenAlanlar: [],
    sayac: { degisen: 0, eklenen: 0, silinen: 0, sira: 0, bolumDegisen: 0, bolumEklenen: 0, bolumSilinen: 0, bolumMaddeSilinen: 0, alanDegisen: 0, alanEklenen: 0, alanSilinen: 0, toplam: 0 } };
  const S = sonuc.sayac;
  /* üst bilgi alanları */
  const tAlan = new Map(T.alanlar.map((a, i) => [a.id, { a, i }]));
  const yAlanId = new Set(Y.alanlar.map((a) => a.id));
  Y.alanlar.forEach((a) => {
    const t = tAlan.get(a.id);
    if (!t) { sonuc.alan[a.id] = { tur: 'yeni' }; S.alanEklenen++; }
    else if (sade(t.a.ad) !== sade(a.ad)) { sonuc.alan[a.id] = { tur: 'degisti', eskiAd: t.a.ad }; S.alanDegisen++; }
    else sonuc.alan[a.id] = { tur: 'ayni' };
  });
  T.alanlar.forEach((a, i) => { if (!yAlanId.has(a.id)) { sonuc.silinenAlanlar.push({ alan: a, sira: i }); S.alanSilinen++; } });
  /* maddeler */
  const tMadde = new Map();
  T.bolumler.forEach((b) => b.maddeler.forEach((m, i) => tMadde.set(m.id, { m, bolumId: b.id, bolumAd: b.ad, sira: i })));
  const tBolum = new Map(T.bolumler.map((b, i) => [b.id, { b, i }]));
  const yMaddeId = new Set();
  Y.bolumler.forEach((b) => {
    const tb = tBolum.get(b.id);
    if (!tb) { sonuc.bolum[b.id] = { tur: 'yeni' }; S.bolumEklenen++; }
    else if (sade(tb.b.ad) !== sade(b.ad)) { sonuc.bolum[b.id] = { tur: 'degisti', eskiAd: tb.b.ad }; S.bolumDegisen++; }
    else sonuc.bolum[b.id] = { tur: 'ayni' };
    const ayniBolumdeki = [];               /* bu bölümde zaten olan maddeler (sıra karşılaştırması için) */
    b.maddeler.forEach((m) => {
      yMaddeId.add(m.id);
      const t = tMadde.get(m.id);
      if (!t) { sonuc.madde[m.id] = { tur: 'yeni', eski: {}, siraDegisti: false, tasindi: false }; S.eklenen++; return; }
      const eski = {};
      ALANLAR.forEach((a) => { if (sade(t.m[a.k]) !== sade(m[a.k])) eski[a.k] = t.m[a.k]; });
      const tasindi = t.bolumId !== b.id;
      const degisti = Object.keys(eski).length > 0;
      sonuc.madde[m.id] = { tur: degisti ? 'degisti' : 'ayni', eski, siraDegisti: false, tasindi, eskiBolum: tasindi ? t.bolumAd : null, eskiSira: t.sira };
      if (degisti) S.degisen++;
      if (tasindi) S.sira++;
      else ayniBolumdeki.push({ id: m.id, tabanSira: t.sira });
    });
    const yerinde = yerindeKalanlar(ayniBolumdeki.map((x) => x.tabanSira));
    ayniBolumdeki.forEach((x, i) => { if (!yerinde.has(i)) { sonuc.madde[x.id].siraDegisti = true; S.sira++; } });
  });
  const yBolumId = new Set(Y.bolumler.map((b) => b.id));
  T.bolumler.forEach((b, i) => {
    const giden = b.maddeler.filter((m) => !yMaddeId.has(m.id));
    if (!yBolumId.has(b.id)) { sonuc.silinenBolumler.push({ bolum: b, sira: i, maddeler: giden }); S.bolumSilinen++; S.bolumMaddeSilinen += giden.length; return; }
    b.maddeler.forEach((m, j) => { if (!yMaddeId.has(m.id)) { sonuc.silinenMaddeler.push({ madde: m, bolumId: b.id, bolumAd: b.ad, sira: j }); S.silinen++; } });
  });
  S.toplam = S.degisen + S.eklenen + S.silinen + S.sira + S.bolumDegisen + S.bolumEklenen + S.bolumSilinen + S.alanDegisen + S.alanEklenen + S.alanSilinen;
  return sonuc;
}

/** Kısa özet metni: "4 madde düzenlendi · 2 madde eklendi · 1 madde silindi · 1 maddenin yeri değişti" */
export function ozetMetni(s) {
  if (!s || !s.toplam) return 'Değişiklik yok';
  const p = [];
  if (s.degisen) p.push(s.degisen + ' madde düzenlendi');
  if (s.eklenen) p.push(s.eklenen + ' madde eklendi');
  if (s.silinen) p.push(s.silinen + ' madde silindi');
  if (s.sira) p.push(s.sira + ' maddenin yeri değişti');
  if (s.bolumEklenen) p.push(s.bolumEklenen + ' bölüm eklendi');
  if (s.bolumSilinen) p.push(s.bolumSilinen + ' bölüm silindi' + (s.bolumMaddeSilinen ? ' (içindeki ' + s.bolumMaddeSilinen + ' maddeyle)' : ''));
  if (s.bolumDegisen) p.push(s.bolumDegisen + ' bölüm adı değişti');
  const a = (s.alanDegisen || 0) + (s.alanEklenen || 0) + (s.alanSilinen || 0);
  if (a) p.push(a + ' üst bilgi değişikliği');
  return p.join(' · ');
}
