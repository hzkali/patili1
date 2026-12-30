// Sitenin Vercel'de sunucu fonksiyonlarıyla çalışıp çalışmadığını bildirir.
const L = require("./_lib");
module.exports = L.sar(async (req, res) => {
  L.gonder(res, 200, { sunucu: true, depo: L.depoVar(), yerel: L.yerelMi(), yonetici: L.ortamYoneticisi() || !!(await L.yerelYonetici()) });
}, ["GET"]);
