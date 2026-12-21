import React from 'react';
import {
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export interface LearningCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
}

export function LearningCard({ children, style, elevated = false }: LearningCardProps) {
  const { palette, tokens } = useTheme();

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: palette.card,
          borderColor: palette.border,
          borderRadius: tokens.radius.xl,
          padding: tokens.spacing.lg,
        },
        elevated ? tokens.shadows.floating : tokens.shadows.card,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1.5,
    marginBottom: 12,
  },
});
