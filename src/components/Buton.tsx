import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, commonStyles, spacing } from '../theme/theme';

interface ButonProps {
  text: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

export const Buton: React.FC<ButonProps> = ({ text, onPress, variant = 'primary', disabled = false }) => {
  const styles = StyleSheet.create({
    primary: {
      ...commonStyles.button,
      opacity: disabled ? 0.5 : 1,
    },
    secondary: {
      ...commonStyles.buttonSecondary,
      opacity: disabled ? 0.5 : 1,
    },
    text: {
      color: variant === 'primary' ? colors.metin : colors.accent,
      fontSize: 14,
      fontWeight: '600' as const,
    },
  });

  return (
    <TouchableOpacity
      style={variant === 'primary' ? styles.primary : styles.secondary}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={styles.text}>{text}</Text>
    </TouchableOpacity>
  );
};
