// Lottie-powered articulated Room pets (puppy, kitty, bunny, chicken, black raven)
// layered with calm Reanimated rug wandering, sleep Zzz, and interactive Tamagotchi reaction bursts.
import React, { useEffect, useRef } from 'react';
import { Text as RNText, View } from 'react-native';
import LottieView from 'lottie-react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { PetType } from '../lib/types';
import { PetReaction } from '../lib/store/pet';

export const PET_OPTIONS: { id: PetType; label: string; note: string }[] = [
  { id: 'puppy', label: 'Puppy', note: 'Warm wag' },
  { id: 'kitty', label: 'Kitty', note: 'Tail sway' },
  { id: 'bunny', label: 'Bunny', note: 'Ear twitch' },
  { id: 'chicken', label: 'Chicken', note: 'Head bob' },
  { id: 'raven', label: 'Black Raven', note: 'Wing flutter' },
];

const PET_LOTTIE_SOURCE: Record<PetType, any> = {
  puppy: require('../assets/lottie/pet-puppy.json'),
  kitty: require('../assets/lottie/pet-kitty.json'),
  bunny: require('../assets/lottie/pet-bunny.json'),
  chicken: require('../assets/lottie/pet-chicken.json'),
  raven: require('../assets/lottie/pet-raven.json'),
};

interface PetProps {
  pet: PetType;
  size?: number;
  completion?: number;
  animate?: boolean;
  reduceMotion?: boolean;
  sleeping?: boolean;
  wander?: boolean;
  reaction?: PetReaction;
  reactionKey?: number;
}

export function RoomPet({
  pet,
  size = 56,
  animate = true,
  reduceMotion = false,
  sleeping = false,
  wander = false,
  reaction = 'idle',
  reactionKey = 0,
}: PetProps) {
  const lottieRef = useRef<LottieView>(null);
  const wanderX = useSharedValue(0);
  const zFloat = useSharedValue(0);
  const pop = useSharedValue(0);
  const fx = useSharedValue(0);

  const shouldAnimate = animate && !reduceMotion;

  // Control Lottie playback explicitly when switching pet, animate, or reduceMotion
  useEffect(() => {
    const ctrl = lottieRef.current;
    if (!ctrl) return;
    if (shouldAnimate) {
      ctrl.play();
    } else {
      ctrl.reset();
    }
  }, [pet, shouldAnimate, sleeping]);

  // Outer motion: gentle rug wander + sleep Zzz float
  useEffect(() => {
    if (!shouldAnimate) {
      cancelAnimation(wanderX);
      cancelAnimation(zFloat);
      wanderX.value = 0;
      zFloat.value = 0;
      return;
    }

    const ease = Easing.inOut(Easing.sin);

    if (sleeping) {
      cancelAnimation(wanderX);
      wanderX.value = withTiming(0, { duration: 400 });
      zFloat.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }), -1, false);
      return () => {
        cancelAnimation(zFloat);
      };
    }

    zFloat.value = 0;

    if (wander) {
      wanderX.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 3600, easing: ease }),
          withDelay(900, withTiming(-1, { duration: 4200, easing: ease })),
          withDelay(800, withTiming(0, { duration: 2600, easing: ease }))
        ),
        -1,
        false
      );
    } else {
      wanderX.value = withTiming(0, { duration: 250 });
    }

    return () => {
      cancelAnimation(wanderX);
      cancelAnimation(zFloat);
    };
  }, [shouldAnimate, sleeping, wander, wanderX, zFloat]);

  // Interactive reaction burst when user feeds, pets, plays, or completes a task
  useEffect(() => {
    if (!reactionKey || reaction === 'idle' || reaction === 'sleep' || !shouldAnimate) return;
    fx.value = 0;
    fx.value = withTiming(1, { duration: 1450, easing: Easing.out(Easing.cubic) });

    if (reaction === 'play') {
      pop.value = withSequence(
        withTiming(1, { duration: 210, easing: Easing.out(Easing.cubic) }),
        withTiming(-0.75, { duration: 240, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.6, { duration: 210, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 220, easing: Easing.out(Easing.cubic) })
      );
    } else {
      pop.value = withSequence(
        withTiming(1, { duration: 240, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 280, easing: Easing.inOut(Easing.sin) })
      );
    }
  }, [fx, pop, reaction, reactionKey, shouldAnimate]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: wanderX.value * (size * 0.22) }],
  }));

  const reactionStyle = useAnimatedStyle(() => {
    const hop = reaction === 'play' ? -Math.abs(pop.value) * (size * 0.14) : -pop.value * (size * 0.1);
    const sway = reaction === 'play' ? pop.value * 8 : reaction === 'pet' ? pop.value * 5 : 0;
    return {
      transform: [{ translateY: hop }, { rotate: `${sway}deg` }],
      opacity: sleeping ? 0.86 : 1,
    };
  });

  const fxStyle = useAnimatedStyle(() => ({
    opacity: fx.value > 0 && fx.value < 0.98 ? 1 - Math.pow(fx.value, 1.8) : 0,
    transform: [{ translateY: -fx.value * (size * 0.45) }],
  }));

  const sleepStyle = useAnimatedStyle(() => ({
    opacity: sleeping ? (zFloat.value < 0.85 ? 0.92 : (1 - zFloat.value) * 6) : 0,
    transform: [
      { translateY: -zFloat.value * (size * 0.36) },
      { translateX: zFloat.value * (size * 0.14) },
    ],
  }));

  return (
    <Animated.View
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, containerStyle]}
      pointerEvents="none"
    >
      {/* Sleep Zzz floating indicator */}
      {sleeping && (
        <Animated.View style={[{ position: 'absolute', top: -size * 0.08, right: -size * 0.04, zIndex: 5 }, sleepStyle]}>
          <RNText style={{ fontSize: Math.max(9, size * 0.19), color: '#EAE2D2', fontWeight: '700' }}>Zzz</RNText>
        </Animated.View>
      )}

      {/* Care reaction overlay (heart / treat / sparkle) */}
      {reactionKey > 0 && reaction !== 'idle' && reaction !== 'sleep' && (
        <Animated.View style={[{ position: 'absolute', top: -size * 0.06, alignSelf: 'center', zIndex: 6 }, fxStyle]}>
          <RNText style={{ fontSize: Math.max(11, size * 0.25), color: reaction === 'pet' ? '#E87E6B' : '#F4CC72', fontWeight: '700' }}>
            {reaction === 'pet' ? '♥' : reaction === 'feed' ? '•' : '✦'}
          </RNText>
        </Animated.View>
      )}

      {/* Articulated 60fps Lottie vector companion */}
      <Animated.View style={[{ width: size, height: size }, reactionStyle]}>
        <LottieView
          key={pet}
          ref={lottieRef}
          source={PET_LOTTIE_SOURCE[pet]}
          autoPlay={shouldAnimate}
          loop={shouldAnimate}
          speed={sleeping ? 0.32 : 1}
          progress={shouldAnimate ? undefined : 0}
          style={{ width: size, height: size }}
          renderMode="AUTOMATIC"
        />
      </Animated.View>
    </Animated.View>
  );
}
