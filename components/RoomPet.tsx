// Animated illustrated Room pets (puppy, kitty, bunny, chicken, black raven).
// Animations use calm, continuous sinusoidal easing (no bouncy springs) and respect reduceMotion.
import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';
import { PetType } from '../lib/types';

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
}

export function RoomPet({
  pet,
  size = 56,
  completion = 0,
  animate = true,
  reduceMotion = false,
}: PetProps) {
  const breath = useSharedValue(0);
  const secondary = useSharedValue(0);

  useEffect(() => {
    if (!animate || reduceMotion) {
      cancelAnimation(breath);
      cancelAnimation(secondary);
      breath.value = 0;
      secondary.value = 0;
      return;
    }
    const ease = Easing.inOut(Easing.sin);

    if (pet === 'puppy') {
      breath.value = withRepeat(withTiming(1, { duration: 1900, easing: ease }), -1, true);
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 420, easing: ease }),
          withTiming(-1, { duration: 420, easing: ease })
        ),
        -1,
        true
      );
    } else if (pet === 'kitty') {
      breath.value = withRepeat(withTiming(1, { duration: 2400, easing: ease }), -1, true);
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1400, easing: ease }),
          withTiming(-1, { duration: 1400, easing: ease })
        ),
        -1,
        true
      );
    } else if (pet === 'bunny') {
      breath.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 680, easing: ease }),
          withTiming(0, { duration: 680, easing: ease }),
          withTiming(0, { duration: 1200 })
        ),
        -1,
        false
      );
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 360, easing: ease }),
          withTiming(-0.4, { duration: 360, easing: ease }),
          withTiming(0, { duration: 1600 })
        ),
        -1,
        false
      );
    } else if (pet === 'chicken') {
      breath.value = withRepeat(withTiming(1, { duration: 1700, easing: ease }), -1, true);
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 520, easing: ease }),
          withTiming(0, { duration: 520, easing: ease }),
          withTiming(0, { duration: 1100 })
        ),
        -1,
        false
      );
    } else {
      // Black raven: calm breathing + subtle wing flutter
      breath.value = withRepeat(withTiming(1, { duration: 2600, easing: ease }), -1, true);
      secondary.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 340, easing: ease }),
          withTiming(-0.6, { duration: 340, easing: ease }),
          withTiming(0, { duration: 1900 })
        ),
        -1,
        false
      );
    }

    return () => {
      cancelAnimation(breath);
      cancelAnimation(secondary);
    };
  }, [animate, breath, pet, reduceMotion, secondary]);

  const bodyStyle = useAnimatedStyle(() => {
    if (pet === 'bunny') {
      return {
        transform: [
          { translateY: -breath.value * (size * 0.08) },
          { scaleY: 1 + breath.value * 0.03 },
        ],
      };
    }
    if (pet === 'chicken') {
      return {
        transform: [
          { translateY: -breath.value * (size * 0.03) },
          { rotate: `${secondary.value * 7}deg` },
        ],
      };
    }
    if (pet === 'raven') {
      return {
        transform: [
          { translateY: -breath.value * (size * 0.035) },
          { rotate: `${secondary.value * 5}deg` },
        ],
      };
    }
    return {
      transform: [
        { translateY: -breath.value * (size * 0.035) },
        { scaleY: 1 + breath.value * 0.025 },
      ],
    };
  });

  const tailStyle = useAnimatedStyle(() => {
    if (pet === 'puppy') {
      return { transform: [{ rotate: `${secondary.value * 16}deg` }] };
    }
    if (pet === 'kitty') {
      return { transform: [{ rotate: `${secondary.value * 11}deg` }] };
    }
    if (pet === 'bunny') {
      return { transform: [{ rotate: `${secondary.value * 8}deg` }] };
    }
    if (pet === 'raven') {
      return { transform: [{ rotate: `${-secondary.value * 10}deg` }] };
    }
    return { transform: [{ rotate: `${secondary.value * 5}deg` }] };
  });

  const happy = completion >= 0.5;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} pointerEvents="none">
      {/* Grounded secondary layer (tail / wing / ears) */}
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
              <Path d="M22 39 Q12 37 15 47 Q22 46 25 43 Z" fill="#1F2433" />
              <Path d="M42 39 Q53 38 50 47 Q43 46 40 43 Z" fill="#252B3E" />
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
          {/* Soft floor shadow */}
          <Ellipse cx={32} cy={52} rx={16} ry={4.2} fill="rgba(26,18,12,0.22)" />

          {pet === 'puppy' && (
            <G>
              {/* Floppy ears */}
              <Ellipse cx={17} cy={32} rx={5.5} ry={10} transform="rotate(14 17 32)" fill="#9E653B" />
              <Ellipse cx={47} cy={32} rx={5.5} ry={10} transform="rotate(-14 47 32)" fill="#9E653B" />
              {/* Body & head */}
              <Ellipse cx={32} cy={43} rx={15} ry={10} fill="#C68957" />
              <Circle cx={32} cy={30} r={13} fill="#D49A6A" />
              {/* Belly & snout patch */}
              <Ellipse cx={32} cy={34} rx={7} ry={5} fill="#F2DFC6" />
              {/* Collar */}
              <Rect x={22} y={39} width={20} height={3.5} rx={1.7} fill="#B55B3A" />
              <Circle cx={32} cy={43} r={2} fill="#E8B86A" />
              {/* Eyes & nose */}
              <Circle cx={27} cy={28} r={2} fill="#261C15" />
              <Circle cx={37} cy={28} r={2} fill="#261C15" />
              <Circle cx={27.7} cy={27.3} r={0.7} fill="#FAF4E8" />
              <Circle cx={37.7} cy={27.3} r={0.7} fill="#FAF4E8" />
              <Ellipse cx={32} cy={32.5} rx={2.6} ry={1.8} fill="#2B211A" />
              <Path
                d={happy ? 'M29.2 35.6 Q32 38.6 34.8 35.6' : 'M29.6 35.6 Q32 37.5 34.4 35.6'}
                stroke="#2B211A"
                strokeWidth={1.3}
                fill="none"
                strokeLinecap="round"
              />
            </G>
          )}

          {pet === 'kitty' && (
            <G>
              {/* Pointy tabby ears */}
              <Polygon points="19,27 22,13 30,22" fill="#D4925E" />
              <Polygon points="21.5,24 23,16.5 27.5,22" fill="#ECC3B2" />
              <Polygon points="45,27 42,13 34,22" fill="#D4925E" />
              <Polygon points="42.5,24 41,16.5 36.5,22" fill="#ECC3B2" />
              {/* Body & head */}
              <Ellipse cx={32} cy={43} rx={14.5} ry={9.5} fill="#D4925E" />
              <Ellipse cx={32} cy={31} rx={13.5} ry={11} fill="#E0A16E" />
              {/* Forehead tabby stripes */}
              <Path d="M29 21.5 L29.5 25 M32 20.8 L32 25 M35 21.5 L34.5 25" stroke="#9C6038" strokeWidth={1.6} strokeLinecap="round" />
              {/* Cream muzzle & paws */}
              <Ellipse cx={32} cy={35} rx={6} ry={3.8} fill="#F7EAD8" />
              <Ellipse cx={26} cy={49} rx={4} ry={2.6} fill="#F7EAD8" />
              <Ellipse cx={38} cy={49} rx={4} ry={2.6} fill="#F7EAD8" />
              {/* Eyes, nose & whiskers */}
              <Circle cx={26.5} cy={30.5} r={2} fill="#2A2018" />
              <Circle cx={37.5} cy={30.5} r={2} fill="#2A2018" />
              <Polygon points="30.5,33.5 33.5,33.5 32,35.3" fill="#C97B6E" />
              <Path d="M20 33 L13 31.8 M20 35 L13 36 M44 33 L51 31.8 M44 35 L51 36" stroke="#4D3D30" strokeWidth={1.1} strokeLinecap="round" opacity={0.7} />
            </G>
          )}

          {pet === 'bunny' && (
            <G>
              {/* Soft round bunny body */}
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
              {/* Red comb */}
              <Circle cx={28} cy={17} r={3.5} fill="#C64B3B" />
              <Circle cx={32} cy={15.5} r={4} fill="#D45343" />
              <Circle cx={36} cy={17.5} r={3.2} fill="#C64B3B" />
              {/* Tiny legs */}
              <Path d="M28 48 L28 53 M26 53 L30 53 M36 48 L36 53 M34 53 L38 53" stroke="#D99738" strokeWidth={2} strokeLinecap="round" />
              {/* Fluffy cream hen body & head */}
              <Ellipse cx={32} cy={38} rx={15} ry={12.5} fill="#F5ECD9" />
              <Circle cx={32} cy={27} r={10} fill="#FAF4E6" />
              {/* Wing line */}
              <Path d="M26 37 Q32 44 39 38" stroke="#D8C9AE" strokeWidth={1.8} fill="none" strokeLinecap="round" />
              {/* Golden beak & wattle */}
              <Polygon points="29,28.5 35,28.5 32,33" fill="#E6A93B" />
              <Circle cx={32} cy={33.8} r={2} fill="#C64B3B" />
              {/* Eyes & rosy cheeks */}
              <Circle cx={27.5} cy={25.5} r={1.6} fill="#2A2018" />
              <Circle cx={36.5} cy={25.5} r={1.6} fill="#2A2018" />
              <Circle cx={24.5} cy={28.5} r={2.2} fill="#EBB4A2" opacity={0.7} />
              <Circle cx={39.5} cy={28.5} r={2.2} fill="#EBB4A2" opacity={0.7} />
            </G>
          )}

          {pet === 'raven' && (
            <G>
              {/* Tail feathers */}
              <Polygon points="27,46 37,46 39,55 32,52 25,55" fill="#181C28" />
              {/* Feet */}
              <Path d="M28 49 L27 54 M36 49 L37 54" stroke="#4F5566" strokeWidth={1.9} strokeLinecap="round" />
              {/* Sleek obsidian body & indigo feather sheen */}
              <Ellipse cx={32} cy={39} rx={12.5} ry={11.5} fill="#1E2230" />
              <Ellipse cx={29} cy={36} rx={6} ry={7.5} fill="#2D354C" opacity={0.55} />
              {/* Head */}
              <Circle cx={32} cy={24.5} r={9.5} fill="#1A1E2A" />
              {/* Gloss sheen on crown */}
              <Path d="M26 20 Q32 16 37 20" stroke="#4A5678" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.65} />
              {/* Beak */}
              <Polygon points="37,23 49,26 37,28.5" fill="#3B4254" />
              <Path d="M37 25.8 L48 26" stroke="#5E6880" strokeWidth={0.8} opacity={0.6} />
              {/* Bright intelligent eye */}
              <Circle cx={33.5} cy={23} r={2.2} fill="#0F1117" />
              <Circle cx={34.3} cy={22.2} r={0.9} fill="#E8C272" />
            </G>
          )}
        </Svg>
      </Animated.View>
    </View>
  );
}
