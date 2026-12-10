/* Savunma Talepleri — taranmış savunma belgesinden metin okuma (10.12.2026).
   YALNIZ TARAYICIDA çalışır: belge hiçbir sunucuya / servise gönderilmez. CDN'den yalnız okuma kütüphaneleri iner
   (pdf.js, gerekirse Tesseract.js + Türkçe dil verisi); ilk kullanımda indirilir, sonra tarayıcı önbelleğindedir.
   1) PDF'in yazı katmanı (bilgisayarda yazılıp PDF'e basılmış ya da "aranabilir PDF" tarayan cihazlar) → doğrudan okunur.
   2) Yazı katmanı yoksa (taranmış görüntü) sayfa görüntüsünden OCR (Türkçe). Basılı yazı iyi okunur; el yazısında hata olabilir —
      ekranda düzenlenebilir alana gelir, İK belgeyle karşılaştırır.
   Dönüş: [{ metin, kaynak: 'metin' | 'ocr', guven (0-100) }] (sayfa başına) */
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
const PDFJS_ISCI = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
const TESSERACT = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';

const YUKLENEN = new Map();
function betikYukle(src, hazir) {
  if (hazir()) return Promise.resolve();
  if (YUKLENEN.has(src)) return YUKLENEN.get(src);
  const p = new Promise((ok, ret) => {
    const s = document.createElement('script');
    s.src = src; s.async = true; s.crossOrigin = 'anonymous';
    s.onload = () => (hazir() ? ok() : ret(new Error('Okuma aracı yüklenemedi.')));
    s.onerror = () => { YUKLENEN.delete(src); ret(new Error('Okuma aracı indirilemedi (internet bağlantısını kontrol edin).')); };
    document.head.append(s);
  });
  YUKLENEN.set(src, p);
  return p;
}

/* pdf.js metin parçalarını satırlara dizer (aynı yükseklik → aynı satır) */
function satirla(items) {
  const satirlar = [];
  let son = null;
  for (const it of items) {
    const str = String(it.str || '');
    const y = it.transform ? Math.round(it.transform[5]) : 0;
    if (str.trim()) {
      if (son && !son.bitti && Math.abs(son.y - y) < 3) son.t += (/\s$/.test(son.t) || /^\s/.test(str) ? '' : ' ') + str;
      else { son = { y, t: str, bitti: false }; satirlar.push(son); }
    }
    if (it.hasEOL && son) son.bitti = true;
  }
  return satirlar.map((s) => s.t.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
}

/** bytes: Uint8Array (PDF). o: { ilerleme(metin), enFazlaSayfa (8), ocr (true) } */
export async function pdfMetinleri(bytes, o = {}) {
  const ilerle = typeof o.ilerleme === 'function' ? o.ilerleme : () => {};
  ilerle('Okuma aracı hazırlanıyor…');
  await betikYukle(PDFJS, () => !!window.pdfjsLib);
  const lib = window.pdfjsLib;
  lib.GlobalWorkerOptions.workerSrc = PDFJS_ISCI;
  const pdf = await lib.getDocument({ data: bytes, isEvalSupported: false }).promise;
  const n = Math.min(pdf.numPages, o.enFazlaSayfa || 8);
  const sayfalar = [];
  let isci = null;
  try {
    for (let i = 1; i <= n; i++) {
      const sayfa = await pdf.getPage(i);
      ilerle('Sayfa ' + i + ' / ' + n + ' okunuyor…');
      const metin = satirla((await sayfa.getTextContent()).items);
      if (metin.replace(/\s/g, '').length >= 40) { sayfalar.push({ metin, kaynak: 'metin', guven: 100 }); continue; }
      if (o.ocr === false) { sayfalar.push({ metin: '', kaynak: 'yok', guven: 0 }); continue; }
      ilerle('Sayfa ' + i + ' / ' + n + ' görüntüden okunuyor (ilk seferde biraz sürebilir)…');
      if (!isci) {
        await betikYukle(TESSERACT, () => !!window.Tesseract);
        isci = await window.Tesseract.createWorker('tur', 1, { logger: () => {} });
      }
      const vp = sayfa.getViewport({ scale: 2 });
      const tuval = document.createElement('canvas');
      tuval.width = Math.ceil(vp.width); tuval.height = Math.ceil(vp.height);
      const cx = tuval.getContext('2d');
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, tuval.width, tuval.height);
      await sayfa.render({ canvasContext: cx, viewport: vp }).promise;
      const r = await isci.recognize(tuval);
      sayfalar.push({ metin: String((r && r.data && r.data.text) || ''), kaynak: 'ocr', guven: Math.round((r && r.data && r.data.confidence) || 0) });
      tuval.width = tuval.height = 0;
    }
  } finally {
    if (isci) { try { await isci.terminate(); } catch (e) { /* yok say */ } }
    try { pdf.destroy(); } catch (e) { /* yok say */ }
  }
  return sayfalar;
}

/** base64 parçalarından (Firestore tarama/x_i) Uint8Array */
export function base64Bayt(b64) {
  const bin = atob(String(b64 || ''));
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}
