import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useStore } from '../storage/store';
import { Baslik, Kart } from '../components';
import { colors, spacing, typography, commonStyles } from '../theme/theme';
import { tl, erkenKapama, yuzdeToOran } from '../lib/finance';
import { ayEtiketi } from '../lib/tarih';

export const ErkenKapamaScreen: React.FC = () => {
  const { state } = useStore();
  const [secilenKrediId, setSecilenKrediId] = useState<string | null>(null);
  const [ay, setAy] = useState('');
  const [cezaOrani, setCezaOrani] = useState('');

  const aktivKrediler = state.krediler.filter(k => k.odenenTaksit < k.taksitSayisi);
  const secilenKredi = aktivKrediler.find(k => k.id === secilenKrediId);

  const ayDegisken = secilenKredi
    ? Math.min(
        secilenKredi.taksitSayisi,
        Math.max(1, parseInt(ay || String(Math.max(secilenKredi.odenenTaksit, 1)), 10) || 1)
      )
    : 1;
  const maxAy = secilenKredi ? secilenKredi.taksitSayisi : 1;

  useEffect(() => {
    if (secilenKredi) {
      setAy(String(Math.max(secilenKredi.odenenTaksit, 1)));
      setCezaOrani('');
    } else {
      setAy('');
      setCezaOrani('');
    }
  }, [secilenKrediId]);

  const arttir = () => {
    if (ayDegisken < maxAy) setAy(String(ayDegisken + 1));
  };

  const azalt = () => {
    if (ayDegisken > 1) setAy(String(ayDegisken - 1));
  };

  const hesapSonucu = useMemo(() => {
    if (!secilenKredi) return null;

    const cezaNum = cezaOrani ? parseFloat(cezaOrani.replace(',', '.')) / 100 : undefined;
    return erkenKapama(
      secilenKredi.anapara,
      yuzdeToOran(secilenKredi.aylikOranYuzde),
      secilenKredi.taksitSayisi,
      ayDegisken,
      cezaNum
    );
  }, [secilenKredi, ayDegisken, cezaOrani]);

  const styles = StyleSheet.create({
    inputLabel: { ...typography.label, marginBottom: spacing.xs, marginTop: spacing.sm },
    label: {
      ...typography.body,
      marginBottom: spacing.sm,
    },
    stepper: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.kart,
      borderColor: colors.cizgi,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      marginBottom: spacing.md,
    },
    stepperButon: {
      width: 40,
      height: 40,
      borderRadius: 8,
      backgroundColor: colors.accent,
      justifyContent: 'center',
      alignItems: 'center',
    },
    stepperButonText: { ...typography.h3, color: colors.metin },
    stepperDeger: { ...typography.h3, textAlign: 'center', minWidth: 80 },
    stepperAy: { ...typography.bodySmall, marginTop: spacing.xs },
    krediOpsiyonu: {
      padding: spacing.md,
      borderBottomColor: colors.cizgi,
      borderBottomWidth: 1,
      backgroundColor: colors.kart,
    },
    krediOpsiyonuSecili: {
      backgroundColor: colors.accent,
    },
    krediAdı: {
      ...typography.body,
    },
    sonucKart: {
      marginTop: spacing.lg,
    },
    sonucRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: spacing.md,
      borderBottomColor: colors.cizgi,
      borderBottomWidth: 1,
    },
    yesilText: {
      color: colors.gelir,
    },
    kirmizi: {
      color: colors.gider,
    },
  });

  if (aktivKrediler.length === 0) {
    return (
      <ScrollView style={commonStyles.container}>
        <Baslik text="🏁 Erken Kapama" />
        <Kart>
          <Text style={typography.body}>Aktif kredi bulunmamaktadır.</Text>
        </Kart>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={commonStyles.container}>
      <Baslik text="🏁 Erken Kapama" />

      <Kart>
        <Text style={styles.label}>Kredi Seçiniz</Text>
        {aktivKrediler.map(kredi => (
          <TouchableOpacity
            key={kredi.id}
            style={[styles.krediOpsiyonu, secilenKrediId === kredi.id && styles.krediOpsiyonuSecili]}
            onPress={() => setSecilenKrediId(kredi.id)}
          >
            <Text style={styles.krediAdı}>{kredi.ad}</Text>
            <Text style={typography.bodySmall}>
              {kredi.taksitSayisi - kredi.odenenTaksit} taksit kaldı
            </Text>
          </TouchableOpacity>
        ))}
      </Kart>

      {secilenKrediId && (
        <Kart>
          <Text style={styles.inputLabel}>Kapatılacak Ay</Text>
          <View style={styles.stepper}>
            <TouchableOpacity style={styles.stepperButon} onPress={azalt} disabled={ayDegisken <= 1}>
              <Text style={styles.stepperButonText}>−</Text>
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.stepperDeger}>{ayDegisken}</Text>
              {secilenKredi && (
                <Text style={styles.stepperAy}>
                  {ayEtiketi(secilenKredi.baslangicTarihi, ayDegisken - 1)}
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.stepperButon} onPress={arttir} disabled={ayDegisken >= maxAy}>
              <Text style={styles.stepperButonText}>+</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.inputLabel}>Ceza Oranı (%) — Opsiyonel</Text>
          <TextInput
            style={commonStyles.input}
            placeholder="Boş = Mevzuat oranı"
            placeholderTextColor={colors.soluk}
            keyboardType="decimal-pad"
            value={cezaOrani}
            onChangeText={setCezaOrani}
          />
        </Kart>
      )}

      {hesapSonucu && (
        <Kart style={styles.sonucKart}>
          <Text style={{ ...typography.bodySmall, marginBottom: spacing.sm }}>Kapatmak için gereken tutar</Text>
          <Text style={{ ...typography.h1, color: colors.accent, marginBottom: spacing.lg }}>
            {tl(hesapSonucu.toplamKapamaTutari)}
          </Text>

          <View style={styles.sonucRow}>
            <Text style={typography.body}>Kalan Bakiye</Text>
            <Text style={typography.body}>{tl(hesapSonucu.kalanBakiye)}</Text>
          </View>

          <View style={styles.sonucRow}>
            <Text style={typography.body}>Erken Kapama Cezası</Text>
            <Text style={[typography.body, styles.kirmizi]}>{tl(hesapSonucu.erkenKapamaCezasi)}</Text>
          </View>

          <View style={styles.sonucRow}>
            <Text style={typography.body}>Erken Kapatmasaydınız Ödeyeceğiniz Tutar</Text>
            <Text style={typography.body}>{tl(hesapSonucu.normalKalanOdeme)}</Text>
          </View>

          <View style={[styles.sonucRow, { borderBottomWidth: 0 }]}>
            <Text style={[typography.h3, { fontWeight: '700' }]}>Faiz Tasarrufu</Text>
            <Text style={[typography.h3, styles.yesilText]}>{tl(hesapSonucu.faizTasarrufu)}</Text>
          </View>
        </Kart>
      )}

      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
};
