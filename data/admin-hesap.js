/*
 * YÖNETİCİ HESABI
 * Bu dosya giris.html sayfasındaki "Yönetici hesabını oluştur" ekranından üretilir.
 * Şifrenin kendisi burada yazmaz; yalnızca geri çözülemeyen bir özeti (PBKDF2-SHA256) durur.
 * Boş bırakılırsa giriş sayfası ilk açılışta yeni hesap oluşturmayı ister.
 */
window.ADMIN_HESAP = { eposta: "", tuz: "", ozet: "", tekrar: 0 };
