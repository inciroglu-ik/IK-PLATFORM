/* ============================================================================
   SAVUNMA TALEPLERİ · ortak mantık (25.11.2026) — Firebase import ETMEZ (saf işlevler; testte tarayıcıda denenir)
   - Durumlar, konu listesi, alan sınırları (kural: guvenlik/firestore.rules SAVUNMA bölümü ile birebir)
   - Hukukçu şablonları (27.11.2026: şirket hukuk biriminin örnek formlarına göre yeniden yazıldı):
       · SAVUNMA TALEBİ + 4857 m.109 tebliğ tutanağı (+ çalışanın yazılı savunması sayfası)
       · UYARI BİLDİRİMİ + m.109 tebliğ tutanağı (talep kapandıktan sonra, İK uyarıya karar verirse)
       · olay tespit tutanağı, imtina tutanağı
     Örnek formlardaki olaya özgü kalıplar (kamera kaydı, yaralanma, zarar tutarı, ticari itibar) şablona ALINMADI: olay
     yalnız müdürün bildirdiği metinden gelir. Bilinmeyen bilgi "[BİRİM MÜDÜRÜ / İK TEYİDİ GEREKLİ: …]" ile işaretlenir;
     işaret kalan belge onaylanamaz / indirilemez (teyitEksikleri).
     Şablon talep bilgileriyle ANINDA doldurulur; ofis sahibi "ofis" yazınca Ajan Ofisi'ndeki Hukukçu taslağı talebe
     özel gözden geçirip `kaynak:'hukukcu'` olarak yeniden yazar (İK Kontrol Notu + kontrol listesiyle). İK düzeltip onaylar.
   - İK Kontrol Notu (kontrolNotu): form türü ve gerekçesi, dayanak, 6 iş günü / 1 yıl süreleri, eksik bilgi, kontrol listesi.
   - Belge modeli: { baslik, ust:[[etiket, değer]], paragraflar:[metin], ozel:'savunma'|'uyari'|null, imzalar:[{ baslik, ad, unvan }] }
     Aynı model hem ekranda (HTML önizleme) hem PDF'te (pdfmake, Roboto: Türkçe karakterli) kullanılır. m.109 tebliğ tutanağı
     sabit metindir, PDF'e otomatik eklenir (düzenlenemez, eksiksiz kalır).
   - Hukuki görüş değildir; İK'nın onaylayacağı taslaktır. İşyeri Çalışma ve Disiplin Yönetmeliği / TİS varsa İK uyarlar.
   ============================================================================ */

export const DURUM = {
  ik_onayinda: { ad: 'İK onayında', kisa: 'İK onayında', sinif: 'uy', sira: 1 },
  revizyon: { ad: 'Müdürde düzeltmede (eksik bilgi)', kisa: 'Düzeltmede', sinif: 'uy', sira: 1 },
  onaylandi: { ad: 'Onaylandı · imza bekleniyor', kisa: 'İmza bekleniyor', sinif: 'bilgi', sira: 2 },
  kapandi: { ad: 'Tamamlandı', kisa: 'Tamamlandı', sinif: 'ok', sira: 3 },
  reddedildi: { ad: 'Reddedildi', kisa: 'Reddedildi', sinif: 'ht', sira: 4 },
  iptal: { ad: 'Geri çekildi', kisa: 'Geri çekildi', sinif: 'n', sira: 5 }
};
export const KONULAR = [
  'Devamsızlık (izinsiz işe gelmeme)',
  'İşe geç gelme / erken ayrılma',
  'Görev ve talimatlara aykırı davranış',
  'Görevin ihmali veya özensiz yapılması',
  'İş sağlığı ve güvenliği kurallarına aykırılık',
  'Müşteriye karşı uygunsuz davranış',
  'İş arkadaşına karşı uygunsuz davranış',
  'Şirket varlığına zarar / kayıp',
  'Kılık kıyafet kurallarına aykırılık',
  'İşyeri kurallarına aykırılık',
  'Diğer'
];
/* kural ile birebir: metin sınırları */
/* aciklamaEnAz: müdürün uygunsuz durum anlatımı için ekrandaki alt sınır (27.11.2026; kural tabanı 20 karakter kalır) */
export const SINIR = { aciklama: 3000, aciklamaEnAz: 120, sonucEnAz: 15, yer: 120, tanik: 80, not: 1000, paragraf: 2500, paragrafSay: 30, ad: 120, beyan: 1500 };
export const SURE_VARSAYILAN = 3;          /* savunma için tebliğden itibaren iş günü (hukuk birimi formu: üç iş günü; İK değiştirebilir, 1–7) */
export const SIRKET = 'İnciroğlu Otomotiv San. ve Tic. A.Ş.';
/* KULLANICI KURALLARI (27.11.2026): belgelerde TİS'e atıf YOK; şirkette disiplin kurulu olmadığından yevmiye (ücret kesme) cezası
   UYGULANMAZ — yaptırım uyarı ya da fesihtir. "İş arkadaşına karşı uygunsuz davranış" talebinde olayın diğer tarafı ve olayın
   karşılıklı olup olmadığı yazılmadan talep gönderilemez / onaylanamaz. */
export const KONU_IS_ARKADASI = 'İş arkadaşına karşı uygunsuz davranış';
export const KARSILIKLI = [
  { v: 'tek', ad: 'Hayır, tek taraflı (diğer taraf karşılık vermedi)' },
  { v: 'karsilikli', ad: 'Evet, karşılıklı (iki taraf da tartıştı / sataştı)' }
];
export const karsilikliAdi = (v) => (KARSILIKLI.find((x) => x.v === v) || { ad: '' }).ad;
/* Müdürün "daha önce benzer bir durum yaşandı mı" bilgi notu (sözlü uyarı dahil) */
export const ONCEKI_DURUM = [
  { v: 'yok', ad: 'Hayır, bildiğim kadarıyla ilk kez' },
  { v: 'sozlu', ad: 'Evet, daha önce sözlü olarak uyarıldı' },
  { v: 'yazili', ad: 'Evet, daha önce yazılı uyarı / savunma var' }
];
export const oncekiDurumAdi = (v) => (ONCEKI_DURUM.find((x) => x.v === v) || { ad: '' }).ad;
/** İş arkadaşı talebinde olmazsa olmazlar tamam mı (olayın 2. şahsı + karşılıklılık) */
export const isArkadasiEksik = (t) => {
  const o = (t && t.olay) || {};
  if (o.konu !== KONU_IS_ARKADASI) return [];
  const e = [];
  if (!String(o.karsiTaraf || '').trim()) e.push('Olayın 2. şahsının (iş arkadaşının) adı soyadı');
  if (['tek', 'karsilikli'].indexOf(o.karsilikli) < 0) e.push('Olayın tek taraflı mı yoksa karşılıklı mı gerçekleştiği');
  return e;
};
/* Uyarı bildirimi türleri (hukuk biriminin uyarı formları). Kural: guvenlik/firestore.rules svUyariTurleri ile birebir.
   10.12.2026: iş arkadaşı olayı artık 25/II-d (sataşma) ile, müşteri olayı kendi dayanağıyla (TBK m.396 + m.18) eşleşir; önceden
   müşteri olayı "doğruluk ve bağlılık" (25/II-e: "hırsızlık yapmak" alıntısı) türüne düşüyordu. */
export const UYARI_TURLERI = [
  { v: 'israr', ad: 'Tekrar: hatırlatıldığı halde ısrar (25/II-h)' },
  { v: 'devamsizlik', ad: 'Devamsızlık (25/II-g)' },
  { v: 'gorev', ad: 'Görevini gereği gibi yerine getirmeme / talimata aykırılık' },
  { v: 'satasma', ad: 'İş arkadaşına sataşma / uygunsuz davranış (25/II-d)' },
  { v: 'musteri', ad: 'Müşteriye karşı uygunsuz davranış' },
  { v: 'kiyafet', ad: 'Kılık kıyafete aykırı davranış' },
  { v: 'dogruluk', ad: 'Doğruluk ve bağlılığa uymayan davranış (25/II-e)' },
  { v: 'zarar', ad: 'Mala zarar verme' },
  { v: 'isg', ad: 'İş güvenliğini tehlikeye düşürme' },
  { v: 'genel', ad: 'Genel (işyeri kurallarına aykırılık)' }
];
const KONU_UYARI = {
  'Devamsızlık (izinsiz işe gelmeme)': 'devamsizlik', 'İşe geç gelme / erken ayrılma': 'genel', 'Görev ve talimatlara aykırı davranış': 'gorev',
  'Görevin ihmali veya özensiz yapılması': 'gorev', 'İş sağlığı ve güvenliği kurallarına aykırılık': 'isg', 'Müşteriye karşı uygunsuz davranış': 'musteri',
  'İş arkadaşına karşı uygunsuz davranış': 'satasma', 'Şirket varlığına zarar / kayıp': 'zarar', 'Kılık kıyafet kurallarına aykırılık': 'kiyafet',
  'İşyeri kurallarına aykırılık': 'genel', 'Diğer': 'genel'
};
/** Konuya göre önerilen uyarı türü (İK değiştirebilir) */
export const uyariTuruOner = (konu) => KONU_UYARI[konu] || 'genel';
export const uyariTurAdi = (v) => (UYARI_TURLERI.find((x) => x.v === v) || { ad: v || '' }).ad;
/* Eksik bilgi işareti: belgede kalırsa onay / PDF engellenir */
export const teyit = (s) => '[BİRİM MÜDÜRÜ / İK TEYİDİ GEREKLİ: ' + s + ']';
const TEYIT_RE = /\[[^\]]*TEYİDİ GEREKLİ[^\]]*\]/g;
/** Belgede kalan teyit işaretleri (paragraflar, üst bilgi, imza adları) — boş dizi = belge gönderilebilir */
export function teyitEksikleri(d) {
  if (!d) return [];
  const metinler = [d.baslik, d.dipNot].concat(d.paragraflar || [], d.antet || [], d.muhatap || [], (d.ust || []).map((r) => (Array.isArray(r) ? r[1] : r && r.d)), (d.imzalar || []).map((i) => i && i.ad));
  const out = [];
  metinler.forEach((m) => { (String(m || '').match(TEYIT_RE) || []).forEach((x) => { if (out.indexOf(x) < 0) out.push(x); }); });
  return out;
}

/* ---------------------------------------------------------------- yardımcılar */
const trUst = (s) => String(s == null ? '' : s).replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();
/** Ad karşılaştırma anahtarı: Türkçe katlanmış, büyük/küçük ve boşluk duyarsız ("Ali  ÖZ" = "ALİ ÖZ" = "ali öz") */
export function adAnahtari(s) {
  return String(s == null ? '' : s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase()
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}
/** "AHMET YILMAZ" → "Ahmet Yılmaz" (karışık yazım korunur) */
export function adGoster(s) {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  if (!t) return '';
  const kucuk = t.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
  if (t !== trUst(t) && t !== kucuk) return t;
  return kucuk.split(' ').map((w) => (w ? (w[0] === 'i' ? 'İ' : w[0] === 'ı' ? 'I' : w[0].toUpperCase()) + w.slice(1) : w)).join(' ');
}
/** Departman / unvan (Kolay İK büyük harf yazar): "BMW" → "BMW", "HASAR" → "Hasar", "SATIŞ DANIŞMANI" → "Satış Danışmanı",
    "YIKAMA, TESLİMAT VE SHOWROOM BİRİMİ" → "Yıkama, Teslimat ve Showroom Birimi". 4 harfe kadar sözcükler (BMW, PSA, FIAT, ARJ) korunur. */
export function depGoster(s) {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  if (!t || t !== trUst(t)) return t;
  return t.split(' ').map((w, i) => {
    const k = w.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
    if (i > 0 && (k === 've' || k === 'ile')) return k;
    if (w.replace(/[^\p{L}]/gu, '').length <= 4 && /\p{L}/u.test(w)) return w;
    return k ? (k[0] === 'i' ? 'İ' : k[0] === 'ı' ? 'I' : k[0].toUpperCase()) + k.slice(1) : w;
  }).join(' ');
}
export function tarihTr(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : ''; }
export function bugunIso(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
export const epostaGecerli = (s) => /^[a-z0-9._%+-]+@inciroglu\.com\.tr$/i.test(String(s || '').trim());
/** Talep numarası: yıl + kimliğin ilk 5 karakteri (ör. SV-2026-7KQ2D) */
export const talepNo = (id, yil) => 'SV-' + (yil || new Date().getFullYear()) + '-' + String(id || '').slice(0, 5).toUpperCase();
const temiz = (s, n) => Array.from(String(s == null ? '' : s).replace(/[<>]/g, '').replace(/[ \t]+/g, ' ').trim()).slice(0, n).join('');

/* ---------------------------------------------------------------- şablonlar */
/** İşe giriş tarihi: "05.03.2024" ya da "2024-03-05" → "05.03.2024"; yoksa '' */
export function girisTr(s) {
  const t = String(s == null ? '' : s).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return tarihTr(t);
  const m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(t);
  return m ? m[1].padStart(2, '0') + '.' + m[2].padStart(2, '0') + '.' + m[3] : '';
}
/* 08.12.2026 hukuk talimatı (2. metin, madde 5): test / sistem değerleri ("deneme", "test", "xxx" …) belgeye taşınmaz — gerçek talepte
   yer alanına "deneme" yazılınca savunma talebinde "deneme konumunda" çıkmıştı. Yalnız alanın TAMAMI böyleyse boşaltılır
   ("deneme sürüşü alanı" gibi gerçek ifadeler korunur). */
const TEST_DEGER = /^(deneme\d*|denem|test\w*|x+|asd\w*|abc\w*|qwe\w*|a+|yok|bilinmiyor|belirsiz|0+|1+|123\w*)$/;
export const testDegeriMi = (s) => { const k = adAnahtari(s); return !k || TEST_DEGER.test(k); };
export const yerTemiz = (s) => { const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return testDegeriMi(t) ? '' : t; };
/* "Kayıt yok", "Yazılı kural bulunmuyor", "bilinmiyor" gibi YOKLUK beyanları bilgi sayılmaz: belgeye “kural: Yazılı kural yok” yazılmaz,
   madde "yok / bilinmiyor" sayılır (en çok 4 sözcük + yokluk sözcüğü; daha uzun cümle gerçek bilgi kabul edilir) */
const YOK_IFADE = /^((\w+ ){0,4}(yok|yoktur|bulunmuyor|bulunmamaktadir|bulunmamakta|mevcut degil\w*|bilinmiyor|bilinmemektedir|belirsiz|tespit edilemedi|tespit edilemiyor)|hayir)$/;
export const yokIfadesiMi = (s) => { const k = adAnahtari(s); return !!k && k.length <= 60 && YOK_IFADE.test(k); };
/** Kalkan maddesi gerçekten dolu mu (en az 2 karakter, test değeri ya da yokluk beyanı değil) — form, kalkan ve belge aynı ölçütü kullanır */
export const bilgiDolu = (s) => { const v = String(s == null ? '' : s).replace(/[<>]/g, '').trim(); return v.length >= 2 && !testDegeriMi(v) && !yokIfadesiMi(v); };
/** Firestore zaman damgası / Date / ISO metin → ISO gün ('' bilinmiyorsa) */
export function gunIso(z) {
  if (!z) return '';
  if (typeof z === 'string') return /^\d{4}-\d{2}-\d{2}/.test(z) ? z.slice(0, 10) : '';
  if (typeof z.toDate === 'function') return bugunIso(z.toDate());
  if (z instanceof Date) return bugunIso(z);
  if (typeof z.seconds === 'number') return bugunIso(new Date(z.seconds * 1000));
  return '';
}
/** Müdürün eksik bilgi listesinden verdiği ek bilgiler (olay.ek: kural / sonuc / kayit) — açıklamaya EKLENMEZ (eylem tanımayı bozmasın) */
const ekBilgi = (t, a) => { const v = String(((((t && t.olay) || {}).ek) || {})[a] || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim(); return bilgiDolu(v) ? v : ''; };
const yokMu = (t, a) => ((((t && t.olay) || {}).yok) || []).indexOf(a) >= 0;
function bilgi(t) {
  const c = t.calisan || {}, o = t.olay || {};
  return {
    ad: adGoster(c.ad), unvan: depGoster(c.unvan), dep: depGoster(c.departman), bolum: c.bolum || '', giris: girisTr(c.giris),
    tarih: tarihTr(o.tarih), saat: o.saat || '', yer: yerTemiz(o.yer), konu: o.konu || '', aciklama: String(o.aciklama || '').trim(),
    ogrenme: o.ogrenme && o.ogrenme !== o.tarih ? tarihTr(o.ogrenme) : '',
    taniklar: (o.taniklar || []).filter(Boolean).map(adGoster), mudur: adGoster((t.mudur || {}).ad), mudurUnvan: (t.mudur || {}).unvan || 'Yönetici',
    karsiTaraf: adGoster(o.karsiTaraf || ''), karsilikli: o.karsilikli || '', onceki: o.onceki || null
  };
}
/* ---------------------------------------------------------------- ARŞİV (27.11.2026)
   Aynı çalışanın önceki savunma talepleri (talepler koleksiyonundan; İK ekibi hepsini görür). Eşleşme: ad (Türkçe katlanmış) +
   unvan aynıysa ya da ad tek ise. Yalnız savunması istenmiş talepler (onaylandi / kapandi) arşive girer. */
export function oncekiSavunmalar(t, talepler) {
  const c = (t && t.calisan) || {}, k = adAnahtari(c.ad), u = adAnahtari(c.unvan);
  if (!k) return [];
  return (talepler || []).filter((x) => x && x.id !== t.id && adAnahtari((x.calisan || {}).ad) === k
      && (!u || !adAnahtari((x.calisan || {}).unvan) || adAnahtari((x.calisan || {}).unvan) === u)
      && (x.durum === 'onaylandi' || x.durum === 'kapandi'))
    .map((x) => ({ id: x.id, no: x.no || '', tarih: (x.olay || {}).tarih || '', konu: (x.olay || {}).konu || '', durum: x.durum,
      imtina: !!(x.kapanis && x.kapanis.tur === 'imtina'), uyari: x.uyari ? x.uyari.tur : '' }))
    .filter((x) => !((t.olay || {}).tarih) || !x.tarih || x.tarih <= (t.olay || {}).tarih)
    .sort((a, b) => (a.tarih < b.tarih ? -1 : a.tarih > b.tarih ? 1 : 0));
}
/** Aynı konudan (aynı eylemden) önceki savunma var mı → 2. ve sonrakinde 25/II-h "ısrar" altyapısı */
export const ayniKonuOnceki = (t, onceki) => (onceki || []).filter((x) => x.konu === ((t.olay || {}).konu || ''));
/* "Dosyanızda daha önce 05.11.2026 tarihinde “Devamsızlık” başlıklı savunmanız bulunmaktadır." */
function dosyaCumlesi(onceki) {
  const l = (onceki || []).filter((x) => x.durum === 'kapandi' || x.durum === 'onaylandi');
  if (!l.length) return '';
  const p = l.map((x) => tarihTr(x.tarih) + ' tarihinde “' + x.konu + '” başlıklı savunma' + (x.imtina ? ' talebi (savunma vermekten imtina edilmiştir)' : (x.durum === 'onaylandi' ? ' talebi' : 'nız')));
  return 'Dosyanızda daha önce ' + (p.length === 1 ? p[0] : p.slice(0, -1).join(', ') + ' ve ' + p[p.length - 1]) + ' bulunmaktadır.';
}
/* İş arkadaşı olayında taraflar ve karşılıklılık cümlesi (yoksa teyit işareti: onay engellenir) */
function taraflarCumlesi(b) {
  if (b.konu !== KONU_IS_ARKADASI) return '';
  const karsi = b.karsiTaraf || teyit('olayın 2. şahsının (iş arkadaşının) adı soyadı ve unvanı');
  const kars = b.karsilikli === 'tek' ? 'Olay sırasında iş arkadaşınızın size herhangi bir karşılık vermediği, olayın tek taraflı olarak gerçekleştiği bildirilmiştir.'
    : b.karsilikli === 'karsilikli' ? 'Olayın iki taraf arasında karşılıklı olarak gerçekleştiği bildirilmiş olup diğer taraf hakkında da ayrıca işlem yapılmaktadır.'
      : teyit('olayın tek taraflı mı (iş arkadaşı karşılık vermedi) yoksa karşılıklı mı gerçekleştiği');
  /* "Ad Soyad (Satış Danışmanı)" → "Ad Soyad (Satış Danışmanı; olayın 2. şahsı)" — çift parantez olmasın */
  const m = b.karsiTaraf ? /^(.*?)\s*\(([^()]*)\)\s*$/.exec(b.karsiTaraf) : null;
  const karsiYazi = m ? m[1] + ' (' + m[2] + '; olayın 2. şahsı)' : karsi + ' (olayın 2. şahsı)';
  return 'Olayın tarafları: ' + (b.ad || '{calisan}') + ' (ilgili çalışan) ve iş arkadaşınız ' + karsiYazi + '. ' + kars;
}
const zamanMetni = (b) => b.tarih + (b.saat ? ' tarihinde saat ' + b.saat + ' sularında' : ' tarihinde') + (b.yer ? ', ' + b.yer + ' konumunda' : '');

/* ---------------------------------------------------------------- HUKUKİ YORUM (27.11.2026 kullanıcı kararı)
   Müdürün olay açıklaması savunma talebine ve uyarı bildirimine OLDUĞU GİBİ yazılmaz. Açıklamadaki eylemler (bağırma, küfür, hakaret,
   tehdit, fiili saldırı, talimata uymama, işe gelmeme …), süre / saat, ortam (müşterilerin ya da diğer çalışanların huzuru), hedef (iş
   arkadaşı / müşteri) ve "daha önce uyarıldı" bilgisi tanınır; olay 4857 sayılı İş Kanunu ve yerleşik Yargıtay uygulaması çerçevesinde,
   ana fikirden sapmadan hukuki dille yeniden yazılır. Girdide olmayan olgu (kamera kaydı, zarar tutarı, yaralanma …) EKLENMEZ.
   Üç seçenek: B fesih yönelimli (varsayılan) · A ölçülü (tespit ve yükümlülük) · C kısa. Eylem tanınamazsa paragraf ayrıntı için olay
   tespit tutanağına gönderme yapar ve İK Kontrol Notu uyarır (tanindi:false). Yargıtay kararı NUMARASI yazılmaz (yalnız yerleşik ilke);
   emsal kararları Hukukçu (Ajan Ofisi) ayrıca ekler.
   11.12.2026 KULLANICI KARARI: müdürün anlatımı ve eksik bilgi cevapları (olumsuz sonuç, kural, kayıt) OLAY TESPİT TUTANAĞINA da aynen
   girmez. Tutanak aynı tanıma motoruyla 3. şahıs tespit diliyle kurulur ("… isimli çalışanın … bağırdığı … tespit edilmiştir"); sonuç
   tanınan kalemlerle, kural yalnız düzenlemenin adıyla, kayıt yalnız numara / kayıt türüyle yazılır. Tanınamayan anlatım ya da sonuç
   belgeye yazılmaz: yerine teyit işareti konur (İK tespit diliyle yazar; işaret kalan belge onaylanamaz) — tutanakta tanınamayan sonuç
   yalnız imzada doldurulacak boş satırdır. */
const katla = (s) => ' ' + adAnahtari(s) + ' ';
/* 6331 değerlendirmesi ve eylem tanıma ortak desenleri (16.12.2026): KKD yalnız kullanmama / çıkarma anlatımıyla ("kask takmıştı" sayılmaz),
   İSG kuralı yalnız aykırılık fiiliyle ("iş güvenliği açısından" sayılmaz) */
const ISG_KKD = /\b(kask|baret|eldiven|gozlu[gk]|maske|yuz siper|siper|kulaklik|kulak tikac|kulak koruyucu|is ayakkabi|celik burun|kkd|kisisel koruyucu|koruyucu (donanim|ekipman|malzeme|giysi|elbise|gozlu[gk]|eldiven|ayakkabi|maske)|reflektorlu yelek|ikaz yelek)\w*( \S+){0,4} (takma(dan|di|mis|yarak|maksizin)|takmay|takilma(dan|di|mis)|kullanma(dan|di|mis|yarak|maksizin)|kullanmay|kullanilma(dan|di|mis)|giyme(den|di|mis|yerek|ksizin)|giymey|giyilme(den|di|mis)|cikar(di|ar|mis|ip|tig)|cikartt|olmadan|olmaksizin|bulunmadan|bulunmaksizin|kullanim\w* (kurallar\w* )?(uyma|uymay|aykiri|ihlal))\w*|\b(kask|baret|eldiven|gozluk|maske|kkd|siper)(siz|suz)\w*/;
/* emniyet kemeri: araçta güvenlik donanımı (m.19/2-a), yüksekte çalışmada kişisel koruyucu donanım (m.19/2-b) — bağlama göre isgDegerlendirme */
const ISG_KEMER = /\bemniyet kemer\w*( \S+){0,4} (takma(dan|di|mis|yarak|maksizin)|takmay|takilma(dan|di|mis)|kullanma(dan|di|mis|yarak|maksizin)|kullanmay|cikar(di|ar|mis|ip|tig)|olmadan|olmaksizin|bulunmadan)\w*/;
const ISG_HIZ = /\b(hiz (sinir|limit)\w*( \S+){0,2} (as|ust|uyma|uymay|ihlal|gec)\w*|asiri hiz\w*|yuksek hiz\w*)/;
const ISG_KURAL = /\b(is guvenlig|isg|is sagligi ve guvenlig|guvenlik kural|guvenlik talimat|guvenlik tedbir|guvenlik onlem|emniyet kural|emniyet tedbir)\w*( \S+){0,3} (uyma(di|mis|yarak|dan|mak|dig)|uymay|uyulma(di|mis|dig)|aykiri|ihlal|hice say|riayet etme)\w*|\bis(in)? guvenligini tehlikeye\w*/;
/* Kişisel menfaat tanıma (17.12.2026): para / tutar geçen metinde kendi hesaba / cebe alma ya da üzerine geçirme; zimmete geçirme; rüşvet
   alma / verme / isteme; kendine ya da kişisel menfaat sağlama. Sayılmaz: olumsuz fiil ("almadığı", "sağlamadığı"), yakın olumsuzluk
   ("… dair bulgu yok", "amacı olmadığını"), "kendi üzerine düşen", "farkında", "Şirkete çıkar sağlamak". */
const MF_OLUMSUZ = '(?!m[ae][dyzms])(?!\\w*(?: \\w+){0,4} (degil|yok|olmad|olmam|bulunmad|bulunmam)\\w*)';
const MF_PARA = '(?=.*\\b(tl|lira|para\\w*|ucret\\w*|tutar\\w*|odeme\\w*|bedel\\w*|kapora\\w*|nakit\\w*|nakd\\w*|tahsil\\w*|fark(i|ini|in|tan)?|avans\\w*|komisyon\\w*)\\b)';
const MENFAAT_RE = new RegExp('^' + MF_PARA + '.*?\\b((kendi|sahsi|kisisel) (banka |sahsi |kisisel )?(hesab|ceb)\\w* (\\w+ ){0,2}?(al|aktar|yatir|gecir|koy|at|gonder|cek|havale|transfer|tahsil)' + MF_OLUMSUZ
  + '|cebine (koy|at|indir)' + MF_OLUMSUZ + '|uzerine gecir' + MF_OLUMSUZ + ')'
  + '|\\bzimmetine gecir' + MF_OLUMSUZ
  + '|\\brusvet\\w* (\\w+ ){0,2}?(al|ver|iste|talep et|teklif et|kabul et)' + MF_OLUMSUZ
  + '|\\b(kendine|kendisine|kendi lehine|sahsina|sahsi|kisisel|haksiz) (\\w+ ){0,2}?(menfaat|cikar|kazanc)\\w* (sagla|temin et|elde et)' + MF_OLUMSUZ);
/* [anahtar, desen (katlanmış metin), "-dığınız" biçimi, ağır mı] — sıra metindeki mantıksal sıradır */
const EYLEMLER = [
  ['gelmeme', /\b(ise gelme\w*|gelmedi\w*|devamsiz\w*|ise gelmey\w*)/, 'işe gelmediğiniz', false],
  ['gec', /\b(gec gel\w*|gec kal\w*|gecik\w*|gec geldi\w*)/, 'işe geç geldiğiniz', false],
  ['erken', /\berken (ayril\w*|cik\w*|git\w*)/, 'işten erken ayrıldığınız', false],
  ['habersiz', /\b(haber verme\w*|habersiz\w*|izinsiz\w*|izin alma\w*|bilgi verme\w*|mazeret\w* bildirme\w*)/, 'yetkili amirinize önceden bilgi vermediğiniz', false],
  ['telefonYanit', /\btelefon\w* (cevap|yanit|acma|cikma)\w*/, 'telefonla yapılan aramalara yanıt vermediğiniz', false],
  ['pdks', /\bpdks\w*( \w+){0,3} (yok|bulunma\w*)/, 'PDKS kayıtlarında giriş kaydınızın bulunmadığı', false],
  ['bagirma', /\b(bagir\w*|yuksek ses\w*|sesini yukselt\w*|hayki\w*)/, 'yüksek sesle bağırdığınız', false],
  ['kufur', /\b(kufur\w*|kufre\w*|kufred\w*|kufret\w*|sinkaf\w*|sov(du|erek|mek|ust)\w*|argo\w*|mustehcen\w*|agza alinmayacak)/, 'küfür içeren sözler sarf ettiğiniz', true],
  ['hakaret', /\b(hakaret\w*|asagila\w*|onur\w* kir\w*|haysiyet\w*|aptal\w*|salak\w*|gerizekali\w*)/, 'aşağılayıcı ve hakaret içeren ifadeler kullandığınız', true],
  ['tehdit', /\b(tehdit\w*|gozdag\w*)/, 'tehdit içeren ifadeler kullandığınız', true],
  ['saldiri', /\b(vurdu\w*|vurarak|vurmak\w*|vurmaya|itti\w*|itekle\w*|tokat\w*|yumruk\w*|darp\w*|saldir\w*|tekme\w*|yaka paca)/, 'fiili saldırıda bulunduğunuz', true],
  ['kavga', /\bkavga\w*/, 'kavgaya karıştığınız', true],
  /* 17.12.2026: görevle bağlantılı kişisel menfaat ve belgede sahtecilik → 4857 m.25/II-e (doğruluk ve bağlılığa uymayan davranış).
     Olay bu sınıfta somut özetle yazılır (olayOzeti). Tanıma dar tutulur (MENFAAT_RE): yanlış tanıma çalışana fesih nitelendirmesi yükler. */
  ['menfaat', MENFAAT_RE, 'görevinizle bağlantılı olarak kendinize menfaat sağladığınız', true],
  ['sahte', /\bsahte (fatura|belge|evrak|imza|makbuz|rapor|senet|dekont|kayit|kayd|ekspertiz|teklif)\w*|\bimza\w* taklit\w*|\btahrif\w*|\bsahtecilik\w*/, 'gerçeğe aykırı belge ya da kayıt kullandığınız', true],
  /* 08.12.2026 (gerçek talep: tahsilat prosedürü): prosedür / tahsilat / kontrol-onay aykırılıkları. Metin olayYorumu'nda tutar ve
     "işlemi tamamlama" bilgisiyle zenginleşir; burada yalnız tanıma. */
  ['prosedur', /\b(prosedur\w*|yonerge\w*|usul\w*)( \w+){0,8} (uyma\w*|uymay\w*|aykiri\w*|ihlal\w*|disina\w*|gerekmektey\w*|gerekirken|gerektigi halde)/, 'Şirket prosedürlerine ve talimatlarına aykırı hareket ettiğiniz', false],
  ['tahsilat', /\b(tahsilat\w*|tahsil\w*|odeme\w*|bedel\w*)( \w+){0,3} (yapmadan|yapilmadan|yapmadi\w*|yapilmadi\w*|yapmamis\w*|yapilmamis\w*|almadan|alinmadan|almadi\w*|alinmadi\w*|almamis\w*|alinmamis\w*|etmeden|edilmeden|etmedi\w*|edilmedi\w*|etmemis\w*|edilmemis\w*|gerceklestirmeden|gerceklestirmedi\w*)/, 'yapılması gereken tahsilatı gerçekleştirmediğiniz', false],
  ['kontrol', /\b(kontrol\w*|onay\w*|denetim\w*|denetle\w*|gozetim\w*|takib\w*)( \w+){0,4} (yerine getirmeme\w*|yerine getirmedi\w*|yerine getirmemis\w*|yapmadan|yapilmadan|yapmadi\w*|yapilmadi\w*|yapmamis\w*|yapilmamis\w*|etmeden|edilmeden|etmedi\w*|edilmedi\w*|etmemis\w*|edilmemis\w*|ihmal\w*)/, 'işlemin kontrol ve onay sorumluluğunu yerine getirmediğiniz', false],
  ['talimat', /\b(talimat\w*|emr\w*)( \w+){0,3} (uyma\w*|yerine getirme\w*|yapma\w*|redd\w*|itiraz\w*)/, 'verilen talimata uymadığınız', false],
  ['gorevRed', /\b(gorev\w*|is\w*)( \w+){0,3} (yapmadi\w*|yapmayacag\w*|reddet\w*|yerine getirme\w*|yapmay\w*)/, 'size verilen görevi yerine getirmediğiniz', false],
  /* 11.12.2026: "Görevin ihmali veya özensiz yapılması" konusunun en sık anlatımı (tanınmazsa tutanak da teyit işareti alır) */
  ['ozensiz', /\b(ozensiz\w*|dikkatsiz\w*|savsakla\w*|gelisiguzel\w*|bastan savma\w*|ozen goster(me|mi)\w*)/, 'işinizi gereken özen ve dikkatle yapmadığınız', false],
  ['telefon', /\b(telefon\w*|cep\w*)( \w+){0,2} (kullan\w*|oyna\w*|mesgul\w*|ilgilen\w*|konus\w*)/, 'çalışma süresi içinde kişisel telefonla meşgul olduğunuz', false],
  /* 16.12.2026: KKD yalnız kullanmama / çıkarma anlatımıyla; genel İSG kuralı aykırılığı ayrı kalem (KKD yoksa KKD yazılmaz) */
  ['kkd', ISG_KKD, 'iş sağlığı ve güvenliği kurallarına ve kişisel koruyucu donanım kullanma yükümlülüğüne uymadığınız', false],
  ['isgKural', ISG_KURAL, 'iş sağlığı ve güvenliği kurallarına uymadığınız', false],
  ['kemer', ISG_KEMER, 'emniyet kemeri takma kuralına uymadığınız', false],
  ['hiz', ISG_HIZ, 'hız sınırına uymadığınız', false],
  ['sigara', /\bsigara\w*/, 'sigara içilmesi yasak olan alanda sigara içtiğiniz', false],
  ['alkol', /\b(alkol\w*|sarhos\w*|ickili\w*)/, 'işyerine alkollü geldiğiniz', true],
  ['uyuma', /\b(uyudu\w*|uyurken|uyuyor\w*|uyuklu\w*)/, 'çalışma süresi içinde uyuduğunuz', false],
  ['hasar', /\b(hasar(?!siz)\w*|kaza(?!siz|n(?!in\b))\w*|carpt\w*|kirdi\w*|kirild\w*|kaybet\w*|kayb\w*)/, 'Şirket varlığının zarar görmesine yol açtığınız', false],   /* yalnız kayıp anlatılırsa "kaybına" (eylemBilesenleri); "hasarsız", "kazasız", "kazanç / kazandı" hasar değildir (17.12.2026) */
  ['kiyafet', /\b(kiyafet\w*|uniforma\w*|yaka kart\w*|kilik\w*|tayt\w*|sort\b|sortla\w*|esofman\w*|terlik\w*|sandalet\w*|atlet\w*|kolsuz\w*|mini etek\w*|kapuson\w*)/, 'kılık kıyafet kurallarına uymadığınız', false]
];
/* Kılık kıyafet aykırılığında hangi kıyafet (28.11.2026, gerçek talep: "taytla işe gelmiştir") — paragrafta adıyla yazılır */
const KIYAFETLER = [[/\btayt\w*/, 'tayt'], [/\b(sort\b|sortla\w*)/, 'şort'], [/\besofman\w*/, 'eşofman'], [/\bterlik\w*/, 'terlik'], [/\bsandalet\w*/, 'sandalet'],
  [/\batlet\w*/, 'atlet'], [/\bkolsuz\w*/, 'kolsuz üst'], [/\bmini etek\w*/, 'mini etek'], [/\bkapuson\w*/, 'kapüşonlu üst']];
/* Konunun ilk (fiil) cümlesi asıl eylemi zaten söylüyorsa yorum paragrafında tekrarlanmaz */
const KONU_ASIL = { 'Devamsızlık (izinsiz işe gelmeme)': ['gelmeme'], 'İşe geç gelme / erken ayrılma': ['gec', 'erken'], 'Kılık kıyafet kurallarına aykırılık': ['kiyafet'] };
const birlestir = (l) => (l.length <= 1 ? l.join('') : l.slice(0, -1).join(', ') + ' ve ' + l[l.length - 1]);

/* ---------------------------------------------------------------- UYGUNSUZLUK · SONUÇ · RİSK (08.12.2026 kullanıcı kararı)
   Her savunma metninde dört unsur bulunur: (1) tespit edilen uygunsuz durum (somut fiil, hukuki dil), (2) uygunsuzluğun doğurduğu
   sonuçlar (açıklamada geçen tutar, hukuki süreç, ek maliyet, müşteri ilişkisi …), (3) oluşturduğu riskler ve işyeri düzenine / güven
   ilişkisine etkisi, (4) mevzuat ve İş Kanunu kapsamındaki riskler. Girdide olmayan olgu EKLENMEZ: tutar, tarih ve hukuki işlem yalnız
   açıklamadan alınır. Açıklamada "X hakkında, … nedeniyle" biçiminde kişi bazlı sorumluluk satırları varsa (ör. işlemi yürüten
   çalışan / birim yöneticileri) talebin çalışanına ait satır isnat olarak yazılır; başka kişiye ait satır bu çalışana yüklenmez. */
const UNLU_EK = { a: 'ığınız', ı: 'ığınız', e: 'iğiniz', i: 'iğiniz', o: 'uğunuz', u: 'uğunuz', ö: 'üğünüz', ü: 'üğünüz' };
const IYELIK = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' };
const trKucuk = (s) => String(s || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
const sonUnlu = (s) => { const m = /[aeıioöuü](?=[^aeıioöuü]*$)/.exec(trKucuk(s)); return m ? m[0] : 'a'; };
const ilkKucuk = (s) => { const t = String(s || ''); return t ? trKucuk(t[0]) + t.slice(1) : t; };
/** "tahsilat prosedürüne uymaması" → "tahsilat prosedürüne uymadığınız"; "… yerine getirmemesi" → "… yerine getirmediğiniz";
    "yapması" → "yaptığınız". Son kelime -mA + -sI / -lArI değilse boş döner. */
export function ikinciKisi(ifade) {
  const s = String(ifade || '').replace(/\s+/g, ' ').trim().replace(/[.,;:]+$/, '');
  const m = /^(.*?)(\S+?)(ması|mesi|maları|meleri)$/u.exec(s);
  if (!m) return '';
  const kok = m[2], son = trKucuk(kok.slice(-1));
  return m[1] + kok + ('pçtkfhsş'.indexOf(son) >= 0 ? 't' : 'd') + UNLU_EK[sonUnlu(kok)];
}
/* "Birim yöneticileri" → "birim yöneticisi"; "Servis müdürleri" → "servis müdürü" */
const tekile = (s) => ilkKucuk(String(s || '').trim().replace(/(\S+?)(leri|ları)$/u, (x, kok) => kok + (/[aeıioöuü]$/.test(trKucuk(kok)) ? 's' : '') + IYELIK[sonUnlu(kok)]));
/** Açıklamadaki kişi bazlı sorumluluk satırları: "İşlemi yürüten … hakkında, tahsilat prosedürüne uymaması nedeniyle" */
export function sorumlulukSatirlari(ham) {
  const s = String(ham || '').replace(/\r/g, '');
  const re = /([^\n,;:.]{2,90}?)\s+hakk[ıi]nda\s*[,:]?\s*([^\n;]{3,240}?)\s+nedeniyle/giu;
  const out = []; let m;
  while ((m = re.exec(s))) out.push({ kisi: m[1].trim(), gerekce: m[2].replace(/^[\s,]+/, '').trim(), bas: m.index, son: re.lastIndex });
  return out;
}
const YONETICI_RE = /\b(mudur\w*|yonetici\w*|sef\w*|sorumlu\w*|direktor\w*|amir\w*|lider\w*|koordinator\w*)/;
/** Talebin çalışanına ait sorumluluk satırı (ad soyadla; yoksa yönetici unvanı ↔ "birim yöneticileri"; yoksa kısa unvan satırı) */
function benimSatirim(satirlar, t) {
  if (!satirlar.length) return null;
  const c = (t && t.calisan) || {}, ad = adAnahtari(c.ad).split(' ').filter(Boolean), unvan = adAnahtari(c.unvan);
  const adVar = (k) => ad.length >= 2 && (' ' + k + ' ').indexOf(' ' + ad[0] + ' ') >= 0 && (' ' + k + ' ').indexOf(' ' + ad[ad.length - 1] + ' ') >= 0;
  const r = satirlar.find((x) => adVar(adAnahtari(x.kisi)));
  if (r) return Object.assign({ adla: true }, r);
  if (unvan && YONETICI_RE.test(unvan)) { const y = satirlar.find((x) => YONETICI_RE.test(adAnahtari(x.kisi)) && adAnahtari(x.kisi).split(' ').length <= 4); if (y) return Object.assign({ adla: false }, y); }
  if (unvan) { const u = satirlar.find((x) => adAnahtari(x.kisi).indexOf(unvan) >= 0 && adAnahtari(x.kisi).split(' ').length <= 4); if (u) return Object.assign({ adla: false }, u); }
  return null;
}
/** Çalışanın kendi olayı: başka kişilere ait sorumluluk satırları çıkarılmış açıklama (eylem / sonuç tanıma bunun üzerinden) */
function kendiMetni(t) {
  const ham = String(((t && t.olay) || {}).aciklama || ''), sat = sorumlulukSatirlari(ham), ben = benimSatirim(sat, t);
  if (!sat.length) return ham;
  let s = ham;
  sat.slice().reverse().forEach((x) => { if (!ben || x.bas !== ben.bas) s = s.slice(0, x.bas) + ' ' + s.slice(x.son); });
  return s;
}
/** İsnat: "işlemi yürüten çalışan sıfatıyla tahsilat prosedürüne uymadığınız" (satır yoksa boş) */
function isnatMetni(t) {
  const ben = benimSatirim(sorumlulukSatirlari(((t && t.olay) || {}).aciklama), t);
  if (!ben) return null;
  const kisi = ben.kisi.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  let sifat = '';
  if (ben.adla) {
    const ilk = adAnahtari((t.calisan || {}).ad).split(' ')[0], k = kisi.split(' ');
    const i = k.findIndex((w) => adAnahtari(w) === ilk), on = i > 0 ? k.slice(0, i) : [];
    if (on.length && on.length <= 4 && /(en|an)$/.test(trKucuk(on[on.length - 1]))) sifat = ilkKucuk(on.join(' ')) + ' çalışan sıfatıyla ';
  } else sifat = tekile(kisi) + ' sıfatıyla ';
  const fiil = ikinciKisi(ben.gerekce);
  const g = katla(ben.gerekce);
  return { metin: sifat + (fiil || ben.gerekce.replace(/[.,;:]+$/, '') + ' hususunda sorumluluğunuz bulunduğu'),
    kontrol: /\b(kontrol\w*|onay\w*|denetim\w*|denetle\w*|gozetim\w*)/.test(g),
    prosedur: /\b(prosedur\w*|talimat\w*|yonerge\w*|usul\w*|kural\w*|tahsil\w*|odeme\w*)/.test(g) };
}
/* Tutar: "60.176,68 TL" / "60176,68 ₺" / "12.500 TL" (yalnız açıklamadan) — ilk tutar (tahsilat / alacak tutarı) */
const TUTAR_KALIP = '(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:,\\d{1,2})?)\\s*(TL|₺|TRY|Türk Lirası|lira)(?![\\p{L}\\d])';
function tutarBul(ham) {
  const m = new RegExp(TUTAR_KALIP, 'iu').exec(String(ham || ''));
  return m ? m[1] + ' TL' : '';
}
/* 15.12.2026 (denetçi bulgusu): maliyet / zarar / hasar tutarı yalnız o sözcüğün geçtiği cümleden. Birden çok tutar varsa "toplam"
   sözcüğünün ardındaki (ör. "X TL parça ve Y TL işçilik olmak üzere toplam Z TL"); değer bildiren tutar ("… TL değerindeki araç")
   maliyet sayılmaz. Bulunamazsa tutar yazılmaz. */
function bagliTutar(cs, re) {
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (!re.test(katla(c))) continue;
    const g = new RegExp(TUTAR_KALIP, 'giu');
    let m, ilk = '', toplam = '';
    while ((m = g.exec(c))) {
      const sonra = adAnahtari(c.slice(g.lastIndex, g.lastIndex + 30)).split(' ')[0] || '';
      if (/^(degerinde\w*|degerli\w*|bedelli\w*|fiyatli\w*|kiymetinde\w*)$/.test(sonra)) continue;
      if (!ilk) ilk = m[1];
      if (!toplam && /\b(toplam|toplamda|toplami|genel toplam)( [a-z]+){0,2}$/.test(adAnahtari(c.slice(Math.max(0, m.index - 40), m.index)))) toplam = m[1];
    }
    if (toplam || ilk) return (toplam || ilk) + ' TL';
  }
  return '';
}
/** Olaya ilişkin kayıt numaraları (iş emri / fatura / icra dosyası / sipariş / servis kaydı) — en çok 3.
    "İş emri no: 2026-00123", "12345 numaralı iş emri", "2026/1234 E. sayılı icra dosyası". Belirteç rakam içermeli;
    "no / numaralı / :" yoksa en az 5 karakter olmalı ve tutar (60.176,68) olmamalı. */
export function kayitNolari(ham) {
  const h = String(ham || ''), low = h.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();   /* uzunluk korunur → belirteç asıl metinden alınır */
  const TUR = (s) => (/^i[şs] ?emri|^ie$/.test(s) ? 'iş emri' : /^fatura/.test(s) ? 'fatura' : /^icra/.test(s) ? 'icra dosyası' : /^sipari/.test(s) ? 'sipariş' : 'servis kaydı');
  const L = '(i[şs] ?emr[iı]\\w*|ie|faturan?\\w*|icra dosya\\w*|sipari[şs]\\w*|servis kayd\\w*)';
  const TOK = '([a-zçğıöşü]{0,4}[-/]?\\d[0-9a-zçğıöşü/-]{1,24})';
  const out = [], ekle = (tur, tok) => { const s = tur + ' no ' + tok.replace(/[-/]$/, ''); if (out.indexOf(s) < 0 && out.length < 3) out.push(s); };
  const r1 = new RegExp('(?:^|[^\\p{L}])' + L + '\\s*(no\\.?|numaras[ıi]|nolu|numaral[ıi]|[:#])?\\s*[:#]?\\s*' + TOK + '(?![.,]\\d)', 'gdu');
  let m;
  while ((m = r1.exec(low))) { const tok = h.slice(m.indices[3][0], m.indices[3][1]); if (m[2] || tok.length >= 5) ekle(TUR(m[1]), tok); }
  const r2 = new RegExp('(?:^|[^\\p{L}\\d])(\\d[0-9a-zçğıöşü/-]{2,24}(?:\\s*e\\.)?)\\s*(?:numaral[ıi]|nolu|no\'?lu|sayıl[ıi])\\s*' + L, 'gdu');
  while ((m = r2.exec(low))) ekle(TUR(m[2]), h.slice(m.indices[1][0], m.indices[1][1]).replace(/\s+/g, ' '));
  return out;
}
/** Uygunsuzluğun açıklamada geçen sonuçları → isim cümlecikleri ("… tahsil edilememesi", "… zorunda kalması" …) */
/* 08.12.2026 hukuk talimatı (2. metin, madde 4): FİİLİ ve MUHTEMEL / PLANLANAN ayrımı. Henüz gerçekleşmemiş işlem (icra takibi, haciz,
   yakalama şerhi, tazminat istemi …) gerçekleşmiş gibi yazılmaz. Her işlem KENDİ fiiline bakılarak ayrı sınıflanır: işlem sözcüğünden
   sonraki ilk belirleyici sözcük (en çok 6, sayılar sayılmaz) ya da hemen önündeki ortaç ("başlatılan icra takibi"). Gelecek / olasılık /
   "-ması için" / olumsuz geçmiş → planlanan; olumlu geçmiş ya da süren → fiili; belirleyici sözcük yoksa temkinli varsayılan: planlanan. */
const SOZ_NOTR = /^(alacak\w*|alacag\w*|kendi\w*|efendi|simdi|alti|ucreti|tespiti|maddi|kredi|ihtiyati)$/;
const SOZ_PLAN = /(gerek|planlan|dusunul|gundem|muhtemel|olasi|ihtimal|henuz|hazirlan|beklen|acak|ecek|acag|eceg|abil|ebil|masi|mesi)|(mak|mek)$/;
const SOZ_OLUMSUZ = /(ma|me)(di|du|mis|mus)(k|m|n|niz|nuz|lar|ler|tir|tur)?$/;
const SOZ_SUREN = /(makta|mekte)(dir|lar|ler|dirler)?$|(iyor|uyor)(lar|uz|sunuz)?$/;
const SOZ_EDILGEN = /(il|ul|n|l)(di|du|mis|mus)(k|lar|ler|tir|tur|lardir|lerdir)?$/;
const FIIL_KOK = /^(basla|baslat|basvur|ac|koy|konul|gonder|cek|ver|uygula|yap|gec|git|gid|ode|harca|tahsil|kes|dog|olus|ol|cik|yatir|isle|gercekles|ugra|katlan|et|ed|kal|tut|bildir|yaz|sun|getir|gir|al|dus|yansi|tamamla|yurut|duzenle|kesinles|sonuclan)/;
const GECMIS_EK = /(di|du|ti|tu)(k|m|n|niz|nuz|lar|ler)?$|(mis|mus)(tir|tur|ti|tu|lar|ler|lardir|lerdir)?$/;
function sozDurumu(s) {
  if (!s || SOZ_NOTR.test(s)) return null;
  /* amaç bildiren "icra takibi için dosya avukata verildi": işlem amaçtır, henüz yapılmamıştır */
  if (/^(icin|amaciyla|maksadiyla|uzere)$/.test(s) || SOZ_PLAN.test(s) || SOZ_OLUMSUZ.test(s)) return 'plan';
  if (SOZ_SUREN.test(s) || SOZ_EDILGEN.test(s) || (FIIL_KOK.test(s) && GECMIS_EK.test(s))) return 'fiili';
  return null;
}
/** kc: katlanmış cümle; re: işlem kalıbı (g bayrağı yok). 'fiili' | 'plan' | null (cümlede yok) */
function islemDurumu(kc, re) {
  const g = new RegExp(re.source, 'g'); let m, sonuc = null;
  while ((m = g.exec(kc))) {
    if (!m[0]) { g.lastIndex++; continue; }
    const once = kc.slice(0, m.index).trim().split(' ').filter(Boolean), onceki = once[once.length - 1] || '';
    const sonra = kc.slice(m.index + m[0].length).trim().split(' ').filter((w) => w && !/^\d+$/.test(w)).slice(0, 6);
    let d = null;
    if (/(acak|ecek)$/.test(onceki)) d = 'plan';
    else if (onceki.length >= 6 && /(ilan|ulan|ilen|ulen|nan|nen)$/.test(onceki) && !/(ma|me)(yan|yen)$/.test(onceki)) d = 'fiili';
    /* kalıp fiili de içeriyorsa ("hasar oluşmuş", "hasarlanmıştır", "hasara uğramış") önce o fiile bakılır; isim ("icra takibi",
       "maliyeti") belirleyici değildir, sonraki sözcüklere geçilir (15.12.2026) */
    let j = -1;
    if (!d) d = sozDurumu(m[0].trim().split(' ').pop());
    for (let i = 0; !d && i < sonra.length; i++) { d = sozDurumu(sonra[i]); j = i; }
    /* "hasar oluşmuş olabilir / olması muhtemel": kipli yardımcı sözcük sonucu belirsizleştirir → planlanan / muhtemel (denetçi bulgusu) */
    if (d === 'fiili' && /^(olabil|olabilecek|olmasi|olmali|olacak|olacag|olasi|muhtemel|ihtimal|gibi|denil|sanil|zannedil|iddia|dusunul|tahmin)/.test(sonra[j + 1] || '')) d = 'plan';
    /* pencerede belirleyici sözcük yoksa (uzun sayım cümlesi) cümlenin yüklemi: Türkçede ana fiil sondadır */
    if (!d) { const tum = kc.trim().split(' ').filter(Boolean); d = sozDurumu(tum[tum.length - 1] || ''); }
    if (d === 'fiili') return 'fiili';
    sonuc = 'plan';
  }
  return sonuc;
}
/* "zarar yoktur", "hasar oluşmadı", "araç çizilmedi" gibi OLUMSUZ yan cümleler sonuç sayılmaz (yalnız o yan cümle düşer) */
const OLUMSUZ_RE = /\b((zarar|hasar|masraf|maliyet|kayip|sikayet|tahribat|cizik|gocuk|kirik|yaralan|huzursuz|gerginlik|rahatsiz)\w*( \w+){0,3} (yok|yoktur|bulunmuyor\w*|bulunmamaktadir|tespit edilemedi\w*|\w+(medi|madi|memis|mamis)\w*)|\w*(cizil|kiril|hasarlan|gocu|beklet|ertelen|aksa|gecik|yaralan|zedelen|bozul|etkilen)\w*(medi|madi|memis|mamis)\w*)\b/;
/* cümlelere böl: kısaltma noktaları ve sayı içindeki noktalar (60.176,68 · 12.03.2026) bölmez (lookbehind YOK: eski Safari) */
const cumleler = (s) => String(s || '').replace(/(^|[^\p{L}])(vb|vs|bkz|no|No|NO|ör|Ör|örn|Sn|sn)\./gu, '$1$2').replace(/(\d)\.(?=\d)/g, '$1\u0001')
  .split(/[.;!?\n]/).map((x) => x.replace(/\u0001/g, '.').trim()).filter(Boolean);
/* sayı içindeki virgül (60.176,68) bölmez; olumsuz yan cümle yoksa cümle olduğu gibi kalır */
const yanCumleTemiz = (c) => {
  const p = c.split(/,(?!\d)| ama | fakat | ancak | ve /i), kalan = p.filter((x) => x.trim() && !OLUMSUZ_RE.test(katla(x)));
  return kalan.length === p.filter((x) => x.trim()).length ? c : kalan.join(', ').trim();
};
/** Uygunsuzluğun açıklamada (ve müdürün eksik bilgi listesindeki "sonuç" cevabında) geçen sonuçları → isim cümlecikleri.
    planli: henüz gerçekleşmemiş (planlanan / muhtemel) olarak yazılan kalemler */
export function sonucKalemleri(t) {
  const ham0 = [kendiMetni(t), ekBilgi(t, 'sonuc')].filter(Boolean).join('\n');
  const cs = cumleler(ham0).map(yanCumleTemiz).filter(Boolean);
  const ham = cs.join('. '), k = katla(ham), tutar = tutarBul(ham), l = [], planli = [];
  let mt = '';
  /* işlemin durumu: herhangi bir cümlede fiili ise fiili; aksi halde (plan ya da belirsiz) planlanan */
  const durumu = (re) => (cs.some((c) => islemDurumu(katla(c), re) === 'fiili') ? 'fiili' : 'plan');
  /* 17.12.2026 (gerçek talep): "araç alacağı müşteri" (gelecek zaman sıfat-fiili) alacak değildir — "alacak" yalnız tahsil / ödeme / borç /
     icra bağlamıyla aynı cümlede; "… alacağı müşteri / kişi / araç" kalıbı hiç sayılmaz (belgeye uydurma "alacağın tahsil edilememesi" girmişti) */
  const alacak = /\b(tahsil edileme\w*|odenmeme\w*|odenmedi\w*|tahsil edilmeme\w*)/.test(k) || cs.some((c) => {
    const kc = katla(c);
    return /\balacag\w*/.test(kc) && !/\balacag(i|in|ini)\b (musteri|kisi|arac|araba|urun|parca|mal|ev|yer|kimse|biri)\w*/.test(kc)
      && /\b(tahsil\w*|odenme\w*|odenmedi\w*|odeme\w*|vade\w*|borc\w*|icra\w*|haciz\w*|hacz\w*|cari\w*|fatura\w*|senet\w*|alacakli\w*|sirket alacag\w*)/.test(kc);
  });
  if (alacak) l.push((tutar ? tutar + ' tutarındaki ' : '') + 'Şirket alacağının tahsil edilememesi');
  const ISLEM = [[/\bicra takib\w*|\bicraya\b/, 'icra takibi', 'icra'], [/\b(haciz\w*|hacz\w*)/, 'haciz', 'ha(?:ciz|czi)'], [/\byakalama serh\w*/, 'yakalama şerhi', 'yakalama'],
    [/\bdava\w*/, 'dava', 'dava'], [/\bihtarname\w*/, 'ihtarname', 'ihtarname']];
  const GENEL_RE = /\b(hukuki|yasal) (surec|yol|islem)\w*/;
  const islem = ISLEM.filter((x) => x[0].test(k));
  const fiili = islem.filter((x) => durumu(x[0]) === 'fiili'), plan = islem.filter((x) => fiili.indexOf(x) < 0);
  const genel = !islem.length && GENEL_RE.test(k) ? durumu(GENEL_RE) : '';
  const fiiliVar = fiili.length > 0 || genel === 'fiili';
  if (fiiliVar) {
    const tm = fiili.length ? new RegExp('(\\d{1,2}[./]\\d{1,2}[./]\\d{4})\\s*tarihinde[^.\\n]{0,140}?(' + fiili.map((x) => x[2]).join('|') + ')', 'iu').exec(ham) : null;
    l.push((alacak ? 'alacağın tahsili için ' : '') + 'Şirketimizin hukuki süreç başlatmak zorunda kalması'
      + (fiili.length ? ' (' + (tm ? girisTr(tm[1]) + ' tarihinde ' : '') + fiili.map((x) => x[1]).join(' / ') + ' işlemi uygulanması dahil)' : ''));
  }
  if (plan.length || genel === 'plan') {
    const s = (alacak && !fiiliVar ? 'alacağın tahsili için ' : '') + 'Şirketimizce ' + (fiiliVar ? 'ayrıca ' : '') + 'hukuki yollara'
      + (plan.length ? ' (' + plan.map((x) => x[1]).join(' / ') + ')' : '') + ' başvurulmasının gündeme gelmesi';
    l.push(s); planli.push(s);
  }
  /* "avukata talimat verildi" ücret değildir: yalnız "avukatlık …" / "avukat ücreti" / "vekâlet ücreti" masraf sayılır */
  const masraf = [[/\bavukatlik\w*|\bavukat (ucret|masraf|gider)\w*|\bvekalet ucret\w*/, 'avukatlık ücreti'], [/\bicra masraf\w*|\bicra gider\w*/, 'icra masrafları'], [/\b(mahkeme masraf\w*|yargilama gider\w*)/, 'yargılama giderleri']]
    .filter((x) => x[0].test(k)).map((x) => x[1]);
  const MASRAF_RE = /\b(avukatlik\w*|avukat (ucret|masraf|gider)\w*|vekalet ucret\w*|icra masraf\w*|icra gider\w*|mahkeme masraf\w*|yargilama gider\w*|ek maliyet\w*|ek masraf\w*|maliyet\w*|masraf\w*)/;
  const hasarRe = /\b(hasar (gor|olus|meydana|ver)\w*|hasara (ugra|yol ac|neden ol|sebep ol)\w*|hasarlan\w*|tahribat\w*|kirild\w*|cizil\w*|gocuk\w*)/;
  if (masraf.length || MASRAF_RE.test(k)) {
    /* 15.12.2026 (gerçek talep: araç hasarı + onarım maliyeti): gerçekleşmiş hasar ayrı kalem; tutar (alacak tutarı değilse ve masraf türü
       sayılmadıysa) maliyet kalemine yazılır — "onarım / tamir" maliyeti adıyla, ilk ekspertiz / tahmini tespit "ilk tespitlere göre" diye */
    if (!alacak && hasarRe.test(k) && durumu(hasarRe) === 'fiili') l.push((cs.some((c) => hasarRe.test(katla(c)) && /\barac\w*/.test(katla(c))) ? 'araçta ' : '') + 'hasar oluşması');
    mt = !alacak && !masraf.length ? bagliTutar(cs, MASRAF_RE) : '';
    const tt = mt
      ? (/\b(ilk (ekspertiz|tespit|inceleme|degerlendirme)\w*|on (tespit|ekspertiz|inceleme)\w*|tahmin\w*|yaklasik\w*)/.test(k) ? 'ilk tespitlere göre ' : '') + mt + ' tutarında ' : '';
    const onarim = /\b(onarim\w*|tamir\w*)/.test(k);
    if (durumu(MASRAF_RE) !== 'fiili') { const s = (masraf.length ? birlestir(masraf) + ' gibi ' : '') + (tt ? tt + (onarim ? 'onarım maliyeti' : 'ek maliyet') + ' doğmasının muhtemel olması' : 'ek maliyetlerin doğmasının muhtemel olması'); l.push(s); planli.push(s); }
    else l.push((masraf.length ? birlestir(masraf) + ' gibi ' : '') + (tt ? tt + (onarim ? 'onarım maliyeti doğması' : 'ek maliyete katlanılması') : 'ek maliyetlere katlanılması'));
  } else if (!alacak && /\b(zarar\w*|mali kayip|maddi kayip|kayba ugra\w*)/.test(k)) { mt = bagliTutar(cs, /\b(zarar\w*|mali kayip|maddi kayip|kayba ugra\w*)/); l.push('Şirketimizin ' + (mt ? mt + ' tutarında ' : '') + 'maddi zarara uğraması'); }
  else if (!alacak && hasarRe.test(k)) { mt = bagliTutar(cs, hasarRe); l.push((mt ? mt + ' tutarında ' : '') + (/\btahribat\w*/.test(k) && !/\bhasar\w*/.test(k) ? 'tahribat' : 'hasar') + ' oluşması'); }
  if (/\bsikayet\w*/.test(k) && /\bmusteri\w*/.test(k)) l.push('müşteri şikâyetine yol açılması');
  else if (/\bmusteri\w* (iliski\w*|memnuniyet\w*|sadakat\w*|kayb\w*|kaybet\w*|magdur\w*)/.test(k) || (/\bmusteri\w*/.test(k) && /\bolumsuz\w*/.test(k) && l.length)) l.push('müşteri ilişkisinin olumsuz etkilenmesi');
  if (/\b(ticari itibar\w*|itibar\w* (zede\w*|zarar\w*|kayb\w*|olumsuz\w*)|itibarin\w*|imaj\w*|prestij\w*)/.test(k)) l.push('Şirketimizin ticari itibarının zedelenmesi');
  if (/\b(is akis\w*|aksadi\w*|aksamasi\w*|aksatt\w*|is durdu\w*|isler durdu\w*|hizmet durdu\w*)/.test(k)) l.push('iş akışının aksaması');
  else if (/\b(teslim\w*( \w+){0,3} gecik\w*|gec teslim\w*|gecikmeye (yol|neden|sebep)\w*)/.test(k)) l.push('işin / teslimatın gecikmesi');
  /* 11.12.2026: sonuç belgeye yalnız tanınan kalemlerle girer (müdürün cümlesi aynen yazılmaz) → davranış olaylarında sık bildirilen
     sonuçlar da tanınır. Girdide olmayan sonuç EKLENMEZ: her kalem açıklamada ya da müdürün sonuç cevabında geçen sözcüğe dayanır. */
  if (/\bmusteri\w*( \w+){0,3} (beklet\w*|bekle(di|mek|mis|yerek|mek zorunda)\w*)/.test(k)) l.push('müşterinin bekletilmesi');
  if (/\brandevu\w*( \w+){0,3} (ertelen\w*|iptal\w*|aksa\w*|kacir\w*|gecik\w*|kayd\w*)/.test(k)) l.push('müşteri randevusunun aksaması');
  if (/\bmusteri\w*( \w+){0,3} rahatsiz\w*/.test(k)) l.push('müşterilerin rahatsız olması');
  else if (/\b(calisan\w*|personel\w*|ekip\w*|arkadas\w*)( \w+){0,3} rahatsiz\w*/.test(k)) l.push('diğer çalışanların rahatsız olması');
  if (/\b(huzursuz\w*|gerginli\w*|gerildi\w*|gerilmis\w*|is barisi\w*|calisma barisi\w*)/.test(k)) l.push('işyerinde huzursuzluk oluşması');
  if (/\bmotivasyon\w*/.test(k)) l.push('ekip motivasyonunun olumsuz etkilenmesi');
  if (/\b(kotu ornek\w*|olumsuz ornek\w*)/.test(k)) l.push('diğer çalışanlara olumsuz örnek oluşturulması');
  if (/\b(is yuku\w*|isleri\w*|isini\w*|gorevi\w*)( \w+){0,4} (diger|baska) (calisan|personel|arkadas)\w*/.test(k) || /\b(diger|baska) (calisan|personel|arkadas)\w*( \w+){0,4} (ustlen\w*|yapmak zorunda\w*|devral\w*)/.test(k)) l.push('iş yükünün diğer çalışanlara aktarılması');
  if (/\b(zaman kayb\w*|vakit kayb\w*|is gucu kayb\w*)/.test(k)) l.push('iş gücü ve zaman kaybı yaşanması');
  if (/\bsatis\w* (kayb\w*|kaybet\w*|kacir\w*|iptal\w*)/.test(k)) l.push('satış kaybı yaşanması');
  if (/\bguven\w* (sars\w*|zedele\w*|kayb\w*|azal\w*|kotuye kullan\w*)/.test(k)) l.push('güven ilişkisinin zedelenmesi');
  if (/\bdisiplin\w*( \w+){0,2} (bozul\w*|zayifla\w*|zedelen\w*)/.test(k)) l.push('işyeri disiplininin zedelenmesi');
  if (/\bhizmet kalite\w*/.test(k)) l.push('hizmet kalitesinin olumsuz etkilenmesi');
  if (/\byaralan\w*/.test(k)) l.push('yaralanma meydana gelmesi');
  else if (/\b(kaza riski\w*|kaza tehlike\w*|ramak kala\w*|can guvenlig\w*|tehlikeye at\w*|tehlike olustur\w*|tehlikeli durum\w*)/.test(k)) l.push('iş kazası tehlikesinin doğması');
  if (!l.some((x) => /şikâyet/.test(x)) && /\bsikayet\w*/.test(k)) l.push('şikâyete konu olunması');
  /* tutar: belgeye yazılan tutar (alacakta ilk tutar; maliyet / zarar / hasarda o cümleye bağlı tutar) */
  return { kalemler: l, tutar: alacak ? tutar : mt, planli, zarar: alacak || masraf.length > 0 || /\b(zarar\w*|ek maliyet\w*|masraf\w*|mali kayip|maddi kayip)/.test(k) || hasarRe.test(k) };
}
/* Uygunsuzluğun riskleri ve işyeri düzenine etkisi: [uzun, kısa]. Fesih sözü YOK (A ölçülü seçenekte de kullanılır). */
const RISK = {
  prosedur: ['Şirket prosedür ve talimatlarına uyulmaması; iş süreçlerine yerleştirilmiş kontrol mekanizmalarını işlevsiz bırakmakta, Şirketimizi mali kayıp, hukuki uyuşmazlık ve ek maliyet riskleriyle karşı karşıya bırakmakta, iş akışını ve müşteri ilişkilerini olumsuz etkilemekte, diğer çalışanlar nezdinde kurallara uyum bilincini zayıflatarak işyeri düzenini bozmakta ve işçi ile işveren arasında bulunması gereken güven ilişkisini zedelemektedir.',
    'Prosedüre aykırılık işyeri düzenini bozmakta ve Şirketimizi mali ve hukuki risklerle karşı karşıya bırakmaktadır.'],
  kontrol: ['Yönetsel kontrol ve onay görevinin yerine getirilmemesi; birimdeki işlemlerin denetimsiz kalmasına, hataların zamanında tespit edilip önlenememesine ve Şirketimizin mali kayıp ile hukuki uyuşmazlık riskleriyle karşı karşıya kalmasına yol açmakta; yöneticilik görevinin gerektirdiği özen ve gözetim yükümlülüğüyle bağdaşmamakta ve birim içinde kurallara uyum bilincini zayıflatarak işyeri düzenini olumsuz etkilemektedir.',
    'Kontrol ve onay görevinin yerine getirilmemesi işlemlerin denetimsiz kalmasına ve Şirketimizin mali ve hukuki risklerle karşılaşmasına yol açmaktadır.'],
  'Görevin ihmali veya özensiz yapılması': ['Görevin gereken özenle yerine getirilmemesi; iş süreçlerinde hata ve gecikmelere, Şirketimizin maddi zarara ve hukuki risklere maruz kalmasına, müşteri memnuniyetinin ve Şirketimizin ticari itibarının zedelenmesine yol açabilecek nitelikte olup işyerindeki çalışma düzenini ve işçi ile işveren arasındaki güven ilişkisini olumsuz etkilemektedir.',
    'Görevin özensiz yapılması Şirketimizi maddi ve hukuki risklerle karşı karşıya bırakmakta ve çalışma düzenini olumsuz etkilemektedir.'],
  'İş sağlığı ve güvenliği kurallarına aykırılık': ['İş sağlığı ve güvenliği kurallarına uyulmaması; çalışanın kendisinin, diğer çalışanların ve işyerinde bulunan üçüncü kişilerin hayatını ve sağlığını tehlikeye atabilecek, iş kazası ve meslek hastalığı riskini artıracak niteliktedir. Bu tür aykırılıklar 6331 sayılı Kanun kapsamında işverenin idari ve hukuki sorumluluğunu gündeme getirebileceği gibi işyerindeki güvenlik kültürünü ve çalışma düzenini de zedelemektedir.',
    'Aykırılık çalışanların sağlık ve güvenliğini tehlikeye atmakta ve işverenin 6331 sayılı Kanun kapsamındaki sorumluluğunu gündeme getirebilmektedir.'],
  'Müşteriye karşı uygunsuz davranış': ['Müşteriye yönelik uygunsuz davranış; müşteri memnuniyetini doğrudan etkilemekte ve müşteri kaybı riskini doğurmakta, temsil edilen markalar ve Şirketimizin ticari itibarı açısından olumsuz sonuçlar yaratmakta, şikâyet ve hukuki uyuşmazlık riskini artırmakta ve işyerindeki hizmet düzenini bozmaktadır.',
    'Davranış müşteri memnuniyetini ve Şirketimizin ticari itibarını zedelemekte, hizmet düzenini bozmaktadır.'],
  'İş arkadaşına karşı uygunsuz davranış': ['İş arkadaşına yönelik uygunsuz davranış; çalışanlar arasındaki karşılıklı saygıyı ve iş barışını bozmakta, ekip içi iletişimi ve iş birliğini zayıflatmakta, benzer davranışların yaygınlaşması riskini doğurmakta ve işverenin çalışanların kişiliğini koruma ve gözetme borcu (6098 sayılı Türk Borçlar Kanunu m.417) kapsamında önlem almasını gerektirmektedir.',
    'Davranış çalışanlar arasındaki iş barışını ve işyeri düzenini bozmaktadır.'],
  'Şirket varlığına zarar / kayıp': ['Şirket varlığının zarar görmesi ya da kaybı; Şirketimizin doğrudan maddi zarara uğramasına, iş süreçlerinin aksamasına ve ek maliyetlere yol açmakta, Şirket mallarının korunmasına ilişkin işyeri düzenini ve işçi ile işveren arasındaki güven ilişkisini zedelemektedir.',
    'Olay Şirketimizi maddi zarara uğratmakta ve işyeri düzenini zedelemektedir.'],
  'Devamsızlık (izinsiz işe gelmeme)': ['İzinsiz ve mazeretsiz devamsızlık; iş planlamasını ve iş akışını aksatmakta, iş yükünün diğer çalışanlara aktarılmasına ve hizmetin gecikmesine yol açmakta, işyerindeki çalışma düzenini ve disiplini bozmaktadır.',
    'Devamsızlık iş akışını aksatmakta ve çalışma düzenini bozmaktadır.'],
  'İşe geç gelme / erken ayrılma': ['Çalışma saatlerine uyulmaması; iş planlamasını ve müşterilere sunulan hizmetin sürekliliğini aksatmakta, iş yükünün diğer çalışanlara aktarılmasına yol açmakta ve işyerindeki çalışma düzeni ile disiplinini zayıflatmaktadır.',
    'Çalışma saatlerine uyulmaması hizmetin sürekliliğini ve çalışma düzenini aksatmaktadır.'],
  'Kılık kıyafet kurallarına aykırılık': ['Kılık kıyafet kurallarına uyulmaması; müşterilerimiz nezdinde Şirketimizin ve temsil edilen markaların kurumsal imajını zedelemekte, kurallara uyum konusunda diğer çalışanlar açısından olumsuz örnek oluşturmakta ve işyeri düzenini bozmaktadır.',
    'Kurallara aykırı kıyafet kurumsal imajı zedelemekte ve işyeri düzenini bozmaktadır.'],
  genel: ['Bildirilen uygunsuzluk; iş süreçlerinin ve çalışma düzeninin aksamasına, Şirketimizin maddi ve hukuki risklerle karşılaşmasına ve diğer çalışanlar açısından olumsuz örnek oluşturulmasına yol açabilecek nitelikte olup işçi ile işveren arasında bulunması gereken güven ilişkisini zedelemektedir.',
    'Uygunsuzluk çalışma düzenini aksatmakta ve Şirketimizi maddi ve hukuki risklerle karşı karşıya bırakmaktadır.'],
  /* 17.12.2026: görevle bağlantılı kişisel menfaat / belgede sahtecilik (m.25/II-e) — olgu eklemez, yalnız risk niteliği */
  menfaat: ['Görev nedeniyle yürütülen işlemlerin kişisel menfaat sağlamak amacıyla kullanılması; Şirketimizin maddi zarara uğramasına, müşterilerin mağdur olmasına, Şirketimizin müşteriler ve temsil edilen markalar nezdindeki güvenilirliğinin ve ticari itibarının zedelenmesine, hukuki ve cezai uyuşmazlıkların doğmasına yol açabilecek nitelikte olup işçi ile işveren arasında bulunması gereken güven ilişkisini temelden sarsmaktadır.',
    'Davranış işçi ile işveren arasındaki güven ilişkisini temelden sarsmakta ve Şirketimizi maddi, hukuki ve itibar risklerine maruz bırakmaktadır.']
};
const TAZMIN = 'Ayrıca işçinin, işini yaparken kusuruyla işverene verdiği zarardan sorumlu olduğu 6098 sayılı Türk Borçlar Kanunu’nun 400. maddesinde düzenlenmiş olup Şirketimizin uğradığı zararın tazminine ilişkin yasal hakları saklıdır.';
function riskAnahtari(konu, i, isnat) {
  if (!isnat && (i.eylem.indexOf('menfaat') >= 0 || i.eylem.indexOf('sahte') >= 0)) return 'menfaat';
  if (isnat ? isnat.kontrol : (i.eylem.indexOf('kontrol') >= 0 && i.eylem.indexOf('tahsilat') < 0)) return 'kontrol';
  if ((isnat ? isnat.prosedur : (i.eylem.indexOf('prosedur') >= 0 || i.eylem.indexOf('tahsilat') >= 0)) || konu === 'Görev ve talimatlara aykırı davranış') return 'prosedur';
  return RISK[konu] ? konu : 'genel';
}
/** Açıklamadan tanınan bilgiler (metnin kendisi döndürülmez) */
export function olayIsaretleri(t) {
  const o = (t && t.olay) || {}, ham = kendiMetni(t), k = katla(ham);
  const eylem = EYLEMLER.filter((e) => e[1].test(k));
  const sure = (/(\d{1,3})\s*(dakika|dk\b|saat\b)/i.exec(ham.toLocaleLowerCase('tr')) || []);
  const saat = (/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b(?![.\/]\d)/.exec(ham) || []);
  const uslup = /\b(uslup\w*|kaba\w*|saygisiz\w*|terbiyesiz\w*|seviyesiz\w*|nezaketsiz\w*)/.test(k) || (/\buygunsuz\b/.test(k) && eylem.some((e) => ['bagirma', 'kufur', 'hakaret'].indexOf(e[0]) >= 0));
  return {
    eylem: eylem.map((e) => e[0]), agir: eylem.some((e) => e[3]), uslup,
    musteri: /\bmusteri\w*/.test(k),
    alenen: /\b(toplum (icinde|icerisinde|onunde)|herkesin (onunde|icinde|gozu onunde)|ekib\w* (onunde|icinde)|arkadas\w* onunde|calisan\w* (onunde|yaninda|huzurunda)|alenen|kalabalik\w*)/.test(k),
    isArkadasi: o.konu === KONU_IS_ARKADASI || /\b(ekip arkadas\w*|is arkadas\w*|calisma arkadas\w*|mesai arkadas\w*|meslektas\w*)/.test(k),
    hatirlatma: /\b(hatirlat\w*|uyar\w*|ikaz\w*|soylenmesine ragmen|defalarca|tekrar\w*|yine)/.test(k),
    sure: sure[1] ? sure[1] + ' ' + (/^sa/.test(sure[2]) ? 'saat' : 'dakika') : '', saat: saat[1] ? saat[1].padStart(2, '0') + ':' + saat[2] : ''
  };
}
/* "Ad Soyad (Satış Danışmanı)" → "Satış Danışmanı Ad Soyad isimli iş arkadaşınıza" */
function karsiHitap(karsi) {
  const m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(String(karsi || '').trim());
  const ad = adGoster(m ? m[1] : karsi), unvan = m ? depGoster(m[2]) : '';
  return ad ? (unvan ? unvan + ' ' : '') + ad + ' isimli iş arkadaşınıza' : 'iş arkadaşınıza';
}
/* Konuya göre hukuki nitelendirme: [A ölçülü, B fesih yönelimli, C kısa dayanak] (i: işaretler) */
function nitelendirme(konu, i, onceki, ek) {
  const zarar = !!(ek && ek.zarar);
  const tekrar = i.hatirlatma || (onceki && onceki.durum && onceki.durum !== 'yok');
  const hatir = tekrar ? ' Bildirime göre aynı konuda daha önce uyarıldığınız da dikkate alınmaktadır.' : ' İşbu yazı ile bu yükümlülüğünüz ayrıca hatırlatılmaktadır.';
  const H = ' Aynı davranışın tekrarı halinde, görevlerin hatırlatıldığı halde yerine getirilmemesinde ısrar (4857 sayılı İş Kanunu m.25/II-h) kapsamında iş sözleşmesinin haklı nedenle feshi gündeme gelebilecektir.' + hatir;
  const SADAKAT = 'iş sözleşmenizden doğan özen ve sadakat yükümlülüğünüze (6098 sayılı Türk Borçlar Kanunu m.396) ve İşyeri Çalışma ve Disiplin Yönetmeliği’ne';
  /* 17.12.2026: görevle bağlantılı kişisel menfaat / belgede sahtecilik — konudan bağımsız olarak m.25/II-e (işverenin güvenini
     kötüye kullanma, doğruluk ve bağlılığa uymayan davranış). Tek seferde bile haklı neden olabildiğinden "tekrarı halinde m.25/II-h" cümlesi
     YAZILMAZ (önceki yanlış dayanak: m.18 + 25/II-h). Yargıtay künyesi yazılmaz, yalnız yerleşik ilke. */
  if (i.eylem.indexOf('menfaat') >= 0 || i.eylem.indexOf('sahte') >= 0) return [
    'Bildirilen davranış, iş sözleşmenizden doğan sadakat, doğruluk ve bağlılık yükümlülüğünüze (6098 sayılı Türk Borçlar Kanunu m.396) ve İşyeri Çalışma ve Disiplin Yönetmeliği’ne aykırıdır.',
    'Bildirilen davranışın sabit olması halinde; işverenin güvenini kötüye kullanma ve doğruluk ve bağlılığa uymayan davranış niteliğiyle 4857 sayılı İş Kanunu’nun 25. maddesinin (II) numaralı bendinin (e) alt bendi kapsamında iş sözleşmesinin bildirimsiz ve tazminatsız feshini gerektiren haklı neden oluşturacağı değerlendirilmektedir. Yerleşik Yargıtay uygulamasında bu tür davranışlarda işverenin zarara uğraması ya da zararın miktarı belirleyici görülmemekte, işverenin işçiye duyduğu güvenin sarsılması yeterli kabul edilmektedir. Şirketimizin şikâyet ve tazminat hakları saklıdır.',
    '4857 sayılı İş Kanunu m.25/II-e ve 6098 sayılı TBK m.396'];
  if (konu === KONU_IS_ARKADASI) return i.agir || i.eylem.indexOf('alkol') >= 0
    ? ['Bildirilen davranış, işyerinde çalışanlar arasında bulunması gereken karşılıklı saygı ve iş barışıyla bağdaşmamakta; ' + SADAKAT + ' aykırı nitelik taşımaktadır.',
      'Bildirilen davranış; iş arkadaşınızın kişilik haklarını zedeleyen, işyerindeki çalışma barışını ve huzurunu bozan nitelikte olup 4857 sayılı İş Kanunu’nun 25. maddesinin (II) numaralı bendinde düzenlenen ahlak ve iyi niyet kurallarına uymayan haller arasında sayılan “işverenin başka bir işçisine sataşma” (m.25/II-d) kapsamında değerlendirilmektedir. Yerleşik Yargıtay içtihatlarında da iş arkadaşına yönelik küfür, hakaret ve sataşma niteliğindeki söz ve davranışlar, işverenden iş ilişkisini sürdürmesinin beklenemeyeceği ve iş sözleşmesinin haklı nedenle feshini gerektirebilecek haller arasında kabul edilmektedir.',
      '4857 sayılı İş Kanunu m.25/II-d (işverenin başka bir işçisine sataşma)']
    : ['Bildirilen davranış, işyerinde çalışanlar arasında bulunması gereken karşılıklı saygı ve iş barışıyla bağdaşmamakta; ' + SADAKAT + ' aykırı nitelik taşımaktadır.',
      'Bildirilen davranış, iş arkadaşınıza yönelik olması ve işyerindeki çalışma barışını bozması nedeniyle 4857 sayılı İş Kanunu’nun 25/II-d maddesinde düzenlenen sataşma niteliği taşıyabileceği gibi, Yargıtay içtihatlarında kabul edildiği üzere işyerinde olumsuzluklara yol açarak iş ilişkisinin sürdürülmesini işveren açısından önemli ölçüde güçleştiren davranış olarak aynı Kanun’un 18. maddesi kapsamında geçerli fesih nedeni de oluşturabilecek niteliktedir.',
      '4857 sayılı İş Kanunu m.25/II-d ve m.18'];
  if (konu === 'Müşteriye karşı uygunsuz davranış') return [
    'Bildirilen davranış, müşterilerimize karşı gösterilmesi gereken özen ve nezakete, ' + SADAKAT + ' aykırıdır.',
    i.agir ? 'Bildirilen davranış, 4857 sayılı İş Kanunu’nun 25/II maddesinde düzenlenen ahlak ve iyi niyet kurallarına uymayan haller kapsamında değerlendirilmektedir. Yargıtay içtihatlarında Şirket adına hizmet sunulan müşteriye yönelik küfür, hakaret ve tehdit içeren davranışların işverenden iş ilişkisini sürdürmesinin beklenemeyeceği haller arasında kabul edilebildiği görülmektedir.'
      : 'Bildirilen davranış, işçinin davranışlarından kaynaklanan ve iş ilişkisinin sürdürülmesini işveren açısından önemli ölçüde güçleştiren hal olarak 4857 sayılı İş Kanunu’nun 18. maddesi kapsamında geçerli fesih nedeni oluşturabilecek niteliktedir.' + H,
    i.agir ? '4857 sayılı İş Kanunu m.25/II (ahlak ve iyi niyet kurallarına uymayan haller)' : '4857 sayılı İş Kanunu m.18'];
  if (konu === 'Görev ve talimatlara aykırı davranış') return [
    'Bildirilen davranış, işverenin işin görülmesine ve işyerindeki davranışlara ilişkin talimatlarına uyma borcunuza (6098 sayılı Türk Borçlar Kanunu m.399) ve iş sözleşmenize aykırıdır.',
    (zarar ? 'Bildirilen uygunsuzluğun Şirketimizi zarara uğratması ve iş ilişkisinin sürdürülmesini işveren açısından önemli ölçüde güçleştirmesi, 4857 sayılı İş Kanunu’nun 18. maddesi kapsamında geçerli fesih nedeni oluşturabilecek niteliktedir. Ayrıca ' : '')
      + (zarar ? 'görevlerin' : 'Görevlerin') + ' hatırlatılmasına rağmen yerine getirilmemesinde ısrar edilmesi 4857 sayılı İş Kanunu’nun 25/II-h maddesi uyarınca haklı fesih nedenidir; Yargıtay bu bentte görevin işçiye açıkça hatırlatılmasını ve işçinin buna rağmen ısrar etmesini aramaktadır.' + hatir,
    zarar ? '6098 sayılı TBK m.396, m.399, m.400 ve 4857 sayılı İş Kanunu m.18 (tekrarında m.25/II-h)' : '6098 sayılı TBK m.399 ve 4857 sayılı İş Kanunu m.25/II-h'];
  if (konu === 'Görevin ihmali veya özensiz yapılması') return [
    'Bildirilen davranış, işinizi özenle yapma yükümlülüğünüze (6098 sayılı Türk Borçlar Kanunu m.396) ve iş sözleşmenize aykırıdır.',
    'Bildirilen davranış, işçinin davranışlarından kaynaklanan geçerli fesih nedeni (4857 sayılı İş Kanunu m.18) oluşturabilecek; ağır ihmal ve işin güvenliğinin tehlikeye düşürülmesi halinde ise aynı Kanun’un 25/II-ı maddesi kapsamında haklı fesih nedeni sayılabilecek niteliktedir.' + H,
    '6098 sayılı TBK m.396 ve 4857 sayılı İş Kanunu m.18'];
  if (konu === 'İş sağlığı ve güvenliği kurallarına aykırılık') return [
    'Bildirilen davranış, 6331 sayılı İş Sağlığı ve Güvenliği Kanunu’nun 19. maddesinde düzenlenen, aldığınız eğitim ve talimatlar doğrultusunda kendinizin ve diğer çalışanların sağlık ve güvenliğini tehlikeye düşürmeme yükümlülüğünüze aykırıdır.',
    'Bildirilen davranış, 6331 sayılı Kanun’un 19. maddesine aykırı olup işin güvenliğini tehlikeye düşürme niteliğiyle 4857 sayılı İş Kanunu’nun 25/II-ı maddesi kapsamında değerlendirilmektedir. Yerleşik Yargıtay uygulamasında, iş güvenliği eğitimi ve talimatı verilmiş çalışanın bu kurallara aykırı davranışı iş sözleşmesinin feshini haklı kılabilecek ağırlıkta görülmektedir.',
    '6331 sayılı İSG Kanunu m.19 ve 4857 sayılı İş Kanunu m.25/II-ı'];
  if (konu === 'Şirket varlığına zarar / kayıp') return [
    'Bildirilen olay, iş görme borcunun ifasında gösterilmesi gereken özen yükümlülüğünüze (6098 sayılı Türk Borçlar Kanunu m.396 ve m.400) aykırı nitelik taşımaktadır.',
    'Bildirilen olay, kusurun ve zararın ağırlığına göre 4857 sayılı İş Kanunu’nun 25/II-ı maddesi kapsamında (otuz günlük ücretle ödenemeyecek hasar ya da kayıp) haklı fesih nedeni oluşturabilecek niteliktedir. Zararın tazminine ilişkin yasal haklarımız saklıdır.',
    '6098 sayılı TBK m.396, m.400 ve 4857 sayılı İş Kanunu m.25/II-ı'];
  if (konu === 'Devamsızlık (izinsiz işe gelmeme)') return [
    'İzinsiz ve mazeretsiz devamsızlık, iş görme borcunuza ve iş sözleşmenize aykırıdır.',
    'Devamsızlığın 4857 sayılı İş Kanunu’nun 25/II-g maddesinde belirtilen sürelere (ardı ardına iki iş günü, bir ay içinde iki defa herhangi bir tatil gününden sonraki iş günü ya da bir ayda üç iş günü) ulaşması halinde iş sözleşmesi haklı nedenle feshedilebilir. Yargıtay, devamsızlığın haklı bir nedene dayanıp dayanmadığının işçinin savunması alınarak araştırılmasını aradığından, devamsızlığınızın mazeretini belgeleriyle birlikte bildirmeniz istenmektedir.',
    '4857 sayılı İş Kanunu m.25/II-g'];
  if (konu === 'İşe geç gelme / erken ayrılma') return [
    'Bildirilen davranış, çalışma saatlerine uyma yükümlülüğünüze, iş sözleşmenize ve İşyeri Çalışma ve Disiplin Yönetmeliği’ne aykırıdır.',
    'Bildirilen davranış, işyerinin çalışma düzenini ve iş akışını aksatmaktadır.' + H,
    'iş sözleşmesi ve İşyeri Çalışma ve Disiplin Yönetmeliği (tekrarında 4857 sayılı İş Kanunu m.25/II-h)'];
  if (konu === 'Kılık kıyafet kurallarına aykırılık') return [
    'Bildirilen davranış, tarafınıza duyurulmuş olan kılık kıyafet kurallarına ve İşyeri Çalışma ve Disiplin Yönetmeliği’ne aykırıdır.',
    'Bildirilen davranış, işyeri düzenine aykırı olup Şirketimizin müşterilerimiz ve diğer çalışanlarımız nezdindeki temsil düzenini bozmaktadır.' + H,
    'İşyeri Çalışma ve Disiplin Yönetmeliği (tekrarında 4857 sayılı İş Kanunu m.25/II-h)'];
  if (i.agir || i.eylem.indexOf('alkol') >= 0) return [
    'Bildirilen davranış, ' + SADAKAT + ' aykırıdır.',
    'Bildirilen davranış, 4857 sayılı İş Kanunu’nun 25/II maddesinde düzenlenen ahlak ve iyi niyet kurallarına uymayan haller kapsamında değerlendirilmekte olup iş sözleşmesinin haklı nedenle feshini gerektirebilecek ağırlıktadır.',
    '4857 sayılı İş Kanunu m.25/II'];
  return [
    'Bildirilen davranış, ' + SADAKAT + ' aykırıdır.',
    'Bildirilen davranış, işçinin davranışlarından kaynaklanan ve iş ilişkisinin sürdürülmesini önemli ölçüde güçleştiren hal olarak 4857 sayılı İş Kanunu’nun 18. maddesi kapsamında geçerli fesih nedeni oluşturabilecek niteliktedir.' + H,
    '4857 sayılı İş Kanunu m.18 (tekrarında m.25/II-h)'];
}
export const YORUM_SECENEK = [
  { v: 'B', ad: 'Fesih yönelimli (İş K. m.25/II, m.18) — önerilen' },
  { v: 'A', ad: 'Ölçülü (tespit ve yükümlülük)' },
  { v: 'C', ad: 'Kısa ve öz' }
];
/* 2. şahıs ("-dığınız", "amirinize") → 3. şahıs ("-dığı", "amirine"): olay tespit tutanağı için (11.12.2026). Yalnız bu modülün ürettiği
   kalıplara (EYLEMLER, isnat, tahsilat, geç gelme, kıyafet, üslup, karşı taraf) uygulanır; serbest metne uygulanmaz. */
const UCUNCU_SOZ = { 'amirinize': 'amirine', 'kaydınızın': 'kaydının', 'size': 'kendisine', 'mesainizin': 'mesaisinin', 'tanımınıza': 'tanımına',
  'arkadaşınıza': 'arkadaşına', 'yöneticinize': 'yöneticisine', 'durumunuza': 'durumuna', 'işinizi': 'işini',
  /* 15.12.2026 araç / gözetim kalıpları */
  'gözetiminizde': 'gözetiminde', 'denetiminizde': 'denetiminde', 'yükümlülüğünüzü': 'yükümlülüğünü', 'görevlendirmeniz': 'görevlendirmesi', 'yetkiniz': 'yetkisi',
  'amirinizden': 'amirinden', 'belgeniz': 'belgesi', 'yönetiminiz': 'yönetimi',
  /* 17.12.2026 menfaat kalıbı */
  'görevinizle': 'göreviyle', 'kendinize': 'kendisine' };
export function ucuncuSahis(s) {
  return String(s == null ? '' : s).replace(/\p{L}+/gu, (w) => UCUNCU_SOZ[w] || w.replace(/ğ(ınız|iniz|unuz|ünüz)$/u, (m, e) => 'ğ' + e[0]));
}
/* ---------------------------------------------------------------- ARAÇ KULLANIMI · KAZA · GÖZETİM (15.12.2026)
   Otomotiv işyerinde sık görülen olay: müşteri / Şirket aracının görevlendirme ve yetki olmadan kullanılması, manevra sırasında başka bir
   araca ya da bir engele çarpılması. Olay yan cümlesinin ÖZNESİ (kimin yaptığı) belirlenir:
   · çalışanın kendisi (açıkça: unvanı / adı / "çalışan"; ya da örtük özne) → doğrudan anlatım;
   · stajyer / çırak / öğrenci ve açıklamada çalışanı anan, kural cümlesi olmayan bir yan cümle onu gözetimden sorumlu tutuyorsa
     ("stajyerden sorumlu formen") → çalışana YALNIZ gözetim ve denetim yükümlülüğü isnat edilir; stajyerin eylemi olayın anlatımıdır,
     adı yazılmaz;
   · başka biri (müşteri, başka çalışan, ad soyad), ettirgen ("kullandırmış", "kullanmasına izin vermiş") ya da karışık özne → araç
     anlatımı KURULMAZ: olay paragrafı teyit işaretiyle bırakılır, İK yazar (denetçi bulgusu: yanlış kişiye isnat).
   Olumsuz ("kaza yapmamıştır"), iddia / aktarım ("… kullandığını öne sürerek") ve olasılık ("… olabilir") yan cümleleri olay sayılmaz.
   Plaka, araç sahibi, yer, manevra, çarpılan araç / engel yalnız açıklamadan alınır; tanınmayan ayrıntı EKLENMEZ, müdürün cümlesi
   aynen yazılmaz. Kural cümlesi yalnız olumlu yasak yan cümlesinden ("… araç kullanması yasaktır"; yürürlük tarihi aynı yan cümleden). */
const AKTOR_RE = /\b(stajyer\w*|cirak\w*|cirag\w*|ogrenci\w*|mesem\w*)/;
/* 16.12.2026 (kullanıcı): yönetici unvanlı çalışan (müdür, şef, direktör, amir, formen …). Olayı stajyer / çırak / öğrenci gerçekleştirdiyse
   ve açıklama çalışanı ayrıca anmıyorsa da isnat, unvanının gereği olan YÖNETİM, GÖZETİM VE DENETİM yükümlülüğüdür (mod 'yonetim');
   stajyerin eylemi yine çalışana yüklenmez. Başka bir sorumlunun anılması ("stajyerden sorumlu formen", "formenin gözetiminde")
   yöneticinin sorumluluğunu kaldırmaz: yalnız unvanıyla anılır, adı ve kusuru yazılmaz. Yönetici olmayan çalışanda bağ yazılı değilse
   kilit kalır, kilit metni olayı stajyerin gerçekleştirdiğini söyler (kim yaptı belirsiz denmez). */
const YONETSEL_RE = /\b(mudur\w*|yonetici\w*|sef|sefi|direktor\w*|amir\w*|koordinator\w*|formen\w*|ustabasi\w*|supervizor\w*)\b/;
const sorumluRol = (s) => (/\bformen\w*/.test(s) ? 'formen' : /\bustabasi\w*/.test(s) ? 'ustabaşı' : /\busta(si|nin|ya|dan|lar\w*)?\b/.test(s) ? 'usta'
  : /\bteknisyen\w*/.test(s) ? 'teknisyen' : /\bsef(i|in|e|ten)?\b/.test(s) ? 'şef' : '');
/* olayı yapanın (stajyer / çırak / öğrenci) ad biçimleri */
const aktorBicim = (ok) => (/\bstajyer\w*/.test(ok) ? { yalin: 'stajyer', ile: 'stajyerle', ad: 'stajyerin' }
  : /\b(cirak|cirag)\w*/.test(ok) ? { yalin: 'çırak', ile: 'çırakla', ad: 'çırağın' } : { yalin: 'öğrenci', ile: 'öğrenciyle', ad: 'öğrencinin' });
/* yan cümleler (özgün yazım korunur): cümle + "rağmen / ancak / fakat / ama / olup / oysa / halbuki" */
const YAN_BOL = /\s(?:rağmen|ragmen|ancak|fakat|ama|olup|oysa|halbuki|halbukİ)\s/iu;
const yanCumleleri = (ham) => cumleler(ham).reduce((l, c) => l.concat(c.split(YAN_BOL).map((x) => x.trim()).filter(Boolean)), []);
/* araç kuralı yan cümlesi: adlaşmış fiil + kural sözcüğü ("stajyerlerin araç kullanması yasaklanmıştır") — olay sayılmaz */
const kuralYan = (c) => /\b(kullanmasi|kullanmasinin|kullanilmasi|kullanilmasinin|kullanmalari|kullanmamasi|kullanilmamasi|kullanimi|kullanimini|kullanamaz\w*|surmesi|surulmesi)\b/.test(c)
  && /\b(yasak\w*|talimat\w*|prosedur\w*|yonetmeli\w*|yonerge\w*|kural\w*|duzenlen\w*)/.test(c);
const ARAC_SOZ_RE = /\b(arac|araci|aracin|araca|aracina|aracini|aracinin|aracla|araciyla|araclar\w*|plakali)\b/;
/* yalnız olumlu ve etken biçimler: "aracılığıyla", "ödeme aracı olarak", "kullanmamış", edilgen "kullanılmış" olay değildir */
const ARAC_KUL_RE = /\barac(i|ini|la|iyla|lari|larini)\b(?! olarak)( \S+){0,6}? kullan(di|mis|mus|ir|arak|ip|iyor|makta|inca)\w*/;
const CARP = 'carp(ti(?!r)|mis|mus|arak|ip|inca|ar\\b)';
/* "çarpmamıştır", "çarpık park", "cezasına çarptırılmış", "kaza yapmamıştır" çarpma değildir */
const CARPMA_RE = new RegExp('\\b' + CARP + '\\w*|\\bkaza yap(ti|mis|arak|ip)\\w*|\\bkazaya (sebebiyet ver|neden ol|sebep ol|yol ac)(di|du|ti|tu|mis|mus|arak|erek|ip|up)\\w*');
const OLAY_SUPHE_RE = /\b(iddia\w*|one sur\w*|diyerek|deyip|soyleyerek|suclayarak|suclami\w*|suclama\w*|gerekcesiyle|bahanesiyle|zannederek|sanarak|olabilir\w*|olabilecek\w*|muhtemel\w*|ihtimal\w*|suphe\w*|dusunulmekte\w*|tahmin edil\w*|dogrulanama\w*|arastiril\w*|incelenmekte\w*|belirsiz\w*|dogru degil\w*)/;
const olayYani = (c) => !kuralYan(c) && !OLAY_SUPHE_RE.test(c) && (ARAC_KUL_RE.test(c) || (CARPMA_RE.test(c) && ARAC_SOZ_RE.test(c)));
const YETKISIZ_RE = /\b(gorevlendirme\w*|yetki\w*|izn\w*|izin(?!li)\w*)( ve (gorevlendirme|yetki|izn|izin)\w*)?( \w+)? (bulunma(dig|yan|ksizin|masina|dan)\w*|olma(dig|yan|ksizin|masina|dan)\w*|almadan|almaksizin|alinmadan|alinmaksizin|verilme(den|dig|mis)\w*)|\b(gorevlendirme\w*|yetki\w*|izn\w*|izin(?!li)\w*) yok(tu|tur|ken)?\b|\b(yetkisiz\w*|izinsiz\w*|ehliyetsiz\w*|gorevlendirilmeden|gorevlendirilmemis\w*)/;
/* çalışanı gözetimden sorumlu tutan yan cümle; kural / yasak / "aittir" / "değil" içeren yan cümle bağ sayılmaz */
const BAG_RE = /\b(stajyer|cirak|cirag|ogrenci)\w*( \w+){0,2} (sorumlu|yukumlu|gorevli)\w*|\b(sorumlu|yukumlu|gorevli)\w*( \w+){0,2} (stajyer|cirak|cirag|ogrenci)\w*|\b(gozetim|denetim|nezaret)\w*( \w+){0,3} (sorumlu|yukumlu|gorevli)\w*|\b(gozetim|denetim|sorumlulug|nezaret)\w*(nde|nda) (bulunan|olan|calisan)\b|\b(gozetim|denetim)\w*( \w+){0,3} (yapma|etme|yerine getirme|saglama|gosterme)(di|dig|mis|mamis|memis)\w*|\bdenetle(meyen|memis|medi|medig|mekle)\w*/;
const BAG_DISI = /\b(yasak\w*|duzenlen\w*|duzenlemis\w*|hukm\w*|hukum\w*|mevzuat\w*|kanun\w*|aittir|ait oldug\w*|ait olacag\w*|degil\w*)\b/;
const YASAK_RED = /\byasak\w*( \w+){0,2} (bulunma\w*|degil\w*|yok\w*)|\byasak (olmadig|olmayan)\w*|\byasaklanma(di|mis|mamis)\w*|\bherhangi bir yasak\b/;
/* özne adayları: kişi sözcüğü yalın / iyelikli / çoğul / tamlayan ekiyle (yönelme, ayrılma, bulunma, birliktelik eki özne değildir) */
const KISI_KOK = 'musteri|teknisyen|usta|kalfa|vale|sofor|surucu|danisman|formen|sef|mudur|calisan|personel|isci|eleman|arkadas|yikamaci|boyaci|kaportaci|elektrikci|operator|yonetici|direktor|koordinator|asistan|uzman|hizmetli|sahib|sahip|stajyer|cirak|cirag|ogrenci';
const ETKI_SOZ = /^(?!\w*(siz|suz)$|izinli\w*$)(talimat\w*|emr\w*|emir\w*|iste\w*|istek\w*|yonlendirme\w*|gorevlendirme\w*|izn\w*|izin\w*|onay\w*|bilgi\w*|ricas\w*)$/;
const GOZ_SOZ = /^(gozetim\w*|denetim\w*|sorumlulug\w*|nezaret\w*|kontrol\w*)$/;
const NOTR_SOZ = /^(arac\w*|yanin\w*|onun\w*|arkasin\w*|huzurun\w*|eslig\w*|refakat\w*|ait|adina|icin|ile|hesab\w*|kayd\w*|sikayet\w*|randevu\w*|elind\w*|ekib\w*|temsilci\w*|sahib\w*)$/;
const RED_SOZ = /^(olmadan|olmaksizin|almadan|almaksizin|alinmadan|alinmaksizin|disinda|haricinde|vermeden|verilmeden|bulunmadan|bulunmaksizin)$/;
const NITEL_SOZ = /^(diger|baska|bir|herhangi|tum|butun|hicbir|yeni|eski)$/;
const AD_DISI = /^(sirket\w*|firma\w*|servis\w*|satis\w*|kaporta\w*|boya\w*|muhasebe\w*|mesem|psa|bmw|fiat|honda|peugeot|citroen|opel|alfa|romeo|jeep|ds|mini|toyota|renault|ford|kia|hyundai|dacia|skoda|seat|nissan|volkswagen|vw|mercedes|audi|volvo|ik|kdv|tl|bilgi|islem\w*|insan|kaynak\w*|atolye\w*|hasar\w*|ekspertiz\w*|talimat\w*|prosedur\w*|yonetmeli\w*|yonerge\w*|arac\w*|ekipman\w*|tesis\w*|ici|yonetim\w*|kullanim\w*|is|isg|kkd|pdks|dms|turkiye|istanbul|ankara|izmir|bursa|antalya|mersin|adana|kocaeli|ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik|pazartesi|sali|carsamba|persembe|cuma|cumartesi|pazar|bugun|dun|saat|olay\w*|genel|mudurluk\w*|bolge\w*|merkez\w*|sube\w*|plaza\w*|showroom\w*|teslimat\w*|yedek|parca\w*|depo\w*|lift\w*|otopark\w*|yikama\w*|garanti\w*|sigorta\w*|bey|hanim)$/;
/* unvanın baş sözcüğü ("Otomotiv Mekanik Formeni" → formen, "Kaporta Ustası" → usta) */
function unvanKoku(u) {
  const w = adAnahtari(u).split(' ').filter(Boolean);
  let s = w[w.length - 1] || '';
  if (/[aeiou](si|su)$/.test(s)) s = s.slice(0, -2); else if (/[^aeiou][iu]$/.test(s)) s = s.slice(0, -1);
  return s.length >= 3 && !/^(sorumlu|yetkili|gorevli)$/.test(s) ? s : '';
}
/* özgün yan cümledeki özel ad grupları (ayraç ve tırnak içi, kurum / marka / ay adı, plaka harfleri hariç). Tamamı büyük harfle yazılmış
   yan cümlede ad ayırt edilemez (boş döner). */
function adGruplari(orig) {
  const s = String(orig || '').replace(/\([^()]*\)/g, ' ').replace(/["“”„«»][^"“”„«»]*["“”„«»]/g, ' ');
  const harf = s.replace(/[^\p{L}]/gu, ''), buyuk = harf.replace(/[^\p{Lu}]/gu, '');
  if (!harf || buyuk.length / harf.length > 0.6) return [];
  const KK = new RegExp('^(' + KISI_KOK + ')');
  const tok = s.split(/\s+/).filter(Boolean).map((w) => { const p = w.replace(/^[^\p{L}\d]+|[^\p{L}\d'’]+$/gu, '').split(/['’]/); return { w: p[0] || '', k: adAnahtari(p[0] || ''), ek: adAnahtari(p[1] || '') }; });
  const plakaHarf = (i) => /^\d{2}$/.test((tok[i - 1] || {}).w || '') && /^\d{2,5}$/.test((tok[i + 1] || {}).w || '');
  const adMi = (x, i) => !!x.k && x.k.indexOf(' ') < 0 && (/^\p{Lu}\p{Ll}+$/u.test(x.w) || /^\p{Lu}{2,}$/u.test(x.w)) && !AD_DISI.test(x.k) && !KK.test(x.k) && !plakaHarf(i);
  const out = []; let g = null;
  tok.forEach((x, i) => { if (adMi(x, i)) { if (!g) { g = { bas: i, k: [] }; out.push(g); } g.k.push(x.k); g.ek = x.ek; g.son = i; } else g = null; });
  return out.filter((x) => x.bas > 0 || x.k.length > 1).map((x) => Object.assign(x, { sonraki: (tok[x.son + 1] || {}).k || '' }));
}
/* Yan cümlenin öznesi: 'calisan' | 'aktor' (stajyer / çırak / öğrenci) | 'diger' | 'karisik' | 'ettirgen' | '' (örtük) */
function yanOznesi(orig, k, z) {
  const tok = k.trim().split(' ').filter(Boolean);
  const KISI = new RegExp('^(' + KISI_KOK + (z.kok ? '|' + z.kok : '') + ')(ler|lar)?(imiz|umuz|miz|muz|i|u|si|su|leri|lari)?(in|un|nin|nun)?$');
  const r = { aktor: 0, calisan: 0, diger: 0, gozDiger: 0, ettirgen: /\b(kullandir\w*|(kullanmasina|surmesine) (izin|musaade|goz yum|ses cikarma)\w*)/.test(k) };
  const adlar = adGruplari(orig), ilkAd = {};
  adlar.forEach((g) => { ilkAd[g.k[0]] = g; });
  const ben = (g) => z.adlar.length > 0 && g.k.every((x) => z.adlar.indexOf(x) >= 0);
  tok.forEach((w, i) => {
    const m = KISI.exec(w);
    if (!m) return;
    const kok = m[1], nx = tok[i + 1] || '', gen = !!m[4];
    /* "stajyer öğrenci …", "çalışan stajyer": ilk sözcük niteleyicidir (sonraki kişi sözcüğü baş ise) */
    if (!gen && KISI.test(nx) && !NOTR_SOZ.test(tok[i + 2] || '') && !ETKI_SOZ.test(tok[i + 2] || '') && !GOZ_SOZ.test(tok[i + 2] || '')) return;
    let sinif = /^(stajyer|cirak|cirag|ogrenci)$/.test(kok) ? (z.stajyerCalisan ? 'calisan' : 'aktor')
      : (kok === z.kok || (/^(calisan|personel)$/.test(kok) && !m[2])) && !NITEL_SOZ.test(tok[i - 1] || '') ? 'calisan' : 'diger';
    const ad = ilkAd[nx];
    if (ad) { ad.kisi = true; if (sinif === 'calisan' && z.adlar.length && !ben(ad)) sinif = 'diger'; }
    if (ETKI_SOZ.test(nx)) {
      if (tok.slice(i + 2, i + 5).some((x) => RED_SOZ.test(x))) return;   /* "formenin izni olmadan" */
      if (sinif === 'calisan') r.ettirgen = true; else if (sinif === 'diger') r.diger++;
      return;
    }
    /* başkasının gözetimi ("formenin gözetiminde", "formen Ad Soyad'ın gözetiminde"): yönetici çalışanda olayın yapanı sayılmaz */
    if (GOZ_SOZ.test(nx) || (ad && GOZ_SOZ.test(ad.sonraki || ''))) { if (sinif === 'diger') r.gozDiger++; return; }
    if (NOTR_SOZ.test(nx)) {
      /* "stajyer aracı kullanmış" / "stajyerin aracı kullandığı": özne; "müşteri aracını" / "müşterinin aracını": tamlama */
      if (/^arac(i|ini)$/.test(nx) && (gen ? nx === 'araci' : !/^(musteri|personel|sahib|sahip)$/.test(kok))) r[sinif]++;
      return;
    }
    if (gen) {
      for (let j = i + 1; j < Math.min(tok.length, i + 7); j++) {
        if (/(dig|dug|tig|tug)(i|u|in|un)\w*$|(ken|arak|erek)$/.test(tok[j])) break;
        if (/^arac(in|ini|ina|inda|indan|iyla|inin)$/.test(tok[j])) return;   /* "müşterinin … plakalı aracını": sahip */
      }
    }
    r[sinif]++;
  });
  adlar.forEach((g) => {
    if (g.kisi) return;
    if (/^(a|e|ya|ye|na|ne|da|de|ta|te|dan|den|tan|ten|ndan|nden|la|le|yla|yle)$/.test(g.ek || '')) return;
    if (ETKI_SOZ.test(g.sonraki)) { if (ben(g)) r.ettirgen = true; else r.diger++; return; }
    if (NOTR_SOZ.test(g.sonraki) || GOZ_SOZ.test(g.sonraki)) return;
    if (ben(g)) r.calisan++; else r.diger++;
  });
  return r.ettirgen ? 'ettirgen' : r.diger || (r.gozDiger && !z.yonetici) ? 'diger' : r.aktor && r.calisan ? 'karisik' : r.aktor ? 'aktor' : r.calisan ? 'calisan' : r.gozDiger ? 'diger' : '';
}
/* plaka ile araç sözcüğü arasında (kullanılan araç) en çok 6, (çarpılan araç) en çok 2 sözcük; araya başka plaka ya da araç sözcüğü girmez */
const PLAKA = '(0[1-9]|[1-7]\\d|8[01]) ([a-z]{1,3}) (\\d{2,5}) plakali';
const PLAKA_KUL_RE = new RegExp('\\b' + PLAKA + '( (?!plakali\\b|arac)\\S+){0,6}? (araci|aracini|araclari|aracla|araciyla)\\b');
const PLAKA_VUR_RE = new RegExp('\\b' + PLAKA + '( (?!plakali\\b|arac)\\S+){0,2}? (araca|aracina)\\b');
/* kullanılan aracın sahibi: araç sözcüğünün / plakanın hemen önündeki 4 sözcükte ("müşterimize ait", "Şirkete ait servis", "müşteri aracı") */
const sahipBul = (p) => (/\bmusteri\w*( \w+)? ait( \w+)? $|\bmusteri $/.test(p) ? 'müşterimize ait' : /\b(sirket\w*|firma\w*)( \w+)? ait( \w+)? $|\b(sirket|firma) $/.test(p) ? 'Şirketimize ait' : '');
/* çarpılan engel: yalnız yönelme ekiyle ve "çarp-" fiiline bitişik ("direkt çarptı", "kapısını çarptı" engel değildir) */
const ENGELLER = [['bariyer(e|lere)', 'bariyere'], ['duvar(a|lara)', 'duvara'], ['(direge|direklere)', 'direğe'], ['kolon(a|lara)', 'kolona'], ['(kapiya|kapisina|kapilara)', 'kapıya'],
  ['raf(a|lara)', 'rafa'], ['rampa(ya|lara)', 'rampaya'], ['tabela(ya|lara)', 'tabelaya'], ['lift(e|lere)', 'lifte']].map((x) => [new RegExp('\\b' + x[0] + ' ' + CARP), x[1]]);
/** Açıklamada gerçek tırnak içinde yazılmış düzenleme adı ("… Talimatı", "… Prosedürü" …) — yalnız ad (müdürün kural cevabı yoksa).
    Kesme işareti tırnak sayılmaz; adın her sözcüğü büyük harfle başlar (bağlaçlar hariç), en çok 12 sözcük. */
const KURAL_AD_SON = /^(talimati|talimatlari|talimatnamesi|proseduru|prosedurleri|yonetmeligi|yonergesi|yonergeleri|politikasi|kilavuzu|genelgesi|standardi)$/;
function kuralAdiMetinden(t) {
  const re = /["“”„«»]\s*([^"“”„«»\n]{3,140}?)\s*["“”„«»]/gu, s = kendiMetni(t);
  let m;
  while ((m = re.exec(s))) {
    const ad = m[1].replace(/\s+/g, ' ').replace(/[,;:.]+$/, '').trim(), w = ad.split(' ');
    if (w.length > 12 || !KURAL_AD_SON.test(adAnahtari(w[w.length - 1]))) continue;
    if (!w.every((x, i) => /^[\p{Lu}\d]/u.test(x) || (i > 0 && /^(ve|ile|veya|için|ilişkin|dair|hakkında)$/u.test(x)))) continue;
    const harf = ad.replace(/[^\p{L}]/gu, ''), buyukHarf = harf.replace(/[^\p{Lu}]/gu, '').length / (harf.length || 1) > 0.7;
    return buyukHarf ? w.map((x) => (/^(ve|ile|veya)$/iu.test(x) ? trKucuk(x) : buyukBas(trKucuk(x)))).join(' ') : ad;
  }
  return '';
}
const plakaYaz = (m) => m ? m[1] + ' ' + m[2].toUpperCase() + ' ' + m[3] : '';
/* Araç olayının yan cümleleri ve özne analizi (null: olay yan cümlesi yok). mod: 'dogrudan' | 'gozetim' | 'baskasi' */
function aracAnaliz(t) {
  const b = bilgi(t), ham = kendiMetni(t), k = katla(ham);
  const yanlar = yanCumleleri(ham).map((o) => { const c = katla(o); return { o, k: c, olay: olayYani(c), kural: kuralYan(c) }; });
  const olaylar = yanlar.filter((y) => y.olay);
  if (!olaylar.length) return null;
  const c = t.calisan || {};
  const z = { kok: unvanKoku(c.unvan), adlar: adAnahtari(c.ad).split(' ').filter((w) => w.length >= 3), stajyerCalisan: AKTOR_RE.test(' ' + adAnahtari(c.unvan) + ' ') };
  z.yonetici = !z.stajyerCalisan && YONETSEL_RE.test(adAnahtari(c.unvan));
  /* örtük özneli olay yan cümlesi bir önceki özneli yan cümlenin öznesini alır; hiç yoksa çalışan */
  let onceki = '';
  const siniflar = [];
  yanlar.forEach((y) => { const s = yanOznesi(y.o, y.k, z); if (y.olay) siniflar.push(s || onceki || 'calisan'); if (s) onceki = s; });
  const benVar = (s) => (z.kok && new RegExp('\\b' + z.kok + '\\w*').test(s)) || z.adlar.some((a) => new RegExp('\\b' + a + '\\b').test(s)) || /\b(calisan|calisanimiz|personel|personelimiz)\b/.test(s);
  const bag = yanlar.some((y) => BAG_RE.test(y.k) && !BAG_DISI.test(y.k) && benVar(y.k));
  const has = (s) => siniflar.indexOf(s) >= 0;
  const mod = has('diger') || has('karisik') || has('ettirgen') || (has('aktor') && has('calisan')) ? 'baskasi' : has('aktor') ? (bag ? 'gozetim' : z.yonetici ? 'yonetim' : 'baskasi') : 'dogrudan';
  /* olayı yalnız stajyer / çırak / öğrenci gerçekleştirdi (kilitte "kim yaptı belirsiz" denmez) */
  const aktorYalniz = has('aktor') && !has('diger') && !has('karisik') && !has('ettirgen') && !has('calisan');
  /* başka sorumlu (yalnız unvanı): "stajyerden sorumlu formen" / "formenin gözetiminde" */
  const sorumluBaska = mod !== 'yonetim' ? '' : yanlar.filter((y) => !y.kural && !BAG_DISI.test(y.k) && !benVar(y.k)
    && (BAG_RE.test(y.k) || /\b(formen|usta|ustabasi|teknisyen|sef)\w*( \S+){0,3} (gozetim|denetim|sorumlulug|nezaret)\w*/.test(y.k))).map((y) => sorumluRol(y.k)).find(Boolean) || '';
  const ok = ' ' + olaylar.map((y) => y.k.trim()).join(' ') + ' ';
  return { b, k, yanlar, ok, mod, aktorYalniz, sorumluBaska, uygunsuz: CARPMA_RE.test(ok) || YETKISIZ_RE.test(ok) };
}
/** Araç olayını başka biri yapmış ya da eylemin kime ait olduğu netleşmiyor (olay paragrafı teyit işaretiyle bırakılır) */
function aracBaskasi(t) { const z = aracAnaliz(t); return !!(z && z.uygunsuz && z.mod === 'baskasi'); }
/** Kilitli araç olayını yalnız stajyer / çırak / öğrenci gerçekleştirdiyse ad biçimleri (kilit metni bunu söyler), değilse null */
function aracBaskasiAktor(t) { const z = aracAnaliz(t); return z && z.uygunsuz && z.mod === 'baskasi' && z.aktorYalniz ? aktorBicim(z.ok) : null; }

/* ---------------------------------------------------------------- OLAYIN SOMUT ÖZETİ (17.12.2026 kullanıcı kararı)
   Kullanıcı: "müdürün anlattığı olay belgede yok; savunma talebi ve ihtarname olayı 'işyeri kurallarına aykırılık niteliğinde bir
   davranış … ayrıntıları tutanakta' diye geçiştiriyor". Eylem tablosunun tanımadığı (ya da yalnız genel ifadeyle tanıdığı) olayda
   müdürün anlatımı, olgular (ne, kime, kaç TL, nereye) korunarak TESPİT DİLİNE çevrilir: çalışanı anan özne ("Çalışan", adı, unvanı)
   atılır, her yan cümlenin çekimli fiili adlaşır ("satmış" → "sattığınız"; tutanakta "sattığı"), 2. şahısta "kendi hesabına" →
   "kendi hesabınıza", "müşterisine" → "müşterinize"; çerçeve "… bildirilmiştir" (tutanakta "… tespit edilmiştir"). Müdürün cümlesi
   AYNEN girmez (11.12.2026 kuralı). GÜVENLİ ÇEVRİLEMEYEN anlatım çevrilmez, teyit işareti kalır (İK / Hukukçu yazar): ilk cümlede
   çalışan açıkça özne değilse, başka bir kişi ya da nesne özneyse ("müşteri …", "bu durum …", "araç …"), stajyer / öğrenci
   anılıyorsa (adı hiçbir belgeye yazılmaz), edilgen / 1. şahıs fiil, alıntı, soru ya da ünlem varsa, metin çok uzunsa. Kanıt, tanık,
   şikâyet, önceki uyarı, kural ve yorum cümleleri ("bu durum …") özete girmez: kendi paragrafları (kayıt, sonuç, kural) ayrıca yazar.
   Girdide olmayan olgu EKLENMEZ. */
const OZ_EN_COK = 900, OZ_CUMLE_EN_COK = 6;
/* geçmiş zaman çekimli fiil (Türkçe küçük harf): kök + olumsuzluk + zaman eki + ek-fiil ya da 1. / 2. şahıs eki */
const OZ_FIIL = /^(\p{L}{2,}?)(ma|me)?(mış|miş|muş|müş|dı|di|du|dü|tı|ti|tu|tü)(tır|tir|tur|tür|dır|dir|dur|dür|tı|ti|tu|tü|m|k|nız|niz|nuz|nüz|ım|im|um|üm|ız|iz|uz|üz|sınız|siniz|sunuz|sünüz)?$/u;
const OZ_KISI_EKI = /^(m|k|nız|niz|nuz|nüz|ım|im|um|üm|ız|iz|uz|üz|sınız|siniz|sunuz|sünüz)$/u;
const OZ_SUREN = /^(\p{L}{2,}?)(ma|me)?(makta|mekte)(dır|dir)?$/u;
/* "… aldığı tespit edilmiştir": adlaşmış yüklem + tespit çerçevesi */
const OZ_DIK = /[dt](ığı|iği|uğu|üğü)$/u;
const OZ_CERCEVE = /\s+(tespit edil|görül|anlaşıl|belirlen|bildiril|öğrenil|saptan|gözlemlen)(miş|mış|müş|di|dı|dü)(tir|tır|tür)?\s*$/u;
/* fiil sanılabilecek sık isim / sıfat / zarflar */
const OZ_FIIL_DEGIL = new Set(['kendi', 'kendim', 'şimdi', 'kredi', 'maddi', 'ferdi', 'hindi', 'vadi', 'ordu', 'kaydı', 'haddi', 'adedi', 'tadı', 'kağıdı',
  'derdi', 'umudu', 'yurdu', 'kurdu', 'kanadı', 'armudu', 'yemiş', 'üstü', 'katı', 'artı', 'altı', 'yardım', 'sandık', 'yudum', 'kadim']);
/* cümle başında küçültülmeyecek marka / özel adlar (katlanmış) */
const OZ_OZEL_AD = /^(honda|fiat|peugeot|citroen|alfa|bmw|mini|jeep|opel|renault|toyota|ford|mercedes|volkswagen|hyundai|ds|inciroglu|turkiye|istanbul|ankara|izmir|bursa|antalya|bodrum|marmaris|fethiye|gocek|kolay|gopoint|whatsapp|instagram|google)$/;
/* suç adlandırması ve niyet yargısı içeren anlatım tespit diline güvenle çevrilemez (İK yazar; teyit işareti kalır) */
const OZ_YARGI = /\b(hirsiz\w*|dolandir\w*|gasp\w*|suc isle\w*|suclu\w*|sabika\w*|yalanci\w*|ahlaksiz\w*|namussuz\w*|sahtekar\w*|uckagit\w*)/;
/* özette kusur belirtisi (katlanmış): izinsiz / aykırı / olumsuz fiil ("yapmadığınız", "almaksızın") / fazla-eksik / zarar … Hiçbiri yoksa
   ve eylem tanınmadıysa anlatım yalnız olayı aktarır, uygunsuzluğu söylemez (olayYorumu teyit işareti koyar) */
const OZ_KUSUR = /\b(izinsiz|yetkisiz|habersiz|aykiri\w*|uyma\w*|uymay\w*|ihlal\w*|\w+m[ae](d[iu]|mis|mus|dan|den|yarak|yerek|ksizin|yan|yen)\w*|fazla\w*|eksik\w*|hatali\w*|yanlis\w*|gec (kal|gel)\w*|erken (cik|ayril)\w*|terk\w*|ihmal\w*|kusur\w*|zarar\w*|hasar\w*|usulsuz\w*|kendi (hesab|ceb)\w*|zimmet\w*|rusvet\w*|sahte\w*|bagir\w*|kufur\w*|hakaret\w*|tehdit\w*|kavga\w*|alkol\w*|sarhos\w*|uyu(du|mus|yarak|rken)\w*|unut\w*|kaybet\w*|kir(di|mis|arak|ip)\w*|boz(du|mus|arak)\w*|savsak\w*|ozensiz\w*|dikkatsiz\w*|reddet\w*|bildirmeksizin|haber vermeksizin|yasak\w*|kural\w* dis\w*|kendine|kendinize|kendisine)\b/;
const OZ_SERT = 'çfhkpsşt';
const OZ_UNLU = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' };
const OZ_DIK3 = { a: 'ığı', ı: 'ığı', e: 'iği', i: 'iği', o: 'uğu', u: 'uğu', ö: 'üğü', ü: 'üğü' };
/* edilgen / dönüşlü kök ("yapıl-", "veril-", "alın-", "söylen-", "harcan-"): öznesi çalışan olmayabilir → çevrilmez. Etken kökler istisna. */
const OZ_ETKEN = /^(katıl|ayrıl|yorul|sıkıl|bayıl|darıl|kullan|kazan|uzan|dayan|inan|utan|kıskan|yaran|bulun|giyin|kaçın)$/u;
const ozEdilgen = (kok) => kok.length >= 4 && !OZ_ETKEN.test(kok) && /([ıiuü]l|[aeıioöuü]n)$/u.test(kok);
/* öznesi çoğunlukla olaydan etkilenen şey olan fiiller ("kaybolmuş", "zarara uğramış", "hasar oluşmuş", "açık kalmış") */
const OZ_ETKISIZ = /^(kaybol|gecik|aksa|patla|yan|düş|devril|kay|uğra|çök|eri|sız|bit|tüken)$/u;
const OZ_GECISSIZ = /^(oluş|ol|çık|kal|gerçekleş|gel|geç|git|başla|dur|art|azal|değiş)$/u;
/** Çekimli fiil → { s: adlaşmış biçim ("satmış" → "sattığınız" / "sattığı"), kok }. Fiil değilse null; edilgen ya da 1. / 2. şahıs ise 'X'. */
function ozFiil(w, kisi) {
  if (OZ_FIIL_DEGIL.has(w)) return null;
  let m = OZ_SUREN.exec(w);
  if (m) return ozEdilgen(m[1]) ? 'X' : { s: m[1] + (m[2] || '') + m[3] + ' ' + (kisi === 2 ? 'olduğunuz' : 'olduğu'), kok: m[1] };
  m = OZ_FIIL.exec(w);
  if (!m) return null;
  const kok = m[1], olz = m[2] || '', zm = m[3], ek = m[4] || '', taban = kok + olz, su = sonUnlu(taban);
  /* ek-fiil fiil değildir: "yoktu", "vardı", "değildi", "sorumluydu", "izinliymiş" ("yoktuğunuz" gibi bozuk biçim üretmez; cümle
     çevrilemezse teyit işareti kalır). Ünlü + y ile biten gerçek fiiller kısadır (koy, say, giy, duy, uy). */
  if (!olz && (/^(yok|var|değil|bir)$/u.test(kok) || (kok.length >= 4 && /[aeıioöuü]y$/u.test(kok) && kok !== 'alıkoy'))) return null;
  /* ünlü ve ünsüz uyumu tutmuyorsa fiil değildir ("şirketi", "kartı", "fiyatı", "plastik") */
  if (OZ_UNLU[su] !== zm.replace(/[^ıiuü]/gu, '')) return null;
  if (olz && (olz === 'ma') !== /[aıou]/u.test(sonUnlu(kok))) return null;
  if (/^[dt]/.test(zm) && (OZ_SERT.indexOf(taban.slice(-1)) >= 0) !== (zm[0] === 't')) return null;
  if (OZ_KISI_EKI.test(ek) || ozEdilgen(kok)) return 'X';
  return { s: taban + (OZ_SERT.indexOf(taban.slice(-1)) >= 0 ? 't' : 'd') + (kisi === 2 ? UNLU_EK[su] : OZ_DIK3[su]), kok };
}
/** 3. şahıs iyelik → 2. şahıs çoğul ("hesabına" → "hesabınıza", "müşterisine" → "müşterinize", "aracıyla" → "aracınızla").
    kesin: yalın "-I" (belirtme hâli de olabilir: "müdürü") çevrilmez. */
function ozIyelik2(w, kesin) {
  const m = /^(\p{L}+?)(s?)([ıiuü])(n(?:a|e|ı|i|u|ü|da|de|dan|den|ın|in|un|ün)|y(?:la|le))?$/u.exec(w);
  if (!m) return null;
  const kok = m[1], s = m[2], v = m[3], hal = m[4] || '', unluSon = /[aeıioöuü]$/u.test(kok);
  if (!!s !== unluSon || (kesin && !s && !hal) || OZ_UNLU[sonUnlu(kok)] !== v) return null;
  const h = !hal ? '' : hal[0] === 'y' ? hal.slice(1) : hal.slice(1).replace(/^[ıiuü]n$/u, v + 'n').replace(/^[ıiuü]$/u, v);
  return kok + (s ? '' : v) + 'n' + v + 'z' + h;
}
/* isim-fiil + 3. şahıs iyelik → 2. şahıs, yalnız "… -masına rağmen / -ması gerekirken / -ması nedeniyle" kalıbında ("uyarılmasına rağmen" →
   "uyarılmanıza rağmen", "yapması gerekirken" → "yapmanız gerekirken"). Ad tamlaması ("kredi ödemesi") ve edilgen isim-fiil ("teslim
   edilmesine": öznesi nesne) çevrilmez; tek istisna çalışanın uyarılması / hatırlatılması. */
const OZ_ISIM_FIIL = /^(\p{L}{2,}?)(ma|me)(sı|si)(na|ne|nı|ni|nın|nin|ndan|nden|nda|nde|yla|yle)?$/u;
const OZ_ISIM_FIIL_ARD = /^(rağmen|karşın|gerekirken|nedeniyle|sebebiyle|üzerine)$/u;
function ozIsimFiil2(w) {
  const m = OZ_ISIM_FIIL.exec(w);
  if (!m || (ozEdilgen(m[1]) && !/^(uyarıl|hatırlatıl|ikaz edil)$/u.test(m[1]))) return null;
  return m[1] + m[2] + (m[2] === 'ma' ? 'nız' : 'niz') + (m[4] ? m[4].replace(/^[ny]/u, '') : '');
}
/* sıfat-fiil / adlaşmış yan cümle + 3. şahıs iyelik → 2. şahıs ("müşteriden aldığı kaporayı" → "aldığınız kaporayı", "indirim yapacağını
   söyleyerek" → "yapacağınızı", "geç kaldığı için" → "kaldığınız"). Öznesi başkası olabilecekse ÇEVRİLMEZ: tamlayan özne ("müşterinin
   aldığı"), önünde yalın kişi adı ("müşteri aradığında"), kişi adını niteleyen sıfat-fiil ("araç alacağı müşteri": müşteri alıcı da
   olabilir), geçişsiz fiilde yalın ad ("araç geldiğinde"), edilgen kök ("yapılacağını"; çalışanın uyarılması istisna). */
const OZ_SIFAT_FIIL = /^(\p{L}{2,}?)(ma|me)?([dt](?:ığ|iğ|uğ|üğ)|y?(?:acağ|eceğ))([ıiuü])(n(?:a|e|ı|i|u|ü|da|de|dan|den|ın|in|un|ün)|y(?:la|le))?$/u;
const OZ_KISI_YALIN = /^(musteri|kisi|sahis|calisan|personel|isci|eleman|arkadas|yonetici|mudur|amir|sef|usta|teknisyen|danisman|kimse|biri|birisi|herkes|misafir|ziyaretci|tedarikci|eksper|sofor|kurye|yetkili|sorumlu|patron|sahip|sahibi|alici|satici)(ler|lar)?$/;
const OZ_KISI_BAS = /^(musteri|kisi|sahis|calisan|personel|isci|eleman|arkadas|yonetici|mudur|amir|sef|usta|teknisyen|danisman|kimse|misafir|ziyaretci|tedarikci|eksper|sofor|kurye|yetkili|sorumlu|alici|satici)/;
function ozSifatFiil2(l, i, ilkTok) {
  const x = l[i], m = OZ_SIFAT_FIIL.exec(x.w);
  if (!m || OZ_FIIL_DEGIL.has(x.w)) return null;
  const kok = m[1], olz = m[2] || '', ek = m[3], v = m[4], taban = kok + olz, su = sonUnlu(taban), onc = l[i - 1];
  /* "ait olduğu", "eksik olduğu", "bulunduğu": öznesi çoğunlukla nitelenen ad; yalnız "almış olduğu" (geçmiş zaman) çevrilir */
  if (/^(ol|bulun)$/u.test(kok) && !olz && !(onc && /(mış|miş|muş|müş)$/u.test(onc.w))) return null;
  /* ünlü / ünsüz uyumu: "aldığı", "yaptığı", "ödeyeceği"; tutmuyorsa sıfat-fiil değildir ("artığı") */
  const ekUnlu = ek.replace(/[^aeıiuü]/gu, '');
  if (/^[dt]/.test(ek)) {
    if (OZ_UNLU[su] !== ekUnlu || (OZ_SERT.indexOf(taban.slice(-1)) >= 0) !== (ek[0] === 't')) return null;
  } else if ((/[aıou]/u.test(su) ? 'aa' : 'ee') !== ekUnlu || (ek[0] === 'y') !== /[aeıioöuü]$/u.test(taban)) return null;
  if (ekUnlu.slice(-1) !== v && !(ekUnlu.slice(-1) === 'a' && v === 'ı') && !(ekUnlu.slice(-1) === 'e' && v === 'i')) return null;
  if (olz && (olz === 'ma') !== /[aıou]/u.test(sonUnlu(kok))) return null;
  if (ozEdilgen(kok) && !/^(uyarıl|hatırlatıl|bilgilendiril|eğitil|görevlendiril)$/u.test(kok) && !(kok === 'edil' && onc && /^(ikaz|ihtar)$/u.test(onc.w))) return null;
  /* yan cümle başı: önceki çekimli fiil, virgül ya da bağlaç */
  let b = i - 1;
  while (b >= 0 && !l[b].yeni && !/[,;]/.test(l[b].p) && !OZ_BAGLAC.test(l[b].w)) b--;
  for (let j = b + 1; j < i; j++) {
    const y = l[j];
    const tamlayan = /[’']/.test(y.o) ? /^(in|un|nin|nun)$/.test(y.ek) : /(nin|nun)$/.test(y.k) || (OZ_KISI_BAS.test(y.k) && /[^aeiou](in|un)$/.test(y.k));
    /* tamlayan + iyelikli ad ("müşterinin aracını aldığı") özne değil; tamlayan doğrudan sıfat-fiilden ya da başka bir addan önce → özne */
    if (tamlayan && (j + 1 === i || !ozIyelik2(l[j + 1].w, true))) return null;
  }
  /* önünde yalın kişi adı ya da (cümle başı dışında) büyük harfli özel ad: özne o olabilir ("müşteri aradığında", "Ahmet geldiğinde") */
  if (onc && i - 1 > b && (OZ_KISI_YALIN.test(onc.k)
    || (onc !== ilkTok && /^\p{Lu}\p{Ll}/u.test(onc.o) && !/[’']/.test(onc.o) && !OZ_BIRIM.test(onc.w)))) return null;
  if (onc && i - 1 > b && (OZ_GECISSIZ.test(kok) || OZ_ETKISIZ.test(kok)) && OZ_OZNE_SOZ.test(onc.k)) return null;
  /* sıfat-fiil (hâl eki yok) kişiyi niteliyorsa ("araç alacağı müşteriye") çevrilmez */
  if (!m[5]) {
    let j = i + 1;
    while (l[j] && (/^\d/.test(l[j].w) || OZ_BIRIM.test(l[j].w))) j++;
    if (l[j] && OZ_KISI_BAS.test(l[j].k)) return null;
  }
  return ozIyelik2(x.w, false);
}
/** parca[n] kişi adı tamlayanı ve 1–2 sözcük içinde iyelikli ad (hâl ekli) izliyor: tamlama ("müşterinin parasını"), özne değil.
    Arada fiil ya da sıfat-fiil varsa ("müşterinin servise bıraktığını") tamlayan, gömülü yan cümlenin öznesidir. */
function ozTamlamaKisi(pp, n) {
  if (!/(nin|nun)$/.test(pp[n].k) || !OZ_KISI_BAS.test(pp[n].k)) return false;
  for (let j = n + 1; j <= n + 2 && j < pp.length; j++) {
    const w = pp[j].w;
    if (OZ_SIFAT_FIIL.test(w) || ozFiil(w, 3)) return false;
    if (ozIyelik2(w, true)) return true;
  }
  return false;
}
const OZ_ILISKI = /^(müşteri|yönetici|amir|müdür|şef|arkadaş|ekib|sorumlu|direktör)(s?[ıiuü])/u;
const OZ_KENDISI = { kendisi: 'kendiniz', kendisine: 'kendinize', kendisini: 'kendinizi', kendisinden: 'kendinizden', kendisinde: 'kendinizde', kendisiyle: 'kendinizle', kendisinin: 'kendinizin' };
/* çalışanı anan özne sözcükleri (katlanmış) */
const OZ_GENEL = /^(calisan|calisanimiz|personel|personelimiz|isci|iscimiz|eleman|elemanimiz|kendisi)$/;
const OZ_NITEL = /^(soz|konusu|ilgili|bahse|konu|adi|gecen|sozkonusu)$/;
/* öznenin önünde bulunabilecek zaman / bağlam sözcükleri ("Dün", "10.12.2026 tarihinde", "Satış sırasında", "Kamera kayıtlarında") */
const OZ_ON = /^(\d[\d.,:/'’\p{L}]*|bugün|dün|sabah|akşam|öğle|öğlen|öğleden|gece|saat|saatte|saatinde|saatlerinde|sularında|civarında|tarihinde|günü|yine|tekrar|ayrıca|ardından|sonra|sonrasında|daha|önce|öncesinde|akabinde|üstelik|hatta|sırasında|esnasında|içinde|boyunca|itibarıyla|ise)$/u;
const OZ_ARD = /^(sırasında|esnasında|sonrasında|öncesinde|içinde|boyunca|günü|saatinde|saatlerinde|tarihinde|kayıtlarında|kayıtlarından|görüntülerinde|incelemede|incelemesinde|incelemelerde|kontrolde|kontrolünde|kontrollerde|denetimde|denetiminde)$/u;
const OZ_BAGLAC = /^(ve|ancak|fakat|ama|lakin|ardından|sonra|üstelik|hatta|olup)$/u;
/* örtük özneli yan cümlenin ilk içerik sözcüğü aranırken atlanan sözcükler */
const OZ_GECIS = /^(ve|ancak|fakat|ama|lakin|olup|olan|ayrıca|ardından|sonra|sonrasında|daha|akabinde|üstelik|hatta|bunun|üzerine|yine|tekrar|hemen|sürekli|hiç|de|da|kendi|bir|yaklaşık|toplam|toplamda|sadece|yalnızca|ise|özellikle|bizzat|sabah|akşam|tarihinde|günü|saat|saatte|saatinde|sularında|sırasında|esnasında)$/u;
const OZ_BIRIM = /^(tl|lira|türk|euro|avro|dolar|usd|eur|gün|saat|dakika|dk|kez|defa|adet|km)$/u;
const OZ_EDAT = /^(olan|olarak|yerine|nedeniyle|sebebiyle|dolayısıyla|dolayı|için|ile|gibi|kadar|karşılığında|karşılığı|üzerinden|aracılığıyla|vasıtasıyla|hakkında|konusunda)$/u;
/* özne olabilecek adlar (katlanmış; yalın ya da yalın iyelikli): örtük özneli yan cümlede görülürse çevrilmez ("araç kaymış", "kasa açık kalmış") */
const OZ_OZNE_SOZ = /^(durum|olay|arac|araba|otomobil|sistem|kamera|kayit|kayd|islem|odeme|para|tutar|fatura|dosya|parca|urun|hasar|zarar|konu|is|surec|hata|sorun|problem|musteri|kisi|sirket|firma|isletme|kurum|banka|kasa|hesap|hesab|belge|evrak|senet|cek|ekspertiz|eksper|sigorta|police|teklif|siparis|stok|depo|anahtar|ruhsat|plaka|motor|lastik|cam|kapi|bilgisayar|telefon|program|yazilim|mail|eposta|mesaj|tahsilat|bedel|ucret|prim|kapora|avans|borc|alacak|gider|maliyet|satis|teslimat|randevu|servis|atolye|lift|ekipman|makine|makina|cihaz|tabela|malzeme|mal|esya|yangin|kaza|ariza|rapor|tutanak|sozlesme|talep|yonetim|mudurluk|departman|birim|ekip|magaza|showroom|bayi|marka|kampanya|indirim|fiyat|fark|sonuc|sure|vardiya|mesai|kapak|kilit|alarm|kart|pos|nakit|doviz)(ler|lar)?(i|si|u|su|leri|lari)?$/;
/* olumsuz sonuç yan cümlesi (sonuç paragrafı ayrıca yazar): başka özneyle ("müşteri mağdur olmuş", "araçta hasar oluşmuş") özete girmez */
const OZ_SONUC_YAN = /\b(zarar\w*|ziyan\w*|hasar\w*|magdur\w*|zedelen\w*|etkilen\w*|itibar\w*|kayb\w*|kayip\w*|huzursuz\w*|rahatsiz\w*|aksa\w*|gecik\w*|sikayet\w*)/;
const ozCalisanVar = (k, z) => /\b(calisan|calisanimiz|personel|personelimiz|isci|eleman|kendisi)(in|nin|e|ye|i|yi|den|le|la|yle|yla)?\b/.test(k)
  || (!!z.kok && new RegExp('\\b' + z.kok + '\\w*').test(k)) || z.adlar.some((a) => new RegExp('\\b' + a + '\\b').test(k));
/** Örtük özneli yan cümle: ilk içerik sözcüğü özne olabilecek bir ad (başka kişi, nesne, olay) değil (nesne / yer / zaman ya da doğrudan fiil) */
function ozOrtukUygun(parca) {
  let i = 0;
  while (i < parca.length - 1) {
    const w = parca[i].w, sonraki = parca[i + 1].w;
    if (OZ_GECIS.test(w) || /^\d/.test(w) || OZ_BIRIM.test(w)) { i++; continue; }
    if (/^(bu|şu|söz|bahse|sözkonusu|aynı|ilgili)$/u.test(w)) { i += /^(konusu|konu)$/u.test(sonraki) ? 2 : 1; continue; }
    if (w === 'o') { if (/^(gün|günü|sırada|esnada|an|anda|saatte|saat|tarihte)$/u.test(sonraki)) { i += 2; continue; } return false; }
    if (sonraki === 'adı' && parca[i + 2] && parca[i + 2].w === 'altında') { i += 3; continue; }
    if (OZ_EDAT.test(sonraki) && i + 2 < parca.length) { i += 2; continue; }
    break;
  }
  const x = parca[i];
  if (!x || i >= parca.length - 1) return true;
  if (/^(o|onlar|bunlar|şunlar|kimse|herkes|biri|birisi|hiçbiri|kimisi)$/u.test(x.w)) return false;
  if (/[’']/.test(x.o)) return !/^(in|un|nin|nun)$/.test(x.ek);
  const y = parca[i + 1];
  /* "aracın kapısı …", "müşterinin parası …": tamlayan + yalın iyelik → özne olabilir */
  if (/(nin|nun|in|un)$/.test(x.k) && i + 1 < parca.length - 1 && /(s[iu]|[^aeiou][iu])$/.test(y.k) && !/[aeiou]n[iu]$/.test(y.k)) return false;
  return !OZ_OZNE_SOZ.test(x.k);
}
/* özete girmeyen cümle / yan cümle: kanıt / tanık / şikâyet / önceki uyarı / kural / yorum ("bu durum …", "sonuç olarak …") */
function ozAtla(k) {
  return DELIL_METIN.some((x) => x[1].test(k)) || /\b(sahit|tanik)\w*/.test(k) || /\bsikayet\w*/.test(k)
    || (/\b(daha once|onceden|defalarca|bircok kez|birkac kez|bir kac kez)\b/.test(k) && /\b(uyar|ikaz|hatirlat)\w*/.test(k))
    || /\b(yasak\w*|zorunlu\w*|gerekmekte\w*|gerekir|gerekirdi|\w+(mali|meli)(dir|ydi|ydi)?)\s*$/.test(k)
    || /^\s*(bu|soz konusu|bahse konu|sozkonusu) (durum|olay|davranis|eylem|hareket|tutum)\w*/.test(k)
    || /^\s*(sonuc olarak|bunun sonucunda|bu nedenle|bu sebeple|dolayisiyla)\b/.test(k);
}
/** Cümleyi tespit diline çevirir. null: güvenli çevrilemez (özet kurulmaz); '': cümlede özete girecek yan cümle yok.
    ilk: özetin ilk cümlesi (çalışan açıkça özne olmalı). */
function ozCumle(c0, kisi, z, ilk) {
  let s = ' ' + String(c0).trim().replace(/[.;:,]+$/, '').replace(/,(?=\p{L})/gu, ', ') + ' ';
  s = s.replace(/(\s)2\.\s?el(?=\s)/gu, '$1ikinci el')
    .replace(/\s(kasten|kasıtlı olarak|kasıtlı bir şekilde|bilerek ve isteyerek|bilerek|bile bile|isteyerek|bilinçli olarak|bilinçli bir şekilde|kötü niyetle|kötü niyetli olarak|art niyetle|art niyetli olarak|sorumsuzca|pervasızca|umursamazca|umursamadan|keyfi olarak|maalesef|malesef|ne yazık ki)(?=\s)/giu, '')
    /* "kapora diyerek … aldığı" → "kapora adı altında"; yalnız para kalemlerinde ("tamam diyerek alanı terk etti" çevrilmez) */
    .replace(/\s((?:kapora|kaparo|avans|depozito|fark|bedel|ücret|masraf|komisyon|teminat|kesinti|hizmet bedeli|ön ödeme)\p{L}*) diyerek(?=\s(?:\S+\s){0,2}?(?:iste|al[dmıa]|tahsil|talep))/giu, ' $1 adı altında')
    .replace(/(\p{L}+(?:mış|miş|muş|müş)) bulun(?:makta|mak)(?:dır|dir)?(?=\s)/gu, '$1');
  let cerceve = false;
  const cm = OZ_CERCEVE.exec(s);
  if (cm) { s = s.slice(0, cm.index) + ' '; cerceve = true; }
  const tok = s.trim().split(/\s+/).map((o) => {
    const m = /^(.*?)([,;:]*)$/u.exec(o), cek = m[1];
    return { o: cek, p: m[2], w: trKucuk(cek), k: adAnahtari(cek.split(/[’']/)[0]), ek: adAnahtari(cek.split(/[’']/)[1] || ''), buyuk: /^\p{Lu}/u.test(cek) };
  }).filter((x) => x.o);
  if (tok.length < 2) return null;
  /* çalışanı anan özne (ilk 8 sözcükte; önünde yalnız zaman / bağlam sözcüğü): "Çalışan", "Satış Danışmanı Ad Soyad", "Personelimiz Ad
     Bey"; tespit çerçevesinde tamlayan ("Çalışanın", "Ad Soyad'ın") */
  const adMi = (x) => x.buyuk && z.adlar.indexOf(x.k) >= 0;
  const kokMu = (k) => !!z.kok && k.indexOf(z.kok) === 0 && k.length <= z.kok.length + 5;
  const cekirdek = (x) => (OZ_GENEL.test(x.k) || kokMu(x.k) || adMi(x) ? 1 : z.unvanSoz.indexOf(x.k) >= 0 || /^(bey|hanim|isimli|adli|adindaki)$/.test(x.k) ? 2 : 0);
  const tamlayan = (x) => {
    if (x.ek) return /^(in|un|nin|nun)$/.test(x.ek) && (adMi(x) || /^(bey|hanim)$/.test(x.k));
    const kk = x.k.replace(/(nin|nun|in|un)$/, '');
    return kk !== x.k && (OZ_GENEL.test(kk) || kokMu(kk) || (x.buyuk && z.adlar.indexOf(kk) >= 0));
  };
  const onIzin = (i) => tok.slice(0, i).every((x, n) => OZ_ON.test(x.w) || OZ_ARD.test(x.w) || OZ_ARD.test(tok[n + 1].w));
  let ozne = null;
  for (let i = 0; i < Math.min(tok.length - 1, 8) && !ozne; i++) {
    if (!onIzin(i)) break;
    let j = i; while (j < tok.length - 1 && OZ_NITEL.test(tok[j].k)) j++;
    let son = j, cek = 0;
    if (!cerceve) {
      while (son < tok.length - 1 && son - j < 6) { const c = cekirdek(tok[son]); if (!c) break; if (c === 1) cek++; son++; if (tok[son - 1].p) break; }
      if (cek) ozne = { bas: i, son };
    } else {
      while (son < tok.length - 1 && son - j < 6 && !tamlayan(tok[son]) && cekirdek(tok[son]) && !tok[son].p) son++;
      if (son < tok.length - 1 && tamlayan(tok[son])) ozne = { bas: i, son: son + 1 };
    }
  }
  if ((ilk || cerceve) && !ozne) return null;
  const t2 = ozne ? tok.slice(0, ozne.bas).concat(tok.slice(ozne.son)) : tok;
  /* olay tarihi zaten cümlenin başında yazılır: anlatımdaki aynı tarih ve "bugün / dün" tekrarlanmaz */
  t2.forEach((x, i) => {
    if (/^(bugün|dün)$/u.test(x.w)) x.sil = true;
    else if (z.tarih && x.o.replace(/\//g, '.').replace(/[^\d.]/g, '') === z.tarih) { x.sil = true; if (t2[i + 1] && /^(tarihinde|günü)$/u.test(t2[i + 1].w)) t2[i + 1].sil = true; }
  });
  /* yan cümle sonları: son sözcük, virgül / noktalı virgül ya da ardından bağlaç gelen sözcük */
  const sinirlar = [];
  for (let i = 0; i < t2.length; i++) {
    const x = t2[i], son = i === t2.length - 1, sonraki = t2[i + 1];
    if (x.sil || !(son || /[,;]/.test(x.p) || (sonraki && OZ_BAGLAC.test(sonraki.w)))) continue;
    if (cerceve) {
      if (OZ_DIK.test(x.w)) x.yeni = kisi === 2 ? x.w.slice(0, -1) + { ı: 'ınız', i: 'iniz', u: 'unuz', ü: 'ünüz' }[x.w.slice(-1)] : x.w;
    } else {
      const r = ozFiil(x.w, kisi);
      if (r === 'X') return null;
      if (r) { x.yeni = r.s; x.kok = r.kok; }
    }
    if (!x.yeni && !son) continue;
    sinirlar.push(i);
    if (x.yeni && sonraki && sonraki.w === 'olup') { sonraki.sil = true; x.p = ','; }
  }
  /* her yan cümle: özne çalışan (açık ya da örtük); kanıt / şikâyet / yorum ve başka özneli sonuç yan cümleleri düşer */
  let bas = 0;
  for (let n = 0; n < sinirlar.length; n++) {
    const parca = t2.slice(bas, sinirlar[n] + 1).filter((x) => !x.sil);
    bas = sinirlar[n] + 1;
    if (!parca.length) continue;
    const metin = parca.map((x) => x.o).join(' '), kp = katla(metin), fiil = parca[parca.length - 1];
    const acik = n === 0 && !!ozne;
    /* "müşterinin parasını", "müşterinin kredi kartından": iyelikli adın tamlayanı olan kişi özne sayılmaz */
    const p2 = parca.filter((x, n2) => !ozTamlamaKisi(parca, n2)), metin2 = p2.map((x) => x.o).join(' ');
    const ozn = yanOznesi(metin2, katla(metin2), z);
    const dus = () => { parca.forEach((x) => { x.sil = true; }); };
    if (!acik && (ozAtla(kp.replace(/^\s*(ve|ancak|fakat|ama|lakin|olup|ayrica)\s+/, ' ')) || (OZ_SONUC_YAN.test(kp) && ozn !== 'calisan'))) { dus(); continue; }
    if (!fiil.yeni) return null;
    if (ozn && ozn !== 'calisan') return null;
    const onceki = parca.length > 1 ? parca[parca.length - 2].w : '';
    /* "hasar görmüş", "zarara uğramış", "kaza geçirmiş": çalışanın eylemi değil (hasar / zarar sonuç paragrafında) */
    if (fiil.kok && /^(gör|geçir|uğra|ol|oluş)$/u.test(fiil.kok) && /^(hasar|hasara|zarar|zarara|kaza|kazaya|arıza|darbe)$/u.test(onceki)) return null;
    if (!acik && ozn !== 'calisan') {
      if (fiil.kok && OZ_ETKISIZ.test(fiil.kok)) return null;
      if (!ozOrtukUygun(parca)) return null;
      /* geçişsiz fiilde yalın ad ya da tutar özne olabilir ("kasadan 3.000 TL eksik çıkmış", "araçta hasar oluşmuş") */
      if (fiil.kok && OZ_GECISSIZ.test(fiil.kok) && parca.slice(0, -1).some((x) => OZ_OZNE_SOZ.test(x.k) || /^\d/.test(x.w))) return null;
    }
  }
  const kalan = t2.filter((x) => !x.sil);
  if (!kalan.length) return '';
  const ilkOrijinal = kalan[0] === tok[0];
  let out = kalan.map((x, i, l) => {
    let w = x.yeni || x.o;
    if (kisi === 2 && !x.yeni) {
      const lw = x.w, onc = l[i - 1], onc2 = l[i - 2];
      const tamlayanOnce = onc && (/(ın|in|un|ün)$/u.test(onc.w) || /[’']/.test(onc.o));
      if (OZ_KENDISI[lw]) w = OZ_KENDISI[lw];
      else if (onc && onc.w === 'kendi' && /^\p{L}+$/u.test(lw)) w = ozIyelik2(lw, false) || w;
      else if (onc2 && onc2.w === 'kendi' && /^\p{L}+$/u.test(lw) && !ozIyelik2(onc.w, false)) w = ozIyelik2(lw, false) || w;
      else if (OZ_ILISKI.test(lw) && !tamlayanOnce) w = ozIyelik2(lw, true) || w;
      else if (OZ_ISIM_FIIL.test(lw) && !tamlayanOnce && l[i + 1] && OZ_ISIM_FIIL_ARD.test(l[i + 1].w)) w = ozIsimFiil2(lw) || w;
      else if (OZ_SIFAT_FIIL.test(lw)) w = ozSifatFiil2(l, i, tok[0]) || w;
    }
    return w + x.p;
  }).join(' ');
  out = out.replace(/\s+,/g, ',').replace(/,\s+(ve|ile)\s/gu, ' $1 ').replace(/[,;:]+$/, '').trim();
  if (!out) return '';
  /* cümle başı (özgün cümlenin ilk sözcüğüyse): özel ad değilse küçük harf ("Ancak …" → "ancak …") */
  if (ilkOrijinal) {
    const m = /^(\S+)(\s+\S+)?/.exec(out), w = m[1], sonraki = (m[2] || '').trim();
    /* marka / özel ad ("Honda servisinde", "Alfa Romeo", "İzmir şubesinde") ve ardından büyük harfli sözcük gelen ad öbeği küçültülmez */
    if (!/[’']/.test(w) && !/^(Bey|Hanım)\b/u.test(sonraki) && !/^\p{Lu}/u.test(sonraki) && !OZ_OZEL_AD.test(adAnahtari(w)) && !/^\p{Lu}{2,}/u.test(w) && /^\p{Lu}/u.test(w)) out = ilkKucuk(out);
  }
  return out;
}
/** Olayın somut özeti (kisi 2: savunma talebi / uyarı "… sattığınız, … aldığınız"; kisi 3: tutanak "… sattığı …"). Güvenli değilse ''. */
export function olayOzeti(t, kisi) {
  const ham0 = String(kendiMetni(t) || '').replace(/\s+/g, ' ').trim(), k0 = katla(ham0);
  /* alıntı, soru, ünlem, stajyer / öğrenci (adı hiçbir belgeye yazılmaz) ve 1. şahıs anlatım ("bana", "tarafımca") çevrilmez */
  if (!ham0 || ham0.length > OZ_EN_COK || /[“”"«»?!]/.test(ham0) || AKTOR_RE.test(k0) || OZ_YARGI.test(k0)
    || /\b(ben|bana|beni|benim|bende|benden|bence|tarafimca|tarafima|tarafimdan|kanaatimce|sahsen)\b/.test(k0)) return '';
  const c = (t && t.calisan) || {};
  const z = { kok: unvanKoku(c.unvan), adlar: adAnahtari(c.ad).split(' ').filter((w) => w.length >= 3), unvanSoz: adAnahtari(c.unvan).split(' ').filter((w) => w.length >= 3),
    stajyerCalisan: false, yonetici: YONETSEL_RE.test(adAnahtari(c.unvan)), tarih: bilgi(t).tarih };
  /* sıra sayısı noktası ("10. ayda", "2. el") cümle bölmesin */
  const cs = cumleler(cumleDuzeni(ham0).replace(/(\d)\.(\s+\p{Ll})/gu, '$1\u0002$2')).map((x) => x.replace(/\u0002/g, '.'));
  if (!cs.length || cs.length > OZ_CUMLE_EN_COK) return '';
  const out = [];
  for (const c0 of cs) {
    const k = katla(c0), atla = ozAtla(k);
    if (atla && !ozCalisanVar(k, z)) continue;
    const r = ozCumle(c0, kisi, z, !out.length);
    if (r == null) { if (atla) continue; return ''; }
    if (r) out.push(r);
  }
  const s = out.join(', ');
  return s.length > 1400 ? '' : s;
}
/** Araç olayı: { metin (2. şahıs isnat), gozetim, yetkisiz, yetkiTur, izinKim, carpma, aktor, aktorAd, aktorAbl, sahip, yasak, talimat, ayri }
    ya da null. ayri: olay yan cümleleri dışında ayrıca anlatılan somut eylemler (doğrudan olayda korunur). */
export function aracOlayi(t) {
  const z = aracAnaliz(t);
  if (!z || !z.uygunsuz || z.mod === 'baskasi') return null;   /* yalnız "aracı kullandı" uygunsuzluk değildir */
  const { b, k, ok, yanlar } = z, yonetim = z.mod === 'yonetim', gozetim = z.mod === 'gozetim' || yonetim;
  const kullanim = ARAC_KUL_RE.test(ok), carpma = CARPMA_RE.test(ok), yetkisiz = YETKISIZ_RE.test(ok);
  const ek = (iki, uc) => (gozetim ? uc : iki);
  const kulM = PLAKA_KUL_RE.exec(ok);
  let vurM = PLAKA_VUR_RE.exec(ok);
  if (vurM && kulM && plakaYaz(vurM) === plakaYaz(kulM)) vurM = null;   /* kullanılan aracın plakası çarpılan araç olamaz */
  const kulI = kulM ? kulM.index : ok.search(/\b(araci|aracini|araclari|aracla|araciyla)\b/);
  const sahip = (kulI > 0 ? sahipBul(ok.slice(0, kulI).trim().split(' ').slice(-4).join(' ') + ' ') : '')
    || (kulM && /\bmusteri\w*/.test(kulM[0]) ? 'müşterimize ait' : kulM && /\b(sirket|firma)\w*/.test(kulM[0]) ? 'Şirketimize ait' : '');   /* "… plakalı müşteri aracını" */
  const nesne = [sahip, kulM ? plakaYaz(kulM) + ' plakalı' : ''].filter(Boolean).join(' ');
  const yer = /\batolye (icerisinde|icinde)\b/.test(ok) ? 'atölye içerisinde' : /\bservis alan\w*/.test(ok) ? 'servis alanında' : /\byikama alan\w*/.test(ok) ? 'yıkama alanında' : /\botopark\w*/.test(ok) ? 'otoparkta' : '';
  const manevra = /\bmanevra\w*/.test(ok) ? 'manevra sırasında ' : '';
  /* çarpılan: plakalı araç (önündeki "lifte bulunan / park halindeki" ile), plakasız "araca", ya da engel */
  let hedef = '';
  if (vurM) {
    const once = ' ' + ok.slice(0, vurM.index).trim().split(' ').slice(-3).join(' ');
    hedef = (/ lift\w*( (uzerinde|ustunde|icinde)\w*)? (bulunan|duran|olan|bekleyen)$| lift\w* (uzerinde\w*|ustunde\w*)$/.test(once) ? 'lifte bulunan '
      : / park (halinde\w*|edilmis\w*|etmis\w*)( (bulunan|duran|olan))?$/.test(once) ? 'park halindeki ' : '') + plakaYaz(vurM) + ' plakalı araca';
  } else if (new RegExp('\\baraca ' + CARP).test(ok)) {
    hedef = new RegExp('\\blift\\w*( \\w+){0,2} araca ' + CARP).test(ok) ? 'lifte bulunan bir araca'
      : new RegExp('\\bpark (halinde\\w*|edilmis\\w*)( (bulunan|duran|olan))? araca ' + CARP).test(ok) ? 'park halindeki bir araca' : 'başka bir araca';
  } else { const e = ENGELLER.find((x) => x[0].test(ok)); if (e) hedef = e[1]; }
  const carpS = !carpma ? '' : hedef ? manevra + hedef + ' ' + ek('çarptığınız', 'çarptığı') : manevra + ek('kazaya sebebiyet verdiğiniz', 'kazaya sebebiyet verdiği');
  /* yetkisizliğin türü açıklamadaki sözcükle: görevlendirme / yetki · izin (kimden) · sürücü belgesi */
  const gorevYetki = /\b(gorevlendir\w*|yetkisi\w*|yetkiniz|yetkisiz\w*|yetki (verilme|bulunma|olma|yok)\w*)/.test(ok);
  const izinVar = /\b(izin(?!li)\w*|izn\w*)/.test(ok);
  const yetkiTur = !yetkisiz ? '' : gorevYetki || !(izinVar || /\behliyet\w*/.test(ok)) ? 'gorev' : izinVar ? 'izin' : 'ehliyet';
  /* izni veren yalnız tamlayan / ayrılma ekiyle ("amirinden izin", "müşterinin izni"); "müşteri aracını izinsiz" sahip izni değildir */
  const izinKim = yetkiTur !== 'izin' ? '' : /\b(amir|yonetici|mudur|sef|sorumlu)\w*(in|un|den|dan|ten|tan)( (?!arac)\w+){0,2} (izin|izn)\w*/.test(ok) ? 'amir'
    : /\b(musteri|sahib|sahip)\w*(in|un|den|dan)( (?!arac)\w+){0,2} (izin|izn)\w*/.test(ok) ? 'sahip' : '';
  const gv = /\bgorevlendir\w*/.test(ok), yt = /\byetki\w*/.test(ok) || !gv;
  const gy = (gv && yt ? ek('görevlendirmeniz ve yetkiniz', 'görevlendirmesi ve yetkisi') : gv ? ek('görevlendirmeniz', 'görevlendirmesi') : ek('yetkiniz', 'yetkisi'));
  const yetkiS = yetkiTur === 'gorev' ? 'herhangi bir ' + gy + ' bulunmadığı halde '
    : yetkiTur === 'izin' ? (izinKim === 'amir' ? ek('yetkili amirinizden izin almaksızın ', 'yetkili amirinden izin almaksızın ') : izinKim === 'sahip' ? 'araç sahibinin izni olmaksızın ' : 'izin almaksızın ')
      : yetkiTur ? ek('sürücü belgeniz bulunmadığı halde ', 'sürücü belgesi bulunmadığı halde ') : '';
  const aracS = (nesne ? nesne + ' ' : '') + 'aracı', yerS = yer ? yer + ' ' : '';
  let metin;
  if (yetkisiz) metin = yetkiS + aracS + ' ' + yerS + ek('kullandığınız', 'kullandığı') + (carpS ? ' ve ' + carpS : '');
  else if (kullanim) metin = aracS + ' ' + yerS + 'kullanırken ' + carpS;
  else metin = (nesne ? nesne + ' araçla ' : ek('kullandığınız araçla ', 'kullandığı araçla ')) + carpS;
  /* olayın yapanı (gözetim): "MESEM kapsamındaki stajyer öğrencinin" / "stajyerin" / "çırağın" / "öğrencinin" */
  const st = /\bstajyer\w*/.test(ok), ci = /\b(cirak|cirag)\w*/.test(ok), og = /\bogrenci\w*/.test(ok), me = /\bmesem\w*/.test(ok);
  const aktor = st ? 'stajyer' : ci ? 'çırak' : 'öğrenci', aktorAd = st ? 'stajyerin' : ci ? 'çırağın' : 'öğrencinin', aktorAbl = st ? 'stajyerden' : ci ? 'çıraktan' : 'öğrenciden';
  const aktorTam = (me ? 'MESEM kapsamındaki ' : '') + (st ? (og ? 'stajyer öğrencinin' : 'stajyerin') : ci ? 'çırağın' : 'öğrencinin');
  /* kural yan cümlesi (olumlu yasak): "Şirketimizde GG.AA.YYYY tarihinde yürürlüğe giren “…” uyarınca stajyerlerin … kullanması yasaktır" */
  const ycY = yanlar.find((y) => y.kural && /\byasak\w*/.test(y.k) && /\barac\w*/.test(y.k) && !YASAK_RED.test(y.k));
  const yc = ycY ? ycY.k : '';
  const ad = kuralReferansi(t);
  let yasak = '';
  if (yc) {
    const ozne = /\bstajyer\w*/.test(yc) ? 'stajyerlerin' : /\b(cirak|cirag)\w*/.test(yc) ? 'çırakların' : /\bogrenci\w*/.test(yc) ? 'öğrencilerin' : /\bcalisan\w*/.test(yc) ? 'çalışanların' : /\bpersonel\w*/.test(yc) ? 'personelin' : '';
    const ms = /\bmusteri\w*/.test(yc), si = /\b(sirket\w*|firma\w*)/.test(yc);
    const araclar = ms && si ? 'Şirket ve müşteri araçlarını' : ms ? 'müşteri araçlarını' : si ? 'Şirket araçlarını' : 'araç';
    const yur = /\b(\d{2}) (\d{2}) (\d{4}) tarihinde yururluge gir\w*/.exec(yc);   /* yalnız yasak yan cümlesindeki yürürlük tarihi */
    const tur = /Talimat/.test(ad) ? 'talimat' : /Prosedür/.test(ad) ? 'prosedür' : /Yönetmeli/.test(ad) ? 'yönetmelik' : /Yönerge/.test(ad) ? 'yönerge' : 'düzenleme';
    const denetle = /\buygulayan\w* degil( \w+){0,2} denetle\w*|\bdenetle(meyen|meyene|mekle|yen|yene)\w*( \w+){0,3} (ait|sorumlu)\w*/.test(k);
    if (ozne) yasak = 'Şirketimizde ' + (yur ? yur[1] + '.' + yur[2] + '.' + yur[3] + ' tarihinde yürürlüğe giren ' : 'uygulanan ') + (ad ? '“' + ad + '”' : 'kurallar') + ' uyarınca ' + ozne + ' ' + araclar + ' kullanması yasaktır'
      + (denetle ? '; ' + tur + ', bu kurala aykırılıktan doğan sorumluluğun yalnız uygulayana değil denetlemekle yükümlü olana da ait olduğunu düzenlemektedir' : '') + '.';
  }
  /* yönetim (16.12.2026): "yönetiminiz altında bulunan … stajyer öğrencinin, … olayda, Servis Müdürü sıfatıyla stajyer öğrenci ve
     stajyerden sorumlu formen üzerindeki yönetim, gözetim ve denetim yükümlülüğünüzü yerine getirmediğiniz" */
  const aktorYalin = st ? (og ? 'stajyer öğrenci' : 'stajyer') : ci ? 'çırak' : 'öğrenci';
  if (yonetim) metin = 'yönetiminiz altında bulunan ' + aktorTam + ', ' + metin + ' olayda, ' + (b.unvan || 'yönetici') + ' sıfatıyla ' + aktorYalin
    + (z.sorumluBaska ? ' ve ' + aktorAbl + ' sorumlu ' + z.sorumluBaska : '') + ' üzerindeki yönetim, gözetim ve denetim yükümlülüğünüzü yerine getirmediğiniz';
  else if (gozetim) metin = 'gözetiminizde bulunan ' + aktorTam + ', ' + metin + ' olayda, ' + aktorAbl + ' sorumlu ' + (b.unvan || 'çalışan') + ' sıfatıyla gözetim ve denetim yükümlülüğünüzü yerine getirmediğiniz';
  /* doğrudan olayda olay / kural yan cümleleri dışında ayrıca anlatılan somut eylem (ör. "ayrıca verilen işi yapmayı reddetmiştir") korunur */
  const ayri = gozetim ? [] : ['kontrol', 'gorevRed'].filter((a) => { const e = EYLEMLER.find((x) => x[0] === a); return yanlar.some((y) => !y.olay && !y.kural && e[1].test(y.k)); });
  return { metin, gozetim, yonetim, sorumluBaska: yonetim ? z.sorumluBaska : '', yetkisiz, yetkiTur, izinKim, carpma, aktor, aktorAd, aktorAbl, sahip: sahip ? (/müşteri/.test(sahip) ? 'musteri' : 'sirket') : '', yasak, talimat: !!(ad || yasak), ayri };
}
/* Araç olayının riskleri: [uzun, kısa] (fesih sözü yok). Gözetim: stajyerin yetkisiz işe girişmesi; doğrudan: yetkisiz kullanım / kaza.
   "müşteriye karşı sorumluluk" yalnız müşteri aracında yazılır. */
function riskArac(a) {
  const arac = a.sahip === 'musteri' ? 'müşteri araçlarında' : a.sahip === 'sirket' ? 'Şirket araçlarında' : 'araçlarda';
  const sorum = 'Şirketimizin ' + (a.sahip === 'musteri' ? 'maddi zarar, müşteriye karşı sorumluluk' : 'maddi zarar') + ' ve hukuki uyuşmazlık riskleriyle karşı karşıya kalmasına yol açabilecek nitelikte olup işyerindeki çalışma düzenini ve işçi ile işveren arasındaki güven ilişkisini zedelemektedir.';
  const gd = a.yonetim ? 'Yönetim, gözetim ve denetim' : 'Gözetim ve denetim';
  if (a.gozetim) return [gd + ' görevinin yerine getirilmemesi; sorumluluk altındaki ' + a.aktorAd + ' yetkisi bulunmayan işlere girişmesine, ' + a.aktorAd + ' kendisinin, diğer çalışanların ve müşterilerin can ve mal güvenliğinin tehlikeye düşmesine, ' + arac + ' hasar oluşmasına ve ' + sorum,
    gd + ' görevinin yerine getirilmemesi can ve mal güvenliğini tehlikeye atmakta ve Şirketimizi maddi ve hukuki risklerle karşı karşıya bırakmaktadır.'];
  const bas = a.yetkisiz ? (a.yetkiTur === 'izin' ? (a.izinKim === 'amir' ? 'Yetkili amirden izin alınmaksızın' : a.izinKim === 'sahip' ? 'Araç sahibinin izni olmaksızın' : 'İzin alınmaksızın') : a.yetkiTur === 'ehliyet' ? 'Sürücü belgesi bulunmaksızın' : 'Görevlendirme ve yetki bulunmaksızın')
    + ' araç kullanılması' + (a.carpma ? ' ve kazaya sebebiyet verilmesi' : '') : 'Araç kullanımında gereken özen ve dikkatin gösterilmemesi';
  return [bas + '; çalışanın kendisinin, diğer çalışanların ve müşterilerin can ve mal güvenliğini tehlikeye düşürebilecek, ' + arac + ' hasar oluşmasına ve ' + sorum,
    bas + ' can ve mal güvenliğini tehlikeye atmakta ve Şirketimizi maddi ve hukuki risklerle karşı karşıya bırakmaktadır.'];
}
/* Somut olmayan (genel) eylemler: yalnız bunlar tanındıysa İK Kontrol Notu uyarır (15.12.2026) */
const GENEL_EYLEM = ['hasar', 'ozensiz', 'gorevRed', 'talimat', 'prosedur', 'kontrol'];
/* kalıp ifadesi olayı anlatmaya yetmeyen eylemler: özet varsa onun yerine özet yazılır (17.12.2026) */
const OZET_TERCIH = ['menfaat', 'sahte'];
/* araç olayı tanındığında yerini somut anlatıma bırakan genel eylemler ("yetkisiz" anlatımı habersiz / izinsiz eylemini de kapsar) */
const ARAC_GENEL = ['hasar', 'habersiz', 'ozensiz', 'kontrol', 'talimat', 'prosedur', 'gorevRed'];
/* 6331 sayılı İSG Kanunu m.19/1 (çalışanların yükümlülükleri), kanun metniyle */
const ISG_M19 = '6331 sayılı İş Sağlığı ve Güvenliği Kanunu’nun 19. maddesi uyarınca çalışanlar, iş sağlığı ve güvenliği ile ilgili aldıkları eğitim ve işverenin bu konudaki talimatları doğrultusunda, kendilerinin ve hareketlerinden veya yaptıkları işten etkilenen diğer çalışanların sağlık ve güvenliklerini tehlikeye düşürmemekle yükümlüdür';
/* araç olayını başka biri gerçekleştirmiş görünüyorsa olay paragrafı (savunma talebi ve tutanak) bu işaretle bırakılır — İK yazar */
const BASKASI_TEYIT = 'olayı kimin gerçekleştirdiği ve çalışanın bu olaydaki kendi eylemi ya da sorumluluğu — açıklamaya göre araç olayını başka biri gerçekleştirmiş görünüyor ya da eylemin kime ait olduğu netleşmiyor; başkasının eylemi çalışana yüklenmez (ör. “gözetiminde bulunan stajyerin … olayda gözetim ve denetim yükümlülüğünü yerine getirmediği”)';
/* 16.12.2026: olayı açıkça stajyer / çırak / öğrenci gerçekleştirdiyse kilit metni bunu söyler; eksik olan yalnız çalışanın onunla bağıdır */
const baskasiTeyit = (a) => (!a ? BASKASI_TEYIT : 'çalışanın bu olaydaki kendi sorumluluğu — açıklamaya göre olayı ' + a.yalin + ' gerçekleştirmiştir; çalışanın '
  + a.ile + ' bağı (ör. ' + a.ad + ' gözetiminden sorumlu olması) açıklamada yazılı olmadığından ve unvanı yönetici unvanı olmadığından ' + a.ad
  + ' eylemi çalışana yüklenmedi; bağı yazın (ör. “gözetiminde bulunan ' + a.ad + ' … olayda gözetim ve denetim yükümlülüğünü yerine getirmediği”)');
/* ---------------------------------------------------------------- 6331 SAYILI İSG KANUNU DEĞERLENDİRMESİ (16.12.2026 KULLANICI KURALI)
   Her disiplin soruşturmasında olayın 6331 sayılı Kanun'da karşılığı olup olmadığı değerlendirilir. Karşılığı varsa ihlal edilen yükümlülük
   (m.19/1 genel yükümlülük; m.19/2-a makine, araç, gereç ve güvenlik donanımları; 2-b kişisel koruyucu donanım; 2-c tehlikeyi bildirme)
   savunma talebinde risk paragrafının ardından ayrı paragrafla, C seçeneğinde dayanak listesinde yazılır; İK Kontrol Notu sonucu (var /
   yok) her durumda bildirir. Yalnız açıklamada AÇIKÇA anlatılan davranış sayılır: şüphe ("iddia") ya da başka kişiye (stajyer, ekip,
   göz yumma) ait cümleye dayanılmaz, İK'ya bildirilir. Girdide olmayan olgu (yaralanma, kazanın gerçekleştiği) yazılmaz: tehlike niteliği
   yalnız hukuki değerlendirme diliyle ("tehlikeye düşürebilecek"). Müşteriye yönelik saldırı m.19'un koruduğu "diğer çalışanlar"
   kapsamında olmadığından atıf almaz. Olay tespit tutanağı olgusal kalır (hukuki nitelendirme yazılmaz). */
const KONU_ISG = 'İş sağlığı ve güvenliği kurallarına aykırılık';
const ISG_GOZETIM = '; anılan Kanun, 2. maddesi uyarınca çırak ve stajyerler de dahil olmak üzere tüm çalışanlara uygulanmaktadır. Bildirilen gözetim ve denetim eksikliği bu yükümlülüğe aykırılık niteliği taşımaktadır.';
/* m.19/2 bentleri, kanun metniyle */
const ISG_BENT = {
  a: 'işyerindeki makine, cihaz, araç ve gereçleri kurallara uygun şekilde kullanmak',
  aD: 'güvenlik donanımlarını doğru olarak kullanmak, keyfi olarak çıkarmamak ve değiştirmemek',
  b: 'kendilerine sağlanan kişisel koruyucu donanımı doğru kullanmak ve korumak',
  c: 'işyerinde sağlık ve güvenlik yönünden ciddi ve yakın bir tehlike ile karşılaştıklarında ve koruma tedbirlerinde bir eksiklik gördüklerinde işverene veya çalışan temsilcisine derhal haber vermek'
};
/* tanınan kalem → [bent (1: m.19/1), İK notu etiketi]; sıra İK notundaki sıradır */
const ISG_KALEM = {
  arac: ['a', 'araç ve gereçleri kurallara uygun kullanmama'],
  makine: ['a', 'makine / ekipmanı kurallara aykırı kullanma'],
  aracKural: ['a', 'tesis içi araç kullanım kurallarına (hız / telefon) aykırılık'],
  donanim: ['aD', 'güvenlik donanımını çıkarma / devre dışı bırakma ya da kullanmama'],
  kemer: ['aD', 'araçta emniyet kemeri kullanmama'],
  kkd: ['b', 'kişisel koruyucu donanım kullanmama'],
  bildirme: ['c', 'tehlikeyi / koruma eksikliğini bildirmeme'],
  alkol: ['1', 'işyerinde alkollü bulunma'],
  saldiri: ['1', 'iş arkadaşına fiili saldırı'],
  sigara: ['1', 'yanıcı / parlayıcı madde bulunan alanda sigara içme'],
  kural: ['1', 'İSG kurallarına aykırılık']
};
/* m.19/1 kalemlerinde tehlike niteliği (hukuki değerlendirme; olgu eklemez) */
const ISG_GEREKCE = {
  alkol: 'İşyerinde alkollü olarak bulunulması, çalışanın kendisinin ve diğer çalışanların sağlık ve güvenliğini tehlikeye düşürebilecek niteliktedir.',
  saldiri: 'İş arkadaşına yönelik fiili saldırı, davranıştan etkilenen çalışanın sağlık ve beden bütünlüğünü doğrudan tehlikeye düşüren niteliktedir.',
  sigara: 'Bildirilen alanda sigara içilmesi, yangın tehlikesi doğurabilecek ve çalışanın kendisinin ve diğer çalışanların sağlık ve güvenliğini tehlikeye düşürebilecek niteliktedir.'
};
/* tanıma desenleri (katlanmış cümle üzerinde) */
const ISG_ALKOL = /\b(alkollu\w*|alkol (al|kullan|tuket|etki|icti|icmis|icer)\w*|alkol\w* kok\w*|alkol\w* test\w*( \S+){0,2} (pozitif|olumlu)\w*|alkol yasag\w*( \S+){0,2} (uyma|uymay|aykiri|ihlal)\w*|sarhos\w*|ickili\w*|icki ic\w*)/;
const ISG_ALKOL_DEGIL = /\b(alkol|sarhos|ickili|icki)\w*( \S+){0,3} (degil|yok|olmadi|olmamis|bulunmadi|bulunmamak|tespit edilme|dogrulanma|saptanma|negatif|almadi|almamis|kullanmadi|kullanmamis|icmedi|icmemis)\w*/;
const ISG_SALDIRI = /\b(vurdu|vurarak|vurmus|tokat|yumruk|darp|tekme|yaka paca|bogaz\w* sik|itip kak|itekle|(fiziki|fiziksel|fiili) (saldiri|mudahale|siddet|temas)|saldir(?!ma(di|mis|dan|z|yan|yacak)))\w*/;
const ISG_SALDIRI_DEGIL = /\b(vur|tokat|yumruk|darp|tekme|saldir|siddet)\w*( \S+){0,2} (yok|olmadi|olmamis|degil|bulunmadi|bulunmamis|etmedi|etmemis|atmadi|atmamis|uygulanmadi|uygulamadi)\w*/;
const ISG_SOZLU = /\b(sozlu|sozel|lafzi) (saldiri|siddet|taciz)\w*/g;
/* eşyaya vurma ("kapıyı vurarak çıktı") kişiye saldırı değildir */
const ISG_ESYA_VUR = /\b(kapi|masa|duvar|dolap|tezgah|arac|bariyer|kutu|kasa|telefon|bilgisayar|klavye|sandalye)\w*( \S+){0,1} (vur|tekme|yumruk)\w*/g;
const ISG_SIGARA = /\bsigara\w*( \S+){0,3} (icti|icmis|icerken|icildi|icilmis|iciyor|icen|ictig|yakti|yakmis|yakarken|yakildi|yakiyor|yaktig)\w*/;
const ISG_YANICI = /\b(yanici|parlayici|patlayici|boya kabin|boyahane|boya atolye|boya bolum|tiner|solvent|akaryakit|benzin|mazot|yakit|lpg|gaz tup|aku sarj|kimyasal|yag depo)\w*/;
const ISG_DONANIM = /\b((guvenlik|emniyet)( \S+){0,1} (kapag|kapak|siper|sensor|kilid|kilit|donanim|sistem|salter|switch|muhafaza|izgara|takoz|pim|bariyer)|(koruyucu|koruma) (kapag|kapak|siper|muhafaza|izgara|bariyer))\w*( \S+){0,3} (sok(?!me)|cikar(di|ar|mis|ip|tig)|cikartt|devre disi|iptal|bypass|baypas|kopru|etkisiz|kes(ti|erek|mis)|kapat(ti|arak|mis)|takmadan|takmadi|takmamis|kullanmadan|kullanmadi|kullanmamis)\w*/;
const ISG_MAKINE = /\b(lift|kriko|forklift|transpalet|vinc|caraskal|pres makine|pres tezgah|taslama|spiral|kaynak makine|kaynak ekipman|kompresor|torna|matkap|basincli|aku sarj|sehpa|seyyar merdiven|kaldirma ekipman)\w*/;
const ISG_AYKIRI = /\b(izinsiz|yetkisiz|usulsuz|egitimsiz|ehliyetsiz|sertifikasiz|belgesiz)\w*|\b(yetki|egitim|ehliyet|sertifika|operator belge)\w* (olmadan|bulunmadan|olmaksizin|almadan|almaksizin|yokken)|\b(kural|talimat|prosedur|kullanim kilavuz|kullanim talimat)\w* (aykiri|uymadan|uymayarak|disinda|hice say)\w*|\bamaci disinda|\bkapasite\w* (uzerinde|ustunde|asan|asarak|asilarak|asmis|asti)\w*|\b(emniyet|guvenlik) (kilid|kilit|takoz|sehpa|pim|ayag)\w* (takmadan|kullanmadan|koymadan|olmadan|devreye almadan|kilitlemeden|yerlestirmeden)\w*|\bsehpa\w* (koymadan|kullanmadan|olmadan|yerlestirmeden)\w*/;
const ISG_KULLANIM = /\b(kullan\w*|calistir\w*|kaldirdi\w*|kaldirirken|kaldirmis\w*|indirdi\w*|indirirken|isletti\w*|isletirken|altina gir\w*|altinda calis\w*|operat\w*)/;
const ISG_ARAC = /\b(arac|forklift)\w*/;
const ISG_ARAC_KULLANIM = /\b(kullan|surdu|surerken|surmus|manevra|park)\w*/;
const ISG_TELEFON_SURUS = /\b(arac|forklift)\w*( \S+){0,3} (kullanirken|surerken|manevra yaparken)( \S+){0,4} (telefon|cep)\w*|\b(telefon|cep)\w*( \S+){0,4} (arac|forklift)\w*( \S+){0,2} (kullan|surdu|surmus)\w*/;
const ISG_TEHLIKE = /\b(tehlike|is kaza|ramak kala|yaralan|kivilcim|yangin|elektrik kacag|gaz kacag|koruma tedbir|kaygan zemin|yag dokuntu|(guvenlik|emniyet) (acig|eksig|eksik|sorun)|(lift|kriko|ekipman|makine|kompresor|tesisat|elektrik|kablo|hortum|vinc|forklift|merdiven|sehpa)\w* (ariza|hasar|kacak|kacag|sizinti|kirik|catlak|sorun))\w*/;
const ISG_BILDIRMEME = /\b(bildirme(di|mis|den|yerek|ksizin|mesi|dig)|bildirmey|haber verme(di|mis|den|yerek|ksizin|mesi|dig)|haber vermey|bilgi verme(di|mis|den|yerek|ksizin|mesi|dig)|bilgi vermey|gizle|sakla(di|mis|yarak|mak|dig)|ortbas|raporlama(di|mis|dan|dig)|iletme(di|mis|den|dig))\w*/;
const ISG_SUPHE = /\b(iddia|suphe|kusku|duyum|soylenti|dedikodu)\w*/;
const ISG_BASKA = /\b(stajyer\w*|cirak\w*|ogrenci\w*|ekibin\w*|ekibine|goz yum\w*|musamaha\w*|musaade\w*|izin verdi\w*|izin vermis\w*|izin vererek|engel olma\w*)/;
/* görev / talimat reddi tehlike gerekçesiyle anlatılıyorsa: çalışmaktan kaçınma hakkı (m.13) — yalnız İK notunda uyarı */
const ISG_KACINMA = /\b(tehlike\w*|riskli\w*|guvenli (degil|olmadig)\w*|can guvenlig\w*|guvenlik gerekce\w*)/;
const ISG_RED = /\b(yapmadi|yapmamis|yapmayacag|yapmak istemedi|reddet|yerine getirme|calismadi|calismayacag|calismaktan kacin|girmedi|girmeyecek|kullanmayacag)\w*/;
/* "da / de" bağlacı (ünlü uyumu) */
const daDe = (s) => (/[aıou][^aeıioöuü]*$/i.test(String(s)) ? 'da' : 'de');
/** Olayın 6331 sayılı Kanun karşılığı: durum 'var' | 'yok' | 'kisi' (olay kime ait netleşmedi / kişi bazlı isnat), ihlal edilen
    bentler, savunma talebi paragrafı (konu İSG ise yalnız bent paragrafı; nitelendirme m.19'u zaten yazar) ve C dayanak atfı */
function isgDegerlendirme(t, z) {
  const { b, i, arac, baskasi, isnat } = z;
  const konuIsg = b.konu === KONU_ISG, cs = cumleler(kendiMetni(t)).map(katla);
  const d = { durum: 'yok', kalemler: [], bentler: [], genel: false, gozetim: false, paragraf: '', atif: '', kuskulu: false, konuIsg,
    kacinma: i.eylem.some((e) => e === 'gorevRed' || e === 'talimat') && cs.some((c) => ISG_KACINMA.test(c) && ISG_RED.test(c)) };
  if (baskasi || isnat) { d.durum = 'kisi'; return d; }
  if (arac && arac.gozetim) {
    Object.assign(d, { durum: 'var', gozetim: true, atif: '6331 sayılı İSG Kanunu m.19', paragraf: konuIsg ? '' : ISG_M19 + (arac.yonetim ? ISG_GOZETIM.replace('Bildirilen gözetim ve denetim', 'Bildirilen yönetim, gözetim ve denetim') : ISG_GOZETIM) });
    d.kalemler.push(arac.yonetim ? 'yönetimindeki ' + arac.aktorAd + ' araç kullanımında yönetim, gözetim ve denetim yükümlülüğünü yerine getirmeme (m.19/1; Kanun m.2 uyarınca stajyerleri de kapsar)'
      : 'gözetimindeki stajyerin araç kullanımında gözetim ve denetim yükümlülüğünü yerine getirmeme (m.19/1; Kanun m.2 uyarınca stajyerleri de kapsar)');
    return d;
  }
  const anahtar = [];
  const ekle = (k) => { if (anahtar.indexOf(k) < 0) anahtar.push(k); };
  if (arac) ekle('arac');
  const isArk = (b.konu === KONU_IS_ARKADASI || i.isArkadasi) && b.konu !== 'Müşteriye karşı uygunsuz davranış' && i.eylem.indexOf('saldiri') >= 0;
  cs.forEach((c) => {
    const s = c.replace(ISG_SOZLU, ' ').replace(ISG_ESYA_VUR, ' ');
    const bul = {
      kkd: ISG_KKD.test(c),
      kemer: ISG_KEMER.test(c),
      alkol: ISG_ALKOL.test(c) && !ISG_ALKOL_DEGIL.test(c),
      saldiri: isArk && ISG_SALDIRI.test(s) && !ISG_SALDIRI_DEGIL.test(s),
      sigara: ISG_SIGARA.test(c) && ISG_YANICI.test(c),
      donanim: ISG_DONANIM.test(c),
      makine: ISG_MAKINE.test(c) && ISG_AYKIRI.test(c) && ISG_KULLANIM.test(c),
      aracKural: ISG_ARAC.test(c) && ((ISG_HIZ.test(c) && ISG_ARAC_KULLANIM.test(c)) || ISG_TELEFON_SURUS.test(c)),
      bildirme: !/\bmusteri\w*/.test(c) && ISG_TEHLIKE.test(c) && ISG_BILDIRMEME.test(c),
      kural: ISG_KURAL.test(c)
    };
    /* araç olayı tanındıysa araç anlatımı 2-a'yı zaten kapsar (lift / araç sözcükleri ayrı kalem sayılmaz) */
    const ks = Object.keys(bul).filter((k) => bul[k] && !(arac && (k === 'makine' || k === 'aracKural')));
    if (!ks.length) return;
    if (ISG_SUPHE.test(c) || ISG_BASKA.test(c)) { d.kuskulu = true; return; }
    /* emniyet kemeri araçta güvenlik donanımıdır (2-a), yüksekte çalışmada kişisel koruyucu donanım (2-b) */
    ks.forEach((k) => ekle(k === 'kemer' && /\b(yuksek|yuksekte|iskele|cati|platform|merdiven)\w*/.test(c) && !/\b(arac|forklift|surus|direksiyon|manevra)\w*/.test(c) ? 'kkd' : k));
  });
  if (!anahtar.length) return d;
  const sirali = Object.keys(ISG_KALEM).filter((k) => anahtar.indexOf(k) >= 0);
  const bent = (k) => ISG_KALEM[k][0];
  d.durum = 'var';
  d.kalemler = sirali.map((k) => ISG_KALEM[k][1] + ' (m.19/' + (bent(k) === '1' ? '1' : '2-' + bent(k)[0]) + ')');
  d.genel = sirali.some((k) => bent(k) === '1');
  d.bentler = ['a', 'b', 'c'].filter((h) => sirali.some((k) => bent(k)[0] === h));
  const aKul = sirali.some((k) => bent(k) === 'a'), aDon = sirali.some((k) => bent(k) === 'aD');
  const ogeler = d.bentler.map((h) => [h, h === 'a' ? (aKul && aDon ? ISG_BENT.a + ', bunların ' + ISG_BENT.aD : aKul ? ISG_BENT.a : 'işyerindeki makine, cihaz, araç ve gereçlerin ' + ISG_BENT.aD) : ISG_BENT[h]]);
  const son = ogeler.length ? ogeler[ogeler.length - 1][1] : '';
  const liste = ogeler.map((x) => x[1] + ' (m.19/2-' + x[0] + ')').join(', ');
  /* ihtarname (17.12.2026) 6331 maddesini aynı bent ve gerekçelerle kendi diliyle yazar */
  d.ogeler = ogeler;
  d.gerekce = sirali.filter((k) => ISG_GEREKCE[k]).map((k) => ISG_GEREKCE[k]);
  const hukum = 'Bildirilen davranış bu ' + (ogeler.length > 1 || (ogeler.length && !konuIsg) ? 'yükümlülüklere' : 'yükümlülüğe') + ' aykırılık niteliği taşımaktadır.';
  if (konuIsg) {
    /* konu İSG: nitelendirme m.19'u (genel yükümlülük) zaten yazar — yalnız ihlal edilen bent ayrıca yazılır, tekrar yok */
    if (ogeler.length) d.paragraf = '6331 sayılı İş Sağlığı ve Güvenliği Kanunu’nun 19. maddesinin ikinci fıkrası'
      + (ogeler.length === 1 ? 'nın (' + ogeler[0][0] + ') bendi uyarınca ' + son : ' uyarınca ' + liste) + ' çalışanların yükümlülükleri arasındadır. ' + hukum;
    d.atif = ogeler.length ? '6331 sayılı İSG Kanunu ' + ['m.19/1'].concat(d.bentler.map((h) => 'm.19/2-' + h)).join(', ') : '';
    return d;
  }
  const bentCumle = !ogeler.length ? '.' : ogeler.length === 1
    ? '; aynı maddenin ikinci fıkrasının (' + ogeler[0][0] + ') bendi uyarınca ' + son + ' ' + daDe(son) + ' çalışanların yükümlülükleri arasındadır.'
    : '; aynı maddenin ikinci fıkrası uyarınca ' + liste + ' ' + daDe(son) + ' çalışanların yükümlülükleri arasındadır.';
  const gerekce = sirali.filter((k) => ISG_GEREKCE[k]).map((k) => ISG_GEREKCE[k]);
  d.paragraf = ISG_M19 + bentCumle + (gerekce.length ? ' ' + gerekce.join(' ') : '') + ' ' + hukum;
  d.atif = '6331 sayılı İSG Kanunu ' + birlestir((d.genel ? ['m.19/1'] : []).concat(d.bentler.map((h) => 'm.19/2-' + h)));
  return d;
}
/** İK Kontrol Notu satırı: 6331 değerlendirmesinin sonucu (her talepte) */
function isgNotu(d) {
  const ek = (d.kuskulu ? ' Açıklamada İSG ile ilgili olabilecek, ancak şüphe / iddia olarak ya da başka bir kişiye (stajyer, ekip) ait anlatılan bir cümle var: bu cümleye dayanılarak atıf yapılmadı, İK değerlendirmeli.' : '')
    + (d.kacinma ? ' Görevin / talimatın tehlike ya da güvenlik gerekçesiyle yerine getirilmediği anlatılıyorsa 6331 m.13 (çalışmaktan kaçınma hakkı) gündeme gelebilir: ciddi ve yakın tehlike iddiası incelenmeden yaptırım uygulanmamalıdır.' : '');
  const egitim = ' Bu yükümlülük çalışanın “aldığı eğitim ve işverenin talimatları doğrultusunda” arandığından çalışanın İSG eğitim kaydını (ve varsa imzalı talimat tebliğini) dosyaya ekleyin.';
  if (d.durum === 'kisi') return '6331 DEĞERLENDİRMESİ: Olayın kime ait olduğu netleşmediği ya da çalışana kişi bazlı sorumluluk satırıyla isnat yapıldığı için 6331 sayılı İSG Kanunu değerlendirmesi otomatik yapılmadı: çalışanın kendi eylemi netleşince olayın İSG boyutu (m.19 yükümlülükleri) İK tarafından değerlendirilmelidir.' + ek;
  if (d.durum === 'var') return '6331 DEĞERLENDİRMESİ: Olayın 6331 sayılı İSG Kanunu’nda karşılığı VAR — ' + d.kalemler.join('; ') + '. '
    + (d.paragraf ? 'Savunma talebinde 6331 sayılı İSG Kanunu m.19 atfı yer alıyor' + (d.konuIsg ? ' (ihlal edilen bent ayrı paragrafta)' : '') + '.' : 'Konu İSG olduğundan nitelendirmede 6331 m.19 yazılı.') + egitim + ek;
  if (d.konuIsg) return '6331 DEĞERLENDİRMESİ: Konu “İSG kurallarına aykırılık”: nitelendirmede 6331 sayılı İSG Kanunu m.19 (genel yükümlülük) yazılı. Açıklamada ihlal edilen özel yükümlülük (KKD kullanmama, makine / araç / ekipmanı kurallara aykırı kullanma, güvenlik donanımını devre dışı bırakma, tehlikeyi bildirmeme) belirgin değil: somut yazılırsa ilgili bent (m.19/2-a, b, c) otomatik eklenir.' + egitim + ek;
  return '6331 DEĞERLENDİRMESİ: Açıklamada 6331 sayılı İSG Kanunu’nda karşılığı olan bir davranış tanınmadı (KKD kullanmama, makine / araç / ekipmanı kurallara aykırı kullanma, güvenlik donanımını devre dışı bırakma, tehlikeyi bildirmeme, işyerinde alkollü bulunma, iş arkadaşına fiili saldırı, yanıcı madde bulunan alanda sigara içme); savunma talebine 6331 atfı yazılmadı. Olayın İSG boyutu varsa (çalışanın kendisinin ya da diğer çalışanların sağlık ve güvenliğini tehlikeye düşüren davranış) paragrafı İK ekler.' + ek;
}
/* Olayın eylem bileşenleri (2. şahıs): savunma talebindeki hukuki yorum (olayYorumu) ve olay tespit tutanağı (tespitParagrafi, 3. şahsa
   çevrilerek) ortak kullanır. asilDahil: konunun fiil cümlesinde söylenen asıl eylem de listeye girer (tutanakta fiil cümlesi yoktur). */
function eylemBilesenleri(t, asilDahil) {
  const b = bilgi(t), i = olayIsaretleri(t), asil = KONU_ASIL[b.konu] || [], dislanan = asilDahil ? [] : asil;
  const kk = katla(kendiMetni(t)), isnat = isnatMetni(t), tutar = tutarBul(kendiMetni(t));
  /* "müşterilerin de bulunduğu ortamda" yalnız davranış eylemlerinde (tahsilat / prosedür olayında müşteri sözcüğü ortam bildirmez) */
  const davranis = i.uslup || i.eylem.some((e) => ['bagirma', 'kufur', 'hakaret', 'tehdit', 'saldiri', 'kavga', 'telefon', 'uyuma', 'sigara', 'alkol', 'kiyafet'].indexOf(e) >= 0);
  const musteriOrtam = i.musteri && davranis && b.konu !== 'Müşteriye karşı uygunsuz davranış';
  const ortam = i.alenen && musteriOrtam ? 'diğer çalışanların ve müşterilerin huzurunda'
    : i.alenen ? 'diğer çalışanların huzurunda' : musteriOrtam ? 'müşterilerin de bulunduğu ortamda' : '';
  const hedef = b.konu === KONU_IS_ARKADASI ? karsiHitap((t.olay || {}).karsiTaraf) + ' yönelik olarak'
    : b.konu === 'Müşteriye karşı uygunsuz davranış' ? 'Şirketimizden hizmet alan müşterimize yönelik olarak'
      : i.isArkadasi && i.eylem.some((e) => ['bagirma', 'kufur', 'hakaret', 'tehdit', 'saldiri', 'kavga'].indexOf(e) >= 0) ? 'iş arkadaşınıza yönelik olarak' : '';
  /* tahsilat: tutar, prosedür ve "işlemi tamamlama" bilgisi açıklamadan (08.12.2026) */
  const tahsil = i.eylem.indexOf('tahsilat') >= 0, pros = i.eylem.indexOf('prosedur') >= 0;
  const tamam = /\b(tamamla\w*|teslim et\w*|teslim edil\w*|sonuclandir\w*)/.test(kk);
  const tahsilOn = (pros ? 'Şirket prosedürü ve talimatları gereği ' : '') + 'işlem sırasında ' + (i.musteri ? 'müşteriden ' : '') + 'tahsil edilmesi gereken ' + (tutar ? tutar + ' tutarındaki ' : '');
  /* konuya özgü ayrıntılı eylem (geç gelme süresi, kıyafetin adı): aynı asıl eylemin genel biçimi ayrıca yazılmaz */
  const ozel = [];
  if (b.konu === 'İşe geç gelme / erken ayrılma' && (i.sure || i.saat) && i.eylem.indexOf('erken') < 0)
    ozel.push(['gec', i.sure ? 'mesainizin başlamasından yaklaşık ' + i.sure + ' sonra' + (i.saat ? ' (saat ' + i.saat + ')' : '') + ' işbaşı yaptığınız' : 'saat ' + i.saat + ' itibarıyla işbaşı yaptığınız']);
  const giysi = KIYAFETLER.filter((x) => x[0].test(katla((t.olay || {}).aciklama))).map((x) => x[1]);
  if (b.konu === 'Kılık kıyafet kurallarına aykırılık' && giysi.length)
    ozel.push(['kiyafet', 'görev tanımınıza ve işyeri kurallarına uygun olmayan bir kıyafetle (' + birlestir(giysi) + ' ile) işyerinde bulunduğunuz']);
  /* 15.12.2026: araç kullanımı / kaza tanındıysa (aracOlayi) somut anlatım genel eylemlerin (hasar, özensiz, talimat …) yerine geçer.
     Gözetim olayında olayı yapan stajyerin eylemleri çalışana YÜKLENMEZ: çalışana yalnız gözetim ve denetim yükümlülüğü isnat edilir. */
  const arac = isnat ? null : aracOlayi(t);
  /* araç olayını başka biri gerçekleştirmiş görünüyorsa eylem çalışana yüklenmez: olay paragrafı teyit işaretiyle bırakılır */
  const baskasi = !isnat && !arac && aracBaskasi(t);
  const baskasiAktor = baskasi ? aracBaskasiAktor(t) : null;
  /* yalnız kayıp anlatıldıysa (hasar / kaza / kırılma yok) "kaybına" */
  const kayipYalniz = /\b(kaybet\w*|kayb\w*)/.test(kk) && !/\b(hasar\w*|kaza\w*|carpt\w*|kirdi\w*|kirild\w*)/.test(kk);
  let eylemler = baskasi ? [] : EYLEMLER.filter((e) => i.eylem.indexOf(e[0]) >= 0 && dislanan.indexOf(e[0]) < 0 && !(e[0] === 'prosedur' && tahsil) && !(e[0] === 'isgKural' && i.eylem.indexOf('kkd') >= 0) && !ozel.some((o) => o[0] === e[0])
      && !(arac && (arac.gozetim || (ARAC_GENEL.indexOf(e[0]) >= 0 && arac.ayri.indexOf(e[0]) < 0))))
    .map((e) => (e[0] === 'tahsilat' ? tahsilOn + (tamam ? 'ödemeyi tahsil etmeden işlemi tamamladığınız' : 'ödemeyi tahsil etmediğiniz')
      : e[0] === 'hasar' && kayipYalniz ? 'Şirket varlığının kaybına yol açtığınız' : e[2]));
  if (arac) eylemler.unshift(arac.metin);
  /* kişi bazlı sorumluluk satırı: olay edilgen anlatılır, çalışana yalnız kendi satırı isnat edilir */
  if (isnat) {
    const baglam = tahsil ? tahsilOn + 'ödemenin tahsil edilmeden ' + (tamam ? 'işlemin tamamlandığı' : 'işlem yapıldığı')
      : pros && !isnat.prosedur ? 'Şirket prosedürlerine ve talimatlarına aykırı işlem yapıldığı' : '';
    eylemler = [(baglam ? baglam + '; bu uygunsuzlukta ' : '') + isnat.metin];
  }
  eylemler = ozel.map((o) => o[1]).concat(eylemler);
  const uslup = i.uslup ? 'işyeri ciddiyetiyle bağdaşmayan, kaba ve saygısız bir üslupla ' : '';
  /* araç olayında üslup ön eki araç cümlesine yapışmaz: çalışanın kendi üslubu ayrı eylem olarak sona eklenir (gözetimde hiç eklenmez) */
  if (i.uslup && !baskasi && ((arac && !arac.gozetim) || !eylemler.length)) eylemler.push('işyeri ciddiyetiyle bağdaşmayan, kaba ve saygısız bir üslup kullandığınız');
  /* somut olmayan (genel) eylemlerle kalan olay: İK Kontrol Notu uyarır (belgeyi kilitlemez) */
  const genel = !isnat && !arac && !baskasi && !ozel.length && i.eylem.length > 0 && i.eylem.every((k) => GENEL_EYLEM.indexOf(k) >= 0);
  /* 17.12.2026 kullanıcı kararı: eylem tanınmadıysa, yalnız genel ifadeyle tanındıysa ya da görevle bağlantılı menfaat / sahtecilikse olay
     müdürün anlatımından somut tespit diliyle yazılır (olayOzeti; güvenli çevrilemezse eski davranış: kalıp ifade ya da teyit işareti) */
  const ozetAday = !isnat && !arac && !baskasi && !ozel.length && (!i.eylem.length || genel || i.eylem.some((k) => OZET_TERCIH.indexOf(k) >= 0));
  return { b, i, asil, isnat, ortam, hedef, eylemler, arac, genel, ozetAday, baskasi, baskasiAktor, uslup: !isnat && !arac && !baskasi && i.uslup && eylemler.length && eylemler[0].indexOf('üslup') < 0 ? uslup : '' };
}
/* Teyit işaretleri: tanınamayan anlatım / sonuç belgeye aynen yazılmaz; İK tespit diliyle yazar (işaret kalan belge onaylanamaz) */
const TESPIT_TEYIT = 'tespit edilen davranışın somut tanımı — ne yapıldı ya da yapılmadı; yöneticinin anlatımı aynen değil, tespit diliyle yazılır (ör. “müşteriye yüksek sesle bağırdığı”)';
const SONUC_TEYIT = 'uygunsuzluğun doğurduğu olumsuz sonuç — yöneticinin bildirimi aynen değil, hukuki dille yazılır (ör. “müşterinin bekletilmesi”, “iş akışının aksaması”)';
/** Olay tespit tutanağının tespit paragrafı (3. şahıs; 11.12.2026 kullanıcı kararı). Eylem tanınamazsa konunun kendisi (devamsızlık,
    geç gelme, kıyafet: konu müdürün listeden seçtiği yapısal bilgidir) ya da teyit işareti — müdürün cümlesi hiçbir durumda yazılmaz. */
export function tespitParagrafi(t) {
  const e = eylemBilesenleri(t, true), b = e.b;
  const kim = 'Şirketimizde ' + (b.unvan ? b.unvan + ' olarak ' : '') + 'görev yapan ' + (b.ad || 'ilgili') + ' isimli çalışanın';
  /* 17.12.2026: olay müdürün anlatımından 3. şahıs tespit diliyle ("… sattığı, … aldığı tespit edilmiştir") */
  const oz = e.ozetAday ? olayOzeti(t, 3) : '';
  if (oz) return [kim, zamanMetni(b), e.ortam].filter(Boolean).join(', ') + ', ' + oz + ' tespit edilmiştir.';
  const parca = [kim, zamanMetni(b), e.ortam, ucuncuSahis(e.hedef)].filter(Boolean);
  /* "… Satış salonu konumunda, Şirket prosedürü …": yer adı eylemle karışmasın */
  const on = parca.join(', ') + (/konumunda$/.test(parca[parca.length - 1]) ? ', ' : ' ');
  let eylem = e.eylemler.map(ucuncuSahis);
  if (!eylem.length && b.konu === 'Devamsızlık (izinsiz işe gelmeme)') eylem = ['yetkili amirinden izin almaksızın ve herhangi bir mazeret bildirmeksizin işe gelmediği'];
  else if (!eylem.length && b.konu === 'İşe geç gelme / erken ayrılma') eylem = ['yetkili amirinden izin almaksızın çalışma saatlerine uymadığı (işe geç gelme / işten erken ayrılma)'];
  else if (!eylem.length && b.konu === 'Kılık kıyafet kurallarına aykırılık') eylem = ['Şirket kılık kıyafet kurallarına uygun olmayan bir kıyafetle işyerinde bulunduğu'];
  if (eylem.length) return on + e.uslup + birlestir(eylem) + ' tespit edilmiştir.';
  return on + (b.konu && b.konu !== 'Diğer' ? '“' + b.konu + '” niteliğinde' : 'işyeri kurallarına aykırı') + ' bir davranışta bulunduğu tespit edilmiştir. ' + teyit(e.baskasi ? baskasiTeyit(e.baskasiAktor) : TESPIT_TEYIT);
}
/* Müdürün "aykırı davranılan kural / talimat" cevabından YALNIZ düzenlemenin adı (+ madde no): "araç teslim talimatına uyulmadı" →
   "Araç Teslim Talimatı". Ad çıkarılamazsa konuya göre genel ad. Müdürün cümlesi belgeye girmez (11.12.2026). */
/* sözcükler katlanmış (ASCII) biçimde sınanır: müdür Türkçe karakter kullanmasa da tanınır */
const KURAL_TUR = [
  [/^prosedur/, 'Prosedürü', 'Prosedürleri', 'ilgili Şirket prosedürü'], [/^talimat/, 'Talimatı', 'Talimatları', 'ilgili Şirket talimatı'],
  [/^yonerge/, 'Yönergesi', 'Yönergeleri', 'ilgili Şirket yönergesi'], [/^yonetmeli/, 'Yönetmeliği', 'Yönetmelikleri', 'ilgili Şirket yönetmeliği'],
  [/^genelge/, 'Genelgesi', 'Genelgeleri', 'ilgili Şirket genelgesi'], [/^politika/, 'Politikası', 'Politikaları', 'ilgili Şirket politikası'],
  [/^kilavuz/, 'Kılavuzu', 'Kılavuzları', 'ilgili Şirket kılavuzu'], [/^standar/, 'Standardı', 'Standartları', 'ilgili Şirket standardı'],
  [/^kural/, 'Kuralları', 'Kuralları', 'ilgili işyeri kuralları']
];
/* adın önündeki sözcüklerde durulacak yer: bağlaç / gösterme / genel sözcük, fiil ya da hal eki almış sözcük (yalnız uzun, ayırt edici ekler) */
const KURAL_DUR = /^(ve|ile|bu|su|o|bir|her|ilgili|mevcut|yazili|sozlu|sirket\w*|firma\w*|isyeri\w*|kurum\w*|tum|butun|geregi|gore|uyarinca|olan|icin|dair|iliskin|hakkinda|kapsaminda|belirtilen|gecerli|aykiri|uygun|gibi|olarak|vb|vs)$/;
const KURAL_FIIL = /(madan|meden|arak|erek|inca|ince|unca|unce|ken|mis|mus|maz|mez|mak|mek|yor|mali|meli|digi|dugu|tigi|tugu|daki|deki|taki|teki|nda|nde|ndan|nden|nin|nun)$/;
const KISALTMA = { isg: 'İSG', kkd: 'KKD', pdks: 'PDKS', dms: 'DMS', kvkk: 'KVKK' };
/* Türkçe karakter kullanılmadan yazılan sık sözcükler ("kilik kiyafet" → "kılık kıyafet"); yalnız sözcük ASCII ise uygulanır */
const TR_YAZIM = { kilik: 'kılık', kiyafet: 'kıyafet', arac: 'araç', odeme: 'ödeme', satis: 'satış', musteri: 'müşteri', calisma: 'çalışma', gorev: 'görev',
  is: 'iş', saglik: 'sağlık', sagligi: 'sağlığı', guvenlik: 'güvenlik', guvenligi: 'güvenliği', iscilik: 'işçilik', parca: 'parça', yikama: 'yıkama',
  kullanim: 'kullanım', bakim: 'bakım', kisisel: 'kişisel', donanim: 'donanım', giris: 'giriş', cikis: 'çıkış', uniforma: 'üniforma', degisim: 'değişim', islem: 'işlem', islemleri: 'işlemleri' };
const buyukBas = (w0) => {
  const a = adAnahtari(w0), w = /^[a-z0-9]+$/.test(w0) && TR_YAZIM[a] ? TR_YAZIM[a] : w0;
  return KISALTMA[a] || (w === 've' || w === 'ile' ? w : (w[0] === 'i' ? 'İ' : w[0] === 'ı' ? 'I' : w[0].toUpperCase()) + w.slice(1));
};
const KURAL_GENEL = {
  'Devamsızlık (izinsiz işe gelmeme)': 'çalışma düzeni ve izin kuralları', 'İşe geç gelme / erken ayrılma': 'çalışma saatlerine ilişkin kurallar',
  'Kılık kıyafet kurallarına aykırılık': 'kılık kıyafet kuralları', 'İş sağlığı ve güvenliği kurallarına aykırılık': 'iş sağlığı ve güvenliği kuralları ve talimatları',
  'Müşteriye karşı uygunsuz davranış': 'müşteri ilişkilerine ilişkin davranış kuralları', [KONU_IS_ARKADASI]: 'işyeri davranış kuralları'
};
export function kuralReferansi(t) {
  const ham = ekBilgi(t, 'kural');
  /* müdürün kural cevabı yoksa açıklamada tırnak içinde adı geçen düzenleme (15.12.2026; yalnız ad, cümle değil) */
  if (!ham) return kuralAdiMetinden(t);
  const low = trKucuk(ham).replace(/[^\p{L}\d.\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const mm = /(\d{1,3})\s*\.?\s*madde|madde\s*(?:no\.?\s*)?(\d{1,3})|(?:^|\s)m\.\s*(\d{1,3})/u.exec(low);
  const madde = mm ? ' (' + (mm[1] || mm[2] || mm[3]) + '. madde)' : '';
  const sozler = low.replace(/\./g, ' ').split(' ').filter(Boolean), kat = sozler.map(adAnahtari);
  if (kat.join(' ').indexOf('disiplin yonetmeli') >= 0) return 'İşyeri Çalışma ve Disiplin Yönetmeliği' + madde;
  for (let k = 0; k < kat.length; k++) {
    if (/^tanim/.test(kat[k]) && /^(gorev|is)$/.test(kat[k - 1] || '')) return 'görev tanımı' + madde;
    const tur = KURAL_TUR.find((x) => x[0].test(kat[k]));
    if (!tur) continue;
    const once = [];
    for (let j = k - 1; j >= 0 && once.length < 4; j--) {
      const p = kat[j];
      if ((KURAL_DUR.test(p) && p !== 've') || KURAL_FIIL.test(p) || (p.length >= 6 && /(ilan|ulan|ilen|ulen|nan|nen)$/.test(p)) || /\d/.test(p) || p.length < 2) break;
      once.unshift(sozler[j]);
    }
    while (once.length && /^(ve|ile)$/.test(once[0])) once.shift();
    if (!once.length) return tur[3] + madde;
    return once.map(buyukBas).join(' ') + ' ' + (/(ler|lar)/.test(kat[k]) ? tur[2] : tur[1]) + madde;
  }
  /* düzenleme adı yok: cevaptaki konu sözcüğüne, o da yoksa olayın konusuna göre genel ad */
  const kk = ' ' + kat.join(' ') + ' ';
  const genel = /\b(mesai\w*|vardiya\w*|calisma saat\w*|giris saat\w*|cikis saat\w*)/.test(kk) ? 'çalışma saatlerine ilişkin kurallar'
    : /\b(kiyafet\w*|kilik\w*|uniforma\w*)/.test(kk) ? 'kılık kıyafet kuralları'
      : /\b(isg|kkd|is guvenlig\w*|is sagligi\w*|koruyucu\w*)/.test(kk) ? 'iş sağlığı ve güvenliği kuralları ve talimatları'
        : /\b(tahsilat\w*|odeme\w*|kasa\w*)/.test(kk) ? 'tahsilat ve ödeme kuralları' : /\bizin\w*/.test(kk) ? 'izin kuralları' : '';
  return (genel || KURAL_GENEL[bilgi(t).konu] || 'ilgili Şirket prosedürü ve talimatları') + madde;
}
/* Olaya ilişkin kayıtlar: numaralı kayıtlar (iş emri / fatura / icra dosyası …; açıklama + eksik bilgi cevapları) ve müdürün kayıt
   cevabında geçen kayıt türleri (kamera, PDKS, e-posta …). Müdürün cümlesi belgeye girmez (11.12.2026). */
export function kayitReferansi(t) {
  const ekKayit = ekBilgi(t, 'kayit');
  const nolar = kayitNolari([kendiMetni(t), ekKayit, ekBilgi(t, 'sonuc')].filter(Boolean).join('\n'));
  const cevap = ekKayit ? DELIL_TANI.filter((x) => x[0].test(katla(ekKayit)) && x[1] !== 'yazılı prosedür / talimat'
    && !nolar.some((n) => n.split(' ')[0] === x[1].split(' ')[0])).map((x) => x[1]) : [];
  /* 15.12.2026: açıklamada OLUMLU kalıpla bildirilen kayıt türleri de (kamera, ekspertiz, fotoğraf) — yalnız tür adı */
  const turler = cevap.concat(delilMetinden(t).filter((x) => cevap.indexOf(x) < 0));
  return { nolar, turler, ek: !!ekKayit, liste: nolar.concat(turler), cevapListe: nolar.concat(cevap) };
}
/* Açıklamada bildirilen kayıt türleri: yalnız olumlu kalıp ("kamera kayıtlarıyla tespit edilmiştir", "görüntülerle sabittir", "ekspertize
   göre", "fotoğraflar ektedir"). Olumsuz / henüz yapılmamış ("kamera kaydı ve fotoğraf bulunmamaktadır", "ekspertiz henüz yapılmadı",
   "fotoğrafı çekmeden") ya da kayıt olmayan ("geri görüş kamerasını kırdı") anlatım sayılmaz (denetçi bulgusu). */
const DELIL_METIN = [
  ['kamera / görüntü kaydı', /\b(kamera( \w+)? (kayit\w*|kayd\w*|goruntu\w*)|goruntu kayd\w*|goruntuler\w*|video kayd\w*|cctv\w*)( \w+){0,5} (incelen\w*|izlen\w*|tespit edil\w*|yedeklen\w*|kaydedil\w*|gorul\w*|sabit\w*|dogrulan\w*|mevcut\w*|bulunmakta\w*|alin(di|mis)\w*|ekte\w*|gore|ile|uzerinden|incelemesinde|incelendiginde)\b/],
  ['ekspertiz / hasar tespit', /\b(ekspertiz\w*|eksper\w*|hasar tespit\w*)( \w+){0,4} (gore|sonuc\w*|rapor\w*|tespit\w*|inceleme\w*|yapil(di|mis)\w*|alin(di|mis)\w*|ekte\w*)/],
  ['fotoğraf', /\bfotograf\w*( \w+){0,4} (cekil(di|mis)\w*|alin(di|mis)\w*|eklen(di|mis)\w*|mevcut\w*|bulunmakta\w*|ekte\w*|sabit\w*|tespit edil\w*|gore)\b/]
];
const DELIL_YOK_RE = /\b(yok|yoktur|bulunma(makta|di|mis|z|yan)\w*|olmadig\w*|olmayan|alinama\w*|alinmadi\w*|alinmamis\w*|cekilme(di|mis)\w*|cekilemedi\w*|cekmeden|yapilma(di|mis)\w*|yapilamadi\w*|henuz|bekle(niyor|nmekte)\w*|yapilacak\w*|alinacak\w*|istenecek\w*|mevcut degil\w*|bozuk\w*|calismi(yor|yordu)\w*|kayit (almi|yapmi)yor\w*|silin\w*|ulasilama\w*)\b/;
function delilMetinden(t) {
  const p = [];
  cumleler(kendiMetni(t)).forEach((c) => c.split(/,(?!\d)| ama | fakat | ancak | olup /i).forEach((x) => { if (x.trim()) p.push(katla(x)); }));
  return DELIL_METIN.filter((x) => p.some((c) => x[1].test(c) && !DELIL_YOK_RE.test(c))).map((x) => x[0]);
}
/** Olayın hukuki yorumu: { tanindi, isaret, secenekler: [{ v, ad, paragraflar }] }. Paragraflar savunma talebinde fiil cümlesinin
    ardından gelir; müdürün metni içlerinde AYNEN yer almaz. */
export function olayYorumu(t) {
  const { b, i, asil, isnat, ortam, hedef, eylemler, uslup, arac, genel, ozetAday, baskasi, baskasiAktor } = eylemBilesenleri(t, false);
  /* 17.12.2026 kullanıcı kararı: olay müdürün anlatımından somut tespit diliyle ("… sattığınız, … aldığınız bildirilmiştir") */
  const oz = ozetAday ? olayOzeti(t, 2) : '';
  /* özet kuruldu ama hiçbir eylem tanınmadı, anlatımda kusur belirtisi yok ve müdür aykırı düzenlemeyi de bildirmedi ("aracı müşteriye
     teslim ettiğiniz"): olay somut yazılır, ancak neyin uygunsuz olduğu belirsiz → savunma talebinde teyit işareti kalır (denetçi bulgusu) */
  const ozKusursuz = !!oz && !i.eylem.length && !ekBilgi(t, 'kural') && !OZ_KUSUR.test(katla(oz));
  const tanindi = !baskasi && ((!!oz && !ozKusursuz) || eylemler.length > 0 || asil.some((a) => i.eylem.indexOf(a) >= 0));
  const on = [zamanMetni(b), ortam, hedef].filter(Boolean).join(', ');
  /* araç olayının uzun cümlesinde yer adı eylemden virgülle ayrılır ("… PSA Servis konumunda, gözetiminizde bulunan …") */
  const ara = arac && /konumunda$/.test(on) ? ', ' : ' ';
  let olay;
  if (oz) olay = 'Yöneticinizin bildirimine ve olay tespit tutanağına göre ' + [zamanMetni(b), ortam].filter(Boolean).join(', ') + ', ' + oz + ' bildirilmiştir.';
  else if (eylemler.length) olay = 'Yöneticinizin bildirimine ve olay tespit tutanağına göre ' + on + ara + uslup + birlestir(eylemler) + ' bildirilmiştir.';
  else if (asil.length && tanindi) olay = '';
  else olay = 'Yöneticinizin bildirimine ve olay tespit tutanağına göre ' + on + ' “' + b.konu + '” niteliğinde bir davranışta bulunduğunuz bildirilmiş olup olayın ayrıntıları ekteki olay tespit tutanağında yer almaktadır.';
  /* 08.12.2026: savunma talebinde uygunsuz durum somut yazılmadan belge gönderilmez — eylem tanınamadıysa teyit işareti (onay/PDF kilidi).
     Uyarı bildirimi `olay`ı işaretsiz kullanır (o aşamada savunma talebindeki düzeltilmiş anlatım esas alınır). */
  const olayIstem = ozKusursuz ? olay + ' ' + teyit('bu davranışın neden uygunsuz olduğu — hangi kurala, talimata ya da görev gereğine aykırı olduğu (anlatımda kusurlu davranış açıkça yer almıyor)')
    : (!oz && !eylemler.length && !(asil.length && tanindi))
      ? olay + ' ' + teyit(baskasi ? baskasiTeyit(baskasiAktor) : 'tespit edilen uygunsuz durumun somut tanımı — ne yapıldı ya da yapılmadı, hangi kurala aykırı, sonucu ne oldu') : olay;
  /* sonuç + risk + işyeri düzeni (+ zarar varsa TBK m.400): A ve B'de ayrı paragraf, C'de kısa cümleler */
  const sk = sonucKalemleri(t), rk = arac ? riskArac(arac) : RISK[riskAnahtari(b.konu, i, isnat)];
  const tazmin = sk.zarar && b.konu !== 'Şirket varlığına zarar / kayıp';
  /* 09.12.2026 kullanıcı kararı: müdürün "uygunsuz durumun oluşturduğu olumsuz sonuç" cevabı (zorunlu alan, olay.ek.sonuc) savunma
     talebinde HER ZAMAN yer alır. 11.12.2026 kullanıcı kararı: AYNEN (tırnak içinde) yazılmaz — tanınan kalemler hukuki dille; cevap var
     ama hiçbir kalem tanınamadıysa teyit işareti (İK hukuki dille yazar, onay / PDF kilidi). Uyarı bildirimi aynı cümleyi kullanır. */
  const sonuc = sk.kalemler.length ? 'Bildirime göre söz konusu uygunsuzluk; ' + birlestir(sk.kalemler) + (sk.kalemler.length > 1 ? ' sonuçlarını' : ' sonucunu') + ' doğurmuştur.'
    : ekBilgi(t, 'sonuc') ? 'Bildirime göre söz konusu uygunsuzluk; ' + teyit(SONUC_TEYIT) + ' sonucunu doğurmuştur.' : '';
  const riskP = [rk[0], tazmin ? TAZMIN : ''].filter(Boolean).join(' ');
  const riskK = [sonuc, rk[1], tazmin ? 'Zararın tazminine ilişkin yasal haklarımız saklıdır.' : ''].filter(Boolean).join(' ');
  const n = nitelendirme(b.konu, i, b.onceki, sk).slice();
  /* gözetim olayında ölçülü (A) nitelendirme çalışanın kendi yükümlülüğünü yazar: gözetim ve denetim görevi (+ talimata uyma borcu) */
  if (arac && arac.gozetim) n[0] = 'Bildirilen davranış, ' + (arac.yonetim ? 'yönetim, gözetim ve denetim' : 'gözetim ve denetim') + ' görevinizi gereken özenle yerine getirme yükümlülüğünüze (6098 sayılı Türk Borçlar Kanunu m.396)'
    + (arac.talimat ? ', Şirket talimatlarına uyma borcunuza (6098 sayılı Türk Borçlar Kanunu m.399)' : '') + ' ve iş sözleşmenize aykırıdır.';
  /* 16.12.2026 kullanıcı kuralı: her olayda 6331 sayılı İş Sağlığı ve Güvenliği Kanunu karşılığı (isgDegerlendirme) — karşılığı varsa A ve
     B'de risk paragrafının ardından ayrı paragraf, C'de dayanak listesinde. Gözetimde Kanun'un stajyerleri de kapsadığı (m.2); doğrudan
     araç olayında m.19/2-a. Konu zaten İSG ise nitelendirme m.19'u yazdığından yalnız ihlal edilen bent ayrıca yazılır. */
  const isgD = isgDegerlendirme(t, { b, i, arac, baskasi, isnat });
  const isgP = isgD.paragraf;
  if (isgD.atif) n[2] = isgD.konuIsg ? n[2].replace('İSG Kanunu m.19', isgD.atif.replace('6331 sayılı ', '')) : n[2] + ' ile ' + isgD.atif;
  /* iş emri / fatura / icra dosyası no (08.12.2026 hukuk talimatı: kayıt no savunma talebinde yazılı) ve müdürün eksik bilgi listesinde
     bildirdiği kural / kayıt — 11.12.2026: yalnız referans olarak (düzenlemenin adı, kayıt numarası / türü); müdürün cümlesi yazılmaz. */
  const kr = kayitReferansi(t), kuralAd = kuralReferansi(t), kayitlar = kr.nolar;
  const kayit = !kr.liste.length ? '' : (kr.turler.length ? 'Olaya ilişkin kayıt / belge: ' : 'Olaya ilişkin kayıt: ') + kr.liste.join('; ') + '.';
  /* araç olayında yasak kuralı tanındıysa düzenlemenin adıyla tam cümle (15.12.2026) */
  const kural = arac && arac.yasak ? arac.yasak : kuralAd ? 'Bildirime göre davranışın aykırı olduğu düzenleme: ' + kuralAd + '.' : '';
  const kisa = ((oz && !ozKusursuz) || eylemler.length
    ? olay.replace(/^Yöneticinizin bildirimine ve olay tespit tutanağına göre /, 'Bildirime göre ').replace(/ bildirilmiştir\.$/, ' bildirilmiş olup bu davranış ') + n[2] + ' kapsamında değerlendirilmektedir.'
    : (olayIstem ? olayIstem + ' ' : '') + 'Bildirilen davranış ' + n[2] + ' kapsamında değerlendirilmektedir.') + (kural ? ' ' + kural : '') + (kayit ? ' ' + kayit : '') + ' ' + riskK;
  const olayK = [olayIstem, kural, kayit].filter(Boolean).join(' ');
  return {
    tanindi, isaret: i, olay, ozet: !!oz, sonuc: sk, sonucMetni: sonuc, kayit, kayitlar, kural, risk: riskP, arac, genelKaldi: genel && !oz, baskasi, baskasiAktor, isg: !!isgP, isgD,
    secenekler: YORUM_SECENEK.map((s) => ({ v: s.v, ad: s.ad, paragraflar: (s.v === 'C' ? [kisa] : [olayK, sonuc, riskP, isgP, s.v === 'A' ? n[0] : n[1]]).filter(Boolean) }))
  };
}
/** Seçilen yorum seçeneğinin paragrafları (bilinmeyen seçenek → B) */
export function yorumParagraflari(t, secenek) {
  const y = olayYorumu(t);
  return (y.secenekler.find((s) => s.v === secenek) || y.secenekler[0]).paragraflar;
}
/* Bir paragraf şablonun olay yorumu (herhangi bir seçenek) ya da eski "olayın özeti" satırı mı */
function yorumMu(y, x) {
  return /^Yöneticinizin bildirimine göre olayın özeti:/.test(x) || y.secenekler.some((s) => s.paragraflar.indexOf(x) >= 0);
}
/** Belgede şablonun olay yorumu paragrafının ilk sırası (yoksa -1) */
export function yorumBul(paragraflar, t) { const y = olayYorumu(t); return (paragraflar || []).findIndex((x) => yorumMu(y, x)); }
/** Belgedeki olay yorumu paragraflarını (herhangi bir seçenekten ya da eski "olayın özeti" satırından) bulup seçilen seçenekle değiştirir.
    Bulamazsa: yerine=true → 2. paragrafın (fiil cümlesinden sonraki) yerine yazar; değilse fiil cümlesinin ardına ekler. */
export function yorumUygula(paragraflar, t, secenek, yerine) {
  const y = olayYorumu(t);
  const p = (paragraflar || []).slice();
  let ilk = -1;
  let kalan = p.filter((x, i) => { const sil = yorumMu(y, x); if (sil && ilk < 0) ilk = i; return !sil; });
  if (ilk < 0 && yerine && kalan.length > 1) { kalan = kalan.slice(0, 1).concat(kalan.slice(2)); ilk = 1; }
  const yeni = yorumParagraflari(t, secenek);
  const yer = ilk >= 0 ? ilk : Math.min(1, kalan.length);
  return kalan.slice(0, yer).concat(yeni, kalan.slice(yer)).slice(0, SINIR.paragrafSay);
}
/** Yazım düzeni (TAMAMI BÜYÜK HARF → cümle düzeni). 11.12.2026'dan beri müdürün metni hiçbir belgeye girmediğinden belge üretiminde
    kullanılmaz; yalnız ekranda gösterim için yardımcıdır. */
export function cumleDuzeni(s) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  const harf = t.replace(/[^\p{L}]/gu, ''), buyuk = harf.replace(/[^\p{Lu}]/gu, '');
  if (!harf || buyuk.length / harf.length < 0.7) return t;
  const k = t.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
  return k.replace(/(^|[.!?]\s+)(\p{L})/gu, (m, a, c) => a + (c === 'i' ? 'İ' : c === 'ı' ? 'I' : c.toUpperCase()));
}
const GUN_YAZI = ['bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi'];
/* "Şirketimiz nezdinde 05.03.2024 tarihinden bu yana Servis Danışmanı olarak çalışmaktasınız." (giriş / unvan bilinmiyorsa teyit işareti) */
const girisCumlesi = (b, kalip) => 'Şirketimiz ' + (kalip || 'nezdinde') + ' ' + (b.giris || teyit('işe giriş tarihi')) + ' tarihinden bu yana ' + (b.unvan || teyit('unvan')) + ' olarak çalışmaktasınız.';
/* Konuya göre fiil cümlesi (hukuk biriminin savunma talebi formları). Olayın ayrıntısı her zaman müdürün metninden ayrı paragrafta gelir. */
function fiilCumlesi(b, uyari) {
  if (b.konu === 'Devamsızlık (izinsiz işe gelmeme)')
    return 'Mesai gününüz olan ' + b.tarih + ' tarihinde yetkili amirinizden izin almaksızın ve haklı bir mazeret bildirmeksizin işinize devam etmediğiniz yöneticiniz tarafından bildirilmiştir.';
  /* mesai saati savunma talebinde teyit edilir; uyarı bildirimi o yazıya dayanır (yeniden işaretlenmez) */
  if (b.konu === 'İşe geç gelme / erken ayrılma')
    return 'Mesai gününüz olan ' + b.tarih + ' tarihinde' + (uyari ? '' : ', mesainizin ' + teyit('mesai başlangıç / bitiş saati') + ' olmasına rağmen') + ' yetkili amirinizden izin almaksızın ve haklı bir mazeret bildirmeksizin '
      + (b.saat ? 'saat ' + b.saat + ' itibarıyla ' : '') + 'çalışma saatlerine uymadığınız (işe geç gelme / işten erken ayrılma) yöneticiniz tarafından bildirilmiştir.';
  if (b.konu === 'Kılık kıyafet kurallarına aykırılık')
    return 'Şirketimizde uygulanan kılık kıyafet kurallarına aykırı olarak ' + b.tarih + ' tarihinde işyerinde bulunduğunuz yöneticiniz tarafından bildirilmiştir.';
  return zamanMetni(b) + ' meydana gelen “' + b.konu + '” konulu olay yöneticiniz tarafından bildirilmiştir.';
}

/** SAVUNMA TALEBİ (hukuk birimi formu). PDF'te ardından TEBLİĞ ALAN bloğu, m.109 tebliğ tutanağı ve çalışanın yazılı savunması sayfası gelir.
    onceki: aynı çalışanın önceki savunmaları (oncekiSavunmalar). Aynı konudan önceki savunma varsa "hatırlatıldığı halde" (25/II-h)
    unsurunun altyapısı için bu yazıya işlenir. */
export function istemSablonu(t, sure, onceki, secenek) {
  const b = bilgi(t), gun = Math.min(7, Math.max(1, +sure || SURE_VARSAYILAN));
  const ayni = ayniKonuOnceki(t, onceki);
  const ust = [['Sayın', b.ad], ['Unvanı', b.unvan], ['Departmanı', b.dep + (b.bolum ? ' / ' + b.bolum : '')], ['Konu', 'Savunma talebi hk.']];
  if (b.konu === KONU_IS_ARKADASI) ust.push(['Olayın diğer tarafı', b.karsiTaraf || teyit('olayın diğer tarafı')]);
  const tekrar = ayni.length
    ? dosyaCumlesi(ayni) + ' Aynı konudaki yükümlülükleriniz bu yolla tarafınıza daha önce hatırlatılmış olmasına rağmen aynı davranışın tekrarlandığı bildirilmektedir.'
    : '';
  return {
    baslik: 'SAVUNMA TALEBİ',
    ust,
    paragraflar: [
      girisCumlesi(b) + ' ' + fiilCumlesi(b),
      ...yorumParagraflari(t, secenek || 'B'),   /* müdürün metni AYNEN yazılmaz: hukuki yorum (27.11.2026) */
      taraflarCumlesi(b),
      tekrar,
      'İşyeri kurallarına ve iş sözleşmenize aykırı olduğu değerlendirilen işbu fiile ilişkin ayrıntılı yazılı savunmanızı, varsa dayanak belgeleriyle birlikte, işbu savunma talebinin tarafınıza tebliğinden itibaren ' + gun + ' (' + GUN_YAZI[gun - 1] + ') iş günü içerisinde Şirketimiz yönetimine (İnsan Kaynakları Departmanına) bildirmenizi rica ederiz. Savunmanızı bu yazının ekindeki “Çalışanın Yazılı Savunması” sayfasına ya da ayrı bir dilekçeye yazabilirsiniz.',
      'Belirtilen süre içinde savunma vermemeniz halinde savunma hakkınızı kullanmaktan vazgeçmiş sayılacağınızı; savunmanızın Şirketimiz nezdinde kabul görmemesi halinde İş Kanunu, iş sözleşmeniz ve İşyeri Çalışma ve Disiplin Yönetmeliği hükümleri çerçevesinde uyarı yaptırımı uygulanması yahut İş Kanunu’nun amir hükümleri uyarınca iş sözleşmesinin feshi yollarına başvurma haklarımızı saklı tuttuğumuzu tarafınıza ihtaren bildiririz.'
    ].filter(Boolean),
    ozel: 'savunma',
    imzalar: [{ baslik: 'İŞVEREN', ad: SIRKET, unvan: '' }]
  };
}

/* ---------------------------------------------------------------- UYARI BİLDİRİMİ = İHTARNAME (17.12.2026 KULLANICI KARARI)
   Kullanıcının hukuk ekibiyle hazırladığı ihtarname (Word) örneğinin mantığı ve düzeni esas alınır: antet (şirket + İnsan Kaynakları
   Direktörlüğü), Sayı / Tarih / Konu, “Sayın …” + unvan – bölüm, giriş (çalışma süresi, olay, savunma), üç numaralı bölüm —
   1. Olayın Özeti ve Tespit Edilen Kusurlu Davranış · 2. Mevzuat, Yargıtay İçtihatları ve İç Yönetmelik Çerçevesinde Değerlendirme
   (madde işaretli, kalın başlıklı dayanaklar) · 3. Karar ve İhtar —, iki nüsha kapanışı, İŞVEREN | TEBLİĞ ALAN (Çalışan) imza tablosu
   ve m.109 imtina notu. Ayrı tebliğ tutanağı sayfası yoktur: not, imzadan imtinada m.109 şerhini düzenler.
   Paragraf işaretleri: “**…**” kalın yazı; tamamı kalın kısa paragraf bölüm başlığı; “• ” ile başlayan paragraf madde.
   Kalıcı kurallar aynen geçerli: müdürün metni AYNEN girmez (olay tespit diliyle), iç talimatın madde numarası / içeriği kodda YAZILMAZ
   (yalnız müdürün bildirdiği düzenlemenin adı; madde numarasını İK belgeye bakarak ekler), Yargıtay künyesi yok (yalnız yerleşik ilke),
   TİS / yevmiye / disiplin kurulu yok, 6331 değerlendirmesi her olayda (karşılığı varsa ayrı madde). İK kendi metnini Word'den
   yükleyebilir (ihtarWorddenBelge). */
export const IHTAR_ANTET = ['İNCİROĞLU OTOMOTİV SAN. VE TİC. A.Ş.', 'İnsan Kaynakları Direktörlüğü'];
export const IHTAR_NOT = 'Not: Çalışan imzadan imtina ederse, 4857 sayılı İş Kanunu m. 109 gereği iki şahit huzurunda okunarak “imzadan imtina etmiştir” şerhi düşülüp şahitler ve tebliğ eden tarafından imzalanacaktır.';
export const IHTAR_KAPANIS = 'İşbu ihtarname iki nüsha olarak düzenlenmiş olup bir nüshası tarafınıza elden tebliğ edilmiştir.';
export const IHTAR_ISVEREN = { baslik: 'İŞVEREN', ad: SIRKET, unvan: 'İnsan Kaynakları Direktörlüğü' };
/* uyarı türü → [yükümlülük (1. bölüm), davranışın niteliği (kalın), 3. bölümde azami dikkat gösterilecek kurallar, tekrarında “benzer bir …”] */
const IHTAR_TUR = {
  zarar: ['işinizi özenle yapmanız, Şirketimize ya da müşterilerimize ait araç, makine, ekipman ve malzemeleri kullanırken gerekli tüm emniyet ve özen tedbirlerini almanız zorunludur.',
    'dikkatsizlik ve özen borcuna aykırılık', 'mesleki özen borcunuza, iş sağlığı ve güvenliği kurallarına ve Şirket talimatlarına', 'kural ihlali, dikkatsizlik veya ihmalin'],
  isg: ['iş sağlığı ve güvenliği kurallarına, aldığınız eğitimlere ve işverenin bu konudaki talimatlarına uygun davranmanız, kendinizin ve hareketlerinizden etkilenen diğer çalışanların sağlık ve güvenliğini tehlikeye düşürmemeniz zorunludur.',
    'iş sağlığı ve güvenliği kuralı ihlali', 'iş sağlığı ve güvenliği kurallarına, mesleki özen borcunuza ve Şirket talimatlarına', 'kural ihlali, dikkatsizlik veya ihmalin'],
  devamsizlik: ['çalışma saatlerine uymanız, işe gelemeyeceğiniz hallerde yetkili amirinizden önceden izin almanız ya da mazeretinizi derhal bildirmeniz zorunludur.',
    'iş görme borcuna aykırı, mazeretsiz devamsızlık', 'çalışma saatlerine, izin ve mazeret bildirim kurallarına', 'devamsızlığın'],
  gorev: ['görev tanımınızda yer alan işleri ve yöneticilerinizin usule uygun talimatlarını eksiksiz ve zamanında yerine getirmeniz zorunludur.',
    'görev ve talimatlara aykırılık', 'görev tanımınıza, yöneticilerinizin talimatlarına ve Şirket kurallarına', 'kural ihlali, dikkatsizlik veya ihmalin'],
  kiyafet: ['Şirketimizde uygulanan ve tarafınıza duyurulmuş olan kılık kıyafet kurallarına uymanız zorunludur.',
    'kılık kıyafet kurallarına aykırılık', 'kılık kıyafet kurallarına ve Şirket talimatlarına', 'kural ihlalinin'],
  satasma: ['iş arkadaşlarınıza karşı saygılı davranmanız ve işyerindeki çalışma barışını korumanız zorunludur.',
    'çalışma barışını bozan uygunsuz davranış', 'iş arkadaşlarınıza karşı saygı ve nezaket kurallarına ve işyerindeki çalışma barışına', 'davranışın'],
  musteri: ['müşterilerimize karşı nezaket, özen ve saygı kuralları çerçevesinde davranmanız zorunludur.',
    'müşteriye karşı uygunsuz davranış ve özen borcuna aykırılık', 'müşterilerimize karşı nezaket, özen ve saygı kurallarına', 'davranışın'],
  dogruluk: ['işverene karşı doğruluk ve bağlılık yükümlülüğüne uygun davranmanız zorunludur.',
    'doğruluk ve bağlılık yükümlülüğüne aykırılık', 'doğruluk ve bağlılık yükümlülüğünüze ve Şirket kurallarına', 'davranışın'],
  israr: ['daha önce tarafınıza yazılı olarak hatırlatılan kurallara ve yükümlülüklere uymanız zorunludur.',
    'hatırlatılan yükümlülüklere aykırılıkta ısrar', 'iş sözleşmenizden ve işyeri kurallarından doğan yükümlülüklerinize', 'kural ihlalinin'],
  genel: ['iş sözleşmeniz, İşyeri Çalışma ve Disiplin Yönetmeliği ve Şirket talimatlarıyla belirlenen kurallara uymanız zorunludur.',
    'işyeri kurallarına aykırılık', 'iş sözleşmenizden ve işyeri kurallarından doğan yükümlülüklerinize', 'kural ihlalinin']
};
/* 4857 sayılı İş Kanunu m.25/II bentleri (kanun metniyle) + yerleşik Yargıtay ilkesi (künye / karar numarası YAZILMAZ) */
const IHTAR_H = 'İşçinin yapmakla ödevli bulunduğu görevleri kendisine hatırlatıldığı halde yapmamakta ısrar etmesi işveren açısından haklı fesih sebebi olarak düzenlenmiştir.';
const IHTAR_25 = {
  g: ['m. 25/II-g', 'İşçinin işverenden izin almaksızın veya haklı bir sebebe dayanmaksızın ardı ardına iki işgünü veya bir ay içinde iki defa herhangi bir tatil gününden sonraki iş günü, yahut bir ayda üç işgünü işine devam etmemesi işveren açısından haklı fesih sebebi olarak düzenlenmiştir.',
    'Yargıtay uygulamasında devamsızlığın haklı bir nedene dayanıp dayanmadığı ve işverene zamanında bildirilip bildirilmediği belirleyici kabul edilmektedir.'],
  h: ['m. 25/II-h', IHTAR_H, 'Yargıtay uygulamasında bu bendin uygulanabilmesi için görevin işçiye açıkça (tercihen yazılı olarak) hatırlatılmış olması ve işçinin buna rağmen aynı davranışı sürdürmesi aranmaktadır; işbu ihtar bu hatırlatma niteliğindedir.'],
  hIsrar: ['m. 25/II-h', IHTAR_H, 'Aynı konuda daha önce savunmanız alınarak uymanız gereken kurallar tarafınıza yazılı olarak hatırlatılmış olmasına rağmen aynı davranışın tekrarlanması, Yargıtay uygulamasında aranan “hatırlatılmasına rağmen ısrar” niteliği taşımaktadır.'],
  i: ['m. 25/II-ı', 'İşçinin kendi isteği veya savsaması yüzünden işin güvenliğini tehlikeye düşürmesi, işyerinin malı olan veya malı olmayıp da eli altında bulunan makineleri, tesisatı veya başka eşya ve maddeleri otuz günlük ücretinin tutarıyla ödeyemeyecek derecede hasara ve kayba uğratması işveren açısından haklı fesih sebebi olarak düzenlenmiştir.',
    'Yargıtay’ın yerleşik içtihatları uyarınca işçinin mesleki özen borcuna aykırı dikkatsiz davranışları, işyeri düzenini bozan ve işverenin güvenini sarsan davranışlar olarak kabul edilmekte; kusurun ve zararın ağırlığına göre geçerli ya da haklı fesih nedeni oluşturabilmektedir.'],
  iIsg: ['m. 25/II-ı', 'İşçinin kendi isteği veya savsaması yüzünden işin güvenliğini tehlikeye düşürmesi işveren açısından haklı fesih sebebi olarak düzenlenmiştir.',
    'Yerleşik Yargıtay uygulamasında, iş güvenliği eğitimi ve talimatı verilmiş çalışanın bu kurallara aykırı davranışı iş sözleşmesinin feshini haklı kılabilecek ağırlıkta görülmektedir.'],
  d: ['m. 25/II-d', 'İşçinin işverene veya onun ailesi üyelerinden birine yahut işverenin başka bir işçisine sataşması işveren açısından haklı fesih sebebi olarak düzenlenmiştir.',
    'Yerleşik Yargıtay uygulamasında iş arkadaşına yönelik küfür, hakaret ve sataşma niteliğindeki söz ve davranışlar, işyerindeki çalışma barışını bozan ve iş sözleşmesinin haklı nedenle feshini gerektirebilecek haller arasında kabul edilmektedir.'],
  e: ['m. 25/II-e', 'İşçinin, işverenin güvenini kötüye kullanmak, hırsızlık yapmak, işverenin meslek sırlarını ortaya atmak gibi doğruluk ve bağlılığa uymayan davranışlarda bulunması işveren açısından haklı fesih sebebi olarak düzenlenmiştir.',
    'Yargıtay uygulamasında bu tür davranışlarda işverenin zarara uğraması aranmamakta, işverene duyulan güvenin sarsılması yeterli görülmektedir.'],
  m18: ['m. 18 ve m. 25/II-h', 'İşçinin davranışlarından kaynaklanan ve iş ilişkisinin sürdürülmesini işveren açısından önemli ölçüde güçleştiren haller geçerli fesih nedeni (m. 18); görevlerin hatırlatıldığı halde yerine getirilmemesinde ısrar ise haklı fesih nedeni (m. 25/II-h) olarak düzenlenmiştir.',
    'Yargıtay uygulamasında, Şirket adına hizmet sunulan müşterilere yönelik uygunsuz davranışlar işin normal yürüyüşünü bozan davranışlar arasında değerlendirilmektedir.']
};
const IHTAR_BENT = { devamsizlik: 'g', gorev: 'h', kiyafet: 'h', genel: 'h', israr: 'hIsrar', zarar: 'i', isg: 'iIsg', satasma: 'd', dogruluk: 'e', musteri: 'm18' };
/* süreli olaylarda giriş cümlesinin olay adı ("… tarihinde işe devam etmemenize ilişkin") */
const IHTAR_OLAY_AD = { 'Devamsızlık (izinsiz işe gelmeme)': 'işe devam etmemenize', 'İşe geç gelme / erken ayrılma': 'çalışma saatlerine uyulmamasına', 'Kılık kıyafet kurallarına aykırılık': 'kılık kıyafet kurallarına aykırılığa' };
/** "AYŞE ÖRNEK" / "Ayşe Örnek" → "Ayşe ÖRNEK" (resmi yazı hitabı: soyadı büyük harf) */
export function adResmi(s) {
  const l = adGoster(s).split(' ').filter(Boolean);
  return l.length < 2 ? l.join(' ') : l.slice(0, -1).join(' ') + ' ' + trUst(l[l.length - 1]);
}
/** Paragraf biçimi: 'baslik' (tamamı kalın, kısa) | 'madde' (“• ” ile başlar) | 'metin' */
export function paragrafTuru(p) {
  const s = String(p == null ? '' : p).trim();
  if (/^\*\*[^*\n]{1,160}\*\*$/.test(s)) return 'baslik';
  if (/^•\s?/.test(s)) return 'madde';
  return 'metin';
}
/** “**kalın**” işaretli metin → [{ text, bold }] (kapanmayan işaret düz yazılır) */
export function kalinParcalar(s) {
  const p = String(s == null ? '' : s).split('**');
  const dengeli = p.length % 2 === 1, out = [];
  p.forEach((x, i) => {
    const kalin = i % 2 === 1 && (dengeli || i < p.length - 1);
    const t = i % 2 === 1 && !kalin ? '**' + x : x;
    if (t) out.push({ text: t, bold: kalin });
  });
  return out.length ? out : [{ text: '', bold: false }];
}
/** Varsayılan uyarı türü: aynı konudan önceki savunma varsa "israr" (25/II-h); görevle bağlantılı menfaat / sahtecilik anlatılıyorsa
    "doğruluk ve bağlılık" (25/II-e, 17.12.2026); yoksa konunun türü */
export function uyariTuruVarsayilan(t, onceki) {
  if (ayniKonuOnceki(t, onceki).length) return 'israr';
  const e = olayIsaretleri(t).eylem;
  return e.indexOf('menfaat') >= 0 || e.indexOf('sahte') >= 0 ? 'dogruluk' : uyariTuruOner(((t && t.olay) || {}).konu);
}

/* ---------------------------------------------------------------- SONUÇLANDIRMA (10.12.2026 kullanıcı kararı)
   Savunma alındıktan (ya da süre dolduktan / imtinadan) sonra İK kararı savunmaSonuc/{id} belgesinde durur (YALNIZ İK ekibi okur ve
   yazar; müdür / direktör göremez). Kural: guvenlik/firestore.rules svSonucGecerli ile birebir (karar / tutum / seçenek listeleri).
   belge 'uyari' → Uyarı Bildirimi düzenlenir ve imzalı nüshası yüklenir; null → belge düzenlenmez, karar arşivlenir. */
export const SONUC_KARARLARI = [
  { v: 'yazili', ad: 'Yazılı uyarı (ihtar)', kisa: 'Yazılı uyarı', belge: 'uyari', aciklama: 'Uyarı Bildirimi düzenlenir ve çalışana tebliğ edilir; imzalı nüsha dosyaya yüklenir. Tekrarında 25/II-h (hatırlatıldığı halde ısrar) altyapısını oluşturur.' },
  { v: 'son_ihtar', ad: 'Kesin ve son ihtar', kisa: 'Son ihtar', belge: 'uyari', aciklama: 'Aynı konuda önceki yazılı uyarı / savunma varsa ya da fiil ağırsa. “Kesin ve Son İhtar” başlıklı Uyarı Bildirimi düzenlenir.' },
  { v: 'sozlu', ad: 'Sözlü uyarı (kayda geçirilir)', kisa: 'Sözlü uyarı', belge: null, aciklama: 'Çok hafif ve tek seferlik hallerde. Belge düzenlenmez; görüşmenin tarihi ve içeriği değerlendirme notuna yazılır (sözlü uyarı tek başına ispat edilemeyebilir).' },
  { v: 'islem_yok', ad: 'İşlem yapılmasına gerek yok', kisa: 'İşlem yok', belge: null, aciklama: 'Savunma yeterli görüldü ya da fiil sabit olmadı. Belge düzenlenmez; gerekçe değerlendirme notuna yazılır.' },
  { v: 'fesih', ad: 'İş sözleşmesinin feshi', kisa: 'Fesih', belge: null, aciklama: 'Fesih bildirimi bu ekranda hazırlanmaz: 4857 m.26 süresi (öğrenmeden itibaren 6 iş günü) gözetilerek hukuk danışmanıyla ayrıca yürütülür. Bu kayıt kararı arşivler.' }
];
export const kararAdi = (v) => (SONUC_KARARLARI.find((x) => x.v === v) || { ad: '' }).ad;
export const kararKisa = (v) => (SONUC_KARARLARI.find((x) => x.v === v) || { kisa: '' }).kisa;
export const kararBelgeli = (v) => !!(SONUC_KARARLARI.find((x) => x.v === v) || {}).belge;
export const SAVUNMA_TUTUMLARI = [
  { v: 'kabul', ad: 'Olayı kabul etti' },
  { v: 'kismi', ad: 'Mazeret / gerekçe ileri sürdü' },
  { v: 'inkar', ad: 'Olayı kabul etmedi' },
  { v: 'vermedi', ad: 'Süresinde savunma vermedi' },
  { v: 'imtina', ad: 'Savunma vermekten imtina etti (tutanakla)' }
];
export const tutumAdi = (v) => (SAVUNMA_TUTUMLARI.find((x) => x.v === v) || { ad: '' }).ad;
export const SAVUNMA_SECENEK = [
  { v: 'B', ad: 'Değerlendirme odaklı — önerilen' },
  { v: 'A', ad: 'Ölçülü' },
  { v: 'C', ad: 'Kısa ve öz' }
];
/* Savunma beyanında tanınan mazeretler → "… yönünde beyanda bulunduğunuz" kalıbına uyan hukuki ifade (çalışanın sözleri AYNEN
   yazılmaz; tanınmazsa İK'nın kısa özeti "özetle “…”" biçiminde girer). Tanıma sezgiseldir: İK metni her zaman düzenleyebilir.
   "servis" sözcüğü ulaşım sayılmaz (şirkette servis birimi var). */
const MAZERET = [
  ['saglik', /\b(hasta\w*|rahatsiz\w*|saglik\w*|doktor\w*|hastane\w*|ilac\w*|ates\w*|migren\w*|agri\w*)/, 'sağlık durumunuza ilişkin bir mazeretiniz bulunduğu'],
  ['aile', /\b(aile\w*|cocug\w*|cocuk\w*|annem\w*|babam\w*|esim\w*|kardesim\w*|cenaze\w*|vefat\w*|yakinim\w*|akrabam\w*)/, 'ailevi bir zorunluluk yaşadığınız'],
  ['ulasim', /\b(trafik\w*|ulasim\w*|otobus\w*|metro\w*|minibus\w*|dolmus\w*|toplu tasima\w*|yol kapan\w*|yollar kapal\w*|kar yag\w*|aracim\w* (bozul|ariza|calismadi)\w*)/, 'ulaşım sorunu yaşadığınız'],
  ['izin', /\b(izin (aldim|almistim|istedim|verildi|vermisti)\w*|izinliydim|haber verdim|haber vermistim|bilgi verdim|bilgi vermistim|mesaj (attim|atmistim|gonderdim)|onceden bildirdim)/, 'durumu önceden yöneticinize bildirdiğiniz ya da izin aldığınız'],
  ['bilgi', /\b(bilmiyordum|haberim (yoktu|olmadi)|bilgim (yoktu|olmadi)|bilgilendirilmedim|duyurulmadi|bana (soylenmedi|bildirilmedi)|egitim (verilmedi|almadim))/, 'ilgili kural ya da talimattan haberdar olmadığınız'],
  ['talimat', /\b((mudur\w*|yonetici\w*|amir\w*|sef\w*) (soyledi|istedi|talimat\w*|onay\w*)|talimat\w* (dogrultusunda|uzerine|geregi))/, 'davranışınızın yöneticinizin talimatı ya da onayı doğrultusunda gerçekleştiği'],
  ['yogunluk', /\b(yogunluk\w*|cok yogun\w*|yetistire\w*|personel eksik\w*|eleman eksik\w*|is yuku\w*)/, 'iş yoğunluğu nedeniyle bu durumun yaşandığı'],
  ['teknik', /\b(sistem\w* (hata|ariza|coktu|calismadi|kesinti)\w*|program\w* (hata|calismadi|coktu)\w*|teknik (sorun|ariza|aksaklik)\w*|internet\w* (kesil|yoktu|gitti)\w*|elektrik\w* (kesil|gitti)\w*)/, 'sistemsel ya da teknik bir aksaklık yaşandığı'],
  ['tahrik', /\b(tahrik\w*|ilk o |once o |o baslatti|bana (bagird|kufret|kufur et|hakaret|sald)\w*|beni (kiskirt|sinirlendir|asagila)\w*|uzerime geld\w*|karsilik verdim)/, 'olayın karşı tarafın tutum ve sözleri üzerine geliştiği'],
  ['musteri', /\b(musteri\w* (bana |beni )?(bagir|hakaret|kufur|kufret|sinirli|agresif|saygisiz|tehdit|ust perde)\w*)/, 'müşterinin tutumunun olayın gelişiminde etkili olduğu'],
  ['niyet', /\b(kasitli degil\w*|kasten (yapmadim|degil)\w*|bilerek (yapmadim|degil)\w*|istemeden|sehven|farkinda olmadan|farkina varmadan|unuttum|unutmusum|yanlis anlas\w*)/, 'kasıtlı olarak hareket etmediğiniz']
];
const MAZERET_NOT = {
  izin: 'Çalışan önceden haber verdiğini / izin aldığını ileri sürüyor: yöneticiden teyit edin (izin kaydı, mesaj). Doğruysa yaptırım uygulanmamalı.',
  bilgi: 'Çalışan kuraldan haberdar olmadığını ileri sürüyor: kuralın çalışana duyurulduğunu gösteren kayıt (imzalı yönetmelik, e-posta, eğitim kaydı) dosyada olmalı; yoksa yazılı uyarı kuralı hatırlatma işlevi görür, ağır yaptırım uygun düşmez.',
  talimat: 'Çalışan yöneticisinin talimatı / onayıyla hareket ettiğini ileri sürüyor: yöneticiden yazılı teyit alın.',
  tahrik: 'Çalışan karşı tarafın tutumunu (tahrik) ileri sürüyor: karşı taraf ve tanık anlatımıyla değerlendirin; tahrik sabitse Yargıtay yaptırımın ölçülü tutulmasını arar.',
  musteri: 'Çalışan müşterinin tutumunu ileri sürüyor: tanık / kayıtla değerlendirin; müşteriden kaynaklanan tahrik yaptırımın ağırlığını etkiler.',
  saglik: 'Sağlık mazereti ileri sürüldü: rapor / belge sunulup sunulmadığını kontrol edin; geçerli rapor varsa davranış mazeretli sayılır.'
};
const PISMAN_RE = /\b(ozur\w*|pisman\w*|uzgun\w*|uzuldum|tekrarlanmayacak\w*|tekrar etmeyecek\w*|bir daha (olmayacak|yapmayacag|tekrarlanmayacak)\w*|hatami kabul\w*|hata yaptim|hataliyim|dikkat edecegim)/;
const INKAR_RE = /\b(kabul etmiyorum|dogru degil\w*|gercegi yansitmi\w*|iftira\w*|(boyle|oyle) bir (sey|olay) (olmadi|yasanmadi)|soylemedim|yapmadim|asilsiz\w*|yalan\w*)/;
const KABUL_RE = /\b(kabul ediyorum|dogrudur|hatami kabul\w*|hata yaptim|hataliyim)/;
/** Beyandan tutum önerisi (İK seçer; seçilmemişse öneri gösterilir) */
export function tutumOner(beyan) {
  const k = katla(beyan);
  if (!k.trim()) return '';
  if (INKAR_RE.test(k.replace(/\b(bilerek|kasten|isteyerek) yapmadim\b/g, ' '))) return 'inkar';
  if (MAZERET.some((m) => m[1].test(k))) return 'kismi';
  if (KABUL_RE.test(k) || PISMAN_RE.test(k)) return 'kabul';
  return 'kismi';
}
/* Dosyadaki deliller (girdide olanlar): bildirim + olay tespit tutanağı (+ tanık, kayıt) */
function delilIfadesi(t, y) {
  const tan = (((t && t.olay) || {}).taniklar || []).filter(Boolean).length;
  const l = ['yöneticinizin bildirimi', 'olay tespit tutanağı'];
  if (tan) l.push(tan > 1 ? 'tanık beyanları' : 'tanık beyanı');
  if ((y && y.kayitlar && y.kayitlar.length) || ekBilgi(t, 'kayit')) l.push('olaya ilişkin kayıtlar');
  return birlestir(l);
}
/* ---------------------------------------------------------------- çalışanın yazılı savunması (10.12.2026)
   Müdürün yüklediği taranmış belgeden okunan metin (ortak/savunma-okuma.js; yalnız tarayıcıda) burada ayıklanır: belgenin
   "ÇALIŞANIN YAZILI SAVUNMASI" sayfasındaki yazı (başlık ve imza satırları hariç); sayfa işareti yoksa (ayrı dilekçe) şablonda geçen
   basılı satırlar atılır. OCR çöpü (harf oranı düşük) boş döner. Dönüş: { metin, isaret } */
export function savunmaMetniAyikla(sayfalar, o = {}) {
  const satirlar = [];
  (sayfalar || []).forEach((m) => String(m || '').split(/\r?\n/).forEach((x) => { const s = x.replace(/\s+/g, ' ').trim(); if (s) satirlar.push(s); }));
  const f = (s) => adAnahtari(s);
  /* Başlık = ifade TEK BAŞINA duran satır (en çok 4 ek sözcük, ör. "Sayfa 2/2"); 1. sayfadaki cümle içi geçiş (“… Çalışanın Yazılı
     Savunması bölümüne yazabilirsiniz”) başlık sayılmaz. Birden çok aday varsa SONUNCUSU (savunma sayfası istem yazısından sonra gelir). */
  let bas = -1;
  satirlar.forEach((s, i) => { const k = f(s); if (/calisanin yazili savunmasi/.test(k) && k.replace('calisanin yazili savunmasi', ' ').trim().split(' ').filter(Boolean).length <= 4) bas = i; });
  const SON_RE = /^(tarih [0-9 ]*$|tarih$|calisan ad soyad|ad soyad|adi soyadi|imza|teblig alan|teblig eden|sahit|tanik beyani|olay tespit tutanagi|teblig tutanagi)\b/;
  /* Dilekçe başlığı / hitap / kapanış satırları satır düzeyinde atılır (yoksa alt satırla birleşip savunmaKisa'da içeriği de götürür). */
  const BASLIK_RE = /\b(mudurlugune|baskanligina)\b|^konu\b|^ilgi\b|^sayin\b|geregini arz|bilgilerinize arz|arz ederim|saygilarimla/;
  let govde = [];
  if (bas >= 0) {
    for (let i = bas + 1; i < satirlar.length; i++) {
      const k = f(satirlar[i]);
      if (!k || /savunma talebine cevaben|bu sayfaya ya da ayri bir dilekce/.test(k) || BASLIK_RE.test(k)) continue;
      if (SON_RE.test(k) || /^tarih\b/.test(k) && (k.length < 30 || /\b(ad soyad|adi soyadi|imza)\b/.test(k))) { if (govde.length) break; continue; }
      govde.push(satirlar[i]);
    }
  } else {
    const sk = new Set();
    (o.sablon || []).forEach((p) => f(p).split(' ').filter((w) => w.length >= 3).forEach((w) => sk.add(w)));
    if (o.calisan) f(o.calisan).split(' ').forEach((w) => sk.add(w));
    govde = satirlar.filter((s) => {
      const k = f(s);
      if (!k || SON_RE.test(k) || BASLIK_RE.test(k) || /^sayfa \d/.test(k)) return false;
      if (!/[a-zçğıöşü]/.test(s) && s.split(' ').length <= 3) return false;   /* antet / başlık (BÜYÜK HARF, en çok 3 sözcük) */
      const w = k.split(' ').filter((x) => x.length >= 3);
      const ortak = w.filter((x) => sk.has(x)).length;
      if (w.length < 3) return w.length > 0 && ortak < w.length;
      return ortak / w.length < 0.7;
    });
  }
  const metin = govde.join(' ').replace(/[<>]/g, '').replace(/[_…]{3,}|\.{4,}/g, ' ').replace(/\s+/g, ' ').trim();
  const harf = (metin.match(/[A-Za-zÇĞİÖŞÜçğıöşü]/g) || []).length;
  if (metin.length < 15 || harf / metin.length < 0.6) return { metin: '', isaret: bas >= 0 };
  return { metin: metin.slice(0, 6000), isaret: bas >= 0 };
}
/** Savunmanın uyarı bildirimine girecek kısa alıntısı: hitap / konu / kapanış kalıpları atılır, ilk cümlelerden en çok `sinir`
    karakter (sözcük sınırında, gerekirse "…"); sondaki nokta atılır (metinde “…” şeklinde beyanda bulunmuştunuz). */
export function savunmaKisa(metin, sinir = 260) {
  const s = String(metin || '').replace(/[<>“”"]/g, '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const parca = s.split(/([.!?])\s+/), cumleler = [];
  for (let i = 0; i < parca.length; i += 2) { const c = (parca[i] + (parca[i + 1] || '')).trim(); if (c) cumleler.push(c); }
  const AT = /mudurlugune|baskanligina|genel mudurlugu|^konu\b|^ilgi\b|^sayin\b|savunma talebine cevaben|geregini arz|bilgilerinize arz|arz ederim|saygilarimla|^tarih\b/;
  const kalan = cumleler.filter((c) => !AT.test(adAnahtari(c)));
  let out = '';
  for (const c of kalan) {
    if (!out) out = c;
    else if ((out + ' ' + c).length <= sinir) out += ' ' + c;
    else break;
  }
  if (out.length > sinir) { out = out.slice(0, sinir); const b = out.lastIndexOf(' '); out = (b > sinir * 0.6 ? out.slice(0, b) : out).replace(/[,;:\s]+$/, '') + '…'; }
  return out.replace(/[.\s]+$/, '');
}
/** Savunmada belge sunulduğuna dair ifade ("rapor ekte", "belgeyi ekliyorum") — İK ekranında ön seçim için (kesin değil) */
export function savunmaBelgeIpucu(metin) {
  const k = katla(metin);
  return /\b(ekte|ekli|ekinde|ek olarak|ekliyorum|ilisikte|ibraz)\b/.test(k) && /\b(rapor\w*|belge\w*|dilekce\w*|fatura\w*|tutanak\w*|recete\w*|evrak\w*|fotokopi\w*|fotograf\w*)/.test(k);
}
/** Ad soyaddan kurumsal e-posta tahmini (ad.soyad@inciroglu.com.tr; birden çok ad bitişik yazılır, son sözcük soyad). Kesin değildir:
    ekranda düzenlenebilir alana ön değer olarak gelir. */
export function epostaTahmin(ad) {
  const w = adAnahtari(ad).replace(/[0-9]/g, ' ').split(' ').filter(Boolean);
  if (w.length < 2) return '';
  return w.slice(0, -1).join('') + '.' + w[w.length - 1] + '@inciroglu.com.tr';
}
/** Çalışanın savunmasının değerlendirmesi (uyarı bildirimindeki savunma paragrafı). o: { tutum, beyan, belgeSundu, alinti, savunmaMetni }.
    10.12.2026 (kullanıcı kararı): alinti (çalışanın kısa beyanı) varsa paragraf “… şeklinde beyanda bulunmuştunuz.” cümlesiyle başlar;
    tanınan mazeretler ayrıca hukuki dille değerlendirilir. Belgeye giren mazeret cümlesi YALNIZ İK'nın gördüğü kısa beyana / alıntıya
    dayanır (denetçi 10.12: tam metindeki "trafik sigortası", "hasta değildim" gibi geçişler yanlış mazeret üretiyordu); savunmaMetni
    (taranan belgeden okunan tam metin) yalnız tutum ÖNERİSİNDE kullanılır.
    Dönüş: { tutum, mazeretler, pisman, secenekler: [{ v, ad, paragraf }], uyarilar (İK'ya; belgeye girmez), oneri } */
export function savunmaDegerlendirme(t, o = {}) {
  const b = bilgi(t), imtina = !!(t.kapanis && t.kapanis.tur === 'imtina');
  const beyan = String(o.beyan || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().replace(/[.\s]+$/, '');
  const tutum = imtina ? 'imtina' : (o.tutum || '');
  const alinti = ['kabul', 'kismi', 'inkar'].indexOf(tutum) >= 0 || (!tutum && beyan) ? savunmaKisa(o.alinti || '', 300) : '';
  const k = katla([beyan, o.alinti || ''].join(' ')), y = olayYorumu(t), delil = delilIfadesi(t, y), no = t.no ? t.no + ' sayılı ' : '', belge = !!o.belgeSundu;
  const mz = MAZERET.filter((m) => m[1].test(k)), mzMetin = mz.length ? birlestir(mz.map((m) => m[2])) : '';
  const pisman = PISMAN_RE.test(k);
  const uzgun = pisman ? ' ve yaşanan durumdan dolayı üzüntü duyduğunuzu ifade ettiğiniz' : '';
  const uyarilar = [];
  const hatirlat = ['Devamsızlık (izinsiz işe gelmeme)', 'İşe geç gelme / erken ayrılma'].indexOf(b.konu) >= 0 && mz.some((m) => ['saglik', 'aile', 'ulasim'].indexOf(m[0]) >= 0)
    ? ' Sağlık, ailevi ya da ulaşım kaynaklı zorunlu hallerde işe gelinemeyeceği ya da geç kalınacağı hususunun ivedilikle yetkili amirinize bildirilmesi ve varsa ilgili belgenin (sağlık raporu vb.) ibraz edilmesi gerektiği tarafınıza ayrıca hatırlatılır.' : '';
  let B, A, C;
  if (tutum === 'imtina') {
    const s = 'Tarafınıza tebliğ edilmek istenen ' + no + 'savunma talebini imzalamaktan ve yazılı savunma vermekten imtina ettiğiniz tutanakla tespit edilmiştir.';
    B = s + ' Bu nedenle savunma hakkınızı kullanmaktan vazgeçmiş sayılarak değerlendirme dosyadaki ' + delil + ' üzerinden yapılmıştır.';
    A = s + ' Bu nedenle değerlendirme mevcut bilgi ve belgeler üzerinden yapılmıştır.';
    C = 'Yazılı savunma vermekten imtina ettiğinizden değerlendirme mevcut belgeler üzerinden yapılmıştır.';
  } else if (tutum === 'vermedi') {
    B = 'Tarafınıza tebliğ edilen ' + no + 'savunma talebine tanınan süre içinde yazılı savunma vermediğiniz tespit edilmiştir. Bu nedenle savunma hakkınızı kullanmaktan vazgeçmiş sayılarak değerlendirme dosyadaki ' + delil + ' üzerinden yapılmıştır.';
    A = 'Tarafınıza tebliğ edilen savunma talebine süresi içinde yazılı savunma vermediğiniz görülmüş olup değerlendirme mevcut bilgi ve belgeler üzerinden yapılmıştır.';
    C = 'Süresi içinde yazılı savunma vermediğinizden değerlendirme mevcut belgeler üzerinden yapılmıştır.';
  } else if (tutum === 'kabul') {
    const ek = (mzMetin ? ', ' + mzMetin + ' yönünde açıklamada bulunduğunuz' : '') + uzgun;
    B = 'Yazılı savunmanızda olayı kabul ettiğiniz' + ek + ' görülmüştür. Kabul beyanınız ve dosyadaki ' + delil + ' karşısında davranışınızı haklı kılacak geçerli bir gerekçe bulunmadığı sonucuna varılmıştır.';
    A = 'Yazılı savunmanızda olayı kabul ettiğiniz' + ek + (pisman ? ' görülmüş ve bu tutumunuz değerlendirmede dikkate alınmıştır.' : ' görülmüştür.') + ' Bununla birlikte söz konusu davranış, iş sözleşmenizden ve işyeri kurallarından doğan yükümlülüklerinize aykırılık teşkil etmektedir.';
    C = 'Yazılı savunmanızda olayı kabul ettiğiniz görülmüş olup davranışınızı haklı kılacak bir gerekçe bulunmamaktadır.';
  } else if (tutum === 'inkar') {
    B = 'Yazılı savunmanızda isnat edilen davranışı kabul etmediğinizi beyan etmiş' + (mzMetin ? ', ayrıca ' + mzMetin + ' yönünde açıklamada bulunmuş' : '') + ' olmanıza karşın, dosyadaki ' + delil + ' olayın bildirildiği şekilde gerçekleştiğini ortaya koymaktadır. '
      + (belge ? 'Savunmanız ekinde sunduğunuz belgeler incelenmiş, ancak bu tespiti değiştirecek nitelikte görülmemiştir.' : 'Savunmanızda beyanınızı destekleyen herhangi bir delil sunulmamıştır.');
    A = 'Yazılı savunmanızda isnat edilen davranışı kabul etmediğinizi beyan ettiğiniz görülmüştür. Ancak dosyadaki ' + delil + ' olayın bildirildiği şekilde gerçekleştiğini göstermektedir.';
    C = 'Yazılı savunmanızda olayı kabul etmemiş olmanıza karşın dosyadaki deliller olayın bildirildiği şekilde gerçekleştiğini göstermektedir.';
    const tan = (((t.olay || {}).taniklar) || []).filter(Boolean).length;
    if (!tan && !(y.kayitlar || []).length && !ekBilgi(t, 'kayit'))
      uyarilar.push('Çalışan olayı kabul etmiyor ve dosyada tanık ya da kayıt görünmüyor: ispat yükü işverendedir. Uyarı tebliğinden önce delili güçlendirin (tanık beyanı, kayıt); delil zayıfsa daha hafif bir karar değerlendirin.');
  } else {
    /* kismi (mazeret / gerekçe) — tutum seçilmemişse de bu dal (eski çağrılar: yalnız beyan) */
    const ne = alinti ? (mzMetin ? mzMetin + ' yönünde mazeret ileri sürdüğünüz' : 'davranışınıza gerekçe olarak birtakım hususlar ileri sürdüğünüz') + uzgun
      : (mzMetin ? mzMetin + ' yönünde' : beyan ? 'özetle “' + beyan + '” şeklinde' : teyit('çalışanın savunmadaki beyanının kısa özeti') + ' şeklinde') + ' beyanda bulunduğunuz' + uzgun;
    B = 'Yazılı savunmanızda ' + ne + ' görülmüştür. '
      + (belge ? 'Savunmanız ekinde sunduğunuz belgeler incelenmiş olup söz konusu belgelerin davranışınızı haklı kılacak nitelikte olmadığı değerlendirilmiştir.' : 'İleri sürdüğünüz hususları destekleyen herhangi bir belge sunulmamıştır.')
      + ' Savunmanızda ileri sürülen hususlar, dosyadaki ' + delil + ' karşısında davranışınızı haklı kılacak geçerli bir mazeret niteliğinde görülmemiştir.';
    A = 'Yazılı savunmanızda ' + ne + ' görülmüş ve beyanınız değerlendirmede dikkate alınmıştır. Ancak ' + (belge ? 'sunulan belgeler' : 'ileri sürülen hususlar') + ' davranışınızı haklı kılacak nitelikte görülmemiş olup iş sözleşmenizden ve işyeri kurallarından doğan yükümlülükleriniz devam etmektedir.';
    C = 'Yazılı savunmanızda ileri sürdüğünüz hususlar davranışınızı haklı kılacak nitelikte görülmemiştir.';
  }
  /* 10.12.2026: çalışanın kısa beyanı tırnak içinde, ardından hukuki değerlendirme ("Bu beyanınızda …") */
  if (alinti && ['kabul', 'kismi', 'inkar', ''].indexOf(tutum) >= 0) {
    const giris = 'Yazılı savunmanızda “' + alinti + '” şeklinde beyanda bulunmuştunuz. ';
    const bag = (x) => giris + x.replace(/^Yazılı savunmanızda /, 'Bu beyanınızda ');
    B = bag(B); A = bag(A); C = bag(C);
  }
  mz.forEach((m) => { if (MAZERET_NOT[m[0]] && !(m[0] === 'saglik' && belge)) uyarilar.push(MAZERET_NOT[m[0]]); });
  const metin = { B: B + hatirlat, A: A + hatirlat, C };
  return { tutum, mazeretler: mz.map((m) => m[0]), pisman, oneri: tutumOner([beyan, o.alinti || '', o.savunmaMetni || ''].join(' ')), uyarilar,
    secenekler: SAVUNMA_SECENEK.map((s) => ({ v: s.v, ad: s.ad, paragraf: metin[s.v] })) };
}
/** Savunma talebindeki "bildirilmiştir" anlatımını uyarı bildiriminin tespit diline çevirir ("sabit görülmüştür").
    onEk: paragraf başındaki "Yöneticinizin bildirimine ve olay tespit tutanağına göre" yerine gelir. (Eski Safari: lookbehind yok.) */
export function tespitDili(s, onEk) {
  let x = String(s == null ? '' : s).trim();
  if (onEk) x = x.replace(/^Yöneticinizin bildirimine ve olay tespit tutanağına göre /, onEk);
  const m = /^Bildirime göre (.+?) bildirilmiş olup /.exec(x);
  if (m) x = (onEk || '') + m[1] + ' sabit görülmüş olup ' + x.slice(m[0].length);
  return x.replace(/ bildirilmiştir\./g, ' sabit görülmüştür.').replace(/ bildirilmiş olup /g, ' sabit görülmüş olup ')
    .replace(/Bildirilen davranış/g, 'Söz konusu davranışınız').replace(/Bildirilen olay/g, 'Söz konusu olay')
    .replace(/Bildirime göre söz konusu uygunsuzluk;/g, 'Söz konusu uygunsuzluk;')
    .replace(/Bildirime göre aykırı davranıldığı belirtilen kural \/ talimat:/g, 'Davranışınızın aykırı olduğu kural / talimat:')
    .replace(/Bildirime göre davranışın aykırı olduğu düzenleme:/g, 'Davranışınızın aykırı olduğu düzenleme:')
    .replace(/ bildirilmektedir\./g, ' tespit edilmiştir.').replace(/ekteki olay tespit tutanağında/g, 'olay tespit tutanağında');
}
/* Savunma talebinde olay anlatımı OLMAYAN paragraflar (taraflar, tekrar, süre, vazgeçme, giriş, sonuç) */
const OLAY_DISI_RE = /^(Olayın tarafları:|Dosyanızda daha önce|İşyeri kurallarına ve iş sözleşmenize aykırı|Belirtilen süre içinde|Şirketimiz (nezdinde|bünyesinde)|Bildirime göre söz konusu uygunsuzluk|Yöneticinizin bildirimine göre söz konusu uygunsuzluk|Yöneticinizin bildirimine göre olayın özeti:)/;
const SONUC_P_RE = /^(Bildirime göre söz konusu uygunsuzluk|Yöneticinizin bildirimine göre söz konusu uygunsuzluk)/;
/** Uyarı bildiriminin olay ve sonuç paragrafı. istem = İK'nın ONAYLAYIP çalışana tebliğ ettirdiği savunma talebi (ik/taslak.istem; yalnız
    kayıtlıysa verilir): olay paragrafı (İK düzeltmesi dahil) oradan alınır (kaynak 'talep') — çalışana bildirilen anlatımla birebir tutarlı.
    Kayıt yoksa, paragraf olay anlatımı değilse ya da kısa (C) seçenekse şablon kullanılır (kaynak 'sablon'). İkisi de tespit diline
    çevrilir. Dönüş: { metin, sonuc, kaynak } */
export function uyariOlayKaynak(t, istem, onEk) {
  const y = olayYorumu(t), p = istem && Array.isArray(istem.paragraflar) ? istem.paragraflar.map((x) => String(x || '').trim()) : [];
  const aday = p[1] || '';
  const sablonMu = !aday || OLAY_DISI_RE.test(aday) || /TEYİDİ GEREKLİ/.test(aday) || /^Bildirime göre /.test(aday);
  const ekler = [y.kural, y.kayit].filter(Boolean).join(' ');
  let metin;
  if (!sablonMu) metin = tespitDili(aday, onEk);
  else if (y.olay) metin = tespitDili([y.olay, ekler].filter(Boolean).join(' '), onEk);
  else metin = (onEk || '') + 'söz konusu davranışınızın bildirildiği şekilde gerçekleştiği sabit görülmüştür.' + (ekler ? ' ' + tespitDili(ekler) : '');
  /* 11.12.2026 öncesi onaylanan taslakta müdürün sonuç bildirimi tırnak içinde yer alabilir: uyarıya taşınmaz (yalnız tanınan kalemler) */
  let sp = p.find((x) => SONUC_P_RE.test(x)) || '';
  sp = sp.replace(/\s*Yöneticinizin bildirdiği olumsuz sonuç: “[^”]*”\.?/g, '').trim();
  if (/^Yöneticinizin bildirimine göre söz konusu uygunsuzluk şu olumsuz sonucu doğurmuştur: “/.test(sp)) sp = '';
  return { metin, sonuc: tespitDili(sp || y.sonucMetni), kaynak: sablonMu ? 'sablon' : 'talep' };
}
/** UYARI BİLDİRİMİ = İHTARNAME (17.12.2026; talep kapandıktan sonra). o: { tur, beyan, tutum, belgeSundu, secenek, karar, onceki, istem, alinti, savunmaMetni, tarih }
    beyan = İK'nın çalışan savunmasına ilişkin kısa özeti; tutum = SAVUNMA_TUTUMLARI (yoksa beyan varsa 'kismi'); secenek = savunma
    paragrafının B / A / C biçimi; karar = 'yazili' | 'son_ihtar' (başlık, konu ve karar paragrafı); istem = İK onaylı savunma talebi (olay
    paragrafı oradan, tespit diliyle); onceki = aynı çalışanın önceki savunmaları (arşiv): "Dosyanızda daha önce …" ibaresi; aynı konudan
    önceki savunma varsa varsayılan tür "israr" (25/II-h); tarih = ihtarnamenin tarihi (ISO, yoksa bugün). Düzen: yukarıdaki İHTARNAME notu. */
export function uyariSablonu(t, o) {
  o = o || {};
  const b = bilgi(t), onceki = o.onceki || [], tur = IHTAR_TUR[o.tur] ? o.tur : uyariTuruVarsayilan(t, onceki);
  const T = IHTAR_TUR[tur] || IHTAR_TUR.genel;
  const imtina = !!(t.kapanis && t.kapanis.tur === 'imtina');
  const beyan = String(o.beyan || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
  const tutum = imtina ? 'imtina' : (o.tutum || (beyan ? 'kismi' : ''));
  const savunmali = ['vermedi', 'imtina'].indexOf(tutum) < 0;
  const onEk = savunmali ? 'Yöneticinizin bildirimi, olay tespit tutanağı ve yazılı savunmanız birlikte değerlendirildiğinde, ' : 'Yöneticinizin bildirimi ve olay tespit tutanağı birlikte değerlendirildiğinde, ';
  const ok = uyariOlayKaynak(t, o.istem, onEk);
  const sd = savunmaDegerlendirme(t, { tutum, beyan, belgeSundu: o.belgeSundu, alinti: o.alinti, savunmaMetni: o.savunmaMetni });
  const sav = (sd.secenekler.find((s) => s.v === o.secenek) || sd.secenekler[0]).paragraf;
  const son = o.karar === 'son_ihtar';
  const y = olayYorumu(t), arac = y.arac, gozetim = !!(arac && arac.gozetim), yonetim = !!(arac && arac.yonetim);
  const sk = y.sonuc || { kalemler: [], zarar: false };
  const tarihIso = /^\d{4}-\d{2}-\d{2}$/.test(o.tarih || '') ? o.tarih : bugunIso();
  /* giriş: çalışma süresi + olay + savunma (Word örneğindeki gibi tek paragraf) */
  const olayAd = IHTAR_OLAY_AD[b.konu];
  const zaman = olayAd ? b.tarih + ' tarihinde ' + olayAd : zamanMetni(b) + ' meydana gelen “' + b.konu + '” konulu olaya';
  const savCumle = savunmali ? 'tarafınızdan alınan ' + (t.no ? t.no + ' sayılı ' : '') + 'yazılı savunmanız ve olay tespitleri birlikte değerlendirilmiştir.'
    : 'dosyadaki bilgi ve belgeler değerlendirilmiştir.';
  const giris = 'Şirketimiz nezdinde ' + (b.giris || teyit('işe giriş tarihi')) + ' tarihinden bu yana ' + (b.unvan || teyit('unvan')) + ' olarak görev yapmaktasınız. '
    + zaman + ' ilişkin ' + savCumle;
  /* 1. bölüm: yükümlülük ve davranışın niteliği (gözetim olayında çalışanın kendi gözetim yükümlülüğü — başkasının eylemi yüklenmez) */
  const yukum = gozetim
    ? 'gözetiminizde bulunan çalışanların araç kullanımı dahil işlerini gereken özenle ' + (yonetim ? 'yönetmeniz, gözetmeniz ve denetlemeniz' : 'gözetmeniz ve denetlemeniz') + ' zorunludur.'
    : T[0];
  const nitelik = gozetim ? (yonetim ? 'yönetim, gözetim ve denetim' : 'gözetim ve denetim') + ' yükümlülüğüne aykırılık' : T[1];
  const yukumP = (b.unvan ? b.unvan + ' olarak' : 'Görevinizin gereği olarak') + ' iş sözleşmenizden doğan özen ve sadakat yükümlülüğünüz kapsamında; ' + yukum
    + ' Tespit edilen davranışınız açık bir **' + nitelik + ' niteliğindedir.**';
  /* 2. bölüm: mevzuat maddeleri */
  const zararVar = tur === 'zarar' || !!sk.zarar;
  const tbkNo = [['396', 'Özen ve Sadakat Borcu']].concat(tur === 'gorev' ? [['399', 'Talimatlara Uyma Borcu']] : [], zararVar ? [['400', 'İşçinin Sorumluluğu']] : []);
  const tbk = '• **6098 sayılı Türk Borçlar Kanunu ' + birlestir(tbkNo.map((x) => 'm. ' + x[0])) + ' (' + tbkNo.map((x) => x[1]).join('; ') + '):** '
    + 'İşçi, yüklendiği işi özenle yapmak ve işverenin haklı menfaatinin korunmasında sadakatle davranmakla yükümlüdür.'
    + (tur === 'zarar' || tur === 'isg' || arac ? ' Aynı madde uyarınca işçi, işverene ait makineleri, araç ve gereçleri, teknik sistemleri, tesis ve taşıtları usulüne uygun olarak kullanmak ve kendisine teslim edilen malzemeleri özenle korumakla yükümlüdür.' : '')
    + (tur === 'gorev' ? ' Kanun’un 399. maddesi uyarınca işçi, işverenin işin görülmesine ve işyerindeki davranışlara ilişkin genel düzenlemelerine ve özel talimatlarına dürüstlük kurallarının gerektirdiği ölçüde uymak zorundadır.' : '')
    + (zararVar ? ' Kanun’un 400. maddesi uyarınca da işçi, işverene verdiği her türlü zarardan kusuru oranında sorumludur.' : '');
  const isgD = y.isgD || { durum: 'yok' };
  let isg = '';
  if (isgD.durum === 'var' || tur === 'isg') {
    const og = isgD.durum === 'var' ? (isgD.ogeler || []) : [];
    const gz = isgD.durum === 'var' && isgD.gozetim;
    const sonO = og.length ? og[og.length - 1][1] : '';
    isg = '• **6331 sayılı İş Sağlığı ve Güvenliği Kanunu m. 19' + (gz ? ' ve m. 2' : '') + ':** '
      + 'Çalışanlar, iş sağlığı ve güvenliği ile ilgili aldıkları eğitim ve işverenin bu konudaki talimatları doğrultusunda, kendilerinin ve hareketlerinden veya yaptıkları işten etkilenen diğer çalışanların sağlık ve güvenliklerini tehlikeye düşürmemekle yükümlüdür'
      + (!og.length ? '.' : og.length === 1 ? '; aynı maddenin ikinci fıkrasının (' + og[0][0] + ') bendi uyarınca ' + sonO + ' ' + daDe(sonO) + ' çalışanların yükümlülükleri arasındadır.'
        : '; aynı maddenin ikinci fıkrası uyarınca ' + og.map((x) => x[1] + ' (m. 19/2-' + x[0] + ')').join(', ') + ' ' + daDe(sonO) + ' çalışanların yükümlülükleri arasındadır.')
      + (gz ? ' Anılan Kanun, 2. maddesi uyarınca çırak ve stajyerler de dahil olmak üzere tüm çalışanlara uygulanmaktadır.' : '')
      + ((isgD.gerekce || []).length ? ' ' + isgD.gerekce.join(' ') : '')
      + ' Tespit edilen davranışınız bu ' + (og.length > 1 || gz ? 'yükümlülüklere' : 'yükümlülüğe') + ' aykırılık niteliği taşımaktadır.';
  }
  const bent = IHTAR_25[IHTAR_BENT[tur] || 'h'];
  const is25 = '• **4857 sayılı İş Kanunu ' + bent[0] + ' ve Yargıtay İçtihatları:** ' + bent[1] + ' ' + bent[2];
  /* iç yönetmelik: yalnız müdürün bildirdiği düzenlemenin ADI (madde numarası / içerik kodda yazılmaz; İK belgeye bakarak ekler) */
  const kural = kuralReferansi(t);
  const ozelAd = kural && /^[A-ZÇĞİÖŞÜ0-9“"]/.test(kural) && !/disiplin yönetmeliği/i.test(kural) ? kural : '';
  const ic = '• **İşyeri Çalışma ve Disiplin Yönetmeliği' + (ozelAd ? ' ve “' + ozelAd.replace(/^[“"]|[”"]$/g, '') + '”' : '') + ':** '
    + 'İş sözleşmeniz ve İşyeri Çalışma ve Disiplin Yönetmeliği uyarınca işyerinde uygulanan kurallara ve Şirket talimatlarına uymakla yükümlüsünüz.'
    + (ozelAd ? ' Tespit edilen davranışınız anılan düzenlemeyle belirlenen kurallara aykırıdır.' : kural && /disiplin yönetmeliği/i.test(kural) ? ' Tespit edilen davranışınız ' + kural + ' hükümlerine aykırıdır.' : kural ? ' Tespit edilen davranışınız ' + kural + ' ile bağdaşmamaktadır.' : '')
    + ' Bu yükümlülüklere aykırılık, iş sözleşmesi ve Yönetmelik çerçevesinde disiplin yaptırımı uygulanmasını gerektirmektedir.';
  /* 3. bölüm: karar ve ihtar */
  const kusur = gozetim ? 'olaydaki gözetim eksikliğinin derecesi' : ['zarar', 'isg', 'gorev'].indexOf(tur) >= 0 || arac ? 'olaydaki ihmal ve kusur dereceniz' : 'davranışınızın niteliği';
  const karar = (savunmali ? 'Savunmanız, ' : 'Dosyadaki tespitler, ') + kusur + (onceki.length ? ', dosyanızdaki önceki kayıtlar' : '') + ' ve mevcut çalışma süreniz birlikte değerlendirilerek; '
    + 'Şirketimiz tarafından bu aşamada iş sözleşmenizin feshi yoluna gidilmemesi, ancak **' + (son ? 'kesin ve son kez yazılı olarak ihtar edilmeniz' : 'yazılı olarak ihtar edilmeniz') + '** uygun görülmüştür.';
  const kurallar = gozetim ? 'gözetiminizdeki çalışanların işlerini ' + (yonetim ? 'yönetme, ' : '') + 'gözetme ve denetleme yükümlülüğünüze, iş sağlığı ve güvenliği kurallarına ve Şirket talimatlarına' : T[2];
  const ihtar = 'Bundan sonraki çalışma hayatınızda; ' + (arac && !gozetim ? 'araç kabul, kullanım, manevra ve park süreçlerinde ' : '') + kurallar + ' azami dikkat göstermenizi ihtaren bildiririz. '
    + 'Benzer bir ' + (gozetim ? 'gözetim eksikliğinin' : T[3]) + ' tekrarı halinde ' + (son ? 'başkaca bir uyarıya gerek kalmaksızın ' : '')
    + '**4857 sayılı İş Kanunu’nun ' + (tur === 'satasma' ? '25/II-d maddesi' : 'ilgili maddeleri') + ' uyarınca iş sözleşmenizin tazminatsız olarak (haklı nedenle) feshedileceğini** bilmenizi rica ederiz.';
  const hasar = sk.kalemler.some((x) => /hasar|tahribat|onarım/.test(x));
  const sakli = zararVar ? 'Meydana gelen ' + (hasar ? 'hasara ilişkin onarım maliyetleri ve diğer giderlerin' : 'zarara ilişkin giderlerin') + ' tarafınızdan rücu ve tazminine ilişkin **her türlü yasal talep ve dava hakkımız saklıdır.**' : '';
  const dep = b.dep + (b.bolum ? ' / ' + b.bolum : '');
  return {
    bicim: 'ihtar',
    baslik: son ? 'KESİN VE SON İHTAR' : 'YAZILI İHTAR',
    antet: IHTAR_ANTET.slice(),
    ust: [['Sayı', 'İK-İHT-' + tarihIso.slice(0, 4) + '/………'], ['Tarih', tarihTr(tarihIso)],
      ['Konu', (son ? 'Kesin ve Son İhtar' : 'Yazılı İhtar (Uyarı)') + ' ve Yasal Hakların Saklı Tutulması Hk.']],
    muhatap: ['Sayın ' + adResmi(b.ad), [b.unvan, dep].filter(Boolean).join(' – ')].filter((x) => x && x !== 'Sayın '),
    paragraflar: [
      giris,
      '**1. Olayın Özeti ve Tespit Edilen Kusurlu Davranış**',
      ok.metin,   /* İK onaylı savunma talebindeki olay anlatımı, tespit diliyle (müdürün metni AYNEN yazılmaz — 27.11.2026) */
      ok.sonuc,   /* uygunsuzluğun sonucu savunma talebiyle tutarlı (08.12.2026) */
      taraflarCumlesi(b),
      sav,        /* savunmanın değerlendirmesi: tutum + tanınan mazeret, B / A / C (10.12.2026) */
      yukumP,
      dosyaCumlesi(onceki),
      '**2. Mevzuat, Yargıtay İçtihatları ve İç Yönetmelik Çerçevesinde Değerlendirme**',
      tbk, isg, is25, ic,
      '**3. Karar ve İhtar**',
      karar, ihtar, sakli,
      IHTAR_KAPANIS
    ].filter(Boolean),
    dipNot: IHTAR_NOT,
    ozel: 'uyari',
    imzalar: [Object.assign({}, IHTAR_ISVEREN)]
  };
}
/* ---------------------------------------------------------------- İHTARNAME: WORD'DEN METİN (17.12.2026 kullanıcı kararı)
   İK şablon metni beğenmezse kendi Word (.docx) metnini yükler (ortak/word-oku.js çözümler; dosya tarayıcıdan çıkmaz). Eşleme:
   başta ortalanmış kısa satırlar → antet · etiketli tablo (Sayı / Tarih / Konu …) → üst bilgi · “Sayın …” paragrafı → muhatap ·
   İŞVEREN / TEBLİĞ ALAN tablosu → imza (İŞVEREN satırları alınır; TEBLİĞ ALAN çalışanın adıyla otomatik çizilir) · imza tablosundan
   sonraki metin → not · kalan her şey sırasıyla paragraf (kalın yazı “**”, madde “• ”, numaralı liste numarasıyla, tamamı kalın kısa
   paragraf bölüm başlığı). Metin DEĞİŞTİRİLMEZ (yalnız boşluk düzeni); eksik parça yerine şablondaki gelir (antet, imza). */
const UST_ETIKET = /^(sayi|tarih|konu|ilgi|ek|ekler|ek ler|evrak no|evrak sayisi|referans|dosya no)$/;
const IMZA_SATIR_DISI = /^(imza|kase|imza kase|kase imza|tarih|saat|ad soyad|adi soyadi|unvan)\b/;
export function ihtarWorddenBelge(cozum, o = {}) {
  const yedek = o.yedek || {};
  const bloklar = (cozum && Array.isArray(cozum.bloklar)) ? cozum.bloklar : [];
  const antet = [], ust = [], par = [], sonrasi = [], uyarilar = [];
  let muhatap = [], imza = null, imzaGoruldu = false, tabloDuz = 0;
  const hucreSatirlari = (h) => h.reduce((l, p) => l.concat(String(p.metin || '').split('\n')), []).map((x) => x.trim()).filter(Boolean);
  const hucreMetni = (h) => hucreSatirlari(h).join(' ');
  /* kalın parçalar “**” ile işaretlenir; baştaki / sondaki boşluk işaretin dışına alınır */
  const isaretli = (p) => (p.parcalar || []).map((x) => {
    const t = String(x.t || '').replace(/\t/g, ' ');
    if (!x.b || !t.trim()) return t;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t);
    return m[1] + '**' + m[2].replace(/\*\*/g, '*') + '**' + m[3];
  }).join('').replace(/\*\*(\s*)\*\*/g, '$1').replace(/[ ]{2,}/g, ' ').replace(/ *\n */g, '\n').trim();
  const paragrafYaz = (p) => {
    const metin = String(p.metin || '').trim();
    if (!metin) return '';
    const kalinlar = (p.parcalar || []).filter((x) => String(x.t || '').trim());
    const tamKalin = kalinlar.length > 0 && kalinlar.every((x) => x.b);
    const onEk = p.liste ? (p.liste.madde ? '• ' : (p.liste.isaret ? p.liste.isaret + ' ' : '')) : '';
    const madde = !!(p.liste && p.liste.madde);
    if ((tamKalin || p.baslik) && !madde && metin.length <= 150 && metin.indexOf('\n') < 0) return '**' + (onEk + metin).replace(/\*\*/g, '*') + '**';
    return onEk + isaretli(p);
  };
  bloklar.forEach((bl) => {
    if (bl.tur === 'tablo') {
      const satirlar = (bl.satirlar || []).filter((s) => s.some((h) => hucreMetni(h)));
      if (!satirlar.length) return;
      const etiketli = satirlar.every((s) => s.length >= 2 && UST_ETIKET.test(adAnahtari(hucreMetni(s[0]))));
      if (etiketli && !ust.length && !par.length) {
        satirlar.forEach((s) => ust.push([hucreMetni(s[0]).replace(/\s*:\s*$/, ''), s.slice(1).map(hucreMetni).filter(Boolean).join(' ')]));
        return;
      }
      const hucreler = satirlar.reduce((l, s) => l.concat(s), []);
      const isv = hucreler.find((h) => /^(isveren|is veren)\b/.test(adAnahtari(hucreSatirlari(h)[0] || '')));
      const teb = hucreler.find((h) => /^(teblig alan|tebellug eden|teblig edilen)\b/.test(adAnahtari(hucreSatirlari(h)[0] || '')));
      if (isv || teb) {
        imzaGoruldu = true;
        if (isv) {
          const l = hucreSatirlari(isv);
          const kalan = l.slice(1).filter((x) => !IMZA_SATIR_DISI.test(adAnahtari(x)) && /\p{L}/u.test(x) && !/^[.…\s/:_-]+$/.test(x));
          imza = { baslik: l[0], ad: kalan[0] || '', unvan: kalan.slice(1).join(' ') };
        }
        return;
      }
      /* başka tablo: her satır “hücre — hücre” paragrafı */
      tabloDuz++;
      satirlar.forEach((s) => { const m = s.map(hucreMetni).filter(Boolean).join(' — '); if (m) (imzaGoruldu ? sonrasi : par).push(m); });
      return;
    }
    const metin = String(bl.metin || '').trim();
    if (!metin) return;
    if (imzaGoruldu) { sonrasi.push(paragrafYaz(bl)); return; }
    if (!ust.length && !muhatap.length && !par.length && antet.length < 3 && bl.hiza === 'center' && metin.length <= 90 && metin.indexOf('\n') < 0 && !/^say[ıi]n\b/i.test(metin)) { antet.push(metin); return; }
    if (!muhatap.length && !par.length && /^say[ıi]n\b/iu.test(metin)) { muhatap = metin.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 3); return; }
    par.push(paragrafYaz(bl));
  });
  /* imza tablosu yoksa: sondaki “Not: …” paragrafı not olur */
  if (!imzaGoruldu && par.length && /^not\s*:/i.test(par[par.length - 1].replace(/\*/g, ''))) sonrasi.push(par.pop());
  const dipNot = sonrasi.filter(Boolean).join('\n').replace(/\*\*/g, '').trim();
  const paragraflar = par.filter(Boolean);
  if (!paragraflar.length) return { hata: 'Word dosyasında belgeye alınacak metin bulunamadı (yalnız başlık / tablo var).' };
  if (paragraflar.length > SINIR.paragrafSay) return { hata: 'Word dosyasında ' + paragraflar.length + ' paragraf var; en çok ' + SINIR.paragrafSay + ' paragraf alınabilir. Kısa paragrafları birleştirip yeniden yükleyin.' };
  const uzun = paragraflar.findIndex((p) => Array.from(p).length > SINIR.paragraf);
  if (uzun >= 0) return { hata: uzun + 1 + '. paragraf çok uzun (' + Array.from(paragraflar[uzun]).length + ' karakter; en çok ' + SINIR.paragraf + '). Paragrafı ikiye bölüp yeniden yükleyin.' };
  if (cozum && cozum.resim) uyarilar.push('Dosyadaki resim / logo alınmadı: PDF’te şirket anteti yazıyla çizilir.');
  if (tabloDuz) uyarilar.push(tabloDuz + ' tablo düz metne çevrildi (her satır ayrı paragraf).');
  if (!antet.length) uyarilar.push('Dosyada antet bulunamadı: şirket anteti eklendi.');
  if (!imza) uyarilar.push('İmza tablosu bulunamadı: İŞVEREN / TEBLİĞ ALAN imza bloğu standart biçimde eklendi.');
  /* yanlış kişinin dosyası yüklenmesin: çalışanın adı (ya da soyadı) metinde geçmeli */
  const hepsi = adAnahtari([muhatap.join(' '), paragraflar.join(' ')].join(' '));
  const adK = adAnahtari(o.calisan || ''), soyad = adK.split(' ').filter(Boolean).slice(-1)[0] || '';
  const adYok = !!adK && !(hepsi.indexOf(adK) >= 0 || (soyad.length >= 3 && new RegExp('\\b' + soyad + '\\b').test(hepsi)));
  const noM = /\bSV-\d{4}-[A-Z0-9]{5}\b/.exec(paragraflar.join(' '));
  const noFarkli = !!(o.no && noM && noM[0] !== o.no);
  const belge = {
    bicim: 'ihtar', yukleme: 'word',
    baslik: yedek.baslik || 'YAZILI İHTAR',
    antet: antet.length ? antet : (yedek.antet || IHTAR_ANTET).slice(),
    ust, muhatap, paragraflar, dipNot,
    ozel: 'uyari',
    imzalar: [imza && imza.ad ? { baslik: imza.baslik || 'İŞVEREN', ad: imza.ad, unvan: imza.unvan } : Object.assign({}, (yedek.imzalar || [])[0] || IHTAR_ISVEREN)]
  };
  return { belge, uyarilar, adYok, noFarkli, noBulunan: noM ? noM[0] : '',
    ozet: { antet: antet.length, ust: ust.map((r) => r[0]), muhatap: muhatap.length > 0, paragraf: paragraflar.length,
      baslik: paragraflar.filter((p) => paragrafTuru(p) === 'baslik').length, madde: paragraflar.filter((p) => paragrafTuru(p) === 'madde').length,
      imza: !!imza, not: !!dipNot } };
}

/** Olay tespit tutanağı. 11.12.2026 kullanıcı kararı: müdürün anlatımı ve altına yazdıkları (olumsuz sonuç, kural, kayıt) AYNEN girmez —
    tespit paragrafı 3. şahıs hukuki dille (tespitParagrafi), sonuç tanınan kalemlerle, kural düzenlemenin adıyla, kayıt numara / türüyle.
    Tanınamayan anlatım için teyit işareti (İK yazar), tanınamayan sonuç için doldurulacak boş satır. */
export function tutanakSablonu(t) {
  const b = bilgi(t), sk = sonucKalemleri(t), kr = kayitReferansi(t), kural = kuralReferansi(t), ekSonuc = ekBilgi(t, 'sonuc');
  /* 08.12.2026 hukuk talimatı: tutanakta uygunsuzluğun sonucu / hasar bulgusu ya da doldurulacak boş satır; "yok" denince boş satır konmaz */
  const hasarBeklenir = ['Şirket varlığına zarar / kayıp', 'İş sağlığı ve güvenliği kurallarına aykırılık', 'Görevin ihmali veya özensiz yapılması'].indexOf(b.konu) >= 0
    || olayIsaretleri(t).eylem.indexOf('hasar') >= 0;
  /* sonuç tanınamadıysa tutanakta imza sırasında doldurulacak boş satır (savunma talebinde ise teyit işareti: orada İK hukuki dille yazar) */
  const sonucSatiri = sk.kalemler.length ? 'Olayın sonucu / etkisi: ' + birlestir(sk.kalemler) + '.'
    : ekSonuc ? 'Olayın sonucu / etkisi: ………………………………………………………………………………'
      : hasarBeklenir && !yokMu(t, 'sonuc') ? 'Tespit edilen hasar / tahribat / mali kayıp ya da etki (varsa tutar, parça / bölge): ………………………………………………………………………………' : '';
  const kayitSatiri = kr.liste.length ? (kr.turler.length ? 'İlgili kayıt / belge: ' : 'İlgili kayıt: ') + kr.liste.join('; ') + '.' : '';
  /* numara / müdür kayıt cevabı yoksa doldurulacak iş emri satırı (açıklamadan tanınan kayıt türleri bu satırı kaldırmaz — denetçi bulgusu) */
  const noSatiri = !kr.cevapListe.length && (kr.ek || hasarBeklenir || sk.kalemler.length) && !yokMu(t, 'kayit') ? 'İlgili iş emri / kayıt no: ……………………………' : '';
  const kuralSatiri = kural ? 'Aykırı davranılan düzenleme: ' + kural + '.' : '';
  const tanik = b.taniklar.length ? b.taniklar : ['', ''];
  while (tanik.length < 2) tanik.push('');
  return {
    baslik: 'OLAY TESPİT TUTANAĞI',
    /* üst bilgi en çok 8 satır (belgeTemizle): öğrenme tarihi olay tarihi satırında */
    ust: [['Olay tarihi', b.tarih + (b.saat ? ' · ' + b.saat : '') + (b.ogrenme ? ' (öğrenildiği tarih: ' + b.ogrenme + ')' : '')], ['Olay yeri', b.yer || '—'], ['İlgili çalışan (olayın tarafı)', b.ad + ' · ' + b.unvan], ['Departmanı', b.dep + (b.bolum ? ' / ' + b.bolum : '')], ['Olayın konusu', b.konu]]
      .concat(b.konu === KONU_IS_ARKADASI ? [['Olayın diğer tarafı', b.karsiTaraf || teyit('olayın diğer tarafı')], ['Karşılıklı eylem', b.karsilikli === 'tek' ? 'Hayır, tek taraflı' : b.karsilikli === 'karsilikli' ? 'Evet, karşılıklı' : teyit('karşılıklı mı')]] : [])
      .concat([['Tutanak tarihi / saati', '……/……/20……   saat ……:……']]),
    paragraflar: [
      tespitParagrafi(t),   /* 3. şahıs tespit dili: müdürün anlatımı AYNEN girmez (11.12.2026) */
      kuralSatiri,
      sonucSatiri,
      kayitSatiri,
      noSatiri,
      b.konu === KONU_IS_ARKADASI ? 'Olay sırasında sarf edilen sözler (tanıkların duyduğu şekliyle): “………………………………………………………………………………………………”' : '',
      'İşbu tutanak, olayın tespiti amacıyla düzenlenmiş; okunarak aşağıda adı ve imzası bulunan kişilerce birlikte imza altına alınmıştır. Tutanak konusu çalışanın imzadan imtina etmesi halinde bu durum tutanağa ayrıca yazılır. Tanıkların ayrıntılı beyanları ekteki “Tanık Beyanı” sayfalarındadır.'
    ].filter(Boolean),
    ozel: null,
    imzalar: [{ baslik: 'Tutanağı Düzenleyen', ad: b.mudur, unvan: b.mudurUnvan }].concat(tanik.slice(0, 3).map((a, i) => ({ baslik: (i + 1) + '. Tanık', ad: a, unvan: '' })))
      .concat([{ baslik: 'Tutanak Konusu Çalışan', ad: b.ad, unvan: b.unvan }])
  };
}
/** İmtina tutanağı (müdür "çalışan imzadan / savunma vermekten imtina etti" işaretlediğinde İK indirir) */
export function imtinaSablonu(t) {
  const b = bilgi(t);
  const tanik = b.taniklar.length ? b.taniklar.slice(0, 2) : ['', ''];
  while (tanik.length < 2) tanik.push('');
  return {
    baslik: 'İMTİNA TUTANAĞI',
    ust: [['İlgili çalışan', b.ad + ' · ' + b.unvan], ['Departmanı', b.dep + (b.bolum ? ' / ' + b.bolum : '')], ['Olay tarihi', b.tarih], ['Olayın konusu', b.konu]],
    paragraflar: [
      b.tarih + ' tarihli olayla ilgili olarak düzenlenen savunma talebi yazısı ve olay tespit tutanağı, ……/……/20…… tarihinde saat ……:…… sularında, aşağıda imzası bulunan tanıklar huzurunda ' + b.ad + ' isimli çalışana tebliğ edilmek istenmiştir.',
      'Yazının içeriği çalışana okunmuş ve kendisine yazılı savunma verme hakkı bulunduğu, belirtilen süre içinde savunma vermemesi halinde savunma hakkını kullanmaktan vazgeçmiş sayılacağı sözlü olarak bildirilmiştir.',
      'Çalışan, söz konusu yazıyı tebellüğ etmekten / imzalamaktan ve yazılı savunma vermekten imtina etmiştir.',
      'İşbu tutanak, durumun tespiti amacıyla tarafımızca düzenlenerek birlikte imza altına alınmıştır.'
    ],
    ozel: null,
    imzalar: [{ baslik: 'Tebliğ Eden (Yönetici)', ad: b.mudur, unvan: b.mudurUnvan }].concat(tanik.map((a, i) => ({ baslik: (i + 1) + '. Tanık', ad: a, unvan: '' })))
  };
}
/** Taslak seti (İK ekranının başlangıcı). Kayıtlı taslak (ör. Hukukçu'nun gözden geçirdiği) varsa o kullanılır. */
export function taslakSeti(t, sure, kayitli, onceki) {
  const k = kayitli || {};
  return {
    istem: belgeGecerli(k.istem) ? k.istem : istemSablonu(t, sure, onceki),
    tutanak: belgeGecerli(k.tutanak) ? k.tutanak : tutanakSablonu(t),
    imtina: belgeGecerli(k.imtina) ? k.imtina : imtinaSablonu(t),
    kaynak: k.kaynak || 'sablon'
  };
}
/* ---------------------------------------------------------------- İK KONTROL NOTU (27.11.2026)
   Talimat: belge türü ayrımı, hak düşürücü süreler (4857 m.26), fiilin somutlaştırılması ve isabetli madde eşleştirmesi,
   m.109 tebliğ şekli, eksik bilgi. Kayıt dışı, her açılışta talepten hesaplanır. Hukukçu (Ajan Ofisi) kendi değerlendirmesini
   ayrıca yazar (ik/taslak.hukukcu.degerlendirme); ekranda ikisi birlikte görünür. Yargıtay kararı NUMARASI uydurulmaz:
   yalnız yerleşik ilkeler yazılır. */
const DAYANAK = {
  'Devamsızlık (izinsiz işe gelmeme)': ['4857 m.25/II-g: ardı ardına 2 iş günü, bir ayda 2 kez tatil sonrası iş günü ya da bir ayda 3 iş günü mazeretsiz devamsızlık haklı fesih sebebidir; eşiğin altındaki devamsızlıkta savunma + uyarı / yönetmelikteki kademeli yaptırım değerlendirilir.'],
  'İşe geç gelme / erken ayrılma': ['İş sözleşmesi ve İşyeri Çalışma ve Disiplin Yönetmeliği (çalışma saatleri).', 'Tekrarında 4857 m.25/II-h (hatırlatıldığı halde ısrar) ya da m.18 geçerli neden; tek seferlik gecikmede fesih orantısız sayılabilir.'],
  'Görev ve talimatlara aykırı davranış': ['4857 m.25/II-h: görevin “hatırlatılması” ve buna rağmen “ısrar” unsurları belgelenmelidir.', '6098 TBK m.399 (işverenin talimatlarına uyma borcu).'],
  'Görevin ihmali veya özensiz yapılması': ['6098 TBK m.396 (özen ve sadakat borcu).', '4857 m.18 geçerli neden (davranış / verim); ağır ihmal ve hasarda m.25/II-ı.'],
  'İş sağlığı ve güvenliği kurallarına aykırılık': ['6331 m.19 (çalışanın İSG yükümlülükleri); ilgili İSG eğitimi ve talimatın çalışana verildiği belgelenmelidir.', '4857 m.25/II-ı (işin güvenliğini tehlikeye düşürme).'],
  'Müşteriye karşı uygunsuz davranış': ['6098 TBK m.396 (özen ve sadakat borcu), iş sözleşmesi ve yönetmelik; ilk aykırılıkta yazılı uyarı, sürmesi halinde 4857 m.18 geçerli neden.', 'Ağır hallerde (hakaret, tehdit vb.) 4857 m.25/II “ahlak ve iyi niyet kurallarına uymayan haller” değerlendirilebilir; m.25/II-e (doğruluk ve bağlılık) yalnız güveni kötüye kullanma niteliği varsa uygulanır. Sözlü ifade tırnak içinde ve tanıkla desteklenmelidir.'],
  'İş arkadaşına karşı uygunsuz davranış': ['4857 m.25/II “ahlak ve iyi niyet kurallarına uymayan haller” ve (d) bendi “işverenin başka bir işçisine sataşması”: iş arkadaşına yönelik küfür ve hakaret yerleşik Yargıtay uygulamasında sataşma sayılarak haklı fesih nedeni kabul edilmektedir.', 'Karşılıklı tartışma ya da diğer tarafın tahriki varsa Yargıtay feshi haklı değil geçerli nedenle sınırlı görebilir: olayın diğer tarafı ve karşılıklı olup olmadığı mutlaka netleştirilmeli, karşılıklıysa iki taraftan da savunma alınmalıdır.'],
  'Şirket varlığına zarar / kayıp': ['4857 m.25/II-ı: otuz günlük ücretle ödenemeyecek hasar / kayıp haklı fesih sebebidir; zarar tutarı yalnız belgeyle yazılır.', '6098 TBK m.400 (işçinin sorumluluğu).'],
  'Kılık kıyafet kurallarına aykırılık': ['İşyeri Çalışma ve Disiplin Yönetmeliği / kıyafet kuralları (çalışana tebliğ edilmiş olmalı).', 'Tekrarında 4857 m.25/II-h.'],
  'İşyeri kurallarına aykırılık': ['İş sözleşmesi ve İşyeri Çalışma ve Disiplin Yönetmeliği.', 'Tekrarında 4857 m.25/II-h ya da m.18 geçerli neden.'],
  'Diğer': ['Fiile göre İK belirler: 4857 m.18 (geçerli neden), m.25/II (haklı neden), yönetmelik.']
};
/** Pazar hariç iş günü sayısı (bas hariç, bit dahil). Resmî tatiller hesaba katılmaz. */
export function isGunuFarki(basIso, bitIso) {
  const m1 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(basIso || ''), m2 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(bitIso || '');
  if (!m1 || !m2) return null;
  const d = new Date(+m1[1], +m1[2] - 1, +m1[3]), son = new Date(+m2[1], +m2[2] - 1, +m2[3]);
  let n = 0;
  while (d < son) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) n++; }
  return n;
}
/** ISO tarihe n iş günü ekler (Pazar hariç; resmî tatiller hesaba katılmaz) */
export function isGunuEkle(iso, n) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return '';
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  let k = 0;
  while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) k++; }
  return bugunIso(d);
}
/* ---------------------------------------------------------------- DELİL DENETİMİ + YAPTIRIM ANALİZİ (08.12.2026 hukuk talimatı)
   Bildirimde geçen deliller (yalnız tanınır, belgeye yazılmaz) ve konuya göre dosyada bulunması gereken deliller (İK teyit eder). */
const DELIL_TANI = [
  [/\b(kamera\w*|video\w*|goruntu kayd\w*|cctv)/, 'kamera / görüntü kaydı'], [/\b(is emri\w*|is emr\w*)/, 'iş emri kaydı'],
  [/\b(pdks\w*|puantaj\w*|kart okut\w*)/, 'PDKS / puantaj kaydı'], [/\b(sistem kayd\w*|sistem\w* (log|kayit)\w*|dms\w*|ekran goruntu\w*)/, 'sistem kaydı'],
  [/\b(ekspertiz\w*|eksper\w*|hasar tespit\w*)/, 'ekspertiz / hasar tespit'], [/\b(fotograf\w*|resim\w*)/, 'fotoğraf'],
  [/\b(e posta\w*|eposta\w*|mail\w*|yazisma\w*|whatsapp\w*)/, 'e-posta / yazışma'], [/\b(fatura\w*|cari hesap\w*|ekstre\w*|dekont\w*|makbuz\w*)/, 'fatura / cari hesap kaydı'],
  [/\b(icra dosya\w*|haciz\w*|hacz\w*|yakalama serh\w*)/, 'icra / haciz evrakı'], [/\b(prosedur\w*|talimat\w*|yonerge\w*|genelge\w*)/, 'yazılı prosedür / talimat']
];
const DELIL_KONU = {
  'Devamsızlık (izinsiz işe gelmeme)': ['PDKS / puantaj kaydı', 'çalışana ulaşma denemesi (arama / mesaj kaydı)'],
  'İşe geç gelme / erken ayrılma': ['PDKS / puantaj kaydı', 'vardiya / çalışma saati çizelgesi'],
  'Görev ve talimatlara aykırı davranış': ['yazılı prosedür / talimat ve çalışana tebliğ kaydı', 'iş emri / sistem kaydı'],
  'Görevin ihmali veya özensiz yapılması': ['iş emri / sistem kaydı', 'görev tanımının çalışana tebliğ kaydı'],
  'İş sağlığı ve güvenliği kurallarına aykırılık': ['İSG eğitim kaydı ve talimatın tebliği', 'fotoğraf / kamera kaydı'],
  'Müşteriye karşı uygunsuz davranış': ['müşteri şikâyet kaydı (e-posta, form, çağrı kaydı)', 'tanık ya da kamera kaydı'],
  'İş arkadaşına karşı uygunsuz davranış': ['tanık beyanı', 'kamera kaydı (varsa)'],
  'Şirket varlığına zarar / kayıp': ['ekspertiz / hasar tespit raporu', 'fotoğraf', 'zarar tutarını gösteren belge (fatura / teklif)'],
  'Kılık kıyafet kurallarına aykırılık': ['kıyafet kurallarının çalışana tebliğ kaydı', 'fotoğraf (varsa)'],
  'İşyeri kurallarına aykırılık': ['ilgili kuralın yazılı metni ve tebliğ kaydı'],
  'Diğer': ['olayı gösteren kayıt ya da belge']
};
/** Bildirimde geçen ve dosyada teyit edilmesi gereken deliller */
export function delilDenetimi(t) {
  const o = (t && t.olay) || {}, k = katla([kendiMetni(t), ekBilgi(t, 'kayit'), ekBilgi(t, 'sonuc')].join(' ')), i = olayIsaretleri(t), sk = sonucKalemleri(t);
  const gecen = DELIL_TANI.filter((x) => x[0].test(k)).map((x) => x[1]);
  if (ekBilgi(t, 'kayit') && !gecen.length) gecen.push('müdürün bildirdiği kayıt / belge');
  const tanik = (o.taniklar || []).filter(Boolean).length;
  if (tanik) gecen.unshift(tanik + ' tanık');
  const gerekli = (DELIL_KONU[o.konu] || DELIL_KONU['Diğer']).slice();
  if (i.eylem.indexOf('tahsilat') >= 0) gerekli.push('tahsilat prosedürünün çalışana tebliğ kaydı', 'iş emri / fatura ve cari hesap ekstresi');
  if (sk.kalemler.some((x) => /hukuki süreç/.test(x))) gerekli.push('icra / haciz evrakı ve avukatlık / masraf belgeleri');
  if (!tanik && gerekli.indexOf('tanık beyanı') < 0) gerekli.push('tanık (olayı gören çalışan) ya da yerine geçen kayıt');
  return { gecen, teyit: gerekli.filter((x, j, a) => a.indexOf(x) === j) };
}
/** Yaptırım seviyesi önerisi (Sözlü uyarı / Yazılı ihtar / Kesin ve son ihtar / Geçerli fesih m.18 / Haklı fesih m.25-II) ve ölçülülük gerekçesi.
    Şirkette disiplin kurulu yok: ücret kesme cezası ÖNERİLMEZ. Karar İK'nındır; öneri savunma alındıktan sonra yeniden değerlendirilir. */
export function yaptirimAnalizi(t, onceki, bugun) {
  const o = (t && t.olay) || {}, i = olayIsaretleri(t), sk = sonucKalemleri(t), k = katla(o.aciklama);
  const tekrar = ayniKonuOnceki(t, onceki).length > 0 || ((o.onceki || {}).durum === 'yazili');
  const sozlu = (o.onceki || {}).durum === 'sozlu' || i.hatirlatma;
  /* kod: SONUC_KARARLARI karşılığı (Sonuçlandırma ekranında "önerilen" karar; 10.12.2026) */
  const kod = i.agir ? 'fesih' : tekrar ? 'son_ihtar' : 'yazili';
  let seviye, gerekce;
  if (i.agir) { seviye ='Haklı fesih (4857 m.25/II) değerlendirilebilir'; gerekce = 'Bildirilen fiil ağır nitelikte (küfür, hakaret, tehdit, fiili saldırı, alkol vb.). Fesih kararı ancak savunma alındıktan sonra ve öğrenmeden itibaren 6 iş günü içinde verilebilir. Fiil tanık / kayıtla ispatlanamıyorsa ya da karşılıklı tahrik varsa Yargıtay feshi haklı değil geçerli nedenle sınırlı görebilir; bu durumda ölçülü yaptırım kesin ve son ihtardır.'; }
  else if (o.konu === 'Devamsızlık (izinsiz işe gelmeme)') { seviye = tekrar ? 'Kesin ve son ihtar; m.25/II-g eşiğine ulaşıyorsa haklı fesih' : 'Yazılı ihtar; m.25/II-g eşiğine ulaşıyorsa haklı fesih'; gerekce = 'Devamsızlık ardı ardına iki iş günü, ayda iki kez tatil sonrası iş günü ya da ayda üç iş gününe ulaşıyorsa (mazeretsiz) haklı fesih nedenidir; eşiğin altında fesih orantısız sayılır. Mazeret iddiası belgeyle değerlendirilmelidir.'; }
  else if (tekrar) { seviye = 'Kesin ve son ihtar; aynı davranış sürerse haklı fesih (m.25/II-h)'; gerekce = 'Aynı konuda daha önce yazılı uyarı / savunma bulunduğundan görev çalışana hatırlatılmış sayılır. Tekrarında “hatırlatıldığı halde ısrar” (m.25/II-h) unsuru oluşur; Yargıtay hatırlatmanın yazılı ve ispatlanabilir olmasını arar.'; }
  else if (sk.zarar || sk.kalemler.length) { seviye = 'Yazılı ihtar (zarar ve kusurun ağırlığına göre geçerli fesih m.18 değerlendirilebilir)'; gerekce = 'İlk aykırılık olmakla birlikte Şirketin zarara uğradığı bildirilmektedir. Yargıtay ölçülülük ilkesi gereği tek seferlik ihmalde doğrudan fesih yerine yazılı ihtar önerilir; zarar büyük, kusur ağır ve güven ilişkisi sarsılmışsa m.18 geçerli fesih (bildirim süresi ve kıdem hakları saklı) değerlendirilebilir. Zararın tazmini (TBK m.400) yaptırımdan ayrı yürütülür; ücretten mahsup çalışanın rızası olmadan yapılamaz (TBK m.407/2).'; }
  else if (sozlu) { seviye = 'Yazılı ihtar'; gerekce = 'Daha önce sözlü olarak uyarıldığı bildirildiğinden kademeli disiplin gereği yazılı ihtar uygun düşer; sözlü uyarı ispat edilemeyebileceğinden yazılı ihtar tekrar halinde m.25/II-h altyapısını oluşturur.'; }
  else { seviye = 'Yazılı ihtar (ilk aykırılık)'; gerekce = 'İlk ve münferit aykırılıkta Yargıtay ölçülülük ve kademeli disiplin ilkesi gereği fesih son çaredir; yazılı ihtar görevi hatırlatır ve tekrarında m.25/II-h altyapısını oluşturur. Çok hafif ve tek seferlik hallerde sözlü uyarı yeterli görülebilir; ancak sözlü uyarı ispat edilemediğinden kayıt altına alınmalıdır.'; }
  const itiraz = [];
  if (/\b(isten cikar\w*|kovul\w*|kovun\w*|fesih\w*|feshed\w*|tazminatsiz\w*|cikisi (yapilsin|verilsin)\w*)/.test(k) && !i.agir && !tekrar)
    itiraz.push('Bildirimde işten çıkarma / fesih talebi geçiyor: somut olayda (ilk aykırılık, ağır fiil yok) doğrudan fesih ölçülülük ilkesine aykırı sayılabilir ve işe iade riski doğurur. Önce savunma alınmalı, sonuç yazılı ihtar olmalıdır; fesih ancak tekrar ya da ağır zarar / güven kaybı belgelenirse (m.18) değerlendirilebilir.');
  if (/\b(ucret\w* kes\w*|maas\w* kes\w*|yevmiye\w*|ceza kes\w*|maastan kes\w*)/.test(k))
    itiraz.push('Bildirimde ücret kesme talebi geçiyor: şirkette disiplin kurulu bulunmadığından ücret kesme cezası uygulanamaz; yaptırım uyarı ya da fesihtir. Zararın tazmini ayrı bir konudur ve ücretten mahsup çalışanın rızasını gerektirir (TBK m.407/2).');
  return { seviye, gerekce, itiraz, kod, kidem: kidemNotu(t, onceki, i.agir, bugun) };
}
/** İşe girişten değerlendirme gününe (varsayılan bugün) kıdem (ay) — giriş GG.AA.YYYY ya da ISO; bilinmiyorsa null.
    m.18'in 6 aylık eşiği fesih bildiriminin yapıldığı tarihte aranır (olay tarihinde değil). */
export function kidemAy(t, gun) {
  const g = girisTr(((t && t.calisan) || {}).giris), m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(g), o = gun || bugunIso();
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(o);
  if (!m || !n) return null;
  let ay = (+n[1] - +m[3]) * 12 + (+n[2] - +m[2]);
  if (+n[3] < +m[1]) ay--;
  return ay < 0 ? null : ay;
}
const kidemYazi = (ay) => (ay < 12 ? ay + ' ay' : Math.floor(ay / 12) + ' yıl' + (ay % 12 ? ' ' + (ay % 12) + ' ay' : ''));
/* 08.12.2026 hukuk talimatı (2. metin, madde 6): yaptırım önerisinde çalışanın kıdemi fiilin ağırlığıyla birlikte değerlendirilir */
function kidemNotu(t, onceki, agir, bugun) {
  const ay = kidemAy(t, bugun), o = (t && t.olay) || {};
  if (ay == null) return 'İşe giriş tarihi personel kaydında yok: kıdem (iş güvencesi, ölçülülük) değerlendirilemedi; personel kaydından tamamlanmalı.';
  const temiz = !(onceki || []).length && (!o.onceki || o.onceki.durum === 'yok');
  if (ay < 6) {
    const gm = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(girisTr(((t && t.calisan) || {}).giris)), dl = gm ? new Date(+gm[3], +gm[2] - 1 + 6, +gm[1]) : null;
    const dolum = dl ? String(dl.getDate()).padStart(2, '0') + '.' + String(dl.getMonth() + 1).padStart(2, '0') + '.' + dl.getFullYear() : '';
    return 'Kıdem bugün itibarıyla ' + kidemYazi(ay) + ' (6 aydan az): 4857 m.18 iş güvencesi kapsamı dışındadır; fesih için geçerli neden ispatı aranmaz. Ancak fesih kötü niyetli olmamalı (m.17/6), eşit davranma borcuna (m.5) ve ayrımcılık yasağına uygun olmalı; savunma ve belge düzeni yine korunmalıdır.'
      + (ay >= 4 && dolum ? ' 6 aylık kıdem ' + dolum + ' tarihinde doluyor: eşik fesih bildiriminin yapıldığı tarihte aranır; süreç bu tarihi aşarsa çalışan iş güvencesi kapsamına girer.' : '')
      + (ay < 2 ? ' İş sözleşmesinde deneme süresi (m.15, en çok 2 ay) kararlaştırılmışsa çalışan deneme süresi içinde olabilir: sözleşme kontrol edilmeli.' : '');
  }
  if (ay >= 60 && temiz) return 'Kıdem ' + kidemYazi(ay) + ' ve dosyada önceki savunma / uyarı yok: uzun ve temiz hizmet süresi Yargıtay ölçülülük değerlendirmesinde çalışan lehine dikkate alınır' + (agir ? '; fiil ağır olsa da feshin son çare olduğu ayrıca gerekçelendirilmelidir.' : '; ağır fiil bulunmadığından fesih yerine yazılı ihtar daha savunulabilir, fesih halinde işe iade riski yüksektir.');
  if (ay >= 60) return 'Kıdem ' + kidemYazi(ay) + ': uzun kıdem ölçülülükte çalışan lehine dikkate alınır; dosyadaki önceki kayıtlar kademeli disiplinin işletildiğini göstermelidir.';
  return 'Kıdem ' + kidemYazi(ay) + ': 4857 m.18 iş güvencesi kapsamındadır (otuz ve üzeri işçi, belirsiz süreli sözleşme); fesih ancak geçerli ya da haklı nedenle ve savunma alınarak yapılabilir.';
}
/* ---------------------------------------------------------------- EKSİK BİLGİ KALKANI (08.12.2026 hukuk talimatı, 2. metin, madde 3)
   Müdür talebi gönderirken kritik bilgi eksikse form TAMAMLANMAZ: eksikler "EKSİK BİLGİLER VE MÜDÜR İÇİN TAMAMLAMA LİSTESİ" olarak
   maddelenir; her madde yanıtlanır ya da "bu bilgi yok / bilinmiyor" diye açıkça işaretlenir (olay.yok). Kural / sonuç / kayıt
   yanıtları olay.ek'te durur (açıklamaya eklenmez: eylem tanıma bozulmasın). İK ekranında aynı liste (yanıtlanmamış ve "yok"
   denmemiş maddeler) gösterilir. Tanıma sezgiseldir: yanlış uyarı müdüre yalnız bir soru daha sordurur. */
export const KALKAN = [
  { k: 'saat', baslik: 'Olayın saati', soru: 'Olay saat kaçta oldu?', yok: 'Saat bilinmiyor' },
  { k: 'yer', baslik: 'Olayın yeri', soru: 'Olay tam olarak nerede oldu?', ornek: 'Ör. servis atölyesi 3 no’lu lift, showroom, kasa', yok: 'Belirli bir yer yok (ör. sistem üzerinden yapılan işlem)' },
  { k: 'ogrenme', baslik: 'Olayı öğrendiğiniz tarih', soru: 'Olayı ne zaman öğrendiniz? Haklı nedenle fesihte 6 iş günlük süre bu tarihten başlar.', yok: 'Olay günü öğrendim' },
  { k: 'kural', baslik: 'İhlal edilen kural / talimat', soru: 'Hangi kural, talimat, prosedür ya da görev tanımı maddesine aykırı davranıldı? Çalışana nasıl duyurulmuştu?', ornek: 'Ör. Tahsilat prosedürü: ödeme alınmadan araç teslim edilmez (01.10.2026 tarihli e-postayla duyuruldu).', yok: 'Yazılı bir kural / talimat yok' },
  { k: 'sonuc', baslik: 'Sonuç: hasar, tutar ya da etki', soru: 'Uygunsuzluğun sonucu ne oldu? Hasar / tahribat (parça, bölge), tutar, gecikme, müşteri etkisi …', ornek: 'Ör. Sağ ön çamurlukta çizik; onarım bedeli 4.250 TL. Araç teslimi bir gün gecikti.', yok: 'Somut bir sonuç / hasar yok ya da bilinmiyor' },
  { k: 'kayit', baslik: 'Kayıt / belge referansı', soru: 'Olayı gösteren kayıt ya da belge hangisi?', ornek: 'Ör. İş emri no 2026-00412; PDKS giriş kaydı 09:41; kamera kaydı; müşteri şikâyet e-postası.', yok: 'Kayıt / belge yok' },
  { k: 'tanik', baslik: 'Tanık', soru: 'Olayı kendi gözüyle gören biri var mı?', yok: 'Olayı gören tanık yok' }
];
export const KALKAN_ANAHTAR = KALKAN.map((x) => x.k);
const KURAL_KONU = ['Görev ve talimatlara aykırı davranış', 'Görevin ihmali veya özensiz yapılması', 'İş sağlığı ve güvenliği kurallarına aykırılık', 'İşyeri kurallarına aykırılık', 'Diğer'];
const SONUC_KONU = ['Şirket varlığına zarar / kayıp', 'Görevin ihmali veya özensiz yapılması', 'Görev ve talimatlara aykırı davranış', 'İş sağlığı ve güvenliği kurallarına aykırılık', 'Diğer'];
const KURAL_RE = /\b(prosedur\w*|talimat\w*|yonerge\w*|yonetmelik\w*|kural\w*|gorev tanim\w*|genelge\w*|politika\w*|sozlesme\w*|is guvenligi\w*|isg|kkd|mesai\w*|vardiya\w*|calisma saat\w*|yasak\w*|zorunlu\w*|usul\w*|standart\w*|kilavuz\w*|duyuru\w*|el kitab\w*|kontrol listesi\w*)/;
const ETKI_RE = /\b(hasar\w*|tahribat\w*|zarar\w*|kayip\w*|kayb\w*|kirild\w*|kirik\w*|cizil\w*|cizik\w*|gocuk\w*|bozul\w*|ariza\w*|gecik\w*|aksa\w*|beklet\w*|sikayet\w*|iptal\w*|iade\w*|yaralan\w*|tutar\w*|bedel\w*|maliyet\w*|masraf\w*|tahsil edileme\w*|kaza\w*|ramak kala\w*|tehlike\w*)/;
/** Müdür formundaki (taslak) ya da kayıtlı olay için eksik kritik bilgiler → KALKAN maddeleri.
    o: { bugun (ISO; İK ekranında talebin oluşturulduğu gün), calisan } */
export function eksikBilgiKalkani(olay, o = {}) {
  const ol = olay || {}, yok = Array.isArray(ol.yok) ? ol.yok : [], ek = ol.ek || {}, t = { olay: ol, calisan: o.calisan || {} };
  const ham = String(ol.aciklama || ''), k = katla(ham), i = olayIsaretleri(t), bugun = o.bugun || bugunIso();
  const dolu = bilgiDolu, adVar = (s) => String(s || '').trim().length >= 2;
  const out = [], iste = (a) => { if (yok.indexOf(a) < 0) out.push(KALKAN.find((x) => x.k === a)); };
  if (!ol.saat && !i.saat) iste('saat');
  if (!yerTemiz(ol.yer)) iste('yer');
  const ig = /^\d{4}-\d{2}-\d{2}$/.test(ol.tarih || '') && ol.tarih <= bugun ? isGunuFarki(ol.tarih, bugun) : null;
  if (ig != null && ig >= 2 && !ol.ogrenme) iste('ogrenme');
  if (KURAL_KONU.indexOf(ol.konu) >= 0 && !KURAL_RE.test(k) && !dolu(ek.kural)) iste('kural');
  const sk = sonucKalemleri(t);
  if ((SONUC_KONU.indexOf(ol.konu) >= 0 || i.eylem.indexOf('hasar') >= 0) && !dolu(ek.sonuc) && !sk.tutar && !sk.kalemler.length
    && (ol.konu === 'Şirket varlığına zarar / kayıp' || !ETKI_RE.test(k))) iste('sonuc');
  if (!DELIL_TANI.some((x) => x[0].test(k)) && !kayitNolari(ham).length && !dolu(ek.kayit)) iste('kayit');
  if (!(ol.taniklar || []).filter(adVar).length) iste('tanik');
  return out;
}
/** Kronoloji, tekrar ve veri tutarlılığı (08.12.2026 hukuk talimatı, 2. metin, madde 5) */
export function kronolojiDenetimi(t, onceki, bugun) {
  const o = (t && t.olay) || {}, b = bilgi(t), olayIso = o.tarih || '', og = o.ogrenme || '', l = [];
  bugun = bugun || bugunIso(); onceki = onceki || [];
  if (og && olayIso && og < olayIso) l.push('Öğrenme tarihi (' + tarihTr(og) + ') olay tarihinden (' + tarihTr(olayIso) + ') önce görünüyor: tarihler müdürden netleştirilmeli.');
  if (og && og > bugun) l.push('Öğrenme tarihi (' + tarihTr(og) + ') ileri bir tarih: düzeltilmeli.');
  const ayniGun = onceki.filter((x) => x.tarih && x.tarih === olayIso);
  if (ayniGun.length) l.push('Arşivde aynı olay tarihli (' + tarihTr(olayIso) + ') önceki savunma talebi var (' + ayniGun.map((x) => (x.no ? x.no + ' ' : '') + '“' + x.konu + '”').join('; ') + '): aynı olay için mükerrer talep olabilir; ayrı bir fiilse anlatımda ayrım netleştirilmeli. Aynı gün yaşanan olaylar birbirinin “tekrarı” sayılmaz.');
  const tekrarIddia = /\b(daha once|tekrar\w*|yine|defalarca|ikinci kez|ucuncu kez|bir kez daha|ayni (hata|davranis|olay)\w*)/.test(katla(b.aciklama));
  if (tekrarIddia && (!b.onceki || b.onceki.durum === 'yok') && !onceki.length) l.push('Anlatımda tekrar / önceki uyarı ifadesi var, ancak “daha önce benzer durum yaşanmadı” seçilmiş ve arşivde önceki savunma yok: çelişki müdürden netleştirilmeli; belgelenmeyen tekrar iddiası belgeye yazılmaz.');
  if (b.onceki && b.onceki.durum === 'yazili' && !onceki.length) l.push('Müdür daha önce yazılı uyarı yapıldığını bildirdi, ancak portal arşivinde önceki savunma / uyarı yok: tarihli ve imzalı belge dosyaya eklenmeli; belgelenmeden “hatırlatıldığı halde ısrar” (m.25/II-h) kurgusu kurulamaz.');
  (String((b.onceki || {}).not || '').match(/\b\d{1,2}[./]\d{1,2}[./]\d{4}\b/g) || []).forEach((x) => {
    const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(girisTr(x)), iso = m ? m[3] + '-' + m[2] + '-' + m[1] : '';
    if (iso && olayIso && iso >= olayIso) l.push('Önceki durum notundaki tarih (' + tarihTr(iso) + ') ' + (iso === olayIso ? 'olay tarihiyle aynı gün' : 'olay tarihinden sonra') + ': önceki uyarı olaydan önce olmalıdır; kronoloji müdürden netleştirilmeli.');
  });
  const yerHam = String(o.yer || '').trim();
  if (yerHam && !b.yer) l.push('Olay yeri alanında test / anlamsız değer var (“' + yerHam.slice(0, 30) + '”): belgelere taşınmadı; gerçek yer müdürden alınmalı.');
  return l;
}
/** Yönetici ve İK Hukuki Değerlendirme Notu (eski adıyla İK Kontrol ve Hukuki Değerlendirme Notu) + Düzeltme ve Onay Kontrol Listesi.
    o: { asama:'savunma'|'uyari', uyariTur, bugun (ISO), sure } */
export function kontrolNotu(t, o = {}) {
  const b = bilgi(t), asama = o.asama === 'uyari' ? 'uyari' : 'savunma', bugun = o.bugun || bugunIso();
  const onceki = o.onceki || [], ayni = ayniKonuOnceki(t, onceki), engeller = isArkadasiEksik(t);
  const olayIso = (t.olay || {}).tarih || '';
  /* 08.12.2026 (2. metin): müdür öğrenme tarihini bildirdiyse süre ondan hesaplanır (olay tarihinden önce olamaz) */
  const ogr = (t.olay || {}).ogrenme || '', ogrIso = ogr && ogr >= olayIso && ogr <= bugun ? ogr : '';
  const esasIso = ogrIso || olayIso;
  const ig = isGunuFarki(esasIso, bugun);
  const takvim = (() => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(olayIso); if (!m) return null; const a = new Date(+m[1], +m[2] - 1, +m[3]), z = new Date(bugun + 'T00:00:00'); return Math.round((z - a) / 864e5); })();
  const imtina = !!(t.kapanis && t.kapanis.tur === 'imtina');
  const form = asama === 'savunma'
    ? { ad: 'Savunma Talebi', gerekce: 'Davranış nedeniyle uyarı ya da fesih gündeme gelebileceğinden önce çalışanın yazılı savunması alınır (4857 m.19; savunma alınmadan tek taraflı yaptırım / fesih kurgusuna geçilmez). Şirkette disiplin kurulu bulunmadığından ücrete yönelik disiplin yaptırımı uygulanmaz; yaptırım uyarı ya da fesihtir. Uyarı Bildirimi, savunma alındıktan ya da süre dolduktan sonra İK kararıyla hazırlanır.' }
    : { ad: 'Uyarı Bildirimi', gerekce: (imtina ? 'Çalışan savunma vermekten imtina etti (tutanakla); ' : 'Çalışanın yazılı savunması alındı; ') + 'İK savunmayı değerlendirip fesih yerine uyarı yaptırımına karar verirse (orantılılık / kademeli disiplin) Uyarı Bildirimi tebliğ edilir. Seçilen tür: ' + uyariTurAdi(o.uyariTur || uyariTuruVarsayilan(t, onceki)) + '.' };
  const dayanak = (DAYANAK[b.konu] || DAYANAK['Diğer']).slice();
  if (ayni.length) dayanak.push('Dosyada aynı konuda önceki savunma var (' + ayni.map((x) => tarihTr(x.tarih)).join(', ') + '): görev ve kurallar yazılı olarak hatırlatılmış sayılır; tekrarında 4857 m.25/II-h “görevleri kendisine hatırlatıldığı halde yapmamakta ısrar etmesi” haklı fesih nedeni gündeme gelir. Uyarı bildirimi bu kapsamda (ısrar) düzenlenmelidir.');
  dayanak.push('Yerleşik Yargıtay uygulaması: fesih son çare olmalı (orantılılık, kademeli disiplin); davranış nedeniyle fesihten önce savunma alınmalı; tutanak olay anında, tanık imzasıyla düzenlenmeli ve olay soyut değil somut anlatılmalı.');
  const riskler = [], eksikler = [];
  engeller.forEach((x) => eksikler.push(x + ' (eksikken talep onaylanamaz)'));
  if (onceki.length) riskler.push('Arşiv: çalışanın önceki savunmaları — ' + onceki.map((x) => tarihTr(x.tarih) + ' “' + x.konu + '” (' + (x.no || '') + ')').join('; ') + '.');
  if (b.onceki && b.onceki.durum && b.onceki.durum !== 'yok') riskler.push('Müdürün bilgi notu (önceki benzer durum, ' + oncekiDurumAdi(b.onceki.durum) + '): ' + String(b.onceki.not || '').slice(0, 300));
  /* SÜRE UYARISI (08.12.2026 hukuk talimatı: notun en başında): m.26 kritik son tarih, olay tarihi esas alınarak */
  let sure = '';
  if (ig != null) {
    const son = isGunuEkle(esasIso, 6), kalan = 6 - ig;
    sure = 'SÜRE UYARISI (4857 m.26): Haklı nedenle fesih (m.25/II) için 6 iş günlük hak düşürücü süre, olayın işverence ÖĞRENİLDİĞİ tarihten başlar. '
      + (ogrIso && ogrIso !== olayIso ? 'Müdürün bildirdiği öğrenme tarihi (' + tarihTr(ogrIso) + ') esas alındığında' : ogrIso ? 'Müdür olayı olay günü (' + tarihTr(olayIso) + ') öğrendiğini bildirdi; buna göre' : 'Olay tarihi (' + tarihTr(olayIso) + ') esas alınırsa') + ' kritik son tarih ' + tarihTr(son)
      + (kalan > 0 ? ': bugün itibarıyla kalan ' + kalan + ' iş günü.' : kalan === 0 ? ': süre BUGÜN doluyor.' : ': süre DOLMUŞ görünüyor (' + (-kalan) + ' iş günü geçti).')
      + (ogrIso ? ' Öğrenme tarihi müdür beyanıdır; e-posta, tutanak gibi bir kayıtla teyit edin.' : ' Olay sonradan öğrenildiyse öğrenme tarihini teyit edip yeniden hesaplayın.') + ' Süre geçtiyse haklı fesih yolu kapanır; geçerli fesih (m.18) ve uyarı için bu süre aranmaz.'
      + (takvim != null && takvim > 365 ? ' Fiilin üzerinden bir yıldan fazla geçti: bir yıllık üst süre de dolmuş olabilir (işçinin maddi çıkar sağladığı hal hariç).' : '')
      + ' (Hesap Pazar hariçtir; resmî tatiller sayılmadı.)';
    if (ig >= 4) riskler.push((ogrIso ? 'Öğrenme' : 'Olay') + ' tarihinden bu yana ' + ig + ' iş günü geçti: haklı nedenle fesih düşünülüyorsa öğrenme tarihini hemen teyit edin (bkz. süre uyarısı).');
  }
  /* müdürün "bu bilgi yok / bilinmiyor" beyanları (eksik bilgi listesi) */
  const yokL = (((t.olay || {}).yok) || []).filter((x) => x !== 'ogrenme').map((x) => (KALKAN.find((y) => y.k === x) || {}).baslik).filter(Boolean);
  if (yokL.length) riskler.push('Müdür şu bilgilerin bulunmadığını / bilinmediğini beyan etti: ' + yokL.join('; ') + '. İspat ve ölçülülük değerlendirmesinde dikkate alın'
    + (yokMu(t, 'kural') ? '; yazılı kural / talimat yoksa “talimata aykırılık” ve m.25/II-h kurgusu zayıflar, yazılı ihtar daha uygundur' : '')
    + (yokMu(t, 'kayit') && yokMu(t, 'tanik') ? '; tanık da kayıt da yok: fiil ispat edilemeyebilir, olay tespit tutanağı olay anında ve imzalı düzenlenmeli' : '') + '.');
  if (ekBilgi(t, 'kural').length > 160) riskler.push('Müdürün bildirdiği kural / talimat açıklaması uzun olduğu için yalnız olay tespit tutanağına yazıldı; savunma talebine kuralın kısa adını elle ekleyin.');
  if (!(t.olay || {}).taniklar || !(t.olay || {}).taniklar.filter(Boolean).length) riskler.push('Tanık bildirilmedi: ispat için olay tespit tutanağı ve varsa kayıt (PDKS, iş emri, sistem kaydı vb.) teyit edilmeli. Girdide olmayan delil (kamera kaydı, zarar tutarı, yaralanma, ticari itibar) belgeye yazılmaz.');
  if (b.aciklama.length < 80) riskler.push('Olay açıklaması kısa: fiil somut değilse (ne, ne zaman, nerede, hangi kurala aykırı) müdürden ayrıntı isteyin.');
  const yz = olayYorumu(t);
  if (!yz.tanindi && !yz.baskasi) riskler.push('Otomatik hukuki yorum açıklamada belirgin bir eylem tanıyamadı: savunma talebinde tespit edilen uygunsuz durum somut yazılmadıkça belge onaylanamaz (olay paragrafındaki teyit işareti). Paragrafı düzenleyin ya da müdürden somut anlatım isteyin.');
  /* 15.12.2026 (gerçek talep): olay yalnız genel ifadelerle yazıldıysa İK uyarılır (belge kilitlenmez); araç olayını başka biri yaptıysa
     olay paragrafı teyit işaretiyle bırakılır ve İK uyarılır */
  if (yz.genelKaldi) riskler.push('Olay paragrafı yalnız genel ifadelerle kuruldu (ör. “görevin özensiz yapılması”, “Şirket varlığının zarar görmesi”): çalışan neye savunma vereceğini somut olarak bilmelidir (4857 m.19). Ne yapıldığını (hangi işlem, araç / parça / kayıt), nerede ve nasıl olduğunu paragrafa ekleyin ya da müdürden somut anlatım isteyin.');
  /* 17.12.2026: olay müdürün anlatımından otomatik tespit diline çevrildi — İK olguları ve isnadı gözle kontrol eder */
  if (yz.ozet) riskler.push('Olay paragrafı müdürün anlatımından tespit diline çevrilerek yazıldı (“… bildirilmiştir”; tutanakta “… tespit edilmiştir”; müdürün cümlesi aynen girmez, kanıt / şikâyet / sonuç cümleleri kendi paragraflarında). Göndermeden önce kontrol edin: tutar, tarih, kişi ve araç bilgileri anlatımla birebir mi; anlatılan her eylem gerçekten bu çalışana mı ait; ' + (yz.isaret.eylem.length ? 'nitelendirme (dayanak) olaya uyuyor mu.' : 'olay türü otomatik sınıflandırılamadığından nitelendirme konu seçimine (“' + (b.konu || 'Diğer') + '”) göre yazıldı — olaya uymuyorsa konuyu ya da hukuki yorum seçeneğini değiştirin.'));
  if (!yz.baskasi && (yz.isaret.eylem.indexOf('menfaat') >= 0 || yz.isaret.eylem.indexOf('sahte') >= 0)) {
    /* konuya göre gelen "tekrarında m.25/II-h ya da m.18" satırları bu olayda yanıltıcıdır: dayanak tek seferde m.25/II-e */
    for (let i = dayanak.length - 1; i >= 0; i--) if (/25\/II-h|\bm\.18\b|^Tekrarında/.test(dayanak[i])) dayanak.splice(i, 1);
    if (!dayanak.some((x) => /TBK m\.396/.test(x))) dayanak.push('6098 TBK m.396 (özen ve sadakat borcu).');
    dayanak.push('4857 m.25/II-e: işverenin güvenini kötüye kullanma, doğruluk ve bağlılığa uymayan davranış (görevle bağlantılı kişisel menfaat, belgede sahtecilik). Yerleşik Yargıtay uygulamasında zararın miktarı belirleyici değildir; güvenin sarsılması yeterlidir. Tek seferde bile haklı neden olabildiğinden uyarı yerine fesih de değerlendirilebilir.');
    riskler.push('Görevle bağlantılı menfaat / sahtecilik anlatılıyor: dayanak 4857 m.25/II-e (doğruluk ve bağlılık), uyarı türü de buna göre önerildi. Haklı fesih düşünülüyorsa m.26’daki 6 iş günlük süre olayın öğrenildiği tarihten işler; işçinin maddi çıkar sağladığı bu halde bir yıllık üst süre uygulanmaz. İddiayı belgeleyen kayıtları (dekont / hesap hareketi, kapora makbuzu, satış faturası ve sözleşmesi, müşteri beyanı) dosyaya ekleyin; suç teşkil edebilecek bir eylem varsa şikâyet hakkını hukuk danışmanıyla ayrıca değerlendirin.');
  }
  const ba = yz.baskasiAktor;
  if (yz.baskasi && ba) riskler.push('Açıklamaya göre araç olayını ' + ba.yalin + ' gerçekleştirdi; çalışanın ' + ba.ile + ' bağı (ör. ' + ba.ad + ' gözetiminden sorumlu olduğu) açıklamada yazılı değil ve unvanı yönetici unvanı değil: ' + ba.ad + ' eylemi çalışana yüklenmedi, olay paragrafı teyit işaretiyle bırakıldı. Bağı müdürden netleştirip paragrafı yazın; çalışan yöneticiyse personel kaydındaki unvanını düzeltin (müdür, şef, direktör, amir, formen unvanlarında yönetim, gözetim ve denetim yükümlülüğü kendiliğinden yazılır).');
  else if (yz.baskasi) riskler.push('Açıklamaya göre araç olayını başka biri (stajyer / çırak / öğrenci, müşteri ya da başka bir çalışan) gerçekleştirmiş görünüyor ya da eylemin kime ait olduğu netleşmiyor: yanlış kişiye isnat olmaması için savunma talebinde eylem çalışana yüklenmedi, olay paragrafı teyit işaretiyle bırakıldı. Çalışanın bu olaydaki kendi eylemini ya da sorumluluğunu (ör. stajyerin gözetiminden sorumluysa gözetim ve denetim görevi) müdürden netleştirip paragrafı yazın.');
  if (yz.arac && yz.arac.yonetim) riskler.push('Olayı ' + yz.arac.aktor + ' gerçekleştirdi: savunma talebinde eylem çalışana YÜKLENMEDİ; açıklama çalışanın kendi gözetim görevini ayrıca yazmadığından yönetici unvanı esas alınarak yalnız yönetim, gözetim ve denetim yükümlülüğü isnat edildi (' + yz.arac.aktorAd + ' adı ve başka çalışanların adı / kusuru belgeye yazılmaz). Çalışanın ' + yz.arac.aktor + (yz.arac.sorumluBaska ? ' ve ' + yz.arac.aktorAbl + ' sorumlu ' + yz.arac.sorumluBaska : '') + ' üzerindeki yönetim sorumluluğunu gösteren görev tanımı / organizasyon kaydı dosyaya eklenmeli; somut ihmal (denetim eksikliği, önleyici tedbir alınmaması, talimatın birime tebliğ edilmemesi) müdürden teyit edilmeli. Unvan personel kaydından alınır: güncel değilse İK Sistemi’nde düzeltin.');
  else if (yz.arac && yz.arac.gozetim) riskler.push('Olayı ' + yz.arac.aktor + ' gerçekleştirdi: savunma talebinde eylem çalışana YÜKLENMEDİ, çalışana yalnız gözetim ve denetim yükümlülüğü isnat edildi (' + yz.arac.aktorAd + ' adı belgeye yazılmaz). Çalışanın olay anında ' + yz.arac.aktorAbl + ' sorumlu olduğunu gösteren görevlendirme kaydı dosyaya eklenmeli.');
  if (yz.arac) riskler.push('Araç olayının ayrıntıları (plaka, araç sahibi, yer, çarpılan araç / engel, tutar) açıklamadan alındı: belgedeki bilgileri iş emri, ekspertiz ve kamera kaydıyla birebir doğrulayın.');
  /* 16.12.2026 kullanıcı kuralı: 6331 değerlendirmesinin sonucu her talepte (var: ihlal edilen yükümlülükler + İSG eğitim kaydı; yok;
     olay kime ait netleşmedi) */
  riskler.push(isgNotu(yz.isgD));
  /* düzenlemenin çalışana tebliğ edilmediği anlatılıyorsa: çalışan kuralı bilmediğini savunabilir */
  if (cumleler(b.aciklama).some((c) => /\b(teblig|tebellug)\w*( \S+){0,8} (ulastirilma\w*|ulasma(di|mis)\w*|iletilme\w*|yapilma(di|mis)\w*|edilme(di|mis)\w*|alinma(di|mis)\w*|imzalatilma\w*|imzalanma\w*|bulunma(makta|di|mis)\w*|yok\w*)|\b(talimat|prosedur|yonetmeli|yonerge)\w*( \S+){0,6} (imzalatilma\w*|teblig edilme\w*|ulastirilma\w*|iletilme\w*)/.test(katla(c))))
    riskler.push('Açıklamaya göre ilgili düzenleme çalışana tebliğ edilmemiş / tebliğ evrakı imzalatılmamış: çalışan düzenlemeyi bilmediğini savunabilir. İmzalı tebliğ evrakını (ya da eğitim / duyuru kaydını) temin edin; temin edilemezse talimata aykırılık yerine genel gözetim ve özen yükümlülüğüne dayanın (fesih yönelimli B seçeneğini dikkatli kullanın).');
  if (yz.sonuc && (yz.sonuc.tutar || yz.sonuc.kalemler.some((x) => /hukuki süreç|ek maliyet/.test(x))))
    riskler.push('Savunma talebinde uygunsuzluğun sonuçları yazıldı' + (yz.sonuc.tutar ? ' (tutar: ' + yz.sonuc.tutar + ')' : '') + ': tutar, tarih ve hukuki işlemler (icra / haciz evrakı, avukatlık ve masraf belgeleri, cari hesap kaydı) dosyaya eklenmeli ve belgedeki bilgilerle birebir doğrulanmalıdır.');
  /* fiili / planlanan ayrımı (2. metin, madde 4) */
  if (yz.sonuc && yz.sonuc.planli && yz.sonuc.planli.length) riskler.push('Bildirimde henüz gerçekleşmemiş (planlanan / muhtemel) işlem var; belgede gerçekleşmiş gibi değil “gündeme gelen / doğması muhtemel” diliyle yazıldı: ' + yz.sonuc.planli.join('; ') + '. İşlem gerçekleşince evrakla teyit edip metni güncelleyin.');
  /* hasar / tahribat / etki bilgisi eksikse netleştirilecek husus (08.12.2026 hukuk talimatı, zorunlu kural 3) */
  const hasarBeklenir = ['Şirket varlığına zarar / kayıp', 'İş sağlığı ve güvenliği kurallarına aykırılık', 'Görevin ihmali veya özensiz yapılması'].indexOf(b.konu) >= 0 || yz.isaret.eylem.indexOf('hasar') >= 0;
  if (hasarBeklenir && !yz.sonuc.kalemler.length && !yz.sonuc.tutar && !yokMu(t, 'sonuc'))
    eksikler.push('Uygunsuzluğun yol açtığı hasar / tahribat / mali kayıp ya da etki (varsa tutar, iş emri / kayıt no, parça / bölge bilgisi) — bildirimde yok ya da belirsiz, müdürden netleştirilmeli');
  /* üslup: suçlayıcı / varsayımsal sıfat (olay tespit tutanağına müdürün anlatımı girer) */
  const sifat = (katla(b.aciklama).match(/\b(kasten|kasitli\w*|bile bile|sorumsuz\w*|ahlaksiz\w*|umursamaz\w*|tembel\w*|yalanci\w*|beceriksiz\w*|kotu niyet\w*|art niyet\w*)/g) || []);
  if (sifat.length) riskler.push('Müdürün anlatımında suçlayıcı / varsayımsal ifade var (' + sifat.slice(0, 3).map((x) => x.trim()).join(', ') + '): olay tespit tutanağında somut fiil, tarih / saat ve kayıt bilgisiyle değiştirin (çalışanın sarf ettiği sözse tırnak içinde bırakın). Savunma talebine aktarılmaz.');
  if (b.konu === 'Devamsızlık (izinsiz işe gelmeme)') riskler.push('Devamsızlık gün sayısını ve tarihlerini teyit edin: tek günlük devamsızlık m.25/II-g eşiğini tek başına karşılamaz.');
  if (asama === 'uyari' && !imtina) riskler.push('Uyarı bildiriminde çalışanın savunmadaki beyanı doğru ve kısa özetlenmeli; savunma belgesi talebe yüklü olmalı.');
  riskler.push('Tebliğ sırasında çalışan imzadan / tebellüğden imtina ederse bu durum AYNI ANDA, en az iki şahit huzurunda imtina tutanağıyla tespit edilmeli (4857 m.109 yazılı bildirim).');
  if (!b.giris) eksikler.push('İşe giriş tarihi (personel kaydında yok)');
  if (!b.unvan) eksikler.push('Unvan / görev');
  if (b.konu === 'İşe geç gelme / erken ayrılma' && asama === 'savunma') eksikler.push('İlgili gündeki mesai başlangıç / bitiş saati' + (b.saat ? '' : ' ve işyerine geliş / ayrılış saati'));
  if (!b.yer && !yokMu(t, 'yer')) eksikler.push('Olay yeri');
  if (!b.onceki) eksikler.push('Daha önce benzer bir durum yaşanıp yaşanmadığı (müdürün bilgi notu)');
  /* Kontrol listesi: her maddenin karşılığı müdürden istenecek eksik bilgi ifadesi (null = yalnız İK'nın kontrolü, müdüre gitmez) */
  const maddeler = [
    ['Çalışanın adı, unvanı ve işe giriş tarihi personel kaydıyla aynı.', 'Çalışanın unvanı / işe giriş tarihi bilgisi eksik ya da hatalıdır.'],
    ['Olay tarihi, saati ve yeri müdürün bildirimiyle aynı.', 'Olayın saati ve yeri bilgisi eksiktir.'],
    ['Belgedeki tüm “[… TEYİDİ GEREKLİ …]” işaretleri dolduruldu (kalırsa onay / PDF düğmesi çalışmaz).', null],
    ['Fiil somut ve tek: ne, ne zaman, nerede, hangi kurala / talimata aykırı.', 'Olayın somut anlatımı (ne oldu, nerede, hangi kurala / talimata aykırı) bilgisi eksiktir.'],
    ['Uygunsuzluğun sonucu (hasar, tahribat, mali kayıp, müşteri / marka etkisi, İSG / operasyonel aksaklık) — varsa tutar ve iş emri / kayıt no — savunma talebinde yazılı.', 'Uygunsuzluğun yol açtığı hasar, tahribat, mali kayıp ya da etki bilgisi (varsa tutar, iş emri / kayıt no, parça / bölge bilgisi) eksiktir.'],
    ['Girdide olmayan kalıp ifade yok (kamera kaydı, zarar tutarı, yaralanma, ticari itibar).', null],
    asama === 'savunma' ? ['Savunma süresi (' + Math.min(7, Math.max(1, +o.sure || SURE_VARSAYILAN)) + ' iş günü) yazıda açıkça yazılı.', null] : ['Uyarı türü (dayanak maddesi) fiille orantılı ve isabetli; aşırı iddialı madde atfı yok.', null],
    asama === 'uyari' ? [(imtina ? 'İmtina tutanağı dosyada.' : 'Çalışanın savunmadaki beyanı doğru özetlendi.'), null] : ['Haklı fesih düşünülüyorsa 6 iş günlük süre (m.26) kontrol edildi.', 'Olayın öğrenildiği tarih bilgisi eksiktir.'],
    ['Tanık varsa her tanık için “Tanık Beyanı” sayfası tutanak PDF’inde; tanık yoksa delil (kayıt, tutanak) teyit edildi.', 'Olayın tanıkları ya da delili (PDKS, iş emri, sistem kaydı) bilgisi eksiktir.'],
    ['Daha önce benzer bir durum yaşanıp yaşanmadığı (müdürün bilgi notu) ve arşivdeki önceki savunmalar kontrol edildi.', 'Daha önce benzer bir durum yaşanıp yaşanmadığı (sözlü uyarı dahil) bilgisi eksiktir.'],
    ['PDF’te m.109 tebliğ tutanağı (Tebliğ Alan / Tebliğ Eden / Şahit) var.', null],
    ['Özel nitelikli kişisel veri (sağlık, din, sendika vb.) yok.', null]
  ];
  if (b.konu === KONU_IS_ARKADASI) maddeler.splice(2, 0, ['Olayın tarafı (ilgili çalışan) ve 2. şahsı yazılı; olayın karşılıklı olup olmadığı netleşti (karşılıklıysa iki taraftan da savunma).', 'Olayın 2. şahsının (iş arkadaşının) adı soyadı ve olayın tek taraflı mı karşılıklı mı gerçekleştiği bilgisi eksiktir.']);
  /* eksik bilgi kalkanı (müdür formundaki listeyle aynı; referans gün talebin oluşturulduğu gün) + kronoloji / tutarlılık */
  const tamamlama = eksikBilgiKalkani(t.olay, { bugun: gunIso(t.olusturma) || bugun, calisan: t.calisan });
  return { form, dayanak, riskler, eksikler, liste: maddeler.map((m) => m[0]), listeEksik: maddeler.map((m) => m[1]), engeller,
    sure, delil: delilDenetimi(t), yaptirim: yaptirimAnalizi(t, onceki, bugun), tamamlama, kronoloji: kronolojiDenetimi(t, onceki, bugun) };
}
/** İK'nın müdürden isteyeceği eksik bilgiler (ön seçim): kontrol listesinde işaretlenmemiş maddeler + belgedeki teyit işaretleri +
    iş arkadaşı olayında taraflar / karşılıklılık. Her madde "… bilgisi eksiktir." biçiminde. */
export function revizeEksikleri(not, isaretsizIdx, belgeler) {
  const l = [];
  const ekle = (s) => { if (s && l.indexOf(s) < 0) l.push(s); };
  (not.engeller || []).forEach((x) => ekle(x + ' bilgisi eksiktir.'));
  (not.tamamlama || []).forEach((x) => ekle(x.baslik + ' bilgisi eksiktir.'));   /* eksik bilgi kalkanı (08.12.2026) */
  (isaretsizIdx || []).forEach((i) => ekle((not.listeEksik || [])[i]));
  (belgeler || []).forEach((d) => teyitEksikleri(d).forEach((x) => ekle(x.replace(/^\[[^:]*:\s*/, '').replace(/\]$/, '').replace(/^./, (c) => c.toLocaleUpperCase('tr')) + ' bilgisi eksiktir.')));
  return l.slice(0, 15);
}
/** Metindeki kişi adlarını rol adıyla değiştirir (çalışan, olayın 2. şahsı, tanık, yönetici). Tam sözcük, Türkçe büyük/küçük yazım
    biçimleriyle. İK görüşü müdüre VE direktöre gittiği için varsayılan görüş metninde kişi adı bırakılmaz (27.11.2026 denetim). */
export function adlariMaskele(s, t) {
  const o = (t && t.olay) || {}, tan = (o.taniklar || []).filter(Boolean);
  const adlar = [[(t && t.calisan || {}).ad, 'ilgili çalışan'], [String(o.karsiTaraf || '').replace(/\s*\([^()]*\)\s*$/, ''), 'olayın 2. şahsı'], [(t && t.mudur || {}).ad, 'yönetici']]
    .concat(tan.map((a) => [a, 'tanık'])).filter((x) => x[0] && String(x[0]).trim().length > 2);
  const kacis = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return adlar.reduce((m, [a, rolAd]) => {
    const ham = String(a).replace(/\s+/g, ' ').trim();
    return [ham, adGoster(ham), trUst(ham), ham.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase()].reduce((mm, v) => (v ? mm.replace(new RegExp('(?<![\\p{L}\\p{N}])' + kacis(v) + '(?![\\p{L}\\p{N}])', 'gu'), rolAd) : mm), m);
  }, String(s == null ? '' : s));
}
/** İK Görüş ve Değerlendirmesi (müdüre ve direktöre e-postayla giden bilgilendirme notu): Hukuki dayanak ve Yargıtay yaklaşımı +
    Hukukçu emsal kararları. t verilirse kişi adları rol adıyla değiştirilir (adlariMaskele). */
export function ikGorusMetni(not, hukukcu, t) {
  const d = (hukukcu && hukukcu.degerlendirme) || {};
  const sat = ['Hukuki dayanak ve Yargıtay yaklaşımı:'].concat((Array.isArray(d.dayanak) && d.dayanak.length ? d.dayanak : not.dayanak).map((x) => '• ' + x));
  const em = Array.isArray(d.emsal) ? d.emsal : [];
  if (em.length) { sat.push('', 'Benzer örnek Yargıtay kararları:'); em.forEach((e) => sat.push('• ' + (e.baslik || '') + ': ' + (e.ozet || ''))); }
  /* 08.12.2026 hukuk talimatı: yaptırım seviyesi (ölçülülük) ve yöneticinin talebine itiraz — yöneticiye de gider */
  const y = not.yaptirim;
  if (y && y.seviye) { sat.push('', 'Ön yaptırım değerlendirmesi (savunma alındıktan sonra yeniden değerlendirilir):', '• ' + y.seviye + ': ' + y.gerekce); (y.itiraz || []).forEach((x) => sat.push('• ' + x)); if (y.kidem && !/^İşe giriş tarihi/.test(y.kidem)) sat.push('• ' + y.kidem); }
  const metin = sat.join('\n');
  return (t ? adlariMaskele(metin, t) : metin).replace(/[<>]/g, '').slice(0, 4000);
}

export function belgeGecerli(d) {
  return !!(d && typeof d.baslik === 'string' && Array.isArray(d.paragraflar) && d.paragraflar.length >= 1 && d.paragraflar.length <= SINIR.paragrafSay
    && d.paragraflar.every((p) => typeof p === 'string' && p.length <= SINIR.paragraf) && Array.isArray(d.ust) && Array.isArray(d.imzalar)
    && (d.antet == null || Array.isArray(d.antet)) && (d.muhatap == null || Array.isArray(d.muhatap)));
}
const tekSatir = (s, n) => temiz(String(s == null ? '' : s).replace(/\s*\n\s*/g, ' '), n);
/** Üst bilgi satırı: şablon/Hukukçu [etiket, değer] dizisi yazar; Firestore'da { e, d } nesnesi durur (Firestore dizi içinde
    dizi kabul etmez — 26.11.2026 hatası). Ekran ve PDF iki biçimi de bununla okur. */
export const ustSatir = (r) => (Array.isArray(r) ? [r[0], r[1]] : [r && r.e, r && r.d]);
/** Firestore'a yazılacak belge (temizlenmiş, sınırlı; üst bilgi satırları { e, d } nesnesi) */
export function belgeTemizle(d) {
  const o = {
    baslik: temiz(d.baslik, 80),
    ust: (d.ust || []).slice(0, 8).map((r) => { const s = ustSatir(r); return { e: tekSatir(s[0], 40), d: tekSatir(s[1], 200) }; }),
    paragraflar: (d.paragraflar || []).slice(0, SINIR.paragrafSay).map((p) => Array.from(String(p == null ? '' : p).replace(/[<>]/g, '').replace(/\r/g, '').trim()).slice(0, SINIR.paragraf).join('')).filter((p) => p),
    ozel: d.ozel === 'savunma' || d.ozel === 'uyari' ? d.ozel : null,
    imzalar: (d.imzalar || []).slice(0, 6).map((i) => ({ baslik: temiz(i.baslik, 60), ad: temiz(i.ad, 80), unvan: temiz(i.unvan, 120) }))
  };
  /* 17.12.2026 ihtarname düzeni: antet, muhatap (“Sayın …” + unvan satırı), not; Word'den yüklendiyse işaret (kural: belge is map) */
  if (d.bicim === 'ihtar') {
    o.bicim = 'ihtar';
    o.antet = (Array.isArray(d.antet) ? d.antet : []).slice(0, 3).map((s) => tekSatir(s, 120)).filter(Boolean);
    o.muhatap = (Array.isArray(d.muhatap) ? d.muhatap : []).slice(0, 3).map((s) => tekSatir(s, 200)).filter(Boolean);
    o.dipNot = Array.from(String(d.dipNot == null ? '' : d.dipNot).replace(/[<>]/g, '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim()).slice(0, 800).join('');
    if (d.yukleme === 'word') o.yukleme = 'word';
  }
  return o;
}

/* ---------------------------------------------------------------- BAŞDENETÇİ SON KONTROLÜ (08.12.2026 hukuk talimatı, 2. metin)
   Belge sunulmadan önce: bilinen yazım hataları ("TASLAN", "TASLAM" → TASLAK), test ifadesi ("deneme konumunda"), boşluk / noktalama
   düzeltilir (PDF bu düzeltmeyle üretilir); kapanmamış parantez ve bozuk tarih satırı İK'ya uyarılır (anlam değiştirmemek için
   otomatik düzeltilmez). */
export function metinDuzelt(s) {
  return String(s == null ? '' : s)
    .replace(/\bTASLA[MN]\b/g, 'TASLAK')
    .replace(/,?\s*\b(deneme|test|xxx)\s+konumunda\b/giu, '')
    .replace(/[ \t]{2,}/g, ' ').replace(/ +([,;:.])(?![\d.…])/g, '$1').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim();
}
export function metinDenetimi(d) {
  const u = [], ad = (d && d.baslik) || 'Belge';
  ((d && d.paragraflar) || []).forEach((p, i) => {
    const s = String(p || ''), ac = (s.match(/\(/g) || []).length, kp = (s.match(/\)/g) || []).length;
    if (ac !== kp) u.push(ad + ', ' + (i + 1) + '. paragraf: ' + (ac > kp ? 'kapanmamış' : 'açılmamış') + ' parantez var.');
    const bt = /(^|[^\d.])(\d{1,2}[./]\d{1,2}[./]\d{0,3})(?![\d])/.exec(s);
    if (bt) u.push(ad + ', ' + (i + 1) + '. paragraf: eksik / bozuk tarih (“' + bt[2] + '”).');
    if (/\bTASLA[MN]\b/.test(s)) u.push(ad + ', ' + (i + 1) + '. paragraf: “TASLAN / TASLAM” yazım hatası PDF’te “TASLAK” olarak düzeltilir.');
    if (/\b(deneme|test|xxx)\s+konumunda\b/i.test(s)) u.push(ad + ', ' + (i + 1) + '. paragraf: test ifadesi (“… konumunda”) PDF’ten çıkarılır; gerçek olay yerini yazın.');
  });
  return u;
}

/* ---------------------------------------------------------------- PDF (pdfmake belge tanımı) */
const LAC = '#132a46', GRI = '#4f5868', ACIK = '#d8dde5';
/** Taslak şerhi (hukuk talimatı, aynen): ekrandaki taslakta ve "PDF önizle"de görünür; İK onayından sonraki tebliğ PDF'inde yer almaz */
export const TASLAK_SERH = 'BU METİN TASLAKTIR. İnsan Kaynakları ve Hukuk onayı alınmadan personele tebliğ edilemez veya işleme alınamaz.';
/* İHTARNAME PDF düzeni (17.12.2026): kullanıcının Word örneğiyle aynı — A4, kenar 2,3 / 2,0 cm; antet ortada (lacivert kalın + gri,
   altında kalın lacivert çizgi); Sayı / Tarih / Konu çizgisiz tablo; “Sayın …” kalın + unvan satırı italik gri; metin 11 pt iki yana
   yaslı; bölüm başlıkları lacivert kalın; maddeler 10,5 pt madde işaretli; İŞVEREN | TEBLİĞ ALAN (Çalışan) tablosu (üst ve orta
   çizgi); 9 pt italik gri not. Ayrı tebliğ tutanağı sayfası yok (not m.109 şerhini düzenler). */
const IH_LAC = '#1E3A5F', IH_GRI = '#4B5563', IH_NOT = '#6B7280', IH_CIZGI = '#CBD5E1';
function ihtarPdfTanimi(d, o) {
  const icerik = [];
  const antet = Array.isArray(d.antet) && d.antet.length ? d.antet : IHTAR_ANTET;
  antet.forEach((s, i) => icerik.push({ text: s, alignment: 'center', bold: i === 0, fontSize: i === 0 ? 15 : 11.5, color: i === 0 ? IH_LAC : IH_GRI, margin: [0, 0, 0, i === 0 ? 2 : 0] }));
  icerik.push({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: 465, y2: 0, lineWidth: 2.25, lineColor: IH_LAC }], margin: [0, 5, 0, 10] });
  if (d.ust && d.ust.length) {
    icerik.push({ table: { widths: [86, '*'], body: d.ust.map(ustSatir).map((r) => {
      const e = String(r[0] || '').replace(/\s*:\s*$/, '');
      return [{ text: e ? e + ':' : '', bold: true, color: IH_LAC, fontSize: 10.5 }, { text: metinDuzelt(r[1] || ''), fontSize: 10.5, bold: /^konu$/i.test(e) }];
    }) }, layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: () => 6, paddingTop: () => 2, paddingBottom: () => 2 }, margin: [0, 0, 0, 12] });
  }
  if (d.muhatap && d.muhatap.length) icerik.push({ stack: d.muhatap.map((s, i) => (i === 0 ? { text: metinDuzelt(s), bold: true, fontSize: 11 } : { text: metinDuzelt(s), italics: true, color: IH_GRI, fontSize: 10.5 })), margin: [0, 2, 0, 9] });
  (d.paragraflar || []).forEach((p0, i) => {
    const p = metinDuzelt(p0), tur = paragrafTuru(p);
    if (tur === 'baslik') icerik.push({ text: p.replace(/^\*\*|\*\*$/g, ''), bold: true, color: IH_LAC, fontSize: 11, margin: [0, 7, 0, 3], headlineLevel: 1 });
    else if (tur === 'madde') icerik.push({ columns: [{ width: 12, text: '•', fontSize: 10.5 }, { width: '*', text: kalinParcalar(p.replace(/^•\s*/, '')), alignment: 'justify', fontSize: 10.5, lineHeight: 1.15 }], columnGap: 0, margin: [6, 1, 0, 4] });
    else icerik.push({ text: kalinParcalar(p), alignment: 'justify', fontSize: 11, lineHeight: 1.15, margin: [0, 0, 0, i === 0 ? 8 : 5] });
  });
  if (o.taslak) icerik.push({ table: { widths: ['*'], body: [[{ text: TASLAK_SERH, bold: true, fontSize: 9.5, color: '#8a1f17', alignment: 'center', margin: [6, 5, 6, 5] }]] },
    layout: { hLineColor: () => '#c0392b', vLineColor: () => '#c0392b' }, margin: [0, 4, 0, 6] });
  const isv = (d.imzalar && d.imzalar[0]) || IHTAR_ISVEREN;
  const tarih = ((d.ust || []).map(ustSatir).find((r) => /^tarih/i.test(String(r[0] || ''))) || [])[1] || o.tarih || '';
  const yil = (/(\d{4})\s*$/.exec(String(tarih)) || [])[1] || String(new Date().getFullYear());
  const sol = { stack: [{ text: isv.baslik || 'İŞVEREN', bold: true, color: IH_LAC }, { text: isv.ad || ' ' }, { text: isv.unvan || ' ' }, { text: ' ' }, { text: ' ' }, { text: 'İmza / Kaşe' }], fontSize: 11, lineHeight: 1.15 };
  const sag = { stack: [{ text: 'TEBLİĞ ALAN (Çalışan)', bold: true, color: IH_LAC }, { text: 'Ad Soyad: ' + (adResmi(o.calisan) || '……………………………') }, { text: 'Tarih: …… / …… / ' + yil },
    { text: 'Saat: …… : ……' }, { text: ' ' }, { text: 'İmza: ………………………………' }], fontSize: 11, lineHeight: 1.15 };
  icerik.push({ table: { widths: ['*', '*'], body: [[sol, sag]] },
    layout: { hLineWidth: (i) => (i === 0 ? 0.75 : 0), vLineWidth: (i) => (i === 1 ? 0.75 : 0), hLineColor: () => IH_CIZGI, vLineColor: () => IH_CIZGI,
      paddingLeft: (i) => (i === 0 ? 0 : 8), paddingRight: () => 6, paddingTop: () => 6, paddingBottom: () => 6 }, margin: [0, 14, 0, 0], unbreakable: true });
  if (d.dipNot) icerik.push({ text: metinDuzelt(d.dipNot), italics: true, fontSize: 9, color: IH_NOT, margin: [0, 12, 0, 0] });
  return {
    pageSize: 'A4', pageMargins: [65, 58, 65, 58],
    ...(o.taslak ? { watermark: { text: 'TASLAK', color: '#c0392b', opacity: 0.08, bold: true } } : {}),
    info: { title: d.baslik + (o.no ? ' · ' + o.no : ''), author: 'İnciroğlu Otomotiv İK' },
    defaultStyle: { font: 'Roboto', fontSize: 11, color: '#151a23' },
    /* bölüm başlığı sayfa sonunda yalnız kalmaz */
    pageBreakBefore: (node, sonraki) => node.headlineLevel === 1 && sonraki.length === 0,
    footer: (cur, top) => (top > 1 ? { text: cur + ' / ' + top, alignment: 'center', fontSize: 8, color: '#9aa3b2', margin: [0, 24, 0, 0] } : { text: '' }),
    content: icerik
  };
}
export function pdfTanimi(d, o = {}) {
  if (d && d.bicim === 'ihtar') return ihtarPdfTanimi(d, o);
  const icerik = [];
  icerik.push({ columns: [{ text: [{ text: 'İNCİROĞLU OTOMOTİV\n', bold: true, fontSize: 11, color: LAC }, { text: 'İnsan Kaynakları', fontSize: 8.5, color: GRI }] },
    { text: (o.no ? 'Talep No: ' + o.no + '\n' : '') + (o.tarih ? 'Düzenleme: ' + o.tarih : ''), alignment: 'right', fontSize: 8.5, color: GRI }], margin: [0, 0, 0, 6] });
  icerik.push({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: 483, y2: 0, lineWidth: 1, lineColor: LAC }], margin: [0, 0, 0, 16] });
  icerik.push({ text: d.baslik, alignment: 'center', bold: true, fontSize: 14, color: LAC, margin: [0, 0, 0, 14] });
  if (d.ust && d.ust.length) {
    icerik.push({ table: { widths: [110, '*'], body: d.ust.map(ustSatir).map((r) => [{ text: r[0] || '', bold: true, color: GRI, fontSize: 9.5 }, { text: (/^Olay yeri$/i.test(String(r[0] || '')) && testDegeriMi(r[1]) ? '' : r[1]) || '—', fontSize: 10 }]) },
      layout: { hLineColor: () => ACIK, vLineColor: () => ACIK, paddingTop: () => 4, paddingBottom: () => 4 }, margin: [0, 0, 0, 14] });
  }
  d.paragraflar.forEach((p) => icerik.push({ text: metinDuzelt(p), alignment: 'justify', fontSize: 10.5, lineHeight: 1.3, margin: [0, 0, 0, 8] }));   /* son kontrol düzeltmesi */
  /* önizleme (onay öncesi) taslak şerhi — onaylanıp tebliğe giden PDF'te yoktur (08.12.2026 hukuk talimatı) */
  if (o.taslak) icerik.push({ table: { widths: ['*'], body: [[{ text: TASLAK_SERH, bold: true, fontSize: 9.5, color: '#8a1f17', alignment: 'center', margin: [6, 5, 6, 5] }]] },
    layout: { hLineColor: () => '#c0392b', vLineColor: () => '#c0392b' }, margin: [0, 4, 0, 10] });
  /* imzalar (yazıyı düzenleyen / tebliğ eden / tanıklar) metnin hemen altında. Savunma talebi ve uyarı bildiriminde hukuk birimi
     formundaki gibi solda TEBLİĞ ALAN (çalışan; T.C. kimlik no elle yazılır, sistemde tutulmaz), sağda İŞVEREN. */
  const tebligli = d.ozel === 'savunma' || d.ozel === 'uyari';
  const kutu = (k) => (k ? { stack: [{ text: k.baslik, bold: true, fontSize: 9.5, color: LAC }, { text: k.ad || 'Ad Soyad: ……………………', fontSize: 9.5, margin: [0, 3, 0, 0] }, { text: k.unvan ? k.unvan : ' ', fontSize: 8.5, color: GRI }]
    .concat(k.tc ? [{ text: '(T.C. Kimlik No: ……………………)', fontSize: 8.5, color: GRI }] : [], k.tarih ? [{ text: 'Tarih: ……/……/20……', fontSize: 9, margin: [0, 4, 0, 0] }] : [], [{ text: 'İmza:', fontSize: 9.5, margin: [0, k.tc || k.tarih ? 14 : 18, 0, 0] }]) } : { text: '' });
  const imz = (tebligli ? [{ baslik: 'TEBLİĞ ALAN', ad: o.calisan || '', unvan: '', tc: true, tarih: true }] : []).concat(d.imzalar || []);
  if (imz.length) {
    const sat = [];
    for (let i = 0; i < imz.length; i += 3) sat.push(imz.slice(i, i + 3));
    sat.forEach((s) => {
      while (s.length < 3) s.push(null);
      if (tebligli && s.length === 3 && s[2] === null && s[1]) { s[2] = s[1]; s[1] = null; }   /* İŞVEREN sağa */
      icerik.push({ columns: s.map(kutu), columnGap: 18, margin: [0, 10, 0, 6], unbreakable: true });
    });
  }
  /* 4857 m.109 tebliğ tutanağı (hukuk birimi formu): sabit metin, ayrı sayfa, düzenlenemez */
  if (tebligli) {
    const yazi = d.ozel === 'uyari' ? 'Uyarı Bildirimi' : 'Savunma Talebi';
    icerik.push({ text: 'TUTANAK', alignment: 'center', bold: true, fontSize: 14, color: LAC, margin: [0, 0, 0, 2], pageBreak: 'before' });
    icerik.push({ text: (o.no ? o.no + ' · ' : '') + yazi + ' tebliğ tutanağı (4857 sayılı İş Kanunu m.109)', alignment: 'center', fontSize: 9, color: GRI, margin: [0, 0, 0, 16] });
    icerik.push({ text: '……/……/20…… tarihinde ' + SIRKET + ' nezdinde ' + (o.unvan ? o.unvan + ' olarak ' : '') + 'çalışan ' + (o.calisan || '……………………') + ' isimli personele ekte bir örneği yer alan ' + yazi + ' yazısı tebliğ edilmiştir. İşbu tutanak aşağıda imzası bulunan kişiler huzurunda ve İş Kanunu’nun 109. maddesi gereğince ……/……/20…… tarihinde imza altına alınmıştır.', alignment: 'justify', fontSize: 10.5, lineHeight: 1.35, margin: [0, 0, 0, 18] });
    icerik.push({ columns: [kutu({ baslik: 'TEBLİĞ ALAN', ad: o.calisan || '', unvan: '', tc: true }), kutu({ baslik: 'TEBLİĞ EDEN', ad: '', unvan: '' }), kutu({ baslik: 'ŞAHİT', ad: '', unvan: '' })], columnGap: 18, margin: [0, 6, 0, 6], unbreakable: true });
  }
  /* savunma talebi: tutanaktan sonra çalışanın yazılı savunması sayfası */
  if (d.ozel === 'savunma') {
    icerik.push({ text: 'ÇALIŞANIN YAZILI SAVUNMASI', bold: true, fontSize: 12, color: LAC, alignment: 'center', margin: [0, 0, 0, 4], pageBreak: 'before' });
    icerik.push({ text: (o.no ? o.no + ' numaralı ' : '') + 'savunma talebine cevaben. Savunmanızı bu sayfaya ya da ayrı bir dilekçeye yazabilirsiniz.', fontSize: 9, color: GRI, alignment: 'center', margin: [0, 0, 0, 12] });
    icerik.push({ table: { widths: ['*'], body: Array.from({ length: 22 }, () => [{ text: ' ', fontSize: 11, margin: [0, 5, 0, 5] }]) },
      layout: { hLineColor: () => ACIK, vLineWidth: () => 0, hLineWidth: (i) => (i === 0 ? 0 : 0.6) }, margin: [0, 0, 0, 14] });
    icerik.push({ columns: [{ text: 'Tarih: ……/……/20……', fontSize: 10 }, { text: 'Çalışan Ad Soyad: ' + (o.calisan || '') + '\nİmza:', fontSize: 10, alignment: 'right', lineHeight: 1.6 }], unbreakable: true });
  }
  /* 27.11.2026: tanık alanı doluysa olay tespit tutanağının ardına her tanık için "TANIK BEYANI" sayfası (tanık kendi ifadesini yazar) */
  (Array.isArray(o.tanikBeyani) ? o.tanikBeyani : []).filter(Boolean).slice(0, 3).forEach((ad, i) => {
    icerik.push({ text: 'TANIK BEYANI', alignment: 'center', bold: true, fontSize: 14, color: LAC, margin: [0, 0, 0, 2], pageBreak: 'before' });
    icerik.push({ text: (o.no ? o.no + ' · ' : '') + (i + 1) + '. tanık', alignment: 'center', fontSize: 9, color: GRI, margin: [0, 0, 0, 12] });
    const s = [['Tanık ad soyad', ad], ['Unvanı / görevi', '……………………………………'], ['Olay tarihi', o.olayTarihi || '……/……/20……'], ['Olayın konusu', o.konu || ''],
      ['Olayın tarafı (ilgili çalışan)', o.calisan || '']].concat(o.karsiTaraf ? [['Olayın diğer tarafı', o.karsiTaraf]] : []);
    icerik.push({ table: { widths: [130, '*'], body: s.map((r) => [{ text: r[0], bold: true, color: GRI, fontSize: 9.5 }, { text: r[1] || '—', fontSize: 10 }]) },
      layout: { hLineColor: () => ACIK, vLineColor: () => ACIK, paddingTop: () => 4, paddingBottom: () => 4 }, margin: [0, 0, 0, 10] });
    /* 08.12.2026 hukuk talimatı: yönlendirmesiz; doğrudan gözlem ile duyum ayrı; hasar / tahribat bulgusu */
    icerik.push({ text: 'Olayı kendi ifadenizle, yalnız bildiğiniz kadarıyla yazınız. Olayın nasıl başladığını ve geliştiğini, varsa sarf edilen sözleri tırnak içinde, varsa gördüğünüz hasar / tahribat / kayıp bulgularını (yer, parça, durum) belirtiniz.', fontSize: 9.5, color: GRI, margin: [0, 0, 0, 6] });
    const satirlar = (n) => ({ table: { widths: ['*'], body: Array.from({ length: n }, () => [{ text: ' ', fontSize: 11, margin: [0, 5, 0, 5] }]) },
      layout: { hLineColor: () => ACIK, vLineWidth: () => 0, hLineWidth: (j) => (j === 0 ? 0 : 0.6) }, margin: [0, 0, 0, 8] });
    icerik.push({ text: 'A) Kendi gözümle gördüklerim ve kendi kulağımla duyduklarım:', bold: true, fontSize: 9.5, color: LAC, margin: [0, 2, 0, 0] });
    icerik.push(satirlar(12));
    icerik.push({ text: 'B) Başkasından duyduklarım (kimden, ne zaman duyduğunuzu belirterek; yoksa “yoktur” yazınız):', bold: true, fontSize: 9.5, color: LAC, margin: [0, 2, 0, 0] });
    icerik.push(satirlar(4));
    icerik.push({ text: 'Yukarıdaki beyanımın gördüğüm ve duyduğum şekliyle doğru olduğunu ve kendi irademle verdiğimi beyan ederim.', fontSize: 9.5, margin: [0, 0, 0, 10] });
    icerik.push({ columns: [{ text: 'Tarih: ……/……/20……', fontSize: 10 }, { text: 'Tanık Ad Soyad: ' + ad + '\nİmza:', fontSize: 10, alignment: 'right', lineHeight: 1.6 }], unbreakable: true });
  });
  return {
    pageSize: 'A4', pageMargins: [56, 48, 56, 56],
    ...(o.taslak ? { watermark: { text: 'TASLAK', color: '#c0392b', opacity: 0.08, bold: true } } : {}),
    info: { title: d.baslik + (o.no ? ' · ' + o.no : ''), author: 'İnciroğlu Otomotiv İK' },
    defaultStyle: { font: 'Roboto', fontSize: 10.5, color: '#151a23' },
    footer: (cur, top) => ({ text: (o.no ? o.no + ' · ' : '') + d.baslik + ' · ' + cur + ' / ' + top, alignment: 'center', fontSize: 8, color: GRI, margin: [0, 18, 0, 0] }),
    content: icerik
  };
}
/** Dosya adı: "SV-2026-ABCDE_Savunma_Istem_Yazisi.pdf" (Türkçe karakter ve boşluk yok) */
export function dosyaAdi(no, baslik) {
  const a = String(baslik || 'Belge').replace(/İ/g, 'I').replace(/ı/g, 'i').replace(/Ş/g, 'S').replace(/ş/g, 's').replace(/Ğ/g, 'G').replace(/ğ/g, 'g')
    .replace(/Ü/g, 'U').replace(/ü/g, 'u').replace(/Ö/g, 'O').replace(/ö/g, 'o').replace(/Ç/g, 'C').replace(/ç/g, 'c')
    .toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase()).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return (no ? no + '_' : '') + a + '.pdf';
}

/* ---------------------------------------------------------------- kadro (müdürün ekibi) */
/** Personel listesi (İK Sistemi mrPersonel.aktif) + hesaplar → her yönetici hesabı için ekip listesi.
    Eşleşme: çalışanın "Müdürlük" alanı (Kolay İK; kişinin adı) = hesabın adı. İK'nın "ek müdürlük" eşlemesi (vekâlet) eklenir.
    (08.12.2026) "Tam yetkili" hesapların (savunmaAyar/erisim.tam) listesi TÜM aktif çalışanlardır (kendisi hariç). Kural: en çok 400. */
export const KADRO_EN_COK = 400;
export function kadroKur(personel, hesaplar, ekMudurluk, tamHidler) {
  const ek = ekMudurluk || {};
  const tam = new Set(Array.isArray(tamHidler) ? tamHidler : []);
  const sonuc = {};
  const yonetici = (hesaplar || []).filter((h) => h && h.aktif !== false && Array.isArray(h.roller)
    && (tam.has(h.hid) || h.roller.some((r) => ['mudur', 'satis_mudur', 'servis_mudur', 'idari_mudur', 'direktor'].indexOf(r) >= 0)));
  yonetici.forEach((h) => {
    const anahtarlar = new Set([adAnahtari(h.ad)].concat((ek[h.hid] || []).map(adAnahtari)).filter(Boolean));
    const tumu = tam.has(h.hid), goruldu = new Set();
    const liste = (personel || []).filter((p) => p && p.ad && (tumu || anahtarlar.has(adAnahtari(p.mudurluk))) && adAnahtari(p.ad) !== adAnahtari(h.ad))
      .map((p) => ({ ad: temiz(p.ad, 120), departman: temiz(p.departman, 80), bolum: temiz(p.bolum, 40), unvan: temiz(p.unvan, 120), direktor: temiz(p.direktor, 120), giris: girisTr(p.giris) }))
      /* tüm çalışanlar listesinde aynı kişinin mükerrer kaydı (aynı ad + unvan) bir kez */
      .filter((p) => { if (!tumu) return true; const k = adAnahtari(p.ad) + '|' + adAnahtari(p.unvan); if (goruldu.has(k)) return false; goruldu.add(k); return true; })
      .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    if (liste.length) sonuc[h.hid] = { ad: temiz(h.ad, 120), liste: liste.slice(0, KADRO_EN_COK), adlar: liste.slice(0, KADRO_EN_COK).map((p) => p.ad) };
  });
  return sonuc;
}
/** Personel listesindeki farklı müdürlük ve direktör adları (ayarlar ekranı için) */
export function yoneticiAdlari(personel) {
  const m = new Map(), d = new Map();
  (personel || []).forEach((p) => { if (p.mudurluk) m.set(adAnahtari(p.mudurluk), p.mudurluk); if (p.direktor) d.set(adAnahtari(p.direktor), p.direktor); });
  const s = (x) => Array.from(x.values()).sort((a, b) => a.localeCompare(b, 'tr'));
  return { mudurlukler: s(m), direktorler: s(d) };
}
