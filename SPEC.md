# Borç/Kredi Takip — Uygulama Şartnamesi

Türkçe, mobil (Expo / React Native + TypeScript) kişisel borç ve kredi takip uygulaması.
Veriler cihazda yerel tutulur (AsyncStorage). Sunucu/hesap YOK.

## Kesin Kurallar
- `src/lib/finance.ts` DOSYASINI DEĞİŞTİRME. Tüm finansal hesaplar bu modülden import edilerek yapılır.
- Ekstra navigasyon/uI kütüphanesi KURMA. Native link gerektiren paket ekleme (Expo Go'da anında çalışmalı).
  Sekme geçişi `useState` ile kendi yazdığın basit alt tab bar ile yapılacak.
- Sadece şu paketler kullanılabilir: react, react-native, @react-native-async-storage/async-storage, expo.
- Tüm metinler Türkçe. Para birimi `finance.tl()` ile biçimlendirilir.
- Bitince `npx tsc --noEmit` HATASIZ olmalı.

## Veri Modeli (src/types/models.ts)
```ts
export interface Kredi {
  id: string;
  ad: string;                 // "Ziraat İhtiyaç" gibi
  anapara: number;            // çekilen tutar
  aylikOranYuzde: number;     // aylık faiz % (ör. 3.9)
  taksitSayisi: number;       // vade (ay)
  baslangicTarihi: string;    // ISO tarih (ilk taksit ayı)
  odenenTaksit: number;       // ödenmiş taksit sayısı (0..taksitSayisi)
  not?: string;
}

export type HareketTur = 'gelir' | 'gider';
export type Tekrar = 'aylik' | 'birKez';

export interface Hareket {
  id: string;
  tur: HareketTur;
  ad: string;
  tutar: number;
  tekrar: Tekrar;
  tarih?: string;             // birKez ise tarih
}

export interface AppState {
  krediler: Kredi[];
  hareketler: Hareket[];
}
```

## Depolama (src/storage/store.ts)
- AsyncStorage anahtarı: `borc-takip:v1`
- React Context + provider: `StoreProvider`, hook `useStore()`.
- API: `state`, `krediEkle`, `krediGuncelle`, `krediSil`, `taksitOde(krediId)` (odenenTaksit +1),
  `taksitGeriAl(krediId)` (-1), `hareketEkle`, `hareketSil`.
- Her değişiklikte AsyncStorage'a debounce'suz kaydet (await set).
- İlk açılışta yükle; yüklenene kadar `yukleniyor` true.

## Tema (src/theme/theme.ts)
- Koyu tema temelli, finans hissi. Renkler:
  bg `#0F1621`, kart `#1A2432`, çizgi `#26344A`, metin `#E6EDF5`, soluk `#8A9BB0`,
  accent `#3B82F6` (mavi), gelir/pozitif `#22C55E`, gider/negatif `#EF4444`, uyarı `#F59E0B`.
- `spacing` (4,8,12,16,24), `radius` (12,16), tipografi yardımcıları.

## Navigasyon (App.tsx)
- StoreProvider ile sar. SafeAreaView. Üstte başlık, altta 5 sekme:
  Özet · Krediler · Erken Kapama · Senaryo · Gelir-Gider
- Aktif sekme `useState` ile tutulur; her sekme ilgili Screen'i render eder.
- Alt tab bar: ikon yerine kısa emoji + etiket kullanılabilir (📊 Özet, 💳 Krediler, 🏁 Kapama, 🧮 Senaryo, 💰 Bütçe).

## Ekranlar (src/screens/)

### OzetScreen (📊)
Genel durum panosu:
- Toplam kalan borç (tüm kredilerin `kalanBakiye` toplamı, her kredi için odenenTaksit'e göre).
- Toplam aylık taksit yükü (tüm aktif kredilerin aylık taksit toplamı; biten krediler hariç).
- Aylık gelir toplamı, aylık gider toplamı (aylik tekrar edenler), ve NET (gelir - gider - aylık taksit).
- NET pozitifse yeşil, negatifse kırmızı büyük gösterim.
- Aktif kredi sayısı, en yakın biten kredi bilgisi.
- Kart tabanlı, büyük rakamlar. `finance.tl()` kullan.

### KredilerScreen (💳)
- Kredi listesi: her kart -> ad, kalan bakiye, aylık taksit, ilerleme (odenen/taksitSayisi), sonraki ödeme ayı.
- "+ Kredi Ekle" -> Modal form: ad, anapara, aylık oran %, taksit sayısı, başlangıç tarihi (basit: ay/yıl seçici veya bugün varsayılan).
- Karta dokununca detay: tam amortisman planı (`amortismanPlani`) tablo halinde — ay, taksit, faiz, anapara, kalan.
  Ödenen taksitler işaretli. "Taksit Öde" ve "Geri Al" butonları. Kredi sil.
- Ödeme ayı takvim eşlemesi: baslangicTarihi + (ay-1) ile "Oca 2026" gibi göster.

### ErkenKapamaScreen (🏁)
- Kredi seç (picker/liste). Kaçıncı ay itibarıyla kapatmak istediğini seç (slider ya da sayı girişi; varsayılan = odenenTaksit).
- `erkenKapama()` çağır. Göster: kapatmak için gereken tutar (kalan bakiye + ceza), ceza tutarı,
  erken kapamasan ödeyeceğin kalan toplam, faiz tasarrufu (yeşil vurgulu).
- Ceza oranını kullanıcı elle değiştirebilsin (varsayılan mevzuat: kalan vade>36 ay %2, değilse %1).
- Farklı aylar için hızlı karşılaştırma tablosu (ör. 3/6/12. ayda kapama tutarları) opsiyonel bonus.

### SenaryoScreen (🧮)
- "Yeni kredi çekersem ne olur" simülasyonu.
- Girdi: yeni kredi (anapara, oran, vade). Seçenek: bu yeni krediyle mevcut kredilerden hangilerini kapatayım (çoklu seçim).
- Hesap: yeni kredinin aylık taksiti + kapatılmayan mevcut kredilerin taksitleri = yeni aylık yük.
  Karşılaştır: ŞU ANKİ aylık yük vs SENARYO aylık yük (fark yeşil/kırmızı).
- Seçili kredileri kapatmak için gereken toplam tutar (erken kapama bakiyeleri) yeni anaparaya sığıyor mu göster.
- Toplam maliyet karşılaştırması: mevcut kalan toplam ödeme vs senaryo toplam ödeme.
- Bu sadece simülasyon — state'i kalıcı değiştirmez.

### GelirGiderScreen (💰)
- İki bölüm: Gelirler, Giderler. Her biri liste + "+ ekle" modal (ad, tutar, aylık/tek seferlik).
- Altta özet: aylık gelir, aylık gider, aylık taksit, net kalan.
- Hareket sil (uzun basma veya sil butonu).

## Kalite
- Boş durumlar için nazik mesajlar ("Henüz kredi eklemediniz").
- Sayısal girişlerde keyboardType="numeric".
- ScrollView ile taşan içerik kaydırılabilir. KeyboardAvoidingView modallarda.
- Kod okunur, bileşenler makul boyutta. Türkçe yorum/metin.
