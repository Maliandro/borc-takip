import React from 'react';
import { View, Text } from 'react-native';
import { typography, spacing } from '../theme/theme';

interface BaslikProps {
  text: string;
}

export const Baslik: React.FC<BaslikProps> = ({ text }) => {
  return (
    <View style={{ marginBottom: spacing.lg }}>
      <Text style={typography.h2}>{text}</Text>
    </View>
  );
};
