/* ==========================================================================
   İK DASHBOARD 2.0 · YÖNETİCİ ÖZETİ  (pano/sayfa-ozet.js)
   --------------------------------------------------------------------------
   Kurula gidecek TEK EKRANLIK özet: 16:9 tuval (1600×900), kaydırma yok, kişi adı yok.
   • Sayılar haftalık paketten okunur; ozet metrikleri (turnover %, kıdem) YENİDEN HESAPLANMAZ (KABUK §1).
   • Global departman filtresi bu sayfayı ETKİLEMEZ: özet her zaman şirket geneli (B.D, filtresiz).
   • 30.11.2026: "Kadro bileşimi" paneli (bölüm dağılımı, toplam kayıt, kıdem) KALDIRILDI, yerine ARABULUCULUK
     paneli: D.arabuluculuk — Arabuluculuk sayfasıyla AYNI kurallar (yapıldı/yapılmadı = arabulucu alanı, yüzde
     yuvarlanmış tam sayı, yapılmama nedeni = yapılmayanların not_ alanı (boş → DİĞER), riskli = risk alanı).
     Liste toplamı yıl çıkışıyla (ozet.ytd_cikis) karşılaştırılıp alt satırda yazılır.
   • Stajyer sayısı: ozet.stajyer_elle varsa o (ofis sahibinin elle verdiği sayı, 16.11.2026), yoksa ozet.stajyer_sayisi.
   • 16.11.2026 yönetici geri bildirimi: istenen/istenmeyen ve simüle yıl sonu kartları ile "Öne çıkanlar"
     paneli KALDIRILDI; V.İ. ve stajyer ayrı kart; personel grafiği Genel Bakış'takinin aynısı (çizgi, çubuk değil).
   • 30.11.2026: yemekhane paneli KALDIRILDI (ofis sahibi), yerine aylık brüt MESAİ paneli: D.mesai_aylik
     [{ay, toplam, kisi}] — Mesai sayfasıyla aynı kaynak ve aynı ay sırası (veriden). Sütun = aylık tutar (bin TL),
     ay altında mesai alan kişi sayısı, kesikli çizgi = aylık ortalama, sağ üstte dönem toplamı (Σ toplam).
     D.mesai_aylik yoksa panel çizilmez, yerleşim iki panele döner. D.yemek pakette kalsa da OKUNMAZ.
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
  /* uclu (alt satırda mesai paneli): grafik satırı kısalır — sınıf grafikler ÇİZİLMEDEN önce verilir (grafik boyutu çizimde sabitlenir) */
  tuvalEl = O.el('div', { class: 'oz-tuval' + (M.mesai ? ' uclu' : ''), 'aria-label': 'Yönetici özeti · ' + (M.hafta || '') });
  sahneEl.append(tuvalEl);
  kok.append(sahneEl);
  bantCiz(tuvalEl, M);
  kpiCiz(tuvalEl, M);
  grafiklerCiz(tuvalEl, M);
  /* dip satırı panellerden ÖNCE eklenir (paneller onun önüne girer): mesai grafiği boyutunu çizimde ölçtüğü için
     panel satırının son yüksekliği o anda belli olmalı (30.11: dip sonradan eklenince grafik alttan taşıyordu) */
  const dip = O.el('div', { class: 'oz-dip' },
    O.el('span', { text: 'Kaynak: ' + (M.hafta ? M.hafta + ' ' : '') + 'İK raporu · şirket geneli · kişi bilgisi içermez' }),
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

/* Mesai (D.mesai_aylik): Mesai sayfasıyla aynı kaynak; ay sırası veriden. Dönem toplamı = Σ toplam (Mesai sayfası
   "Toplam mesai (brüt)" ile birebir), ortalama = toplam / ay sayısı (Mesai sayfası "Aylık ortalama" ile birebir). */
function mesaiHesapla(D) {
  const ma = Array.isArray(D.mesai_aylik) ? D.mesai_aylik : [];
  const aylar = ma.map((x) => ({ ay: String((x && x.ay) || ''), tl: n(x && x.toplam), kisi: n(x && x.kisi) })).filter((x) => x.ay && x.tl !== null);
  if (!aylar.length) return null;
  const top = aylar.reduce((t, x) => t + x.tl, 0);
  return { aylar, top, ort: top / aylar.length, donem: aylar.length > 1 ? aylar[0].ay + '–' + aylar[aylar.length - 1].ay : aylar[0].ay };
}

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
    mesai: mesaiHesapla(D)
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
  const s = O.el('div', { class: 'oz-satir oz-paneller' + (M.mesai ? ' uc' : '') });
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
  if (M.mesai) mesaiCiz(s, M.mesai);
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

/* C — Fazla mesai: aylık brüt tutar sütunları (bin TL, değer etiketli) + ay altında kişi sayısı + kesikli aylık
   ortalama çizgisi; sağ üstte dönem toplamı. Kaynak D.mesai_aylik (Mesai sayfasıyla birebir). */
function mesaiCiz(s, Me) {
  const R = O.RENK;
  const k = O.el('div', { class: 'oz-kutu oz-mesai', data: { k: 'mesai' } });
  k.append(O.el('div', { class: 'oz-kutu-ust' },
    O.el('div', {},
      O.el('div', { class: 'oz-kutu-baslik', text: 'Fazla mesai · aylık brüt tutar' }),
      O.el('div', { class: 'oz-kutu-alt', text: Me.donem + ' 2026 · brüt tutar, bin TL' })),
    O.el('div', { class: 'oz-mesai-top' },
      O.el('div', { class: 'oz-mesai-top-etiket', text: (Me.donem + ' toplamı').toLocaleUpperCase('tr-TR') }),
      O.el('div', { class: 'oz-mesai-top-deger', html: O.esc(O.sayi(Me.top)) + '<span> TL</span>' }))));
  const ortBin = Math.round(Me.ort / 100) / 10;
  k.append(O.el('div', { class: 'oz-lejant oz-mesai-lejant' },
    O.el('span', {}, O.el('i', { style: { background: R.g1 } }), 'Aylık tutar'),
    O.el('span', {}, O.el('i', { class: 'cizgi kesik' }), 'Ortalama ' + O.sayi(ortBin, 1) + ' bin TL / ay'),
    O.el('span', { class: 'oz-mesai-kisi' }, 'Ay altında: mesai alan kişi')));
  const gk = O.el('div', { class: 'oz-grafik' });
  k.append(gk);
  s.append(k);
  /* grafikKutu ile aynı: boyut düzenden, responsive:false (tuval transform ile ölçekli). Başlık ve lejant satırı
     CSS'te sabit yükseklikte (yazı tipi geç yüklenince kayma olmasın); yine de yazı tipi gelince bir kez yeniden ölçülür. */
  const w = Math.max(200, gk.clientWidth || 520), h = Math.max(120, gk.clientHeight || 220);
  const c = O.el('canvas', { role: 'img', 'aria-label': 'Aylık brüt mesai tutarı', width: String(w), height: String(h), style: { width: w + 'px', height: h + 'px', display: 'block' } });
  gk.append(c);
  const bin = Me.aylar.map((x) => Math.round(x.tl / 100) / 10);
  const g = O.grafik(c, { type: 'bar', data: {
    labels: Me.aylar.map((x) => [x.ay.substring(0, 3), x.kisi !== null ? O.sayi(x.kisi) + ' kişi' : '']),
    datasets: [
      { type: 'bar', label: 'Aylık tutar', data: bin, backgroundColor: R.g1, maxBarThickness: 30, categoryPercentage: 0.8, barPercentage: 0.9, order: 2,
        /* beyaz kontur: ortalama çizgisi etiketin içinden geçse de okunur */
        datalabels: Object.assign(O.etiket.ust({ secim: 'hepsi', boyut: 11, ondalik: 1, renk: R.n800 }), { textStrokeColor: '#fff', textStrokeWidth: 3 }) },
      { type: 'line', label: 'Aylık ortalama', data: bin.map(() => ortBin), borderColor: R.n500, borderWidth: 1.5, borderDash: [5, 4],
        pointRadius: 0, pointHoverRadius: 0, fill: false, tension: 0, order: 1, datalabels: { display: false } }
    ] }, options: {
    animation: false, responsive: false, maintainAspectRatio: false, devicePixelRatio: Math.max(2, window.devicePixelRatio || 1),
    layout: { padding: { top: 18, left: 2, right: 2 } },
    scales: { x: O.eksenX({ ticks: { font: { size: 11 }, autoSkip: false } }), y: O.eksenY({ display: false, grace: '12%' }) },
    plugins: { tooltip: { filter: (it) => it.datasetIndex === 0, callbacks: {
      title: (it) => (it.length ? Me.aylar[it[0].dataIndex].ay + ' 2026' : ''),
      label: (it) => ' ' + O.para(Me.aylar[it.dataIndex].tl, 2),
      afterLabel: (it) => (Me.aylar[it.dataIndex].kisi !== null ? ' ' + O.sayi(Me.aylar[it.dataIndex].kisi) + ' kişi' : '') } } }
  } });
  yaziGelinceGuncelle(g);
  const boyutla = () => {
    if (!g || !g.ctx || !gk.isConnected) return;
    const w2 = gk.clientWidth, h2 = gk.clientHeight;
    if (w2 > 0 && h2 > 0 && (Math.abs(w2 - g.width) > 1 || Math.abs(h2 - g.height) > 1)) { try { g.resize(w2, h2); } catch (e) { /* sayfa kapandı */ } }
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(boyutla)).catch(() => {});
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
/* mesai paneli varken: grafikler kısalır, alt satır üç panel */
.oz-tuval.uclu .oz-kpiler{height:124px}
.oz-tuval.uclu .oz-grafikler{height:252px}
.oz-paneller.uc{grid-template-columns:1fr 1fr 1.35fr}
.oz-mesai-top{flex:none;text-align:right;background:var(--lac-800);color:#fff;border-radius:10px;padding:5px 12px}
.oz-mesai-top-etiket{font-size:10.5px;letter-spacing:.12em;font-weight:700;color:var(--lac-200)}
.oz-mesai-top-deger{font-size:24px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}
.oz-mesai-top-deger span{font-size:13px;font-weight:500;color:var(--lac-200)}
.oz-mesai .oz-kutu-ust{flex:none;height:50px}
.oz-mesai .oz-kutu-ust > div:first-child{min-width:0}
.oz-mesai .oz-kutu-baslik,.oz-mesai .oz-kutu-alt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-mesai-lejant{flex:none;height:18px;line-height:18px;margin-top:6px;font-size:12.5px;gap:16px}
.oz-mesai-lejant .oz-mesai-kisi{color:var(--n-500)}
/* kesikli çizgi simgesi: kenarlıkla (html2canvas gradyanı çizmiyor) */
.oz-lejant i.cizgi.kesik{background:none!important;height:0;border-top:2px dashed var(--n-500);border-radius:0;vertical-align:3px}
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
