import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { triggerHaptic } from '../sensory';

export interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  accessibilityLabel,
}: PrimaryButtonProps) {
  const { palette, tokens } = useTheme();

  const handlePress = () => {
    if (disabled || loading) return;
    void triggerHaptic('light');
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: disabled ? palette.textDisabled : palette.primary,
          borderRadius: tokens.radius.lg,
          paddingVertical: tokens.spacing.lg,
          paddingHorizontal: tokens.spacing.xl,
          opacity: pressed ? 0.92 : 1.0,
        },
        tokens.shadows.subtle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.primaryForeground} size="small" />
      ) : (
        <Text
          style={[
            styles.label,
            {
              color: palette.primaryForeground,
              fontSize: tokens.typography.title.fontSize,
              lineHeight: tokens.typography.title.lineHeight,
            },
            textStyle,
          ]}
        >
          {icon ? `${icon}  ${label}` : label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  label: {
    fontWeight: '800',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
});
