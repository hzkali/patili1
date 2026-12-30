/* Bingöl Patili Dostlar Derneği — yönetim paneli.
 * Sunucu varsa (Vercel ya da npm start) her değişiklik kendiliğinden siteye kaydedilir.
 * Sunucu yoksa taslak tarayıcıda durur, data/site-data.js indirilip sitedekinin yerine konur. */
(function () {
  "use strict";
  var ANAHTAR = "bpd-taslak";
  var ASIL = JSON.parse(JSON.stringify(window.SITE_DATA || {}));
  var D;
  try { var t = localStorage.getItem(ANAHTAR); D = t ? JSON.parse(t) : null; } catch (err) { D = null; }
  if (!D) D = JSON.parse(JSON.stringify(ASIL));
  // Eski bir taslakta sonradan eklenen bölümler yoksa sitedeki hâlinden tamamla.
  Object.keys(ASIL).forEach(function (k) { if (D[k] === undefined) D[k] = JSON.parse(JSON.stringify(ASIL[k])); });

  // ---- Alan tanımları -------------------------------------------------
  function m(k, ad, ipucu) { return { k: k, ad: ad, tip: "metin", ipucu: ipucu }; }
  function u(k, ad, ipucu) { return { k: k, ad: ad, tip: "uzun", ipucu: ipucu }; }
  function r(k, ad, ipucu) { return { k: k, ad: ad, tip: "resim", ipucu: ipucu }; }
  function p(k, ad, ipucu) { return { k: k, ad: ad, tip: "paragraflar", ipucu: ipucu }; }
  function s(k, ad, ipucu) { return { k: k, ad: ad, tip: "satirlar", ipucu: ipucu }; }
  function rr(k, ad, ipucu) { return { k: k, ad: ad, tip: "resimler", ipucu: ipucu }; }
  function sec(k, ad, secenekler) { return { k: k, ad: ad, tip: "secim", secenekler: secenekler }; }
  function n(k, ad, alanlar) { return { k: k, ad: ad, tip: "nesne", alanlar: alanlar }; }
  function l(k, ad, tekil, baslik, alanlar, ipucu) { return { k: k, ad: ad, tip: "liste", tekil: tekil, baslik: baslik, alanlar: alanlar, ipucu: ipucu }; }

  var BOLUMLER = [
    { ad: "Genel bilgiler", aciklama: "Dernek adı, logo, tanıtım ve hikâye.", alan: n("dernek", "", [
      m("ad", "Dernek adı"), m("kisaAd", "Kısa ad"), m("slogan", "Slogan"), r("logo", "Logo"),
      m("kurulusYili", "Kuruluş yılı"), u("kisaTanitim", "Kısa tanıtım", "Ana sayfanın ilk slaytında görünür."),
      u("misyon", "Misyon"), u("vizyon", "Vizyon"), p("hikaye", "Hikâyemiz", "Hakkımızda sayfasında paragraf paragraf görünür."),
      l("faaliyetler", "Neler yapıyoruz?", "Faaliyet", "baslik", [m("ikon", "Simge (emoji)"), m("baslik", "Başlık"), u("metin", "Açıklama")]),
      l("istatistikler", "Rakamlarla biz", "Rakam", "etiket", [m("sayi", "Sayı", "Örn. 350+"), m("etiket", "Ne sayısı", "Örn. Kurtarılan can")], "Boş bırakılırsa ana sayfada bu bölüm gizlenir.")
    ]) },
    { ad: "Ana sayfa görselleri", aciklama: "Gündem slaytlarının ve iki büyük bölümün görselleri.", alan: n("anasayfa", "", [
      rr("slaytGorselleri", "Gündem slayt görselleri", "Sırayla slaytların arka planı olur."),
      r("yapiyoruzGorseli", "“Neler yapıyoruz?” görseli"), r("destekGorseli", "“Nasıl destek olabilirim?” görseli")
    ]) },
    { ad: "Başkan", aciklama: "Başkanımız sayfası ve ana sayfadaki başkan bölümü.", alan: n("baskan", "", [
      m("adSoyad", "Ad soyad"), m("unvan", "Unvan"), r("foto", "Fotoğraf"), u("kisaMesaj", "Kısa mesaj", "Ana sayfada alıntı olarak görünür."),
      p("biyografi", "Biyografi"), p("mesaj", "Başkanın mesajı"),
      n("sosyal", "Sosyal medya", [m("instagram", "Instagram adresi"), m("x", "X (Twitter) adresi"), m("eposta", "E-posta")])
    ]) },
    { ad: "Yönetim kurulu", aciklama: "Hakkımızda sayfasındaki yönetim kurulu listesi.", alan: l("yonetim", "", "Üye", "adSoyad", [m("adSoyad", "Ad soyad"), m("gorev", "Görevi"), r("foto", "Fotoğraf")]) },
    { ad: "Gönüllüler", aciklama: "Her gönüllünün kendi sayfası olur.", alan: l("gonulluler", "", "Gönüllü", "adSoyad", [
      m("adSoyad", "Ad soyad"), m("id", "Sayfa adresi", "Boş bırakılırsa addan oluşturulur. Örn. ayse-yilmaz"), m("gorev", "Görevi"),
      r("foto", "Fotoğraf"), m("katilimYili", "Katılım yılı"), u("kisaTanitim", "Kısa tanıtım"), p("hakkinda", "Hakkında"),
      m("sevdigiDost", "En sevdiği dost / anısı"), rr("galeri", "Fotoğrafları"), n("sosyal", "Sosyal medya", [m("instagram", "Instagram adresi")])
    ]) },
    { ad: "Sponsorlar", aciklama: "Sponsorlarımız sayfası ve ana sayfadaki sponsor şeridi.", alan: l("sponsorlar", "", "Sponsor", "ad", [
      m("ad", "Sponsor adı"), sec("seviye", "Seviye", [["ana", "Ana sponsor"], ["altin", "Altın destekçi"], ["destekci", "Destekçi"]]),
      r("logo", "Logo"), m("web", "Web adresi"), u("aciklama", "Açıklama")
    ]) },
    { ad: "Fotoğraf galerisi", aciklama: "Kategori yazarsan galeride filtre düğmesi oluşur.", alan: l("galeri", "", "Fotoğraf", "baslik", [
      r("foto", "Fotoğraf"), m("baslik", "Başlık"), m("kategori", "Kategori", "Örn. Kurtarma, Besleme, Tedavi")
    ]) },
    { ad: "Videolar", aciklama: "YouTube bağlantısı ya da sitedeki video dosyası.", alan: l("videolar", "", "Video", "baslik", [
      m("baslik", "Başlık"), u("aciklama", "Açıklama"), { k: "youtube", ad: "YouTube bağlantısı", tip: "youtube", ipucu: "Videonun adresini yapıştır, kimliği kendisi alınır." },
      m("dosya", "Ya da video dosyası", "Örn. videos/kurtarma.mp4"), m("tarih", "Tarih")
    ]) },
    { ad: "Sahiplendirme", aciklama: "Yuva arayan dostlar ve sahiplenme koşulları.", alan: l("sahiplendirme", "", "Dost", "ad", [
      m("ad", "Adı"), sec("tur", "Türü", [["Kedi", "Kedi"], ["Köpek", "Köpek"], ["Diğer", "Diğer"]]), m("yas", "Yaşı"), m("cinsiyet", "Cinsiyeti"),
      r("foto", "Fotoğraf"), m("saglik", "Sağlık durumu", "Örn. Aşıları tam, kısırlaştırıldı"), u("aciklama", "Karakteri")
    ]) },
    { ad: "Sahiplenme koşulları", aciklama: "Sahiplendirme sayfasındaki koşullar listesi.", alan: s("sahiplendirmeKosullari", "") },
    { ad: "Bağış", aciklama: "Bağış sayfası. IBAN boşsa sayfada “yakında” yazar.", alan: n("bagis", "", [
      u("aciklama", "Giriş metni"), l("hesaplar", "Banka hesapları", "Hesap", "banka", [m("banka", "Banka"), m("hesapAdi", "Hesap adı"), m("iban", "IBAN")]),
      u("aciklamaNotu", "Hesap altı notu"), s("aynidestek", "Ayni destek listesi"), u("paylas", "Paylaş kutusu metni")
    ]) },
    { ad: "İletişim", aciklama: "İletişim sayfası ve sitenin alt kısmı.", alan: n("iletisim", "", [
      m("adres", "Adres"), m("telefon", "Telefon"), m("eposta", "E-posta"), m("whatsapp", "WhatsApp numarası", "Ülke koduyla, örn. 905xxxxxxxxx"),
      m("calismaSaatleri", "Çalışma saatleri"), m("haritaEmbed", "Google Haritalar yerleştirme adresi", "Haritada Paylaş → Harita yerleştir → src içindeki adres"),
      n("sosyal", "Sosyal medya", [m("instagram", "Instagram"), m("facebook", "Facebook"), m("x", "X (Twitter)"), m("youtube", "YouTube")])
    ]) },
    { ad: "Üyelik başvurusu", aciklama: "Üye Ol sayfasındaki metinler ve seçenekler. Başvurular İletişim bölümündeki e-posta adresine gider.", alan: n("uyelik", "", [
      m("baslik", "Sayfa başlığı"), u("giris", "Giriş metni"),
      l("turler", "Üyelik türleri", "Tür", "ad", [m("ad", "Tür adı"), u("aciklama", "Açıklama")]),
      s("alanlar", "Destek olunabilecek alanlar", "Formda işaretlenebilir kutular olarak görünür."),
      u("onayMetni", "Onay kutusunun yazısı"), u("aydinlatmaMetni", "KVKK aydınlatma metni", "Formun altında açılır metin olarak görünür.")
    ]) },
    { ad: "Duyurular", aciklama: "Ana sayfadaki Gündem slaytlarında görünür.", alan: l("duyurular", "", "Duyuru", "baslik", [m("tarih", "Tarih"), m("baslik", "Başlık"), u("metin", "Metin")]) }
  ];

  // ---- Yardımcılar ----------------------------------------------------
  var $ = function (q, k) { return (k || document).querySelector(q); };
  function el(etiket, ozellik, cocuklar) {
    var x = document.createElement(etiket);
    if (ozellik) Object.keys(ozellik).forEach(function (a) {
      if (a === "text") x.textContent = ozellik[a];
      else if (a.slice(0, 2) === "on") x.addEventListener(a.slice(2), ozellik[a]);
      else x.setAttribute(a, ozellik[a]);
    });
    (cocuklar || []).forEach(function (c) { if (c) x.append(c); });
    return x;
  }
  function bos(alanlar) {
    var o = {};
    alanlar.forEach(function (a) {
      o[a.k] = a.tip === "nesne" ? bos(a.alanlar) : (a.tip === "liste" || a.tip === "paragraflar" || a.tip === "satirlar" || a.tip === "resimler") ? [] : a.tip === "secim" ? a.secenekler[a.secenekler.length - 1][0] : "";
    });
    return o;
  }
  function kisaAd(t) {
    var harf = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };
    return String(t || "").toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, function (c) { return harf[c]; }).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function youtubeKimlik(v) {
    v = String(v || "").trim();
    var x = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return x ? x[1] : v;
  }
  function arkaPlan(kutu, src) {
    kutu.style.backgroundImage = src ? 'url("' + String(src).replace(/"/g, "%22") + '")' : "";
    kutu.textContent = src ? "" : "Görsel yok";
  }

  // ---- Kaydetme -------------------------------------------------------
  var zaman, sunucuda = false, bekliyor = false, gonderiliyor = false, uyarildi = false, tekrar;
  function degisti() {
    bekliyor = true;
    $("#durum").textContent = "Kaydediliyor…";
    clearTimeout(zaman);
    zaman = setTimeout(kaydet, 400);
  }
  function kaydet() {
    var durum = $("#durum");
    if (sunucuda) {
      // Taslak yalnızca kayıt tamamlanana kadar yedek olarak durur.
      try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch (err) {}
      sayilar(); sunucuyaYaz();
      return;
    }
    bekliyor = false;
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(D));
      var s = new Date();
      durum.textContent = "Taslak kaydedildi " + String(s.getHours()).padStart(2, "0") + ":" + String(s.getMinutes()).padStart(2, "0") + ". Herkese açmak için dosyayı indir.";
      durum.classList.add("kirli");
    } catch (err) {
      durum.textContent = "Taslak bu tarayıcıda saklanamadı.";
      bildir("Taslak saklanamadı: tarayıcı belleği dolu olabilir. Değişiklikleri kaybetmemek için şimdi site-data.js dosyasını indir.");
    }
    sayilar();
  }
  function sunucuyaYaz(elle) {
    if (gonderiliyor) return; // süren kayıt bitince yeni değişiklikler de gönderilir
    clearTimeout(zaman); clearTimeout(tekrar);
    gonderiliyor = true;
    var durum = $("#durum"), metin = JSON.stringify(D);
    durum.textContent = "Siteye kaydediliyor…";
    BPD.api("icerik", { icerik: JSON.parse(metin) }).then(function (j) {
      gonderiliyor = false;
      if (j._kod === 200) {
        ASIL = JSON.parse(metin); uyarildi = false;
        if (JSON.stringify(D) !== metin) return sunucuyaYaz(elle);
        clearTimeout(zaman); bekliyor = false;
        try { localStorage.removeItem(ANAHTAR); } catch (err) {}
        durum.textContent = "Siteye kaydedildi " + new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
        durum.classList.remove("kirli");
        if (elle) bildir("Siteye kaydedildi.");
        return;
      }
      durum.textContent = "Siteye kaydedilemedi."; durum.classList.add("kirli");
      if (j._kod === 401) {
        bekliyor = false; // taslak tarayıcıda duruyor, girişten sonra yeniden açılır
        bildir("Oturumun kapanmış. Tekrar giriş yap, değişikliklerin taslak olarak duruyor.");
        setTimeout(function () { location.href = "giris.html?geri=admin.html"; }, 1500);
        return;
      }
      if (elle || !uyarildi) { uyarildi = true; bildir(j.hata || "Kaydedilemedi. Tekrar denenecek."); }
      if (!j._kod || j._kod >= 500) tekrar = setTimeout(sunucuyaYaz, 10000);
    });
  }
  window.addEventListener("beforeunload", function (ev) { if (sunucuda && bekliyor) { ev.preventDefault(); ev.returnValue = ""; } });
  function bildir(metin) {
    var b = el("div", { class: "bildirim", role: "status", text: metin });
    document.body.append(b);
    setTimeout(function () { b.remove(); }, 5000);
  }

  // ---- Fotoğraf yükleme: büyük fotoğrafı küçültüp sayfaya gömer -----
  function resimOku(dosya, bitti) {
    if (!dosya || !/^image\//.test(dosya.type)) { bildir("Lütfen bir fotoğraf dosyası seç."); return; }
    var oku = new FileReader();
    oku.onload = function () {
      var img = new Image();
      img.onload = function () {
        var en = 1400, o = Math.min(1, en / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.round(img.width * o); c.height = Math.round(img.height * o);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        bitti(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = function () { bildir("Bu fotoğraf açılamadı."); };
      img.src = oku.result;
    };
    oku.readAsDataURL(dosya);
  }
  function resimAlani(deger, yaz) {
    var on = el("div", { class: "on" });
    arkaPlan(on, deger);
    var yol = el("input", { type: "text", placeholder: "images/galeri/foto.jpg", "aria-label": "Görsel dosya yolu" });
    yol.value = /^data:/.test(deger || "") ? "(yüklenen fotoğraf)" : (deger || "");
    yol.addEventListener("change", function () { yaz(yol.value.trim()); arkaPlan(on, yol.value.trim()); });
    var dosya = el("input", { type: "file", accept: "image/*", "aria-label": "Fotoğraf yükle" });
    dosya.addEventListener("change", function () {
      resimOku(dosya.files[0], function (veri) { yaz(veri); arkaPlan(on, veri); yol.value = "(yüklenen fotoğraf)"; });
      dosya.value = "";
    });
    var kaldir = el("button", { type: "button", class: "dugme gri kucuk", text: "Kaldır", onclick: function () { yaz(""); arkaPlan(on, ""); yol.value = ""; } });
    return el("div", { class: "resim" }, [on, el("div", { class: "sag-taraf" }, [yol, el("div", { class: "satir" }, [el("span", { class: "dugme kucuk yukle" }, [document.createTextNode("Fotoğraf yükle"), dosya]), kaldir])])]);
  }

  // ---- Form oluşturucu ------------------------------------------------
  function etiketli(a, icerik) {
    return el("label", { class: "alan" }, [a.ad ? el("span", { text: a.ad }) : null, icerik, a.ipucu ? el("small", { text: a.ipucu }) : null]);
  }
  function alanOlustur(a, ust, yeniden) {
    var v = ust[a.k];
    if (a.tip === "metin" || a.tip === "youtube") {
      var g = el("input", { type: "text" }); g.value = v == null ? "" : v;
      g.addEventListener("input", function () { ust[a.k] = g.value; degisti(); });
      if (a.tip === "youtube") g.addEventListener("change", function () { g.value = ust[a.k] = youtubeKimlik(g.value); degisti(); });
      return etiketli(a, g);
    }
    if (a.tip === "uzun") {
      var t = el("textarea"); t.value = v == null ? "" : v;
      t.addEventListener("input", function () { ust[a.k] = t.value; degisti(); });
      return etiketli(a, t);
    }
    if (a.tip === "secim") {
      var se = el("select");
      a.secenekler.forEach(function (o) { var op = el("option", { value: o[0], text: o[1] }); if (o[0] === v) op.selected = true; se.append(op); });
      se.addEventListener("change", function () { ust[a.k] = se.value; degisti(); yeniden(); });
      return etiketli(a, se);
    }
    if (a.tip === "resim") {
      return el("div", { class: "alan" }, [el("span", { text: a.ad }), resimAlani(v, function (x) { ust[a.k] = x; degisti(); }), a.ipucu ? el("small", { text: a.ipucu }) : null]);
    }
    if (a.tip === "nesne") {
      if (!ust[a.k] || typeof ust[a.k] !== "object") ust[a.k] = bos(a.alanlar);
      var kutu = el("div", { class: a.ad ? "panel" : "" }, [a.ad ? el("h2", { text: a.ad }) : null]);
      a.alanlar.forEach(function (b) { kutu.append(alanOlustur(b, ust[a.k], yeniden)); });
      return kutu;
    }
    if (a.tip === "paragraflar" || a.tip === "satirlar" || a.tip === "resimler") {
      if (!Array.isArray(ust[a.k])) ust[a.k] = [];
      var dizi = ust[a.k], liste = el("div");
      dizi.forEach(function (x, i) {
        var sil = el("button", { type: "button", class: "dugme gri kucuk", text: "Sil", "aria-label": (i + 1) + ". öğeyi sil", onclick: function () { dizi.splice(i, 1); degisti(); yeniden(); } });
        if (a.tip === "resimler") { liste.append(el("div", { class: "paragraf" }, [resimAlani(x, function (y) { dizi[i] = y; degisti(); }), sil])); return; }
        var g = el(a.tip === "paragraflar" ? "textarea" : "input", a.tip === "satirlar" ? { type: "text" } : {});
        g.value = x; g.setAttribute("aria-label", (a.ad || "Satır") + " " + (i + 1));
        g.addEventListener("input", function () { dizi[i] = g.value; degisti(); });
        liste.append(el("div", { class: "paragraf" }, [g, sil]));
      });
      var ekle = el("button", { type: "button", class: "dugme gri kucuk ekle", text: a.tip === "paragraflar" ? "+ Paragraf ekle" : a.tip === "resimler" ? "+ Görsel ekle" : "+ Satır ekle", onclick: function () { dizi.push(""); degisti(); yeniden(); } });
      return el("div", { class: "alan" }, [a.ad ? el("span", { text: a.ad }) : null, liste, ekle, a.ipucu ? el("small", { text: a.ipucu }) : null]);
    }
    if (a.tip === "liste") {
      if (!Array.isArray(ust[a.k])) ust[a.k] = [];
      var ogeler = ust[a.k], kap = el("div", { class: a.ad ? "panel" : "" }, [a.ad ? el("h2", { text: a.ad }) : null, a.ipucu ? el("p", { class: "aciklama", text: a.ipucu }) : null]);
      ogeler.forEach(function (o, i) {
        var baslik = el("b", { text: (o[a.baslik] || "Yeni " + a.tekil.toLocaleLowerCase("tr")) });
        var bas = el("div", { class: "oge-bas" }, [baslik,
          el("button", { type: "button", class: "dugme gri kucuk", text: "↑", "aria-label": "Yukarı taşı", onclick: function () { if (i) { ogeler.splice(i - 1, 0, ogeler.splice(i, 1)[0]); degisti(); yeniden(); } } }),
          el("button", { type: "button", class: "dugme gri kucuk", text: "↓", "aria-label": "Aşağı taşı", onclick: function () { if (i < ogeler.length - 1) { ogeler.splice(i + 1, 0, ogeler.splice(i, 1)[0]); degisti(); yeniden(); } } }),
          el("button", { type: "button", class: "dugme kirmizi-cizgi kucuk", text: "Sil", onclick: function () {
            if (sorulanSil === o) { ogeler.splice(i, 1); sorulanSil = null; degisti(); yeniden(); }
            else { sorulanSil = o; this.textContent = "Emin misin? Tekrar bas"; }
          } })
        ]);
        var govde = el("div", { class: "ikili" });
        a.alanlar.forEach(function (b) {
          var x = alanOlustur(b, o, yeniden);
          if (b.k === a.baslik) x.addEventListener("input", function () { baslik.textContent = o[a.baslik] || "Yeni " + a.tekil.toLocaleLowerCase("tr"); });
          if (a.k === "gonulluler" && b.k === "adSoyad") x.addEventListener("change", function () { if (!o.id) { o.id = benzersizId(kisaAd(o.adSoyad)); degisti(); yeniden(); } });
          if (b.tip === "uzun" || b.tip === "paragraflar" || b.tip === "nesne" || b.tip === "resim" || b.tip === "resimler" || b.tip === "satirlar" || b.tip === "liste") x.style.gridColumn = "1 / -1";
          govde.append(x);
        });
        kap.append(el("div", { class: "oge" }, [bas, govde]));
      });
      kap.append(el("button", { type: "button", class: "dugme ekle", text: "+ " + a.tekil + " ekle", onclick: function () {
        var yeni = bos(a.alanlar);
        if (a.k === "gonulluler") yeni.id = "";
        ogeler.push(yeni); degisti(); yeniden(true);
      } }));
      return kap;
    }
    return document.createTextNode("");
  }
  var sorulanSil = null;
  function benzersizId(temel) {
    temel = temel || "gonullu"; var id = temel, k = 2;
    while (D.gonulluler.some(function (g) { return g.id === id; })) id = temel + "-" + k++;
    return id;
  }

  // ---- Sekmeler -------------------------------------------------------
  var aktif = 0;
  function sayilar() {
    document.querySelectorAll("#sekmeler button").forEach(function (b, i) {
      var a = BOLUMLER[i].alan, sp = b.querySelector(".sayi");
      if (sp) sp.textContent = (D[a.k] || []).length;
    });
  }
  function sekmeler() {
    var nav = $("#sekmeler"); nav.innerHTML = "";
    BOLUMLER.forEach(function (b, i) {
      var dugme = el("button", { type: "button", "aria-current": i === aktif ? "page" : "false", class: i === aktif ? "aktif" : "", onclick: function () { aktif = i; try { sessionStorage.setItem("bpd-sekme", i); } catch (err) {} sekmeler(); goster(); window.scrollTo(0, 0); } }, [document.createTextNode(b.ad)]);
      if (b.alan.tip === "liste" || b.alan.tip === "satirlar") dugme.append(el("span", { class: "sayi", text: String((D[b.alan.k] || []).length) }));
      nav.append(dugme);
    });
  }
  function goster(asagi) {
    var b = BOLUMLER[aktif], f = $("#form"), y = window.scrollY;
    f.innerHTML = "";
    f.append(el("h1", { text: b.ad }), el("p", { class: "aciklama", text: b.aciklama }));
    var govde = el("div", { class: b.alan.tip === "liste" ? "" : "panel" });
    govde.append(alanOlustur(b.alan, D, function (enAlta) { goster(enAlta); }));
    f.append(govde);
    if (asagi === true) window.scrollTo(0, document.body.scrollHeight); else window.scrollTo(0, y);
  }

  // ---- Dışa aktarma ---------------------------------------------------
  function dosyaMetni() {
    return "/*\n * BİNGÖL PATİLİ DOSTLAR DERNEĞİ — SİTE İÇERİĞİ\n * Bu dosya yönetim panelinden (admin.html) oluşturuldu: " + new Date().toLocaleString("tr-TR") +
      "\n * Siteyi güncellemek için bu dosyayı data/site-data.js dosyasının yerine koyun.\n */\nwindow.SITE_DATA = " + JSON.stringify(D, null, 2) + ";\n";
  }
  function kopyaKutusu() {
    var k = $("#kopya-kutu"), t = $("#kopya-metin");
    t.value = dosyaMetni(); k.hidden = false; t.focus(); t.select();
  }

  document.addEventListener("DOMContentLoaded", function () {
    (window.BPD && BPD.panelOturum ? BPD.panelOturum : Promise.resolve(window.BPD_OTURUM)).then(function (o) {
      if (!o) return;
      $("#hesap").textContent = o.eposta;
      if (!o.sunucu) return;
      sunucuda = true;
      // canli.js önbellekten eski gelebilir; eski içerik yeninin üzerine yazılmasın diye
      // form, içerik doğrudan sunucudan okununca açılır.
      $("#form").hidden = true;
      BPD.api("icerik").then(function (j) {
        if (j._kod !== 200) { $("#durum").textContent = "Kayıtlı içerik okunamadı. Sayfayı yenile."; return; }
        var taslak = null; try { taslak = localStorage.getItem(ANAHTAR); } catch (err) {}
        if (j.icerik) ASIL = Object.assign({}, ASIL, j.icerik);
        if (!taslak) D = JSON.parse(JSON.stringify(ASIL));
        sekmeler(); goster(); $("#form").hidden = false;
      });
      $("#kaydet-sunucu").hidden = false; $("#kayitlar-link").hidden = false;
      $("#indir").classList.add("cizgi"); $("#indir").textContent = "Yedek indir"; $("#kopyala").hidden = true;
      $(".tehlike b").textContent = "Kaydedilmemiş değişiklikleri sil"; $(".tehlike p").textContent = "Siteye henüz kaydedilmemiş değişiklikleri siler ve kayıtlı içeriğe döner.";
      $(".bilgi").innerHTML = "<b>Nasıl çalışır?</b> Yaptığın her değişiklik birkaç saniye içinde kendiliğinden siteye kaydedilir ve herkes görür. Dosya indirmen gerekmez; üstte \"Siteye kaydedildi\" yazısını görmen yeterli.";
      $("#kaydet-sunucu").addEventListener("click", function () { sunucuyaYaz(true); });
    });
    try { var sk = parseInt(sessionStorage.getItem("bpd-sekme"), 10); if (sk >= 0 && sk < BOLUMLER.length) aktif = sk; } catch (err) {}
    sekmeler(); goster();
    try { if (localStorage.getItem(ANAHTAR)) { $("#durum").textContent = "Kaydedilmemiş bir taslak açıldı."; $("#durum").classList.add("kirli"); } } catch (err) {}
    $("#indir").addEventListener("click", function () {
      var blob = new Blob([dosyaMetni()], { type: "text/javascript" });
      var a = el("a", { href: URL.createObjectURL(blob), download: "site-data.js" });
      document.body.append(a); a.click(); a.remove();
      bildir("İndirme başlamadıysa “Kodu kopyala” düğmesini kullan.");
    });
    $("#kopyala").addEventListener("click", function () {
      var metin = dosyaMetni();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(function () { bildir("Kopyalandı. Şimdi data/site-data.js dosyasına yapıştır."); }, kopyaKutusu);
      else kopyaKutusu();
    });
    $("#kopya-kapat").addEventListener("click", function () { $("#kopya-kutu").hidden = true; });
    $("#kopya-kutu").addEventListener("click", function (ev) { if (ev.target.id === "kopya-kutu") ev.target.hidden = true; });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") $("#kopya-kutu").hidden = true; });
    var siliniyor = false;
    $("#sifirla").addEventListener("click", function () {
      if (gonderiliyor) { bildir("Kayıt sürüyor. Birazdan tekrar dene."); return; }
      if (!siliniyor) { siliniyor = true; this.textContent = "Emin misin? Tekrar bas"; return; }
      clearTimeout(zaman); clearTimeout(tekrar); bekliyor = false;
      try { localStorage.removeItem(ANAHTAR); } catch (err) {}
      D = JSON.parse(JSON.stringify(ASIL)); siliniyor = false; this.textContent = "Taslağı sil";
      $("#durum").textContent = "Taslak silindi, kayıtlı içerik açıldı."; $("#durum").classList.remove("kirli");
      sekmeler(); goster();
    });
  });
})();
