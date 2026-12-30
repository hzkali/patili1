// POST /api/yonetici  →  yalnızca yerel sunucuda (npm start) yönetici hesabını belirler.
//   { eposta, sifre }  ilk kurulum   |   { eski, sifre }  şifre değiştirme (yönetici oturumuyla)
// Vercel'de kapalıdır; orada yönetici ADMIN_EPOSTA / ADMIN_SIFRE ile belirlenir.
const L = require("./_lib");
module.exports = L.sar(async (req, res) => {
  if (!L.yerelMi() || L.ortamYoneticisi()) return L.gonder(res, 403, { hata: "Yönetici bilgileri ortam değişkenleriyle belirlenir." });
  const b = await L.govde(req), var_ = await L.yerelYonetici();
  const k = L.sifreKontrol(b.sifre); if (k) return L.gonder(res, 400, { hata: k });
  let ep;
  if (var_) {
    if (b.eski === undefined) return L.gonder(res, 409, { hata: "Yönetici hesabı zaten var. Giriş Yap sayfasından gir." });
    if (!L.yoneticiMi(req)) return L.gonder(res, 401, { hata: "Önce yönetici olarak giriş yap." });
    if (!(await L.sinirla("deneme:" + L.ip(req), 10, 900))) return L.gonder(res, 429, { hata: "Çok fazla deneme yapıldı. 15 dakika sonra tekrar dene." });
    if (!L.esit(await L.ozetle(b.eski, var_.tuz), var_.ozet)) return L.gonder(res, 401, { hata: "Şu anki şifre yanlış." });
    ep = var_.eposta;
  } else {
    ep = L.kucuk(b.eposta);
    if (!L.epostaGecerli(ep)) return L.gonder(res, 400, { hata: "Geçerli bir e-posta adresi yaz." });
    if (await L.redis("GET", "uye:" + ep)) return L.gonder(res, 409, { hata: "Bu e-postayla bir üye hesabı var. Başka bir adres seç." });
  }
  await L.redis("SET", "yonetici", JSON.stringify({ eposta: ep, ...(await L.yeniOzet(b.sifre)) }));
  L.oturumAc(res, { e: ep, rol: "admin" });
  L.gonder(res, 200, { rol: "admin", eposta: ep });
}, ["POST"]);
