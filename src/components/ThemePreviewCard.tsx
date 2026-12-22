import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { ThemeId, ThemeMetadata, ThemeMode } from '../theme/types';
import { THEMES } from '../theme/palettes';
import { useTheme } from '../theme/ThemeContext';
import { triggerHaptic } from '../sensory';

export interface ThemePreviewCardProps {
  meta: ThemeMetadata;
  selected: boolean;
  mode: ThemeMode;
  onSelect: (id: ThemeId) => void;
  style?: ViewStyle;
  isAr?: boolean;
}

export function ThemePreviewCard({
  meta,
  selected,
  mode,
  onSelect,
  style,
  isAr = false,
}: ThemePreviewCardProps) {
  const { palette: currentPalette, tokens } = useTheme();
  const themePalette = THEMES[meta.id][mode] ?? THEMES[meta.id].light;

  const handleSelect = () => {
    void triggerHaptic('selection');
    onSelect(meta.id);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`Select ${meta.name} theme`}
      onPress={handleSelect}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: currentPalette.card,
          borderColor: selected ? currentPalette.primary : currentPalette.border,
          borderRadius: tokens.radius.xl,
          padding: tokens.spacing.md,
          opacity: pressed ? 0.92 : 1.0,
        },
        selected ? tokens.shadows.floating : tokens.shadows.subtle,
        style,
      ]}
    >
      {/* Mini UI Simulation Canvas */}
      <View
        style={[
          styles.miniUi,
          {
            backgroundColor: themePalette.background,
            borderColor: themePalette.border,
            borderRadius: tokens.radius.md,
          },
        ]}
      >
        {/* Mock progress bar */}
        <View style={[styles.miniProgressTrack, { backgroundColor: themePalette.progressTrack }]}>
          <View style={[styles.miniProgressFill, { backgroundColor: themePalette.progressFill }]} />
        </View>

        {/* Mock Content Card */}
        <View
          style={[
            styles.miniCard,
            {
              backgroundColor: themePalette.card,
              borderColor: themePalette.border,
            },
          ]}
        >
          <View style={[styles.miniTextPrimary, { backgroundColor: themePalette.textPrimary }]} />
          <View style={[styles.miniTextSecondary, { backgroundColor: themePalette.textSecondary }]} />
          <View style={[styles.miniBtn, { backgroundColor: themePalette.primary }]}>
            <View style={[styles.miniBtnText, { backgroundColor: themePalette.primaryForeground }]} />
          </View>
        </View>
      </View>

      {/* Swatch Color Strip */}
      <View style={[styles.swatchRow, isAr && { flexDirection: 'row-reverse' }]}>
        {meta.swatch.map((color, i) => (
          <View
            key={i}
            style={[
              styles.swatchDot,
              { backgroundColor: color, borderColor: currentPalette.border },
            ]}
          />
        ))}
      </View>

      {/* Theme Header & Status */}
      <View style={[styles.footerRow, isAr && { flexDirection: 'row-reverse' }]}>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.name,
              {
                color: currentPalette.textPrimary,
                fontSize: tokens.typography.body.fontSize,
                textAlign: isAr ? 'right' : 'left',
              },
            ]}
          >
            {isAr ? meta.nameAr : meta.name}
          </Text>
          <Text
            numberOfLines={1}
            style={[
              styles.tagline,
              {
                color: currentPalette.textSecondary,
                fontSize: tokens.typography.caption.fontSize,
                textAlign: isAr ? 'right' : 'left',
              },
            ]}
          >
            {isAr ? meta.taglineAr : meta.tagline}
          </Text>
        </View>

        <View
          style={[
            styles.checkCircle,
            {
              backgroundColor: selected ? currentPalette.primary : 'transparent',
              borderColor: selected ? currentPalette.primary : currentPalette.border,
            },
          ]}
        >
          {selected && (
            <Text style={[styles.checkText, { color: currentPalette.primaryForeground }]}>✓</Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    marginBottom: 12,
  },
  miniUi: {
    height: 80,
    padding: 8,
    borderWidth: 1,
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  miniProgressTrack: {
    height: 4,
    borderRadius: 2,
    width: '100%',
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: 4,
    width: '60%',
    borderRadius: 2,
  },
  miniCard: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 6,
    gap: 4,
  },
  miniTextPrimary: {
    height: 6,
    width: '75%',
    borderRadius: 3,
  },
  miniTextSecondary: {
    height: 4,
    width: '50%',
    borderRadius: 2,
    opacity: 0.7,
  },
  miniBtn: {
    height: 14,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    width: '40%',
    marginTop: 2,
  },
  miniBtnText: {
    height: 3,
    width: '60%',
    borderRadius: 1.5,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  swatchDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    fontWeight: '800',
  },
  tagline: {
    fontWeight: '500',
    marginTop: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: {
    fontSize: 12,
    fontWeight: '900',
  },
});
