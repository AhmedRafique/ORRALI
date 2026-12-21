import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { triggerHaptic } from '../sensory';

export interface SecondaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
}

export function SecondaryButton({
  label,
  onPress,
  disabled = false,
  icon,
  style,
  textStyle,
  accessibilityLabel,
}: SecondaryButtonProps) {
  const { palette, tokens } = useTheme();

  const handlePress = () => {
    if (disabled) return;
    void triggerHaptic('light');
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderRadius: tokens.radius.lg,
          paddingVertical: tokens.spacing.md,
          paddingHorizontal: tokens.spacing.lg,
          opacity: disabled ? 0.5 : pressed ? 0.9 : 1.0,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: palette.textPrimary,
            fontSize: tokens.typography.body.fontSize,
            lineHeight: tokens.typography.body.lineHeight,
          },
          textStyle,
        ]}
      >
        {icon ? `${icon}  ${label}` : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1.5,
  },
  label: {
    fontWeight: '700',
    textAlign: 'center',
  },
});
