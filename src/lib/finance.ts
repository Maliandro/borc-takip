// Finansal hesaplama çekirdeği — Borç/Kredi Takip
// Tüm para değerleri TL (number), oranlar aylık ondalık (0.039 = %3.9) olarak tutulur.
// Bu modül saf (yan etkisiz) fonksiyonlardan oluşur; UI ve depolamadan bağımsızdır.

export interface AmortRow {
  ay: number;          // 1..taksitSayisi
  taksit: number;      // o ay ödenecek eşit taksit tutarı
  faiz: number;        // taksitin faiz kısmı
  anapara: number;     // taksitin anapara kısmı
  kalanBakiye: number; // ödeme sonrası kalan anapara borcu
}

/**
 * Eşit taksitli (anüite) aylık taksit tutarı.
 * A = P * r * (1+r)^n / ((1+r)^n - 1),  r=0 ise A = P/n
 * @param anapara   çekilen kredi tutarı (P)
 * @param aylikOran aylık faiz oranı ondalık (r), ör. %3.5 -> 0.035
 * @param taksitSayisi vade / ay sayısı (n)
 */
export function aylikTaksit(anapara: number, aylikOran: number, taksitSayisi: number): number {
  if (taksitSayisi <= 0) return 0;
  if (aylikOran === 0) return anapara / taksitSayisi;
  const k = Math.pow(1 + aylikOran, taksitSayisi);
  return (anapara * aylikOran * k) / (k - 1);
}

/**
 * Tam amortisman (ödeme) planı üretir.
 * Son ayda yuvarlama hatalarını kapatmak için kalan bakiye sıfıra sabitlenir.
 */
export function amortismanPlani(
  anapara: number,
  aylikOran: number,
  taksitSayisi: number
): AmortRow[] {
  const rows: AmortRow[] = [];
  const taksit = aylikTaksit(anapara, aylikOran, taksitSayisi);
  let bakiye = anapara;
  for (let ay = 1; ay <= taksitSayisi; ay++) {
    const faiz = bakiye * aylikOran;
    let anaparaKismi = taksit - faiz;
    // Son taksitte kalan tüm bakiyeyi kapat (kuruş farklarını gider)
    if (ay === taksitSayisi) {
      anaparaKismi = bakiye;
    }
    bakiye = bakiye - anaparaKismi;
    if (bakiye < 0) bakiye = 0;
    rows.push({
      ay,
      taksit: ay === taksitSayisi ? faiz + anaparaKismi : taksit,
      faiz,
      anapara: anaparaKismi,
      kalanBakiye: bakiye,
    });
  }
  return rows;
}

export interface KrediOzet {
  aylikTaksit: number;
  toplamGeriOdeme: number; // tüm taksitlerin toplamı
  toplamFaiz: number;      // toplam ödenen faiz (maliyet)
  anapara: number;
}

export function krediOzeti(
  anapara: number,
  aylikOran: number,
  taksitSayisi: number
): KrediOzet {
  const plan = amortismanPlani(anapara, aylikOran, taksitSayisi);
  const toplamGeriOdeme = plan.reduce((s, r) => s + r.taksit, 0);
  const toplamFaiz = plan.reduce((s, r) => s + r.faiz, 0);
  return {
    aylikTaksit: aylikTaksit(anapara, aylikOran, taksitSayisi),
    toplamGeriOdeme,
    toplamFaiz,
    anapara,
  };
}

/**
 * Belirli sayıda taksit ödendikten sonra kalan anapara bakiyesi.
 * @param odenenTaksit kaç taksit ödendi (0..taksitSayisi)
 */
export function kalanBakiye(
  anapara: number,
  aylikOran: number,
  taksitSayisi: number,
  odenenTaksit: number
): number {
  if (odenenTaksit <= 0) return anapara;
  if (odenenTaksit >= taksitSayisi) return 0;
  const plan = amortismanPlani(anapara, aylikOran, taksitSayisi);
  return plan[odenenTaksit - 1].kalanBakiye;
}

export interface ErkenKapamaSonuc {
  odenenTaksit: number;      // kaçıncı ay itibarıyla kapatılıyor
  kalanBakiye: number;       // kapatmak için gereken anapara bakiyesi
  erkenKapamaCezasi: number; // yasal ceza (opsiyonel oran)
  toplamKapamaTutari: number;// kalanBakiye + ceza
  normalKalanOdeme: number;  // erken kapatmasa ödeyeceği kalan taksitler toplamı
  faizTasarrufu: number;     // erken kapayarak kaçınılan faiz (yaklaşık)
}

/**
 * Erken kapama hesabı: odenenTaksit ay sonunda krediyi kapatma senaryosu.
 * Türkiye mevzuatı: kalan vade 36 ayı geçmeyen kredilerde erken ödeme tazminatı
 * kalan anaparanın en fazla %1'i, 36 ayı geçende %2'sidir. Varsayılan cezaOrani
 * bu üst sınırı yansıtır; kullanıcı 0 girerek cezasız senaryo görebilir.
 */
export function erkenKapama(
  anapara: number,
  aylikOran: number,
  taksitSayisi: number,
  odenenTaksit: number,
  cezaOrani?: number // ondalık; verilmezse mevzuat üst sınırı otomatik uygulanır
): ErkenKapamaSonuc {
  const plan = amortismanPlani(anapara, aylikOran, taksitSayisi);
  const bakiye = kalanBakiye(anapara, aylikOran, taksitSayisi, odenenTaksit);
  const kalanVade = taksitSayisi - odenenTaksit;
  const oran = cezaOrani ?? (kalanVade > 36 ? 0.02 : 0.01);
  const ceza = bakiye * oran;
  // Erken kapamasa ödenecek kalan taksitlerin toplamı
  const normalKalanOdeme = plan
    .slice(odenenTaksit)
    .reduce((s, r) => s + r.taksit, 0);
  // Faiz tasarrufu ≈ kalan taksitlerdeki faiz kısımlarının toplamı
  const kalanFaiz = plan
    .slice(odenenTaksit)
    .reduce((s, r) => s + r.faiz, 0);
  return {
    odenenTaksit,
    kalanBakiye: bakiye,
    erkenKapamaCezasi: ceza,
    toplamKapamaTutari: bakiye + ceza,
    normalKalanOdeme,
    faizTasarrufu: kalanFaiz - ceza,
  };
}

/** Bir para tutarını Türk Lirası biçiminde döndürür: 12.345,67 ₺ */
export function tl(deger: number): string {
  return (
    new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(isFinite(deger) ? deger : 0) + ' ₺'
  );
}

/** Aylık oran (%) girdisini ondalık orana çevirir: 3.9 -> 0.039 */
export function yuzdeToOran(yuzde: number): number {
  return yuzde / 100;
}
