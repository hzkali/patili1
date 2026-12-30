/*
 * Giriş (giris.html) ve gizli yönetici kurulumu (yonetici-kur.html)
 * - Herkes aynı "Giriş yap" ekranını kullanır. Yönetici e-postasıyla girilince
 *   yönetim paneli, üye hesabıyla girilince Hesabım sayfası açılır.
 * - Şifreler düz yazı olarak saklanmaz: PBKDF2-SHA256 + rastgele tuz.
 * - ÖNEMLİ: Sunucu olmadığı için üye hesapları yalnızca hesabın açıldığı
 *   tarayıcıda durur. Gerçek üyelik sistemi için bir sunucu ya da Firebase /
 *   Supabase gibi bir giriş servisi bağlanmalıdır (README'ye bakın).
 */
(function () {
  "use strict";
  var TEKRAR = 210000;
  var SURE = 8 * 3600e3;
  var $ = function (q) { return document.querySelector(q); };

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function hexBayt(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
  function ozetle(sifre, tuz, tur) {
    return crypto.subtle.importKey("raw", new TextEncoder().encode(sifre), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: hexBayt(tuz), iterations: tur }, k, 256);
    }).then(hex);
  }
  function esit(a, b) { if (!a || !b || a.length !== b.length) return false; var f = 0; for (var i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i); return f === 0; }
  function epostaGecerli(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function kucuk(v) { return String(v || "").trim().toLocaleLowerCase("tr"); }
  function ozetHesap(eposta, sifre, ek) {
    var tuz = hex(crypto.getRandomValues(new Uint8Array(16)));
    return ozetle(sifre, tuz, TEKRAR).then(function (oz) { var h = ek || {}; h.eposta = eposta; h.tuz = tuz; h.ozet = oz; h.tekrar = TEKRAR; return h; });
  }

  // Yönetici: önce bu tarayıcıda kaydedilen, yoksa sitedeki data/admin-hesap.js
  function yoneticiYerel() { try { var h = JSON.parse(localStorage.getItem("bpd-admin-hesap")); return h && h.eposta && h.ozet ? h : null; } catch (e) { return null; } }
  function yonetici() { var d = window.ADMIN_HESAP; return yoneticiYerel() || (d && d.eposta && d.ozet && d.tuz ? d : null); }
  // Üyeler: bu tarayıcıda, e-postaya göre
  function uyeler() { try { return JSON.parse(localStorage.getItem("bpd-uyeler")) || {}; } catch (e) { return {}; } }
  function uyeKaydet(h) { var u = uyeler(); u[h.eposta] = h; localStorage.setItem("bpd-uyeler", JSON.stringify(u)); }

  function oturumAc(eposta, rol, ad) { sessionStorage.setItem("bpd-oturum", JSON.stringify({ eposta: eposta, rol: rol, ad: ad || "", zaman: Date.now() })); }
  function oturum() { try { var o = JSON.parse(sessionStorage.getItem("bpd-oturum")); return o && (o.rol === "admin" || o.rol === "uye") && Date.now() - o.zaman < SURE ? o : null; } catch (e) { return null; } }

  function goster(id) { document.querySelectorAll(".giris-kart").forEach(function (k) { k.hidden = k.id !== id; }); var i = $("#" + id + " input:not([type=checkbox])"); if (i) i.focus(); }
  function hata(form, metin) { var p = form.querySelector(".hata"); p.textContent = metin || ""; p.hidden = !metin; }
  function mesgul(form, evet) { var b = form.querySelector("button[type=submit]"); b.dataset.yazi = b.dataset.yazi || b.textContent; b.disabled = evet; b.textContent = evet ? "Bekleyin…" : b.dataset.yazi; }
  function sifreKontrol(f) {
    var s = f.sifre.value;
    if (s.length < 8) return "Şifre en az 8 karakter olmalı.";
    if (!/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(s) || !/[0-9]/.test(s)) return "Şifrede en az bir harf ve bir rakam olsun.";
    if (s !== f.sifre2.value) return "İki şifre aynı değil.";
    return "";
  }
  function dosyaMetni(h) {
    return "/*\n * YÖNETİCİ HESABI\n * Oluşturuldu: " + new Date().toLocaleString("tr-TR") +
      "\n * Şifrenin kendisi burada yazmaz; yalnızca geri çözülemeyen bir özeti (PBKDF2-SHA256) durur.\n */\nwindow.ADMIN_HESAP = " +
      JSON.stringify({ eposta: h.eposta, tuz: h.tuz, ozet: h.ozet, tekrar: h.tekrar }, null, 2) + ";\n";
  }
  function hazir(h) {
    localStorage.setItem("bpd-admin-hesap", JSON.stringify(h));
    oturumAc(h.eposta, "admin");
    $("#hesap-metin").value = dosyaMetni(h);
    goster("hazir");
  }
  function dosyaDugmeleri() {
    var ind = $("#hesap-indir"); if (!ind) return;
    ind.addEventListener("click", function () {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([$("#hesap-metin").value], { type: "text/javascript" }));
      a.download = "admin-hesap.js"; document.body.append(a); a.click(); a.remove();
    });
    $("#hesap-kopyala").addEventListener("click", function () {
      var t = $("#hesap-metin"), d = this; t.select();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(function () { d.textContent = "Kopyalandı ✓"; setTimeout(function () { d.textContent = "Kopyala"; }, 2000); }, function () {});
    });
  }
  function yonlendir(o, geri) {
    if (o.rol === "admin") location.replace(geri && /^[a-z0-9-]+\.html$/.test(geri) ? geri : "admin.html");
    else location.replace("hesabim.html");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var bekle = window.BPD ? BPD.sunucu : Promise.resolve(null);
    bekle.then(function (sunucu) { basla(sunucu); });
  });

  function basla(sunucu) {
    var param = new URLSearchParams(location.search), mod = document.body.getAttribute("data-mod");
    if (!sunucu && (!window.crypto || !crypto.subtle)) {
      $(".giris-kap").insertAdjacentHTML("beforeend", '<p class="giris-kart hata">Bu tarayıcı güvenli şifreleme desteklemiyor. Sayfayı https:// ile açın.</p>');
      return;
    }
    dosyaDugmeleri();

    // ---- Gizli yönetici kurulumu -------------------------------------
    if (mod === "kurulum") {
      if (sunucu && sunucu.yerel) {
        if (sunucu.yonetici) return goster("zaten");
      } else if (sunucu) {
        $("#zaten h1").textContent = sunucu.yonetici ? "Yönetici hesabı Vercel'de tanımlı" : "Yönetici bilgileri Vercel'de belirlenir";
        $("#zaten .aciklama").textContent = sunucu.yonetici
          ? "Giriş Yap sayfasından yönetici e-postan ve şifrenle gir. Şifreyi değiştirmek için Vercel'de ADMIN_SIFRE değerini güncelle."
          : "Vercel projesinde Settings → Environment Variables bölümüne ADMIN_EPOSTA ve ADMIN_SIFRE ekle, sonra siteyi yeniden yayına al.";
        return goster("zaten");
      }
      else if (yonetici()) return goster("zaten");
      goster("kurulum");
      $("#kurulum-form").addEventListener("submit", function (ev) {
        ev.preventDefault();
        var f = ev.target, ep = kucuk(f.eposta.value);
        if (!epostaGecerli(ep)) return hata(f, "Geçerli bir e-posta adresi yaz.");
        if (!sunucu && uyeler()[ep]) return hata(f, "Bu e-postayla bir üye hesabı var. Başka bir adres seç.");
        var k = sifreKontrol(f); if (k) return hata(f, k);
        hata(f, ""); mesgul(f, true);
        if (sunucu) return BPD.api("yonetici", { eposta: ep, sifre: f.sifre.value }).then(function (j) {
          mesgul(f, false);
          if (j._kod !== 200) return hata(f, j.hata || "Hesap oluşturulamadı.");
          BPD.oturumYaz({ eposta: j.eposta, rol: "admin", sunucu: true }); location.replace("admin.html");
        });
        ozetHesap(ep, f.sifre.value).then(function (h) { f.reset(); mesgul(f, false); hazir(h); });
      });
      return;
    }

    // ---- Giriş sayfası -----------------------------------------------
    var cikis = param.get("cikis") !== null;
    if (cikis) { sessionStorage.removeItem("bpd-oturum"); history.replaceState(null, "", "giris.html"); if (sunucu) BPD.api("cikis", {}); }

    function sekme(kayit) {
      $("#sekme-giris").setAttribute("aria-selected", String(!kayit));
      $("#sekme-kayit").setAttribute("aria-selected", String(kayit));
      $("#giris-form").hidden = kayit; $("#kayit-form").hidden = !kayit;
      $(kayit ? "#kayit-form input" : "#giris-form input").focus();
    }
    $("#sekme-giris").addEventListener("click", function () { sekme(false); });
    $("#sekme-kayit").addEventListener("click", function () { sekme(true); });

    if (sunucu) {
      if (!cikis) BPD.api("ben").then(function (j) { if (j._kod === 200) { BPD.oturumYaz({ eposta: j.eposta, rol: j.rol, ad: j.ad, sunucu: true }); if (param.get("degistir") === null) yonlendir(j, param.get("geri")); } else { BPD.oturumYaz(null); } });
      if (param.get("degistir") !== null) {
        if (!sunucu.yerel) $("#degistir h1").textContent = "Yönetici şifresi";
        if (!sunucu.yerel) $("#degistir-form").innerHTML = '<p class="aciklama">Site Vercel\'de çalıştığı için yönetici şifresi Vercel projesinde durur. Değiştirmek için Settings → Environment Variables bölümünde ADMIN_SIFRE değerini güncelle ve siteyi yeniden yayına al.</p><p class="alt-baglanti"><a href="admin.html">Panele dön</a></p>';
        goster("degistir");
      } else goster("giris");
      if (param.get("kayit") !== null) sekme(true);
    } else {
      var o = oturum();
      if (param.get("degistir") !== null && o && o.rol === "admin" && yonetici()) goster("degistir");
      else if (o && !cikis) return yonlendir(o, param.get("geri"));
      else goster("giris");
      if (param.get("kayit") !== null) sekme(true);
    }

    // Giriş: yönetici mi üye mi, e-postaya bakılarak anlaşılır.
    var yanlis = 0, beklet = 0;
    $("#giris-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = ev.target, ep = kucuk(f.eposta.value);
      if (!ep || !f.sifre.value) return hata(f, "E-posta ve şifreyi yaz.");
      if (sunucu) {
        hata(f, ""); mesgul(f, true);
        return BPD.api("giris", { eposta: ep, sifre: f.sifre.value }).then(function (j) {
          mesgul(f, false);
          if (j._kod === 200) { BPD.oturumYaz({ eposta: j.eposta, rol: j.rol, ad: j.ad, sunucu: true }); return yonlendir(j, param.get("geri")); }
          f.sifre.value = ""; hata(f, j.hata || "Giriş yapılamadı.");
        });
      }
      if (Date.now() < beklet) return hata(f, "Çok fazla yanlış deneme. " + Math.ceil((beklet - Date.now()) / 1000) + " saniye sonra tekrar dene.");
      var y = yonetici(), h = y && y.eposta === ep ? y : uyeler()[ep], rol = h === y ? "admin" : "uye";
      hata(f, ""); mesgul(f, true);
      // Hesap yoksa da aynı süre beklenir ve aynı hata gösterilir.
      ozetle(f.sifre.value, h ? h.tuz : "00000000000000000000000000000000", h ? h.tekrar || TEKRAR : TEKRAR).then(function (oz) {
        mesgul(f, false);
        if (h && esit(oz, h.ozet)) { oturumAc(h.eposta, rol, h.ad); yonlendir({ rol: rol }, param.get("geri")); return; }
        f.sifre.value = "";
        if (++yanlis >= 5) { yanlis = 0; beklet = Date.now() + 30000; }
        hata(f, "E-posta ya da şifre yanlış.");
      });
    });

    // Hesap oluştur (üye)
    $("#kayit-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = ev.target, ep = kucuk(f.eposta.value);
      if (!f.ad.value.trim()) return hata(f, "Adını ve soyadını yaz.");
      if (!epostaGecerli(ep)) return hata(f, "Geçerli bir e-posta adresi yaz.");
      var k = sifreKontrol(f); if (k) return hata(f, k);
      if (!f.onay.checked) return hata(f, "Devam etmek için onay kutusunu işaretle.");
      hata(f, ""); mesgul(f, true);
      if (sunucu) {
        return BPD.api("kayit", { ad: f.ad.value.trim(), eposta: ep, tel: f.tel.value.trim(), sifre: f.sifre.value, onay: true }).then(function (j) {
          mesgul(f, false);
          if (j._kod === 201) { BPD.oturumYaz({ eposta: j.eposta, rol: "uye", ad: j.ad, sunucu: true }); return location.replace("hesabim.html?yeni"); }
          hata(f, j.hata || "Hesap oluşturulamadı.");
        });
      }
      var y = yonetici();
      if ((y && y.eposta === ep) || uyeler()[ep]) { mesgul(f, false); return hata(f, "Bu e-postayla zaten bir hesap var. Giriş yap sekmesinden gir."); }
      ozetHesap(ep, f.sifre.value, { ad: f.ad.value.trim(), tel: f.tel.value.trim(), tarih: new Date().toISOString() }).then(function (h) {
        try { uyeKaydet(h); } catch (e) { mesgul(f, false); return hata(f, "Hesap kaydedilemedi. Tarayıcının site verisi saklamasına izin ver."); }
        oturumAc(h.eposta, "uye", h.ad);
        location.replace("hesabim.html?yeni");
      });
    });

    // Yönetici şifre değiştir (tarayıcı içi mod ve yerel sunucu)
    var df = $("#degistir-form");
    if (!sunucu || sunucu.yerel) df.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = ev.target, y = yonetici();
      var k = sifreKontrol(f); if (k) return hata(f, k);
      hata(f, ""); mesgul(f, true);
      if (sunucu) return BPD.api("yonetici", { eski: f.eski.value, sifre: f.sifre.value }).then(function (j) {
        mesgul(f, false);
        if (j._kod !== 200) return hata(f, j.hata || "Şifre değiştirilemedi.");
        location.replace("admin.html");
      });
      ozetle(f.eski.value, y.tuz, y.tekrar || TEKRAR).then(function (oz) {
        if (!esit(oz, y.ozet)) { mesgul(f, false); return hata(f, "Şu anki şifre yanlış."); }
        return ozetHesap(y.eposta, f.sifre.value).then(function (h) { mesgul(f, false); f.reset(); hazir(h); });
      });
    });
  }
})();
