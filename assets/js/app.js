/* Bingöl Patili Dostlar Derneği — sayfa oluşturucu.
 * İçerik data/site-data.js dosyasından okunur; burayı düzenlemeniz gerekmez. */
(function () {
  "use strict";
  var D = window.SITE_DATA;
  // Yönetim panelinde (admin.html) kaydedilen taslak, yalnızca o tarayıcıda siteyi önizletir.
  var TASLAK = false;
  try {
    var t = localStorage.getItem("bpd-taslak");
    if (t) { D = JSON.parse(t); TASLAK = true; }
  } catch (err) { D = window.SITE_DATA; }
  Object.keys(window.SITE_DATA).forEach(function (k) { if (D[k] === undefined) D[k] = window.SITE_DATA[k]; });
  var $ = function (s, k) { return (k || document).querySelector(s); };

  function e(t) { // HTML kaçışı
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function paragraflar(dizi) { return (dizi || []).map(function (p) { return "<p>" + e(p) + "</p>"; }).join(""); }
  function gorsel(src, alt, ikon) {
    if (src) return '<img src="' + e(src) + '" alt="' + e(alt) + '" loading="lazy">';
    return '<div class="yt" role="img" aria-label="' + e(alt) + '"><div><span>' + (ikon || "🐾") + "</span>Fotoğraf eklenecek</div></div>";
  }
  function bosMesaj(metin, href, dugme) { return '<p class="bos">' + e(metin) + (href ? ' <a href="' + e(href) + '"' + (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "") + ">" + e(dugme) + "</a>" : "") + "</p>"; }
  function igAdres() { return (D.iletisim.sosyal && D.iletisim.sosyal.instagram) || ""; }
  function epostaGecerli(ep) { return /^[^\s@\[\]]+@[^\s@\]]+\.[^\s@\]]+$/.test(ep || ""); }
  function link(href, metin) { return href ? '<a href="' + e(href) + '" target="_blank" rel="noopener">' + metin + "</a>" : ""; }

  // Simge yolları (24x24 çizgi simgeler)
  var IKON = {
    ev: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    bilgi: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5v.5"/>',
    baskan: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-7 8-7s7 2.5 8 7"/>',
    ekip: '<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9.5" r="2.5"/><path d="M2.5 20c.8-3.8 3.4-6 6.5-6s5.7 2.2 6.5 6"/><path d="M15.5 14.3c2.8-.3 5 1.5 6 4.7"/>',
    yuva: '<path d="M3 11l9-7 9 7v9H3z"/><path d="M12 17.5s-3.5-2.1-3.5-4.4a1.9 1.9 0 0 1 3.5-1 1.9 1.9 0 0 1 3.5 1c0 2.3-3.5 4.4-3.5 4.4z"/>',
    galeri: '<rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="8.5" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M10 9l5 3-5 3z"/>',
    sponsor: '<path d="M3 12l4-4 4 3 3-2 7 5"/><path d="M7 8v9"/><path d="M11 11l5 5"/><path d="M14 9l4 4"/>',
    iletisim: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/>',
    uye: '<circle cx="10" cy="8" r="4"/><path d="M2.5 21c.9-4.4 4-7 7.5-7 2 0 3.8.8 5.2 2.2"/><path d="M19 14v6"/><path d="M16 17h6"/>',
    anahtar: '<path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>',
    panel: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
    kalp: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'
  };
  function ikon(ad) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IKON[ad] || "") + "</svg>"; }

  var MENU = [
    ["index.html", "Ana Sayfa", "ev"],
    ["hakkimizda.html", "Hakkımızda", "bilgi"],
    ["baskan.html", "Başkanımız", "baskan"],
    ["gonulluler.html", "Gönüllülerimiz", "ekip"],
    ["sahiplendirme.html", "Sahiplendirme", "yuva"],
    ["galeri.html", "Fotoğraf Galerisi", "galeri"],
    ["videolar.html", "Videolar", "video"],
    ["sponsorlar.html", "Sponsorlarımız", "sponsor"],
    ["uye-ol.html", "Üye Ol", "uye"],
    ["iletisim.html", "İletişim", "iletisim"]
  ];

  // Giriş yapan kişi (giris.html): yönetici, üye ya da kimse.
  function oturum() {
    try { var o = JSON.parse(sessionStorage.getItem("bpd-oturum")); return o && (o.rol === "admin" || o.rol === "uye") && Date.now() - o.zaman < 8 * 3600e3 ? o : null; } catch (err) { return null; }
  }
  function girisLink(sayfa) {
    var o = oturum(), hedef = !o ? ["giris.html", "anahtar", "Giriş Yap"] : o.rol === "admin" ? ["admin.html", "panel", "Yönetim Paneli"] : ["hesabim.html", "baskan", "Hesabım"];
    return '<a class="giris-btn' + (sayfa === hedef[0] ? " aktif" : "") + '" href="' + hedef[0] + '">' + ikon(hedef[1]) + "<span>" + hedef[2] + "</span></a>";
  }

  function yoneticiVar() { try { return !!localStorage.getItem("bpd-admin-hesap"); } catch (err) { return false; } }

  function ust() {
    var sayfa = location.pathname.split("/").pop() || "index.html";
    if (sayfa.indexOf(".") === -1) sayfa += ".html";
    if (sayfa === "gonullu.html") sayfa = "gonulluler.html";
    if (D.dernek.logo) { var ic = document.querySelector('link[rel="icon"]'); if (ic) ic.href = D.dernek.logo; }
    var logo = D.dernek.logo ? '<img src="' + e(D.dernek.logo) + '" alt="' + e(D.dernek.ad) + '">' : '<span class="logo-yt">🐾</span>';
    var li = MENU.map(function (m) {
      return '<li><a href="' + m[0] + '"' + (m[0] === sayfa ? ' class="aktif" aria-current="page"' : "") + ">" + ikon(m[2]) + "<span>" + m[1] + "</span></a></li>";
    }).join("") + '<li><a class="bagis-btn' + (sayfa === "bagis.html" ? " aktif" : "") + '" href="bagis.html">' + ikon("kalp") + "<span>Destek Ol</span></a></li>";
    var h = document.createElement("header");
    h.className = "kenar";
    h.innerHTML = '<a class="kenar-logo" href="index.html">' + logo + "<b>" + e(D.dernek.ad) + "</b></a>" +
      '<button class="menu-dugme" type="button" aria-label="Menüyü aç" aria-expanded="false">MENÜ<span aria-hidden="true">☰</span></button>' +
      '<div class="kenar-icerik"><nav aria-label="Ana menü"><ul class="menu">' + li + "</ul></nav>" +
      '<div class="kenar-alt">' + girisLink(sayfa) + '<a href="iletisim.html">İletişim</a><div class="sosyal">' + sosyalLinkler(D.iletisim.sosyal) + "</div></div></div>";
    document.body.prepend(h);
    var d = $(".menu-dugme", h);
    d.addEventListener("click", function () {
      if (window.matchMedia("(min-width:981px)").matches) return;
      var a = h.classList.toggle("acik"); d.setAttribute("aria-expanded", a); d.firstChild.nodeValue = a ? "KAPAT" : "MENÜ";
    });
    function menuKapat() {
      if (!h.classList.contains("acik")) return;
      h.classList.remove("acik"); d.setAttribute("aria-expanded", false); d.firstChild.nodeValue = "MENÜ";
    }
    h.addEventListener("click", function (ev) { if (ev.target.closest(".kenar-icerik a")) menuKapat(); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") menuKapat(); });
  }

  function sosyalLinkler(s) {
    s = s || {};
    var etiket = { instagram: "IG", facebook: "FB", x: "X", youtube: "YT" };
    return Object.keys(etiket).filter(function (k) { return s[k]; }).map(function (k) {
      return '<a href="' + e(s[k]) + '" target="_blank" rel="noopener" aria-label="' + k + '">' + etiket[k] + "</a>";
    }).join("");
  }

  function alt() {
    var i = D.iletisim;
    var f = document.createElement("footer");
    f.className = "alt";
    f.innerHTML = '<div class="kap"><div><h4>' + e(D.dernek.ad) + "</h4><p>" + e(D.dernek.slogan) + '</p><div class="sosyal">' + sosyalLinkler(i.sosyal) + "</div></div>" +
      "<div><h4>Sayfalar</h4><ul>" + MENU.slice(1, 8).map(function (m) { return '<li><a href="' + m[0] + '">' + m[1] + "</a></li>"; }).join("") + "</ul></div>" +
      "<div><h4>İletişim</h4><ul>" + (i.adres ? "<li>📍 " + e(i.adres) + "</li>" : "") + (i.telefon ? "<li>📞 " + e(i.telefon) + "</li>" : "") + (i.eposta ? "<li>✉️ " + e(i.eposta) + "</li>" : "") +
      (i.sosyal && i.sosyal.instagram ? '<li><a href="' + e(i.sosyal.instagram) + '" target="_blank" rel="noopener">📷 Instagram</a></li>' : "") + '<li><a href="iletisim.html">✉️ Bize yazın</a></li><li><a href="bagis.html">💛 Destek Ol</a></li></ul></div>' +
      '<p class="telif">© ' + new Date().getFullYear() + " " + e(D.dernek.ad) + '. Tüm hakları saklıdır. · <a id="yonetim-link" href="' + (yoneticiVar() ? "giris.html" : "yonetici-kur.html") + '">Yönetim</a></p></div>';
    document.body.append(f);
    if (window.BPD) BPD.sunucu.then(function (sv) { if (sv) $("#yonetim-link").href = "giris.html"; });
  }

  function gonulluKart(g) {
    return '<a class="kart" href="gonullu.html?id=' + encodeURIComponent(g.id) + '"><div class="foto">' + gorsel(g.foto, g.adSoyad, "🙋") +
      '</div><div class="govde"><h3>' + e(g.adSoyad) + '</h3><span class="gorev">' + e(g.gorev) + "</span>" + (g.kisaTanitim ? "<p>" + e(g.kisaTanitim) + "</p>" : "") + "</div></a>";
  }
  function dostKart(h) {
    return '<div class="kart" data-kategori="' + e(h.tur) + '"><div class="foto">' + gorsel(h.foto, h.ad, h.tur === "Kedi" ? "🐱" : "🐶") +
      '</div><div class="govde"><h3>' + e(h.ad) + '</h3><div class="bilgi-satir">' +
      [h.tur, h.yas ? h.yas + " yaş" : "", h.cinsiyet].filter(Boolean).map(function (r) { return '<span class="rozet">' + e(r) + "</span>"; }).join("") + "</div>" +
      (h.saglik ? "<p><b>Sağlık:</b> " + e(h.saglik) + "</p>" : "") + (h.aciklama ? "<p>" + e(h.aciklama) + "</p>" : "") +
      '<a class="btn kucuk" style="margin-top:auto;align-self:flex-start" href="iletisim.html?konu=' + encodeURIComponent("Sahiplenme: " + h.ad) + '">Sahiplenmek İstiyorum</a></div></div>';
  }
  function videoKart(v) {
    var ic;
    if (v.youtube) ic = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.youtube) + '" title="' + e(v.baslik) + '" loading="lazy" allowfullscreen allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"></iframe>';
    else if (v.dosya) ic = '<video controls preload="metadata" src="' + e(v.dosya) + '"></video>';
    else ic = '<div class="yt"><div><span>🎬</span>Video eklenecek</div></div>';
    return '<div class="kart"><div class="video-kutu">' + ic + '</div><div class="govde">' + (v.tarih ? '<time class="gorev">' + e(v.tarih) + "</time>" : "") +
      "<h3>" + e(v.baslik) + "</h3>" + (v.aciklama ? "<p>" + e(v.aciklama) + "</p>" : "") + "</div></div>";
  }
  function sponsorKart(s) {
    var ic = '<div class="logo">' + (s.logo ? '<img src="' + e(s.logo) + '" alt="' + e(s.ad) + ' logosu" loading="lazy">' : '<div class="yt"><div><span>🤝</span>Logo eklenecek</div></div>') +
      "</div><b>" + e(s.ad) + "</b>" + (s.aciklama ? "<p>" + e(s.aciklama) + "</p>" : "");
    return s.web ? '<a class="sponsor" href="' + e(s.web) + '" target="_blank" rel="noopener">' + ic + "</a>" : '<div class="sponsor">' + ic + "</div>";
  }

  function filtrele(kapsayici, ogeSecici, alan) {
    var ogeler = kapsayici.querySelectorAll(ogeSecici);
    var kategoriler = [];
    ogeler.forEach(function (o) { var k = o.getAttribute(alan); if (k && kategoriler.indexOf(k) < 0) kategoriler.push(k); });
    if (kategoriler.length < 2) return;
    var f = document.createElement("div");
    f.className = "filtre";
    f.innerHTML = ['<button class="aktif" data-k="">Tümü</button>'].concat(kategoriler.map(function (k) { return '<button data-k="' + e(k) + '">' + e(k) + "</button>"; })).join("");
    kapsayici.before(f);
    f.addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      f.querySelectorAll("button").forEach(function (x) { x.classList.toggle("aktif", x === b); });
      var k = b.getAttribute("data-k");
      ogeler.forEach(function (o) { o.style.display = !k || o.getAttribute(alan) === k ? "" : "none"; });
    });
  }

  function isikKutusu(liste) { // liste: [{foto, baslik}]
    var kutu = document.createElement("div");
    kutu.className = "isik-kutusu";
    kutu.innerHTML = '<button class="ik-kapat" aria-label="Kapat">×</button><button class="ik-onceki" aria-label="Önceki">‹</button><figure><img alt=""><p></p></figure><button class="ik-sonraki" aria-label="Sonraki">›</button>';
    document.body.append(kutu);
    var i = 0, gorunur = liste.filter(function (x) { return x.foto; });
    function goster(n) { i = (n + gorunur.length) % gorunur.length; $("img", kutu).src = gorunur[i].foto; $("img", kutu).alt = gorunur[i].baslik || ""; $("p", kutu).textContent = gorunur[i].baslik || ""; kutu.classList.add("acik"); }
    function kapat() { kutu.classList.remove("acik"); }
    $(".ik-kapat", kutu).onclick = kapat;
    $(".ik-onceki", kutu).onclick = function () { goster(i - 1); };
    $(".ik-sonraki", kutu).onclick = function () { goster(i + 1); };
    kutu.addEventListener("click", function (ev) { if (ev.target === kutu) kapat(); });
    document.addEventListener("keydown", function (ev) {
      if (!kutu.classList.contains("acik")) return;
      if (ev.key === "Escape") kapat(); if (ev.key === "ArrowLeft") goster(i - 1); if (ev.key === "ArrowRight") goster(i + 1);
    });
    return function (src) { var n = gorunur.findIndex(function (x) { return x.foto === src; }); if (n >= 0) goster(n); };
  }

  /* ---------- Sayfalar ---------- */
  var S = {};

  function arkaPlan(src) { return src ? ' style="background-image:url(\'' + e(src).replace(/'/g, "%27") + '\')"' : ""; }

  S.anasayfa = function () {
    var d = D.dernek, f = D.galeri.filter(function (g) { return g.foto; });
    var A = D.anasayfa || {}, ag = (A.slaytGorselleri || []).filter(Boolean);
    // Gündem slaytları: duyurular (+ varsa galeri fotoğrafı arka plan olur)
    var slaytlar = [{ baslik: d.slogan, metin: d.kisaTanitim, tarih: "" }].concat(D.duyurular);
    $("#slaytlar").innerHTML = slaytlar.map(function (x, n) {
      var foto = ag.length ? ag[n % ag.length] : (f.length ? f[n % f.length].foto : "");
      return '<article class="slayt' + (foto ? "" : " desen") + '"' + arkaPlan(foto) + ' aria-label="' + (n + 1) + " / " + slaytlar.length + '"><div class="golge"></div><div class="yazi">' +
        (x.tarih ? "<time>" + e(x.tarih) + "</time>" : "") + "<h3>" + e(x.baslik) + "</h3><p>" + e(x.metin) + "</p></div></article>";
    }).join("");
    var kap = $("#slaytlar"), i = 0;
    function git(n) { i = (n + slaytlar.length) % slaytlar.length; kap.scrollTo({ left: kap.clientWidth * i, behavior: "smooth" }); }
    $("#onceki").addEventListener("click", function () { git(i - 1); });
    $("#sonraki").addEventListener("click", function () { git(i + 1); });
    kap.addEventListener("scroll", function () { i = Math.round(kap.scrollLeft / Math.max(1, kap.clientWidth)); });
    document.addEventListener("keydown", function (ev) {
      if (ev.target.closest && ev.target.closest("input,textarea")) return;
      if (ev.key === "ArrowLeft") git(i - 1); if (ev.key === "ArrowRight") git(i + 1);
    });
    var t = setInterval(function () { git(i + 1); }, 7000);
    kap.addEventListener("pointerdown", function () { clearInterval(t); });
    $("#onceki").addEventListener("click", function () { clearInterval(t); });
    $("#sonraki").addEventListener("click", function () { clearInterval(t); });

    $("#filigran").innerHTML = (d.logo ? '<img src="' + e(d.logo) + '" alt="">' : "") + "<b>" + e(d.ad) + "<small>" + e(d.slogan) + "</small></b>";

    function bolumGorsel(sec, n, ozel) {
      var g = $(sec); var foto = ozel || (f[n] && f[n].foto);
      if (ozel) g.classList.add("renkli");
      if (foto) { g.style.backgroundImage = "url('" + foto.replace(/'/g, "%27") + "')"; }
      else { g.classList.add("bos"); g.insertAdjacentHTML("beforeend", '<div class="bos-yazi">Fotoğraf eklenecek</div>'); }
    }
    bolumGorsel("#gorsel-yapiyoruz", 1, A.yapiyoruzGorseli);
    bolumGorsel("#gorsel-destek", 2, A.destekGorseli);
    $("#liste-yapiyoruz").innerHTML = d.faaliyetler.map(function (x) { return '<div class="oge"><b>' + e(x.baslik) + "</b><small>" + e(x.metin) + "</small></div>"; }).join("");
    var yollar = [
      ["bagis.html", "Bağış yap", "Mama ve tedavi giderlerine katkı"],
      ["bagis.html#ayni", "İhtiyaç listesi", "Mama, battaniye, taşıma çantası"],
      ["sahiplendirme.html", "Sahiplen", "Yuva arayan bir dosta kapını aç"],
      ["uye-ol.html?tur=G%C3%B6n%C3%BCll%C3%BC", "Gönüllü ol, üye ol", "Formu doldur, ailemize katıl"],
      ["iletisim.html?konu=Sponsorluk", "Sponsor ol", "İşletmenle bir cana umut ol"],
      [D.iletisim.sosyal.instagram || "iletisim.html", "Paylaş", "İlanlarımızı yay, sesimiz ol"]
    ];
    $("#liste-destek").innerHTML = yollar.map(function (y) {
      var dis = /^https?:/.test(y[0]);
      return '<a href="' + e(y[0]) + '"' + (dis ? ' target="_blank" rel="noopener"' : "") + "><b>" + e(y[1]) + "</b><small>" + e(y[2]) + "</small></a>";
    }).join("");

    if (d.istatistikler && d.istatistikler.length) $("#istatistik").innerHTML = d.istatistikler.map(function (s) { return "<div><b>" + e(s.sayi) + "</b><small>" + e(s.etiket) + "</small></div>"; }).join("");
    else $("#istatistik").remove();

    var b = D.baskan;
    $("#baskan-foto").innerHTML = gorsel(b.foto, b.adSoyad, "👤");
    $("#baskan-ad").textContent = b.adSoyad;
    $("#baskan-unvan").textContent = b.unvan;
    if (b.kisaMesaj) $("#baskan-mesaj").textContent = "“" + b.kisaMesaj + "”"; else $("#baskan-mesaj").remove();
    if (D.sahiplendirme.length) $("#dostlar").innerHTML = D.sahiplendirme.slice(0, 3).map(dostKart).join(""); else $("#yuva-arayanlar").remove();
    if (D.gonulluler.length) $("#gonulluler").innerHTML = D.gonulluler.slice(0, 4).map(gonulluKart).join(""); else $("#ekibimiz").remove();
    if (D.sponsorlar.length) $("#sponsor-serit").innerHTML = D.sponsorlar.map(function (s) { return "<span>" + e(s.ad) + "</span>"; }).join(""); else $("#dostlarimiz").remove();

    // Sağdaki bölüm noktaları
    var bolumler = document.querySelectorAll("main > section[id]");
    var ul = document.createElement("ul"); ul.className = "noktalar";
    ul.innerHTML = [].map.call(bolumler, function (b, n) { return '<li><a href="#' + b.id + '" aria-label="Bölüm ' + (n + 1) + '"></a></li>'; }).join("");
    document.body.append(ul);
    if ("IntersectionObserver" in window) {
      var gozcu = new IntersectionObserver(function (girdiler) {
        girdiler.forEach(function (g) { if (g.isIntersecting) ul.querySelectorAll("a").forEach(function (a) { a.classList.toggle("aktif", a.getAttribute("href") === "#" + g.target.id); }); });
      }, { threshold: 0.5 });
      bolumler.forEach(function (b) { gozcu.observe(b); });
    }
  };

  S.hakkimizda = function () {
    var d = D.dernek;
    $("#hikaye").innerHTML = paragraflar(d.hikaye);
    if (d.kurulusYili) $("#kurulus").textContent = d.kurulusYili; else $("#kurulus").closest(".bilgi-satir").remove();
    $("#misyon").textContent = d.misyon;
    $("#vizyon").textContent = d.vizyon;
    $("#faaliyetler").innerHTML = d.faaliyetler.map(function (f) { return '<div class="faaliyet"><div class="ikon">' + f.ikon + "</div><h3>" + e(f.baslik) + "</h3><p>" + e(f.metin) + "</p></div>"; }).join("");
    $("#yonetim").innerHTML = [{ adSoyad: D.baskan.adSoyad, gorev: D.baskan.unvan, foto: D.baskan.foto, link: "baskan.html" }].concat(D.yonetim).map(function (y) {
      var ic = '<div class="foto">' + gorsel(y.foto, y.adSoyad, "👤") + '</div><div class="govde"><h3>' + e(y.adSoyad) + '</h3><span class="gorev">' + e(y.gorev) + "</span></div>";
      return y.link ? '<a class="kart yonetim-kart" href="' + y.link + '">' + ic + "</a>" : '<div class="kart yonetim-kart">' + ic + "</div>";
    }).join("");
  };

  S.baskan = function () {
    var b = D.baskan;
    document.title = b.adSoyad + " · " + D.dernek.ad;
    $("#foto").innerHTML = gorsel(b.foto, b.adSoyad, "👤");
    $("#ad").textContent = b.adSoyad;
    $("#unvan").textContent = b.unvan;
    if (b.kisaMesaj) $("#kisa").textContent = "“" + b.kisaMesaj + "”"; else $("#kisa").remove();
    if ((b.biyografi || []).length) $("#biyografi").innerHTML = paragraflar(b.biyografi);
    else { $("#biyografi").previousElementSibling.remove(); $("#biyografi").remove(); }
    if ((b.mesaj || []).length) $("#mesaj").innerHTML = paragraflar(b.mesaj) + "<p><b>" + e(b.adSoyad) + "</b><br>" + e(b.unvan) + "</p>";
    else $("#mesaj").closest(".kutu").remove();
    var s = b.sosyal || {};
    $("#sosyal").innerHTML = [link(s.instagram, "Instagram"), link(s.x, "X"), s.eposta ? '<a href="mailto:' + e(s.eposta) + '">' + e(s.eposta) + "</a>" : ""].filter(Boolean).join(" · ");
  };

  S.gonulluler = function () {
    $("#liste").innerHTML = D.gonulluler.map(gonulluKart).join("") || bosMesaj("Gönüllülerimizi yakında burada tanıtacağız. Siz de aramıza katılabilirsiniz.", "uye-ol.html?tur=G%C3%B6n%C3%BCll%C3%BC", "Gönüllü ol");
    $("#sayi").textContent = D.gonulluler.length;
  };

  S.gonullu = function () {
    var id = new URLSearchParams(location.search).get("id");
    var g = D.gonulluler.filter(function (x) { return x.id === id; })[0];
    if (!g) { $("#profil").innerHTML = '<p class="bos">Bu gönüllü bulunamadı. <a href="gonulluler.html">Tüm gönüllülere dön</a></p>'; return; }
    document.title = g.adSoyad + " · " + D.dernek.ad;
    $("#sayfa-ad").textContent = g.adSoyad;
    $("#sayfa-gorev").textContent = g.gorev;
    var rozet = ['<span class="rozet">' + e(g.gorev) + "</span>"];
    if (g.katilimYili) rozet.push('<span class="rozet">Gönüllü: ' + e(g.katilimYili) + "’den beri</span>");
    var galeri = (g.galeri || []).map(function (src) { return '<img src="' + e(src) + '" alt="' + e(g.adSoyad) + '" loading="lazy">'; }).join("");
    $("#profil").innerHTML = '<div class="profil-foto">' + gorsel(g.foto, g.adSoyad, "🙋") + "</div><div><h2>" + e(g.adSoyad) + '</h2><div class="bilgi-satir">' + rozet.join("") +
      "</div>" + (g.kisaTanitim ? '<div class="alinti">' + e(g.kisaTanitim) + "</div>" : "") + paragraflar(g.hakkinda) +
      (g.sevdigiDost ? "<p><b>🐾 Can dostu:</b> " + e(g.sevdigiDost) + "</p>" : "") +
      (g.sosyal && g.sosyal.instagram ? "<p>" + link(g.sosyal.instagram, "Instagram") + "</p>" : "") +
      (galeri ? '<h3 style="margin-top:2rem">Fotoğraflar</h3><div class="mini-galeri">' + galeri + "</div>" : "") + "</div>";
    if (galeri) {
      var ac = isikKutusu(g.galeri.map(function (f) { return { foto: f, baslik: g.adSoyad }; }));
      $(".mini-galeri").addEventListener("click", function (ev) { if (ev.target.tagName === "IMG") ac(ev.target.getAttribute("src")); });
    }
    var digerleri = D.gonulluler.filter(function (x) { return x.id !== g.id; }).slice(0, 3);
    $("#diger").innerHTML = digerleri.map(gonulluKart).join("");
  };

  S.sponsorlar = function () {
    var gruplar = [["ana", "Ana Sponsorlar"], ["altin", "Altın Destekçiler"], ["destekci", "Destekçilerimiz"]];
    $("#gruplar").innerHTML = gruplar.map(function (g) {
      var l = D.sponsorlar.filter(function (s) { return s.seviye === g[0]; });
      if (!l.length) return "";
      return '<div class="sponsor-grup"><h3>' + g[1] + '</h3><div class="sponsor-izgara ' + g[0] + '">' + l.map(sponsorKart).join("") + "</div></div>";
    }).join("") || bosMesaj("Destekçilerimizi yakında burada göstereceğiz. İşletmenizle bir cana umut olmak isterseniz bize ulaşın.", "iletisim.html?konu=Sponsorluk", "Sponsor ol");
  };

  S.galeri = function () {
    var kap = $("#galeri");
    if (!D.galeri.length) { kap.outerHTML = bosMesaj("Fotoğraflarımız yakında burada. Şimdilik Instagram'da paylaşıyoruz.", igAdres(), "Instagram'a git"); return; }
    kap.innerHTML = D.galeri.map(function (g) {
      return '<button type="button" class="galeri-oge" data-kategori="' + e(g.kategori) + '" data-src="' + e(g.foto) + '">' + gorsel(g.foto, g.baslik, "📷") + "<figcaption>" + e(g.baslik) + "</figcaption></button>";
    }).join("");
    filtrele(kap, ".galeri-oge", "data-kategori");
    var ac = isikKutusu(D.galeri);
    kap.addEventListener("click", function (ev) { var b = ev.target.closest(".galeri-oge"); if (b && b.dataset.src) ac(b.dataset.src); });
  };

  S.videolar = function () {
    if (!D.videolar.length) { $("#videolar").outerHTML = bosMesaj("Videolarımız yakında burada. Şimdilik Instagram'da paylaşıyoruz.", igAdres(), "Instagram'a git"); return; }
    $("#videolar").innerHTML = D.videolar.map(videoKart).join("");
  };

  S.sahiplendirme = function () {
    var kap = $("#dostlar");
    if (D.sahiplendirme.length) { kap.innerHTML = D.sahiplendirme.map(dostKart).join(""); filtrele(kap, ".kart", "data-kategori"); }
    else kap.outerHTML = bosMesaj("Yuva arayan dostlarımızı yakında burada listeleyeceğiz. Güncel ilanlar Instagram hesabımızda.", igAdres(), "Instagram'a git");
    $("#kosullar").innerHTML = D.sahiplendirmeKosullari.map(function (k) { return "<li>" + e(k) + "</li>"; }).join("");
  };

  S.bagis = function () {
    var b = D.bagis;
    $("#aciklama").textContent = b.aciklama;
    var dolu = b.hesaplar.filter(function (h) { return h.iban; });
    if (!dolu.length) {
      var ig = D.iletisim.sosyal && D.iletisim.sosyal.instagram;
      $("#hesaplar").innerHTML = "<p>Bağış hesap bilgilerimiz yakında burada olacak. Şimdilik destek olmak için bize ulaşabilirsiniz.</p>" +
        '<p style="margin-top:1rem"><a class="btn kucuk" href="iletisim.html?konu=Ba%C4%9F%C4%B1%C5%9F">Bize ulaşın</a>' + (ig ? ' <a class="btn kucuk cizgili" href="' + e(ig) + '" target="_blank" rel="noopener">Instagram</a>' : "") + "</p>";
    } else
    $("#hesaplar").innerHTML = dolu.map(function (h) {
      return "<p><b>" + e(h.banka) + "</b><br>Hesap adı: " + e(h.hesapAdi) + '</p><div class="iban"><span>' + e(h.iban) + '</span><button class="btn kucuk cizgili" type="button" data-iban="' + e(h.iban) + '">Kopyala</button></div>';
    }).join("") + '<p class="not">' + e(b.aciklamaNotu) + "</p>";
    $("#hesaplar").addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-iban]"); if (!t) return;
      var metin = t.dataset.iban.replace(/\s/g, "");
      (navigator.clipboard ? navigator.clipboard.writeText(metin) : Promise.reject()).then(function () { t.textContent = "Kopyalandı ✓"; setTimeout(function () { t.textContent = "Kopyala"; }, 2000); }, function () {});
    });
    $("#ayni").innerHTML = b.aynidestek.map(function (k) { return "<li>" + e(k) + "</li>"; }).join("");
    if (b.paylas && $("#paylas")) $("#paylas").textContent = b.paylas;
  };

  S.iletisim = function () {
    var i = D.iletisim;
    var satir = function (ik, bas, deger) { return '<div class="iletisim-satir"><span class="ik">' + ik + "</span><div><b>" + bas + "</b><br>" + deger + "</div></div>"; };
    var ig = igAdres(), satirlar = (i.adres ? satir("📍", "Adres", e(i.adres)) : "") + (i.telefon ? satir("📞", "Telefon", e(i.telefon)) : "") + (i.eposta ? satir("✉️", "E-posta", e(i.eposta)) : "") +
      (i.whatsapp ? satir("💬", "WhatsApp", '<a href="https://wa.me/' + encodeURIComponent(i.whatsapp) + '" target="_blank" rel="noopener">Mesaj gönder</a>') : "") +
      (ig ? satir("📷", "Instagram", '<a href="' + e(ig) + '" target="_blank" rel="noopener">@' + e(ig.replace(/\/+$/, "").split("/").pop()) + "</a>") : "") +
      (i.calismaSaatleri ? satir("🕒", "Çalışma saatleri", e(i.calismaSaatleri)) : "");
    $("#bilgiler").innerHTML = satirlar + '<div class="sosyal" style="margin-top:1rem">' + sosyalLinkler(Object.assign({}, i.sosyal, { instagram: "" })).replace(/<a /g, '<a style="background:var(--krem-2);color:var(--kahve)" ') + "</div>";
    $("#harita").innerHTML = i.haritaEmbed ? '<iframe src="' + e(i.haritaEmbed) + '" loading="lazy" title="Harita" referrerpolicy="no-referrer-when-downgrade"></iframe>' : '<div class="yt" style="height:100%;min-height:320px"><div><span>🗺️</span>Harita eklenecek</div></div>';
    var konu = new URLSearchParams(location.search).get("konu");
    if (konu) $("#konu").value = konu;
    // Form bir sunucuya veri göndermez; ziyaretçinin e-posta uygulamasını açar.
    if (!epostaGecerli(i.eposta)) {
      $("#form .not").innerHTML = "Derneğin e-posta adresi henüz siteye eklenmedi." + (ig ? ' Şimdilik bize <a href="' + e(ig) + '" target="_blank" rel="noopener">Instagram\'dan</a> yazabilirsiniz.' : "");
      $("#form button[type=submit], #form button:not([type])") && ($("#form button[type=submit], #form button:not([type])").disabled = true);
    }
    $("#form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = ev.target;
      if (!epostaGecerli(i.eposta)) return;
      var govde = "Ad Soyad: " + f.ad.value + "\nTelefon: " + f.tel.value + "\n\n" + f.mesaj.value;
      location.href = "mailto:" + encodeURIComponent(i.eposta) + "?subject=" + encodeURIComponent(f.konu.value || "Web sitesinden mesaj") + "&body=" + encodeURIComponent(govde);
    });
  };

  function uyeBilgisi() {
    // Sunucu (Vercel) varsa bilgiler oradan, yoksa bu tarayıcıdaki kayıttan gelir.
    return (window.BPD ? BPD.sunucu : Promise.resolve(null)).then(function (sv) {
      if (sv) return BPD.api("ben").then(function (j) { return j._kod === 200 ? j : null; });
      var o = oturum(); if (!o) return null;
      var u = {}; try { u = (JSON.parse(localStorage.getItem("bpd-uyeler")) || {})[o.eposta] || {}; } catch (err) {}
      return { rol: o.rol, eposta: o.eposta, ad: u.ad || o.ad || "", tel: u.tel || "", tarih: u.tarih || "" };
    });
  }

  S.hesabim = function () {
    uyeBilgisi().then(function (u) {
      if (!u || u.rol !== "uye") { location.replace(u && u.rol === "admin" ? "admin.html" : "giris.html?geri=hesabim.html"); return; }
      var yeni = new URLSearchParams(location.search).has("yeni");
      $("#hesap-baslik").textContent = (yeni ? "Hoş geldin, " : "Merhaba, ") + (u.ad || "dostumuz");
      $("#hesap-bilgi").innerHTML = '<div class="iletisim-satir"><span class="ik">👤</span><div><b>Ad soyad</b><br>' + e(u.ad || "") + "</div></div>" +
        '<div class="iletisim-satir"><span class="ik">✉️</span><div><b>E-posta</b><br>' + e(u.eposta) + "</div></div>" +
        (u.tel ? '<div class="iletisim-satir"><span class="ik">📞</span><div><b>Telefon</b><br>' + e(u.tel) + "</div></div>" : "") +
        (u.tarih ? '<div class="iletisim-satir"><span class="ik">📅</span><div><b>Hesap açılışı</b><br>' + e(new Date(u.tarih).toLocaleDateString("tr-TR")) + "</div></div>" : "");
    });
  };

  S.uyeol = function () {
    var U = D.uyelik || {}, ep = D.iletisim.eposta || "", gecerli = epostaGecerli(ep), sunucu = null;
    if (window.BPD) BPD.sunucu.then(function (sv) { sunucu = sv; if (sv) $("#form .not").textContent = "Başvurunuz doğrudan derneğe iletilir."; });
    if (U.baslik) $("#uye-baslik").textContent = U.baslik;
    if (U.giris) $("#uye-giris").textContent = U.giris;
    var turler = U.turler || [], secili = new URLSearchParams(location.search).get("tur");
    $("#turler").innerHTML = turler.map(function (t, i) {
      var sec = secili ? t.ad === secili : i === 0;
      return '<label class="tur-kart"><input type="radio" name="tur" value="' + e(t.ad) + '"' + (sec ? " checked" : "") + ' required><span><b>' + e(t.ad) + "</b><small>" + e(t.aciklama) + "</small></span></label>";
    }).join("");
    $("#alanlar").innerHTML = (U.alanlar || []).map(function (a) { return '<label class="kutucuk"><input type="checkbox" name="alan" value="' + e(a) + '"><span>' + e(a) + "</span></label>"; }).join("");
    if (!(U.alanlar || []).length) $("#alanlar-grup").remove();
    $("#onay-yazi").textContent = U.onayMetni || "Bilgilerimin başvurum için kullanılmasını kabul ediyorum.";
    if (U.aydinlatmaMetni) $("#aydinlatma").textContent = U.aydinlatmaMetni; else $("#aydinlatma").closest("details").remove();
    uyeBilgisi().then(function (u) {
      if (!u || u.rol !== "uye") return;
      if (!$("#ad").value) $("#ad").value = u.ad || ""; if (!$("#eposta").value) $("#eposta").value = u.eposta; if (!$("#tel").value) $("#tel").value = u.tel || "";
    });
    $("#form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = ev.target, h = $("#uye-hata");
      if (!f.checkValidity()) { h.textContent = "Lütfen zorunlu alanları doldurun ve onay kutusunu işaretleyin."; h.hidden = false; f.reportValidity && f.reportValidity(); return; }
      h.hidden = true;
      var tur = (f.querySelector("input[name=tur]:checked") || {}).value || "";
      var alanlar = [].map.call(f.querySelectorAll("input[name=alan]:checked"), function (x) { return x.value; });
      var metin = "ÜYELİK BAŞVURUSU\n\nÜyelik türü: " + tur + "\nAd Soyad: " + f.ad.value + "\nTelefon: " + f.tel.value + "\nE-posta: " + f.eposta.value +
        "\nŞehir / İlçe: " + f.sehir.value + "\nMeslek: " + f.meslek.value + (alanlar.length ? "\nDestek olabileceği alanlar: " + alanlar.join(", ") : "") +
        (f.mesaj.value ? "\n\nMesaj:\n" + f.mesaj.value : "") + "\n\nOnay: " + (U.onayMetni || "Verdi");
      $("#sonuc-metin").value = metin;
      var gonder = f.querySelector("button[type=submit]");
      if (sunucu) {
        gonder.disabled = true;
        return BPD.api("basvuru", { tur: tur, ad: f.ad.value.trim(), tel: f.tel.value.trim(), eposta: f.eposta.value.trim(), sehir: f.sehir.value.trim(), meslek: f.meslek.value.trim(),
          alanlar: alanlar, mesaj: f.mesaj.value.trim(), onay: true, web: f.web ? f.web.value : "" }).then(function (j) {
          gonder.disabled = false;
          if (j._kod === 201 || j._kod === 200) {
            f.reset(); $("#sonuc h3").textContent = "Teşekkürler"; $("#sonuc-metin").hidden = true; $("#sonuc-kopyala").hidden = true;
            $("#sonuc-yazi").innerHTML = "<b>Başvurunuz derneğe ulaştı.</b> Teşekkür ederiz, en kısa sürede sizinle iletişime geçeceğiz.";
            $("#sonuc").hidden = false; $("#sonuc").scrollIntoView({ behavior: "smooth", block: "start" });
            return;
          }
          h.textContent = j.hata || "Başvuru gönderilemedi. Lütfen tekrar deneyin."; h.hidden = false;
        });
      }
      $("#sonuc-yazi").innerHTML = gecerli ? "E-posta uygulamanız açılmadıysa bu metni kopyalayıp <b>" + e(ep) + "</b> adresine gönderin."
        : "Derneğin e-posta adresi henüz siteye eklenmedi. Bu metni kopyalayıp derneğe Instagram'dan ya da telefonla iletebilirsiniz.";
      $("#sonuc").hidden = false;
      $("#sonuc").scrollIntoView({ behavior: "smooth", block: "start" });
      if (gecerli) location.href = "mailto:" + encodeURIComponent(ep) + "?subject=" + encodeURIComponent("Üyelik başvurusu: " + f.ad.value) + "&body=" + encodeURIComponent(metin);
    });
    $("#sonuc-kopyala").addEventListener("click", function () {
      var t = $("#sonuc-metin"), d = this; t.select();
      if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(function () { d.textContent = "Kopyalandı ✓"; setTimeout(function () { d.textContent = "Başvuru metnini kopyala"; }, 2000); }, function () {});
    });
  };

  document.addEventListener("DOMContentLoaded", function () {
    ust(); alt();
    if (TASLAK) {
      var bant = document.createElement("div");
      bant.className = "taslak-bant";
      bant.innerHTML = 'Bu tarayıcıda yönetim panelindeki taslak gösteriliyor. Ziyaretçiler, taslak siteye kaydedilene kadar eski hâli görür. <a href="admin.html">Yönetim paneline git</a>';
      document.body.prepend(bant);
    }
    document.querySelectorAll("[data-dernek-ad]").forEach(function (x) { x.textContent = D.dernek.ad; });
    var s = document.body.getAttribute("data-sayfa");
    if (S[s]) S[s]();
  });
})();
