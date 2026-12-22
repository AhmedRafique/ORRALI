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

export default function FrenchUnit1InstructionVisual({
  visualRef,
  label,
  learnerMode = 'standard',
}: Props) {
  const { palette } = useTheme();
  const compact = learnerMode === 'adult_pro';

  const person = (x: number, y: number, hairColor = palette.gold, coatColor = palette.primary) => (
    <View style={[styles.personBase, { left: x, bottom: y }]}>
      <View style={[styles.personHead, { backgroundColor: hairColor }]} />
      <View style={[styles.personTorso, { backgroundColor: coatColor }]} />
    </View>
  );

  let scene: React.ReactNode;

  if (visualRef === 'greeting-door') {
    // Daytime shop/doorway arrival: awning, open door frame, customer arriving waving hello
    scene = (
      <>
        <View style={[styles.doorAwning, { backgroundColor: palette.gold }]} />
        <View style={[styles.doorFrame, { borderColor: palette.primary }]}>
          <View style={[styles.doorPane, { borderColor: palette.border }]} />
        </View>
        {person(28, 8, palette.gold, palette.primary)}
        <View style={[styles.armWave, { borderColor: palette.primary }]} />
        <View style={[styles.speechBubble, { borderColor: palette.primary }]}>
          <View style={[styles.speechLineLong, { backgroundColor: palette.primary }]} />
          <View style={[styles.speechLineShort, { backgroundColor: palette.gold }]} />
        </View>
      </>
    );
  } else if (visualRef === 'evening-cafe') {
    // Twilight bistro: arched window, glowing moon, lantern, bistro terrace table
    scene = (
      <>
        <View style={[styles.eveningWindow, { backgroundColor: palette.midnight, borderColor: palette.border }]}>
          <View style={[styles.crescentMoon, { backgroundColor: palette.ivory }]} />
          <View style={[styles.twilightStar, { backgroundColor: palette.gold }]} />
        </View>
        <View style={[styles.bistroLantern, { backgroundColor: palette.gold }]} />
        <View style={[styles.bistroTableTop, { backgroundColor: palette.gold }]} />
        <View style={[styles.bistroTableLeg, { backgroundColor: palette.primary }]} />
        {person(110, 8, palette.ivory, palette.primary)}
      </>
    );
  } else if (visualRef === 'thanks-gift') {
    // Showing gratitude: customer with hand on chest receiving a gift with bow
    scene = (
      <>
        {person(26, 8, palette.gold, palette.primary)}
        <View style={[styles.gratitudeHeart, { backgroundColor: palette.gold }]} />
        <View style={[styles.giftBox, { backgroundColor: palette.surface, borderColor: palette.primary }]}>
          <View style={[styles.giftRibbonV, { backgroundColor: palette.gold }]} />
          <View style={[styles.giftRibbonH, { backgroundColor: palette.gold }]} />
          <View style={[styles.giftBow, { backgroundColor: palette.primary }]} />
        </View>
        {person(122, 8, palette.ivory, palette.primary)}
      </>
    );
  } else if (visualRef === 'polite-request') {
    // Counter interaction: service counter, order ticket, customer and attendant
    scene = (
      <>
        {person(20, 8, palette.gold, palette.primary)}
        <View style={[styles.counterSlab, { backgroundColor: palette.border }]} />
        <View style={[styles.orderSlip, { borderColor: palette.primary, backgroundColor: palette.surface }]}>
          <View style={[styles.slipLine, { backgroundColor: palette.primary }]} />
          <View style={[styles.slipLine, styles.slipLineShort, { backgroundColor: palette.gold }]} />
        </View>
        {person(126, 8, palette.ivory, palette.primary)}
      </>
    );
  } else if (visualRef === 'farewell-door') {
    // Parting farewell: street/door perspective, one stepping away waving goodbye
    scene = (
      <>
        <View style={[styles.doorFrame, { right: 20, borderColor: palette.primary }]} />
        {person(34, 8, palette.gold, palette.primary)}
        <View style={[styles.departureWave, { borderColor: palette.primary }]} />
        <View style={[styles.farewellArrow, { borderColor: palette.gold }]} />
        {person(116, 8, palette.ivory, palette.primary)}
      </>
    );
  } else if (visualRef === 'cafe-scene') {
    // French café counter: coffee cup on saucer with rising steam and fresh croissant
    scene = (
      <>
        <View style={[styles.counterSlab, { left: 16, width: 148, backgroundColor: palette.border }]} />
        <View style={[styles.cupSaucer, { backgroundColor: palette.border }]} />
        <View style={[styles.porcelainCup, { borderColor: palette.gold, backgroundColor: palette.surface }]}>
          <View style={[styles.cupEar, { borderColor: palette.gold }]} />
        </View>
        <View style={[styles.steamWisp, styles.steamWisp1, { backgroundColor: palette.gold }]} />
        <View style={[styles.steamWisp, styles.steamWisp2, { backgroundColor: palette.primary }]} />
        <View style={[styles.croissantBody, { backgroundColor: palette.gold }]} />
      </>
    );
  } else {
    // Conversational check-in: two friends with interactive speech bubbles
    scene = (
      <>
        {person(24, 8, palette.gold, palette.primary)}
        <View style={[styles.dialogueBubbleLeft, { borderColor: palette.primary, backgroundColor: palette.surface }]}>
          <View style={[styles.speechLineLong, { backgroundColor: palette.primary }]} />
        </View>
        <View style={[styles.dialogueBubbleRight, { borderColor: palette.gold, backgroundColor: palette.surface }]}>
          <View style={[styles.speechLineShort, { backgroundColor: palette.gold }]} />
        </View>
        {person(122, 8, palette.ivory, palette.primary)}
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
    borderWidth: 1.5,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  compact: {
    height: 82,
  },
  personBase: {
    position: 'absolute',
    width: 32,
    height: 60,
    alignItems: 'center',
  },
  personHead: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginBottom: 4,
  },
  personTorso: {
    width: 30,
    height: 38,
    borderRadius: 10,
  },
  doorAwning: {
    position: 'absolute',
    right: 14,
    top: 6,
    width: 58,
    height: 8,
    borderRadius: 4,
  },
  doorFrame: {
    position: 'absolute',
    right: 18,
    top: 14,
    width: 48,
    height: 72,
    borderWidth: 2.5,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  doorPane: {
    position: 'absolute',
    right: 6,
    top: 8,
    width: 32,
    height: 28,
    borderWidth: 1.5,
    borderRadius: 4,
  },
  armWave: {
    position: 'absolute',
    left: 56,
    bottom: 34,
    width: 18,
    height: 18,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderRadius: 8,
    transform: [{ rotate: '25deg' }],
  },
  speechBubble: {
    position: 'absolute',
    left: 78,
    top: 16,
    width: 68,
    height: 28,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 8,
    justifyContent: 'center',
    gap: 3,
  },
  speechLineLong: {
    width: '80%',
    height: 3,
    borderRadius: 1.5,
  },
  speechLineShort: {
    width: '50%',
    height: 3,
    borderRadius: 1.5,
  },
  eveningWindow: {
    position: 'absolute',
    left: 18,
    top: 12,
    width: 60,
    height: 52,
    borderRadius: 10,
    borderWidth: 1.5,
    padding: 6,
  },
  crescentMoon: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  twilightStar: {
    position: 'absolute',
    right: 10,
    top: 14,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  bistroLantern: {
    position: 'absolute',
    left: 88,
    top: 18,
    width: 8,
    height: 14,
    borderRadius: 4,
  },
  bistroTableTop: {
    position: 'absolute',
    left: 70,
    bottom: 24,
    width: 44,
    height: 6,
    borderRadius: 3,
  },
  bistroTableLeg: {
    position: 'absolute',
    left: 90,
    bottom: 8,
    width: 4,
    height: 18,
    borderRadius: 2,
  },
  gratitudeHeart: {
    position: 'absolute',
    left: 48,
    bottom: 36,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  giftBox: {
    position: 'absolute',
    left: 72,
    bottom: 14,
    width: 36,
    height: 32,
    borderWidth: 2,
    borderRadius: 6,
  },
  giftRibbonV: {
    position: 'absolute',
    left: 15,
    top: 0,
    bottom: 0,
    width: 6,
  },
  giftRibbonH: {
    position: 'absolute',
    top: 13,
    left: 0,
    right: 0,
    height: 6,
  },
  giftBow: {
    position: 'absolute',
    top: -6,
    left: 12,
    width: 12,
    height: 6,
    borderRadius: 3,
  },
  counterSlab: {
    position: 'absolute',
    left: 20,
    bottom: 14,
    width: 138,
    height: 6,
    borderRadius: 3,
  },
  orderSlip: {
    position: 'absolute',
    left: 70,
    bottom: 22,
    width: 36,
    height: 28,
    borderWidth: 2,
    borderRadius: 4,
    padding: 5,
    justifyContent: 'center',
    gap: 3,
  },
  slipLine: {
    width: '90%',
    height: 3,
    borderRadius: 1.5,
  },
  slipLineShort: {
    width: '60%',
  },
  departureWave: {
    position: 'absolute',
    left: 64,
    bottom: 32,
    width: 20,
    height: 20,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderRadius: 10,
    transform: [{ rotate: '35deg' }],
  },
  farewellArrow: {
    position: 'absolute',
    left: 88,
    bottom: 18,
    width: 14,
    height: 4,
    borderRadius: 2,
  },
  cupSaucer: {
    position: 'absolute',
    left: 56,
    bottom: 20,
    width: 44,
    height: 5,
    borderRadius: 2.5,
  },
  porcelainCup: {
    position: 'absolute',
    left: 62,
    bottom: 24,
    width: 32,
    height: 22,
    borderWidth: 2,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  cupEar: {
    position: 'absolute',
    right: -7,
    top: 3,
    width: 8,
    height: 12,
    borderWidth: 2,
    borderLeftWidth: 0,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
  },
  steamWisp: {
    position: 'absolute',
    width: 3,
    height: 12,
    borderRadius: 1.5,
  },
  steamWisp1: {
    left: 70,
    bottom: 50,
  },
  steamWisp2: {
    left: 80,
    bottom: 54,
    height: 10,
  },
  croissantBody: {
    position: 'absolute',
    left: 110,
    bottom: 20,
    width: 28,
    height: 14,
    borderRadius: 7,
    transform: [{ rotate: '-15deg' }],
  },
  dialogueBubbleLeft: {
    position: 'absolute',
    left: 58,
    top: 14,
    width: 36,
    height: 22,
    borderWidth: 2,
    borderRadius: 10,
    padding: 4,
    justifyContent: 'center',
  },
  dialogueBubbleRight: {
    position: 'absolute',
    left: 84,
    top: 26,
    width: 36,
    height: 22,
    borderWidth: 2,
    borderRadius: 10,
    padding: 4,
    justifyContent: 'center',
  },
});
