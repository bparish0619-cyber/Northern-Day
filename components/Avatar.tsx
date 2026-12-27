import React from 'react';
import { Image, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import { AvatarId } from '../lib/types';
import { useTheme } from '../theme';

export const AVATAR_OPTIONS: { id: AvatarId; label: string; bg1: string; bg2: string }[] = [
  { id: 'cabin', label: 'Cabin', bg1: '#5E7C5A', bg2: '#3B5239' },
  { id: 'peaks', label: 'Peaks', bg1: '#5A7B9E', bg2: '#37516E' },
  { id: 'pine', label: 'Pine', bg1: '#4D7356', bg2: '#2D4834' },
  { id: 'sun', label: 'Dawn', bg1: '#C99549', bg2: '#9E682B' },
  { id: 'moon', label: 'Dusk', bg1: '#5B5478', bg2: '#37324C' },
  { id: 'lantern', label: 'Hearth', bg1: '#B86442', bg2: '#854026' },
  { id: 'compass', label: 'North', bg1: '#4D7E7D', bg2: '#2F5554' },
  { id: 'leaf', label: 'Botanic', bg1: '#7B8F60', bg2: '#50623A' },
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
  const gradId = `avGrad_${meta.id}`;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        borderWidth: 1.5,
        borderColor: t.dark ? 'rgba(255,255,255,0.22)' : 'rgba(46,36,28,0.16)',
        backgroundColor: meta.bg2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {avatarUri ? (
        <Image source={{ uri: avatarUri }} style={{ width: size, height: size }} resizeMode="cover" />
      ) : (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Defs>
            <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={meta.bg1} />
              <Stop offset="100%" stopColor={meta.bg2} />
            </LinearGradient>
          </Defs>
          <Rect width={64} height={64} fill={`url(#${gradId})`} />

          {meta.id === 'cabin' && (
            <>
              <Polygon points="8,46 28,22 44,46" fill="#314231" opacity={0.45} />
              <Polygon points="14,34 32,20 50,34" fill="#E8DCC6" />
              <Rect x={18} y={33} width={28} height={19} rx={2} fill="#C9A87E" />
              <Rect x={28} y={40} width={8} height={12} rx={1.5} fill="#5C4028" />
              <Rect x={21} y={37} width={5} height={5} rx={1} fill="#FFE29E" />
              <Rect x={38} y={37} width={5} height={5} rx={1} fill="#FFE29E" />
            </>
          )}
          {meta.id === 'peaks' && (
            <>
              <Circle cx={44} cy={18} r={6} fill="#F8E7B9" />
              <Polygon points="6,52 26,20 46,52" fill="#DCE6EE" />
              <Polygon points="26,20 20,30 26,28 32,30" fill="#FFFFFF" />
              <Polygon points="26,52 42,26 58,52" fill="#A9C1D4" />
            </>
          )}
          {meta.id === 'pine' && (
            <>
              <Polygon points="32,12 18,32 25,32 16,46 48,46 39,32 46,32" fill="#E4EFE0" />
              <Rect x={29} y={46} width={6} height={8} rx={1} fill="#6F4E37" />
            </>
          )}
          {meta.id === 'sun' && (
            <>
              <Circle cx={32} cy={30} r={12} fill="#FCE8B2" />
              <Path d="M12 46 Q24 38 36 44 T56 42 L56 64 L12 64 Z" fill="#6E4720" opacity={0.45} />
            </>
          )}
          {meta.id === 'moon' && (
            <>
              <Path d="M39 18a14 14 0 1 1-16 16 11.5 11.5 0 0 0 16-16z" fill="#F5EBDA" />
              <Circle cx={18} cy={20} r={1.8} fill="#F5EBDA" />
              <Circle cx={48} cy={40} r={1.5} fill="#F5EBDA" />
              <Circle cx={44} cy={16} r={1.2} fill="#F5EBDA" />
            </>
          )}
          {meta.id === 'lantern' && (
            <>
              <Circle cx={32} cy={34} r={18} fill="#FFE2A1" opacity={0.28} />
              <Rect x={24} y={24} width={16} height={22} rx={4} fill="#F7E3B8" stroke="#4D2918" strokeWidth={2.5} />
              <Path d="M27 24 v-4 a5 5 0 0 1 10 0 v4" fill="none" stroke="#F4D8B8" strokeWidth={2.5} />
              <Circle cx={32} cy={35} r={4.5} fill="#FFAE4A" />
            </>
          )}
          {meta.id === 'compass' && (
            <>
              <Circle cx={32} cy={32} r={18} fill="none" stroke="#E4F0EE" strokeWidth={2.5} />
              <Polygon points="32,16 37,32 32,48 27,32" fill="#E4F0EE" />
              <Polygon points="32,16 37,32 32,32" fill="#E08C68" />
              <Circle cx={32} cy={32} r={2.5} fill="#2F5554" />
            </>
          )}
          {meta.id === 'leaf' && (
            <>
              <Path d="M20 46 C20 26 32 16 46 18 C48 32 38 46 20 46 Z" fill="#EBF2DF" />
              <Path d="M20 46 L42 22" stroke="#50623A" strokeWidth={2.2} strokeLinecap="round" />
            </>
          )}
        </Svg>
      )}
    </View>
  );
}
