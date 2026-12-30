/*
 * Site Vercel'de, api/ klasöründeki sunucu fonksiyonlarıyla çalışıyorsa
 * giriş, üyelik ve panel kayıtları sunucuya gider. Başka bir yerde
 * (bilgisayarda dosya olarak, önizlemede) açıldığında tarayıcı içi moda düşer.
 */
(function () {
  var B = window.BPD = window.BPD || {};
  B.sunucu = !/^https?:$/.test(location.protocol) ? Promise.resolve(null) : Promise.race([
    fetch("api/durum", { cache: "no-store", credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return j && j.sunucu ? j : null; })
      .catch(function () { return null; }),
    new Promise(function (ok) { setTimeout(function () { ok(null); }, 3000); })
  ]);
  B.api = function (yol, veri) {
    var ayar = veri === undefined ? { credentials: "same-origin", cache: "no-store" }
      : { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(veri) };
    return fetch("api/" + yol, ayar).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j._kod = r.status; return j; });
    }, function () { return { _kod: 0, hata: "Sunucuya ulaşılamadı. İnternet bağlantını kontrol et." }; });
  };
  // Menüdeki "Giriş Yap / Hesabım / Yönetim Paneli" düğmesi için tarayıcıdaki kısa kayıt.
  B.oturumYaz = function (o) {
    if (o) sessionStorage.setItem("bpd-oturum", JSON.stringify({ eposta: o.eposta, rol: o.rol, ad: o.ad || "", zaman: Date.now(), sunucu: !!o.sunucu }));
    else sessionStorage.removeItem("bpd-oturum");
  };
})();
