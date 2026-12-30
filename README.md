# Bingöl Patili Dostlar Derneği — Web Sitesi

Derleme gerektirmeyen bir site (HTML + CSS + JavaScript). Tüm içerik **tek bir dosyadan** gelir: `data/site-data.js`.

Site üç şekilde çalışır:

- **Vercel'de (önerilen):** `api/` klasöründeki sunucu fonksiyonları ve bir Upstash Redis veritabanıyla. Üye hesapları, başvurular ve paneldeki kayıtlar sunucuda tutulur; üyeler her telefondan girebilir.
- **Bilgisayarda, sunucuyla:** `npm start`. Aynı `api/` fonksiyonları çalışır, kayıtlar `.veri/depo.json` dosyasında durur.
- **Sunucusuz (dosyayı çift tıklayarak ya da başka bir statik hostingte):** her şey çalışır ama üye hesapları ve panel taslağı yalnızca o tarayıcıda durur.

Site hangisinde olduğunu kendisi anlar (`assets/js/sunucu.js`, `/api/durum` adresine bakar).

## Sayfalar

| Sayfa | Dosya |
|---|---|
| Ana sayfa | `index.html` |
| Hakkımızda + yönetim kurulu | `hakkimizda.html` |
| Başkan (özgeçmiş + mesaj) | `baskan.html` |
| Gönüllüler listesi | `gonulluler.html` |
| Her gönüllünün kendi sayfası | `gonullu.html?id=gonullu-1` (gönüllü başına otomatik oluşur) |
| Sahiplendirme (kedi / köpek filtresi) | `sahiplendirme.html` |
| Fotoğraf galerisi (kategori filtresi, büyütme) | `galeri.html` |
| Videolar (YouTube veya kendi mp4 dosyanız) | `videolar.html` |
| Sponsorlar (ana / altın / destekçi grupları) | `sponsorlar.html` |
| Destek ol (IBAN ve ayni destek bilgisi, online ödeme yok) | `bagis.html` |
| İletişim (bilgiler, harita, e-posta formu) | `iletisim.html` |
| Üye ol (başvuru formu) | `uye-ol.html` |
| Giriş yap / Hesap oluştur (üye ve yönetici) | `giris.html` |
| Üyenin hesap sayfası | `hesabim.html` |
| Yönetici hesabını belirleme (bağlantısız) | `yonetici-kur.html` |
| Yönetim paneli (içeriği formdan düzenleme, girişle açılır) | `admin.html` |
| Başvurular ve üye hesapları listesi (yalnızca Vercel'de, yönetici) | `kayitlar.html` |

## İçeriği güncelleme

1. `data/site-data.js` dosyasını açın ve boş alanları (`""`) ve boş listeleri (`[]`) doldurun. Her listenin üstünde örnek bir satır yorum olarak duruyor. Boş bırakılan alanlar ve listeler sitede gösterilmez (ör. sponsor yoksa ana sayfadaki sponsor bölümü çıkmaz).
2. Fotoğrafları ilgili klasöre koyun (`images/gonulluler/`, `images/sponsorlar/`, `images/galeri/`, `images/hayvanlar/`) ve dosya yolunu yazın, ör. `foto: "images/gonulluler/ayse.jpg"`. Boş bırakılan fotoğrafların yerine patili bir yer tutucu çıkar.
3. Videolar: YouTube için `youtube: "dQw4w9WgXcQ"` gibi video kimliğini, kendi dosyanız için `dosya: "videos/kurtarma.mp4"` yazın. Büyük videoları YouTube'a yüklemek siteyi hızlı tutar.
4. Yeni gönüllü: `gonulluler` listesine yorumdaki örnek bloğu ekleyin, `id` değerini benzersiz yapın (ör. `ayse-yilmaz`). Sayfası `gonullu.html?id=ayse-yilmaz` adresinde kendiliğinden oluşur.
5. Logo: `images/logo.png` koyup `dernek.logo` alanına yazın.

Fotoğrafları yüklemeden önce 1600 px genişliğe küçültmeniz sayfanın hızlı açılmasını sağlar.

## Bilgisayarda açma

`index.html` dosyasına çift tıklamanız yeterli. Panelde yapılan değişikliklerin sunucuda saklanması için klasörde `npm start` çalıştırıp http://localhost:3000 adresini açın (Node 18+ yeter, paket kurulmaz).

- Yönetici hesabını ilk seferde `yonetici-kur.html` sayfasında belirleyin.
- Panel içeriği, üyeler ve başvurular `.veri/depo.json` dosyasındadır. Yedek için bu dosyayı kopyalayın. Kişisel veri içerir; GitHub'a gönderilmez, paylaşmayın.
- Sunucuya yalnızca o bilgisayardan erişilir. Buradaki kayıtlar Vercel'deki siteye geçmez.
- Yönetici şifresi unutulursa sunucuyu durdurun ve dosyadaki `yonetici` kaydını silin.

## Yayına alma (Vercel)

1. Klasörü bir GitHub deposuna yükleyin.
2. Vercel'de **Add New → Project** ile depoyu seçin. Framework Preset: **Other**. Build Command ve Output Directory boş kalsın. `api/` klasörü kendiliğinden sunucu fonksiyonu olur.
3. Veritabanı: proje sayfasında **Storage → Marketplace → Upstash (Redis)** ekleyip projeye bağlayın. Ücretsiz katman yeter. Bağlayınca `KV_REST_API_URL` / `KV_REST_API_TOKEN` (ya da `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`) kendiliğinden eklenir.
4. **Settings → Environment Variables** bölümüne şunları ekleyin:

   | Değişken | Ne yazılır |
   |---|---|
   | `ADMIN_EPOSTA` | Yöneticinin Gmail adresi |
   | `ADMIN_SIFRE` | Yöneticinin şifresi (en az 8 karakter, harf ve rakam). Koda ya da GitHub'a yazılmaz, yalnızca burada durur. |
   | `OTURUM_SIRRI` | En az 32 karakterlik rastgele bir metin. Örn. terminalde `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

5. **Deployments → Redeploy** ile yeniden yayına alın. Alan adını **Settings → Domains** bölümünden bağlayın.

Kontrol: `https://siteniz/api/durum` adresi `{"sunucu":true,"depo":true,"yonetici":true}` göstermeli. `depo:false` ise 3. adım, `yonetici:false` ise 4. adım eksik.

Yerelde Vercel gibi denemek için: `npm i -g vercel`, sonra klasörde `vercel link`, `vercel env pull` ve `vercel dev`.

### Vercel'de nasıl çalışır

| İşlem | Nereye gider |
|---|---|
| Giriş / hesap oluştur / çıkış | `api/giris.js`, `api/kayit.js`, `api/cikis.js`. Oturum 8 saatlik, imzalı ve HttpOnly bir çerezde. |
| Üye hesapları | Redis'te `uye:<eposta>` (şifre PBKDF2-SHA256 özeti olarak, şifrenin kendisi saklanmaz) |
| Üye Ol başvuruları | `api/basvuru.js` → Redis listesi `basvurular`. Yönetici `kayitlar.html` sayfasında görür ve CSV indirir. |
| Paneldeki değişiklikler (otomatik kaydedilir) | `api/icerik.js` → Redis'te `icerik`. Site bunu `/data/canli.js` adresinden (`api/canli.js`) okur ve `site-data.js` yerine kullanır; birkaç saniyede herkese görünür. |
| Yönetici | `ADMIN_EPOSTA` / `ADMIN_SIFRE` ortam değişkenleri. Vercel'de `yonetici-kur.html` ve `data/admin-hesap.js` kullanılmaz. Şifreyi değiştirmek için `ADMIN_SIFRE`'yi güncelleyip yeniden yayına alın. |

Güvenlik: başka sitelerden gelen istekler (Origin denetimi) reddedilir; giriş denemeleri IP başına 15 dakikada 10, kayıt ve başvuru saatte 5 ile sınırlı; başvuru formunda botlar için gizli bir tuzak alanı var. `vercel.json` panel ve giriş sayfalarını arama motorlarından gizler.

Dikkat: Panelden yüklenen fotoğraflar içeriğin içine gömülür ve içerik en çok ~900 KB olabilir. Çok fotoğraf için dosyaları `images/` klasörüne koyup GitHub'a gönderin ve panelde dosya yolunu yazın.

## Notlar

- İletişim formu ziyaretçinin e-posta uygulamasını mesajla açar. Derneğin e-postası (`iletisim.eposta`) boşken form kapalıdır ve ziyaretçi Instagram'a yönlendirilir.
- Bağış sayfası yalnızca hesap bilgisini gösterir, ödeme almaz.
- Kişilerin fotoğraflarını ve isimlerini yayımlamadan önce izinlerini alın.

## Ana sayfa görselleri

Ana sayfadaki slayt ve bölüm görselleri şimdilik `images/anasayfa/` klasöründeki çizimlerdir (gerçek fotoğraf değildir).
Derneğin kendi fotoğraflarını kullanmak için fotoğrafı `images/galeri/` içine koyun ve `data/site-data.js` dosyasındaki
`anasayfa` bölümünde ilgili dosya yolunu değiştirin (örn. `"images/galeri/besleme.jpg"`).

## Yönetim paneli (admin.html)

Sitenin içeriğini kod bilmeden düzenlemek için menüdeki "Giriş Yap" düğmesiyle `giris.html` sayfasından yönetici e-postasıyla giriş yapın; yönetim paneli açılır. Giriş yapılmadan `admin.html` açılmaz, giriş sayfasına döner.

1. Soldaki sekmelerden bölümü seçin, yazıları değiştirin, gönüllü, sponsor, fotoğraf, video, duyuru ekleyip silin. "Fotoğraf yükle" ile bilgisayarınızdan fotoğraf seçebilirsiniz; fotoğraf küçültülüp içeriğin içine kaydedilir.
2. Sunucu varken (Vercel ya da `npm start`) her değişiklik kendiliğinden siteye kaydedilir; üstte "Siteye kaydedildi" yazar. Dosya indirmek gerekmez.
3. Sunucusuz kullanımda değişiklikler yalnızca o tarayıcıda taslak olarak durur. Herkesin görmesi için **site-data.js indir** düğmesine basın ve indirilen dosyayı `data/site-data.js` dosyasının yerine koyup siteyi yeniden yükleyin (Vercel'de: GitHub'a gönderin ya da klasörü tekrar yükleyin).

Notlar:
- Vercel'de panel ve kaydetme sunucuda yönetici oturumuyla korunur. Sunucusuz kullanımda panel yalnızca o tarayıcıdaki kopyayı değiştirir.
- Çok sayıda büyük fotoğraf yüklerseniz tarayıcının taslak belleği dolabilir. Çok fotoğraf için fotoğrafları `images/` klasörüne koyup panelde dosya yolunu yazmak daha iyidir.

## Giriş (giris.html)

Herkes menüdeki **Giriş Yap** düğmesinden aynı sayfaya gelir. Sayfada iki sekme var: **Giriş yap** ve **Hesap oluştur**.

- **Yönetici:** Yönetici e-postasıyla giriş yapınca yönetim paneli (`admin.html`) açılır ve menüdeki düğme "Yönetim Paneli" olur.
- **Üye:** "Hesap oluştur" sekmesinden ad, e-posta, telefon ve şifreyle hesap açar. Giriş yapınca `hesabim.html` açılır, menüdeki düğme "Hesabım" olur. Üye Ol başvuru formu üyenin bilgileriyle önceden dolar.
- **Yönetici hesabını belirleme (yalnızca sunucusuz kullanım):** Vercel'de yönetici `ADMIN_EPOSTA` / `ADMIN_SIFRE` ile belirlenir. Sunucusuz kullanımda giriş sayfasında yönetici hesabı oluşturma yeri yok. Bunun için sitede bağlantısı olmayan `yonetici-kur.html` sayfası kullanılır (yönetici hesabı yokken sitenin en altındaki küçük "Yönetim" bağlantısı bu sayfayı açar). Hesap zaten varsa bu sayfa yeni hesap oluşturmaz. Çıkan içeriği sitedeki `data/admin-hesap.js` dosyasına koyun; koymazsanız yönetici hesabı yalnızca o tarayıcıda geçerli olur.
- **Şifreler saklanmaz:** PBKDF2-SHA256 (210.000 tur, rastgele tuz) ile özetlenir, yalnızca özet tutulur.
- **Oturum:** 8 saat ya da sekme kapanana kadar sürer. Panelde "Şifre değiştir" ve "Çıkış yap" düğmeleri var. Şifre değişince yeni `admin-hesap.js` içeriğini yine siteye koyun.
- **Yönetici şifresini unutma:** `data/admin-hesap.js` içindeki `eposta`, `tuz`, `ozet` alanlarını boşaltın ve tarayıcının site verisini temizleyin; sonra `yonetici-kur.html` ile yeniden belirleyin.

**Sunucusuz kullanımda sınırlar:** üye hesapları yalnızca hesabın açıldığı tarayıcıda durur ve yönetici girişi paneli gizleyen bir kapıdır. Vercel'de bu sınırlar yoktur.

## Üye ol (uye-ol.html)

- Ziyaretçi üyelik türünü (Gönüllü, Asil üye, Destekçi), bilgilerini ve destek olabileceği alanları seçer, onay kutusunu kendisi işaretler.
- TC kimlik numarası istenmez.
- Vercel'de "Başvuruyu gönder" başvuruyu sunucuya kaydeder; yönetici `kayitlar.html` sayfasında görür.
- Sunucusuz kullanımda e-posta uygulamasını dernek e-postasına hazır başvuruyla açar. E-posta adresi boşken başvuru metni gösterilir ve kopyalanabilir.
- Metinler, türler, alanlar ve KVKK aydınlatma metni panelde "Üyelik başvurusu" sekmesinden düzenlenir. KVKK metni boşken sayfada gösterilmez; yayına almadan önce eklenmesi önerilir.
