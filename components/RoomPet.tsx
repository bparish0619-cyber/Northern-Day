// Animated illustrated Room pets (puppy, kitty, bunny, chicken, black raven)
// with calm sinusoidal idle loops, auto eye-blinking, gentle rug wander, sleep Zzz,
// and interactive Tamagotchi reaction bursts (feed, pet, play, task reward).
import React, { useEffect } from 'react';
import { Text as RNText, View } from 'react-native';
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
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';
import { PetType } from '../lib/types';
import { PetReaction } from '../lib/store/pet';

export const PET_OPTIONS: { id: PetType; label: string; note: string }[] = [
  { id: 'puppy', label: 'Puppy', note: 'Warm wag' },
  { id: 'kitty', label: 'Kitty', note: 'Tail sway' },
  { id: 'bunny', label: 'Bunny', note: 'Ear twitch' },
  { id: 'chicken', label: 'Chicken', note: 'Head bob' },
  { id: 'raven', label: 'Black Raven', note: 'Wing flutter' },
];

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
  completion = 0,
  animate = true,
  reduceMotion = false,
  sleeping = false,
  wander = false,
  reaction = 'idle',
  reactionKey = 0,
}: PetProps) {
  const breath = useSharedValue(0);
  const secondary = useSharedValue(0);
  const wanderX = useSharedValue(0);
  const blink = useSharedValue(0);
  const zFloat = useSharedValue(0);
  const pop = useSharedValue(0);
  const fx = useSharedValue(0);

  // Idle organic loops (breath, tail/wing/ears, blink, wander, sleep Zzz)
  useEffect(() => {
    if (!animate || reduceMotion) {
      cancelAnimation(breath);
      cancelAnimation(secondary);
      cancelAnimation(wanderX);
      cancelAnimation(blink);
      cancelAnimation(zFloat);
      breath.value = 0;
      secondary.value = 0;
      wanderX.value = 0;
      blink.value = 0;
      zFloat.value = 0;
      return;
    }

    const ease = Easing.inOut(Easing.sin);

    if (sleeping) {
      cancelAnimation(wanderX);
      wanderX.value = withTiming(0, { duration: 400 });
      breath.value = withRepeat(withTiming(0.85, { duration: 2800, easing: ease }), -1, true);
      secondary.value = withRepeat(withTiming(0.25, { duration: 2800, easing: ease }), -1, true);
      blink.value = 1;
      zFloat.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }), -1, false);
      return () => {
        cancelAnimation(breath);
        cancelAnimation(secondary);
        cancelAnimation(zFloat);
      };
    }

    zFloat.value = 0;

    // Periodic gentle blink
    blink.value = withRepeat(
      withSequence(
        withDelay(2800, withTiming(1, { duration: 90 })),
        withTiming(0, { duration: 110 }),
        withDelay(1400, withTiming(0, { duration: 1 }))
      ),
      -1,
      false
    );

    // Optional gentle rug wander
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

    if (pet === 'puppy') {
      breath.value = withRepeat(withTiming(1, { duration: 1850, easing: ease }), -1, true);
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 380, easing: ease }),
          withTiming(-1, { duration: 380, easing: ease })
        ),
        -1,
        true
      );
    } else if (pet === 'kitty') {
      breath.value = withRepeat(withTiming(1, { duration: 2350, easing: ease }), -1, true);
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1350, easing: ease }),
          withTiming(-1, { duration: 1350, easing: ease })
        ),
        -1,
        true
      );
    } else if (pet === 'bunny') {
      breath.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 640, easing: ease }),
          withTiming(0, { duration: 640, easing: ease }),
          withTiming(0, { duration: 1200 })
        ),
        -1,
        false
      );
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 340, easing: ease }),
          withTiming(-0.45, { duration: 340, easing: ease }),
          withTiming(0, { duration: 1500 })
        ),
        -1,
        false
      );
    } else if (pet === 'chicken') {
      breath.value = withRepeat(withTiming(1, { duration: 1650, easing: ease }), -1, true);
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 480, easing: ease }),
          withTiming(-0.2, { duration: 380, easing: ease }),
          withTiming(0, { duration: 1100 })
        ),
        -1,
        false
      );
    } else {
      // Black raven: smooth perched breathing + wing flutter & curious tilt
      breath.value = withRepeat(withTiming(1, { duration: 2500, easing: ease }), -1, true);
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 310, easing: ease }),
          withTiming(-0.7, { duration: 310, easing: ease }),
          withTiming(0, { duration: 1850 })
        ),
        -1,
        false
      );
    }

    return () => {
      cancelAnimation(breath);
      cancelAnimation(secondary);
      cancelAnimation(wanderX);
      cancelAnimation(blink);
      cancelAnimation(zFloat);
    };
  }, [animate, blink, breath, pet, reduceMotion, secondary, sleeping, wander, wanderX, zFloat]);

  // Interactive reaction burst when user feeds, pets, plays, or completes a task
  useEffect(() => {
    if (!reactionKey || reaction === 'idle' || reaction === 'sleep' || reduceMotion || !animate) return;
    fx.value = 0;
    fx.value = withTiming(1, { duration: 1450, easing: Easing.out(Easing.cubic) });

    if (reaction === 'play') {
      pop.value = withSequence(
        withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) }),
        withTiming(-0.8, { duration: 260, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.6, { duration: 220, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 240, easing: Easing.out(Easing.cubic) })
      );
    } else {
      pop.value = withSequence(
        withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 300, easing: Easing.inOut(Easing.sin) })
      );
    }
  }, [animate, fx, pop, reaction, reactionKey, reduceMotion]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: wanderX.value * (size * 0.22) }],
  }));

  const bodyStyle = useAnimatedStyle(() => {
    const hop = reaction === 'play' ? -Math.abs(pop.value) * (size * 0.14) : -pop.value * (size * 0.1);
    const sway = reaction === 'play' ? pop.value * 9 : reaction === 'pet' ? pop.value * 5 : 0;

    if (pet === 'bunny') {
      return {
        transform: [
          { translateY: -breath.value * (size * 0.08) + hop },
          { rotate: `${sway}deg` },
          { scaleY: 1 + breath.value * 0.03 },
        ],
      };
    }
    if (pet === 'chicken') {
      return {
        transform: [
          { translateY: -breath.value * (size * 0.03) + hop },
          { rotate: `${secondary.value * 8 + sway}deg` },
        ],
      };
    }
    if (pet === 'raven') {
      return {
        transform: [
          { translateY: -breath.value * (size * 0.035) + hop },
          { rotate: `${secondary.value * 6 + sway}deg` },
        ],
      };
    }
    return {
      transform: [
        { translateY: -breath.value * (size * 0.035) + hop },
        { rotate: `${sway}deg` },
        { scaleY: 1 + breath.value * 0.028 },
      ],
    };
  });

  const tailStyle = useAnimatedStyle(() => {
    if (pet === 'puppy') return { transform: [{ rotate: `${secondary.value * 18}deg` }] };
    if (pet === 'kitty') return { transform: [{ rotate: `${secondary.value * 13}deg` }] };
    if (pet === 'bunny') return { transform: [{ rotate: `${secondary.value * 9}deg` }] };
    if (pet === 'raven') return { transform: [{ rotate: `${-secondary.value * 12}deg` }] };
    return { transform: [{ rotate: `${secondary.value * 6}deg` }] };
  });

  const fxStyle = useAnimatedStyle(() => ({
    opacity: fx.value > 0 && fx.value < 0.98 ? 1 - Math.pow(fx.value, 1.8) : 0,
    transform: [{ translateY: -fx.value * (size * 0.45) }],
  }));

  const sleepStyle = useAnimatedStyle(() => ({
    opacity: sleeping ? (zFloat.value < 0.85 ? 0.9 : (1 - zFloat.value) * 6) : 0,
    transform: [
      { translateY: -zFloat.value * (size * 0.36) },
      { translateX: zFloat.value * (size * 0.14) },
    ],
  }));

  const blinkOverlayStyle = useAnimatedStyle(() => ({
    opacity: blink.value,
  }));

  const happy = completion >= 0.5 || reaction === 'pet' || reaction === 'feed' || reaction === 'play';

  return (
    <Animated.View
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, containerStyle]}
      pointerEvents="none"
    >
      {/* Sleep Zzz floating indicator */}
      {sleeping && (
        <Animated.View style={[{ position: 'absolute', top: -size * 0.1, right: -size * 0.04, zIndex: 5 }, sleepStyle]}>
          <RNText style={{ fontSize: Math.max(9, size * 0.2), color: '#EAE2D2', fontWeight: '700' }}>Zzz</RNText>
        </Animated.View>
      )}

      {/* Care reaction overlay (heart / berry / sparkle) */}
      {reactionKey > 0 && reaction !== 'idle' && reaction !== 'sleep' && (
        <Animated.View
          style={[{ position: 'absolute', top: -size * 0.08, alignSelf: 'center', zIndex: 6 }, fxStyle]}
        >
          <RNText style={{ fontSize: Math.max(11, size * 0.26), color: reaction === 'pet' ? '#E87E6B' : '#F4CC72', fontWeight: '700' }}>
            {reaction === 'pet' ? '♥' : reaction === 'feed' ? '•' : '✦'}
          </RNText>
        </Animated.View>
      )}

      {/* Secondary animated layer (tail / wing / ears) */}
      <Animated.View style={[{ position: 'absolute', width: size, height: size }, tailStyle]}>
        <Svg width={size} height={size} viewBox="0 0 64 64">
          {pet === 'puppy' && (
            <Path d="M44 43 Q56 36 53 26" stroke="#B67B4B" strokeWidth={5.5} strokeLinecap="round" fill="none" />
          )}
          {pet === 'kitty' && (
            <Path d="M44 44 Q57 42 55 27 Q54 22 49 24" stroke="#CE8B57" strokeWidth={4.5} strokeLinecap="round" fill="none" />
          )}
          {pet === 'bunny' && (
            <G>
              <Rect x={20} y={8} width={6.5} height={19} rx={3.3} fill="#F4ECDE" />
              <Rect x={37.5} y={8} width={6.5} height={19} rx={3.3} fill="#F4ECDE" />
              <Rect x={22} y={11.5} width={2.5} height={11} rx={1.25} fill="#EBC2B2" opacity={0.82} />
              <Rect x={39.5} y={11.5} width={2.5} height={11} rx={1.25} fill="#EBC2B2" opacity={0.82} />
            </G>
          )}
          {pet === 'raven' && (
            <G>
              <Path d="M22 39 Q11 36 15 47 Q22 46 25 43 Z" fill="#1F2433" />
              <Path d="M42 39 Q53 37 50 47 Q43 46 40 43 Z" fill="#252B3E" />
            </G>
          )}
          {pet === 'chicken' && (
            <Ellipse cx={19} cy={41} rx={5} ry={4} fill="#E5DAC6" />
          )}
        </Svg>
      </Animated.View>

      {/* Main animated body */}
      <Animated.View style={[{ width: size, height: size }, bodyStyle]}>
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Ellipse cx={32} cy={52} rx={16} ry={4.2} fill="rgba(26,18,12,0.22)" />

          {pet === 'puppy' && (
            <G>
              <Ellipse cx={17} cy={32} rx={5.5} ry={10} transform="rotate(14 17 32)" fill="#9E653B" />
              <Ellipse cx={47} cy={32} rx={5.5} ry={10} transform="rotate(-14 47 32)" fill="#9E653B" />
              <Ellipse cx={32} cy={43} rx={15} ry={10} fill="#C68957" />
              <Circle cx={32} cy={30} r={13} fill="#D49A6A" />
              <Ellipse cx={32} cy={34} rx={7} ry={5} fill="#F2DFC6" />
              <Rect x={22} y={39} width={20} height={3.5} rx={1.7} fill="#B55B3A" />
              <Circle cx={32} cy={43} r={2} fill="#E8B86A" />
              <Circle cx={27} cy={28} r={2} fill="#261C15" />
              <Circle cx={37} cy={28} r={2} fill="#261C15" />
              <Circle cx={27.7} cy={27.3} r={0.7} fill="#FAF4E8" />
              <Circle cx={37.7} cy={27.3} r={0.7} fill="#FAF4E8" />
              <Ellipse cx={32} cy={32.5} rx={2.6} ry={1.8} fill="#2B211A" />
              <Path
                d={happy ? 'M29.2 35.6 Q32 38.8 34.8 35.6' : 'M29.6 35.6 Q32 37.5 34.4 35.6'}
                stroke="#2B211A"
                strokeWidth={1.3}
                fill="none"
                strokeLinecap="round"
              />
            </G>
          )}

          {pet === 'kitty' && (
            <G>
              <Polygon points="19,27 22,13 30,22" fill="#D4925E" />
              <Polygon points="21.5,24 23,16.5 27.5,22" fill="#ECC3B2" />
              <Polygon points="45,27 42,13 34,22" fill="#D4925E" />
              <Polygon points="42.5,24 41,16.5 36.5,22" fill="#ECC3B2" />
              <Ellipse cx={32} cy={43} rx={14.5} ry={9.5} fill="#D4925E" />
              <Ellipse cx={32} cy={31} rx={13.5} ry={11} fill="#E0A16E" />
              <Path d="M29 21.5 L29.5 25 M32 20.8 L32 25 M35 21.5 L34.5 25" stroke="#9C6038" strokeWidth={1.6} strokeLinecap="round" />
              <Ellipse cx={32} cy={35} rx={6} ry={3.8} fill="#F7EAD8" />
              <Ellipse cx={26} cy={49} rx={4} ry={2.6} fill="#F7EAD8" />
              <Ellipse cx={38} cy={49} rx={4} ry={2.6} fill="#F7EAD8" />
              <Circle cx={26.5} cy={30.5} r={2} fill="#2A2018" />
              <Circle cx={37.5} cy={30.5} r={2} fill="#2A2018" />
              <Polygon points="30.5,33.5 33.5,33.5 32,35.3" fill="#C97B6E" />
              <Path d="M20 33 L13 31.8 M20 35 L13 36 M44 33 L51 31.8 M44 35 L51 36" stroke="#4D3D30" strokeWidth={1.1} strokeLinecap="round" opacity={0.7} />
            </G>
          )}

          {pet === 'bunny' && (
            <G>
              <Ellipse cx={32} cy={37} rx={16.5} ry={14.5} fill="#F4ECDE" />
              <Circle cx={26} cy={35} r={1.8} fill="#2E241C" />
              <Circle cx={38} cy={35} r={1.8} fill="#2E241C" />
              <Circle cx={21.5} cy={38.5} r={2.8} fill="#EBC2B2" opacity={0.76} />
              <Circle cx={42.5} cy={38.5} r={2.8} fill="#EBC2B2" opacity={0.76} />
              <Circle cx={32} cy={38.2} r={1.6} fill="#D99B8C" />
              <Path
                d={happy ? 'M28.5 40.5 Q32 43.8 35.5 40.5' : 'M29 40.5 Q32 42.6 35 40.5'}
                stroke="#2E241C"
                strokeWidth={1.4}
                fill="none"
                strokeLinecap="round"
              />
            </G>
          )}

          {pet === 'chicken' && (
            <G>
              <Circle cx={28} cy={17} r={3.5} fill="#C64B3B" />
              <Circle cx={32} cy={15.5} r={4} fill="#D45343" />
              <Circle cx={36} cy={17.5} r={3.2} fill="#C64B3B" />
              <Path d="M28 48 L28 53 M26 53 L30 53 M36 48 L36 53 M34 53 L38 53" stroke="#D99738" strokeWidth={2} strokeLinecap="round" />
              <Ellipse cx={32} cy={38} rx={15} ry={12.5} fill="#F5ECD9" />
              <Circle cx={32} cy={27} r={10} fill="#FAF4E6" />
              <Path d="M26 37 Q32 44 39 38" stroke="#D8C9AE" strokeWidth={1.8} fill="none" strokeLinecap="round" />
              <Polygon points="29,28.5 35,28.5 32,33" fill="#E6A93B" />
              <Circle cx={32} cy={33.8} r={2} fill="#C64B3B" />
              <Circle cx={27.5} cy={25.5} r={1.6} fill="#2A2018" />
              <Circle cx={36.5} cy={25.5} r={1.6} fill="#2A2018" />
              <Circle cx={24.5} cy={28.5} r={2.2} fill="#EBB4A2" opacity={0.7} />
              <Circle cx={39.5} cy={28.5} r={2.2} fill="#EBB4A2" opacity={0.7} />
            </G>
          )}

          {pet === 'raven' && (
            <G>
              <Polygon points="27,46 37,46 39,55 32,52 25,55" fill="#181C28" />
              <Path d="M28 49 L27 54 M36 49 L37 54" stroke="#4F5566" strokeWidth={1.9} strokeLinecap="round" />
              <Ellipse cx={32} cy={39} rx={12.5} ry={11.5} fill="#1E2230" />
              <Ellipse cx={29} cy={36} rx={6} ry={7.5} fill="#2D354C" opacity={0.55} />
              <Circle cx={32} cy={24.5} r={9.5} fill="#1A1E2A" />
              <Path d="M26 20 Q32 16 37 20" stroke="#4A5678" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.65} />
              <Polygon points="37,23 49,26 37,28.5" fill="#3B4254" />
              <Path d="M37 25.8 L48 26" stroke="#5E6880" strokeWidth={0.8} opacity={0.6} />
              <Circle cx={33.5} cy={23} r={2.2} fill="#0F1117" />
              <Circle cx={34.3} cy={22.2} r={0.9} fill="#E8C272" />
            </G>
          )}
        </Svg>

        {/* Smooth blinking / sleeping eyelid overlay */}
        <Animated.View style={[{ position: 'absolute', width: size, height: size }, blinkOverlayStyle]}>
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {pet === 'puppy' && (
              <G>
                <Rect x={24} y={25} width={6} height={6} rx={2} fill="#D49A6A" />
                <Rect x={34} y={25} width={6} height={6} rx={2} fill="#D49A6A" />
                <Path d="M24.8 28.5 Q27 30 29.2 28.5 M34.8 28.5 Q37 30 39.2 28.5" stroke="#261C15" strokeWidth={1.5} strokeLinecap="round" fill="none" />
              </G>
            )}
            {pet === 'kitty' && (
              <G>
                <Rect x={23.5} y={27.5} width={6} height={6} rx={2} fill="#E0A16E" />
                <Rect x={34.5} y={27.5} width={6} height={6} rx={2} fill="#E0A16E" />
                <Path d="M24.5 30.8 Q26.5 32.3 28.5 30.8 M35.5 30.8 Q37.5 32.3 39.5 30.8" stroke="#2A2018" strokeWidth={1.5} strokeLinecap="round" fill="none" />
              </G>
            )}
            {pet === 'bunny' && (
              <G>
                <Rect x={23} y={32} width={6} height={6} rx={2} fill="#F4ECDE" />
                <Rect x={35} y={32} width={6} height={6} rx={2} fill="#F4ECDE" />
                <Path d="M24 35.5 Q26 36.8 28 35.5 M36 35.5 Q38 36.8 40 35.5" stroke="#2E241C" strokeWidth={1.4} strokeLinecap="round" fill="none" />
              </G>
            )}
            {pet === 'chicken' && (
              <G>
                <Rect x={25} y={23} width={5} height={5} rx={2} fill="#FAF4E6" />
                <Rect x={34} y={23} width={5} height={5} rx={2} fill="#FAF4E6" />
                <Path d="M25.6 25.8 Q27.5 27 29.4 25.8 M34.6 25.8 Q36.5 27 38.4 25.8" stroke="#2A2018" strokeWidth={1.3} strokeLinecap="round" fill="none" />
              </G>
            )}
            {pet === 'raven' && (
              <G>
                <Circle cx={33.5} cy={23} r={2.6} fill="#1A1E2A" />
                <Path d="M31.5 23.2 Q33.5 24.4 35.6 23.2" stroke="#9EA9C2" strokeWidth={1.3} strokeLinecap="round" fill="none" />
              </G>
            )}
          </Svg>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}
