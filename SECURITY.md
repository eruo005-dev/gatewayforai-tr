# Güvenlik Politikası

## Desteklenen sürümler

`main` dalındaki en güncel sürüm aktif olarak desteklenir.

## Bir güvenlik açığını bildirme

Bir güvenlik açığı bulursanız **lütfen herkese açık bir issue açmayın.** Bunun
yerine deponun **Security → Advisories** bölümünden özel bir güvenlik danışmanlığı
(private security advisory) açın veya bir bakımcıyla doğrudan iletişime geçin.

Mümkünse şunları ekleyin: etkilenen uç nokta, yeniden üretim adımları (anahtarlarınız
çıkarılmış olarak), gözlemlenen ve beklenen davranış. Sorumlu açıklama için teşekkür
ederiz; en kısa sürede dönüş yapmaya çalışırız (proje gönüllüler tarafından
sürdürülmektedir).

## Kapsam

- **Kapsam içi:** ağ geçidi kodu — kimlik doğrulama, kiracı izolasyonu, anahtar
  şifreleme, hız sınırlama, girdi doğrulama, çevirmenler.
- **Kapsam dışı:** kullanıcıların kendi sağlayıcı anahtarları ve sağlayıcı hesapları
  onların sorumluluğundadır. Çalınan bir ağ geçidi anahtarı, sahibi onu döndürene
  kadar yapılandırılmış sağlayıcılar üzerinden istek yapabilir — bu BYOK modelinin
  doğasıdır; anahtarınızı koruyun ve şüphe halinde `/manage` üzerinden hemen döndürün
  veya silin.

## Güvenlik duruşumuz

- Sağlayıcı anahtarları sunucuda **AES-256-GCM** ile şifreli saklanır; asla günlüğe
  yazılmaz, hiçbir uç nokta tarafından ham olarak döndürülmez.
- Ağ geçidi anahtarları yalnızca **SHA-256 özeti** olarak saklanır — ham anahtar
  yalnızca oluşturma sırasında bir kez gösterilir.
- **İstemler ve yanıtlar asla saklanmaz** — ağ geçidi bir borudur, veritabanı değil.
- Yapılandırma uç noktalarında IP başına hız sınırı, ağ geçidi anahtarı başına
  RPM/TPM sınırları ve standart güvenlik başlıkları (HSTS, CSP, X-Frame-Options vb.)
  uygulanır.
