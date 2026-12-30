/* Başvurular ve üyeler: yalnızca Vercel'de, yönetici girişiyle çalışır. */
(function () {
  function $(s) { return document.querySelector(s); }
  function e(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tarih(t) { return t ? new Date(t).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" }) : ""; }
  var B = [
    ["Tarih", function (x) { return tarih(x.tarih); }], ["Tür", "tur"], ["Ad soyad", "ad"], ["Telefon", "tel"], ["E-posta", "eposta"],
    ["Şehir", "sehir"], ["Meslek", "meslek"], ["Alanlar", function (x) { return (x.alanlar || []).join(", "); }], ["Mesaj", "mesaj", "uzun"], ["Üye hesabı", "hesap"]
  ];
  var U = [["Kayıt", function (x) { return tarih(x.tarih); }], ["Ad soyad", "ad"], ["E-posta", "eposta"], ["Telefon", "tel"]];
  function deger(k, x) { return typeof k[1] === "function" ? k[1](x) : x[k[1]] || ""; }
  function tablo(kap, kolon, liste, bosYazi) {
    if (!liste.length) { kap.innerHTML = '<p class="kayit-bos">' + bosYazi + "</p>"; return; }
    kap.innerHTML = "<table><thead><tr>" + kolon.map(function (k) { return "<th>" + k[0] + "</th>"; }).join("") + "</tr></thead><tbody>" +
      liste.map(function (x) { return "<tr>" + kolon.map(function (k) { return "<td" + (k[2] ? ' class="' + k[2] + '"' : "") + ">" + e(deger(k, x)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
  }
  function csv(ad, kolon, liste) {
    var hucre = function (v) { v = String(v == null ? "" : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var metin = "\ufeff" + [kolon.map(function (k) { return hucre(k[0]); }).join(";")].concat(liste.map(function (x) { return kolon.map(function (k) { return hucre(deger(k, x)); }).join(";"); })).join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([metin], { type: "text/csv;charset=utf-8" })); a.download = ad;
    document.body.append(a); a.click(); a.remove();
  }
  document.addEventListener("DOMContentLoaded", function () {
    BPD.panelOturum.then(function (o) {
      $("#hesap").textContent = o.eposta;
      if (!o.sunucu) { $("#yerel").hidden = false; return; }
      $("#sunucu-alan").hidden = false;
      Promise.all([BPD.api("basvuru"), BPD.api("uyeler")]).then(function (r) {
        var b = r[0].basvurular || [], u = r[1].uyeler || [];
        $("#b-sayi").textContent = b.length; $("#u-sayi").textContent = u.length;
        tablo($("#b-tablo"), B, b, r[0]._kod === 200 ? "Henüz başvuru yok." : e(r[0].hata || "Başvurular alınamadı."));
        tablo($("#u-tablo"), U, u, r[1]._kod === 200 ? "Henüz üye hesabı yok." : e(r[1].hata || "Üyeler alınamadı."));
        $("#b-csv").onclick = function () { csv("basvurular.csv", B, b); };
        $("#u-csv").onclick = function () { csv("uyeler.csv", U, u); };
      });
    });
  });
})();
