// POST /api/kayit  { ad, eposta, tel, sifre, onay }  →  üye hesabı açar.
const L = require("./_lib");
module.exports = L.sar(async (req, res) => {
  const b = await L.govde(req), ep = L.kucuk(b.eposta), ad = L.kisalt(String(b.ad || "").trim(), 120), tel = L.kisalt(String(b.tel || "").trim(), 40);
  if (!ad) return L.gonder(res, 400, { hata: "Adını ve soyadını yaz." });
  if (!L.epostaGecerli(ep)) return L.gonder(res, 400, { hata: "Geçerli bir e-posta adresi yaz." });
  const k = L.sifreKontrol(b.sifre); if (k) return L.gonder(res, 400, { hata: k });
  if (b.onay !== true) return L.gonder(res, 400, { hata: "Devam etmek için onay kutusunu işaretle." });
  if (!(await L.sinirla("kayit:" + L.ip(req), 5, 3600))) return L.gonder(res, 429, { hata: "Çok fazla hesap açıldı. Biraz sonra tekrar dene." });
  const y = await L.yerelYonetici();
  if (ep === L.kucuk(process.env.ADMIN_EPOSTA) || (y && ep === y.eposta)) return L.gonder(res, 409, { hata: "Bu e-postayla zaten bir hesap var. Giriş yap sekmesinden gir." });
  const { tuz, ozet } = await L.yeniOzet(b.sifre);
  const kayit = { ad, eposta: ep, tel, tuz, ozet, tarih: new Date().toISOString() };
  const yeni = await L.redis("SET", "uye:" + ep, JSON.stringify(kayit), "NX");
  if (yeni !== "OK") return L.gonder(res, 409, { hata: "Bu e-postayla zaten bir hesap var. Giriş yap sekmesinden gir." });
  await L.redis("SADD", "uyeler", ep);
  L.oturumAc(res, { e: ep, rol: "uye", ad });
  L.gonder(res, 201, { rol: "uye", eposta: ep, ad });
}, ["POST"]);
