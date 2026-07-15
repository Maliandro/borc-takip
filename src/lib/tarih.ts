// Tarih yardımcıları — Türkçe ay etiketleri (finance.ts'ten bağımsız saf fonksiyonlar)

const AYLAR_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const AYLAR_UZUN = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

/** ISO tarih (YYYY-AA-GG) güvenli ayrıştırma -> {yil, ay(0-11)} */
function parcala(iso: string): { yil: number; ay: number } {
  const d = new Date(iso);
  if (!isNaN(d.getTime())) return { yil: d.getFullYear(), ay: d.getMonth() };
  return { yil: new Date().getFullYear(), ay: new Date().getMonth() };
}

/**
 * Başlangıç tarihinden itibaren `ekAy` kadar sonraki ayın kısa etiketi.
 * ör. baslangic 2026-01, ekAy 0 -> "Oca 2026", ekAy 13 -> "Şub 2027"
 */
export function ayEtiketi(baslangicIso: string, ekAy: number): string {
  const { yil, ay } = parcala(baslangicIso);
  const toplam = ay + ekAy;
  const yeniYil = yil + Math.floor(toplam / 12);
  const yeniAy = ((toplam % 12) + 12) % 12;
  return `${AYLAR_KISA[yeniAy]} ${yeniYil}`;
}

/** Uzun ay etiketi: "Ocak 2026" */
export function ayEtiketiUzun(baslangicIso: string, ekAy: number): string {
  const { yil, ay } = parcala(baslangicIso);
  const toplam = ay + ekAy;
  const yeniYil = yil + Math.floor(toplam / 12);
  const yeniAy = ((toplam % 12) + 12) % 12;
  return `${AYLAR_UZUN[yeniAy]} ${yeniYil}`;
}

/** Bugünün ISO tarihi (YYYY-AA-GG) */
export function bugunIso(): string {
  return new Date().toISOString().split('T')[0];
}

/** Ay (1-12) ve yıldan ilk taksit ayının ISO tarihi (YYYY-AA-01) */
export function isoFromAyYil(ay: number, yil: number): string {
  const a = Math.min(12, Math.max(1, Math.round(ay)));
  const y = Math.round(yil);
  return `${y}-${String(a).padStart(2, '0')}-01`;
}

/** ISO tarihten ay (1-12) ve yıl */
export function ayYilFromIso(iso: string): { ay: number; yil: number } {
  const { yil, ay } = parcala(iso);
  return { ay: ay + 1, yil };
}
