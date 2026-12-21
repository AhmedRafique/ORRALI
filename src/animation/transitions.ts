import { Animated, Easing } from 'react-native';
import { ANIMATION_DURATIONS, ANIMATION_SPRINGS } from './types';

/**
 * Creates a fade-in animation, respecting reduced-motion preferences.
 */
export function createFadeAnimation(
  value: Animated.Value,
  toValue: number,
  options?: { duration?: number; reducedMotion?: boolean },
): Animated.CompositeAnimation {
  const duration = options?.reducedMotion
    ? 0
    : (options?.duration ?? ANIMATION_DURATIONS.standard);

  return Animated.timing(value, {
    toValue,
    duration,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
}

/**
 * Creates a slide-up entrance animation.
 */
export function createSlideUpAnimation(
  value: Animated.Value,
  toValue: number,
  options?: { duration?: number; reducedMotion?: boolean },
): Animated.CompositeAnimation {
  const duration = options?.reducedMotion
    ? 0
    : (options?.duration ?? ANIMATION_DURATIONS.standard);

  return Animated.timing(value, {
    toValue,
    duration,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
}

/**
 * Creates a spring bounce animation for interaction feedback.
 */
export function createSpringScale(
  value: Animated.Value,
  toValue: number,
  options?: { reducedMotion?: boolean; bouncy?: boolean },
): Animated.CompositeAnimation {
  if (options?.reducedMotion) {
    return Animated.timing(value, {
      toValue,
      duration: 0,
      useNativeDriver: true,
    });
  }

  const spring = options?.bouncy ? ANIMATION_SPRINGS.bouncy : ANIMATION_SPRINGS.snappy;
  return Animated.spring(value, {
    toValue,
    tension: spring.tension,
    friction: spring.friction,
    useNativeDriver: true,
  });
}

/**
 * Creates a standard screen or exercise phase entrance transition (fade + translateY).
 */
export function createPhaseEntrance(
  opacity: Animated.Value,
  translateY: Animated.Value,
  options?: { reducedMotion?: boolean; offset?: number },
): Animated.CompositeAnimation {
  const reduced = options?.reducedMotion ?? false;
  const offset = options?.offset ?? 12;

  if (reduced) {
    opacity.setValue(1);
    translateY.setValue(0);
    return Animated.timing(opacity, {
      toValue: 1,
      duration: 0,
      useNativeDriver: true,
    });
  }

  opacity.setValue(0);
  translateY.setValue(offset);

  return Animated.parallel([
    Animated.timing(opacity, {
      toValue: 1,
      duration: ANIMATION_DURATIONS.standard,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }),
    Animated.timing(translateY, {
      toValue: 0,
      duration: ANIMATION_DURATIONS.standard,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }),
  ]);
}
