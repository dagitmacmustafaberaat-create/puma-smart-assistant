# Stok360 etiket yazdırma
Bu proje bir web/PWA uygulamasıdır. Safari ve Android tarayıcıları ham TCP 9100 soketi açamaz. Yazdırma, mağaza ağında çalışan ayrı HTTPS köprüsü üzerinden yapılır. Vercel sunucusu mağaza LAN'ına doğrudan erişemez. Köprü olmadan baskı çalışmaz. Yerel iOS/Android uygulaması istenirse ayrıca native TCP modülü ve uygulama paketleme gerekir.

## Yazıcı ağı

- Yazıcı: PalmX DXP-400 (Windows bağlantı noktası ekranında görülen IP: `10.34.2.9`).
- Baskı hedefi: TCP `9100`; TSPL komut profili uygulamadaki varsayılan profildir. Yazıcı modelinin TSPL uyumluluğu ve 50×30 mm etiket ölçüsü fiziksel test etiketiyle doğrulanmalıdır.
- Köprünün `PRINT_SUBNET` değeri, yazıcı IP'sine göre `10.34.2` olmalıdır.

## Kurulum
Mağaza ağında sürekli açık, yazıcıya erişebilen bir bilgisayarda Node.js 18+ ile çalıştırın. Yazıcıyı Ethernet ile bağlayıp DHCP rezervasyonu yapın. Telefon ve köprü aynı güvenilir ağda olmalıdır. Yazıcı ve köprü için güvenlik duvarını yalnızca mağaza ağına açın; internete port yönlendirmeyin. HTTPS sertifikası telefonun güvendiği ve köprü adresiyle eşleşen bir sertifika olmalıdır. Kurumsal ağ/sertifika ve tarayıcı yerel ağ erişimi politikalarını BT ile doğrulayın.
 
Ortam değişkenleri:
- PRINT_TOKEN: en az 24 karakter rastgele gizli anahtar (paylaşmayın)
- PRINT_ORIGIN: tam PWA origin, ör. https://stok360-mbd2.vercel.app
- PRINT_SUBNET: köprünün yazıcıya eriştiği /24 ağın ilk üç okteti, ör. 10.34.2
- PRINT_CERT ve PRINT_KEY: PEM sertifika ve özel anahtar dosya yolları
- PRINT_PORT: isteğe bağlı HTTPS portu (varsayılan 8443)
Çalıştırma: node stok-sayim/print-bridge.mjs

Uygulamada Etiket Yazdır > Yazıcı ve etiket ayarları bölümüne köprünün HTTPS adresini, anahtarı ve yazıcı IP'sini girin. Anahtar cihazın localStorage alanında saklanır; yalnızca güvenilir cihazlarda kullanın. Ağda tara, telefonun değil köprünün tanımlı /24 ağında 9100 portunu kontrol eder. Açık port yazıcının modelini doğrulamaz. Tarayıcı yerel ağ izinleri ve sertifika güveni ayrıca gerekebilir.

## Test
Önce bağlantıyı test edin, sonra test etiketi basın. Gerçek etiket ölçüsü, sensör kalibrasyonu, bitmap bit polaritesi ve barkod okunabilirliği yazıcıda doğrulanmalıdır. Baskı işinin sokete gönderilmesi fiziksel baskının tamamlandığını garanti etmez. 50x30 mm varsayılan profil ve Code 128 barkod kullanılır. 3 kopya ve Türkçe karakterleri fiziksel olarak test edin. Bu ortamda gerçek yazıcıyla test edilmemiştir.

PWA için Info.plist veya AndroidManifest.xml yoktur; native izin dosyası değiştirilmedi. Kamera tarama ve mevcut sayım akışı korunmuştur.
