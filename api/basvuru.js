// POST /api/basvuru  →  Üye Ol formundan gelen başvuruyu kaydeder (giriş gerekmez).
// GET  /api/basvuru  →  başvuruları listeler (yalnızca yönetici).
const L = require("./_lib");
module.exports = L.sar(async (req, res) => {
  if (req.method === "GET") {
    if (!L.yoneticiMi(req)) return L.gonder(res, 401, { hata: "Yalnızca yönetici görebilir." });
    const liste = (await L.redis("LRANGE", "basvurular", 0, 499)).map((x) => JSON.parse(x));
    return L.gonder(res, 200, { basvurular: liste });
  }
  const b = await L.govde(req);
  if (b.web) return L.gonder(res, 200, { tamam: true }); // gizli tuzak alanı: botlar doldurur
  const ad = L.kisalt(String(b.ad || "").trim(), 120), tel = L.kisalt(String(b.tel || "").trim(), 40);
  if (!ad || !tel) return L.gonder(res, 400, { hata: "Ad soyad ve telefon gerekli." });
  if (b.onay !== true) return L.gonder(res, 400, { hata: "Onay kutusunu işaretleyin." });
  if (!(await L.sinirla("basvuru:" + L.ip(req), 5, 3600))) return L.gonder(res, 429, { hata: "Çok fazla başvuru gönderildi. Biraz sonra tekrar deneyin." });
  const o = L.oturum(req);
  const kayit = {
    tarih: new Date().toISOString(), tur: L.kisalt(b.tur, 60), ad, tel, eposta: L.kisalt(L.kucuk(b.eposta), 200),
    sehir: L.kisalt(b.sehir, 120), meslek: L.kisalt(b.meslek, 120),
    alanlar: Array.isArray(b.alanlar) ? b.alanlar.slice(0, 20).map((x) => L.kisalt(x, 80)) : [],
    mesaj: L.kisalt(b.mesaj, 3000), hesap: o && o.rol === "uye" ? o.e : ""
  };
  await L.redis("LPUSH", "basvurular", JSON.stringify(kayit));
  await L.redis("LTRIM", "basvurular", 0, 4999);
  L.gonder(res, 201, { tamam: true });
}, ["GET", "POST"]);
