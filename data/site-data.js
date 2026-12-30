/*
 * BİNGÖL PATİLİ DOSTLAR DERNEĞİ — SİTE İÇERİĞİ
 * ---------------------------------------------
 * Sitedeki bütün yazılar, isimler, fotoğraflar ve videolar bu dosyadan gelir.
 * Sadece bu dosyayı düzenleyerek siteyi güncelleyebilirsiniz.
 *
 * - Fotoğraf: dosyayı images/ altına koyun, yolunu yazın (ör. "images/gonulluler/ayse.jpg").
 *   Boş bırakılırsa ("") yerine otomatik bir patili yer tutucu görünür.
 * - Video: YouTube için "youtube": "VIDEO_KIMLIGI" (youtube.com/watch?v=BURASI),
 *   kendi dosyanız için "dosya": "videos/kurtarma.mp4" yazın.
 * - Yeni gönüllü eklemek için gonulluler listesine bir blok kopyalayıp "id" değerini
 *   benzersiz yapın (Türkçe karakter ve boşluk kullanmayın, ör. "ayse-yilmaz").
 * - Boş bırakılan alanlar ("") ve boş listeler ([]) sitede gösterilmez.
 */
window.SITE_DATA = {
  dernek: {
    ad: "Bingöl Patili Dostlar Derneği",
    kisaAd: "Patili Dostlar",
    slogan: "Merhamet paylaştıkça çoğalır.",
    logo: "images/logo.jpg", // Daha net bir logo gelince dosyayı değiştirin (kare, en az 512 px önerilir)
    kurulusYili: "", // ör. "2021"
    kisaTanitim:
      "Bingöl'ün sokaklarındaki kedi ve köpekler için çalışan hayvan gönüllüleriyiz. Her gün sokakta aç kalan bir can için yola çıkıyor; besliyor, tedavi ettiriyor ve yuva buluyoruz.",
    misyon:
      "Sokakta yaşayan hayvanların karnını doyurmak, yaralı ve hasta olanları veteriner tedavisine ulaştırmak ve her birine sıcak bir yuva bulmak.",
    vizyon:
      "Bingöl'de hiçbir canın soğukta, aç ve yalnız kalmadığı; insanların sokaktaki dostlarına merhametle sahip çıktığı bir şehir.",
    hikaye: [
      "Bingöl Patili Dostlar, şehrin sokaklarındaki sessiz dostlara el uzatmak isteyen hayvan gönüllülerinin bir araya gelmesiyle doğdu. Onlar konuşamıyor ama bakışlarıyla çok şey anlatıyor; biz de o bakışların karşılıksız kalmaması için çalışıyoruz.",
      "Soğukta titreyen, aç kalan, yaralanan ya da sokağa bırakılan canları buluyor; besliyor, veteriner tedavilerini takip ediyor ve iyileşenleri sorumlu ailelerle buluşturuyoruz. Kurtardığımız canların öncesi ve sonrası, bu işin neden değerli olduğunu bize her gün hatırlatıyor.",
      "Bir kap mama, bir tas su, bir tedavi katkısı ya da sadece bir paylaşım bile bir canın dünyasını değiştirebilir. Çünkü merhamet paylaştıkça çoğalır."
    ],
    faaliyetler: [
      { ikon: "🚑", baslik: "Hayvan Kurtarma", metin: "Yaralı, hasta ya da sokağa bırakılmış canlara ulaşıp güvene alıyoruz." },
      { ikon: "🍲", baslik: "Besleme", metin: "Her gün sokakta aç kalan dostlarımıza mama ve su götürüyoruz." },
      { ikon: "🩺", baslik: "Tedavi", metin: "Veteriner hekimlerle birlikte tedavi süreçlerini başından sonuna takip ediyoruz." },
      { ikon: "🏠", baslik: "Yuva", metin: "İyileşen dostlarımız için geçici ve kalıcı yuvalar arıyoruz." },
      { ikon: "❄️", baslik: "Kış Desteği", metin: "Bingöl'ün soğuk kışında sokaktaki canlara sıcak bir köşe sağlamaya çalışıyoruz." },
      { ikon: "📣", baslik: "Farkındalık", metin: "Paylaşımlarımızla yuva arayan ve desteğe ihtiyacı olan canların sesi oluyoruz." }
    ],
    // Ana sayfadaki sayı kutuları. Boş liste [] ise bölüm gizlenir.
    // Örnek: { sayi: "150+", etiket: "Tedavi edilen dost" }
    istatistikler: []
  },

  baskan: {
    adSoyad: "Rana Beki",
    unvan: "Yönetim Kurulu Başkanı",
    foto: "", // ör. "images/baskan.jpg"
    kisaMesaj: "", // Başkanın bir iki cümlelik sözü
    biyografi: [], // ör. ["Birinci paragraf.", "İkinci paragraf."]
    mesaj: [], // Başkanın ziyaretçilere mesajı, paragraf paragraf
    sosyal: { instagram: "", x: "", eposta: "" }
  },

  // Yönetim kurulu (başkan hariç). Örnek: { adSoyad: "Ad Soyad", gorev: "Sayman", foto: "" }
  yonetim: [],

  // Her gönüllünün kendi sayfası olur (gonullu.html?id=...). Örnek:
  // { id: "ayse-yilmaz", adSoyad: "Ayşe Yılmaz", gorev: "Besleme Sorumlusu", foto: "images/gonulluler/ayse.jpg",
  //   katilimYili: "2022", kisaTanitim: "Bir iki cümle.", hakkinda: ["Paragraf."], sevdigiDost: "Pamuk",
  //   galeri: ["images/gonulluler/ayse-1.jpg"], sosyal: { instagram: "" } }
  gonulluler: [],

  // seviye: "ana" | "altin" | "destekci"  (sayfada ayrı gruplar halinde görünür)
  // Örnek: { ad: "Firma Adı", seviye: "ana", logo: "images/sponsorlar/firma.png", web: "https://...", aciklama: "Mama desteği" }
  sponsorlar: [],

  // ANA SAYFA GÖRSELLERİ: şimdilik çizim (images/anasayfa/). Derneğin kendi
  // fotoğrafları gelince dosya yolunu değiştirin, örn. "images/galeri/kurtarma.jpg".
  anasayfa: {
    slaytGorselleri: [
      "images/anasayfa/slayt-1.svg",
      "images/anasayfa/slayt-2.svg",
      "images/anasayfa/slayt-3.svg",
      "images/anasayfa/slayt-4.svg"
    ],
    yapiyoruzGorseli: "images/anasayfa/panel-yapiyoruz.svg",
    destekGorseli: "images/anasayfa/panel-destek.svg"
  },

  // ÜYE OL SAYFASI (uye-ol.html). Başvurular derneğin e-posta adresine gider.
  uyelik: {
    baslik: "Ailemize katılın",
    giris: "Bingöl'deki patili dostlarımız için birlikte daha fazlasını yapabiliriz. Formu doldurun, sizinle en kısa sürede iletişime geçelim.",
    turler: [
      { ad: "Gönüllü", aciklama: "Besleme, kurtarma, tedavi taşıma ya da geçici yuva gibi işlere zamanınızla destek olun." },
      { ad: "Asil üye", aciklama: "Derneğe resmî üye olun." },
      { ad: "Destekçi", aciklama: "Düzenli ya da ara sıra mama, malzeme veya bağışla destek olun." }
    ],
    alanlar: ["Besleme", "Kurtarma", "Tedavi ve veteriner taşıma", "Geçici yuva", "Fotoğraf ve sosyal medya", "Etkinlik ve kampanya"],
    onayMetni: "Bilgilerimin, dernek benimle bu başvuru hakkında iletişime geçsin diye kullanılmasını kabul ediyorum.",
    aydinlatmaMetni: "" // KVKK aydınlatma metni; boşken sayfada gösterilmez
  },

  // kategori: galeri sayfasındaki filtre düğmelerini oluşturur
  // Örnek: { foto: "images/galeri/kurtarma-1.jpg", baslik: "Kış kurtarması", kategori: "Kurtarma" }
  galeri: [],

  // Örnek: { baslik: "Başlık", aciklama: "Kısa açıklama", youtube: "VIDEO_KIMLIGI", dosya: "", tarih: "2026-01-15" }
  videolar: [],

  // tur: "Kedi" | "Köpek" | başka (filtre düğmeleri bundan oluşur)
  // Örnek: { ad: "Pamuk", tur: "Kedi", yas: "2", cinsiyet: "Dişi", foto: "images/hayvanlar/pamuk.jpg", saglik: "Aşıları tam", aciklama: "Sakin ve uysal." }
  sahiplendirme: [],
  sahiplendirmeKosullari: [
    "Sahiplenen kişinin 18 yaşından büyük olması",
    "Sahiplendirme öncesi kısa bir tanışma görüşmesi",
    "Aşı ve kısırlaştırma takibine söz verilmesi"
  ],

  // Bağış sayfası sadece bilgi gösterir; site üzerinden ödeme alınmaz.
  bagis: {
    aciklama:
      "Tedavisi devam eden canlarımız için desteğinize ihtiyacımız var. Bir kap mama, bir tedavi katkısı ya da sadece bir paylaşım; hepsi bir can için umut olabilir.",
    hesaplar: [
      // IBAN eklenince bu satırı doldurun; boşken sayfada "yakında" yazar.
      { banka: "", hesapAdi: "Bingöl Patili Dostlar Derneği", iban: "" }
    ],
    aciklamaNotu: "Havale açıklamasına adınızı ve \"Bağış\" yazmanızı rica ederiz.",
    aynidestek: ["Kedi ve köpek maması (kuru ve yaş)", "Battaniye ve kışlık kulübe malzemesi", "Mama ve su kapları", "Taşıma çantası", "Veteriner ilaç ve sarf malzemesi"],
    paylas: "Paylaşımlarımızı yaymak da bir destektir: yuva arayan bir dostun ilanını paylaşmak onun hayatını değiştirebilir."
  },

  iletisim: {
    adres: "",
    telefon: "",
    eposta: "",
    whatsapp: "", // ör. "905000000000" (başında + olmadan)
    calismaSaatleri: "", // ör. "Hafta içi 10:00 – 18:00"
    haritaEmbed: "", // Google Haritalar > Paylaş > Harita yerleştir > src="..." içindeki adres
    sosyal: { instagram: "https://www.instagram.com/bingolpatilidostlar/", facebook: "", x: "", youtube: "" }
  },

  // Ana sayfadaki duyurular / haberler (tarih boş bırakılabilir)
  duyurular: [
    { tarih: "", baslik: "Tedavisi süren canlarımız için destek", metin: "Veteriner tedavisi devam eden dostlarımız var. Mama, tedavi katkısı ya da bir paylaşımla yanımızda olabilirsiniz." },
    { tarih: "", baslik: "Yuva arayan dostlarımız", metin: "İyileşen kedilerimiz geçici ya da kalıcı yuva bekliyor. Sahiplendirme sayfamıza göz atın." },
    { tarih: "", baslik: "Kış geldi, sokaktakileri unutmayalım", metin: "Soğukta bir kap mama ve sıcak bir köşe hayat kurtarır. Kapınızın önüne bir tas su ve mama bırakın." }
  ]
};
