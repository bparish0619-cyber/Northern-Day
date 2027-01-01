// Front-facing expressive Lottie Room pets (puppy, kitty, bunny, chicken, black raven)
// grounded firmly on the rug with live Tamagotchi emotional states and Disney-crafted
// anticipation/follow-through care reactions (zero ice-sliding!).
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
  { id: 'chicken', label: 'Chicken', note: 'Wing ruffle' },
  { id: 'raven', label: 'Black Raven', note: 'Head tilt' },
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
  /** @deprecated Pets now stay grounded in place with emotional motion instead of sliding. */
  wander?: boolean;
  hunger?: number;
  happiness?: number;
  energy?: number;
  reaction?: PetReaction;
  reactionKey?: number;
}

export function RoomPet({
  pet,
  size = 56,
  animate = true,
  reduceMotion = false,
  sleeping = false,
  hunger = 75,
  happiness = 80,
  energy = 80,
  reaction = 'idle',
  reactionKey = 0,
}: PetProps) {
  const lottieRef = useRef<LottieView>(null);

  // Ambient emotion-driven posture (grounded on the rug — zero sideways sliding)
  const idleY = useSharedValue(0);
  const idleTilt = useSharedValue(0);
  const idleScaleY = useSharedValue(1);
  const idleScaleX = useSharedValue(1);

  // Interactive care reaction layers
  const actY = useSharedValue(0);
  const actTilt = useSharedValue(0);
  const actScaleX = useSharedValue(1);
  const actScaleY = useSharedValue(1);

  // Floating emotion particles (3 staggered arcs for depth)
  const fx1 = useSharedValue(0);
  const fx2 = useSharedValue(0);
  const fx3 = useSharedValue(0);
  const zFloat = useSharedValue(0);
  const needPulse = useSharedValue(0);

  const shouldAnimate = animate && !reduceMotion;
  const isSleepy = sleeping || energy < 28;
  const isHungry = !sleeping && hunger < 38;
  const isJoyful = !sleeping && !isHungry && happiness >= 68;

  // Dynamic Lottie speed reflects genuine energy/mood
  const lottieSpeed = sleeping ? 0.36 : isSleepy ? 0.62 : isJoyful ? 1.16 : 0.96;

  useEffect(() => {
    const ctrl = lottieRef.current;
    if (!ctrl) return;
    if (shouldAnimate) {
      ctrl.play();
    } else {
      ctrl.reset();
    }
  }, [pet, shouldAnimate, sleeping]);

  // Live grounded emotional idle choreography
  useEffect(() => {
    if (!shouldAnimate) {
      cancelAnimation(idleY);
      cancelAnimation(idleTilt);
      cancelAnimation(idleScaleY);
      cancelAnimation(idleScaleX);
      cancelAnimation(zFloat);
      cancelAnimation(needPulse);
      idleY.value = 0;
      idleTilt.value = 0;
      idleScaleY.value = 1;
      idleScaleX.value = 1;
      zFloat.value = 0;
      needPulse.value = 0;
      return;
    }

    const ease = Easing.inOut(Easing.sin);

    if (sleeping) {
      // Relaxed, cozy slow sighing sleep on the rug
      idleY.value = withTiming(size * 0.03, { duration: 420, easing: ease });
      idleTilt.value = withTiming(3.2, { duration: 480, easing: ease });
      idleScaleY.value = withRepeat(
        withSequence(
          withTiming(0.94, { duration: 1900, easing: ease }),
          withTiming(0.975, { duration: 1900, easing: ease })
        ),
        -1,
        false
      );
      idleScaleX.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 1900, easing: ease }),
          withTiming(1.005, { duration: 1900, easing: ease })
        ),
        -1,
        false
      );
      zFloat.value = withRepeat(
        withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }),
        -1,
        false
      );
      needPulse.value = 0;
    } else if (isHungry) {
      // Playful longing head-tilt bob + gentle pulsing amber cue
      zFloat.value = 0;
      idleY.value = withTiming(0, { duration: 300, easing: ease });
      idleScaleX.value = withTiming(1, { duration: 300, easing: ease });
      idleScaleY.value = withTiming(1, { duration: 300, easing: ease });
      idleTilt.value = withRepeat(
        withSequence(
          withTiming(-4.5, { duration: 950, easing: ease }),
          withDelay(450, withTiming(3.5, { duration: 1050, easing: ease })),
          withDelay(600, withTiming(0, { duration: 800, easing: ease }))
        ),
        -1,
        false
      );
      needPulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1200, easing: ease }),
          withTiming(0.3, { duration: 1200, easing: ease })
        ),
        -1,
        false
      );
    } else if (isJoyful) {
      // Alive happy micro-bounce-in-place (feet stay anchored on the rug!)
      zFloat.value = 0;
      needPulse.value = 0;
      idleTilt.value = withRepeat(
        withSequence(
          withTiming(2.2, { duration: 1500, easing: ease }),
          withTiming(-2.2, { duration: 1500, easing: ease })
        ),
        -1,
        false
      );
      idleY.value = withRepeat(
        withSequence(
          withDelay(2100, withTiming(-size * 0.045, { duration: 210, easing: Easing.out(Easing.cubic) })),
          withTiming(0, { duration: 260, easing: Easing.in(Easing.cubic) })
        ),
        -1,
        false
      );
      idleScaleY.value = withRepeat(
        withSequence(
          withDelay(2000, withTiming(0.96, { duration: 100, easing: ease })),
          withTiming(1.04, { duration: 210, easing: Easing.out(Easing.cubic) }),
          withTiming(0.97, { duration: 110, easing: ease }),
          withTiming(1, { duration: 180, easing: ease })
        ),
        -1,
        false
      );
      idleScaleX.value = withRepeat(
        withSequence(
          withDelay(2000, withTiming(1.035, { duration: 100, easing: ease })),
          withTiming(0.97, { duration: 210, easing: Easing.out(Easing.cubic) }),
          withTiming(1.025, { duration: 110, easing: ease }),
          withTiming(1, { duration: 180, easing: ease })
        ),
        -1,
        false
      );
    } else {
      // Calm, attentive breathing facing the user
      zFloat.value = 0;
      needPulse.value = 0;
      idleY.value = withTiming(0, { duration: 280, easing: ease });
      idleScaleX.value = withTiming(1, { duration: 280, easing: ease });
      idleScaleY.value = withTiming(1, { duration: 280, easing: ease });
      idleTilt.value = withRepeat(
        withSequence(
          withTiming(1.8, { duration: 1800, easing: ease }),
          withTiming(-1.8, { duration: 1800, easing: ease })
        ),
        -1,
        false
      );
    }

    return () => {
      cancelAnimation(idleY);
      cancelAnimation(idleTilt);
      cancelAnimation(idleScaleY);
      cancelAnimation(idleScaleX);
      cancelAnimation(zFloat);
      cancelAnimation(needPulse);
    };
  }, [idleScaleX, idleScaleY, idleTilt, idleY, isHungry, isJoyful, needPulse, shouldAnimate, size, sleeping, zFloat]);

  // Interactive Disney-crafted reactions (anticipation → action → squash settle)
  useEffect(() => {
    if (!reactionKey || reaction === 'idle' || reaction === 'sleep' || !shouldAnimate) return;

    // Stagger 3 rising emotion particles
    fx1.value = 0;
    fx2.value = 0;
    fx3.value = 0;
    fx1.value = withTiming(1, { duration: 1250, easing: Easing.out(Easing.cubic) });
    fx2.value = withDelay(110, withTiming(1, { duration: 1350, easing: Easing.out(Easing.cubic) }));
    fx3.value = withDelay(220, withTiming(1, { duration: 1400, easing: Easing.out(Easing.cubic) }));

    const easeOut = Easing.out(Easing.cubic);
    const easeInOut = Easing.inOut(Easing.sin);

    if (reaction === 'play') {
      // Anticipation crouch → energetic arc hop → soft landing squash → happy wiggle settle
      actY.value = withSequence(
        withTiming(size * 0.04, { duration: 90, easing: easeInOut }),
        withTiming(-size * 0.22, { duration: 240, easing: easeOut }),
        withTiming(0, { duration: 220, easing: Easing.in(Easing.cubic) }),
        withTiming(-size * 0.1, { duration: 170, easing: easeOut }),
        withTiming(0, { duration: 180, easing: easeInOut })
      );
      actScaleY.value = withSequence(
        withTiming(0.88, { duration: 90, easing: easeInOut }),
        withTiming(1.12, { duration: 200, easing: easeOut }),
        withTiming(0.92, { duration: 140, easing: easeInOut }),
        withTiming(1.05, { duration: 160, easing: easeOut }),
        withTiming(1, { duration: 180, easing: easeInOut })
      );
      actScaleX.value = withSequence(
        withTiming(1.1, { duration: 90, easing: easeInOut }),
        withTiming(0.92, { duration: 200, easing: easeOut }),
        withTiming(1.07, { duration: 140, easing: easeInOut }),
        withTiming(0.97, { duration: 160, easing: easeOut }),
        withTiming(1, { duration: 180, easing: easeInOut })
      );
      actTilt.value = withSequence(
        withTiming(-8, { duration: 180, easing: easeOut }),
        withTiming(9, { duration: 220, easing: easeInOut }),
        withTiming(-5, { duration: 180, easing: easeInOut }),
        withTiming(0, { duration: 180, easing: easeOut })
      );
    } else if (reaction === 'feed') {
      // 3 cute rhythmic nibble dips toward the rug
      actY.value = withSequence(
        withTiming(size * 0.05, { duration: 130, easing: easeOut }),
        withTiming(0, { duration: 130, easing: easeInOut }),
        withTiming(size * 0.05, { duration: 130, easing: easeOut }),
        withTiming(0, { duration: 130, easing: easeInOut }),
        withTiming(size * 0.04, { duration: 130, easing: easeOut }),
        withTiming(0, { duration: 160, easing: easeInOut })
      );
      actScaleY.value = withSequence(
        withTiming(0.93, { duration: 130, easing: easeOut }),
        withTiming(1.02, { duration: 130, easing: easeInOut }),
        withTiming(0.93, { duration: 130, easing: easeOut }),
        withTiming(1.02, { duration: 130, easing: easeInOut }),
        withTiming(1, { duration: 160, easing: easeInOut })
      );
      actScaleX.value = withSequence(
        withTiming(1.06, { duration: 130, easing: easeOut }),
        withTiming(0.99, { duration: 130, easing: easeInOut }),
        withTiming(1.06, { duration: 130, easing: easeOut }),
        withTiming(1, { duration: 160, easing: easeInOut })
      );
      actTilt.value = withSequence(
        withTiming(-3, { duration: 220, easing: easeInOut }),
        withTiming(3, { duration: 220, easing: easeInOut }),
        withTiming(0, { duration: 180, easing: easeOut })
      );
    } else {
      // 'pet': affectionate nuzzle leaning into the user's hand + gentle rise
      actTilt.value = withSequence(
        withTiming(9, { duration: 200, easing: easeOut }),
        withTiming(-9, { duration: 280, easing: easeInOut }),
        withTiming(6, { duration: 240, easing: easeInOut }),
        withTiming(0, { duration: 220, easing: easeOut })
      );
      actY.value = withSequence(
        withTiming(-size * 0.06, { duration: 210, easing: easeOut }),
        withTiming(0, { duration: 240, easing: easeInOut }),
        withTiming(-size * 0.03, { duration: 190, easing: easeOut }),
        withTiming(0, { duration: 210, easing: easeInOut })
      );
      actScaleX.value = withSequence(
        withTiming(1.04, { duration: 180, easing: easeOut }),
        withTiming(1, { duration: 260, easing: easeInOut })
      );
      actScaleY.value = withSequence(
        withTiming(0.97, { duration: 180, easing: easeOut }),
        withTiming(1, { duration: 260, easing: easeInOut })
      );
    }
  }, [actScaleX, actScaleY, actTilt, actY, fx1, fx2, fx3, reaction, reactionKey, shouldAnimate, size]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: idleY.value + actY.value },
      { rotate: `${idleTilt.value + actTilt.value}deg` },
      { scaleX: idleScaleX.value * actScaleX.value },
      { scaleY: idleScaleY.value * actScaleY.value },
    ],
    opacity: sleeping ? 0.9 : 1,
  }));

  const fxStyle1 = useAnimatedStyle(() => ({
    opacity: fx1.value > 0 && fx1.value < 0.98 ? 1 - Math.pow(fx1.value, 1.8) : 0,
    transform: [
      { translateY: -fx1.value * (size * 0.5) },
      { translateX: -Math.sin(fx1.value * Math.PI) * (size * 0.14) },
      { scale: 0.75 + fx1.value * 0.35 },
    ],
  }));

  const fxStyle2 = useAnimatedStyle(() => ({
    opacity: fx2.value > 0 && fx2.value < 0.98 ? 1 - Math.pow(fx2.value, 1.8) : 0,
    transform: [
      { translateY: -fx2.value * (size * 0.58) },
      { translateX: Math.sin(fx2.value * Math.PI) * (size * 0.16) },
      { scale: 0.65 + fx2.value * 0.35 },
    ],
  }));

  const fxStyle3 = useAnimatedStyle(() => ({
    opacity: fx3.value > 0 && fx3.value < 0.98 ? 1 - Math.pow(fx3.value, 1.8) : 0,
    transform: [
      { translateY: -fx3.value * (size * 0.44) },
      { translateX: -size * 0.16 - fx3.value * (size * 0.08) },
      { scale: 0.6 + fx3.value * 0.3 },
    ],
  }));

  const sleepStyle = useAnimatedStyle(() => ({
    opacity: sleeping ? (zFloat.value < 0.85 ? 0.92 : (1 - zFloat.value) * 6) : 0,
    transform: [
      { translateY: -zFloat.value * (size * 0.38) },
      { translateX: zFloat.value * (size * 0.14) },
    ],
  }));

  const hungryStyle = useAnimatedStyle(() => ({
    opacity: isHungry ? needPulse.value : 0,
    transform: [{ translateY: -needPulse.value * (size * 0.06) }],
  }));

  const fxGlyph = reaction === 'pet' ? '♥' : reaction === 'feed' ? '●' : '✦';
  const fxColor = reaction === 'pet' ? '#E87E6B' : reaction === 'feed' ? '#F2BA59' : '#F6DA7B';

  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      pointerEvents="none"
    >
      {/* Sleep Zzz floating indicator */}
      {sleeping && (
        <Animated.View style={[{ position: 'absolute', top: -size * 0.06, right: 0, zIndex: 6 }, sleepStyle]}>
          <RNText style={{ fontSize: Math.max(10, size * 0.18), color: '#EAE2D2', fontWeight: '700' }}>Zzz</RNText>
        </Animated.View>
      )}

      {/* Subtle hungry cue dot (non-guilty, calm) */}
      {isHungry && !sleeping && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: size * 0.04,
              right: size * 0.06,
              width: Math.max(14, size * 0.22),
              height: Math.max(14, size * 0.22),
              borderRadius: 99,
              backgroundColor: 'rgba(244, 238, 226, 0.92)',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 5,
            },
            hungryStyle,
          ]}
        >
          <RNText style={{ fontSize: Math.max(8, size * 0.13), color: '#B86E2E', fontWeight: '700' }}>•</RNText>
        </Animated.View>
      )}

      {/* 3 staggered floating care reaction particles */}
      {reactionKey > 0 && reaction !== 'idle' && reaction !== 'sleep' && (
        <>
          <Animated.View style={[{ position: 'absolute', top: size * 0.02, alignSelf: 'center', zIndex: 7 }, fxStyle1]}>
            <RNText style={{ fontSize: Math.max(11, size * 0.22), color: fxColor, fontWeight: '700' }}>{fxGlyph}</RNText>
          </Animated.View>
          <Animated.View style={[{ position: 'absolute', top: size * 0.06, left: size * 0.56, zIndex: 7 }, fxStyle2]}>
            <RNText style={{ fontSize: Math.max(9, size * 0.17), color: fxColor, fontWeight: '700' }}>{fxGlyph}</RNText>
          </Animated.View>
          <Animated.View style={[{ position: 'absolute', top: size * 0.08, left: size * 0.36, zIndex: 7 }, fxStyle3]}>
            <RNText style={{ fontSize: Math.max(8, size * 0.15), color: fxColor, fontWeight: '700' }}>{fxGlyph}</RNText>
          </Animated.View>
        </>
      )}

      {/* Grounded front-facing 60fps Lottie companion */}
      <Animated.View style={[{ width: size, height: size }, bodyStyle]}>
        <LottieView
          key={pet}
          ref={lottieRef}
          source={PET_LOTTIE_SOURCE[pet]}
          autoPlay={shouldAnimate}
          loop={shouldAnimate}
          speed={lottieSpeed}
          progress={shouldAnimate ? undefined : 0}
          style={{ width: size, height: size }}
          renderMode="AUTOMATIC"
        />
      </Animated.View>
    </View>
  );
}
