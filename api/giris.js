// POST /api/giris  { eposta, sifre }  →  yönetici ya da üye oturumu açar.
const L = require("./_lib");
const SAHTE_TUZ = "00000000000000000000000000000000";
module.exports = L.sar(async (req, res) => {
  const b = await L.govde(req), ep = L.kucuk(b.eposta), sifre = String(b.sifre || "");
  if (!ep || !sifre) return L.gonder(res, 400, { hata: "E-posta ve şifreyi yaz." });
  if (!(await L.sinirla("deneme:" + L.ip(req), 10, 900))) return L.gonder(res, 429, { hata: "Çok fazla deneme yapıldı. 15 dakika sonra tekrar dene." });

  const aEp = L.kucuk(process.env.ADMIN_EPOSTA), aSifre = process.env.ADMIN_SIFRE || "";
  if (aEp && aSifre && ep === aEp) {
    if (L.esit(sifre, aSifre)) { L.oturumAc(res, { e: aEp, rol: "admin" }); return L.gonder(res, 200, { rol: "admin", eposta: aEp }); }
    return L.gonder(res, 401, { hata: "E-posta ya da şifre yanlış." });
  }
  const y = await L.yerelYonetici();
  if (y && ep === y.eposta) {
    if (!L.esit(await L.ozetle(sifre, y.tuz), y.ozet)) return L.gonder(res, 401, { hata: "E-posta ya da şifre yanlış." });
    L.oturumAc(res, { e: ep, rol: "admin" }); return L.gonder(res, 200, { rol: "admin", eposta: ep });
  }
  let u = null;
  if (L.depoVar()) { const k = await L.redis("GET", "uye:" + ep); u = k ? JSON.parse(k) : null; }
  const oz = await L.ozetle(sifre, u ? u.tuz : SAHTE_TUZ); // hesap yoksa da aynı süre
  if (!u || !L.esit(oz, u.ozet)) return L.gonder(res, 401, { hata: "E-posta ya da şifre yanlış." });
  L.oturumAc(res, { e: ep, rol: "uye", ad: u.ad });
  L.gonder(res, 200, { rol: "uye", eposta: ep, ad: u.ad });
}, ["POST"]);
