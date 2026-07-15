import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useStore } from '../storage/store';
import { Baslik, Kart, Buton, ModalForm } from '../components';
import { colors, spacing, typography, commonStyles } from '../theme/theme';
import { Hareket } from '../types/models';
import { tl, aylikTaksit, yuzdeToOran } from '../lib/finance';

export const GelirGiderScreen: React.FC = () => {
  const { state, hareketEkle, hareketSil } = useStore();
  const [modalAcik, setModalAcik] = useState(false);
  const [modalTuru, setModalTuru] = useState<'gelir' | 'gider'>('gelir');

  const [formData, setFormData] = useState({
    ad: '',
    tutar: '',
    tekrar: 'aylik' as 'aylik' | 'birKez',
  });

  const ozetler = useMemo(() => {
    const aylikGelirler = state.hareketler
      .filter(h => h.tur === 'gelir' && h.tekrar === 'aylik')
      .reduce((sum, h) => sum + h.tutar, 0);

    const aylikGiderler = state.hareketler
      .filter(h => h.tur === 'gider' && h.tekrar === 'aylik')
      .reduce((sum, h) => sum + h.tutar, 0);

    const aylikTaksitYuku = state.krediler.reduce((sum, kredi) => {
      if (kredi.odenenTaksit < kredi.taksitSayisi) {
        return sum + aylikTaksit(
          kredi.anapara,
          yuzdeToOran(kredi.aylikOranYuzde),
          kredi.taksitSayisi
        );
      }
      return sum;
    }, 0);

    const netKalan = aylikGelirler - aylikGiderler - aylikTaksitYuku;

    return {
      aylikGelirler,
      aylikGiderler,
      aylikTaksitYuku,
      netKalan,
    };
  }, [state.hareketler, state.krediler]);

  const hareketEkleModala = async () => {
    if (!formData.ad.trim() || !formData.tutar) {
      Alert.alert('Eksik bilgi', 'Lütfen tüm alanları doldurunuz.');
      return;
    }

    const yeniHareket: Hareket = {
      id: Date.now().toString() + Math.random().toString(),
      tur: modalTuru,
      ad: formData.ad.trim(),
      tutar: parseFloat(formData.tutar),
      tekrar: formData.tekrar,
      tarih: formData.tekrar === 'birKez' ? new Date().toISOString().split('T')[0] : undefined,
    };

    await hareketEkle(yeniHareket);
    setFormData({ ad: '', tutar: '', tekrar: 'aylik' });
    setModalAcik(false);
  };

  const gelirler = state.hareketler.filter(h => h.tur === 'gelir');
  const giderler = state.hareketler.filter(h => h.tur === 'gider');

  const silOnayla = (hareketId: string, hareketAdi: string) => {
    Alert.alert('Hareket sil', `"${hareketAdi}" silinsin mi? Bu işlem geri alınamaz.`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          await hareketSil(hareketId);
        },
      },
    ]);
  };

  const styles = StyleSheet.create({
    inputLabel: { ...typography.label, marginBottom: spacing.xs, marginTop: spacing.sm },
    hareket: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderBottomColor: colors.cizgi,
      borderBottomWidth: 1,
      backgroundColor: colors.kart,
      marginBottom: spacing.sm,
      borderRadius: 8,
    },
    hareketInfo: {
      flex: 1,
    },
    hareketAd: {
      ...typography.body,
    },
    hareketTekrar: {
      ...typography.bodySmall,
      marginTop: spacing.xs,
    },
    hareketTutar: {
      ...typography.h3,
      marginRight: spacing.md,
    },
    silButonu: {
      padding: spacing.sm,
    },
    silButonuText: {
      fontSize: 20,
      color: colors.gider,
    },
    ozetKart: {
      marginTop: spacing.lg,
    },
    ozetRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: spacing.md,
      borderBottomColor: colors.cizgi,
      borderBottomWidth: 1,
    },
    ozetRowSon: {
      borderBottomWidth: 0,
    },
    yesilText: {
      color: colors.gelir,
    },
    kirmizi: {
      color: colors.gider,
    },
    netRakam: { ...typography.h1, marginBottom: spacing.md },
    netRakamPozitif: { color: colors.gelir },
    netRakamNegatif: { color: colors.gider },
  });

  return (
    <>
      <ScrollView style={commonStyles.container}>
        <Baslik text="💰 Gelir & Gider" />

        <Kart>
          <Text style={typography.h3}>Gelirler</Text>
          {gelirler.length === 0 ? (
            <Text style={{ ...typography.bodySmall, marginTop: spacing.md }}>Henüz gelir eklemediniz.</Text>
          ) : (
            gelirler.map(h => (
              <View key={h.id} style={styles.hareket}>
                <View style={styles.hareketInfo}>
                  <Text style={styles.hareketAd}>{h.ad}</Text>
                  <Text style={styles.hareketTekrar}>{h.tekrar === 'aylik' ? 'Aylık' : 'Bir Kez'}</Text>
                </View>
                <Text style={[styles.hareketTutar, styles.yesilText]}>{tl(h.tutar)}</Text>
                <TouchableOpacity style={styles.silButonu} onPress={() => silOnayla(h.id, h.ad)}>
                  <Text style={styles.silButonuText}>🗑</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
          <Buton
            text="+ Gelir Ekle"
            onPress={() => {
              setModalTuru('gelir');
              setModalAcik(true);
            }}
          />
        </Kart>

        <Kart>
          <Text style={typography.h3}>Giderler</Text>
          {giderler.length === 0 ? (
            <Text style={{ ...typography.bodySmall, marginTop: spacing.md }}>Henüz gider eklemediniz.</Text>
          ) : (
            giderler.map(h => (
              <View key={h.id} style={styles.hareket}>
                <View style={styles.hareketInfo}>
                  <Text style={styles.hareketAd}>{h.ad}</Text>
                  <Text style={styles.hareketTekrar}>{h.tekrar === 'aylik' ? 'Aylık' : 'Bir Kez'}</Text>
                </View>
                <Text style={[styles.hareketTutar, styles.kirmizi]}>{tl(h.tutar)}</Text>
                <TouchableOpacity style={styles.silButonu} onPress={() => silOnayla(h.id, h.ad)}>
                  <Text style={styles.silButonuText}>🗑</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
          <Buton
            text="+ Gider Ekle"
            onPress={() => {
              setModalTuru('gider');
              setModalAcik(true);
            }}
          />
        </Kart>

        <Kart style={styles.ozetKart}>
          <Text style={[styles.netRakam, ozetler.netKalan >= 0 ? styles.netRakamPozitif : styles.netRakamNegatif]}>
            {tl(ozetler.netKalan)}
          </Text>
          <Text style={{ ...typography.bodySmall, marginBottom: spacing.md }}>Aylık net kalan</Text>

          <View style={styles.ozetRow}>
            <Text style={typography.body}>Aylık Gelirler</Text>
            <Text style={[typography.body, styles.yesilText]}>{tl(ozetler.aylikGelirler)}</Text>
          </View>

          <View style={styles.ozetRow}>
            <Text style={typography.body}>Aylık Giderler</Text>
            <Text style={[typography.body, styles.kirmizi]}>{tl(ozetler.aylikGiderler)}</Text>
          </View>

          <View style={[styles.ozetRow, styles.ozetRowSon]}>
            <Text style={typography.body}>Aylık Taksit Yükü</Text>
            <Text style={[typography.body, styles.kirmizi]}>{tl(ozetler.aylikTaksitYuku)}</Text>
          </View>
        </Kart>

        <View style={{ height: spacing.xl }} />
      </ScrollView>

      <ModalForm
        visible={modalAcik}
        title={modalTuru === 'gelir' ? 'Yeni Gelir' : 'Yeni Gider'}
        onClose={() => {
          setModalAcik(false);
          setFormData({ ad: '', tutar: '', tekrar: 'aylik' });
        }}
      >
        <Text style={styles.inputLabel}>Ad</Text>
        <TextInput
          style={commonStyles.input}
          placeholder="ör. Maaş / Kira"
          placeholderTextColor={colors.soluk}
          value={formData.ad}
          onChangeText={(text) => setFormData({ ...formData, ad: text })}
        />

        <Text style={styles.inputLabel}>Tutar (TL)</Text>
        <TextInput
          style={commonStyles.input}
          placeholder="ör. 5000"
          placeholderTextColor={colors.soluk}
          keyboardType="numeric"
          value={formData.tutar}
          onChangeText={(text) => setFormData({ ...formData, tutar: text })}
        />

        <Text style={{ ...typography.body, marginBottom: spacing.sm }}>Tekrarlanma</Text>
        <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg }}>
          <TouchableOpacity
            style={[
              commonStyles.buttonSecondary,
              formData.tekrar === 'aylik' && { backgroundColor: colors.accent, borderColor: colors.accent },
            ]}
            onPress={() => setFormData({ ...formData, tekrar: 'aylik' })}
          >
            <Text style={{ color: formData.tekrar === 'aylik' ? colors.metin : colors.accent }}>Aylık</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              commonStyles.buttonSecondary,
              formData.tekrar === 'birKez' && { backgroundColor: colors.accent, borderColor: colors.accent },
            ]}
            onPress={() => setFormData({ ...formData, tekrar: 'birKez' })}
          >
            <Text style={{ color: formData.tekrar === 'birKez' ? colors.metin : colors.accent }}>Bir Kez</Text>
          </TouchableOpacity>
        </View>

        <Buton text="Ekle" onPress={hareketEkleModala} />
      </ModalForm>
    </>
  );
};
