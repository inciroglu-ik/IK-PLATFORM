/* ortak/bordro-motor.js — İK Sistemi "Bordro" ve "Bütçe Planlama" hesap motoru (TAHMİNİ HESAP).

   Saf hesap modülüdür: DOM, Firebase ya da kişisel veri İÇERMEZ. ik.html ve testler aynı kodu kullanır.
   Resmî bordro üretmez; Kolay İK'daki maaş bilgisinden yasal formüllerle tahmin yapar.

   2026 parametreleri:
   - Asgari ücret brüt 33.030 TL / net 28.075,50 TL (Asgari Ücret Tespit Komisyonu, RG 2025 Aralık)
   - SGK işçi %14 + işsizlik %1; işveren %21,75 + işsizlik %2 (7566 s.K. ile işveren uzun vade +1 puan)
   - SGK tavanı = 9 × asgari ücret; taban = asgari ücret
   - Gelir vergisi (ücret) tarifesi: 190.000 / 400.000 / 1.500.000 / 5.300.000 TL → %15 / %20 / %27 / %35 / %40 (GVGT Seri 332)
   - Damga vergisi binde 7,59
   - Asgari ücrete isabet eden gelir vergisi ve damga vergisi istisnası (GVK 23/18, DVK 2 sayılı tablo IV-38)
   - 5510 s.K. m.81/ı prim indirimi: imalat dışı 2 puan, imalat 5 puan (SGK Genelgesi 2026/1)
   Sonraki yıllar için parametre bilinmiyorsa son bilinen yılın değerleri VARSAYILIR (varsayim:true). */

export const r2 = x => Math.round((Number(x) + Number.EPSILON) * 100) / 100;

export const PARAM = {
  2026: {
    yil: 2026, auBrut: 33030, tavanKat: 9,
    sgkIsci: 0.14, issizIsci: 0.01, sgkIsveren: 0.2175, issizIsveren: 0.02,
    dv: 0.00759,
    gvDilim: [[190000, 0.15], [400000, 0.20], [1500000, 0.27], [5300000, 0.35], [Infinity, 0.40]],
    puan5510: 0.02
  }
};

/* Teşvik kodları (yalnız hesaplamada desteklenenler). Hepsi TAHMİNİDİR; hak ediş koşulları (borçsuzluk, süre, kişi şartı) denetlenmez. */
export const TESVIK = {
  '05510': { ad: '5510 s.K. m.81/ı — prim indirimi', kisa: '5510 prim indirimi' },
  '06111': { ad: '4447 s.K. geçici 10 (6111) — işveren hissesinin tamamı', kisa: '6111 işveren hissesi' },
  '14857': { ad: '4857 s.K. m.30 — engelli istihdamı (taban üzerinden işveren hissesi)', kisa: '4857 engelli istihdamı' },
  'yok':   { ad: 'Teşvik uygulanmaz', kisa: 'Teşviksiz' }
};

export function parametre(yil) {
  if (PARAM[yil]) return Object.assign({}, PARAM[yil], { varsayim: false });
  const yillar = Object.keys(PARAM).map(Number).sort((a, b) => a - b);
  const once = yillar.filter(y => y <= yil);
  const kaynak = once.length ? once[once.length - 1] : yillar[0];
  return Object.assign({}, PARAM[kaynak], { yil, varsayim: true, kaynakYil: kaynak });
}

/* Artan oranlı tarife: m TL matrah için toplam vergi */
export function tarife(m, dilim) {
  if (!(m > 0)) return 0;
  let vergi = 0, alt = 0;
  for (const [ust, oran] of dilim) {
    if (m <= ust) return vergi + (m - alt) * oran;
    vergi += (ust - alt) * oran; alt = ust;
  }
  return vergi;
}

/* Asgari ücretin net tutarı (GV ve DV tamamen istisna olduğundan brüt − SGK işçi − işsizlik işçi) */
export function asgariNet(P, auBrut) {
  const b = auBrut == null ? P.auBrut : auBrut;
  return r2(b - r2(b * P.sgkIsci) - r2(b * P.issizIsci));
}

/* Bir takvim yılı için aylık asgari ücret istisnaları (tam ay). auBrutAy: 12 aylık AÜ brüt dizisi (boşsa P.auBrut).
   GV istisnası = AÜ'nün kümülatif matrahına göre o aya düşen vergi; DV istisnası = AÜ brüt × DV oranı. */
export function istisnaTablosu(P, auBrutAy) {
  const L = []; let kum = 0;
  for (let i = 0; i < 12; i++) {
    const b = (auBrutAy && auBrutAy[i]) || P.auBrut;
    const m = r2(b - r2(b * P.sgkIsci) - r2(b * P.issizIsci));
    const gv = r2(tarife(kum + m, P.gvDilim) - tarife(kum, P.gvDilim));
    kum = r2(kum + m);
    L.push({ gv, dv: r2(b * P.dv), auBrut: b });
  }
  return L;
}

/* Teşvik indirimi (işveren maliyetinden düşer). t: {kod, puan}; oran = gün/30 */
export function tesvikIndirim(t, matrah, P, oran, auBrut) {
  const kod = (t && t.kod) || '05510';
  const puan = (t && t.puan != null) ? t.puan : P.puan5510;
  if (kod === 'yok' || !(matrah > 0)) return 0;
  if (kod === '06111') return r2(matrah * P.sgkIsveren);
  if (kod === '14857') {
    const taban = r2((auBrut || P.auBrut) * oran);
    return r2(matrah * puan + Math.min(matrah, taban) * (P.sgkIsveren - puan));
  }
  return r2(matrah * puan);
}

/* Brütten tam bordro satırı.
   o: {brut, gun (0-30), kum (yıl içi önceki GV matrahı), ist:{gv,dv} (tam ay AÜ istisnası), P, auBrut, tesvik:{kod,puan}} */
export function brutHesap(o) {
  const P = o.P, g = o.gun == null ? 30 : o.gun, oran = g / 30;
  const au = o.auBrut || P.auBrut;
  const brut = r2(o.brut);
  const tavan = r2(au * P.tavanKat * oran);
  const sgkMatrah = Math.min(brut, tavan);
  const sgkIsci = r2(sgkMatrah * P.sgkIsci), issizIsci = r2(sgkMatrah * P.issizIsci);
  const gvMatrah = r2(brut - sgkIsci - issizIsci);
  const kum = o.kum || 0;
  const gvHes = r2(tarife(kum + gvMatrah, P.gvDilim) - tarife(kum, P.gvDilim));
  const gvIst = Math.min(gvHes, r2(o.ist.gv * oran));
  const gv = r2(gvHes - gvIst);
  const dvHes = r2(brut * P.dv);
  const dvIst = Math.min(dvHes, r2(o.ist.dv * oran));
  const dv = r2(dvHes - dvIst);
  const net = r2(brut - sgkIsci - issizIsci - gv - dv);
  const sgkIsv = r2(sgkMatrah * P.sgkIsveren), issizIsv = r2(sgkMatrah * P.issizIsveren);
  const tesvik = tesvikIndirim(o.tesvik, sgkMatrah, P, oran, au);
  return {
    brut, gun: g, sgkMatrah, sgkIsci, issizIsci, gvMatrah, kumOnce: kum, kumSonra: r2(kum + gvMatrah),
    gvHes, gvIst, gv, dvHes, dvIst, dv, net, sgkIsv, issizIsv, tesvik,
    tesvikKod: (o.tesvik && o.tesvik.kod) || '05510',
    maliyet: r2(brut + sgkIsv + issizIsv - tesvik)
  };
}

/* Hızlı net hesabı (ikili arama içinde nesne üretmeden) */
function netHizli(brut, g, kum, ist, P, au) {
  const oran = g / 30;
  brut = r2(brut);
  const sgkMatrah = Math.min(brut, r2(au * P.tavanKat * oran));
  const kes = r2(sgkMatrah * P.sgkIsci) + r2(sgkMatrah * P.issizIsci);
  const m = r2(brut - kes);
  const gvHes = r2(tarife(kum + m, P.gvDilim) - tarife(kum, P.gvDilim));
  const gv = r2(gvHes - Math.min(gvHes, r2(ist.gv * oran)));
  const dvHes = r2(brut * P.dv);
  const dv = r2(dvHes - Math.min(dvHes, r2(ist.dv * oran)));
  return r2(brut - kes - gv - dv);
}

/* Netten brüte: hedef nete ulaşan en küçük brüt (kuruş hassasiyetinde) */
export function nettenBrut(o) {
  const hedef = r2(o.net);
  if (!(hedef > 0)) return brutHesap(Object.assign({}, o, { brut: 0 }));
  const g = o.gun == null ? 30 : o.gun, kum = o.kum || 0, P = o.P, au = o.auBrut || P.auBrut;
  let lo = hedef, hi = hedef * 2 + 1000;
  let guvenlik = 0;
  while (netHizli(hi, g, kum, o.ist, P, au) < hedef && guvenlik++ < 20) hi *= 1.6;
  for (let i = 0; i < 48 && hi - lo > 0.004; i++) {
    const mid = (lo + hi) / 2;
    if (netHizli(mid, g, kum, o.ist, P, au) < hedef) lo = mid; else hi = mid;
  }
  let b = r2(hi);
  /* kuruş yuvarlaması: hedefe en yakın brütü seç (eşitlikte küçük olan) */
  const aday = [r2(b - 0.01), b, r2(b + 0.01)];
  let en = b, fark = Infinity;
  aday.forEach(x => { const f = Math.abs(netHizli(x, g, kum, o.ist, P, au) - hedef); if (f < fark - 1e-9) { fark = f; en = x; } });
  return brutHesap(Object.assign({}, o, { brut: en }));
}

/* ---------- Kişi-ay hesabı ---------- */
const AY_MS = 86400000;
function gunFarki(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / AY_MS); }
export function ayAnahtari(yil, ay) { return yil + '-' + String(ay + 1).padStart(2, '0'); }

/* Kişinin o aydaki geçerli ücreti: geçerlilik tarihi ay sonundan önce olan son kayıt; yoksa en eski kayıt (onceBilinmiyor) */
export function gecerliMaas(maaslar, ayBit) {
  if (!maaslar || !maaslar.length) return null;
  let s = null;
  for (const m of maaslar) if (m.bas && m.bas <= ayBit) s = m;
  if (s) return { m: s, onceBilinmiyor: false };
  return { m: maaslar[0], onceBilinmiyor: true };
}

/* Bir kişinin bir takvim yılındaki 12 aylık bordrosu.
   kisi: {giris:Date|null, cikis:Date|null, maaslar:[{bas:Date, tutar:Number, tur:'net'|'brut'}] (bas'a göre sıralı),
          stajyer:bool, ekNet:{'YYYY-MM':n}, kesinti:{'YYYY-MM':{avans,bes,icra,kesinti}}, ucretsiz:{'YYYY-MM':gün},
          tesvik:{kod, bas:Date|null, bit:Date|null}|null}
   ortam: {P, ist:[12×{gv,dv,auBrut}], puan:[12 × oran] | number}
   Dönen dizi: 12 eleman; çalışmadığı ayda null. */
export const MAAS_ALT_SINIR = 1000;   /* bunun altındaki tutarlar (ör. 1 TL) "maaş bilgisi yok" sayılır */
export function kisiYili(kisi, yil, ortam) {
  const P = ortam.P, sonuc = [];
  let kum = 0;
  for (let ay = 0; ay < 12; ay++) {
    const ayBas = new Date(yil, ay, 1), ayBit = new Date(yil, ay + 1, 0);
    if ((kisi.giris && kisi.giris > ayBit) || (kisi.cikis && kisi.cikis < ayBas)) { sonuc.push(null); continue; }
    const bas = (kisi.giris && kisi.giris > ayBas) ? kisi.giris : ayBas;
    const bit = (kisi.cikis && kisi.cikis < ayBit) ? kisi.cikis : ayBit;
    const tamAy = bas.getTime() === ayBas.getTime() && bit.getTime() === ayBit.getTime();
    const anahtar = ayAnahtari(yil, ay);
    const ucretsiz = (kisi.ucretsiz && kisi.ucretsiz[anahtar]) || 0;
    let gun = tamAy ? 30 : Math.min(30, gunFarki(bas, bit) + 1);
    gun = Math.max(0, gun - ucretsiz);
    const ist = ortam.ist[ay];
    const puan = Array.isArray(ortam.puan) ? ortam.puan[ay] : (ortam.puan != null ? ortam.puan : P.puan5510);
    const t = kisi.tesvik;
    const tesvikAktif = t && t.kod && t.kod !== '05510' && (!t.bas || t.bas <= ayBit) && (!t.bit || t.bit >= ayBas);
    const tesvik = { kod: tesvikAktif ? t.kod : '05510', puan };
    const gm = gecerliMaas(kisi.maaslar, ayBit);
    const ek = r2((kisi.ekNet && kisi.ekNet[anahtar]) || 0);
    const ks = (kisi.kesinti && kisi.kesinti[anahtar]) || null;
    const kesToplam = ks ? r2((ks.avans || 0) + (ks.bes || 0) + (ks.icra || 0) + (ks.kesinti || 0)) : 0;
    const temel = { anahtar, gun, ucretsiz, tamAy, ek, kesinti: ks, kesToplam };
    if (!gm || !(gm.m.tutar >= MAAS_ALT_SINIR)) {
      sonuc.push(Object.assign(temel, { maasYok: true, maliyet: 0, brut: 0, net: 0 }));
      continue;
    }
    const sozlesme = gm.m.tutar, tur = gm.m.tur === 'brut' ? 'brut' : 'net';
    const notlar = [];
    if (gm.onceBilinmiyor) notlar.push('onceBilinmiyor');
    if (kisi.stajyer) {
      const netS = r2(sozlesme * gun / 30 + ek);
      sonuc.push(Object.assign(temel, {
        stajyer: true, tur, sozlesme, ucretBrut: netS, ekBrut: 0, brut: netS, sgkMatrah: 0, sgkIsci: 0, issizIsci: 0,
        gvMatrah: 0, kumOnce: kum, kumSonra: kum, gvHes: 0, gvIst: 0, gv: 0, dvHes: 0, dvIst: 0, dv: 0, net: netS,
        sgkIsv: 0, issizIsv: 0, tesvik: 0, tesvikKod: '—', maliyet: netS, odenecek: r2(netS - kesToplam), notlar
      }));
      continue;
    }
    const temelO = { gun, kum, ist, P, auBrut: ist.auBrut, tesvik };
    let ucretSatir;
    if (tur === 'net') ucretSatir = nettenBrut(Object.assign({ net: r2(sozlesme * gun / 30) }, temelO));
    else ucretSatir = brutHesap(Object.assign({ brut: r2(sozlesme * gun / 30) }, temelO));
    let satir = ucretSatir;
    if (ek > 0) satir = nettenBrut(Object.assign({ net: r2(ucretSatir.net + ek) }, temelO));
    if (tur === 'net' && sozlesme < asgariNet(P, ist.auBrut) - 0.5) notlar.push('asgariAlti');
    kum = satir.kumSonra;
    sonuc.push(Object.assign(temel, satir, {
      tur, sozlesme, ucretBrut: ucretSatir.brut, ekBrut: r2(satir.brut - ucretSatir.brut),
      odenecek: r2(satir.net - kesToplam), notlar
    }));
  }
  return sonuc;
}

/* Bir yıl için ortam (parametre + istisna tablosu + 5510 puanı) */
export function ortamOlustur(yil, ayar) {
  const P = parametre(yil);
  const auAy = (ayar && ayar.auBrutAy) || null;
  if (ayar && ayar.puan5510 != null) P.puan5510 = ayar.puan5510;
  return { P, ist: istisnaTablosu(P, auAy), puan: (ayar && ayar.puanAy) || P.puan5510 };
}

/* Bir yıl için tüm kişilerin bordrosu: [{kisi, aylar:[12]}] */
export function yillikBordro(kisiler, yil, ayar) {
  const ortam = ortamOlustur(yil, ayar);
  return { yil, P: ortam.P, ist: ortam.ist, satirlar: kisiler.map(k => ({ kisi: k, aylar: kisiYili(k, yil, ortam) })) };
}

/* Aylık toplamlar (grafik/KPI için) */
export function ayToplam(yb, ay) {
  const t = { kisi: 0, maasli: 0, maasYok: 0, stajyer: 0, brut: 0, net: 0, sgkIsci: 0, issizIsci: 0, gv: 0, dv: 0, sgkIsv: 0, issizIsv: 0, tesvik: 0, ekBrut: 0, ucretBrut: 0, maliyet: 0, kesinti: 0, odenecek: 0, gun: 0 };
  yb.satirlar.forEach(s => {
    const a = s.aylar[ay]; if (!a) return;
    t.kisi++;
    if (a.maasYok) { t.maasYok++; return; }
    t.maasli++; if (a.stajyer) t.stajyer++;
    ['brut', 'net', 'sgkIsci', 'issizIsci', 'gv', 'dv', 'sgkIsv', 'issizIsv', 'tesvik', 'ekBrut', 'ucretBrut', 'maliyet', 'odenecek', 'gun'].forEach(k => { t[k] += a[k] || 0; });
    t.kesinti += a.kesToplam || 0;
  });
  Object.keys(t).forEach(k => { if (typeof t[k] === 'number' && !['kisi', 'maasli', 'maasYok', 'stajyer', 'gun'].includes(k)) t[k] = r2(t[k]); });
  return t;
}

/* ---------- Bütçe planlama (senaryo) ----------
   baslangic: 'YYYY-MM'; aySayisi: 12. adimlar (ay = 'YYYY-MM'):
   {tip:'cikis', ay, kisiler:[anahtar]}            — bu aydan itibaren bordroda yok
   {tip:'alim', ay, adet, unvan, departman, ucret, ucretTur:'net'|'brut'}
   {tip:'zam', ay, oran (yüzde), kapsam:{tur:'tumu'|'departman'|'unvan'|'kisi', degerler:[...]}}
   {tip:'asgari', ay, auBrut}                         — yeni asgari ücret; altında kalanlar yeni asgari ücrete çekilir
   {tip:'tesvik', ay, puan (yüzde puan, ör. 2 ya da 5)} */
function ayDate(k) { const m = String(k || '').match(/^(\d{4})-(\d{2})$/); return m ? new Date(+m[1], +m[2] - 1, 1) : null; }
function ayEkle(k, n) { const d = ayDate(k); d.setMonth(d.getMonth() + n); return ayAnahtari(d.getFullYear(), d.getMonth()); }
export { ayEkle };

function kopyaKisi(k) {
  return Object.assign({}, k, { maaslar: (k.maaslar || []).map(m => Object.assign({}, m)), ekNet: {}, kesinti: {}, ucretsiz: {} });
}
function kapsamda(k, kapsam) {
  if (!kapsam || kapsam.tur === 'tumu') return true;
  const d = kapsam.degerler || [];
  if (kapsam.tur === 'departman') return d.includes(k.departman || '');
  if (kapsam.tur === 'unvan') return d.includes(k.unvan || '');
  if (kapsam.tur === 'kisi') return d.includes(k.anahtar);
  return false;
}
function maasEkle(k, bas, tutar, tur) {
  k.maaslar = k.maaslar.filter(m => !(m.bas && m.bas.getTime() === bas.getTime()));
  k.maaslar.push({ bas, tutar: r2(tutar), tur });
  k.maaslar.sort((a, b) => a.bas - b.bas);
}

/* Adımları uygulayıp kişi listesi + aylık ortam değişikliklerini üretir */
export function senaryoKur(kisiler, baslangic, adimlar) {
  const basD = ayDate(baslangic);
  /* Başlangıç ayında (ya da sonrasında) çalışacak olanlar: ayrılmamış ya da çıkışı başlangıçtan sonra olanlar */
  let L = kisiler.filter(k => !k.cikis || k.cikis >= basD).map(kopyaKisi);
  const auDegisim = [], puanDegisim = [];
  const sirali = (adimlar || []).map((a, i) => Object.assign({ _i: i }, a)).filter(a => ayDate(a.ay)).sort((a, b) => (a.ay < b.ay ? -1 : a.ay > b.ay ? 1 : a._i - b._i));
  let yeniNo = 0;
  sirali.forEach(a => {
    const d = ayDate(a.ay);
    if (a.tip === 'cikis') {
      const son = new Date(d.getFullYear(), d.getMonth(), 0);
      L.forEach(k => { if ((a.kisiler || []).includes(k.anahtar)) k.cikis = (k.cikis && k.cikis < son) ? k.cikis : son; });
    } else if (a.tip === 'alim') {
      const n = Math.max(0, Math.min(500, Math.round(+a.adet || 0)));
      for (let i = 0; i < n; i++) {
        L.push({ anahtar: 'yeni-' + (++yeniNo), yeni: true, ad: (a.unvan || 'Yeni çalışan') + ' (planlanan)', unvan: a.unvan || '', departman: a.departman || '',
          giris: d, cikis: null, stajyer: false, maaslar: [{ bas: d, tutar: +a.ucret || 0, tur: a.ucretTur === 'brut' ? 'brut' : 'net' }], ekNet: {}, kesinti: {}, ucretsiz: {}, tesvik: null });
      }
    } else if (a.tip === 'zam') {
      const oran = (+a.oran || 0) / 100;
      const ayBit = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      L.forEach(k => {
        if (k.stajyer || !kapsamda(k, a.kapsam)) return;
        const g = gecerliMaas(k.maaslar, ayBit); if (!g || !(g.m.tutar >= MAAS_ALT_SINIR)) return;
        maasEkle(k, d, g.m.tutar * (1 + oran), g.m.tur);
      });
    } else if (a.tip === 'asgari') {
      const au = +a.auBrut || 0; if (!(au > 0)) return;
      auDegisim.push({ ay: a.ay, auBrut: au });
      const P = parametre(d.getFullYear());
      const yeniNet = asgariNet(P, au);
      const ayBit = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      L.forEach(k => {
        if (k.stajyer) return;
        const g = gecerliMaas(k.maaslar, ayBit); if (!g || !(g.m.tutar >= MAAS_ALT_SINIR)) return;
        if (g.m.tur === 'brut') { if (g.m.tutar < au) maasEkle(k, d, au, 'brut'); }
        else if (g.m.tutar < yeniNet) maasEkle(k, d, yeniNet, 'net');
      });
    } else if (a.tip === 'tesvik') {
      puanDegisim.push({ ay: a.ay, puan: Math.max(0, Math.min(5, +a.puan || 0)) / 100 });
    }
  });
  return { kisiler: L, auDegisim, puanDegisim };
}

/* Senaryo kişileri için baslangic'tan itibaren aySayisi ay boyunca aylık toplamlar */
export function projeksiyon(kur, baslangic, aySayisi, ayar) {
  const aylar = [];
  for (let i = 0; i < aySayisi; i++) aylar.push(ayEkle(baslangic, i));
  const yillar = [...new Set(aylar.map(k => +k.slice(0, 4)))];
  const sonuc = {};
  yillar.forEach(yil => {
    const P0 = parametre(yil);
    const auAy = [], puanAy = [];
    for (let ay = 0; ay < 12; ay++) {
      const k = ayAnahtari(yil, ay);
      let au = P0.auBrut, puan = (ayar && ayar.puan5510 != null) ? ayar.puan5510 : P0.puan5510;
      kur.auDegisim.forEach(x => { if (x.ay <= k) au = x.auBrut; });
      kur.puanDegisim.forEach(x => { if (x.ay <= k) puan = x.puan; });
      auAy.push(au); puanAy.push(puan);
    }
    const yb = yillikBordro(kur.kisiler, yil, { auBrutAy: auAy, puanAy, puan5510: ayar && ayar.puan5510 });
    for (let ay = 0; ay < 12; ay++) { const k = ayAnahtari(yil, ay); if (aylar.includes(k)) sonuc[k] = ayToplam(yb, ay); }
    sonuc['_P' + yil] = yb.P;
  });
  return { aylar, toplam: aylar.map(k => sonuc[k]), P: yillar.map(y => sonuc['_P' + y]) };
}

/* Mevcut gidişat, senaryo ve her adımın 12 aylık etkisi */
export function senaryoHesapla(kisiler, senaryo, ayar) {
  const bas = senaryo.baslangic, n = senaryo.aySayisi || 12, adimlar = senaryo.adimlar || [];
  const mevcut = projeksiyon(senaryoKur(kisiler, bas, []), bas, n, ayar);
  const sirali = adimlar.map((a, i) => Object.assign({ _i: i }, a)).sort((a, b) => (a.ay < b.ay ? -1 : a.ay > b.ay ? 1 : a._i - b._i));
  const etkiler = []; let onceki = mevcut, son = mevcut;
  for (let i = 0; i < sirali.length; i++) {
    const p = projeksiyon(senaryoKur(kisiler, bas, sirali.slice(0, i + 1)), bas, n, ayar);
    const fark = r2(p.toplam.reduce((s, x) => s + x.maliyet, 0) - onceki.toplam.reduce((s, x) => s + x.maliyet, 0));
    etkiler.push({ adim: sirali[i], index: sirali[i]._i, fark });
    onceki = p; son = p;
  }
  const top = pr => r2(pr.toplam.reduce((s, x) => s + x.maliyet, 0));
  return { mevcut, senaryo: son, etkiler, mevcutToplam: top(mevcut), senaryoToplam: top(son) };
}
