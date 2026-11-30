/* =============================================================================
   Erişim Gözden Geçirme (30.11.2026) — SAF HESAPLAMA. Firebase importu YOKTUR: okuma sayfada (erisim.html, portal.html)
   yapılır, burada yalnız sınıflandırılır.
   Kişi bazlı erişim listelerindeki (primAyar / gorusmeAyar / savunmaAyar → erisim.hidler) her hesap kimliği (hid):
     • hesap durumu   : hesaplar/{hid}.aktif — güvenlik kuralı erişim için aktif == true şartı arar (gecerli())
     • çalışan durumu : İK Sistemi Çalışan Listesi (satisVeri/mrPersonel → aktif / ayrilan); hid = hesapId(tc)
   ile karşılaştırılır. Sınıflar:
     normal      hesap açık + aktif çalışan
     riskli      hesap açık + ayrılmış (aktiflerde yok, ayrılanlarda var) → erişim GERÇEKTEN sürüyor
     kapali      hesap kapalı ya da hiç yok → erişim zaten yok, yalnız liste temizliği
     bulunamadi  hesap açık ama Çalışan Listesi'nde yok (TC eksik / hatalı ya da kadro dışı) → İK teyidi
   Ekranda ad ve TC yoktur: yalnız sayı ve kısa kod (hid'in ilk 6 hanesi). Kayıt (erisimGozden/{YYYY-AA}) yalnız sayı tutar.
   Otomatik silme YOKTUR: çıkarma her modülün kendi erişim penceresinden yapılır.
   ============================================================================= */

export const MODULLER = [
  { k: 'prim', ad: 'Müdür Prim Sistemleri', belge: 'primAyar', sayfa: 'prim.html', yol: 'sayfanın üstündeki “Erişim” düğmesi' },
  { k: 'gorusme', ad: 'Görüşme Detayları', belge: 'gorusmeAyar', sayfa: 'gorusme.html', yol: 'sayfanın üstündeki “Erişim” düğmesi' },
  { k: 'savunma', ad: 'Savunma Talepleri · İK ekibi', belge: 'savunmaAyar', sayfa: 'savunma.html#/ayarlar', yol: 'Ayarlar › İK ekibi' }
];

export const SINIFLAR = [
  { k: 'normal', ad: 'Normal', uzun: 'Aktif çalışan, hesabı açık' },
  { k: 'riskli', ad: 'Ayrılmış · hesap açık', uzun: 'İşten ayrılmış ama hesabı hâlâ açık: erişimi sürüyor' },
  { k: 'kapali', ad: 'Hesap kapalı', uzun: 'Hesabı kapalı ya da silinmiş: erişimi yok, yalnız listede kalmış' },
  { k: 'bulunamadi', ad: 'Bulunamadı', uzun: 'Hesabı açık ama Çalışan Listesi’nde yok' }
];

/** Son gözden geçirmeden bu kadar gün sonra "gecikti" sayılır (aylık ritim + birkaç gün pay) */
export const GECIKME_GUN = 35;

/** Kısa kod: hesap kimliğinin ilk 6 hanesi (büyük harf). Modül erişim pencerelerinde kişinin adının yanında da yazar. */
export const kisaKod = (hid) => String(hid || '').slice(0, 6).toUpperCase();

/** Kayıt anahtarı: YYYY-AA (yerel saat) */
export const ayAnahtari = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');

const tcListesi = (dizi) => (Array.isArray(dizi) ? dizi : [])
  .map((p) => String((p && p.tc) || '').replace(/\D/g, ''))
  .filter((t) => t.length === 11);

/** Çalışan Listesi → Map(hid → 'aktif' | 'ayrildi'). Hem aktiflerde hem ayrılanlarda olan (yeniden işe giriş) aktif sayılır.
    hesapId: ortak/kimlik.js → hesapId (TC'nin SHA-256 özeti; TC tarayıcıdan çıkmaz, hiçbir yere yazılmaz). */
export async function personelHaritasi(personel, hesapId) {
  const m = new Map();
  const ayr = await Promise.all(tcListesi(personel && personel.ayrilan).map((t) => hesapId(t)));
  const akt = await Promise.all(tcListesi(personel && personel.aktif).map((t) => hesapId(t)));
  ayr.forEach((h) => m.set(h, 'ayrildi'));
  akt.forEach((h) => m.set(h, 'aktif'));
  return m;
}

/** Tek erişim listesi → { liste, normal, riskli, kapali, bulunamadi, kodlar:{ riskli:[], kapali:[], bulunamadi:[] } }
    hesaplar: Map(hid → { aktif }) · personel: personelHaritasi() sonucu */
export function siniflandir(hidler, hesaplar, personel) {
  const s = { liste: 0, normal: 0, riskli: 0, kapali: 0, bulunamadi: 0, kodlar: { riskli: [], kapali: [], bulunamadi: [] } };
  const tekil = [...new Set((Array.isArray(hidler) ? hidler : []).filter((h) => typeof h === 'string' && h))];
  tekil.forEach((hid) => {
    const h = hesaplar.get(hid);
    const acik = !!(h && h.aktif === true);
    const d = personel.get(hid);
    const sinif = !acik ? 'kapali' : d === 'aktif' ? 'normal' : d === 'ayrildi' ? 'riskli' : 'bulunamadi';
    s.liste++;
    s[sinif]++;
    if (sinif !== 'normal') s.kodlar[sinif].push(kisaKod(hid));
  });
  Object.values(s.kodlar).forEach((l) => l.sort());
  return s;
}

/** Modüller toplamı (aynı kişi birden çok listede olabilir: bunlar KİŞİ değil ERİŞİM sayısıdır) */
export function toplam(sonuc) {
  const t = { liste: 0, normal: 0, riskli: 0, kapali: 0, bulunamadi: 0 };
  MODULLER.forEach((m) => { const x = sonuc[m.k]; if (x) Object.keys(t).forEach((a) => { t[a] += x[a] || 0; }); });
  return t;
}

/** Kayıt gövdesindeki özet (kural: egOzetGecerli) — yalnız sayılar, kod ve kimlik YOK */
export function kayitOzeti(sonuc) {
  const o = {};
  MODULLER.forEach((m) => {
    const x = sonuc[m.k];
    o[m.k] = { liste: x.liste, normal: x.normal, riskli: x.riskli, kapali: x.kapali, bulunamadi: x.bulunamadi };
  });
  return o;
}

/** Firestore zamanı / Date / ISO → Date | null */
export function tarihAl(v) {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v) ? null : v;
  if (typeof v.toDate === 'function') { try { return v.toDate(); } catch (e) { return null; } }
  if (typeof v.seconds === 'number') return new Date(v.seconds * 1000);
  const d = new Date(v);
  return isNaN(d) ? null : d;
}

/** İki tarih arasındaki takvim günü (saat farkı yok sayılır) */
export function gunFarki(once, simdi = new Date()) {
  const a = new Date(once.getFullYear(), once.getMonth(), once.getDate());
  const b = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate());
  return Math.round((b - a) / 86400000);
}

/** En son gözden geçirme zamanı (kayıtlar içinde en yeni tarih) */
export function sonTarih(kayitlar) {
  const t = (kayitlar || []).map((k) => k.tarih).filter(Boolean).sort((a, b) => b - a);
  return t[0] || null;
}

/* ---------------------------------------------------------------- OKUMA (Firestore işlevleri dışarıdan verilir)
   fs = { db, doc, getDoc, getDocs, collection } — bu dosya Firebase'i kendisi içe aktarmaz (sayfa verir; test kopyası taklidini verir). */

/** erisimGozden kayıtları → { kayitlar:[{ ay, tarih, ozet }] (yeniden eskiye), kayitHata } */
export async function kayitlariOku(fs) {
  try {
    const qs = await fs.getDocs(fs.collection(fs.db, 'erisimGozden'));
    const l = [];
    qs.forEach((d) => { const x = d.data() || {}; if (/^\d{4}-\d{2}$/.test(d.id)) l.push({ ay: d.id, tarih: tarihAl(x.tarih), ozet: x.ozet || {} }); });
    return { kayitlar: l.sort((a, b) => (a.ay < b.ay ? 1 : a.ay > b.ay ? -1 : 0)), kayitHata: null };
  } catch (e) { return { kayitlar: [], kayitHata: e }; }
}

const yetkiMetni = (e) => (e && e.code === 'permission-denied' ? 'yetki yok' : ((e && e.message) || String(e || 'bilinmeyen hata')));

/** Üç erişim listesi + hesaplar + Çalışan Listesi + kayıtlar → sınıflandırılmış durum.
    Hesaplar ya da Çalışan Listesi okunamazsa `hata` dolu döner ve sınıflandırma YAPILMAZ (yanlış "bulunamadı" üretmesin).
    Bir modülün listesi okunamazsa o modül `moduller[k].hata` ile işaretlenir, sayıları 0 olur (kayıt düğmesi kapanır). */
export async function durumOku(fs, hesapId) {
  const R = { hata: '', moduller: {}, sonuc: null, top: null, personelTarih: null, aktifSayi: 0, kayitlar: [], kayitHata: null };
  const listeler = await Promise.all(MODULLER.map(async (m) => {
    try {
      const s = await fs.getDoc(fs.doc(fs.db, m.belge, 'erisim'));
      const x = s.exists() ? (s.data() || {}) : {};
      return { k: m.k, var: s.exists(), hidler: Array.isArray(x.hidler) ? x.hidler : [], guncelleme: tarihAl(x.guncelleme), hata: null };
    } catch (e) { return { k: m.k, var: false, hidler: [], guncelleme: null, hata: e }; }
  }));
  const hesaplar = new Map();
  let personel = null;
  try {
    const qs = await fs.getDocs(fs.collection(fs.db, 'hesaplar'));
    qs.forEach((d) => { const x = d.data() || {}; hesaplar.set(d.id, { aktif: x.aktif === true }); });
  } catch (e) { R.hata = 'Hesap listesi okunamadı (' + yetkiMetni(e) + ').'; }
  try {
    const s = await fs.getDoc(fs.doc(fs.db, 'satisVeri', 'mrPersonel'));
    personel = s.exists() ? (s.data() || null) : null;
  } catch (e) { R.hata = R.hata || ('Çalışan Listesi okunamadı (' + yetkiMetni(e) + ').'); }
  if (!R.hata && (!personel || !Array.isArray(personel.aktif) || !personel.aktif.length)) R.hata = 'Çalışan Listesi boş ya da bulunamadı (İK Sistemi › personel listesi). Karşılaştırma yapılamaz.';
  const k = await kayitlariOku(fs);
  R.kayitlar = k.kayitlar; R.kayitHata = k.kayitHata;
  listeler.forEach((l) => { R.moduller[l.k] = { var: l.var, hata: l.hata, guncelleme: l.guncelleme }; });
  if (!R.hata) {
    const ph = await personelHaritasi(personel, hesapId);
    R.aktifSayi = personel.aktif.length;
    R.personelTarih = tarihAl(personel.guncelleme);
    R.sonuc = {};
    listeler.forEach((l) => { R.sonuc[l.k] = siniflandir(l.hata ? [] : l.hidler, hesaplar, ph); });
    R.top = toplam(R.sonuc);
  }
  return R;
}

/** Rozet { ton:'kotu'|'uyari'|'iyi', metin } — öncelik: riskli > hiç / gecikti > temizlenecek kayıt > temiz */
export function rozet(top, sonTarih, simdi = new Date()) {
  if (top.riskli > 0) return { ton: 'kotu', metin: top.riskli + ' riskli erişim' };
  if (!sonTarih) return { ton: 'uyari', metin: 'Henüz gözden geçirilmedi' };
  if (gunFarki(sonTarih, simdi) > GECIKME_GUN) return { ton: 'uyari', metin: 'Gözden geçirme gecikti' };
  const bekleyen = top.kapali + top.bulunamadi;
  if (bekleyen > 0) return { ton: 'uyari', metin: bekleyen + ' kayıt temizlenecek' };
  return { ton: 'iyi', metin: 'Temiz' };
}
