import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { triggerHaptic } from '../sensory';

export interface SelectionCardProps {
  letter?: string;
  text: string;
  selected?: boolean;
  status?: 'idle' | 'picked' | 'correct' | 'wrong';
  onPress: () => void;
  disabled?: boolean;
  isLtr?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function SelectionCard({
  letter,
  text,
  selected = false,
  status = 'idle',
  onPress,
  disabled = false,
  isLtr = false,
  style,
  textStyle,
}: SelectionCardProps) {
  const { palette, tokens } = useTheme();

  let borderColor = palette.border;
  let backgroundColor = palette.card;
  let badgeBg = palette.elevatedSurface;
  let badgeText = palette.textSecondary;

  if (status === 'correct') {
    borderColor = palette.success;
    backgroundColor = palette.isDark ? '#152C21' : '#EAF2EC';
    badgeBg = palette.success;
    badgeText = '#FFFFFF';
  } else if (status === 'wrong') {
    borderColor = palette.error;
    backgroundColor = palette.isDark ? '#33171B' : '#F8EDEE';
    badgeBg = palette.error;
    badgeText = '#FFFFFF';
  } else if (status === 'picked' || selected) {
    borderColor = palette.focus;
    backgroundColor = palette.isDark ? '#261F3D' : '#F0EBF7';
    badgeBg = palette.primary;
    badgeText = palette.primaryForeground;
  }

  const handlePress = () => {
    if (disabled) return;
    void triggerHaptic('selection');
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: selected || status === 'picked', disabled }}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.base,
        {
          borderColor,
          backgroundColor,
          borderRadius: tokens.radius.lg,
          padding: tokens.spacing.lg,
          opacity: pressed ? 0.92 : 1.0,
        },
        tokens.shadows.subtle,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: palette.textPrimary,
            fontSize: tokens.typography.body.fontSize,
            lineHeight: tokens.typography.body.lineHeight,
          },
          isLtr && styles.ltrText,
          textStyle,
        ]}
      >
        {text}
      </Text>

      {letter && (
        <View style={[styles.badge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.letter, { color: badgeText }]}>{letter}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    marginBottom: 10,
  },
  text: {
    flex: 1,
    fontWeight: '600',
  },
  ltrText: {
    writingDirection: 'ltr',
    textAlign: 'left',
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  letter: {
    fontSize: 12,
    fontWeight: '800',
  },
});
