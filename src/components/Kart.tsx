import React, { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, spacing, radius } from '../theme/theme';

interface KartProps {
  children: ReactNode;
  style?: any;
}

export const Kart: React.FC<KartProps> = ({ children, style }) => {
  const styles = StyleSheet.create({
    kart: {
      backgroundColor: colors.kart,
      borderRadius: radius.sm,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      borderColor: colors.cizgi,
      borderWidth: 1,
    },
  });

  return <View style={[styles.kart, style]}>{children}</View>;
};
