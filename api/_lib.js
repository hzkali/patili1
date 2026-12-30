/*
 * Vercel sunucu fonksiyonları için ortak yardımcılar.
 * Gereken ortam değişkenleri (Vercel → Settings → Environment Variables):
 *   ADMIN_EPOSTA      Yöneticinin Gmail adresi
 *   ADMIN_SIFRE       Yöneticinin şifresi (yalnızca Vercel'de durur, koda yazılmaz)
 *   OTURUM_SIRRI      Uzun, rastgele bir metin (oturum çerezini imzalar)
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
 *     (ya da KV_REST_API_URL / KV_REST_API_TOKEN) — Vercel Marketplace'ten
 *     eklenen Upstash Redis veritabanı. Üyeler, başvurular ve panel içeriği burada saklanır.
 */
const crypto = require("crypto");

const TUR = 210000;
const SURE_SN = 8 * 3600;

// ---- Redis (Upstash REST) ------------------------------------------
const R_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const R_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
// Yerel sunucu (yerel-sunucu.js) Redis yerine diske yazan bir depo takar.
let yerelDepo = null;
const yerelDepoKur = (fn) => { yerelDepo = fn; };
const yerelMi = () => !!yerelDepo;
const depoVar = () => yerelMi() || !!(R_URL && R_TOKEN);
async function redis(...komut) {
  if (!depoVar()) { const e = new Error("depo"); e.kod = 503; throw e; }
  if (yerelDepo) return yerelDepo(...komut);
  const r = await fetch(R_URL, { method: "POST", headers: { Authorization: "Bearer " + R_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(komut) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

// ---- Şifre ---------------------------------------------------------
function ozetle(sifre, tuz) {
  return new Promise((ok, no) => crypto.pbkdf2(String(sifre), Buffer.from(tuz, "hex"), TUR, 32, "sha256", (e, k) => e ? no(e) : ok(k.toString("hex"))));
}
async function yeniOzet(sifre) { const tuz = crypto.randomBytes(16).toString("hex"); return { tuz, ozet: await ozetle(sifre, tuz) }; }
function esit(a, b) { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); }
function sifreKontrol(s) {
  s = String(s || "");
  if (s.length < 8) return "Şifre en az 8 karakter olmalı.";
  if (!/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(s) || !/[0-9]/.test(s)) return "Şifrede en az bir harf ve bir rakam olsun.";
  return "";
}

// ---- Oturum çerezi (HMAC imzalı) ------------------------------------
function sir() {
  const s = process.env.OTURUM_SIRRI;
  if (!s || s.length < 16) { const e = new Error("OTURUM_SIRRI ayarlanmamış"); e.kod = 500; throw e; }
  return s;
}
function imza(veri) { return crypto.createHmac("sha256", sir()).update(veri).digest("base64url"); }
const GUVENLI = () => yerelMi() ? "" : " Secure;"; // yerelde http kullanılır
function oturumAc(res, bilgi) {
  const veri = Buffer.from(JSON.stringify({ ...bilgi, exp: Math.floor(Date.now() / 1000) + SURE_SN })).toString("base64url");
  res.setHeader("Set-Cookie", `bpd_oturum=${veri}.${imza(veri)}; Path=/; HttpOnly;${GUVENLI()} SameSite=Lax; Max-Age=${SURE_SN}`);
}
function oturumKapat(res) { res.setHeader("Set-Cookie", `bpd_oturum=; Path=/; HttpOnly;${GUVENLI()} SameSite=Lax; Max-Age=0`); }
function oturum(req) {
  const c = String(req.headers.cookie || "").split(/;\s*/).find((x) => x.startsWith("bpd_oturum="));
  if (!c) return null;
  const [veri, im] = c.slice(11).split(".");
  try {
    if (!veri || !im || !esit(im, imza(veri))) return null;
    const o = JSON.parse(Buffer.from(veri, "base64url").toString());
    return o.exp > Date.now() / 1000 ? o : null;
  } catch (e) { return null; }
}

// ---- İstek / yanıt -------------------------------------------------
function gonder(res, kod, veri) { res.statusCode = kod; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(veri)); }
async function govde(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  return {};
}
function ayniSite(req) {
  // Başka sitelerden gönderilen form isteklerini (CSRF) reddet.
  const o = req.headers.origin; if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch (e) { return false; }
}
function ip(req) { return String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "yok"; }
async function sinirla(anahtar, en, saniye) {
  if (!depoVar()) return true;
  const n = await redis("INCR", anahtar);
  if (n === 1) await redis("EXPIRE", anahtar, saniye);
  return n <= en;
}
function kucuk(v) { return String(v || "").trim().toLocaleLowerCase("tr"); }
function kisalt(v, n) { return String(v == null ? "" : v).slice(0, n); }
const epostaGecerli = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 200;

function sar(fn, yontemler) {
  return async (req, res) => {
    try {
      if (yontemler && !yontemler.includes(req.method)) return gonder(res, 405, { hata: "Bu işlem desteklenmiyor." });
      if (req.method !== "GET" && !ayniSite(req)) return gonder(res, 403, { hata: "İstek reddedildi." });
      await fn(req, res);
    } catch (e) {
      if (e.kod === 503) return gonder(res, 503, { hata: "Veritabanı henüz bağlanmadı." });
      console.error(e);
      gonder(res, e.kod || 500, { hata: "Sunucuda bir sorun oldu. Biraz sonra tekrar deneyin." });
    }
  };
}
function yoneticiMi(req) { const o = oturum(req); return o && o.rol === "admin" ? o : null; }
const ortamYoneticisi = () => !!(process.env.ADMIN_EPOSTA && process.env.ADMIN_SIFRE);
// yonetici-kur.html ile belirlenen hesap; yalnızca yerel sunucuda geçerlidir.
async function yerelYonetici() {
  if (!yerelMi() || ortamYoneticisi()) return null;
  const k = await redis("GET", "yonetici"); return k ? JSON.parse(k) : null;
}

module.exports = { yerelDepoKur, yerelMi, ortamYoneticisi, yerelYonetici, redis, depoVar, ozetle, yeniOzet, esit, sifreKontrol, oturumAc, oturumKapat, oturum, gonder, govde, ip, sinirla, kucuk, kisalt, epostaGecerli, sar, yoneticiMi };
