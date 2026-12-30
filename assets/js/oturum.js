/*
 * Yönetim paneline (ve kayitlar.html) yalnızca yönetici girebilir.
 * Vercel'de oturum sunucuda doğrulanır (api/ben); paneldeki kayıtlar da
 * sunucuda yeniden denetlenir. Tarayıcı içi modda bu bir sayfa kapısıdır.
 */
(function () {
  var SURE = 8 * 3600e3, B = window.BPD = window.BPD || {};
  var geri = location.pathname.split("/").pop() || "admin.html";
  function reddet() { location.replace("giris.html?geri=" + encodeURIComponent(geri)); return new Promise(function () {}); }
  function yerel() {
    var h = null, o = null;
    try { var y = JSON.parse(localStorage.getItem("bpd-admin-hesap")); if (y && y.eposta && y.ozet) h = y; } catch (e) {}
    if (!h) { var d = window.ADMIN_HESAP; if (d && d.eposta && d.ozet) h = d; }
    try { o = JSON.parse(sessionStorage.getItem("bpd-oturum")); } catch (e) {}
    if (!h || !o || o.rol !== "admin" || o.sunucu || o.eposta !== h.eposta || Date.now() - o.zaman > SURE) return null;
    return { eposta: o.eposta, sunucu: false };
  }
  B.panelOturum = (B.sunucu || Promise.resolve(null)).then(function (s) {
    if (!s) { var o = yerel(); return o || reddet(); }
    return B.api("ben").then(function (j) {
      if (j._kod !== 200 || j.rol !== "admin") { if (B.oturumYaz) B.oturumYaz(null); return reddet(); }
      B.oturumYaz({ eposta: j.eposta, rol: "admin", ad: j.ad, sunucu: true });
      return { eposta: j.eposta, sunucu: true };
    });
  }).then(function (o) {
    window.BPD_OTURUM = o;
    document.documentElement.classList.remove("kilitli");
    return o;
  });
})();
