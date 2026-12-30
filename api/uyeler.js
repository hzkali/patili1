// GET /api/uyeler  →  üye hesaplarını listeler (yalnızca yönetici, şifre özetleri hariç).
const L = require("./_lib");
module.exports = L.sar(async (req, res) => {
  if (!L.yoneticiMi(req)) return L.gonder(res, 401, { hata: "Yalnızca yönetici görebilir." });
  const epler = (await L.redis("SMEMBERS", "uyeler")) || [];
  const kayitlar = epler.length ? await L.redis("MGET", ...epler.map((e) => "uye:" + e)) : [];
  const uyeler = kayitlar.filter(Boolean).map((k) => { const u = JSON.parse(k); return { ad: u.ad, eposta: u.eposta, tel: u.tel, tarih: u.tarih }; })
    .sort((a, b) => String(b.tarih).localeCompare(String(a.tarih)));
  L.gonder(res, 200, { uyeler });
}, ["GET"]);
