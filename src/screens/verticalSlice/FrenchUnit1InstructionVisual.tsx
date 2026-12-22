import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

export type FrenchUnit1VisualRef =
  | 'greeting-door'
  | 'evening-cafe'
  | 'thanks-gift'
  | 'polite-request'
  | 'farewell-door'
  | 'two-speakers'
  | 'cafe-scene';

interface Props {
  visualRef: FrenchUnit1VisualRef;
  label: string;
  learnerMode?: 'kid' | 'adult_pro' | 'standard';
}

export default function FrenchUnit1InstructionVisual({ visualRef, label, learnerMode = 'standard' }: Props) {
  const { palette } = useTheme();
  const compact = learnerMode === 'adult_pro';
  const person = (side: 'left' | 'right') => (
    <View style={[styles.person, side === 'left' ? styles.personLeft : styles.personRight]}>
      <View style={[styles.head, { backgroundColor: palette.gold }]} />
      <View style={[styles.body, { backgroundColor: palette.primary }]} />
    </View>
  );

  let scene: React.ReactNode;
  if (visualRef === 'greeting-door') {
    scene = (
      <>
        <View style={[styles.door, { borderColor: palette.primary }]} />
        {person('left')}
        <View style={[styles.speech, { borderColor: palette.primary }]}>
          <View style={[styles.greetingLine, { backgroundColor: palette.primary }]} />
          <View style={[styles.greetingLine, styles.greetingLineShort, { backgroundColor: palette.gold }]} />
        </View>
      </>
    );
  } else if (visualRef === 'evening-cafe') {
    scene = (
      <>
        <View style={[styles.window, { backgroundColor: palette.midnight }]} />
        <View style={[styles.table, { backgroundColor: palette.gold }]} />
        {person('right')}
        <View style={[styles.moon, { backgroundColor: palette.ivory }]} />
      </>
    );
  } else if (visualRef === 'thanks-gift') {
    scene = (
      <>
        {person('left')}
        <View style={[styles.gift, { backgroundColor: palette.gold, borderColor: palette.primary }]}>
          <View style={[styles.ribbon, { backgroundColor: palette.primary }]} />
        </View>
      </>
    );
  } else if (visualRef === 'polite-request') {
    scene = (
      <>
        {person('left')}
        {person('right')}
        <View style={[styles.requestCard, { borderColor: palette.primary }]}>
          <View style={[styles.requestLine, { backgroundColor: palette.primary }]} />
          <View style={[styles.requestLine, styles.requestLineShort, { backgroundColor: palette.primary }]} />
        </View>
      </>
    );
  } else if (visualRef === 'farewell-door') {
    scene = (
      <>
        <View style={[styles.door, { borderColor: palette.primary }]} />
        {person('left')}
        <View style={[styles.wave, { borderColor: palette.primary }]} />
      </>
    );
  } else if (visualRef === 'cafe-scene') {
    scene = (
      <>
        <View style={[styles.counterBar, { backgroundColor: palette.primary }]} />
        <View style={[styles.coffeeCup, { borderColor: palette.gold, backgroundColor: palette.surface }]}>
          <View style={[styles.cupHandle, { borderColor: palette.gold }]} />
        </View>
        <View style={[styles.steamLine, { backgroundColor: palette.gold }]} />
        <View style={[styles.steamLine, styles.steamLineRight, { backgroundColor: palette.primary }]} />
      </>
    );
  } else {
    scene = (
      <>
        {person('left')}
        {person('right')}
        <View style={[styles.speech, styles.speechLeft, { borderColor: palette.primary }]} />
        <View style={[styles.speech, styles.speechRight, { borderColor: palette.primary }]} />
      </>
    );
  }

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={[
        styles.frame,
        compact && styles.compact,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      {scene}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    height: 96,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  compact: { height: 82 },
  door: {
    position: 'absolute',
    right: 18,
    top: 10,
    width: 46,
    height: 76,
    borderWidth: 3,
  },
  person: { position: 'absolute', width: 34, height: 64, bottom: 8 },
  personLeft: { left: 22 },
  personRight: { right: 75 },
  head: { width: 18, height: 18, borderRadius: 9, alignSelf: 'center' },
  body: { width: 34, height: 42, borderRadius: 12, marginTop: 4 },
  speech: {
    position: 'absolute',
    left: 70,
    top: 14,
    width: 82,
    height: 28,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 3,
  },
  greetingLine: {
    width: '80%',
    height: 3,
    borderRadius: 1.5,
  },
  greetingLineShort: {
    width: '50%',
  },
  window: { position: 'absolute', left: 16, top: 12, width: 58, height: 48, borderRadius: 8 },
  table: { position: 'absolute', right: 18, bottom: 18, width: 70, height: 8, borderRadius: 4 },
  moon: { position: 'absolute', right: 30, top: 18, width: 18, height: 18, borderRadius: 9 },
  gift: { position: 'absolute', right: 40, bottom: 18, width: 46, height: 38, borderWidth: 2, borderRadius: 5 },
  ribbon: { position: 'absolute', width: 8, height: '100%', left: 17 },
  requestCard: { position: 'absolute', right: 18, bottom: 18, width: 64, height: 38, borderWidth: 2, borderRadius: 6, padding: 8 },
  requestLine: { width: 42, height: 4, borderRadius: 2, marginBottom: 5 },
  requestLineShort: { width: 28 },
  wave: { position: 'absolute', right: 88, bottom: 24, width: 34, height: 34, borderWidth: 3, borderRadius: 17, borderLeftColor: 'transparent' },
  counterBar: { position: 'absolute', left: 24, bottom: 14, width: 140, height: 6, borderRadius: 3 },
  coffeeCup: { position: 'absolute', left: 72, bottom: 20, width: 36, height: 26, borderWidth: 2, borderBottomLeftRadius: 10, borderBottomRightRadius: 10 },
  cupHandle: { position: 'absolute', right: -8, top: 4, width: 10, height: 14, borderWidth: 2, borderTopRightRadius: 6, borderBottomRightRadius: 6, borderLeftWidth: 0 },
  steamLine: { position: 'absolute', left: 80, bottom: 50, width: 3, height: 12, borderRadius: 1.5 },
  steamLineRight: { left: 90, bottom: 54, height: 10 },
  speechLeft: { left: 62, top: 14, width: 58 },
  speechRight: { right: 18, top: 14, width: 58 },
});
