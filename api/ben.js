// GET /api/ben  →  giriş yapan kişinin bilgileri (şifre özeti hariç).
const L = require("./_lib");
module.exports = L.sar(async (req, res) => {
  const o = L.oturum(req);
  if (!o) return L.gonder(res, 401, { hata: "Giriş yapılmadı." });
  if (o.rol === "admin") return L.gonder(res, 200, { rol: "admin", eposta: o.e });
  let u = {};
  if (L.depoVar()) { const k = await L.redis("GET", "uye:" + o.e); u = k ? JSON.parse(k) : {}; }
  L.gonder(res, 200, { rol: "uye", eposta: o.e, ad: u.ad || o.ad || "", tel: u.tel || "", tarih: u.tarih || "" });
}, ["GET"]);
