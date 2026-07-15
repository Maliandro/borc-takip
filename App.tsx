import React, { useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, useStore } from './src/storage/store';
import { OzetScreen, KredilerScreen, ErkenKapamaScreen, SenaryoScreen, GelirGiderScreen } from './src/screens';
import { colors, spacing, typography } from './src/theme/theme';

type SekmeAdi = 'ozet' | 'krediler' | 'erkenKapama' | 'senaryo' | 'gelirGider';

interface Sekme {
  id: SekmeAdi;
  emoji: string;
  ad: string;
}

const SEKMELER: Sekme[] = [
  { id: 'ozet', emoji: '📊', ad: 'Özet' },
  { id: 'krediler', emoji: '💳', ad: 'Krediler' },
  { id: 'erkenKapama', emoji: '🏁', ad: 'Kapama' },
  { id: 'senaryo', emoji: '🧮', ad: 'Senaryo' },
  { id: 'gelirGider', emoji: '💰', ad: 'Bütçe' },
];

const AnaIcerik: React.FC = () => {
  const { yukleniyor } = useStore();
  const [aktivSekme, setAktivSekme] = useState<SekmeAdi>('ozet');

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    header: {
      backgroundColor: colors.kart,
      borderBottomColor: colors.cizgi,
      borderBottomWidth: 1,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
    headerText: {
      ...typography.h2,
    },
    content: {
      flex: 1,
    },
    tabBar: {
      backgroundColor: colors.kart,
      borderTopColor: colors.cizgi,
      borderTopWidth: 1,
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    tabButton: {
      flex: 1,
      paddingVertical: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderTopColor: colors.cizgi,
      borderTopWidth: 2,
      borderColor: 'transparent',
    },
    tabButtonAktif: {
      borderTopColor: colors.accent,
    },
    tabEmoji: {
      fontSize: 20,
      marginBottom: spacing.xs,
    },
    tabLabel: {
      fontSize: 11,
      color: colors.soluk,
    },
    tabLabelAktif: {
      color: colors.accent,
      fontWeight: '600' as const,
    },
    yukleniyorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

  if (yukleniyor) {
    return (
      <View style={styles.yukleniyorContainer}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={{ ...typography.body, marginTop: spacing.lg, color: colors.soluk }}>
          Veriler yükleniyor...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>🧭 Borç Pusulası</Text>
      </View>

      <View style={styles.content}>
        {aktivSekme === 'ozet' && <OzetScreen />}
        {aktivSekme === 'krediler' && <KredilerScreen />}
        {aktivSekme === 'erkenKapama' && <ErkenKapamaScreen />}
        {aktivSekme === 'senaryo' && <SenaryoScreen />}
        {aktivSekme === 'gelirGider' && <GelirGiderScreen />}
      </View>

      <View style={styles.tabBar}>
        {SEKMELER.map(sekme => (
          <TouchableOpacity
            key={sekme.id}
            style={[styles.tabButton, aktivSekme === sekme.id && styles.tabButtonAktif]}
            onPress={() => setAktivSekme(sekme.id)}
          >
            <Text style={styles.tabEmoji}>{sekme.emoji}</Text>
            <Text style={[styles.tabLabel, aktivSekme === sekme.id && styles.tabLabelAktif]}>
              {sekme.ad}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <StoreProvider>
        <AnaIcerik />
      </StoreProvider>
      <StatusBar style="light" />
    </SafeAreaView>
  );
}
