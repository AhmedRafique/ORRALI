import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { CompanionPose } from './companionIllustrations';
import { useMotion } from '../animation/AnimationContext';

interface Props {
  characterId: string;
  pose?: CompanionPose;
  size?: 'small' | 'medium' | 'large';
  reducedMotion?: boolean;
}

interface CharacterStyleProfile {
  skin: string;
  hair: string;
  clothing: string;
  accent: string;
  headwear?: 'beret' | 'conductor_cap' | 'alpine_hat' | 'bandana' | 'none';
  hasGlasses?: boolean;
}

const CHARACTER_STYLES: Record<string, CharacterStyleProfile> = {
  pierre: {
    skin: '#FAD2B0',
    hair: '#2D1E18',
    clothing: '#1B1536', // Parisian navy
    accent: '#B75D61',   // French wine red
    headwear: 'beret',
    hasGlasses: true,
  },
  claire: {
    skin: '#F7CDB0',
    hair: '#422B1E',
    clothing: '#3A284C', // Station conductor purple
    accent: '#D4AF7C',   // Gold trim
    headwear: 'conductor_cap',
    hasGlasses: false,
  },
  julia: {
    skin: '#FDE1CA',
    hair: '#D4A24E',   // Bavarian blonde
    clothing: '#2D5B42', // Alpine forest green
    accent: '#F2D3A0',
    headwear: 'alpine_hat',
    hasGlasses: false,
  },
  hans: {
    skin: '#FAD2B0',
    hair: '#4A423D',
    clothing: '#212028', // Charcoal ICE conductor
    accent: '#A4292E',
    headwear: 'conductor_cap',
    hasGlasses: true,
  },
  mateo: {
    skin: '#E8B98D',   // Castilian sun-kissed
    hair: '#1E1712',
    clothing: '#BD5B38', // Terracotta orange
    accent: '#F4CA64',
    headwear: 'bandana',
    hasGlasses: false,
  },
  lucia: {
    skin: '#E2B285',
    hair: '#1B140F',
    clothing: '#1C4A42', // Madrid boutique emerald
    accent: '#D4AF7C',
    headwear: 'none',
    hasGlasses: false,
  },
  adam: {
    skin: '#E8C2A0',
    hair: '#3A3845',
    clothing: '#1B2A4A',
    accent: '#D4AF7C',
    headwear: 'none',
    hasGlasses: false,
  },
  nora: {
    skin: '#F5C8A5',
    hair: '#4A2A1A',
    clothing: '#2C1E4A',
    accent: '#E0A83B',
    headwear: 'none',
    hasGlasses: false,
  },
  mona: {
    skin: '#EAC0A0',
    hair: '#2D1E18',
    clothing: '#1E3B33',
    accent: '#78C494',
    headwear: 'none',
    hasGlasses: true,
  },
  lina: {
    skin: '#FCD7B8',
    hair: '#5C3828',
    clothing: '#C44B68',
    accent: '#F5B800',
    headwear: 'none',
    hasGlasses: false,
  },
  yaz: {
    skin: '#E2B285',
    hair: '#231815',
    clothing: '#2B6CB0',
    accent: '#E2E8F0',
    headwear: 'conductor_cap',
    hasGlasses: false,
  },
  sami: {
    skin: '#D9A477',
    hair: '#1B140F',
    clothing: '#3A3A3C',
    accent: '#30D158',
    headwear: 'none',
    hasGlasses: false,
  },
  hana: {
    skin: '#EAD1BC',
    hair: '#BDC3C7',
    clothing: '#5C4033',
    accent: '#D2B48C',
    headwear: 'none',
    hasGlasses: true,
  },
  zaki: {
    skin: '#D4AA85',
    hair: '#E0E0E0',
    clothing: '#2C3E50',
    accent: '#BDC3C7',
    headwear: 'beret',
    hasGlasses: true,
  },
};

export default function IllustratedCharacter({
  characterId = 'pierre',
  pose = 'presenting',
  size = 'medium',
  reducedMotion,
}: Props) {
  const motion = useMotion();
  const isReduced = reducedMotion ?? motion?.reducedMotion ?? false;

  const blinkAnim = useRef(new Animated.Value(0)).current;
  const mouthTalkAnim = useRef(new Animated.Value(0)).current;
  const bobAnim = useRef(new Animated.Value(0)).current;

  // 1. Natural Eye Blink Loop (Suppressed in Reduced Motion)
  useEffect(() => {
    if (isReduced) {
      blinkAnim.setValue(0);
      return;
    }
    let timer: NodeJS.Timeout;
    const scheduleBlink = () => {
      timer = setTimeout(() => {
        Animated.sequence([
          Animated.timing(blinkAnim, { toValue: 1, duration: 60, useNativeDriver: true }),
          Animated.timing(blinkAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
        ]).start(() => scheduleBlink());
      }, 3000 + Math.random() * 1500);
    };
    scheduleBlink();
    return () => clearTimeout(timer);
  }, [blinkAnim, isReduced]);

  // 2. Idle Breathing / Bob Loop (Suppressed in Reduced Motion)
  useEffect(() => {
    if (isReduced) {
      bobAnim.setValue(0);
      return;
    }
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: -3,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    bobLoop.start();
    return () => bobLoop.stop();
  }, [bobAnim, isReduced]);

  // 3. Mouth Movement on Speaking (Suppressed in Reduced Motion)
  useEffect(() => {
    if (isReduced) {
      mouthTalkAnim.setValue(0);
      return;
    }
    if (pose === 'speaking') {
      const talkLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(mouthTalkAnim, { toValue: 1, duration: 160, useNativeDriver: true }),
          Animated.timing(mouthTalkAnim, { toValue: 0, duration: 160, useNativeDriver: true }),
        ])
      );
      talkLoop.start();
      return () => talkLoop.stop();
    } else {
      mouthTalkAnim.setValue(0);
    }
  }, [pose, mouthTalkAnim, isReduced]);

  const profile = CHARACTER_STYLES[characterId.toLowerCase()] ?? CHARACTER_STYLES.pierre;

  // Dimensions based on size preset
  const dim = size === 'small' ? 52 : size === 'large' ? 96 : 74;

  const mouthScaleY = mouthTalkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.2],
  });

  const eyeScaleY = blinkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.15],
  });

  const isCelebrating = pose === 'celebrating';
  const isThinking = pose === 'thinking';

  return (
    <Animated.View
      style={[
        s.container,
        {
          width: dim,
          height: dim,
          transform: [{ translateY: bobAnim }],
        },
      ]}
    >
      {/* Background Avatar Halo / Circle */}
      <View style={[s.halo, { width: dim, height: dim, borderRadius: dim / 2 }]}>
        {/* Torso & Upper Garment */}
        <View
          style={[
            s.torso,
            {
              backgroundColor: profile.clothing,
              width: dim * 0.76,
              height: dim * 0.42,
              bottom: 0,
              borderTopLeftRadius: dim * 0.35,
              borderTopRightRadius: dim * 0.35,
            },
          ]}
        >
          {/* Collar / Scarf Accent */}
          <View
            style={[
              s.collar,
              {
                backgroundColor: profile.accent,
                width: dim * 0.28,
                height: dim * 0.12,
                borderRadius: dim * 0.06,
              },
            ]}
          />
        </View>

        {/* Head */}
        <View
          style={[
            s.head,
            {
              backgroundColor: profile.skin,
              width: dim * 0.52,
              height: dim * 0.54,
              borderRadius: dim * 0.26,
              top: dim * 0.16,
            },
          ]}
        >
          {/* Hair Base */}
          <View
            style={[
              s.hairTop,
              {
                backgroundColor: profile.hair,
                width: dim * 0.54,
                height: dim * 0.22,
                borderTopLeftRadius: dim * 0.26,
                borderTopRightRadius: dim * 0.26,
              },
            ]}
          />

          {/* Cultural Headwear */}
          {profile.headwear === 'beret' && (
            <View style={s.beretContainer}>
              <View
                style={[
                  s.beretPuff,
                  {
                    backgroundColor: profile.clothing,
                    width: dim * 0.62,
                    height: dim * 0.2,
                    borderRadius: dim * 0.1,
                  },
                ]}
              />
              <View style={[s.beretTab, { backgroundColor: profile.accent }]} />
            </View>
          )}

          {profile.headwear === 'conductor_cap' && (
            <View style={s.capContainer}>
              <View
                style={[
                  s.capBase,
                  {
                    backgroundColor: profile.clothing,
                    width: dim * 0.56,
                    height: dim * 0.16,
                  },
                ]}
              />
              <View style={[s.capVisor, { backgroundColor: '#111' }]} />
              <View style={[s.capBadge, { backgroundColor: profile.accent }]} />
            </View>
          )}

          {profile.headwear === 'alpine_hat' && (
            <View style={s.alpineContainer}>
              <View
                style={[
                  s.alpineCrown,
                  {
                    backgroundColor: profile.clothing,
                    width: dim * 0.54,
                    height: dim * 0.2,
                  },
                ]}
              />
              <View style={[s.feather, { backgroundColor: '#E53E3E' }]} />
            </View>
          )}

          {profile.headwear === 'bandana' && (
            <View
              style={[
                s.bandana,
                {
                  backgroundColor: profile.clothing,
                  width: dim * 0.54,
                  height: dim * 0.1,
                },
              ]}
            />
          )}

          {/* Eyebrows */}
          <View style={[s.eyebrowsRow, { width: dim * 0.32, top: dim * 0.2 }]}>
            <View
              style={[
                s.eyebrow,
                { backgroundColor: profile.hair },
                isThinking && { transform: [{ rotate: '-15deg' }] },
              ]}
            />
            <View
              style={[
                s.eyebrow,
                { backgroundColor: profile.hair },
                isThinking && { transform: [{ rotate: '15deg' }, { translateY: -1 }] },
              ]}
            />
          </View>

          {/* Eyes with Blinking and Catchlights */}
          <Animated.View
            style={[
              s.eyesRow,
              {
                width: dim * 0.32,
                top: dim * 0.24,
                transform: [{ scaleY: eyeScaleY }],
              },
            ]}
          >
            {isCelebrating ? (
              <>
                <Text style={s.happyEye}>^</Text>
                <Text style={s.happyEye}>^</Text>
              </>
            ) : (
              <>
                <View style={s.eye}>
                  <View style={s.pupil}>
                    <View style={s.catchlight} />
                  </View>
                </View>
                <View style={s.eye}>
                  <View style={s.pupil}>
                    <View style={s.catchlight} />
                  </View>
                </View>
              </>
            )}
          </Animated.View>

          {/* Glasses for Pierre / Hans */}
          {profile.hasGlasses && (
            <View style={[s.glassesRow, { width: dim * 0.38, top: dim * 0.22 }]}>
              <View style={s.glassFrame} />
              <View style={s.glassBridge} />
              <View style={s.glassFrame} />
            </View>
          )}

          {/* Blushing Cheeks */}
          <View style={[s.blushRow, { width: dim * 0.42, top: dim * 0.34 }]}>
            <View style={s.blush} />
            <View style={s.blush} />
          </View>

          {/* Animated Mouth */}
          <Animated.View
            style={[
              s.mouth,
              {
                top: dim * 0.38,
                transform: [{ scaleY: mouthScaleY }],
                backgroundColor: isCelebrating ? '#B75D61' : '#33221A',
                height: isCelebrating ? 6 : 3,
                borderRadius: isCelebrating ? 4 : 2,
              },
            ]}
          />
        </View>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  halo: {
    backgroundColor: '#F5F2F9',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: '#E8E1F0',
  },
  torso: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-start',
    zIndex: 1,
  },
  collar: {
    marginTop: 2,
  },
  head: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 2,
  },
  hairTop: {
    position: 'absolute',
    top: -2,
    zIndex: 3,
  },
  beretContainer: {
    position: 'absolute',
    top: -10,
    alignItems: 'center',
    zIndex: 5,
    transform: [{ rotate: '-8deg' }],
  },
  beretPuff: {},
  beretTab: {
    position: 'absolute',
    top: -3,
    width: 3,
    height: 5,
    borderRadius: 1.5,
  },
  capContainer: {
    position: 'absolute',
    top: -8,
    alignItems: 'center',
    zIndex: 5,
  },
  capBase: {
    borderRadius: 4,
  },
  capVisor: {
    width: '110%',
    height: 4,
    borderRadius: 2,
  },
  capBadge: {
    position: 'absolute',
    top: 2,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  alpineContainer: {
    position: 'absolute',
    top: -9,
    alignItems: 'center',
    zIndex: 5,
  },
  alpineCrown: {
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  feather: {
    position: 'absolute',
    top: -4,
    right: 4,
    width: 3,
    height: 8,
    borderRadius: 2,
    transform: [{ rotate: '25deg' }],
  },
  bandana: {
    position: 'absolute',
    top: 0,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    zIndex: 5,
  },
  eyebrowsRow: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 6,
  },
  eyebrow: {
    width: 7,
    height: 2,
    borderRadius: 1,
  },
  eyesRow: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 6,
  },
  eye: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pupil: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#1E1712',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    padding: 0.5,
  },
  catchlight: {
    width: 1.5,
    height: 1.5,
    borderRadius: 0.75,
    backgroundColor: '#FFFFFF',
  },
  happyEye: {
    fontSize: 10,
    fontWeight: '900',
    color: '#1E1712',
    lineHeight: 10,
  },
  glassesRow: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 7,
  },
  glassFrame: {
    width: 11,
    height: 9,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: '#D4AF7C',
  },
  glassBridge: {
    flex: 1,
    height: 1.5,
    backgroundColor: '#D4AF7C',
  },
  blushRow: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 6,
  },
  blush: {
    width: 6,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(235, 94, 85, 0.45)',
  },
  mouth: {
    position: 'absolute',
    width: 8,
    alignSelf: 'center',
    zIndex: 6,
  },
});
