// /data/canli.js isteği buraya yönlenir (vercel.json). Panelden kaydedilen içerik
// varsa sitedeki data/site-data.js içeriğinin yerine geçer.
const L = require("./_lib");
module.exports = async (req, res) => {
  res.setHeader("Content-Type", "text/javascript; charset=utf-8");
  res.setHeader("Cache-Control", L.yerelMi() ? "no-store" : "public, max-age=0, s-maxage=15, stale-while-revalidate=60");
  try {
    const k = L.depoVar() ? await L.redis("GET", "icerik") : null;
    // "<" kaçışı: içerik bir <script> içinde güvenle çalışsın
    // Sonradan eklenen bölümler kayıtlı içerikte yoksa site-data.js'teki hâli kalır.
    res.end(k ? "window.SITE_DATA = Object.assign({}, window.SITE_DATA, " + k.replace(/</g, "\\u003c") + ");\nwindow.SITE_CANLI = true;\n" : "/* panelden kaydedilmiş içerik yok */\n");
  } catch (e) { res.end("/* içerik okunamadı */\n"); }
};
