import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { PrimaryButton } from './PrimaryButton';

export interface FeedbackMessageProps {
  ok: boolean;
  title: string;
  message?: string;
  onContinue?: () => void;
  continueLabel?: string;
  style?: ViewStyle;
}

export function FeedbackMessage({
  ok,
  title,
  message,
  onContinue,
  continueLabel = 'Continue ›',
  style,
}: FeedbackMessageProps) {
  const { palette, tokens } = useTheme();

  const borderColor = ok ? palette.success : palette.error;
  const bgColor = ok
    ? palette.isDark
      ? '#152C21'
      : '#EAF2EC'
    : palette.isDark
      ? '#33171B'
      : '#F8EDEE';
  const textColor = ok ? palette.success : palette.error;

  return (
    <View
      style={[
        styles.base,
        {
          borderColor,
          backgroundColor: bgColor,
          borderRadius: tokens.radius.xl,
          padding: tokens.spacing.lg,
        },
        style,
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.symbol, { color: textColor }]}>{ok ? '✓' : '✕'}</Text>
        <Text
          style={[
            styles.title,
            {
              color: textColor,
              fontSize: tokens.typography.title.fontSize,
              lineHeight: tokens.typography.title.lineHeight,
            },
          ]}
        >
          {title}
        </Text>
      </View>

      {message && (
        <Text
          style={[
            styles.message,
            {
              color: palette.textPrimary,
              fontSize: tokens.typography.body.fontSize,
              lineHeight: tokens.typography.body.lineHeight,
              marginTop: tokens.spacing.xs,
              marginBottom: tokens.spacing.md,
            },
          ]}
        >
          {message}
        </Text>
      )}

      {onContinue && (
        <PrimaryButton
          label={continueLabel}
          onPress={onContinue}
          style={styles.continueButton}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1.5,
    marginTop: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  symbol: {
    fontSize: 18,
    fontWeight: '900',
  },
  title: {
    fontWeight: '900',
  },
  message: {
    fontWeight: '600',
  },
  continueButton: {
    marginTop: 8,
  },
});
