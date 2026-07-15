export interface Kredi {
  id: string;
  ad: string;
  anapara: number;
  aylikOranYuzde: number;
  taksitSayisi: number;
  baslangicTarihi: string; // ISO tarih
  odenenTaksit: number;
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
  tarih?: string; // birKez ise tarih
}

export interface AppState {
  krediler: Kredi[];
  hareketler: Hareket[];
}
