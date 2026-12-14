/* ==========================================================================
   İK DASHBOARD 2.0 · YÖNETİCİ ÖZETİ  (pano/sayfa-ozet.js)
   --------------------------------------------------------------------------
   Kurula gidecek TEK EKRANLIK özet: 16:9 tuval (1600×900), kaydırma yok. Kişi adı YALNIZ cari ay giriş/çıkış panelinde.
   • Sayılar haftalık paketten okunur; ozet metrikleri (turnover %, kıdem) YENİDEN HESAPLANMAZ (KABUK §1).
   • Global departman filtresi bu sayfayı ETKİLEMEZ: özet her zaman şirket geneli (B.D, filtresiz).
   • 30.11.2026: "Kadro bileşimi" paneli (bölüm dağılımı, toplam kayıt, kıdem) KALDIRILDI, yerine ARABULUCULUK
     paneli: D.arabuluculuk — Arabuluculuk sayfasıyla AYNI kurallar (yapıldı/yapılmadı = arabulucu alanı, yüzde
     yuvarlanmış tam sayı, yapılmama nedeni = yapılmayanların not_ alanı (boş → DİĞER), riskli = risk alanı).
     Liste toplamı yıl çıkışıyla (ozet.ytd_cikis) karşılaştırılıp alt satırda yazılır.
   • Stajyer sayısı: ozet.stajyer_elle varsa o (ofis sahibinin elle verdiği sayı, 16.11.2026), yoksa ozet.stajyer_sayisi.
   • 16.11.2026 yönetici geri bildirimi: istenen/istenmeyen ve simüle yıl sonu kartları ile "Öne çıkanlar"
     paneli KALDIRILDI; V.İ. ve stajyer ayrı kart; personel grafiği Genel Bakış'takinin aynısı (çizgi, çubuk değil).
   • 30.11.2026: yemekhane paneli kaldırıldı, yerine aylık brüt mesai paneli geldi. 14.12.2026 (ofis sahibi): MESAİ
     paneli de KALDIRILDI — D.mesai_aylik ve D.yemek pakette dursa da bu sayfa OKUMAZ (Mesai sayfası aynen durur).
     Yerine CARİ AY GİRİŞ / ÇIKIŞ listesi (kişi adı + pozisyon): cari ay = grafikteki son ay (O.aylar → ozet.ay_sayisi);
     işe girenler D.isealim, ayrılanlar D.ayrilanlar; ikisi de `ay` alanıyla süzülür — "2026 aylık giriş ve çıkış"
     grafiği de aynı alanı sayar (O.aySay), liste sayısı sütunla birebir. Çıkış sütunu turnover tablosundan gelir;
     ayrılanlar sayısından farklıysa panelin alt satırında yazılır. Satır: ad soyad · tarih / unvan · departman,
     en yeni üstte. Sığmazsa sık düzene geçer; yine sığmazsa en eski kayıtlar "+N kişi daha" satırına iner.
     Kişi adı içerdiği için dip satırı "kurum içi" (önceki "kişi bilgisi içermez" ibaresi kaldırıldı).
   • Çıktı: Sunum görünümü (tam ekran) · Görseli indir (PNG 3200×1800, html2canvas cdnjs, yalnız tıklayınca
     yüklenir) · Yazdır (A4 yatay tek sayfa, ölçek CSS'te).
   Firebase import ETMEZ. Sözleşme: pano/KABUK.md
   ========================================================================== */
import * as O from './ortak.js';

export const meta = { id: 'oz', baslik: 'Yönetici Özeti', ikon: O.ikon('performans') };

const W = 1600, H = 900, BASKI_GENISLIK = 1040; /* A4 yatay, 8 mm kenar ≈ 1060 px; küçük pay */
const H2C = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
/* Arabuluculuk yapılmama nedenleri: etiket ve renk Arabuluculuk sayfasıyla aynı (sayfa-arabuluculuk.js NOT_ETIKET / NOT_RENK) */
const ARB_NOT = { '6 AY ALTI KIDEM': ['6 ay altı kıdem', 'g2'], 'ASKERLİK SEBEBİYLE': ['Askerlik sebebiyle', 'g5'], 'HAKLI FESİH': ['Haklı fesih', 'g3'], 'İHTAR': ['İhtar', 'g6'], 'DİĞER': ['Diğer', 'diger'] };

let gozlem = null, sahneEl = null, tuvalEl = null, h2cSoz = null;
const dinleyiciler = [];

export function ciz(kok, B) {
  const M = hesapla(B);
  kok.append(O.el('style', { text: STIL }));
  aracCiz(kok, B, M);
  sahneEl = O.el('div', { class: 'oz-sahne' });
  /* uclu (alt satırda üç panel: arabuluculuk · çıkış nedenleri · cari ay giriş/çıkış): grafik satırı kısalır —
     sınıf grafikler ÇİZİLMEDEN önce verilir (grafik boyutu çizimde sabitlenir) */
  tuvalEl = O.el('div', { class: 'oz-tuval uclu', 'aria-label': 'Yönetici özeti · ' + (M.hafta || '') });
  sahneEl.append(tuvalEl);
  kok.append(sahneEl);
  bantCiz(tuvalEl, M);
  kpiCiz(tuvalEl, M);
  grafiklerCiz(tuvalEl, M);
  /* dip satırı panellerden ÖNCE eklenir (paneller onun önüne girer): giriş/çıkış listesi sığdırmayı çizimde ölçtüğü için
     panel satırının son yüksekliği o anda belli olmalı (30.11 dersi: dip sonradan eklenince alt panel taşıyordu) */
  const dip = O.el('div', { class: 'oz-dip' },
    O.el('span', { text: 'Kaynak: ' + (M.hafta ? M.hafta + ' ' : '') + 'İK raporu · şirket geneli · kurum içi' }),
    O.el('span', { text: M.ayDevam ? '* ' + O.ayAdi(M.sonAy) + ' ayı devam ediyor' : '' }));
  tuvalEl.append(dip);
  panellerCiz(tuvalEl, M, dip);
  olcekle();
  if (window.ResizeObserver) { gozlem = new ResizeObserver(() => requestAnimationFrame(olcekle)); gozlem.observe(kok); }
  dinle(window, 'resize', olcekle);
  dinle(document, 'fullscreenchange', olcekle);
  dinle(window, 'beforeprint', baskiOlcek);
  dinle(window, 'afterprint', olcekle);
}

export function temizle() {
  if (gozlem) { gozlem.disconnect(); gozlem = null; }
  while (dinleyiciler.length) { const [h, o, f] = dinleyiciler.pop(); h.removeEventListener(o, f); }
  if (document.fullscreenElement && document.fullscreenElement === sahneEl) { try { document.exitFullscreen(); } catch (e) { /* zaten kapalı */ } }
  sahneEl = null; tuvalEl = null;
}
function dinle(hedef, olay, fn) { hedef.addEventListener(olay, fn); dinleyiciler.push([hedef, olay, fn]); }

/* ==========================================================================
   HESAP — yalnız okuma; ozet değerleri olduğu gibi
   ========================================================================== */
const sayiMi = (v) => v !== null && v !== undefined && v !== '' && !isNaN(+v);
const n = (v) => (sayiMi(v) ? +v : null);

function tarihAraligi(short) {
  const m = String(short || '').match(/(\d{1,2})\.(\d{1,2})\.(\d{4})\D+(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (!m) return null;
  return { b: new Date(+m[3], +m[2] - 1, +m[1]), s: new Date(+m[6], +m[5] - 1, +m[4]) };
}
function aralikMetni(t) {
  if (!t) return '';
  const { b, s } = t;
  if (b.getMonth() === s.getMonth() && b.getFullYear() === s.getFullYear()) return b.getDate() + ' – ' + s.getDate() + ' ' + O.ayAdi(s.getMonth() + 1) + ' ' + s.getFullYear();
  return b.getDate() + ' ' + O.ayAdi(b.getMonth() + 1) + ' – ' + s.getDate() + ' ' + O.ayAdi(s.getMonth() + 1) + ' ' + s.getFullYear();
}

/* Cari ay giriş / çıkış (D.isealim, D.ayrilanlar): grafikle AYNI süzgeç (O.aySay: d.ay === ay). En yeni üstte,
   aynı gün içinde ada göre. cikisTablo = grafikteki çıkış sütunu (turnover tablosu) — farklıysa panelde yazılır. */
function gcHesapla(D, ay, cikisTablo) {
  if (!ay) return null;
  const sec = (dizi) => (Array.isArray(dizi) ? dizi.filter((d) => d && d.ay === ay) : null);
  const zaman = (x) => O.tarihSirasi(x.tarih) ?? -Infinity;
  const sirala = (a) => a && a.slice().sort((x, y) => (zaman(y) - zaman(x)) || O.trKarsilastir(x.ad, y.ad));
  return { ay, giren: sirala(sec(D.isealim)), cikan: sirala(sec(D.ayrilanlar)), cikisTablo: n(cikisTablo) };
}
/* Veri BÜYÜK harfle gelir: ad ile tamamı büyük yazılmış unvan/departman okunur biçime çevrilir ("YEDEK PARÇA
   DANIŞMANI" → "Yedek Parça Danışmanı"); marka departmanları (panodaki yazımla, büyük harf) ve kısaltmalar korunur,
   "VE" bağlacı küçülür. Karışık yazılmış (elle düzgün girilmiş) metne dokunulmaz. */
const KISALTMA = new Set(['ARJ', 'BMW', 'BPS', 'CITROEN', 'D-EXPERT', 'FIAT', 'FİAT', 'HONDA', 'JAECOO', 'MINI', 'OPEL', 'PEUGEOT', 'PSA',
  'İK', 'IK', 'IT', 'BT', 'CRM', 'KVKK', 'İSG', 'ISG', 'MİS', 'MIS', 'CEO', 'CFO', 'SAP', 'ERP', 'PDI', 'SGK', 'LPG', 'AR-GE', 'V.İ']);
function okunur(s) {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  if (!t || t !== O.trBuyuk(t)) return t;
  return t.split(' ').map((w, i) => {
    const m = w.match(/^([("'\[]*)(.*?)([)"'\].,;:]*)$/u) || ['', '', w, ''];
    if (KISALTMA.has(m[2])) return w;
    if (i > 0 && m[2] === 'VE') return m[1] + 've' + m[3];
    return O.trBaslik(w);
  }).join(' ');
}
const adOkunur = (s) => O.trBaslik(String(s ?? '').replace(/\s+/g, ' ').trim());

/* Arabuluculuk (D.arabuluculuk): sayfa-arabuluculuk.js hesapla() ile aynı sayım */
function arbHesapla(D) {
  if (!Array.isArray(D.arabuluculuk)) return null;
  const norm = (v) => O.trBuyuk(String(v ?? '').trim());
  const arb = D.arabuluculuk.filter(Boolean);
  const yap = arb.filter((x) => norm(x.arabulucu) === 'YAPILDI').length;
  const yapmL = arb.filter((x) => norm(x.arabulucu) === 'YAPILMADI');
  const say = {};
  yapmL.forEach((x) => { const k = norm(x.not_) || 'DİĞER'; say[k] = (say[k] || 0) + 1; });
  const nedenler = Object.keys(say).sort((a, b) => say[b] - say[a])
    .map((k) => ({ k, ad: (ARB_NOT[k] || [O.trBaslik(k)])[0], sayi: say[k], renk: O.RENK[(ARB_NOT[k] || [0, 'g4'])[1]] || O.RENK.g4 }));
  return { tot: arb.length, yap, yapm: yapmL.length, nedenler, riskVar: arb.some((x) => !O.bosMu(x.risk)),
    riskli: arb.filter((x) => O.aramaAnahtari(x.risk) === 'riskli').length };
}

function hesapla(B) {
  const D = B.D || {}, oz = D.ozet || {}, pw = oz.prev_week || {};
  const aylar = O.aylar(D), sonAy = aylar[aylar.length - 1] || 0;
  const tv = D.turnover || [];
  const cikisAy = aylar.map((m) => { const t = tv.find((x) => O.donemAyi(x.donem) === m); return t ? (n(t.cikis_asil) ?? n(t.cikis) ?? 0) : 0; });
  const girisAy = O.aySay(D.isealim || [], aylar); /* Turnover sayfasıyla aynı yöntem: girişler işe alım listesinden */
  const hc = B.MONTHLY_HC || {};
  const aralik = tarihAraligi(B.etiket && B.etiket.short);
  /* Haftanın son günü ayın son günü değilse ve son veri ayı o aysa: ay devam ediyor (*) */
  let ayDevam = false;
  if (aralik && sonAy === aralik.s.getMonth() + 1) { const ayinSonu = new Date(aralik.s.getFullYear(), aralik.s.getMonth() + 1, 0).getDate(); ayDevam = aralik.s.getDate() < ayinSonu; }
  /* çoktan aza; "Diğer" her zaman en sonda */
  const nedenler = O.grupSay(D.ayrilanlar || [], (a) => a.neden || 'Diğer').sort((x, y) => (x[0] === 'Diğer') - (y[0] === 'Diğer') || y[1] - x[1]);
  const personel = n(oz.personel_mevcudu), vi = n(oz.vi_sayisi);
  const stajyerElle = n(oz.stajyer_elle);
  const stajyer = stajyerElle ?? n(oz.stajyer_sayisi);
  return {
    hafta: (B.etiket && B.etiket.hafta) || '', aralik, aralikMetni: aralikMetni(aralik) || (B.etiket && B.etiket.short) || '',
    personel, pwPersonel: n(pw.personel_mevcudu), vi, stajyer, stajyerElle: stajyerElle !== null,
    ytd: n(oz.ytd_turnover), pwYtd: n(pw.ytd_turnover), kapanis: n(oz.kapanis_2025_turnover),
    haftaGiris: n(oz.hafta_giris), haftaCikis: n(oz.hafta_cikis),
    giris: n(oz.ytd_giris), cikis: n(oz.ytd_cikis), pwGiris: n(pw.ytd_giris), pwCikis: n(pw.ytd_cikis),
    arb: arbHesapla(D),
    aylar, sonAy, ayDevam, cikisAy, girisAy,
    hc25: (hc.y2025 || []).slice(0, 12).map(n), hc26: (hc.y2026 || []).slice(0, 12).map(n),
    nedenler, nedenToplam: nedenler.reduce((t, x) => t + x[1], 0),
    yil: aralik ? aralik.s.getFullYear() : null,
    gc: gcHesapla(D, sonAy, aylar.length ? cikisAy[aylar.length - 1] : null)
  };
}

/* ==========================================================================
   ARAÇ ÇUBUĞU (tuval dışında; çıktıya girmez)
   ========================================================================== */
function aracCiz(kok, B, M) {
  const arac = O.el('div', { class: 'oz-arac' });
  arac.append(O.el('div', { class: 'oz-arac-sol' },
    O.el('div', { class: 'oz-arac-ust', text: 'İnsan Kaynakları · ' + (M.hafta || '2026') }),
    O.el('h1', { class: 'oz-arac-baslik', text: 'Yönetici Özeti' }),
    O.el('div', { class: 'oz-arac-alt', text: 'Kurula gönderilecek tek sayfa. Şirket geneli' + (B.filtreAktif ? ' gösteriliyor; departman filtresi bu sayfaya uygulanmaz.' : '; departman filtresi uygulanmaz.') })));
  const sag = O.el('div', { class: 'oz-arac-sag' });
  const tam = O.el('button', { class: 'btn btn-hayalet', type: 'button', text: 'Sunum görünümü', on: { click: tamEkran } });
  const png = O.el('button', { class: 'btn btn-pirinc', type: 'button', html: O.ikon('indir') + '<span>Görseli indir (PNG)</span>', on: { click: () => pngIndir(B, png) } });
  const yaz = O.el('button', { class: 'btn btn-hayalet', type: 'button', text: 'Yazdır', on: { click: () => window.print() } });
  tam.dataset.test = 'oz-tam'; png.dataset.test = 'oz-png'; yaz.dataset.test = 'oz-yazdir';
  sag.append(tam, png, yaz);
  arac.append(sag);
  kok.append(arac);
}

/* ==========================================================================
   TUVAL
   ========================================================================== */
function bantCiz(t, M) {
  t.append(O.el('div', { class: 'oz-bant' },
    O.el('div', { class: 'oz-bant-sol' },
      /* PNG sürümü: html2canvas SVG amblemi (maskeli) çizemiyor; 192 px PNG 2× çıktıda da net */
      O.el('img', { class: 'oz-amblem', src: new URL('./amblem-192.png', import.meta.url).href, alt: '', width: '46', height: '46' }),
      O.el('div', {},
        O.el('div', { class: 'oz-bant-ust', text: 'İNSAN KAYNAKLARI · YÖNETİCİ ÖZETİ' }),
        O.el('div', { class: 'oz-bant-baslik', html: O.esc(M.hafta || 'Haftalık özet') + (M.aralikMetni ? ' <span>· ' + O.esc(M.aralikMetni) + '</span>' : '') }))),
    O.el('div', { class: 'oz-bant-sag' },
      O.el('div', { text: 'İnciroğlu Otomotiv' }),
      O.el('div', { class: 'oz-bant-soluk', text: 'Şirket geneli · haftalık İK raporu' }))));
}

/** Fark satırı: yön oku + fark + "geçen hafta …"; iyiYon 'asagi' | 'yukari' | null (nötr) */
function farkHtml(c, p, { birim = '', ondalik = 0, iyiYon = null, bicim = (v) => O.sayi(v, ondalik), etiket = 'geçen hafta' } = {}) {
  if (c === null || p === null) return '';
  const k = Math.pow(10, ondalik === 0 ? 0 : 2), f = Math.round((c - p) * k) / k;
  if (f === 0) return '<span class="oz-fark notr">= </span>' + etiket + ' ' + O.esc(bicim(p));
  const yukari = f > 0;
  const ton = iyiYon === null ? 'notr' : ((yukari && iyiYon === 'yukari') || (!yukari && iyiYon === 'asagi') ? 'iyi' : 'kotu');
  return '<span class="oz-fark ' + ton + '">' + (yukari ? '▲ ' : '▼ ') + O.esc(O.sayi(Math.abs(f), ondalik)) + (birim ? ' ' + birim : '') + '</span> ' + etiket + ' ' + O.esc(bicim(p));
}
function ciftDeger(a, b, ra, rb) {
  return '<span style="color:' + ra + '">' + O.esc(O.sayi(a)) + '</span><span class="oz-ayrac"> / </span><span style="color:' + rb + '">' + O.esc(O.sayi(b)) + '</span>';
}
function kpi(kap, { k, etiket, degerHtml, satir1 = '', satir2 = '', serit = '' }) {
  kap.append(O.el('div', { class: 'oz-kpi', '--serit': serit, data: { k } },
    O.el('div', { class: 'oz-kpi-etiket', text: etiket }),
    O.el('div', { class: 'oz-kpi-deger', html: degerHtml }),
    O.el('div', { class: 'oz-kpi-s1', html: satir1 }),
    O.el('div', { class: 'oz-kpi-s2', html: satir2 })));
}
function kpiCiz(t, M) {
  const s = O.el('div', { class: 'oz-kpiler' });
  const R = O.RENK;
  kpi(s, { k: 'personel', etiket: 'Personel mevcudu', serit: 'var(--lac-800)', degerHtml: O.esc(O.sayi(M.personel)),
    satir1: farkHtml(M.personel, M.pwPersonel), satir2: 'V.İ. ve stajyer hariç' });
  kpi(s, { k: 'vi', etiket: 'V.İ. sayısı', serit: 'var(--g4)', degerHtml: O.esc(O.sayi(M.vi)),
    satir1: 'personel mevcuduna dahil değil' });
  kpi(s, { k: 'stajyer', etiket: 'Stajyer sayısı', serit: 'var(--g6)', degerHtml: O.esc(O.sayi(M.stajyer)),
    satir1: 'personel mevcuduna dahil değil' });
  kpi(s, { k: 'ytd', etiket: 'Turnover · yıl başından', serit: 'var(--ht-600)', degerHtml: O.esc(O.yuzde(M.ytd, 2)),
    satir1: farkHtml(M.ytd, M.pwYtd, { birim: 'puan', ondalik: 2, iyiYon: 'asagi', bicim: (v) => O.yuzde(v, 2) }),
    satir2: M.kapanis !== null ? '2025 kapanış ' + O.esc(O.yuzde(M.kapanis, 2)) : '' });
  kpi(s, { k: 'hafta', etiket: 'Bu hafta giriş / çıkış', serit: R.giris, degerHtml: ciftDeger(M.haftaGiris, M.haftaCikis, R.giris, R.cikis),
    satir1: O.esc(M.aralikMetni), satir2: 'V.İ. dahil' });
  /* Yan karttaki haftalık sayılarla çelişen "bu hafta eklenen" farkı YAZILMAZ; yalnız geçen haftanın değerleri */
  kpi(s, { k: 'yil', etiket: 'Yıl başından giriş / çıkış', serit: R.giris, degerHtml: ciftDeger(M.giris, M.cikis, R.giris, R.cikis),
    satir1: M.pwGiris !== null && M.pwCikis !== null ? 'geçen hafta ' + O.esc(O.sayi(M.pwGiris)) + ' / ' + O.esc(O.sayi(M.pwCikis)) : '',
    satir2: 'V.İ. hariç' });
  t.append(s);
}

function grafikKutu(kap, { baslik, aciklama, lejant = [] }) {
  const kutu = O.el('div', { class: 'oz-kutu oz-grafik-kutu' });
  const ust = O.el('div', { class: 'oz-kutu-ust' },
    O.el('div', {}, O.el('div', { class: 'oz-kutu-baslik', text: baslik }), O.el('div', { class: 'oz-kutu-alt', html: aciklama })),
    O.el('div', { class: 'oz-lejant' }, ...lejant.map(([ad, renk, tip]) => O.el('span', {}, O.el('i', { class: tip === 'cizgi' ? 'cizgi' : null, style: { background: renk } }), ad))));
  const gk = O.el('div', { class: 'oz-grafik' });
  kutu.append(ust, gk);
  kap.append(kutu);
  /* 16.11 canlı hata: tuval CSS transform ile ölçeklendiği için Chart.js'in kendi ölçümü (getBoundingClientRect)
     ÖLÇEKLİ boyutu okuyor; pencere boyutu değişince grafik kutudan taşıyor ya da küçülüyor. Çözüm: boyut sabit,
     düzen boyutundan (clientWidth/Height transform'dan etkilenmez) ve responsive:false. Tuval zaten sabit 1600×900. */
  const w = Math.max(200, gk.clientWidth || 720), h = Math.max(120, gk.clientHeight || 250);
  const c = O.el('canvas', { role: 'img', 'aria-label': baslik, width: String(w), height: String(h), style: { width: w + 'px', height: h + 'px', display: 'block' } });
  gk.append(c);
  return c;
}
function grafiklerCiz(t, M) {
  const s = O.el('div', { class: 'oz-satir oz-grafikler' });
  t.append(s);
  const R = O.RENK, yildiz = (m) => O.ayKisa(m) + (M.ayDevam && m === M.sonAy ? '*' : '');
  const ortak = (ekX) => ({
    animation: false, responsive: false, maintainAspectRatio: false, devicePixelRatio: Math.max(2, window.devicePixelRatio || 1), layout: { padding: { top: 20, left: 4, right: 4 } },
    scales: { x: O.eksenX(Object.assign({ ticks: { font: { size: 12 } } }, ekX)), y: O.eksenY({ display: false, grace: '10%' }) },
    plugins: { tooltip: { callbacks: { label: (it) => it.dataset.label + ': ' + O.sayi(it.raw) } } }
  });
  /* 1 — Aylara göre personel: Genel Bakış'taki grafiğin AYNISI (çizgi; 2025 gri, 2026 lacivert; etiketler diğer seriye
     göre üstte/altta) — yönetici isteği 16.11 "çubuk grafik olmasın". Özette tüm değer etiketleri açık (secim: 'hepsi'). */
  const c1 = grafikKutu(s, { baslik: 'Aylara göre personel sayısı', aciklama: 'Ay sonu personel mevcudu · 2025 ile karşılaştırma',
    lejant: [['2025', R.y2025, 'cizgi'], ['2026', R.y2026, 'cizgi']] });
  const ay12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const y25 = ay12.map((m) => M.hc25[m - 1] ?? null), y26 = ay12.map((m) => M.hc26[m - 1] ?? null);
  const hiza = (diger) => (ctx) => { const v = ctx.dataset.data[ctx.dataIndex], o = diger[ctx.dataIndex]; return o == null || v >= o ? 'top' : 'bottom'; };
  const o1 = ortak();
  o1.interaction = { mode: 'index', intersect: false };
  o1.layout = { padding: { top: 18, right: 14, left: 4, bottom: 4 } };
  o1.scales = { x: O.eksenX({ ticks: { font: { size: 12 } } }), y: O.eksenY({ beginAtZero: false, grace: '14%' }) };
  o1.plugins = { tooltip: { callbacks: {
    label: (c) => ' ' + c.dataset.label + ': ' + O.sayi(c.parsed.y) + ' kişi',
    footer: (it) => { const i = it[0].dataIndex; return y25[i] != null && y26[i] != null ? '2025’e göre: ' + O.isaretli(y26[i] - y25[i]) : ''; } } } };
  const g1 = O.grafik(c1, { type: 'line', data: { labels: ay12.map(yildiz), datasets: [
    { label: '2025', data: y25, borderColor: R.y2025, backgroundColor: R.y2025, pointBackgroundColor: R.y2025, pointRadius: 3.5,
      datalabels: O.etiket.nokta({ align: hiza(y26), renk: R.n500, secim: 'hepsi' }) },
    { label: '2026', data: y26, borderColor: R.y2026, backgroundColor: R.y2026, pointBackgroundColor: R.y2026, pointRadius: 4.5,
      datalabels: O.etiket.nokta({ align: hiza(y25), secim: 'hepsi' }) }
  ] }, options: o1 });
  /* 2 — 2026 aylık giriş ve çıkış (Turnover sayfasıyla aynı kaynaklar) */
  const c2 = grafikKutu(s, { baslik: '2026 aylık giriş ve çıkış', aciklama: 'Kişi sayısı, V.İ. hariç · girişler işe alım listesinden, çıkışlar turnover tablosundan', lejant: [['Giriş', R.giris], ['Çıkış', R.cikis]] });
  const g2 = O.grafik(c2, { type: 'bar', data: { labels: M.aylar.map(yildiz), datasets: [
    { label: 'Giriş', data: M.girisAy, backgroundColor: R.giris, maxBarThickness: 22, categoryPercentage: 0.8, barPercentage: 0.88, datalabels: O.etiket.ust({ secim: 'hepsi', boyut: 11, renk: R.giris }) },
    { label: 'Çıkış', data: M.cikisAy, backgroundColor: R.cikis, maxBarThickness: 22, categoryPercentage: 0.8, barPercentage: 0.88, datalabels: O.etiket.ust({ secim: 'hepsi', boyut: 11, renk: R.cikis }) }
  ] }, options: ortak() });
  yaziGelinceGuncelle(g1, g2);
}
/* responsive:false + animasyonsuz grafik tek seferde çizilir; Inter henüz yüklenmediyse değer etiketleri yedek (serif)
   yazıyla kalır. Yazı tipi yüklenince bir kez yeniden çiz (sayfa değiştiyse grafik yok edilmiştir: ctx null). */
function yaziGelinceGuncelle(...grafikler) {
  if (!document.fonts || !document.fonts.load) return;
  Promise.all(['600 11px Inter', '700 11px Inter', '400 12px Inter'].map((f) => document.fonts.load(f)))
    .then(() => grafikler.forEach((g) => { try { if (g && g.ctx) g.update('none'); } catch (e) { /* sayfa kapandı */ } }))
    .catch(() => { /* yazı tipi yüklenemezse sistem yazısı kalır */ });
}

function panellerCiz(t, M, dip) {
  const s = O.el('div', { class: 'oz-satir oz-paneller uc' });
  t.insertBefore(s, dip || null);
  /* A — Arabuluculuk (30.11.2026: "Kadro bileşimi" paneli kaldırıldı, yerine). Sayım Arabuluculuk sayfasıyla aynı. */
  s.append(arbCiz(M));

  /* B — Çıkış nedenleri (V.İ. hariç; toplam = yıl çıkışı) */
  const b = O.el('div', { class: 'oz-kutu', data: { k: 'nedenler' } });
  const esit = M.cikis !== null && M.nedenToplam === M.cikis;
  b.append(O.el('div', { class: 'oz-kutu-baslik', text: '2026 çıkış nedenleri' }),
    O.el('div', { class: 'oz-kutu-alt', text: 'V.İ. hariç · toplam ' + O.sayi(M.nedenToplam) + (esit ? ' = yıl çıkışı' : (M.cikis !== null ? ' (yıl çıkışı ' + O.sayi(M.cikis) + ')' : '')) }));
  let liste = M.nedenler.slice();
  if (liste.length > 7) { const kalan = liste.slice(6).reduce((x, r) => x + r[1], 0); liste = liste.slice(0, 6).concat([['Diğer', kalan]]); }
  const mx = Math.max(1, ...liste.map((r) => r[1]));
  const ul = O.el('div', { class: 'oz-nedenler' });
  liste.forEach(([ad, v]) => ul.append(O.el('div', { class: 'oz-neden', data: { ad } },
    O.el('span', { class: 'oz-neden-ad', text: ad }),
    O.el('span', { class: 'oz-neden-ray' }, O.el('i', { style: { width: Math.max(2, v / mx * 100) + '%', background: O.nedenRengi(ad) } })),
    O.el('b', { text: O.sayi(v) }))));
  b.append(ul);
  s.append(b);
  /* C — Cari ay giriş / çıkış listesi (14.12.2026: mesai paneli kaldırıldı, yerine) */
  gcCiz(s, M);
}

/* A — Arabuluculuk: yapıldı / yapılmadı / riskli kutucukları + oran çubuğu + yapılmama nedenleri (çoktan aza) */
function arbCiz(M) {
  const R = O.RENK, A = M.arb;
  const k = O.el('div', { class: 'oz-kutu oz-arb', data: { k: 'arabuluculuk' } });
  k.append(O.el('div', { class: 'oz-kutu-baslik', text: 'Arabuluculuk · 2026 çıkışları' }));
  if (!A || !A.tot) {
    k.append(O.el('div', { class: 'oz-kutu-alt', text: 'Bu haftanın veri paketinde arabuluculuk listesi yok.' }));
    return k;
  }
  const esit = M.cikis !== null && A.tot === M.cikis;
  const yuz = (x) => O.yuzde(Math.round(x / A.tot * 100), 0);
  k.append(O.el('div', { class: 'oz-kutu-alt', text: 'V.İ. hariç · ' + O.sayi(A.tot) + ' çıkış' + (esit ? ' = yıl çıkışı' : (M.cikis !== null ? ' (yıl çıkışı ' + O.sayi(M.cikis) + ')' : '')) }));
  const kutu = (anahtar, ad, deger, alt, renk) => O.el('div', { class: 'oz-arb-kutu', '--renk': renk, data: { a: anahtar } },
    O.el('div', { class: 'oz-arb-ad', text: ad }),
    O.el('div', { class: 'oz-arb-deger', html: O.esc(O.sayi(deger)) + (alt ? '<span>' + O.esc(alt) + '</span>' : '') }));
  const kutular = O.el('div', { class: 'oz-arb-kutular' },
    kutu('yapildi', 'Yapıldı', A.yap, yuz(A.yap), R.g7),
    kutu('yapilmadi', 'Yapılmadı', A.yapm, yuz(A.yapm), R.g8));
  if (A.riskVar) kutular.append(kutu('riskli', 'Riskli kayıt', A.riskli, '', R.ht));
  k.append(kutular);
  k.append(O.el('div', { class: 'oz-arb-cubuk', 'aria-hidden': 'true' },
    O.el('i', { style: { width: (A.yap / A.tot * 100) + '%', background: R.g7 } }),
    O.el('i', { style: { width: (A.yapm / A.tot * 100) + '%', background: R.g8 } })));
  if (A.nedenler.length) {
    k.append(O.el('div', { class: 'oz-arb-alt-baslik', text: 'Yapılmama nedenleri · ' + O.sayi(A.yapm) + ' kişi' }));
    const mx = Math.max(1, ...A.nedenler.map((x) => x.sayi));
    const ul = O.el('div', { class: 'oz-nedenler oz-arb-nedenler' });
    A.nedenler.forEach((x) => ul.append(O.el('div', { class: 'oz-neden', data: { ad: x.k } },
      O.el('span', { class: 'oz-neden-ad', text: x.ad }),
      O.el('span', { class: 'oz-neden-ray' }, O.el('i', { style: { width: Math.max(2, x.sayi / mx * 100) + '%', background: x.renk } })),
      O.el('b', { text: O.sayi(x.sayi) }))));
    k.append(ul);
  }
  return k;
}

/* C — Cari ay giriş / çıkış listesi (14.12.2026 ofis sahibi: "mesai ücretlerini kaldır, cari ayda giren ve çıkanların
   isim ve pozisyonlarını getir"). İki sütun: işe girenler · ayrılanlar; sütun başında sayı (grafikteki ay sütunuyla aynı).
   Satır: ad soyad + gün / unvan · departman. Kişi adları textContent ile yazılır (innerHTML'e girmez). */
function gcCiz(s, M) {
  const R = O.RENK, G = M.gc;
  const k = O.el('div', { class: 'oz-kutu oz-gc', data: { k: 'giris-cikis' } });
  const ayMetni = G ? O.ayAdi(G.ay) + (M.yil ? ' ' + M.yil : '') : '';
  const fark = !!(G && G.cikan && G.cikisTablo !== null && G.cikisTablo !== G.cikan.length);
  k.append(O.el('div', { class: 'oz-kutu-baslik', text: (ayMetni ? ayMetni + ' · ' : '') + 'işe girenler ve ayrılanlar' }),
    O.el('div', { class: 'oz-kutu-alt', text: 'V.İ. hariç · ' + (M.ayDevam ? 'ay devam ediyor' : 'ay toplamı') + ' · en yeni üstte' +
      (fark ? ' · turnover tablosunda çıkış ' + O.sayi(G.cikisTablo) : '') }));
  s.append(k);
  if (!G) { k.append(O.el('div', { class: 'oz-gc-bos', text: 'Bu haftanın veri paketinde ay bilgisi yok.' })); return; }
  const satir = (x) => {
    const d = O.tarihCoz(x.tarih);
    const poz = [okunur(x.unvan), okunur(x.dept)].filter(Boolean).join(' · ');
    return O.el('div', { class: 'oz-gc-satir' },
      O.el('span', { class: 'oz-gc-ad', text: adOkunur(x.ad) || '—' }),
      O.el('span', { class: 'oz-gc-poz', text: poz || '—' }),
      O.el('span', { class: 'oz-gc-tarih', text: d ? d.getDate() + ' ' + O.ayKisa(d.getMonth() + 1) : '' }));
  };
  const sutun = (anahtar, ad, dizi, renk, bosMetin) => {
    const liste = O.el('div', { class: 'oz-gc-liste' });
    if (!dizi) liste.append(O.el('div', { class: 'oz-gc-bos', text: 'Veri paketinde liste yok.' }));
    else if (!dizi.length) liste.append(O.el('div', { class: 'oz-gc-bos', text: bosMetin }));
    else dizi.forEach((x) => liste.append(satir(x)));
    return O.el('div', { class: 'oz-gc-sutun', '--renk': renk, data: { s: anahtar } },
      O.el('div', { class: 'oz-gc-bas' },
        O.el('span', { class: 'oz-gc-bas-ad', text: ad }),
        O.el('b', { class: 'oz-gc-bas-say', text: dizi ? O.sayi(dizi.length) : '—' })),
      liste);
  };
  k.append(O.el('div', { class: 'oz-gc-govde' },
    sutun('giren', 'İşe girenler', G.giren, R.giris, 'Bu ay henüz işe giren yok.'),
    sutun('cikan', 'Ayrılanlar', G.cikan, R.cikis, 'Bu ay henüz ayrılan yok.')));
  sigdir(k);
}
/* Sığdırma (tuval tek sayfa, kaydırma yok): rahat (iki satır, ~5 kişi) → orta (iki satır, sıkı, ~7) → sık (tek satır, ~10)
   → çok sık (~12); yine taşan sütunda en ESKİ kayıtlar (liste en yeni üstte) "+N kişi daha" satırına iner. Satır
   yükseklikleri CSS'te SABİT: ölçüm yazı tipinden bağımsız; tuval transform ile ölçekli olsa da clientHeight/scrollHeight
   düzen ölçüsüdür (PNG/baskı aynı DOM'u kullanır). Taşan ad/pozisyon metni ayrıca "…" ile kısaltılır (kisaltTasan). */
function sigdir(k) {
  const listeler = [...k.querySelectorAll('.oz-gc-liste')];
  if (!listeler.length || listeler.some((l) => l.clientHeight < 40)) return; /* düzen yok (gizli): rahat düzen kalır */
  const tasar = (l) => l.scrollHeight > l.clientHeight + 1;
  for (const duzen of [['orta'], ['sik'], ['sik', 'coksik']]) {
    if (!listeler.some(tasar)) break;
    k.classList.remove('orta', 'sik', 'coksik');
    k.classList.add(...duzen);
  }
  listeler.forEach((l) => {
    if (!tasar(l)) return;
    const daha = O.el('div', { class: 'oz-gc-daha' });
    l.append(daha);
    let kalan = 0;
    while (daha.previousElementSibling && tasar(l)) {
      daha.previousElementSibling.remove(); kalan++;
      daha.textContent = '+' + O.sayi(kalan) + ' kişi daha · tam liste İK panosunda';
    }
  });
  kisaltTasan(k);
  /* Inter sonradan yüklenirse genişlikler değişir: kısaltma tam metinden yeniden yapılır (satır düzeni yazı tipinden bağımsız) */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (k.isConnected) kisaltTasan(k); }).catch(() => {});
}
/* html2canvas CSS "text-overflow: ellipsis"i çizmiyor (PNG'de metin harf ortasından kesik kalıyordu): taşan ad / pozisyon
   metni ölçülerek "…" ile kısaltılır, tam metin title'da (fareyle üzerine gelince görünür). Ölçüm canvas measureText ile
   (yeniden düzen hesaplatmaz); 2 px pay. */
let olcBaglam = null;
function kisaltTasan(k) {
  if (!olcBaglam) olcBaglam = document.createElement('canvas').getContext('2d');
  k.querySelectorAll('.oz-gc-ad, .oz-gc-poz').forEach((e) => {
    if (e.dataset.tam === undefined) e.dataset.tam = e.textContent;
    const tam = e.dataset.tam;
    e.textContent = tam; e.removeAttribute('title');
    if (e.scrollWidth <= e.clientWidth + 1 || !olcBaglam) return;
    const cs = getComputedStyle(e);
    olcBaglam.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const sinir = e.clientWidth - 2, kes = (m) => tam.slice(0, m).replace(/[\s·,;:\-–]+$/u, '') + '…';
    let a = 0, b = tam.length - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (olcBaglam.measureText(kes(m)).width <= sinir) a = m; else b = m - 1; }
    e.textContent = kes(a);
    e.title = tam;
  });
}

/* ==========================================================================
   ÖLÇEK · SUNUM · YAZDIR · PNG
   ========================================================================== */
function olcekle() {
  if (!sahneEl || !tuvalEl) return;
  const tam = document.fullscreenElement === sahneEl;
  const w = tam ? window.innerWidth : sahneEl.clientWidth;
  const h = tam ? window.innerHeight : Infinity;
  if (!w) return;
  const s = Math.min(w / W, h / H);
  tuvalEl.style.transform = 'scale(' + s + ')';
  tuvalEl.style.left = tam ? Math.round((w - W * s) / 2) + 'px' : '0px';
  tuvalEl.style.top = tam ? Math.round((window.innerHeight - H * s) / 2) + 'px' : '0px';
  sahneEl.style.height = tam ? '' : Math.ceil(H * s) + 'px';
}
function baskiOlcek() {
  if (!sahneEl || !tuvalEl) return;
  const s = BASKI_GENISLIK / W;
  tuvalEl.style.transform = 'scale(' + s + ')'; tuvalEl.style.left = '0px'; tuvalEl.style.top = '0px';
  sahneEl.style.height = Math.ceil(H * s) + 'px';
}
function tamEkran() {
  if (!sahneEl) return;
  if (document.fullscreenElement) { document.exitFullscreen(); return; }
  if (!sahneEl.requestFullscreen) { O.bildirim('Tarayıcı tam ekranı desteklemiyor; F11 ile tam ekrana geçebilirsiniz.'); return; }
  sahneEl.requestFullscreen().catch(() => O.bildirim('Tam ekran açılamadı; F11 ile tam ekrana geçebilirsiniz.'));
}
function h2cYukle() {
  if (window.html2canvas) return Promise.resolve();
  if (h2cSoz) return h2cSoz;
  h2cSoz = new Promise((coz, red) => {
    const s = document.createElement('script');
    s.src = H2C; s.async = true; s.crossOrigin = 'anonymous';
    s.onload = () => (window.html2canvas ? coz() : red(new Error('html2canvas yok')));
    s.onerror = () => { h2cSoz = null; s.remove(); red(new Error('html2canvas yüklenemedi')); };
    document.head.append(s);
  });
  return h2cSoz;
}
function dosyaAdi(hafta) {
  const tr = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' };
  const s = String(hafta || O.bugunDosya()).replace(/[çğıöşüÇĞİÖŞÜ]/g, (c) => tr[c]).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return 'Yonetici_Ozeti_' + (s || 'hafta') + '.png';
}
/** Tuvali 2× çözünürlükte PNG yapar (test için sonucu döndürür). */
export async function pngUret() {
  await h2cYukle();
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const kaynak = tuvalEl;
  if (!kaynak) throw new Error('tuval yok');
  return window.html2canvas(kaynak, {
    scale: 2, backgroundColor: '#f5f7fa', width: W, height: H, windowWidth: Math.max(W + 400, window.innerWidth), logging: false, useCORS: true,
    onclone: (doc) => { const t = doc.querySelector('.oz-tuval'); if (t) { t.style.transform = 'none'; t.style.left = '0px'; t.style.top = '0px'; } }
  });
}
async function pngIndir(B, dugme) {
  const ad = dosyaAdi(B.etiket && B.etiket.hafta);
  const eski = dugme.innerHTML;
  dugme.disabled = true; dugme.textContent = 'Hazırlanıyor…';
  try {
    const cv = await pngUret();
    await new Promise((coz, red) => cv.toBlob((blob) => {
      if (!blob) { red(new Error('boş görsel')); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad; a.hidden = true;
      document.body.append(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      coz();
    }, 'image/png'));
    O.bildirim('Görsel indirildi: ' + ad + ' (İndirilenler klasörü)');
  } catch (e) {
    console.warn('Yönetici özeti PNG', e);
    O.bildirim('Görsel oluşturulamadı. "Sunum görünümü"nü açıp Windows + Shift + S ile ekran görüntüsü alabilirsiniz.');
  } finally { dugme.disabled = false; dugme.innerHTML = eski; }
}

/* ==========================================================================
   STİL (sayfaya özel; tokenlar kokpit.css'ten)
   ========================================================================== */
const STIL = `
.oz-arac{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:14px}
.oz-arac-ust{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--metin-3);font-weight:600}
.oz-arac-baslik{font-family:var(--font-serif);font-size:26px;font-weight:600;color:var(--metin-marka);margin:2px 0}
.oz-arac-alt{font-size:13px;color:var(--metin-2)}
.oz-arac-sag{display:flex;gap:8px;flex-wrap:wrap}
.oz-arac-sag .btn svg{width:16px;height:16px}
.oz-arac-sag .btn-hayalet{border:1px solid var(--cizgi-3);color:var(--n-700);background:var(--n-0)}
.oz-arac-sag .btn-hayalet:hover{border-color:var(--lac-400);color:var(--lac-800)}
.oz-sahne{position:relative;width:100%;overflow:hidden}
.oz-sahne:fullscreen{background:#0e1218;width:100vw;height:100vh}
.oz-tuval{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;box-sizing:border-box;padding:22px 26px 14px;
  background:var(--n-50);font-family:var(--font-sans);color:var(--metin-1);display:flex;flex-direction:column;gap:12px;
  border-radius:14px;box-shadow:0 0 0 1px var(--cizgi-2);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.oz-bant{flex:none;height:76px;border-radius:14px;background:linear-gradient(100deg,var(--lac-950) 0%,var(--lac-850) 55%,var(--lac-800) 100%);
  display:flex;align-items:center;justify-content:space-between;padding:0 26px;color:var(--metin-ters-1)}
.oz-bant-sol{display:flex;align-items:center;gap:16px}
.oz-amblem{width:46px;height:46px;flex:none;display:block;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,.28)}
.oz-bant-ust{font-size:12px;letter-spacing:.16em;color:var(--lac-300);font-weight:600}
.oz-bant-baslik{font-family:var(--font-serif);font-size:28px;font-weight:600;line-height:1.2}
.oz-bant-baslik span{font-weight:400;font-size:21px;color:var(--lac-200)}
.oz-bant-sag{text-align:right;font-size:15px;font-weight:600}
.oz-bant-soluk{font-size:13px;font-weight:400;color:var(--lac-200);margin-top:2px}
.oz-kpiler{flex:none;display:grid;grid-template-columns:repeat(6,1fr);gap:12px;height:132px}
.oz-kpi{background:var(--n-0);border:1px solid var(--cizgi-2);border-top:4px solid var(--serit,var(--lac-800));border-radius:14px;padding:12px 16px;box-sizing:border-box;display:flex;flex-direction:column;min-width:0}
.oz-kpi-etiket{font-size:14px;font-weight:600;color:var(--n-600)}
.oz-kpi-deger{font-size:40px;font-weight:700;color:var(--lac-800);line-height:1.15;letter-spacing:-.01em;white-space:nowrap;font-variant-numeric:tabular-nums}
.oz-ayrac{color:var(--n-300);font-weight:400}
.oz-kpi-s1{font-size:13px;color:var(--n-600);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-kpi-s2{font-size:12px;color:var(--n-500);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-fark{font-weight:700}.oz-fark.iyi{color:var(--ok-600)}.oz-fark.kotu{color:var(--ht-600)}.oz-fark.notr{color:var(--n-600)}
.oz-satir{display:grid;gap:12px}
.oz-grafikler{grid-template-columns:1fr 1fr;flex:none;height:326px}
.oz-paneller{grid-template-columns:1fr 1fr;flex:1;min-height:0}
/* alt satır üç panel (arabuluculuk · çıkış nedenleri · cari ay giriş/çıkış): grafikler kısalır */
.oz-tuval.uclu .oz-kpiler{height:124px}
.oz-tuval.uclu .oz-grafikler{height:252px}
.oz-paneller.uc{grid-template-columns:1fr 1fr 1.5fr}
/* cari ay giriş / çıkış listesi (14.12.2026, mesai paneli yerine) — satır yükseklikleri SABİT (sığdırma ölçümü buna dayanır) */
.oz-gc .oz-kutu-baslik,.oz-gc .oz-kutu-alt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-gc-govde{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:10px}
.oz-gc-sutun{display:flex;flex-direction:column;min-width:0;min-height:0}
.oz-gc-bas{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;height:30px;padding:0 12px 0 10px;box-sizing:border-box;
  background:var(--lac-50);border-left:4px solid var(--renk,var(--lac-800));border-radius:8px}
.oz-gc-bas-ad{font-size:13px;font-weight:700;color:var(--n-700);white-space:nowrap}
.oz-gc-bas-say{font-size:20px;font-weight:700;line-height:1;color:var(--renk,var(--lac-800));font-variant-numeric:tabular-nums}
.oz-gc-liste{flex:1;min-height:0;overflow:hidden;margin-top:4px;display:flex;flex-direction:column}
.oz-gc-satir{flex:none;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:20px 17px;column-gap:10px;height:42px;box-sizing:border-box;
  padding:3px 4px 2px;border-bottom:1px solid var(--n-100)}
.oz-gc-ad{grid-column:1;grid-row:1;font-size:13.5px;font-weight:600;color:var(--n-800);line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-gc-poz{grid-column:1 / span 2;grid-row:2;font-size:12px;color:var(--n-600);line-height:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-gc-tarih{grid-column:2;grid-row:1;font-size:12px;color:var(--n-500);line-height:20px;white-space:nowrap;font-variant-numeric:tabular-nums}
/* orta: iki satır, sıkı */
.oz-gc.orta .oz-gc-satir{grid-template-rows:17px 14px;height:33px;padding:1px 4px 1px}
.oz-gc.orta .oz-gc-ad{font-size:12.5px;line-height:17px}
.oz-gc.orta .oz-gc-tarih{font-size:11px;line-height:17px}
.oz-gc.orta .oz-gc-poz{font-size:11px;line-height:14px}
/* sık: tek satır (ad · pozisyon · gün); çok sık: aynı, daha küçük */
.oz-gc.sik .oz-gc-satir{display:flex;align-items:center;gap:8px;height:22px;padding:0 4px}
.oz-gc.sik .oz-gc-ad{flex:0 1 auto;max-width:58%;font-size:12.5px;line-height:21px}
.oz-gc.sik .oz-gc-poz{flex:1 1 0;min-width:0;font-size:11.5px;line-height:21px}
.oz-gc.sik .oz-gc-tarih{flex:none;font-size:11px;line-height:21px}
.oz-gc.coksik .oz-gc-satir{height:18px}
.oz-gc.coksik .oz-gc-ad{font-size:11.5px;line-height:17px}
.oz-gc.coksik .oz-gc-poz,.oz-gc.coksik .oz-gc-tarih{font-size:10.5px;line-height:17px}
.oz-gc-bos{font-size:13px;color:var(--n-500);padding:10px 4px}
.oz-gc-daha{flex:none;height:18px;line-height:18px;font-size:11.5px;font-weight:600;color:var(--lac-600);padding:0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-kutu{background:var(--n-0);border:1px solid var(--cizgi-2);border-radius:14px;padding:14px 18px;box-sizing:border-box;min-width:0;min-height:0;display:flex;flex-direction:column}
.oz-kutu-ust{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.oz-kutu-baslik{font-size:17px;font-weight:700;color:var(--lac-800)}
.oz-kutu-alt{font-size:13px;color:var(--n-500);margin-top:2px}
.oz-lejant{display:flex;gap:14px;font-size:13px;color:var(--n-600);white-space:nowrap}
.oz-lejant i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.oz-lejant i.cizgi{width:16px;height:3px;border-radius:2px;vertical-align:4px}
.oz-grafik{position:relative;flex:1;min-height:0;margin-top:6px}
/* arabuluculuk paneli (30.11.2026, Kadro bileşimi yerine) */
.oz-arb-kutular{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
.oz-arb-kutu{background:var(--lac-50);border-radius:10px;padding:7px 12px 6px;border-left:4px solid var(--renk,var(--lac-800));min-width:0}
.oz-arb-ad{font-size:12px;font-weight:600;color:var(--n-600);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-arb-deger{font-size:26px;font-weight:700;color:var(--lac-800);line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap}
.oz-arb-deger span{font-size:14px;font-weight:600;color:var(--n-500);margin-left:6px}
.oz-arb-cubuk{display:flex;height:10px;border-radius:5px;overflow:hidden;margin-top:10px;background:var(--n-100)}
.oz-arb-cubuk i{display:block;height:100%}
.oz-arb-alt-baslik{font-size:12px;font-weight:600;color:var(--n-500);margin-top:14px;letter-spacing:.02em}
.oz-arb-nedenler{margin-top:8px}
.oz-arb .oz-neden{grid-template-columns:150px 1fr 40px}
.oz-kucuk-not{font-size:11px;color:var(--n-500);margin-top:4px}
.oz-nedenler{display:flex;flex-direction:column;gap:7px;margin-top:12px}
.oz-neden{display:grid;grid-template-columns:170px 1fr 44px;align-items:center;gap:12px;font-size:13.5px;color:var(--n-700)}
.oz-neden-ad{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-neden-ray{height:11px;border-radius:6px;background:var(--n-100);overflow:hidden}
.oz-neden-ray i{display:block;height:100%;border-radius:6px}
.oz-neden b{text-align:right;color:var(--metin-1);font-variant-numeric:tabular-nums}
.oz-dip{flex:none;display:flex;justify-content:space-between;font-size:12px;color:var(--n-500)}
@media print{
  @page{size:A4 landscape;margin:8mm}
  /* ölçek yalnız CSS ile (beforeprint her yazdırmada tetiklenmeyebilir): 1600 × 0,65 = 1040 px ≤ A4 yatay yazdırılabilir genişlik */
  .ust-alan,.oz-arac{display:none!important}
  .icerik,.pg,#p-oz{padding:0!important;margin:0!important}
  .oz-sahne{width:${BASKI_GENISLIK}px!important;height:${Math.ceil(H * BASKI_GENISLIK / W)}px!important;overflow:hidden!important;margin:18mm auto 0!important}
  .oz-tuval{transform:scale(${BASKI_GENISLIK / W})!important;left:0!important;top:0!important;box-shadow:none}
}
`;
