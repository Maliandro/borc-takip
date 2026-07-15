# App Store Listeleme İçeriği — Borç Pusulası

Bu dosya, App Store Connect'te uygulamayı yayınlarken kopyala-yapıştır yapabileceğin hazır metinleri içerir.

---

## Uygulama Adı (App Name) — max 30 karakter
**Borç Pusulası: Kredi Takip** (27)

> Not: App Store'da ad benzersiz olmalı. Alınmışsa "Borç Pusulası — Bütçe" gibi bir varyant dene.

## Alt Başlık (Subtitle) — max 30 karakter
**Kredi, taksit ve bütçe takibi** (29)

## Kategori
- Birincil: **Finans** (Finance)
- İkincil: **Yardımcı Programlar** (Utilities) — opsiyonel

## Anahtar Kelimeler (Keywords) — max 100 karakter, virgülle
```
kredi,taksit,borç,bütçe,faiz,kredi hesaplama,erken kapama,gelir gider,ödeme planı,finans
```
(98 karakter)

## Tanıtım Metni (Promotional Text) — max 170 karakter
```
Kredilerinizi, taksitlerinizi ve bütçenizi tek yerde yönetin. Erken kapama ve yeni kredi senaryolarını anında hesaplayın. Tüm veriler cihazınızda kalır.
```

## Açıklama (Description) — max 4000 karakter
```
Borç Pusulası, kredilerinizi ve bütçenizi tek yerden yönetmenizi sağlayan sade ve güçlü bir finans uygulamasıdır. Kayıt, hesap veya internet gerektirmez — tüm verileriniz yalnızca cihazınızda saklanır.

ÖZELLİKLER

• Kredi & Taksit Takibi
Kredilerinizi ekleyin; hangi ay ne kadar ödeyeceğinizi, her taksitin faiz ve anapara dağılımını ve kalan borcunuzu net bir ödeme planı halinde görün.

• Erken Kapama Hesabı
Bir kredinizi hangi ay kaç paraya kapatabileceğinizi öğrenin. Kalan bakiye, yasal erken ödeme cezası ve kazanacağınız faiz tasarrufu anında hesaplanır.

• Kredi Senaryoları
"Yeni bir kredi çekip mevcut kredilerimden bazılarını kapatsam ne olur?" sorusunun cevabını görün. Aylık ödemeniz ve toplam maliyetiniz nasıl değişir, karşılaştırın.

• Gelir–Gider Dengesi
Aylık gelir ve giderlerinizi girin; kredi taksitlerinizle birlikte net nakit akışınızı tek bakışta görün.

• Gizlilik Öncelikli
Hiçbir veri toplanmaz, hiçbir sunucuya gönderilmez. Her şey sizin cihazınızda kalır ve yalnızca size aittir.

Not: Bu uygulama bilgilendirme amaçlıdır. Kesin tutarlar için bankanızın resmi ödeme planını esas alın.

Borçlarınızı kontrol altına almanın en sade yolu. Bugün başlayın.
```

## Telif / Copyright
2026 Mehmet Ali Dengiz

## Destek URL'si (Support URL) — ZORUNLU
GitHub Pages: `https://maliandro.github.io/borc-takip/destek.html`  
(Repo Settings > Pages > Source: `/docs` klasörü)

## Pazarlama URL'si (Marketing URL) — opsiyonel
Boş bırakılabilir.

## Gizlilik Politikası URL'si (Privacy Policy URL) — ZORUNLU
`https://maliandro.github.io/borc-takip/gizlilik-politikasi.html`

---

## App Privacy (Gizlilik Beslenme Etiketi) cevapları
App Store Connect > App Privacy bölümünde:
- **Data Collection: "No, we do not collect data from this app."** (Uygulama hiçbir veri toplamıyor.)
Bu kadar. Başka soru gelmez.

## Yaş Sınırı (Age Rating)
Tüm sorulara **None/Yok** → sonuç **4+**.

## Fiyatlandırma
- **Ücretsiz** (Free), uygulama içi satın alma yok.

## Export Compliance (Şifreleme)
- `app.json` içine `ITSAppUsesNonExemptEncryption: false` eklendi → soru otomatik geçilir.

## App Review Bilgileri (İnceleme Notu)
```
Bu uygulama tamamen çevrimdışı çalışır ve giriş/hesap gerektirmez. Tüm veriler kullanıcının cihazında yerel olarak saklanır. Test için herhangi bir hesap bilgisine gerek yoktur; uygulamayı açıp "Krediler" sekmesinden örnek bir kredi ekleyerek tüm özellikler denenebilir.
```
- İletişim: Mehmet Ali Dengiz — mealidengis@gmail.com

---

## Ekran Görüntüleri (Screenshots) — ZORUNLU
Apple, en az **6.9" iPhone** (1290 x 2796 px) için ekran görüntüsü ister. Gerekenler:
1. Özet ekranı (genel durum panosu)
2. Krediler + amortisman tablosu
3. Erken Kapama hesabı
4. Senaryo karşılaştırması
5. Gelir-Gider dengesi

Nasıl alınır: `eas build --profile production` ile kurulum yaptıktan sonra örnek krediler ekleyip ekran görüntüsü al.

## App Icon
- App Store için **1024 x 1024 px** ikon: `assets/icon.png` (`npm run icons` ile üretilir)
