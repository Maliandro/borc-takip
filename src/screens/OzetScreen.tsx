import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useStore } from '../storage/store';
import { Baslik, Kart } from '../components';
import { colors, spacing, typography, commonStyles } from '../theme/theme';
import { tl, kalanBakiye, aylikTaksit, yuzdeToOran } from '../lib/finance';
import { ayEtiketiUzun } from '../lib/tarih';

export const OzetScreen: React.FC = () => {
  const { state } = useStore();

  const ozetler = useMemo(() => {
    const toplamKalanBorç = state.krediler.reduce((sum, kredi) => {
      const kalan = kalanBakiye(
        kredi.anapara,
        yuzdeToOran(kredi.aylikOranYuzde),
        kredi.taksitSayisi,
        kredi.odenenTaksit
      );
      return sum + (kredi.odenenTaksit < kredi.taksitSayisi ? kalan : 0);
    }, 0);

    const toplamAylikTaksit = state.krediler.reduce((sum, kredi) => {
      if (kredi.odenenTaksit < kredi.taksitSayisi) {
        return sum + aylikTaksit(
          kredi.anapara,
          yuzdeToOran(kredi.aylikOranYuzde),
          kredi.taksitSayisi
        );
      }
      return sum;
    }, 0);

    const aylikGelirler = state.hareketler
      .filter(h => h.tur === 'gelir' && h.tekrar === 'aylik')
      .reduce((sum, h) => sum + h.tutar, 0);

    const aylikGiderler = state.hareketler
      .filter(h => h.tur === 'gider' && h.tekrar === 'aylik')
      .reduce((sum, h) => sum + h.tutar, 0);

    const net = aylikGelirler - aylikGiderler - toplamAylikTaksit;
    const aktivKrediSayisi = state.krediler.filter(k => k.odenenTaksit < k.taksitSayisi).length;

    let enYakinBitisKredi: typeof state.krediler[0] | null = null;
    if (state.krediler.length > 0) {
      enYakinBitisKredi = state.krediler.reduce((prev, curr) => {
        const prevKalan = prev.taksitSayisi - prev.odenenTaksit;
        const currKalan = curr.taksitSayisi - curr.odenenTaksit;
        if (prevKalan <= 0) return curr;
        if (currKalan <= 0) return prev;
        return currKalan < prevKalan ? curr : prev;
      });
      if (enYakinBitisKredi.odenenTaksit >= enYakinBitisKredi.taksitSayisi) {
        enYakinBitisKredi = null;
      }
    }

    return {
      toplamKalanBorç,
      toplamAylikTaksit,
      aylikGelirler,
      aylikGiderler,
      net,
      aktivKrediSayisi,
      enYakinBitisKredi,
    };
  }, [state.krediler, state.hareketler]);

  const styles = StyleSheet.create({
    statKart: {
      backgroundColor: colors.kart,
      borderRadius: 12,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      borderColor: colors.cizgi,
      borderWidth: 1,
    },
    label: {
      ...typography.bodySmall,
      marginBottom: spacing.sm,
    },
    deger: {
      ...typography.h2,
      color: colors.accent,
    },
    netDegerPozitif: {
      ...typography.h1,
      color: colors.gelir,
    },
    netDegerNegatif: {
      ...typography.h1,
      color: colors.gider,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: spacing.md,
    },
    item: {
      flex: 1,
    },
  });

  if (state.krediler.length === 0 && state.hareketler.length === 0) {
    return (
      <ScrollView style={commonStyles.container}>
        <Baslik text="📊 Özet" />
        <Kart>
          <Text style={typography.body}>Henüz borç veya hareket eklemediniz.</Text>
        </Kart>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={commonStyles.container}>
      <Baslik text="📊 Özet" />

      <View style={styles.statKart}>
        <Text style={{ ...styles.label, marginBottom: spacing.md }}>Aylık Net Kalan</Text>
        <Text style={ozetler.net >= 0 ? styles.netDegerPozitif : styles.netDegerNegatif}>
          {tl(ozetler.net)}
        </Text>
      </View>

      <View style={styles.statKart}>
        <Text style={styles.label}>Toplam Kalan Borç</Text>
        <Text style={styles.deger}>{tl(ozetler.toplamKalanBorç)}</Text>
      </View>

      <View style={styles.statKart}>
        <Text style={styles.label}>Aylık Taksit Yükü</Text>
        <Text style={styles.deger}>{tl(ozetler.toplamAylikTaksit)}</Text>
      </View>

      <View style={styles.statKart}>
        <View style={styles.row}>
          <View style={styles.item}>
            <Text style={styles.label}>Aylık Gelir</Text>
            <Text style={{ ...typography.h3, color: colors.gelir }}>
              {tl(ozetler.aylikGelirler)}
            </Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.label}>Aylık Gider</Text>
            <Text style={{ ...typography.h3, color: colors.gider }}>
              {tl(ozetler.aylikGiderler)}
            </Text>
          </View>
        </View>
      </View>

      {ozetler.aktivKrediSayisi > 0 && (
        <View style={styles.statKart}>
          <Text style={styles.label}>Aktif Kredi Sayısı</Text>
          <Text style={styles.deger}>{ozetler.aktivKrediSayisi}</Text>
        </View>
      )}

      {ozetler.enYakinBitisKredi && (
        <View style={styles.statKart}>
          <Text style={styles.label}>En Yakın Biten Kredi</Text>
          <Text style={typography.h3}>{ozetler.enYakinBitisKredi.ad}</Text>
          <Text style={{ ...typography.bodySmall, marginTop: spacing.xs }}>
            {ozetler.enYakinBitisKredi.odenenTaksit} / {ozetler.enYakinBitisKredi.taksitSayisi} taksit
          </Text>
          <Text style={{ ...typography.bodySmall, color: colors.gelir, marginTop: spacing.xs }}>
            Biteceği ay: {ayEtiketiUzun(ozetler.enYakinBitisKredi.baslangicTarihi, ozetler.enYakinBitisKredi.taksitSayisi - 1)}
          </Text>
        </View>
      )}

      <Kart>
        <Text style={{ ...typography.bodySmall, textAlign: 'center', lineHeight: 18 }}>
          Bu uygulama bilgilendirme amaçlıdır. Kesin tutarlar için bankanızın resmi ödeme planını esas alın.
        </Text>
      </Kart>

      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
};
