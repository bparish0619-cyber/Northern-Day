import React from 'react';
import { Image, View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { AvatarId } from '../lib/types';
import { useTheme } from '../theme';

export const AVATAR_OPTIONS: { id: AvatarId; label: string; bg1: string; bg2: string; bg3: string }[] = [
  { id: 'cabin', label: 'Cabin', bg1: '#72946C', bg2: '#466144', bg3: '#243523' },
  { id: 'peaks', label: 'Peaks', bg1: '#769AC0', bg2: '#456689', bg3: '#22364C' },
  { id: 'pine', label: 'Pine', bg1: '#648E6D', bg2: '#3B5F44', bg3: '#1D3324' },
  { id: 'sun', label: 'Dawn', bg1: '#E5B263', bg2: '#BC7B35', bg3: '#6B3D16' },
  { id: 'moon', label: 'Dusk', bg1: '#746B98', bg2: '#474066', bg3: '#201B36' },
  { id: 'lantern', label: 'Hearth', bg1: '#D67C53', bg2: '#9F4E2E', bg3: '#4F2212' },
  { id: 'compass', label: 'North', bg1: '#619A98', bg2: '#366866', bg3: '#1B3A39' },
  { id: 'leaf', label: 'Botanic', bg1: '#95AA74', bg2: '#637846', bg3: '#344223' },
];

export function UserAvatar({
  avatarId = 'cabin',
  avatarUri,
  size = 48,
}: {
  avatarId?: AvatarId;
  avatarUri?: string | null;
  size?: number;
}) {
  const t = useTheme();
  const meta = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const uid = `${meta.id}_${Math.round(size)}`;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        borderWidth: size >= 56 ? 2 : 1.5,
        borderColor: t.dark ? 'rgba(255,255,255,0.28)' : 'rgba(46,36,28,0.2)',
        backgroundColor: meta.bg3,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: t.colors.shadow,
        shadowOpacity: t.dark ? 0.5 : 0.35,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        elevation: 3,
      }}
    >
      {avatarUri ? (
        <Image source={{ uri: avatarUri }} style={{ width: size, height: size }} resizeMode="cover" />
      ) : (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Defs>
            <LinearGradient id={`bg_${uid}`} x1="0" y1="0" x2="0.4" y2="1">
              <Stop offset="0%" stopColor={meta.bg1} />
              <Stop offset="58%" stopColor={meta.bg2} />
              <Stop offset="100%" stopColor={meta.bg3} />
            </LinearGradient>
            <RadialGradient id={`glow_${uid}`} cx="34%" cy="26%" r="65%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <Stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.06" />
              <Stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
            </RadialGradient>
            <RadialGradient id={`warm_${uid}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFE6A3" stopOpacity="0.82" />
              <Stop offset="55%" stopColor="#F09C4A" stopOpacity="0.26" />
              <Stop offset="100%" stopColor="#F09C4A" stopOpacity="0" />
            </RadialGradient>
            <LinearGradient id={`glass_${uid}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <Stop offset="45%" stopColor="#FFFFFF" stopOpacity="0" />
            </LinearGradient>
            <ClipPath id={`clip_${uid}`}>
              <Circle cx={32} cy={32} r={32} />
            </ClipPath>
          </Defs>

          <G clipPath={`url(#clip_${uid})`}>
            {/* Rich multi-stop sky/medallion backdrop */}
            <Rect width={64} height={64} fill={`url(#bg_${uid})`} />
            <Rect width={64} height={64} fill={`url(#glow_${uid})`} />

            {meta.id === 'cabin' && (
              <G>
                {/* Distant misty alpine silhouette */}
                <Polygon points="-2,48 22,20 44,48" fill="#2A3E2B" opacity={0.48} />
                <Polygon points="28,48 48,26 68,48" fill="#1F3021" opacity={0.55} />
                {/* Ground ridge & shadow */}
                <Ellipse cx={32} cy={56} rx={36} ry={10} fill="#1E2B1E" opacity={0.8} />
                {/* Warm chimney smoke curl */}
                <Path d="M41 21 Q39 15 43 12" stroke="#F4EEE2" strokeWidth={1.6} opacity={0.45} fill="none" strokeLinecap="round" />
                <Rect x={38} y={20} width={5} height={9} rx={1} fill="#6E4E37" />
                {/* Cabin body with shaded side */}
                <Rect x={17} y={33} width={30} height={20} rx={2} fill="#C69D70" />
                <Rect x={17} y={33} width={10} height={20} fill="#9C764C" opacity={0.5} />
                {/* Snow-dusted pitched roof with overhang shadow */}
                <Polygon points="12,35 32,19 52,35" fill="#63432B" />
                <Polygon points="12,33 32,17 52,33 49,35 32,21 15,35" fill="#F2E9DA" />
                <Rect x={17} y={34} width={30} height={2.5} fill="#000000" opacity={0.22} />
                {/* Door & glowing mullioned windows */}
                <Rect x={28} y={40} width={8} height={13} rx={1.5} fill="#4D331E" />
                <Circle cx={34} cy={47} r={0.9} fill="#E8BE6E" />
                <Circle cx={23.5} cy={39.5} r={8} fill={`url(#warm_${uid})`} />
                <Circle cx={40.5} cy={39.5} r={8} fill={`url(#warm_${uid})`} />
                <Rect x={21} y={37} width={5} height={5} rx={1} fill="#FFE5A0" stroke="#5C3D24" strokeWidth={0.9} />
                <Rect x={38} y={37} width={5} height={5} rx={1} fill="#FFE5A0" stroke="#5C3D24" strokeWidth={0.9} />
              </G>
            )}

            {meta.id === 'peaks' && (
              <G>
                {/* Luminous sun halo */}
                <Circle cx={44} cy={18} r={14} fill={`url(#warm_${uid})`} />
                <Circle cx={44} cy={18} r={5.8} fill="#FFF0C4" />
                {/* Far atmospheric ridge */}
                <Polygon points="-4,56 16,28 38,56" fill="#5D7D9E" opacity={0.75} />
                {/* Primary peak with lit vs shaded faces */}
                <Polygon points="6,56 27,18 48,56" fill="#DDE8F2" />
                <Polygon points="27,18 48,56 27,56" fill="#8AA6C2" />
                <Polygon points="27,18 20,30 26,27 27,29" fill="#FFFFFF" />
                <Polygon points="27,18 34,31 28,28 27,29" fill="#D1E0EE" />
                {/* Secondary ridge */}
                <Polygon points="24,58 43,25 66,58" fill="#6D8DAA" />
                <Polygon points="43,25 66,58 43,58" fill="#46627E" />
                <Polygon points="43,25 38,34 43,32" fill="#EEF4F9" />
                {/* Mist band */}
                <Rect x={0} y={46} width={64} height={10} fill="#FFFFFF" opacity={0.14} />
                {/* Foreground pine silhouettes */}
                <Path d="M-2 60 L6 46 L14 60 L22 50 L30 60 L44 48 L56 60 L66 52 L66 64 L-2 64 Z" fill="#1F3242" />
              </G>
            )}

            {meta.id === 'pine' && (
              <G>
                <Circle cx={32} cy={22} r={20} fill={`url(#warm_${uid})`} opacity={0.45} />
                {/* Distant background pines */}
                <Polygon points="14,54 22,34 30,54" fill="#2A4732" opacity={0.55} />
                <Polygon points="38,54 46,36 54,54" fill="#2A4732" opacity={0.55} />
                {/* Ground shadow */}
                <Ellipse cx={32} cy={55} rx={18} ry={4} fill="#142318" opacity={0.6} />
                {/* Trunk */}
                <Rect x={29.5} y={45} width={5} height={10} rx={1} fill="#5C3F2B" />
                {/* Layered pine boughs with lit left vs shaded right */}
                <Polygon points="32,10 19,29 45,29" fill="#7EA883" />
                <Polygon points="32,10 32,29 45,29" fill="#4F7955" />
                <Polygon points="32,20 15,40 49,40" fill="#89B48C" />
                <Polygon points="32,20 32,40 49,40" fill="#537E59" />
                <Polygon points="32,30 12,48 52,48" fill="#E6EFE0" />
                <Polygon points="32,30 32,48 52,48" fill="#B5CEB1" />
                {/* Tiny snow glints */}
                <Path d="M27 20 L32 13 L35 19" fill="#F8FAF5" opacity={0.8} />
              </G>
            )}

            {meta.id === 'sun' && (
              <G>
                <Circle cx={32} cy={31} r={26} fill={`url(#warm_${uid})`} />
                <Circle cx={32} cy={31} r={16} fill="#FFE8A8" opacity={0.32} />
                <Circle cx={32} cy={31} r={11} fill="#FFF2C6" />
                {/* Layered sunlit horizon hills */}
                <Path d="M-2 46 Q18 35 36 42 T66 38 L66 64 L-2 64 Z" fill="#9A5C28" opacity={0.72} />
                <Path d="M-2 50 Q22 42 40 48 T66 44 L66 64 L-2 64 Z" fill="#5F3515" />
                {/* Shimmering sun reflection stripe */}
                <Line x1={26} y1={52} x2={38} y2={52} stroke="#FFE7B0" strokeWidth={1.6} opacity={0.55} strokeLinecap="round" />
              </G>
            )}

            {meta.id === 'moon' && (
              <G>
                <Circle cx={30} cy={29} r={20} fill="#EAE1FA" opacity={0.14} />
                <Path d="M40 16a14 14 0 1 1-16 17 11.5 11.5 0 0 0 16-17z" fill="#F8F0DF" />
                {/* Subtle moon crater shadow */}
                <Path d="M35 28a10 10 0 0 1-11 6 11.5 11.5 0 0 0 14-12 10 10 0 0 1-3 6z" fill="#D5C8AE" opacity={0.4} />
                {/* Sparkling stars */}
                <Path d="M16 18 l1 2.8 2.8 1 -2.8 1 -1 2.8 -1 -2.8 -2.8 -1 2.8 -1 z" fill="#FFF7E2" />
                <Circle cx={48} cy={36} r={1.6} fill="#FFF7E2" opacity={0.9} />
                <Circle cx={44} cy={14} r={1.2} fill="#FFF7E2" opacity={0.75} />
                <Circle cx={19} cy={41} r={1.1} fill="#FFF7E2" opacity={0.7} />
                {/* Twilight hill horizon */}
                <Path d="M-2 50 Q20 42 42 48 T66 46 L66 64 L-2 64 Z" fill="#181429" />
              </G>
            )}

            {meta.id === 'lantern' && (
              <G>
                <Circle cx={32} cy={35} r={26} fill={`url(#warm_${uid})`} />
                <Ellipse cx={32} cy={52} rx={15} ry={4} fill="#2A120A" opacity={0.5} />
                {/* Handle */}
                <Path d="M26 24 v-5 a6 6 0 0 1 12 0 v5" fill="none" stroke="#3F2113" strokeWidth={2.6} />
                <Path d="M26 24 v-5 a6 6 0 0 1 12 0 v5" fill="none" stroke="#D89A6C" strokeWidth={1.1} />
                {/* Glass housing */}
                <Rect x={22} y={24} width={20} height={24} rx={4.5} fill="#FBE8C2" stroke="#3B1E10" strokeWidth={2.2} />
                {/* Glowing candle flame */}
                <Path d="M32 29 C35.5 34 36.5 38 34.5 41 C33 42.5 31 42.5 29.5 41 C27.5 38 28.5 34 32 29 Z" fill="#F08A32" />
                <Path d="M32 33 C34 36 34 38.5 33 40 C32.3 40.8 31.7 40.8 31 40 C30 38.5 30 36 32 33 Z" fill="#FFF4C2" />
                {/* Top & bottom caps */}
                <Rect x={20} y={22} width={24} height={4} rx={2} fill="#3B1E10" />
                <Rect x={20} y={47} width={24} height={4.5} rx={2} fill="#3B1E10" />
                {/* Vertical glass highlight */}
                <Line x1={26} y1={28} x2={26} y2={44} stroke="#FFFFFF" strokeWidth={1.6} opacity={0.55} strokeLinecap="round" />
              </G>
            )}

            {meta.id === 'compass' && (
              <G>
                <Circle cx={32} cy={32} r={22} fill="#162E2D" opacity={0.45} />
                <Circle cx={32} cy={32} r={19} fill="none" stroke="#E4F2F0" strokeWidth={2.4} />
                <Circle cx={32} cy={32} r={15.5} fill="none" stroke="#E4F2F0" strokeWidth={0.9} opacity={0.45} />
                {/* Cardinal ticks */}
                <Line x1={32} y1={13} x2={32} y2={17} stroke="#E4F2F0" strokeWidth={1.8} />
                <Line x1={32} y1={47} x2={32} y2={51} stroke="#E4F2F0" strokeWidth={1.8} />
                <Line x1={13} y1={32} x2={17} y2={32} stroke="#E4F2F0" strokeWidth={1.8} />
                <Line x1={47} y1={32} x2={51} y2={32} stroke="#E4F2F0" strokeWidth={1.8} />
                {/* Sculpted compass star */}
                <Polygon points="32,16 37,32 32,32" fill="#E88862" />
                <Polygon points="32,16 27,32 32,32" fill="#C46642" />
                <Polygon points="32,48 37,32 32,32" fill="#EBF4F2" />
                <Polygon points="32,48 27,32 32,32" fill="#A9C7C4" />
                <Circle cx={32} cy={32} r={3.2} fill="#21403F" stroke="#F4EFE2" strokeWidth={1.2} />
              </G>
            )}

            {meta.id === 'leaf' && (
              <G>
                <Circle cx={34} cy={30} r={22} fill={`url(#warm_${uid})`} opacity={0.28} />
                {/* Subtle shadow leaf behind */}
                <Path d="M18 50 C14 34 22 20 38 18 C40 30 32 44 18 50 Z" fill="#3B502A" opacity={0.45} />
                {/* Foreground sunlit botanical leaf */}
                <Path d="M19 48 C18 26 32 14 48 16 C50 32 38 48 19 48 Z" fill="#EEF4E2" />
                <Path d="M19 48 C34 46 48 32 48 16 L19 48 Z" fill="#C8D9AF" opacity={0.75} />
                {/* Midrib & delicate lateral veins */}
                <Path d="M16 51 Q30 34 44 20" stroke="#4D6137" strokeWidth={2.2} strokeLinecap="round" fill="none" />
                <Line x1={27} y1={38} x2={25} y2={30} stroke="#5E7445" strokeWidth={1.2} strokeLinecap="round" />
                <Line x1={33} y1={31} x2={31} y2={23} stroke="#5E7445" strokeWidth={1.2} strokeLinecap="round" />
                <Line x1={28} y1={37} x2={37} y2={36} stroke="#5E7445" strokeWidth={1.2} strokeLinecap="round" />
                <Line x1={34} y1={30} x2={42} y2={29} stroke="#5E7445" strokeWidth={1.2} strokeLinecap="round" />
                {/* Tiny morning dewdrop */}
                <Circle cx={29} cy={27} r={1.8} fill="#FFFFFF" opacity={0.75} />
              </G>
            )}

            {/* Subtle top glass specular arc & inner rim bevel */}
            <Ellipse cx={32} cy={6} rx={28} ry={16} fill={`url(#glass_${uid})`} />
            <Circle cx={32} cy={32} r={30.8} fill="none" stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={1.2} />
          </G>
        </Svg>
      )}
    </View>
  );
}
