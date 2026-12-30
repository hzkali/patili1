// POST /api/cikis  →  oturumu kapatır.
const L = require("./_lib");
module.exports = L.sar(async (req, res) => { L.oturumKapat(res); L.gonder(res, 200, { tamam: true }); }, ["POST"]);
