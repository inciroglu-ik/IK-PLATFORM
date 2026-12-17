/* ================================================================ WORD (.docx) OKUYUCU (17.12.2026)
   Tarayıcıda, kitaplıksız ve build'siz: .docx bir ZIP arşividir. Merkez dizinden word/document.xml (ve varsa numbering.xml,
   styles.xml) bulunur, DecompressionStream('deflate-raw') ile açılır, DOMParser ile okunur. Dosya hiçbir yere gönderilmez.
   Dönüş: { bloklar, resim, uyarilar }
     bloklar: belge sırasıyla
       { tur: 'p', metin, parcalar: [{ t, b }], hiza, liste: { isaret, madde } | null, baslik }
       { tur: 'tablo', satirlar: [[ hücre = [p blokları] ]] }
   Silinen (izlenen değişiklik) metin, alan kodları ve dipnot işaretleri alınmaz; resim / çizim yalnız "resim var" diye bildirilir. */
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const EN_COK_DOSYA = 10 * 1024 * 1024, EN_COK_XML = 20 * 1024 * 1024;

export class WordHatasi extends Error {
  constructor(kod, mesaj) { super(mesaj); this.kod = kod; }
}
const HATA = {
  bos: 'Dosya boş görünüyor.',
  buyuk: 'Dosya çok büyük (en çok 10 MB). Metni yeni bir Word belgesine kopyalayıp yeniden deneyin.',
  doc: 'Bu dosya eski Word biçiminde (.doc). Word’de açıp “Farklı Kaydet → Word Belgesi (*.docx)” ile kaydedin ve yeniden yükleyin.',
  ole: 'Bu dosya eski Word biçiminde (.doc) ya da parola korumalı. Word’de açıp (varsa parolayı kaldırıp) “Farklı Kaydet → Word Belgesi (*.docx)” ile kaydedin ve yeniden yükleyin.',
  zip: 'Dosya okunamadı: geçerli bir Word (.docx) belgesi değil ya da dosya bozuk.',
  sifre: 'Dosya parola korumalı görünüyor. Word’de parolayı kaldırıp yeniden yükleyin.',
  icerik: 'Dosyada Word belgesi içeriği (word/document.xml) bulunamadı.',
  sikistirma: 'Dosya desteklenmeyen bir sıkıştırma yöntemi kullanıyor. Word’de “Farklı Kaydet → Word Belgesi (*.docx)” ile yeniden kaydedin.',
  tarayici: 'Bu tarayıcı Word dosyasını açamıyor. Chrome ya da Edge’in güncel sürümüyle deneyin.',
  xml: 'Word belgesinin içeriği çözümlenemedi (dosya bozuk olabilir).'
};
const hata = (kod) => new WordHatasi(kod, HATA[kod] || 'Word dosyası okunamadı.');

const u16 = (v, i) => v.getUint16(i, true);
const u32 = (v, i) => v.getUint32(i, true);

/** ZIP merkez dizini → Map(ad → { yontem, sikBoy, boy, yerel, bayrak }) */
export function zipGirdileri(buf) {
  const v = new DataView(buf), n = buf.byteLength;
  if (n < 22) throw hata('zip');
  let e = -1;
  for (let i = n - 22; i >= Math.max(0, n - 22 - 65535); i--) if (u32(v, i) === 0x06054b50) { e = i; break; }
  if (e < 0) throw hata('zip');
  const say = u16(v, e + 10), cdKon = u32(v, e + 16);
  if (cdKon === 0xffffffff || cdKon >= n) throw hata('zip');
  const girdiler = new Map(), dec = new TextDecoder('utf-8');
  let p = cdKon;
  for (let k = 0; k < say; k++) {
    if (p + 46 > n || u32(v, p) !== 0x02014b50) throw hata('zip');
    const bayrak = u16(v, p + 8), yontem = u16(v, p + 10), sikBoy = u32(v, p + 20), boy = u32(v, p + 24);
    const adBoy = u16(v, p + 28), ekBoy = u16(v, p + 30), yorumBoy = u16(v, p + 32), yerel = u32(v, p + 42);
    const ad = dec.decode(new Uint8Array(buf, p + 46, Math.min(adBoy, n - p - 46)));
    girdiler.set(ad, { yontem, sikBoy, boy, yerel, bayrak });
    p += 46 + adBoy + ekBoy + yorumBoy;
  }
  return girdiler;
}
async function girdiOku(buf, g) {
  const v = new DataView(buf);
  if (g.bayrak & 1) throw hata('sifre');
  if (g.boy > EN_COK_XML) throw hata('buyuk');
  if (g.yerel + 30 > buf.byteLength || u32(v, g.yerel) !== 0x04034b50) throw hata('zip');
  const bas = g.yerel + 30 + u16(v, g.yerel + 26) + u16(v, g.yerel + 28);
  if (bas + g.sikBoy > buf.byteLength) throw hata('zip');
  const ham = new Uint8Array(buf, bas, g.sikBoy);
  if (g.yontem === 0) return new TextDecoder('utf-8').decode(ham);
  if (g.yontem !== 8) throw hata('sikistirma');
  if (typeof DecompressionStream === 'undefined') throw hata('tarayici');
  /* açılan boyut parça parça sayılır: merkez dizindeki boyut yanlış yazılmış (şişirilmiş) bir dosya sekmeyi kilitlemesin */
  let okuyucu = null;
  try {
    okuyucu = new Blob([ham]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    const parca = []; let top = 0;
    for (;;) {
      const { done, value } = await okuyucu.read();
      if (done) break;
      top += value.byteLength;
      if (top > EN_COK_XML) throw hata('buyuk');
      parca.push(value);
    }
    const tum = new Uint8Array(top); let k = 0;
    parca.forEach((p) => { tum.set(p, k); k += p.byteLength; });
    return new TextDecoder('utf-8').decode(tum);
  } catch (e) {
    if (okuyucu) okuyucu.cancel().catch(() => {});
    if (e instanceof WordHatasi) throw e;
    throw hata('zip');
  }
}
function xmlOku(s) {
  const d = new DOMParser().parseFromString(s, 'application/xml');
  if (d.getElementsByTagName('parsererror').length) throw hata('xml');
  return d;
}

/* ---- DOM yardımcıları (w: ad alanı) */
const wMi = (x, ad) => x && x.nodeType === 1 && x.namespaceURI === W && x.localName === ad;
const cocuklar = (el, ad) => (el ? Array.from(el.childNodes).filter((x) => wMi(x, ad)) : []);
const ilk = (el, ad) => cocuklar(el, ad)[0] || null;
const deger = (el) => (el ? el.getAttributeNS(W, 'val') : null);
/* <w:b/> ya da <w:b w:val="1|true|on"/> açık; w:val="0|false|off" kapalı */
const acikMi = (el) => !!el && !/^(0|false|off|none)$/i.test(deger(el) || '');

/* ---- stiller: styleId → { temel, numId, ilvl, kalin, baslik } (temel zinciri izlenir) */
function stilOku(doc) {
  const m = new Map();
  if (!doc) return m;
  Array.from(doc.getElementsByTagNameNS(W, 'style')).forEach((s) => {
    const id = s.getAttributeNS(W, 'styleId'), ad = deger(ilk(s, 'name')) || '';
    const pPr = ilk(s, 'pPr'), rPr = ilk(s, 'rPr'), np = ilk(pPr, 'numPr');
    m.set(id, { temel: deger(ilk(s, 'basedOn')), numId: np ? deger(ilk(np, 'numId')) : null, ilvl: np ? +(deger(ilk(np, 'ilvl')) || 0) : 0,
      kalin: rPr ? (ilk(rPr, 'b') ? acikMi(ilk(rPr, 'b')) : null) : null,
      baslik: /^(heading|başlık|baslik)\s*\d/i.test(ad) || /^(heading|balk|baslik)\d$/i.test(id || '') || (pPr && ilk(pPr, 'outlineLvl') ? +deger(ilk(pPr, 'outlineLvl')) <= 2 : false) });
  });
  return m;
}
function stilZinciri(stiller, id, alan) {
  for (let i = 0, s = id; s && i < 12; i++) { const x = stiller.get(s); if (!x) return null; if (x[alan] !== null && x[alan] !== undefined && x[alan] !== false) return x; s = x.temel; }
  return null;
}
/* stil kalınlığı: zincirde ilk AÇIKÇA yazılan değer (türetilmiş stil "kalın değil" diyorsa temel stile bakılmaz) */
function stilKalin(stiller, id) {
  for (let i = 0, s = id; s && i < 12; i++) { const x = stiller.get(s); if (!x) return false; if (x.kalin !== null && x.kalin !== undefined) return x.kalin; s = x.temel; }
  return false;
}

/* ---- numaralandırma: numId → soyut liste (düzey → { bicim, metin, bas }) */
function numaraOku(doc) {
  const soyut = new Map(), num = new Map();
  if (!doc) return { soyut, num };
  Array.from(doc.getElementsByTagNameNS(W, 'abstractNum')).forEach((a) => {
    const d = new Map();
    cocuklar(a, 'lvl').forEach((l) => d.set(+(l.getAttributeNS(W, 'ilvl') || 0), { bicim: deger(ilk(l, 'numFmt')) || 'decimal', metin: deger(ilk(l, 'lvlText')) || '', bas: +(deger(ilk(l, 'start')) || 1) }));
    soyut.set(a.getAttributeNS(W, 'abstractNumId'), d);
  });
  Array.from(doc.getElementsByTagNameNS(W, 'num')).forEach((n) => {
    const bas = new Map();
    cocuklar(n, 'lvlOverride').forEach((o) => { const so = ilk(o, 'startOverride'); if (so) bas.set(+(o.getAttributeNS(W, 'ilvl') || 0), +(deger(so) || 1)); });
    num.set(n.getAttributeNS(W, 'numId'), { soyut: deger(ilk(n, 'abstractNumId')), bas });
  });
  return { soyut, num };
}
const ROMA = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']];
function sayiYaz(n, bicim) {
  if (bicim === 'lowerLetter' || bicim === 'upperLetter') { let s = '', x = n; while (x > 0) { x--; s = String.fromCharCode(97 + (x % 26)) + s; x = Math.floor(x / 26); } return bicim === 'upperLetter' ? s.toUpperCase() : s; }
  if (bicim === 'lowerRoman' || bicim === 'upperRoman') { let s = '', x = n; ROMA.forEach(([d, r]) => { while (x >= d) { s += r; x -= d; } }); return bicim === 'upperRoman' ? s.toUpperCase() : s; }
  if (bicim === 'decimalZero') return String(n).padStart(2, '0');
  if (bicim === 'none') return '';
  return String(n);
}

/* ---- paragraf ve çalıştırma (run) metni */
function runMetni(r, ctx, kalinVarsayilan) {
  const rPr = ilk(r, 'rPr');
  let kalin = kalinVarsayilan;
  if (rPr) {
    const b = ilk(rPr, 'b');
    if (b) kalin = acikMi(b);
    else { const rs = deger(ilk(rPr, 'rStyle')); if (rs && stilKalin(ctx.stiller, rs)) kalin = true; }
  }
  let t = '';
  Array.from(r.childNodes).forEach((x) => {
    if (x.nodeType !== 1) return;
    if (x.namespaceURI !== W) { if (/^(drawing|pict|object)$/.test(x.localName)) ctx.resim = true; return; }
    switch (x.localName) {
      case 't': t += x.textContent; break;
      case 'tab': case 'ptab': t += '\t'; break;
      case 'br': t += (x.getAttributeNS(W, 'type') === 'page' || x.getAttributeNS(W, 'type') === 'column') ? ' ' : '\n'; break;
      case 'cr': t += '\n'; break;
      case 'noBreakHyphen': t += '-'; break;
      case 'sym': { const c = parseInt(x.getAttributeNS(W, 'char') || '', 16); t += c === 0xF0B7 || c === 0xB7 || c === 0xF0A7 || c === 0xF0D8 ? '•' : ''; break; }
      case 'drawing': case 'pict': case 'object': ctx.resim = true; break;
      default: break;   /* delText, instrText, footnoteReference, softHyphen, fldChar, lastRenderedPageBreak … */
    }
  });
  return { t, b: !!kalin };
}
function paragrafYuru(el, ctx, kalinVarsayilan, out) {
  Array.from(el.childNodes).forEach((x) => {
    if (x.nodeType !== 1) return;
    if (x.namespaceURI !== W) {
      /* mc:AlternateContent → yalnız Fallback (Choice ile aynı içerik iki kez okunmasın) */
      if (x.localName === 'AlternateContent') { const f = Array.from(x.childNodes).find((y) => y.nodeType === 1 && y.localName === 'Fallback'); if (f) paragrafYuru(f, ctx, kalinVarsayilan, out); }
      return;
    }
    const ad = x.localName;
    if (ad === 'r') out.push(runMetni(x, ctx, kalinVarsayilan));
    else if (ad === 'del' || ad === 'moveFrom' || ad === 'pPr' || ad === 'rPr') { /* silinen metin alınmaz */ }
    else if (ad === 'sdt') { const c = ilk(x, 'sdtContent'); if (c) paragrafYuru(c, ctx, kalinVarsayilan, out); }
    else if (/^(hyperlink|smartTag|ins|moveTo|fldSimple|customXml|bdo|dir|sdtContent)$/.test(ad)) paragrafYuru(x, ctx, kalinVarsayilan, out);
  });
}
function paragrafOku(p, ctx) {
  const pPr = ilk(p, 'pPr');
  const stil = deger(ilk(pPr, 'pStyle')) || '';
  const hiza = deger(ilk(pPr, 'jc')) || '';
  const stilBaslik = !!stilZinciri(ctx.stiller, stil, 'baslik');
  /* paragraf işareti biçimi (pPr/rPr/b) run'lara geçmez; yalnız stil kalınlığı geçer */
  const ham = [];
  paragrafYuru(p, ctx, stilKalin(ctx.stiller, stil), ham);
  /* aynı kalınlıktaki bitişik parçalar birleşir; sekme boşluk olur */
  const parcalar = [];
  ham.forEach((x) => {
    const t = x.t.replace(/\t+/g, ' ').replace(/ /g, ' ');
    if (!t) return;
    const son = parcalar[parcalar.length - 1];
    if (son && son.b === x.b) son.t += t; else parcalar.push({ t, b: x.b });
  });
  const metin = parcalar.map((x) => x.t).join('').replace(/[ ]{2,}/g, ' ').replace(/ *\n */g, '\n').trim();
  /* liste: doğrudan numPr ya da stil zinciri; numId 0 = liste değil */
  let numId = null, ilvl = 0;
  const np = ilk(pPr, 'numPr');
  if (np) { numId = deger(ilk(np, 'numId')); ilvl = +(deger(ilk(np, 'ilvl')) || 0); }
  else { const z = stilZinciri(ctx.stiller, stil, 'numId'); if (z) { numId = z.numId; ilvl = z.ilvl; } }
  let liste = null;
  if (numId && numId !== '0' && metin) {
    const n = ctx.numara.num.get(numId), d = n ? ctx.numara.soyut.get(n.soyut) : null, l = d ? d.get(ilvl) : null;
    if (!l || l.bicim === 'bullet') liste = { madde: true, isaret: '•' };
    else {
      const say = ctx.sayac.get(numId) || [];
      for (let i = 0; i <= ilvl; i++) if (say[i] === undefined) say[i] = (n.bas.get(i) || ((d.get(i) || {}).bas) || 1) - 1;
      say[ilvl] += 1; say.length = ilvl + 1;
      ctx.sayac.set(numId, say);
      const isaret = (l.metin || '%' + (ilvl + 1) + '.').replace(/%(\d)/g, (m, k) => { const i = +k - 1; return sayiYaz(say[i] || 1, ((d.get(i) || {}).bicim) || 'decimal'); }).trim();
      liste = { madde: false, isaret };
    }
  }
  return { tur: 'p', metin, parcalar, hiza, liste, baslik: stilBaslik };
}
function tabloOku(tbl, ctx) {
  const satirlar = [];
  cocuklar(tbl, 'tr').forEach((tr) => {
    const satir = [];
    const hucreler = [];
    Array.from(tr.childNodes).forEach((x) => { if (wMi(x, 'tc')) hucreler.push(x); else if (wMi(x, 'sdt')) cocuklar(ilk(x, 'sdtContent'), 'tc').forEach((c) => hucreler.push(c)); });
    hucreler.forEach((tc) => {
      const pler = [];
      const yuru = (el) => Array.from(el.childNodes).forEach((x) => {
        if (wMi(x, 'p')) pler.push(paragrafOku(x, ctx));
        else if (wMi(x, 'tbl')) tabloOku(x, ctx).satirlar.forEach((s) => s.forEach((h) => h.forEach((p) => pler.push(p))));
        else if (wMi(x, 'sdt')) { const c = ilk(x, 'sdtContent'); if (c) yuru(c); }
        else if (wMi(x, 'customXml')) yuru(x);
      });
      yuru(tc);
      satir.push(pler);
    });
    satirlar.push(satir);
  });
  return { tur: 'tablo', satirlar };
}
function govdeOku(body, ctx, out) {
  Array.from(body.childNodes).forEach((x) => {
    if (wMi(x, 'p')) out.push(paragrafOku(x, ctx));
    else if (wMi(x, 'tbl')) out.push(tabloOku(x, ctx));
    else if (wMi(x, 'sdt')) { const c = ilk(x, 'sdtContent'); if (c) govdeOku(c, ctx, out); }
    else if (wMi(x, 'customXml')) govdeOku(x, ctx, out);
  });
}

/** ArrayBuffer (.docx) → { bloklar, resim, uyarilar } */
export async function wordCozumle(buf) {
  if (!buf || !buf.byteLength) throw hata('bos');
  if (buf.byteLength > EN_COK_DOSYA) throw hata('buyuk');
  const v = new DataView(buf);
  /* eski .doc (OLE) imzası: D0 CF 11 E0 — parola korumalı .docx de bu kapsayıcıda gelir */
  if (buf.byteLength >= 8 && u32(v, 0) === 0xE011CFD0) throw hata('ole');
  const g = zipGirdileri(buf);
  if (g.has('EncryptedPackage')) throw hata('sifre');
  const ana = g.get('word/document.xml') || [...g.entries()].find(([k]) => /^word\/document\d*\.xml$/i.test(k))?.[1];
  if (!ana) throw hata('icerik');
  const belge = xmlOku(await girdiOku(buf, ana));
  const stilXml = g.get('word/styles.xml') ? xmlOku(await girdiOku(buf, g.get('word/styles.xml'))) : null;
  const numXml = g.get('word/numbering.xml') ? xmlOku(await girdiOku(buf, g.get('word/numbering.xml'))) : null;
  const ctx = { stiller: stilOku(stilXml), numara: numaraOku(numXml), sayac: new Map(), resim: false };
  const body = belge.getElementsByTagNameNS(W, 'body')[0];
  if (!body) throw hata('icerik');
  const bloklar = [];
  govdeOku(body, ctx, bloklar);
  return { bloklar, resim: ctx.resim, uyarilar: [] };
}
/** File → wordCozumle (uzantı / boyut ön denetimiyle) */
export async function wordDosyaOku(dosya) {
  if (!dosya) throw hata('bos');
  const ad = String(dosya.name || '').toLowerCase();
  if (/\.doc$/.test(ad)) throw hata('doc');
  if (dosya.size > EN_COK_DOSYA) throw hata('buyuk');
  return wordCozumle(await dosya.arrayBuffer());
}
