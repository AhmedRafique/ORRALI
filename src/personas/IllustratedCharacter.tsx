import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { CompanionPose } from './companionIllustrations';

interface Props {
  characterId: string;
  pose?: CompanionPose;
  size?: 'small' | 'medium' | 'large';
}

export default function IllustratedCharacter({
  characterId = 'pierre',
  pose = 'presenting',
  size = 'medium',
}: Props) {
  // Animation controllers
  const blinkAnim = useRef(new Animated.Value(0)).current;
  const mouthTalkAnim = useRef(new Animated.Value(0)).current;
  const bodyBobAnim = useRef(new Animated.Value(0)).current;
  const armLeftAnim = useRef(new Animated.Value(0)).current;
  const armRightAnim = useRef(new Animated.Value(0)).current;

  // 1. Natural Eye Blink Loop (every 3.2s)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    const scheduleBlink = () => {
      timer = setTimeout(() => {
        Animated.sequence([
          Animated.timing(blinkAnim, { toValue: 1, duration: 70, useNativeDriver: true }),
          Animated.timing(blinkAnim, { toValue: 0, duration: 70, useNativeDriver: true }),
        ]).start(() => scheduleBlink());
      }, 3000 + Math.random() * 1500);
    };
    scheduleBlink();
    return () => clearTimeout(timer);
  }, [blinkAnim]);

  // 2. Idle Body Bobbing / Breathing
  useEffect(() => {
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bodyBobAnim, {
          toValue: -2.5,
          duration: 1300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bodyBobAnim, {
          toValue: 0,
          duration: 1300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    bobLoop.start();
    return () => bobLoop.stop();
  }, [bodyBobAnim]);

  // 3. Mouth Talking Animation when Speaking
  useEffect(() => {
    if (pose === 'speaking') {
      const talkLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(mouthTalkAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
          Animated.timing(mouthTalkAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
        ]),
      );
      talkLoop.start();
      return () => talkLoop.stop();
    } else {
      mouthTalkAnim.setValue(0);
    }
  }, [pose, mouthTalkAnim]);

  // 4. Arms Position based on Pose
  useEffect(() => {
    if (pose === 'celebrating') {
      // Arms raised high in victory
      Animated.parallel([
        Animated.spring(armLeftAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }),
        Animated.spring(armRightAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }),
      ]).start();
    } else if (pose === 'encouraging') {
      // Right hand giving thumbs up / wave
      Animated.parallel([
        Animated.spring(armLeftAnim, { toValue: 0, friction: 4, useNativeDriver: true }),
        Animated.spring(armRightAnim, { toValue: 0.7, friction: 4, useNativeDriver: true }),
      ]).start();
    } else if (pose === 'thinking') {
      // Right hand on chin
      Animated.parallel([
        Animated.spring(armLeftAnim, { toValue: 0, friction: 4, useNativeDriver: true }),
        Animated.spring(armRightAnim, { toValue: 0.5, friction: 4, useNativeDriver: true }),
      ]).start();
    } else {
      // Neutral resting arms
      Animated.parallel([
        Animated.spring(armLeftAnim, { toValue: 0, friction: 5, useNativeDriver: true }),
        Animated.spring(armRightAnim, { toValue: 0, friction: 5, useNativeDriver: true }),
      ]).start();
    }
  }, [pose, armLeftAnim, armRightAnim]);

  // Scale based on size
  const scale = size === 'small' ? 0.65 : size === 'large' ? 1.35 : 1.0;

  // Visual Palette per Character
  const palette = getCharacterPalette(characterId);

  // Eye Lids Interpolation
  const eyeLidScale = blinkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.1],
  });

  const mouthScaleY = mouthTalkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.6],
  });

  const leftArmRotate = armLeftAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-70deg'],
  });

  const rightArmRotate = armRightAnim.interpolate({
    inputRange: [0, 0.5, 0.7, 1],
    outputRange: ['0deg', '35deg', '50deg', '70deg'],
  });

  return (
    <View style={[s.root, { width: 72 * scale, height: 78 * scale }]}>
      <Animated.View
        style={[
          s.characterContainer,
          {
            transform: [{ scale }, { translateY: bodyBobAnim }],
          },
        ]}
      >
        {/* Head & Hat */}
        <View style={s.headWrapper}>
          {/* Hat / Headwear */}
          {palette.hatType === 'beret' && (
            <View style={s.beretWrap}>
              <View style={[s.beretBase, { backgroundColor: palette.hatColor }]} />
              <View style={[s.beretTab, { backgroundColor: palette.hatColor }]} />
            </View>
          )}

          {palette.hatType === 'conductor' && (
            <View style={s.conductorCapWrap}>
              <View style={[s.conductorCapCrown, { backgroundColor: palette.hatColor }]} />
              <View style={s.conductorCapVisor} />
              <View style={s.conductorCapGoldBraid} />
            </View>
          )}

          {/* Hair Background */}
          <View style={[s.hairBack, { backgroundColor: palette.hairColor }]} />

          {/* Face */}
          <View style={[s.face, { backgroundColor: palette.skinTone }]}>
            {/* Eyebrows */}
            <View style={s.eyebrowsRow}>
              <View
                style={[
                  s.eyebrow,
                  { backgroundColor: palette.hairColor },
                  pose === 'thinking' && s.eyebrowThinkingLeft,
                ]}
              />
              <View
                style={[
                  s.eyebrow,
                  { backgroundColor: palette.hairColor },
                  pose === 'thinking' && s.eyebrowThinkingRight,
                ]}
              />
            </View>

            {/* Eyes */}
            <View style={s.eyesRow}>
              {pose === 'celebrating' ? (
                // Happy closed curved eyes (^ ^)
                <>
                  <View style={[s.happyEyeArc, { borderColor: palette.hairColor }]} />
                  <View style={[s.happyEyeArc, { borderColor: palette.hairColor }]} />
                </>
              ) : (
                // Natural blinking eyes with pupils
                <>
                  <View style={s.eyeOuter}>
                    <Animated.View style={[s.eyePupil, { transform: [{ scaleY: eyeLidScale }] }]}>
                      <View style={s.catchlight} />
                    </Animated.View>
                  </View>
                  <View style={s.eyeOuter}>
                    <Animated.View style={[s.eyePupil, { transform: [{ scaleY: eyeLidScale }] }]}>
                      <View style={s.catchlight} />
                    </Animated.View>
                  </View>
                </>
              )}
            </View>

            {/* Spectacles (Hans) */}
            {palette.hasGlasses && (
              <View style={s.glassesWrap}>
                <View style={s.glassesFrame} />
                <View style={s.glassesBridge} />
                <View style={s.glassesFrame} />
              </View>
            )}

            {/* Rosy Cheeks (Julia / Lucía) */}
            {palette.hasBlush && (
              <View style={s.blushRow}>
                <View style={s.blushCircle} />
                <View style={s.blushCircle} />
              </View>
            )}

            {/* Iconic Moustache (Pierre) */}
            {palette.hasMoustache && (
              <View style={s.moustacheWrap}>
                <View style={[s.moustacheLeft, { backgroundColor: palette.hairColor }]} />
                <View style={[s.moustacheRight, { backgroundColor: palette.hairColor }]} />
              </View>
            )}

            {/* Animated Mouth */}
            <Animated.View
              style={[
                s.mouth,
                pose === 'celebrating'
                  ? s.mouthBigSmile
                  : pose === 'encouraging'
                  ? s.mouthGentleSmile
                  : pose === 'thinking'
                  ? s.mouthPucker
                  : s.mouthNeutral,
                { transform: [{ scaleY: mouthScaleY }] },
              ]}
            />
          </View>

          {/* Front Hair / Bangs */}
          <View style={[s.hairFront, { backgroundColor: palette.hairColor }]} />
          {palette.hasSideBraid && (
            <View style={[s.sideBraid, { backgroundColor: palette.hairColor }]} />
          )}
          {palette.hasFlower && <View style={s.flowerPin} />}
        </View>

        {/* Torso & Uniform / Clothing */}
        <View style={s.torsoWrapper}>
          {/* Left Arm */}
          <Animated.View
            style={[
              s.armLeft,
              {
                backgroundColor: palette.outfitColor,
                transform: [{ rotate: leftArmRotate }],
              },
            ]}
          >
            <View style={[s.hand, { backgroundColor: palette.skinTone }]} />
          </Animated.View>

          {/* Body / Chest */}
          <View style={[s.chest, { backgroundColor: palette.outfitColor }]}>
            {/* Clothing Pattern (Stripes for Pierre, Buttons for Conductor) */}
            {palette.outfitType === 'mariniere' && (
              <View style={s.stripesCol}>
                <View style={s.stripeLine} />
                <View style={s.stripeLine} />
              </View>
            )}

            {palette.outfitType === 'uniform' && (
              <View style={s.uniformCol}>
                <View style={s.brassButton} />
                <View style={s.brassButton} />
              </View>
            )}

            {palette.hasNeckerchief && <View style={s.neckerchief} />}
          </View>

          {/* Right Arm */}
          <Animated.View
            style={[
              s.armRight,
              {
                backgroundColor: palette.outfitColor,
                transform: [{ rotate: rightArmRotate }],
              },
            ]}
          >
            <View style={[s.hand, { backgroundColor: palette.skinTone }]} />
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

function getCharacterPalette(id: string) {
  switch (id) {
    case 'pierre':
      return {
        skinTone: '#FADBC0',
        hairColor: '#362215',
        hatType: 'beret',
        hatColor: '#1B1536',
        outfitColor: '#FAF7EE',
        outfitType: 'mariniere',
        hasMoustache: true,
        hasNeckerchief: true,
        hasGlasses: false,
        hasBlush: false,
        hasSideBraid: false,
        hasFlower: false,
      };
    case 'claire':
      return {
        skinTone: '#FCE0D2',
        hairColor: '#4A2E1B',
        hatType: 'conductor',
        hatColor: '#1E2C4A',
        outfitColor: '#1E2C4A',
        outfitType: 'uniform',
        hasMoustache: false,
        hasNeckerchief: false,
        hasGlasses: false,
        hasBlush: true,
        hasSideBraid: false,
        hasFlower: false,
      };
    case 'julia':
      return {
        skinTone: '#FDDFC7',
        hairColor: '#E8BA55',
        hatType: 'none',
        hatColor: '',
        outfitColor: '#2D4A35',
        outfitType: 'cardigan',
        hasMoustache: false,
        hasNeckerchief: false,
        hasGlasses: false,
        hasBlush: true,
        hasSideBraid: true,
        hasFlower: false,
      };
    case 'hans':
      return {
        skinTone: '#FCE4D6',
        hairColor: '#8C8C9A',
        hatType: 'conductor',
        hatColor: '#4F1F27',
        outfitColor: '#4F1F27',
        outfitType: 'uniform',
        hasMoustache: false,
        hasNeckerchief: false,
        hasGlasses: true,
        hasBlush: false,
        hasSideBraid: false,
        hasFlower: false,
      };
    case 'mateo':
      return {
        skinTone: '#E8B98C',
        hairColor: '#1F1610',
        hatType: 'none',
        hatColor: '',
        outfitColor: '#9C3E2D',
        outfitType: 'shirt',
        hasMoustache: false,
        hasNeckerchief: false,
        hasGlasses: false,
        hasBlush: false,
        hasSideBraid: false,
        hasFlower: false,
      };
    case 'lucia':
      return {
        skinTone: '#FAD5BA',
        hairColor: '#1B141E',
        hatType: 'none',
        hatColor: '',
        outfitColor: '#3B1F38',
        outfitType: 'cardigan',
        hasMoustache: false,
        hasNeckerchief: false,
        hasGlasses: false,
        hasBlush: true,
        hasSideBraid: false,
        hasFlower: true,
      };
    default:
      return {
        skinTone: '#FADBC0',
        hairColor: '#2F231B',
        hatType: 'none',
        hatColor: '',
        outfitColor: '#30234D',
        outfitType: 'shirt',
        hasMoustache: false,
        hasNeckerchief: false,
        hasGlasses: false,
        hasBlush: false,
        hasSideBraid: false,
        hasFlower: false,
      };
  }
}

const s = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  characterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headWrapper: {
    position: 'relative',
    alignItems: 'center',
    zIndex: 10,
  },
  beretWrap: {
    position: 'absolute',
    top: -9,
    alignItems: 'center',
    zIndex: 20,
  },
  beretBase: {
    width: 48,
    height: 16,
    borderRadius: 8,
    transform: [{ rotate: '-6deg' }],
  },
  beretTab: {
    width: 4,
    height: 6,
    borderRadius: 2,
    marginTop: -3,
  },
  conductorCapWrap: {
    position: 'absolute',
    top: -10,
    alignItems: 'center',
    zIndex: 20,
  },
  conductorCapCrown: {
    width: 46,
    height: 15,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  conductorCapVisor: {
    width: 42,
    height: 4,
    backgroundColor: '#111',
    borderRadius: 2,
  },
  conductorCapGoldBraid: {
    width: 38,
    height: 2,
    backgroundColor: '#D4AF7C',
    marginTop: -3,
  },
  hairBack: {
    position: 'absolute',
    top: -2,
    width: 46,
    height: 44,
    borderRadius: 23,
    zIndex: 1,
  },
  face: {
    width: 40,
    height: 38,
    borderRadius: 18,
    alignItems: 'center',
    paddingTop: 8,
    zIndex: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  hairFront: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 22,
    height: 10,
    borderTopLeftRadius: 10,
    borderBottomRightRadius: 8,
    zIndex: 15,
  },
  sideBraid: {
    position: 'absolute',
    top: 14,
    right: -4,
    width: 8,
    height: 24,
    borderRadius: 4,
    zIndex: 16,
  },
  flowerPin: {
    position: 'absolute',
    top: 2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#B75D61',
    zIndex: 25,
  },
  eyebrowsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 26,
    marginBottom: 2,
  },
  eyebrow: {
    width: 8,
    height: 2,
    borderRadius: 1,
  },
  eyebrowThinkingLeft: {
    transform: [{ rotate: '-12deg' }],
  },
  eyebrowThinkingRight: {
    transform: [{ rotate: '16deg' }, { translateY: -2 }],
  },
  eyesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 24,
    alignItems: 'center',
    height: 8,
  },
  eyeOuter: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  eyePupil: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#261C14',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    padding: 0.8,
  },
  catchlight: {
    width: 1.5,
    height: 1.5,
    borderRadius: 0.75,
    backgroundColor: '#FFF',
  },
  happyEyeArc: {
    width: 8,
    height: 5,
    borderTopWidth: 2,
    borderRadius: 4,
  },
  glassesWrap: {
    position: 'absolute',
    top: 10,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 20,
  },
  glassesFrame: {
    width: 11,
    height: 8,
    borderRadius: 2,
    borderWidth: 1.2,
    borderColor: '#D4AF7C',
  },
  glassesBridge: {
    width: 4,
    height: 1,
    backgroundColor: '#D4AF7C',
  },
  blushRow: {
    position: 'absolute',
    top: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 32,
  },
  blushCircle: {
    width: 6,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#F7A8B8',
    opacity: 0.6,
  },
  moustacheWrap: {
    position: 'absolute',
    top: 22,
    flexDirection: 'row',
    zIndex: 10,
  },
  moustacheLeft: {
    width: 8,
    height: 4,
    borderBottomLeftRadius: 6,
    borderTopRightRadius: 2,
    transform: [{ rotate: '-18deg' }],
  },
  moustacheRight: {
    width: 8,
    height: 4,
    borderBottomRightRadius: 6,
    borderTopLeftRadius: 2,
    transform: [{ rotate: '18deg' }],
  },
  mouth: {
    marginTop: 4,
    borderRadius: 2,
  },
  mouthNeutral: {
    width: 7,
    height: 2,
    backgroundColor: '#A05C5C',
  },
  mouthGentleSmile: {
    width: 9,
    height: 4,
    borderBottomWidth: 2,
    borderColor: '#A05C5C',
    borderRadius: 4,
  },
  mouthBigSmile: {
    width: 11,
    height: 6,
    backgroundColor: '#A03030',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  mouthPucker: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#A05C5C',
  },
  torsoWrapper: {
    marginTop: -4,
    flexDirection: 'row',
    alignItems: 'flex-start',
    zIndex: 2,
  },
  chest: {
    width: 34,
    height: 24,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    alignItems: 'center',
    paddingTop: 3,
    overflow: 'hidden',
  },
  stripesCol: {
    width: '100%',
    gap: 4,
    marginTop: 2,
  },
  stripeLine: {
    width: '100%',
    height: 2,
    backgroundColor: '#2A3C6B',
  },
  uniformCol: {
    gap: 4,
    alignItems: 'center',
    marginTop: 2,
  },
  brassButton: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#D4AF7C',
  },
  neckerchief: {
    position: 'absolute',
    top: 0,
    width: 12,
    height: 6,
    backgroundColor: '#B75D61',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  armLeft: {
    width: 8,
    height: 20,
    borderRadius: 4,
    marginRight: -2,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 1,
  },
  armRight: {
    width: 8,
    height: 20,
    borderRadius: 4,
    marginLeft: -2,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 1,
  },
  hand: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
