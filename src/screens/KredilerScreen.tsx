import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { useStore } from '../storage/store';
import { Baslik, Kart, Buton, ModalForm } from '../components';
import { colors, spacing, typography, commonStyles } from '../theme/theme';
import { Kredi } from '../types/models';
import { tl, aylikTaksit, kalanBakiye, yuzdeToOran, amortismanPlani, krediOzeti } from '../lib/finance';
import { ayEtiketi, isoFromAyYil, ayYilFromIso } from '../lib/tarih';

// Tabloda sığması için kısa TL (kuruşsuz, gruplu)
const tlKisa = (n: number) =>
  new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(Math.round(isFinite(n) ? n : 0));

const bugunAyYil = () => {
  const d = new Date();
  return { ay: String(d.getMonth() + 1), yil: String(d.getFullYear()) };
};

const BOS_FORM = () => {
  const { ay, yil } = bugunAyYil();
  return { ad: '', anapara: '', aylikOranYuzde: '', taksitSayisi: '', baslangicAy: ay, baslangicYil: yil };
};

export const KredilerScreen: React.FC = () => {
  const { state, krediEkle, krediGuncelle, krediSil, taksitOde, taksitGeriAl } = useStore();
  const [modalAcik, setModalAcik] = useState(false);
  const [duzenlemeId, setDuzenlemeId] = useState<string | null>(null);
  const [secilenId, setSecilenId] = useState<string | null>(null);
  const [form, setForm] = useState(BOS_FORM());

  // Detay her zaman güncel state'ten türetilir (stale snapshot yok)
  const secilenKredi = useMemo(
    () => state.krediler.find(k => k.id === secilenId) ?? null,
    [state.krediler, secilenId]
  );

  // Form doldurulurken canlı önizleme
  const onizleme = useMemo(() => {
    const anapara = parseFloat(form.anapara.replace(',', '.'));
    const oran = parseFloat(form.aylikOranYuzde.replace(',', '.'));
    const taksit = parseInt(form.taksitSayisi, 10);
    if (!anapara || anapara <= 0 || isNaN(oran) || oran < 0 || !taksit || taksit <= 0) return null;
    return krediOzeti(anapara, yuzdeToOran(oran), taksit);
  }, [form]);

  const yeniKrediEkle = async () => {
    const anapara = parseFloat(form.anapara.replace(',', '.'));
    const oran = parseFloat(form.aylikOranYuzde.replace(',', '.'));
    const taksit = parseInt(form.taksitSayisi, 10);
    const baslangicAy = parseInt(form.baslangicAy, 10);
    const baslangicYil = parseInt(form.baslangicYil, 10);
    if (!form.ad.trim() || !anapara || isNaN(oran) || !taksit || !baslangicAy || !baslangicYil) {
      Alert.alert('Eksik bilgi', 'Lütfen tüm alanları doldurun.');
      return;
    }
    const baslangicTarihi = isoFromAyYil(baslangicAy, baslangicYil);

    if (duzenlemeId) {
      const mevcut = state.krediler.find(k => k.id === duzenlemeId);
      if (!mevcut) return;
      await krediGuncelle({
        ...mevcut,
        ad: form.ad.trim(),
        anapara,
        aylikOranYuzde: oran,
        taksitSayisi: taksit,
        baslangicTarihi,
      });
    } else {
      const yeni: Kredi = {
        id: Date.now().toString() + Math.random().toString(),
        ad: form.ad.trim(),
        anapara,
        aylikOranYuzde: oran,
        taksitSayisi: taksit,
        baslangicTarihi,
        odenenTaksit: 0,
      };
      await krediEkle(yeni);
    }
    setForm(BOS_FORM());
    setDuzenlemeId(null);
    setModalAcik(false);
  };

  const duzenlemeyiAc = (kredi: Kredi) => {
    const { ay, yil } = ayYilFromIso(kredi.baslangicTarihi);
    setDuzenlemeId(kredi.id);
    setSecilenId(null);
    setForm({
      ad: kredi.ad,
      anapara: String(kredi.anapara),
      aylikOranYuzde: String(kredi.aylikOranYuzde),
      taksitSayisi: String(kredi.taksitSayisi),
      baslangicAy: String(ay),
      baslangicYil: String(yil),
    });
    setModalAcik(true);
  };

  const modalKapat = () => {
    setModalAcik(false);
    setDuzenlemeId(null);
    setForm(BOS_FORM());
  };

  const silOnayla = () => {
    if (!secilenKredi) return;
    Alert.alert('Krediyi sil', `"${secilenKredi.ad}" kredisi silinsin mi? Bu işlem geri alınamaz.`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          await krediSil(secilenKredi.id);
          setSecilenId(null);
        },
      },
    ]);
  };

  const styles = StyleSheet.create({
    krediBaslik: { ...typography.h3, marginBottom: spacing.md },
    satir: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
    label: { ...typography.bodySmall },
    deger: { ...typography.body, fontWeight: '600' },
    degerAccent: { ...typography.body, color: colors.accent, fontWeight: '700' },
    ilerlemeBar: { height: 8, backgroundColor: colors.cizgi, borderRadius: 4, marginTop: spacing.md, overflow: 'hidden' },
    ilerlemeIceri: { height: '100%', backgroundColor: colors.gelir },
    altBilgi: { ...typography.bodySmall, marginTop: spacing.sm },
    bitti: { color: colors.gelir, fontWeight: '700' },
    // form
    inputLabel: { ...typography.label, marginBottom: spacing.xs, marginTop: spacing.sm },
    onizlemeKart: {
      backgroundColor: colors.bg, borderRadius: 12, borderColor: colors.accent, borderWidth: 1,
      padding: spacing.lg, marginTop: spacing.md, marginBottom: spacing.sm,
    },
    onizlemeSatir: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
    onizlemeBuyuk: { ...typography.h2, color: colors.accent },
    // detay
    detayRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomColor: colors.cizgi, borderBottomWidth: 1 },
    // tablo
    thead: { flexDirection: 'row', paddingVertical: spacing.sm, borderBottomColor: colors.accent, borderBottomWidth: 2, marginTop: spacing.md },
    trow: { flexDirection: 'row', paddingVertical: spacing.sm, borderBottomColor: colors.cizgi, borderBottomWidth: 1, alignItems: 'center' },
    trowOdenen: { backgroundColor: 'rgba(34,197,94,0.08)' },
    trowSonraki: { backgroundColor: 'rgba(59,130,246,0.12)' },
    th: { fontSize: 11, fontWeight: '700', color: colors.soluk },
    td: { fontSize: 11, color: colors.metin },
    cAy: { flex: 1.5 },
    cSag: { flex: 1.1, textAlign: 'right' },
    cSagSoluk: { flex: 1, textAlign: 'right', color: colors.soluk },
  });

  const renderForm = () => (
    <ModalForm
      visible={modalAcik}
      title={duzenlemeId ? 'Krediyi Düzenle' : 'Yeni Kredi'}
      onClose={modalKapat}
    >
      <Text style={styles.inputLabel}>Kredi adı</Text>
      <TextInput style={commonStyles.input} placeholder="ör. Ziraat İhtiyaç Kredisi"
        placeholderTextColor={colors.soluk} value={form.ad}
        onChangeText={t => setForm({ ...form, ad: t })} />

      <Text style={styles.inputLabel}>Anapara (çekilen tutar)</Text>
      <TextInput style={commonStyles.input} placeholder="ör. 50000" keyboardType="numeric"
        placeholderTextColor={colors.soluk} value={form.anapara}
        onChangeText={t => setForm({ ...form, anapara: t })} />

      <Text style={styles.inputLabel}>Aylık faiz oranı (%)</Text>
      <TextInput style={commonStyles.input} placeholder="ör. 3.9" keyboardType="decimal-pad"
        placeholderTextColor={colors.soluk} value={form.aylikOranYuzde}
        onChangeText={t => setForm({ ...form, aylikOranYuzde: t })} />

      <Text style={styles.inputLabel}>Taksit sayısı (ay)</Text>
      <TextInput style={commonStyles.input} placeholder="ör. 24" keyboardType="numeric"
        placeholderTextColor={colors.soluk} value={form.taksitSayisi}
        onChangeText={t => setForm({ ...form, taksitSayisi: t })} />

      <Text style={styles.inputLabel}>İlk taksit ayı</Text>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <TextInput style={[commonStyles.input, { flex: 1 }]} placeholder="Ay (1-12)" keyboardType="numeric"
          placeholderTextColor={colors.soluk} value={form.baslangicAy}
          onChangeText={t => setForm({ ...form, baslangicAy: t })} />
        <TextInput style={[commonStyles.input, { flex: 1 }]} placeholder="Yıl" keyboardType="numeric"
          placeholderTextColor={colors.soluk} value={form.baslangicYil}
          onChangeText={t => setForm({ ...form, baslangicYil: t })} />
      </View>

      {onizleme && (
        <View style={styles.onizlemeKart}>
          <Text style={{ ...typography.bodySmall, marginBottom: spacing.sm }}>Bu kredi için hesap:</Text>
          <Text style={styles.onizlemeBuyuk}>{tl(onizleme.aylikTaksit)}</Text>
          <Text style={{ ...typography.bodySmall, marginBottom: spacing.md }}>aylık taksit</Text>
          <View style={styles.onizlemeSatir}>
            <Text style={typography.bodySmall}>Toplam geri ödeme</Text>
            <Text style={styles.deger}>{tl(onizleme.toplamGeriOdeme)}</Text>
          </View>
          <View style={styles.onizlemeSatir}>
            <Text style={typography.bodySmall}>Toplam faiz maliyeti</Text>
            <Text style={{ ...styles.deger, color: colors.uyari }}>{tl(onizleme.toplamFaiz)}</Text>
          </View>
        </View>
      )}

      <View style={{ height: spacing.sm }} />
      <Buton text={duzenlemeId ? 'Değişiklikleri Kaydet' : 'Krediyi Kaydet'} onPress={yeniKrediEkle} />
    </ModalForm>
  );

  if (state.krediler.length === 0) {
    return (
      <View style={commonStyles.container}>
        <Baslik text="💳 Krediler" />
        <Kart>
          <Text style={{ ...typography.body, textAlign: 'center', marginBottom: spacing.xs }}>
            Henüz kredi eklemediniz.
          </Text>
          <Text style={{ ...typography.bodySmall, textAlign: 'center' }}>
            İlk kredinizi ekleyin; aylık taksitinizi ve ödeme planınızı anında görün.
          </Text>
        </Kart>
        <Buton text="+ Kredi Ekle" onPress={() => { setDuzenlemeId(null); setForm(BOS_FORM()); setModalAcik(true); }} />
        {renderForm()}
      </View>
    );
  }

  return (
    <>
      <ScrollView style={commonStyles.container}>
        <Baslik text="💳 Krediler" />

        {state.krediler.map(kredi => {
          const oran = yuzdeToOran(kredi.aylikOranYuzde);
          const taksit = aylikTaksit(kredi.anapara, oran, kredi.taksitSayisi);
          const kalan = kalanBakiye(kredi.anapara, oran, kredi.taksitSayisi, kredi.odenenTaksit);
          const bitti = kredi.odenenTaksit >= kredi.taksitSayisi;
          const ilerleme = (kredi.odenenTaksit / kredi.taksitSayisi) * 100;
          return (
            <TouchableOpacity key={kredi.id} onPress={() => setSecilenId(kredi.id)}>
              <Kart>
                <Text style={styles.krediBaslik}>{kredi.ad}</Text>
                <View style={styles.satir}>
                  <Text style={styles.label}>Kalan borç</Text>
                  <Text style={styles.degerAccent}>{tl(kalan)}</Text>
                </View>
                <View style={styles.satir}>
                  <Text style={styles.label}>Aylık taksit</Text>
                  <Text style={styles.deger}>{tl(taksit)}</Text>
                </View>
                <View style={styles.ilerlemeBar}>
                  <View style={[styles.ilerlemeIceri, { width: `${ilerleme}%` }]} />
                </View>
                {bitti ? (
                  <Text style={[styles.altBilgi, styles.bitti]}>✓ Kredi tamamlandı</Text>
                ) : (
                  <Text style={styles.altBilgi}>
                    {kredi.odenenTaksit} / {kredi.taksitSayisi} taksit ödendi · Sonraki: {ayEtiketi(kredi.baslangicTarihi, kredi.odenenTaksit)}
                  </Text>
                )}
              </Kart>
            </TouchableOpacity>
          );
        })}

        <Buton text="+ Kredi Ekle" onPress={() => { setDuzenlemeId(null); setForm(BOS_FORM()); setModalAcik(true); }} />
        <View style={{ height: spacing.xl }} />
      </ScrollView>

      {renderForm()}

      {secilenKredi && (
        <ModalForm visible={!!secilenId} title={secilenKredi.ad} onClose={() => setSecilenId(null)}>
          <View style={styles.detayRow}>
            <Text style={typography.bodySmall}>Anapara</Text>
            <Text style={typography.body}>{tl(secilenKredi.anapara)}</Text>
          </View>
          <View style={styles.detayRow}>
            <Text style={typography.bodySmall}>Aylık oran</Text>
            <Text style={typography.body}>%{secilenKredi.aylikOranYuzde}</Text>
          </View>
          <View style={styles.detayRow}>
            <Text style={typography.bodySmall}>Ödeme durumu</Text>
            <Text style={typography.body}>{secilenKredi.odenenTaksit} / {secilenKredi.taksitSayisi} taksit</Text>
          </View>

          <Text style={{ ...typography.h3, marginTop: spacing.lg }}>Ödeme Planı</Text>
          <View style={styles.thead}>
            <Text style={[styles.th, styles.cAy]}>Ay</Text>
            <Text style={[styles.th, styles.cSag]}>Taksit</Text>
            <Text style={[styles.th, styles.cSagSoluk]}>Faiz</Text>
            <Text style={[styles.th, styles.cSagSoluk]}>Anapara</Text>
            <Text style={[styles.th, styles.cSag]}>Kalan</Text>
          </View>
          {amortismanPlani(secilenKredi.anapara, yuzdeToOran(secilenKredi.aylikOranYuzde), secilenKredi.taksitSayisi).map(row => {
            const odendi = row.ay <= secilenKredi.odenenTaksit;
            const sonraki = row.ay === secilenKredi.odenenTaksit + 1;
            return (
              <View key={row.ay} style={[styles.trow, odendi && styles.trowOdenen, sonraki && styles.trowSonraki]}>
                <Text style={[styles.td, styles.cAy]}>
                  {odendi ? '✓ ' : ''}{ayEtiketi(secilenKredi.baslangicTarihi, row.ay - 1)}
                </Text>
                <Text style={[styles.td, styles.cSag]}>{tlKisa(row.taksit)}</Text>
                <Text style={[styles.td, styles.cSagSoluk]}>{tlKisa(row.faiz)}</Text>
                <Text style={[styles.td, styles.cSagSoluk]}>{tlKisa(row.anapara)}</Text>
                <Text style={[styles.td, styles.cSag]}>{tlKisa(row.kalanBakiye)}</Text>
              </View>
            );
          })}
          <Text style={{ ...typography.bodySmall, marginTop: spacing.xs }}>Tutarlar ₺ · kuruşlar yuvarlanmıştır</Text>

          <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
            <Buton
              text={secilenKredi.odenenTaksit >= secilenKredi.taksitSayisi
                ? 'Tüm taksitler ödendi'
                : `Bu Taksiti Öde (${ayEtiketi(secilenKredi.baslangicTarihi, secilenKredi.odenenTaksit)})`}
              onPress={() => taksitOde(secilenKredi.id)}
              disabled={secilenKredi.odenenTaksit >= secilenKredi.taksitSayisi}
            />
            <Buton text="Son Ödemeyi Geri Al" onPress={() => taksitGeriAl(secilenKredi.id)}
              variant="secondary" disabled={secilenKredi.odenenTaksit === 0} />
            <Buton text="Krediyi Düzenle" onPress={() => duzenlemeyiAc(secilenKredi)} variant="secondary" />
            <Buton text="Krediyi Sil" onPress={silOnayla} variant="secondary" />
          </View>
        </ModalForm>
      )}
    </>
  );
};
