import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useStore } from '../storage/store';
import { Baslik, Kart, Buton } from '../components';
import { colors, spacing, typography, commonStyles } from '../theme/theme';
import { tl, aylikTaksit, yuzdeToOran, erkenKapama } from '../lib/finance';

export const SenaryoScreen: React.FC = () => {
  const { state } = useStore();
  const [yeniAnapara, setYeniAnapara] = useState('');
  const [yeniOran, setYeniOran] = useState('');
  const [yeniVade, setYeniVade] = useState('');
  const [secilenKrediler, setSecilenKrediler] = useState<Set<string>>(new Set());

  const senaryoHesap = useMemo(() => {
    if (!yeniAnapara || !yeniOran || !yeniVade) return null;

    const yeniAnaparaNum = parseFloat(yeniAnapara);
    const yeniOranNum = yuzdeToOran(parseFloat(yeniOran));
    const yeniVadeNum = parseInt(yeniVade);

    if (yeniAnaparaNum <= 0 || yeniVadeNum <= 0) return null;

    const yeniKrediTaksiti = aylikTaksit(yeniAnaparaNum, yeniOranNum, yeniVadeNum);

    // Şu anki aylık yük
    const suankiAylikYuk = state.krediler.reduce((sum, kredi) => {
      if (kredi.odenenTaksit < kredi.taksitSayisi) {
        return sum + aylikTaksit(
          kredi.anapara,
          yuzdeToOran(kredi.aylikOranYuzde),
          kredi.taksitSayisi
        );
      }
      return sum;
    }, 0);

    // Kapanacak krediler için gereken tutar
    let toplamKapamaTutari = 0;
    for (const krediId of secilenKrediler) {
      const kredi = state.krediler.find(k => k.id === krediId);
      if (kredi) {
        const sonuc = erkenKapama(
          kredi.anapara,
          yuzdeToOran(kredi.aylikOranYuzde),
          kredi.taksitSayisi,
          kredi.odenenTaksit
        );
        toplamKapamaTutari += sonuc.toplamKapamaTutari;
      }
    }

    const kapanamayacakMi = toplamKapamaTutari > yeniAnaparaNum;

    // Senaryo aylık yük
    const senaryoAylikYuk = yeniKrediTaksiti + state.krediler.reduce((sum, kredi) => {
      if (kredi.odenenTaksit < kredi.taksitSayisi && !secilenKrediler.has(kredi.id)) {
        return sum + aylikTaksit(
          kredi.anapara,
          yuzdeToOran(kredi.aylikOranYuzde),
          kredi.taksitSayisi
        );
      }
      return sum;
    }, 0);

    // Kalan toplam ödeme: eşit taksitli kredide TAM olarak (aylık taksit × kalan ay)
    const kalanToplamOdeme = (kredi: typeof state.krediler[number]) => {
      const kalanAy = kredi.taksitSayisi - kredi.odenenTaksit;
      if (kalanAy <= 0) return 0;
      return aylikTaksit(kredi.anapara, yuzdeToOran(kredi.aylikOranYuzde), kredi.taksitSayisi) * kalanAy;
    };

    // Şu an hiçbir şey değişmezse ödenecek kalan toplam
    const suankiToplamOdeme = state.krediler.reduce((sum, kredi) => sum + kalanToplamOdeme(kredi), 0);

    // Senaryo: yeni kredinin tam toplam geri ödemesi + kapatılmayan kredilerin kalan ödemeleri
    const senaryoToplamOdeme =
      yeniKrediTaksiti * yeniVadeNum +
      state.krediler.reduce(
        (sum, kredi) => (secilenKrediler.has(kredi.id) ? sum : sum + kalanToplamOdeme(kredi)),
        0
      );

    return {
      yeniKrediTaksiti,
      suankiAylikYuk,
      senaryoAylikYuk,
      farkAylik: senaryoAylikYuk - suankiAylikYuk,
      toplamKapamaTutari,
      kapanamayacakMi,
      suankiToplamOdeme,
      senaryoToplamOdeme,
      farkToplamOdeme: senaryoToplamOdeme - suankiToplamOdeme,
    };
  }, [yeniAnapara, yeniOran, yeniVade, secilenKrediler, state.krediler]);

  const toggleKredi = (krediId: string) => {
    const yeni = new Set(secilenKrediler);
    if (yeni.has(krediId)) {
      yeni.delete(krediId);
    } else {
      yeni.add(krediId);
    }
    setSecilenKrediler(yeni);
  };

  const styles = StyleSheet.create({
    inputLabel: { ...typography.label, marginBottom: spacing.xs, marginTop: spacing.sm },
    label: {
      ...typography.body,
      marginBottom: spacing.sm,
    },
    krediCheckbox: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.kart,
      borderColor: colors.cizgi,
      borderWidth: 1,
      borderRadius: 8,
      marginBottom: spacing.sm,
    },
    krediCheckboxSecili: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 4,
      borderColor: colors.accent,
      borderWidth: 2,
      marginRight: spacing.md,
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkboxSecili: {
      backgroundColor: colors.accent,
    },
    checkmark: {
      color: colors.metin,
      fontSize: 16,
      fontWeight: 'bold',
    },
    krediInfo: {
      flex: 1,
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

  return (
    <ScrollView style={commonStyles.container}>
      <Baslik text="🧮 Senaryo" />

      <Kart>
        <Text style={styles.label}>Yeni Kredi Parametreleri</Text>

        <Text style={styles.inputLabel}>Anapara (TL)</Text>
        <TextInput
          style={commonStyles.input}
          placeholder="ör. 100000"
          placeholderTextColor={colors.soluk}
          keyboardType="numeric"
          value={yeniAnapara}
          onChangeText={setYeniAnapara}
        />

        <Text style={styles.inputLabel}>Aylık Faiz Oranı (%)</Text>
        <TextInput
          style={commonStyles.input}
          placeholder="ör. 3.5"
          placeholderTextColor={colors.soluk}
          keyboardType="decimal-pad"
          value={yeniOran}
          onChangeText={setYeniOran}
        />

        <Text style={styles.inputLabel}>Vade (ay)</Text>
        <TextInput
          style={commonStyles.input}
          placeholder="ör. 36"
          placeholderTextColor={colors.soluk}
          keyboardType="numeric"
          value={yeniVade}
          onChangeText={setYeniVade}
        />
      </Kart>

      {state.krediler.length > 0 && (
        <Kart>
          <Text style={styles.label}>Kapatmak İstediğiniz Krediler</Text>
          {state.krediler
            .filter(k => k.odenenTaksit < k.taksitSayisi)
            .map(kredi => (
              <TouchableOpacity
                key={kredi.id}
                style={[styles.krediCheckbox, secilenKrediler.has(kredi.id) && styles.krediCheckboxSecili]}
                onPress={() => toggleKredi(kredi.id)}
              >
                <View style={[styles.checkbox, secilenKrediler.has(kredi.id) && styles.checkboxSecili]}>
                  {secilenKrediler.has(kredi.id) && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <View style={styles.krediInfo}>
                  <Text style={typography.body}>{kredi.ad}</Text>
                </View>
              </TouchableOpacity>
            ))}
        </Kart>
      )}

      {senaryoHesap && (
        <Kart>
          <Text style={typography.h3}>Karşılaştırma</Text>

          <View style={styles.sonucRow}>
            <Text style={typography.body}>Şu Anki Aylık Yük</Text>
            <Text style={typography.body}>{tl(senaryoHesap.suankiAylikYuk)}</Text>
          </View>

          <View style={styles.sonucRow}>
            <Text style={typography.body}>Senaryo Aylık Yük</Text>
            <Text style={typography.body}>{tl(senaryoHesap.senaryoAylikYuk)}</Text>
          </View>

          <View style={[styles.sonucRow, { borderBottomWidth: 0 }]}>
            <Text style={[typography.h3, { fontWeight: '700' }]}>Aylık Fark</Text>
            <Text
              style={[
                typography.h3,
                senaryoHesap.farkAylik > 0 ? styles.kirmizi : styles.yesilText,
              ]}
            >
              {senaryoHesap.farkAylik > 0 ? '+' : ''}{tl(senaryoHesap.farkAylik)}
            </Text>
          </View>

          <Text style={[styles.label, { marginTop: spacing.lg, marginBottom: spacing.md }]}>
            Kapama Kontrolü
          </Text>

          <View style={styles.sonucRow}>
            <Text style={typography.body}>Kapatılacak Krediler için Gereken Tutar</Text>
            <Text style={typography.body}>{tl(senaryoHesap.toplamKapamaTutari)}</Text>
          </View>

          <View style={[styles.sonucRow, { borderBottomWidth: 0 }]}>
            <Text style={typography.body}>Yeni Kredi Tutarı</Text>
            <Text style={[typography.body, senaryoHesap.kapanamayacakMi ? styles.kirmizi : styles.yesilText]}>
              {tl(parseFloat(yeniAnapara))}
            </Text>
          </View>

          {senaryoHesap.kapanamayacakMi && (
            <View style={{ marginTop: spacing.md, padding: spacing.md, backgroundColor: colors.kart, borderRadius: 8 }}>
              <Text style={[typography.body, styles.kirmizi]}>
                ⚠️ Yeni kredi tutarı kredileri kapatmak için yeterli değil!
              </Text>
            </View>
          )}

          <Text style={[styles.label, { marginTop: spacing.lg, marginBottom: spacing.md }]}>
            Toplam Ödeme (Yaklaşık)
          </Text>

          <View style={styles.sonucRow}>
            <Text style={typography.body}>Şu Anki Toplam Ödeme</Text>
            <Text style={typography.body}>{tl(senaryoHesap.suankiToplamOdeme)}</Text>
          </View>

          <View style={styles.sonucRow}>
            <Text style={typography.body}>Senaryo Toplam Ödeme</Text>
            <Text style={typography.body}>{tl(senaryoHesap.senaryoToplamOdeme)}</Text>
          </View>

          <View style={[styles.sonucRow, { borderBottomWidth: 0 }]}>
            <Text style={[typography.h3, { fontWeight: '700' }]}>Fark</Text>
            <Text
              style={[
                typography.h3,
                senaryoHesap.farkToplamOdeme > 0 ? styles.kirmizi : styles.yesilText,
              ]}
            >
              {senaryoHesap.farkToplamOdeme > 0 ? '+' : ''}{tl(senaryoHesap.farkToplamOdeme)}
            </Text>
          </View>
        </Kart>
      )}

      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
};
