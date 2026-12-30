/*
 * Siteyi bu bilgisayarda, api/ fonksiyonlarıyla birlikte çalıştırır:  npm start
 * Panel içeriği, üyeler ve başvurular .veri/depo.json dosyasında saklanır.
 * Yalnızca bu bilgisayardan erişilir. Vercel bu dosyayı kullanmaz.
 */
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const KOK = __dirname, PORT = Number(process.env.PORT) || 3000;
const KLASOR = process.env.VERI_KLASORU || path.join(KOK, ".veri"), DOSYA = path.join(KLASOR, "depo.json");
const EN_BUYUK = 30e6;

// ---- Dosyada duran depo (api/ içinde kullanılan Redis komutları) -----
fs.mkdirSync(KLASOR, { recursive: true, mode: 0o700 });
// Dosya bozuksa burada durur; boş depoyla üzerine yazılmaz.
const depo = fs.existsSync(DOSYA) ? JSON.parse(fs.readFileSync(DOSYA, "utf8")) : { veri: {}, biter: {} };
function yaz() {
  fs.writeFileSync(DOSYA + ".yeni", JSON.stringify(depo), { mode: 0o600 });
  fs.renameSync(DOSYA + ".yeni", DOSYA);
}
const V = depo.veri;
const KOMUT = {
  GET: (k) => V[k] ?? null,
  MGET: (...k) => k.map((x) => V[x] ?? null),
  SET: (k, d, nx) => { if (nx === "NX" && V[k] !== undefined) return null; V[k] = d; delete depo.biter[k]; yaz(); return "OK"; },
  INCR: (k) => { V[k] = Number(V[k] || 0) + 1; yaz(); return V[k]; },
  EXPIRE: (k, sn) => { depo.biter[k] = Date.now() + sn * 1000; yaz(); return 1; },
  LPUSH: (k, d) => { (V[k] = V[k] || []).unshift(d); yaz(); return V[k].length; },
  LRANGE: (k, a, b) => (V[k] || []).slice(a, b + 1),
  LTRIM: (k, a, b) => { V[k] = (V[k] || []).slice(a, b + 1); yaz(); return "OK"; },
  SADD: (k, d) => { V[k] = V[k] || []; if (V[k].includes(d)) return 0; V[k].push(d); yaz(); return 1; },
  SMEMBERS: (k) => V[k] || []
};
async function calistir(ad, ...arg) {
  for (const k of Object.keys(depo.biter)) if (depo.biter[k] <= Date.now()) { delete V[k]; delete depo.biter[k]; }
  if (!KOMUT[ad]) throw new Error("Yerel depoda olmayan komut: " + ad);
  return KOMUT[ad](...arg);
}
if (!process.env.OTURUM_SIRRI) {
  if (!V["oturum-sirri"]) { V["oturum-sirri"] = crypto.randomBytes(32).toString("hex"); yaz(); }
  process.env.OTURUM_SIRRI = V["oturum-sirri"];
}
require("./api/_lib").yerelDepoKur(calistir);

// ---- HTTP ------------------------------------------------------------
const TUR = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".mp4": "video/mp4", ".webm": "video/webm" };
function metin(res, kod, m) { res.writeHead(kod, { "Content-Type": "text/plain; charset=utf-8" }); res.end(m); }
async function govdeOku(req) {
  const p = []; let n = 0;
  for await (const x of req) { n += x.length; if (n <= EN_BUYUK) p.push(x); }
  if (n > EN_BUYUK) return null;
  try { return JSON.parse(Buffer.concat(p).toString("utf8")) || {}; } catch (e) { return {}; }
}
async function istek(req, res) {
  // Yalnızca yerel adla gelen istekler (DNS rebinding'e karşı).
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || "")) return metin(res, 403, "Yasak");
  let yol;
  try { yol = decodeURIComponent(req.url.split("?")[0]); } catch (e) { return metin(res, 400, "Geçersiz adres"); }
  if (yol === "/data/canli.js") return require("./api/canli")(req, res);
  const api = yol.match(/^\/api\/([a-z]+)$/);
  if (api) {
    const f = path.join(KOK, "api", api[1] + ".js");
    if (!fs.existsSync(f)) return metin(res, 404, "Bulunamadı");
    if (req.method !== "GET") {
      req.body = await govdeOku(req);
      if (!req.body) { res.writeHead(413, { "Content-Type": "application/json; charset=utf-8" }); return res.end('{"hata":"İçerik çok büyük."}'); }
    }
    return require(f)(req, res);
  }
  if (yol.endsWith("/")) yol += "index.html";
  const dosya = path.join(KOK, yol), parca = path.relative(KOK, dosya).split(path.sep);
  // Depo (.veri), gizli dosyalar ve sunucu kodu dışarı verilmez.
  if (yol.includes("\0") || parca.some((x) => x.startsWith(".")) || ["api", "node_modules", "yerel-sunucu.js"].includes(parca[0])) return metin(res, 404, "Bulunamadı");
  fs.stat(dosya, (h, s) => {
    if (h || !s.isFile()) return metin(res, 404, "Bulunamadı");
    res.writeHead(200, { "Content-Type": TUR[path.extname(dosya).toLowerCase()] || "application/octet-stream", "Content-Length": s.size, "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(dosya).on("error", () => res.destroy()).pipe(res);
  });
}
http.createServer((req, res) => istek(req, res).catch((e) => { console.error(e); if (!res.headersSent) metin(res, 500, "Sunucu hatası"); else res.destroy(); }))
  .listen(PORT, "127.0.0.1", () => console.log("Site: http://localhost:" + PORT + "\nKayıtlar: " + DOSYA));
