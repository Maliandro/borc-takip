import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Kredi, Hareket } from '../types/models';

const STORAGE_KEY = 'borc-takip:v1';

interface StoreContextType {
  state: AppState;
  yukleniyor: boolean;
  krediEkle: (kredi: Kredi) => Promise<void>;
  krediGuncelle: (kredi: Kredi) => Promise<void>;
  krediSil: (krediId: string) => Promise<void>;
  taksitOde: (krediId: string) => Promise<void>;
  taksitGeriAl: (krediId: string) => Promise<void>;
  hareketEkle: (hareket: Hareket) => Promise<void>;
  hareketSil: (hareketId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const defaultState: AppState = {
  krediler: [],
  hareketler: [],
};

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(defaultState);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    const yükle = async () => {
      try {
        const veri = await AsyncStorage.getItem(STORAGE_KEY);
        if (veri) {
          setState(JSON.parse(veri));
        }
      } catch (e) {
        console.error('Storage yüklemesi başarısız:', e);
      } finally {
        setYukleniyor(false);
      }
    };
    yükle();
  }, []);

  const kaydet = async (updater: (prev: AppState) => AppState) => {
    let next = defaultState;
    setState(prev => {
      next = updater(prev);
      return next;
    });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      console.error('Storage kaydetme başarısız:', e);
    }
  };

  const krediEkle = async (kredi: Kredi) => {
    await kaydet(prev => ({ ...prev, krediler: [...prev.krediler, kredi] }));
  };

  const krediGuncelle = async (kredi: Kredi) => {
    await kaydet(prev => ({
      ...prev,
      krediler: prev.krediler.map(k => (k.id === kredi.id ? kredi : k)),
    }));
  };

  const krediSil = async (krediId: string) => {
    await kaydet(prev => ({
      ...prev,
      krediler: prev.krediler.filter(k => k.id !== krediId),
    }));
  };

  const taksitOde = async (krediId: string) => {
    await kaydet(prev => ({
      ...prev,
      krediler: prev.krediler.map(k =>
        k.id === krediId && k.odenenTaksit < k.taksitSayisi
          ? { ...k, odenenTaksit: k.odenenTaksit + 1 }
          : k
      ),
    }));
  };

  const taksitGeriAl = async (krediId: string) => {
    await kaydet(prev => ({
      ...prev,
      krediler: prev.krediler.map(k =>
        k.id === krediId && k.odenenTaksit > 0
          ? { ...k, odenenTaksit: k.odenenTaksit - 1 }
          : k
      ),
    }));
  };

  const hareketEkle = async (hareket: Hareket) => {
    await kaydet(prev => ({ ...prev, hareketler: [...prev.hareketler, hareket] }));
  };

  const hareketSil = async (hareketId: string) => {
    await kaydet(prev => ({
      ...prev,
      hareketler: prev.hareketler.filter(h => h.id !== hareketId),
    }));
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        yukleniyor,
        krediEkle,
        krediGuncelle,
        krediSil,
        taksitOde,
        taksitGeriAl,
        hareketEkle,
        hareketSil,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore hook storeProvider içinde kullanılmalıdır');
  }
  return context;
};
