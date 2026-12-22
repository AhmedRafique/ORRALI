import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { MascotInfo } from '../personas/curatedMascots';
import IllustratedCharacter from '../personas/IllustratedCharacter';
import { useTheme } from '../theme/ThemeContext';
import { triggerHaptic } from '../sensory';

export interface MascotContainerProps {
  mascot: MascotInfo;
  selected?: boolean;
  onSelect?: (id: string) => void;
  style?: ViewStyle;
  isAr?: boolean;
}

export function MascotContainer({
  mascot,
  selected = false,
  onSelect,
  style,
  isAr = false,
}: MascotContainerProps) {
  const { palette, tokens } = useTheme();

  const handlePress = () => {
    if (!onSelect) return;
    void triggerHaptic('selection');
    onSelect(mascot.id);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`Select companion ${mascot.name}`}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.card,
          borderColor: selected ? palette.primary : palette.border,
          borderRadius: tokens.radius.xl,
          padding: tokens.spacing.md,
          opacity: pressed ? 0.92 : 1.0,
        },
        selected ? tokens.shadows.floating : tokens.shadows.subtle,
        style,
      ]}
    >
      <View style={[styles.topRow, isAr && { flexDirection: 'row-reverse' }]}>
        <View
          style={[
            styles.avatarCircle,
            {
              backgroundColor: palette.elevatedSurface,
              borderColor: selected ? palette.primary : palette.border,
            },
          ]}
        >
          <IllustratedCharacter
            characterId={mascot.id}
            pose={selected ? 'celebrating' : 'presenting'}
            size="small"
          />
        </View>

        <View style={styles.infoCol}>
          <View style={[styles.nameRow, isAr && { flexDirection: 'row-reverse' }]}>
            <Text
              style={[
                styles.name,
                {
                  color: palette.textPrimary,
                  fontSize: tokens.typography.body.fontSize,
                  textAlign: isAr ? 'right' : 'left',
                },
              ]}
            >
              {mascot.name}
            </Text>
            <View style={[styles.langBadge, { backgroundColor: palette.elevatedSurface }]}>
              <Text style={[styles.langText, { color: palette.textSecondary }]}>
                {mascot.languageId.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text
            style={[
              styles.role,
              {
                color: palette.textSecondary,
                fontSize: tokens.typography.caption.fontSize,
                textAlign: isAr ? 'right' : 'left',
              },
            ]}
          >
            {mascot.role}
          </Text>
        </View>

        <View
          style={[
            styles.checkCircle,
            {
              backgroundColor: selected ? palette.primary : 'transparent',
              borderColor: selected ? palette.primary : palette.border,
            },
          ]}
        >
          {selected && (
            <Text style={[styles.checkText, { color: palette.primaryForeground }]}>✓</Text>
          )}
        </View>
      </View>

      <Text
        numberOfLines={2}
        style={[
          styles.description,
          {
            color: palette.textSecondary,
            fontSize: tokens.typography.caption.fontSize,
            lineHeight: tokens.typography.caption.lineHeight,
            marginTop: tokens.spacing.sm,
            textAlign: isAr ? 'right' : 'left',
          },
        ]}
      >
        {mascot.description}
      </Text>

      <View
        style={[
          styles.accessoryPill,
          {
            backgroundColor: palette.elevatedSurface,
            alignSelf: isAr ? 'flex-end' : 'flex-start',
          },
        ]}
      >
        <Text style={[styles.accessoryText, { color: palette.textPrimary }]}>
          ✦ {mascot.accessory}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarGlyph: {
    fontSize: 26,
  },
  infoCol: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontWeight: '800',
  },
  langBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  langText: {
    fontSize: 9,
    fontWeight: '800',
  },
  role: {
    fontWeight: '600',
    marginTop: 1,
  },
  description: {
    fontWeight: '500',
  },
  accessoryPill: {
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  accessoryText: {
    fontSize: 11,
    fontWeight: '700',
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
