// Front-facing expressive Lottie Room pets (puppy, kitty, bunny, chicken, black raven)
// grounded firmly on the rug with live Tamagotchi emotional states, organic autonomous
// micro-behaviors, tangible animated care props, floating whispers, and Bond Level flair.
import React, { useEffect, useRef, useState } from 'react';
import { Text as RNText, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';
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
import { PetType, WeatherCondition } from '../lib/types';
import { PetReaction, petReactionWhisper } from '../lib/store/pet';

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
  weatherCondition?: WeatherCondition | null;
  bondLevel?: number;
  petName?: string;
  showWhispers?: boolean;
}

type ThoughtCue = { glyph: string; color: string; bg: string } | null;

function weatherThought(weather?: WeatherCondition | null): ThoughtCue {
  if (!weather) return { glyph: '✦', color: '#8C6E3B', bg: 'rgba(250, 244, 232, 0.94)' };
  switch (weather) {
    case 'rain':
      return { glyph: '☂', color: '#456D96', bg: 'rgba(240, 246, 252, 0.94)' };
    case 'snow':
      return { glyph: '❄', color: '#4E7AA8', bg: 'rgba(242, 247, 254, 0.94)' };
    case 'storm':
      return { glyph: '⚡', color: '#A87424', bg: 'rgba(253, 246, 230, 0.94)' };
    case 'clear':
      return { glyph: '☀', color: '#B57B24', bg: 'rgba(255, 248, 232, 0.94)' };
    default:
      return { glyph: '☁', color: '#5F7182', bg: 'rgba(244, 246, 248, 0.94)' };
  }
}

export function RoomPet({
  pet,
  size = 56,
  completion = 0,
  animate = true,
  reduceMotion = false,
  sleeping = false,
  hunger = 75,
  happiness = 80,
  energy = 80,
  reaction = 'idle',
  reactionKey = 0,
  weatherCondition = null,
  bondLevel = 1,
  petName = '',
  showWhispers = false,
}: PetProps) {
  const lottieRef = useRef<LottieView>(null);
  const [whisperText, setWhisperText] = useState('');
  const [thoughtCue, setThoughtCue] = useState<ThoughtCue>(null);
  const [activeProp, setActiveProp] = useState<'none' | 'bowl' | 'toy' | 'aura'>('none');

  // Ambient emotion-driven posture (grounded on the rug — zero sideways sliding)
  const idleY = useSharedValue(0);
  const idleTilt = useSharedValue(0);
  const idleScaleY = useSharedValue(1);
  const idleScaleX = useSharedValue(1);

  // Interactive care reaction + organic autonomous micro-behavior layers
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
  const thoughtAnim = useSharedValue(0);
  const propAnim = useSharedValue(0);
  const toyBounce = useSharedValue(0);
  const whisperAnim = useSharedValue(0);
  const bondGlow = useSharedValue(0);

  const shouldAnimate = animate && !reduceMotion;
  const isSleepy = sleeping || energy < 32;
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

  // Bond Level 2+ subtle ambient shimmer (only in main interactive Room)
  useEffect(() => {
    if (!shouldAnimate || !showWhispers || bondLevel < 2) {
      cancelAnimation(bondGlow);
      bondGlow.value = 0;
      return;
    }
    bondGlow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.35, { duration: 2400, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    return () => cancelAnimation(bondGlow);
  }, [bondGlow, bondLevel, shouldAnimate, showWhispers]);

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
          withTiming(0.35, { duration: 1200, easing: ease })
        ),
        -1,
        false
      );
    } else if (isJoyful) {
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

  // Organic autonomous micro-behaviors (curious head tilt, happy stretch-hop, weather glance, yawn)
  // Only active in the main interactive Room (never inside small thumbnails or picker cards).
  useEffect(() => {
    if (!shouldAnimate || !showWhispers || sleeping) {
      setThoughtCue(null);
      return;
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    let clearThoughtTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleNext = () => {
      const waitMs = 6200 + Math.round(Math.random() * 4800);
      timer = setTimeout(() => {
        const easeOut = Easing.out(Easing.cubic);
        const easeInOut = Easing.inOut(Easing.sin);
        const roll = Math.random();

        if (isHungry) {
          // Gentle tummy-rumble wiggle + treat cue
          setThoughtCue({ glyph: '●', color: '#B86E2E', bg: 'rgba(255, 247, 232, 0.94)' });
          actTilt.value = withSequence(
            withTiming(-7, { duration: 220, easing: easeOut }),
            withTiming(6, { duration: 260, easing: easeInOut }),
            withTiming(0, { duration: 240, easing: easeOut })
          );
        } else if (isSleepy) {
          // Cozy sleepy yawn squash
          setThoughtCue({ glyph: 'zZ', color: '#5A789B', bg: 'rgba(241, 246, 252, 0.94)' });
          actScaleY.value = withSequence(
            withTiming(1.06, { duration: 360, easing: easeInOut }),
            withTiming(0.94, { duration: 420, easing: easeInOut }),
            withTiming(1, { duration: 300, easing: easeOut })
          );
        } else if (roll < 0.36) {
          // Weather-aware window glance & thought bubble
          setThoughtCue(weatherThought(weatherCondition));
          actTilt.value = withSequence(
            withTiming(-9, { duration: 280, easing: easeOut }),
            withDelay(520, withTiming(4, { duration: 280, easing: easeInOut })),
            withTiming(0, { duration: 260, easing: easeOut })
          );
        } else if (roll < 0.72) {
          // Happy spontaneous stretch-hop with musical note
          setThoughtCue({ glyph: completion >= 0.5 ? '✦' : '♪', color: '#4E734B', bg: 'rgba(244, 250, 241, 0.94)' });
          actY.value = withSequence(
            withTiming(size * 0.03, { duration: 100, easing: easeInOut }),
            withTiming(-size * 0.11, { duration: 200, easing: easeOut }),
            withTiming(0, { duration: 220, easing: Easing.in(Easing.cubic) })
          );
          actScaleY.value = withSequence(
            withTiming(0.92, { duration: 100, easing: easeInOut }),
            withTiming(1.07, { duration: 200, easing: easeOut }),
            withTiming(1, { duration: 220, easing: easeInOut })
          );
        } else {
          // Curious double head-tilt facing user
          setThoughtCue({ glyph: '?', color: '#7A6448', bg: 'rgba(250, 245, 236, 0.94)' });
          actTilt.value = withSequence(
            withTiming(8, { duration: 220, easing: easeOut }),
            withDelay(320, withTiming(-7, { duration: 260, easing: easeInOut })),
            withDelay(280, withTiming(0, { duration: 220, easing: easeOut }))
          );
        }

        thoughtAnim.value = 0;
        thoughtAnim.value = withSequence(
          withTiming(1, { duration: 260, easing: easeOut }),
          withDelay(1850, withTiming(0, { duration: 320, easing: easeInOut }))
        );

        clearThoughtTimer = setTimeout(() => setThoughtCue(null), 2500);
        scheduleNext();
      }, waitMs);
    };

    scheduleNext();
    return () => {
      if (timer) clearTimeout(timer);
      if (clearThoughtTimer) clearTimeout(clearThoughtTimer);
    };
  }, [actScaleY, actTilt, actY, completion, isHungry, isSleepy, shouldAnimate, size, sleeping, thoughtAnim, weatherCondition]);

  // Interactive Disney-crafted reactions (anticipation → action → squash settle) + tangible props + whisper
  useEffect(() => {
    if (!reactionKey || reaction === 'idle') return;

    // Show species-specific whisper pill when HUD whispers are enabled
    if (showWhispers) {
      const msg = petReactionWhisper(pet, reaction, petName);
      if (msg) {
        setWhisperText(msg);
        whisperAnim.value = 0;
        whisperAnim.value = withSequence(
          withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) }),
          withDelay(2100, withTiming(0, { duration: 320, easing: Easing.inOut(Easing.sin) }))
        );
      }
    }

    if (reaction === 'sleep' || !shouldAnimate) return;

    // Stagger 3 rising emotion particles
    fx1.value = 0;
    fx2.value = 0;
    fx3.value = 0;
    fx1.value = withTiming(1, { duration: 1250, easing: Easing.out(Easing.cubic) });
    fx2.value = withDelay(110, withTiming(1, { duration: 1350, easing: Easing.out(Easing.cubic) }));
    fx3.value = withDelay(220, withTiming(1, { duration: 1400, easing: Easing.out(Easing.cubic) }));

    const easeOut = Easing.out(Easing.cubic);
    const easeInOut = Easing.inOut(Easing.sin);

    let propTimer: ReturnType<typeof setTimeout> | null = null;

    if (reaction === 'play') {
      setActiveProp('toy');
      propAnim.value = 0;
      propAnim.value = withSequence(
        withTiming(1, { duration: 180, easing: easeOut }),
        withDelay(1150, withTiming(0, { duration: 260, easing: easeInOut }))
      );
      toyBounce.value = 0;
      toyBounce.value = withSequence(
        withTiming(-1, { duration: 220, easing: easeOut }),
        withTiming(0, { duration: 200, easing: Easing.in(Easing.cubic) }),
        withTiming(-0.7, { duration: 190, easing: easeOut }),
        withTiming(0, { duration: 180, easing: Easing.in(Easing.cubic) }),
        withTiming(-0.35, { duration: 150, easing: easeOut }),
        withTiming(0, { duration: 150, easing: easeInOut })
      );
      propTimer = setTimeout(() => setActiveProp('none'), 1650);

      // Anticipation crouch → energetic arc hop → soft landing squash → happy wiggle settle
      actY.value = withSequence(
        withTiming(size * 0.04, { duration: 90, easing: easeInOut }),
        withTiming(-size * 0.24, { duration: 240, easing: easeOut }),
        withTiming(0, { duration: 220, easing: Easing.in(Easing.cubic) }),
        withTiming(-size * 0.12, { duration: 170, easing: easeOut }),
        withTiming(0, { duration: 180, easing: easeInOut })
      );
      actScaleY.value = withSequence(
        withTiming(0.87, { duration: 90, easing: easeInOut }),
        withTiming(1.13, { duration: 200, easing: easeOut }),
        withTiming(0.91, { duration: 140, easing: easeInOut }),
        withTiming(1.06, { duration: 160, easing: easeOut }),
        withTiming(1, { duration: 180, easing: easeInOut })
      );
      actScaleX.value = withSequence(
        withTiming(1.11, { duration: 90, easing: easeInOut }),
        withTiming(0.91, { duration: 200, easing: easeOut }),
        withTiming(1.08, { duration: 140, easing: easeInOut }),
        withTiming(0.96, { duration: 160, easing: easeOut }),
        withTiming(1, { duration: 180, easing: easeInOut })
      );
      actTilt.value = withSequence(
        withTiming(-9, { duration: 180, easing: easeOut }),
        withTiming(9, { duration: 220, easing: easeInOut }),
        withTiming(-5, { duration: 180, easing: easeInOut }),
        withTiming(0, { duration: 180, easing: easeOut })
      );
    } else if (reaction === 'feed') {
      setActiveProp('bowl');
      propAnim.value = 0;
      propAnim.value = withSequence(
        withTiming(1, { duration: 200, easing: easeOut }),
        withDelay(1100, withTiming(0, { duration: 280, easing: easeInOut }))
      );
      propTimer = setTimeout(() => setActiveProp('none'), 1620);

      // 3 cute rhythmic nibble dips toward the ceramic food bowl
      actY.value = withSequence(
        withTiming(size * 0.06, { duration: 130, easing: easeOut }),
        withTiming(0, { duration: 130, easing: easeInOut }),
        withTiming(size * 0.06, { duration: 130, easing: easeOut }),
        withTiming(0, { duration: 130, easing: easeInOut }),
        withTiming(size * 0.05, { duration: 130, easing: easeOut }),
        withTiming(0, { duration: 160, easing: easeInOut })
      );
      actScaleY.value = withSequence(
        withTiming(0.92, { duration: 130, easing: easeOut }),
        withTiming(1.02, { duration: 130, easing: easeInOut }),
        withTiming(0.92, { duration: 130, easing: easeOut }),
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
        withTiming(-4, { duration: 220, easing: easeInOut }),
        withTiming(4, { duration: 220, easing: easeInOut }),
        withTiming(0, { duration: 180, easing: easeOut })
      );
    } else {
      // 'pet' or 'task': warm rose-gold aura bloom + affectionate nuzzle leaning into hand
      setActiveProp('aura');
      propAnim.value = 0;
      propAnim.value = withSequence(
        withTiming(1, { duration: 240, easing: easeOut }),
        withDelay(950, withTiming(0, { duration: 340, easing: easeInOut }))
      );
      propTimer = setTimeout(() => setActiveProp('none'), 1560);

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
        withTiming(1.05, { duration: 180, easing: easeOut }),
        withTiming(1, { duration: 260, easing: easeInOut })
      );
      actScaleY.value = withSequence(
        withTiming(0.96, { duration: 180, easing: easeOut }),
        withTiming(1, { duration: 260, easing: easeInOut })
      );
    }

    return () => {
      if (propTimer) clearTimeout(propTimer);
    };
  }, [
    actScaleX,
    actScaleY,
    actTilt,
    actY,
    fx1,
    fx2,
    fx3,
    pet,
    petName,
    propAnim,
    reaction,
    reactionKey,
    shouldAnimate,
    showWhispers,
    size,
    toyBounce,
    whisperAnim,
  ]);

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
      { translateY: -fx1.value * (size * 0.52) },
      { translateX: -Math.sin(fx1.value * Math.PI) * (size * 0.14) },
      { scale: 0.75 + fx1.value * 0.35 },
    ],
  }));

  const fxStyle2 = useAnimatedStyle(() => ({
    opacity: fx2.value > 0 && fx2.value < 0.98 ? 1 - Math.pow(fx2.value, 1.8) : 0,
    transform: [
      { translateY: -fx2.value * (size * 0.6) },
      { translateX: Math.sin(fx2.value * Math.PI) * (size * 0.16) },
      { scale: 0.65 + fx2.value * 0.35 },
    ],
  }));

  const fxStyle3 = useAnimatedStyle(() => ({
    opacity: fx3.value > 0 && fx3.value < 0.98 ? 1 - Math.pow(fx3.value, 1.8) : 0,
    transform: [
      { translateY: -fx3.value * (size * 0.45) },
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

  const thoughtStyle = useAnimatedStyle(() => ({
    opacity: thoughtAnim.value,
    transform: [
      { translateY: (1 - thoughtAnim.value) * 6 },
      { scale: 0.82 + thoughtAnim.value * 0.18 },
    ],
  }));

  const propStyle = useAnimatedStyle(() => ({
    opacity: propAnim.value,
    transform: [{ scale: 0.72 + propAnim.value * 0.28 }],
  }));

  const toyStyle = useAnimatedStyle(() => ({
    opacity: propAnim.value,
    transform: [
      { translateY: toyBounce.value * (size * 0.28) },
      { rotate: `${toyBounce.value * 45}deg` },
      { scale: 0.78 + propAnim.value * 0.22 },
    ],
  }));

  const auraStyle = useAnimatedStyle(() => ({
    opacity: propAnim.value * 0.55,
    transform: [{ scale: 0.86 + propAnim.value * 0.24 }],
  }));

  const whisperStyle = useAnimatedStyle(() => ({
    opacity: whisperAnim.value,
    transform: [{ translateY: (1 - whisperAnim.value) * 6 }],
  }));

  const bondAuraStyle = useAnimatedStyle(() => ({
    opacity: bondLevel >= 2 ? 0.14 + bondGlow.value * 0.16 : 0,
    transform: [{ scale: 0.95 + bondGlow.value * 0.08 }],
  }));

  const fxGlyph = reaction === 'pet' ? '♥' : reaction === 'feed' ? '●' : '✦';
  const fxColor = reaction === 'pet' ? '#E87E6B' : reaction === 'feed' ? '#F2BA59' : '#F6DA7B';

  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', overflow: 'visible' }}
      pointerEvents="none"
    >
      {/* Bond Lv.2+ soft feathered warm glow on the rug (main Room only — zero hard circle edge) */}
      {showWhispers && bondLevel >= 2 && !sleeping && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: size * 1.15,
              height: size * 0.56,
              bottom: -size * 0.04,
            },
            bondAuraStyle,
          ]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 120 60">
            <Defs>
              <RadialGradient id="petBondGlow" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor={bondLevel >= 4 ? '#F5CC78' : '#EED19C'} stopOpacity="0.45" />
                <Stop offset="65%" stopColor={bondLevel >= 4 ? '#F5CC78' : '#EED19C'} stopOpacity="0.14" />
                <Stop offset="100%" stopColor={bondLevel >= 4 ? '#F5CC78' : '#EED19C'} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Ellipse cx={60} cy={30} rx={58} ry={28} fill="url(#petBondGlow)" />
          </Svg>
        </Animated.View>
      )}

      {/* Bond Lv.3+ crisp tiny vector sparkle crest (main Room only, never Android emoji) */}
      {showWhispers && bondLevel >= 3 && !sleeping && (
        <View style={{ position: 'absolute', top: size * 0.04, left: size * 0.08, zIndex: 4 }}>
          <Svg width={11} height={11} viewBox="0 0 14 14">
            <Path
              d="M7 1 L8.5 5.5 L13 7 L8.5 8.5 L7 13 L5.5 8.5 L1 7 L5.5 5.5 Z"
              fill={bondLevel >= 4 ? '#F5CC72' : '#EBD193'}
              opacity={0.92}
            />
          </Svg>
        </View>
      )}

      {/* Soft feathered cushion glow when napping (main Room only) */}
      {showWhispers && sleeping && (
        <View style={{ position: 'absolute', bottom: -size * 0.02, width: size * 1.05, height: size * 0.36 }}>
          <Svg width="100%" height="100%" viewBox="0 0 100 36">
            <Defs>
              <RadialGradient id="petNapGlow" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#8BB6DE" stopOpacity="0.34" />
                <Stop offset="70%" stopColor="#8BB6DE" stopOpacity="0.1" />
                <Stop offset="100%" stopColor="#8BB6DE" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Ellipse cx={50} cy={18} rx={48} ry={17} fill="url(#petNapGlow)" />
          </Svg>
        </View>
      )}

      {/* Soft feathered warm rose-gold bloom on Pet / Task celebration (zero hard circle edge) */}
      {showWhispers && activeProp === 'aura' && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: size * 1.35,
              height: size * 1.35,
            },
            auraStyle,
          ]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 120 120">
            <Defs>
              <RadialGradient id="petWarmBloom" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#F5BA8C" stopOpacity="0.52" />
                <Stop offset="55%" stopColor="#F5BA8C" stopOpacity="0.18" />
                <Stop offset="100%" stopColor="#F5BA8C" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx={60} cy={60} r={58} fill="url(#petWarmBloom)" />
          </Svg>
        </Animated.View>
      )}

      {/* Floating reaction whisper pill above pet (unconstrained horizontal wrapper so text never clips with ...) */}
      {showWhispers && !!whisperText && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: -size * 0.34,
              left: -90,
              right: -90,
              alignItems: 'center',
              zIndex: 10,
            },
            whisperStyle,
          ]}
        >
          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 99,
              backgroundColor: 'rgba(28, 22, 18, 0.86)',
              borderWidth: 1,
              borderColor: 'rgba(250, 243, 230, 0.14)',
            }}
          >
            <RNText numberOfLines={1} style={{ fontSize: 10.5, color: '#FAF3E6', fontWeight: '700' }}>
              {whisperText}
            </RNText>
          </View>
        </Animated.View>
      )}

      {/* Organic autonomous thought bubble */}
      {thoughtCue && !sleeping && activeProp === 'none' && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: -size * 0.14,
              right: -size * 0.08,
              minWidth: Math.max(18, size * 0.28),
              height: Math.max(18, size * 0.28),
              paddingHorizontal: 4,
              borderRadius: 99,
              backgroundColor: thoughtCue.bg,
              borderWidth: 1,
              borderColor: 'rgba(46, 36, 28, 0.14)',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 6,
            },
            thoughtStyle,
          ]}
        >
          <RNText style={{ fontSize: Math.max(9, size * 0.15), color: thoughtCue.color, fontWeight: '700' }}>
            {thoughtCue.glyph}
          </RNText>
        </Animated.View>
      )}

      {/* Sleep Zzz floating indicator */}
      {sleeping && (
        <Animated.View style={[{ position: 'absolute', top: -size * 0.06, right: 0, zIndex: 6 }, sleepStyle]}>
          <RNText style={{ fontSize: Math.max(10, size * 0.18), color: '#EAE2D2', fontWeight: '700' }}>Zzz</RNText>
        </Animated.View>
      )}

      {/* Subtle hungry cue dot (non-guilty, calm) */}
      {isHungry && !sleeping && !thoughtCue && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: size * 0.04,
              right: size * 0.06,
              width: Math.max(15, size * 0.23),
              height: Math.max(15, size * 0.23),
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

      {/* Tangible ceramic food bowl prop beside pet during Feed */}
      {activeProp === 'bowl' && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              bottom: size * 0.03,
              right: -size * 0.14,
              zIndex: 8,
            },
            propStyle,
          ]}
        >
          <Svg width={Math.max(20, size * 0.34)} height={Math.max(15, size * 0.25)} viewBox="0 0 28 20">
            <Ellipse cx={14} cy={17} rx={11} ry={2.6} fill="rgba(0,0,0,0.22)" />
            <Path d="M4 9 Q4 16 14 16 Q24 16 24 9 Z" fill="#C9734B" />
            <Ellipse cx={14} cy={9} rx={10} ry={3.2} fill="#E4966D" />
            <Circle cx={11} cy={8.2} r={2} fill="#D9A14A" />
            <Circle cx={14.5} cy={7.6} r={2.1} fill="#C68932" />
            <Circle cx={17.5} cy={8.5} r={1.8} fill="#E3B35F" />
          </Svg>
        </Animated.View>
      )}

      {/* Tangible bouncing yarn/toy ball prop beside pet during Play */}
      {activeProp === 'toy' && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              bottom: size * 0.08,
              left: -size * 0.16,
              zIndex: 8,
            },
            toyStyle,
          ]}
        >
          <Svg width={Math.max(18, size * 0.28)} height={Math.max(18, size * 0.28)} viewBox="0 0 22 22">
            <Circle cx={11} cy={11} r={9} fill="#E28467" />
            <Path d="M4 9 Q11 5 18 10 M5 14 Q11 11 17 15 M9 3 Q11 11 8 19" stroke="#F6D5C4" strokeWidth={1.4} fill="none" />
            <Circle cx={8} cy={7} r={2} fill="#FFFFFF" opacity={0.35} />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}
