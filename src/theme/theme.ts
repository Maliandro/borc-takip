import { StyleSheet } from 'react-native';

export const colors = {
  bg: '#0F1621',
  kart: '#1A2432',
  cizgi: '#26344A',
  metin: '#E6EDF5',
  soluk: '#8A9BB0',
  accent: '#3B82F6',
  gelir: '#22C55E',
  gider: '#EF4444',
  uyari: '#F59E0B',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const radius = {
  sm: 12,
  lg: 16,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
    color: colors.metin,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 32,
    color: colors.metin,
  },
  h3: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    color: colors.metin,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
    color: colors.metin,
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
    color: colors.soluk,
  },
  label: {
    fontSize: 12,
    fontWeight: '600' as const,
    lineHeight: 16,
    color: colors.soluk,
  },
};

export const commonStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
  },
  kart: {
    backgroundColor: colors.kart,
    borderRadius: radius.sm,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderColor: colors.cizgi,
    borderWidth: 1,
  },
  button: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: colors.kart,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.sm,
    alignItems: 'center',
    borderColor: colors.accent,
    borderWidth: 1,
  },
  input: {
    backgroundColor: colors.kart,
    borderColor: colors.cizgi,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.metin,
    fontSize: 14,
    marginBottom: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.cizgi,
    marginVertical: spacing.lg,
  },
});
