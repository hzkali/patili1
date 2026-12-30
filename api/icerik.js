// GET  /api/icerik  →  panelden kaydedilmiş site içeriği (JSON) ya da boş.
// POST /api/icerik  →  yönetici panelden içeriği siteye kaydeder.
const L = require("./_lib");
module.exports = L.sar(async (req, res) => {
  if (req.method === "POST") {
    if (!L.yoneticiMi(req)) return L.gonder(res, 401, { hata: "Yalnızca yönetici kaydedebilir." });
    const b = await L.govde(req);
    if (!b || typeof b.icerik !== "object" || !b.icerik.dernek) return L.gonder(res, 400, { hata: "İçerik geçersiz." });
    const metin = JSON.stringify(b.icerik);
    if (metin.length > (L.yerelMi() ? 25e6 : 900000)) return L.gonder(res, 413, { hata: "İçerik çok büyük. Fotoğrafları siteye dosya olarak yükleyip yolunu yazın." });
    await L.redis("SET", "icerik", metin);
    return L.gonder(res, 200, { tamam: true, zaman: new Date().toISOString() });
  }
  const k = L.depoVar() ? await L.redis("GET", "icerik") : null;
  L.gonder(res, 200, { icerik: k ? JSON.parse(k) : null });
}, ["GET", "POST"]);
