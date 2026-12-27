// Lush illustrated Room component powered by real clock, task completion, roomTheme,
// and live Open-Meteo weather (rain, snow, clouds, fog, storm, clear sun/moon & stars).
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme';
import { useWeather } from '../lib/store/weather';
import { useSettings } from '../lib/store/settings';
import { formatTemp } from '../lib/weather';
import { WeatherCondition } from '../lib/types';
import { GlassSurface } from './GlassSurface';
import { Icon, weatherIconName } from './Icons';
import { Text } from './Text';

export type RoomTimeState = 'morning' | 'afternoon' | 'sunset' | 'night';

export function roomStateForHour(h: number): RoomTimeState {
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 20) return 'sunset';
  return 'night';
}

export function useLiveRoomState(): RoomTimeState {
  const [state, setState] = useState<RoomTimeState>(() => roomStateForHour(new Date().getHours()));
  useEffect(() => {
    const id = setInterval(() => setState(roomStateForHour(new Date().getHours())), 60_000);
    return () => clearInterval(id);
  }, []);
  return state;
}

const PALETTES: Record<RoomTimeState, {
  wallTop: string; wallBot: string; floorTop: string; floorBot: string;
  skyTop: string; skyBot: string; tint: string; tintOpacity: number;
  lampOn: boolean; stars: boolean; frameColor: string;
}> = {
  morning: {
    wallTop: '#EDE0CB', wallBot: '#E4D2B7', floorTop: '#D6BF9F', floorBot: '#C9B08E',
    skyTop: '#F9DCAA', skyBot: '#FCEFD6', tint: '#F6E1B8', tintOpacity: 0.10,
    lampOn: false, stars: false, frameColor: '#F5EDE0',
  },
  afternoon: {
    wallTop: '#EFE4D1', wallBot: '#E5D5BC', floorTop: '#D7C2A3', floorBot: '#CAAE8B',
    skyTop: '#8FB4D1', skyBot: '#CFE1EE', tint: '#FFFFFF', tintOpacity: 0,
    lampOn: false, stars: false, frameColor: '#F6EFE2',
  },
  sunset: {
    wallTop: '#E8CFC0', wallBot: '#DEC0AE', floorTop: '#CFAF97', floorBot: '#BF9D84',
    skyTop: '#B56E66', skyBot: '#F2B88C', tint: '#E89D72', tintOpacity: 0.14,
    lampOn: true, stars: false, frameColor: '#F2E5D7',
  },
  night: {
    wallTop: '#3E3B4A', wallBot: '#312E3C', floorTop: '#2A2633', floorBot: '#211E29',
    skyTop: '#161D36', skyBot: '#2A355C', tint: '#1C223B', tintOpacity: 0.24,
    lampOn: true, stars: true, frameColor: '#8B8494',
  },
};

interface Props {
  state?: RoomTimeState;
  rain?: boolean;
  weatherOverride?: WeatherCondition | null;
  completion?: number;
  height?: number;
  showWeatherBadge?: boolean;
}

export function Room({
  state,
  rain = false,
  weatherOverride,
  completion = 0,
  height = 178,
  showWeatherBadge = true,
}: Props) {
  const live = useLiveRoomState();
  const t = useTheme();
  const roomTheme = useSettings((s) => s.roomTheme);
  const weatherSnap = useWeather((s) => s.snapshot);
  const tempUnit = useWeather((s) => s.tempUnit);
  const s = state ?? live;
  const p = PALETTES[s];
  const condition: WeatherCondition | null =
    weatherOverride !== undefined ? weatherOverride : rain ? 'rain' : weatherSnap?.condition ?? null;
  const lampOn = p.lampOn || completion >= 0.99 || condition === 'storm' || condition === 'rain';
  const glowBoost = 0.08 + completion * 0.16;

  // Gentle breathing animation for the companion character and soft steam/glow
  const breath = useSharedValue(0);
  useEffect(() => {
    if (t.reduceMotion) {
      breath.value = 0;
      return;
    }
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [t.reduceMotion, breath]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: 0.92 + breath.value * 0.08,
    transform: [{ scale: 1 + breath.value * 0.006 }],
  }));

  const isCloudy = condition === 'cloudy' || condition === 'partly_cloudy' || condition === 'rain' || condition === 'snow' || condition === 'storm';
  const isRaining = condition === 'rain' || condition === 'storm';
  const isSnowing = condition === 'snow';
  const isFoggy = condition === 'fog';
  const isSunny = (s === 'morning' || s === 'afternoon') && (!condition || condition === 'clear' || condition === 'partly_cloudy');

  return (
    <View
      accessible
      accessibilityLabel={`Your room, ${s}${condition ? `, ${condition}` : ''}. ${Math.round(completion * 100)} percent of today done.`}
      style={{
        borderRadius: t.radius.lg,
        overflow: 'hidden',
        backgroundColor: p.wallTop,
        borderWidth: 1,
        borderColor: t.dark ? 'rgba(255,255,255,0.10)' : 'rgba(46,36,28,0.10)',
        shadowColor: t.colors.shadow,
        shadowOpacity: t.dark ? 0.5 : 0.75,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 6 },
        elevation: 4,
      }}
    >
      <Animated.View style={pulseStyle}>
        <Svg width="100%" height={height} viewBox="0 0 340 176" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <SvgLinearGradient id="ndWall" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={p.wallTop} />
              <Stop offset="100%" stopColor={p.wallBot} />
            </SvgLinearGradient>
            <SvgLinearGradient id="ndFloor" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={p.floorTop} />
              <Stop offset="100%" stopColor={p.floorBot} />
            </SvgLinearGradient>
            <SvgLinearGradient id="ndSky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={condition === 'storm' ? '#363C52' : condition === 'cloudy' ? '#95A2B0' : p.skyTop} />
              <Stop offset="100%" stopColor={condition === 'storm' ? '#515A73' : condition === 'cloudy' ? '#BCC6CE' : p.skyBot} />
            </SvgLinearGradient>
            <RadialGradient id="ndLampGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFE6A8" stopOpacity={String(0.58 + glowBoost)} />
              <Stop offset="45%" stopColor="#F5C374" stopOpacity={String(0.24 + glowBoost * 0.4)} />
              <Stop offset="100%" stopColor="#F5C374" stopOpacity="0" />
            </RadialGradient>
            <SvgLinearGradient id="ndSunbeam" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#FFF2D0" stopOpacity="0.28" />
              <Stop offset="100%" stopColor="#FFF2D0" stopOpacity="0" />
            </SvgLinearGradient>
            <ClipPath id="ndWindowClip">
              <Rect x={34} y={24} width={86} height={74} rx={8} />
            </ClipPath>
          </Defs>

          {/* Wall, wainscoting line, floor */}
          <Rect x={0} y={0} width={340} height={132} fill="url(#ndWall)" />
          <Rect x={0} y={128} width={340} height={4} fill="rgba(46,36,28,0.08)" />
          <Rect x={0} y={132} width={340} height={44} fill="url(#ndFloor)" />
          {/* subtle floorboards */}
          <Line x1={0} y1={146} x2={340} y2={146} stroke="rgba(46,36,28,0.06)" strokeWidth={1} />
          <Line x1={0} y1={162} x2={340} y2={162} stroke="rgba(46,36,28,0.06)" strokeWidth={1} />

          {/* Sunbeam across the room */}
          {isSunny && (
            <Polygon points="34,24 120,24 236,176 112,176" fill="url(#ndSunbeam)" />
          )}

          {/* Window frame & living weather sky */}
          <G>
            <Rect x={28} y={18} width={98} height={86} rx={12} fill={p.frameColor} opacity={0.95} />
            <G clipPath="url(#ndWindowClip)">
              <Rect x={34} y={24} width={86} height={74} fill="url(#ndSky)" />
              {/* Distant hills inside window */}
              <Path d="M30 88 Q58 68 84 82 T124 78 L124 100 L30 100 Z" fill={s === 'night' ? '#1E2538' : '#7D9277'} opacity={0.55} />
              {/* Sun or Moon */}
              {s === 'night' && !isCloudy && (
                <Path d="M97 39a8 8 0 1 1-9.2 9.2 6.8 6.8 0 0 0 9.2-9.2z" fill="#F5EBD4" />
              )}
              {isSunny && !isFoggy && (
                <Circle cx={94} cy={42} r={11} fill={s === 'morning' ? '#FFE4A0' : '#FFF3C4'} opacity={0.9} />
              )}
              {/* Twinkling stars at night */}
              {p.stars && !isCloudy && (
                <G fill="#F6EEDC">
                  <Circle cx={48} cy={36} r={1.4} opacity={0.95} />
                  <Circle cx={64} cy={46} r={1.0} opacity={0.7} />
                  <Circle cx={82} cy={32} r={1.2} opacity={0.85} />
                  <Circle cx={108} cy={56} r={1.1} opacity={0.8} />
                  <Circle cx={52} cy={62} r={0.9} opacity={0.65} />
                </G>
              )}
              {/* Soft clouds */}
              {isCloudy && (
                <G fill={condition === 'storm' ? '#3F465C' : s === 'night' ? '#4C5675' : '#F4EEE2'} opacity={0.88}>
                  <Ellipse cx={58} cy={45} rx={18} ry={8} />
                  <Ellipse cx={72} cy={42} rx={14} ry={7} />
                  <Ellipse cx={96} cy={52} rx={16} ry={7} />
                </G>
              )}
              {/* Fog drift layers */}
              {isFoggy && (
                <G fill="#EDE8DF" opacity={0.55}>
                  <Rect x={34} y={56} width={86} height={8} rx={4} />
                  <Rect x={34} y={70} width={86} height={10} rx={5} />
                </G>
              )}
              {/* Rain streaks */}
              {isRaining && (
                <G stroke={s === 'night' ? '#B2CBE8' : '#587899'} strokeWidth={1.5} strokeLinecap="round" opacity={0.78}>
                  <Line x1={46} y1={32} x2={41} y2={44} />
                  <Line x1={62} y1={28} x2={57} y2={40} />
                  <Line x1={80} y1={34} x2={75} y2={46} />
                  <Line x1={98} y1={28} x2={93} y2={40} />
                  <Line x1={52} y1={56} x2={47} y2={68} />
                  <Line x1={72} y1={60} x2={67} y2={72} />
                  <Line x1={92} y1={54} x2={87} y2={66} />
                  <Line x1={108} y1={64} x2={103} y2={76} />
                </G>
              )}
              {/* Storm lightning bolt */}
              {condition === 'storm' && (
                <Polygon points="76,46 69,62 76,62 71,78 85,58 78,58" fill="#FFE082" opacity={0.92} />
              )}
              {/* Snow flurries */}
              {isSnowing && (
                <G fill="#FAF6EE" opacity={0.92}>
                  <Circle cx={44} cy={38} r={2} />
                  <Circle cx={62} cy={48} r={1.6} />
                  <Circle cx={82} cy={36} r={1.8} />
                  <Circle cx={102} cy={52} r={2} />
                  <Circle cx={54} cy={70} r={1.7} />
                  <Circle cx={74} cy={66} r={1.5} />
                  <Circle cx={94} cy={74} r={1.9} />
                </G>
              )}
            </G>
            {/* Mullions & sill */}
            <Rect x={75} y={24} width={3.5} height={74} fill={p.frameColor} opacity={0.95} />
            <Rect x={34} y={59} width={86} height={3.5} fill={p.frameColor} opacity={0.95} />
            <Rect x={24} y={102} width={106} height={5} rx={2.5} fill="#C9B294" />
          </G>

          {/* Cozy shelf + books + trailing ivy */}
          <G>
            <Rect x={162} y={38} width={68} height={5} rx={2} fill="#9C7F5C" />
            <Rect x={168} y={22} width={10} height={16} rx={2} fill="#B55B3A" />
            <Rect x={180} y={20} width={11} height={18} rx={2} fill="#5E7F5B" />
            <Rect x={193} y={24} width={9} height={14} rx={2} fill="#4F6F92" />
            <Rect x={204} y={26} width={10} height={12} rx={2} fill="#B17B26" />
            {roomTheme !== 'minimal' && (
              <G fill="#587A55">
                <Ellipse cx={220} cy={45} rx={3.5} ry={2.2} />
                <Ellipse cx={223} cy={52} rx={3.2} ry={2} />
                <Ellipse cx={219} cy={59} rx={3.4} ry={2.1} />
                <Ellipse cx={222} cy={67} rx={3} ry={1.8} />
                <Path d="M220 38 Q224 54 220 70" stroke="#476644" strokeWidth={1.2} fill="none" />
              </G>
            )}
          </G>

          {/* Wall clock */}
          <G>
            <Circle cx={264} cy={50} r={13} fill={s === 'night' ? '#4C4759' : '#F3EBDC'} stroke="#B99F7E" strokeWidth={2} />
            <Line x1={264} y1={50} x2={264} y2={42} stroke={s === 'night' ? '#F2EBE0' : '#4A3C2E'} strokeWidth={1.6} strokeLinecap="round" />
            <Line x1={264} y1={50} x2={270} y2={52} stroke="#B55B3A" strokeWidth={1.4} strokeLinecap="round" />
            <Circle cx={264} cy={50} r={1.6} fill="#B17B26" />
          </G>

          {/* Desk + laptop + steaming coffee mug */}
          <G>
            <Rect x={232} y={108} width={88} height={6} rx={2} fill="#9C7F5C" />
            <Rect x={238} y={114} width={5.5} height={28} rx={1} fill="#876B4A" />
            <Rect x={309} y={114} width={5.5} height={28} rx={1} fill="#876B4A" />
            {/* Laptop */}
            <Rect x={252} y={92} width={38} height={16} rx={3} fill="#3F3B47" />
            <Rect x={254} y={94} width={34} height={11} rx={1.5} fill={lampOn ? '#7391B0' : '#586778'} opacity={0.9} />
            <Rect x={248} y={106.5} width={46} height={2.5} rx={1} fill="#5C5663" />
            {/* Mug + soft steam */}
            <Rect x={296} y={100} width={8} height={8} rx={1.8} fill="#E8DCC6" />
            <Path d="M298 96 Q296.5 92 299 89" stroke="#F4ECE0" strokeWidth={1.1} fill="none" opacity={0.55} strokeLinecap="round" />
            <Path d="M302 95 Q303.5 91 301 88" stroke="#F4ECE0" strokeWidth={1.1} fill="none" opacity={0.45} strokeLinecap="round" />
          </G>

          {/* Warm desk lamp */}
          <G>
            {lampOn && <Circle cx={312} cy={92} r={42} fill="url(#ndLampGlow)" />}
            <Line x1={314} y1={108} x2={314} y2={84} stroke="#B55B3A" strokeWidth={3.8} strokeLinecap="round" />
            <Path d="M302 85 h24 l-4 -9 h-16 z" fill="#B55B3A" />
            {lampOn && <Ellipse cx={314} cy={86} rx={9} ry={3} fill="#FFF2C2" opacity={0.9} />}
          </G>

          {/* Potted plants (extra lush in plant theme) */}
          <G>
            <Rect x={36} y={118} width={18} height={16} rx={3} fill="#B55B3A" />
            <Rect x={34} y={116} width={22} height={4} rx={2} fill="#C66D4B" />
            <Path d="M45 116 C40 100 32 98 34 107 C33 94 45 89 45 104 C45 89 57 94 56 107 C58 98 50 100 45 116 z" fill="#52754E" />
            {roomTheme === 'plant' && (
              <G>
                <Rect x={66} y={122} width={14} height={12} rx={2.5} fill="#9D856B" />
                <Ellipse cx={70} cy={116} rx={5} ry={8} fill="#6E9467" transform="rotate(-18 70 116)" />
                <Ellipse cx={77} cy={115} rx={5} ry={8} fill="#4D6E48" transform="rotate(20 77 115)" />
              </G>
            )}
          </G>

          {/* Woven rug + cozy companion character */}
          <Ellipse cx={162} cy={150} rx={54} ry={13} fill={s === 'night' ? '#495252' : '#BCCAB2'} opacity={0.85} />
          <Ellipse cx={162} cy={150} rx={44} ry={9.5} fill="none" stroke={s === 'night' ? '#6D7872' : '#96AC8C'} strokeWidth={1.5} strokeDasharray="4 4" />
          <G>
            {/* ears */}
            <Rect x={151} y={112} width={5.5} height={15} rx={2.8} fill="#F4ECDE" />
            <Rect x={167} y={112} width={5.5} height={15} rx={2.8} fill="#F4ECDE" />
            <Rect x={152.8} y={115} width={2} height={9} rx={1} fill="#EBC8B0" opacity={0.7} />
            <Rect x={168.8} y={115} width={2} height={9} rx={1} fill="#EBC8B0" opacity={0.7} />
            {/* body */}
            <Ellipse cx={162} cy={138} rx={17} ry={14} fill="#F4ECDE" />
            {/* face */}
            <Circle cx={155.5} cy={135.5} r={1.8} fill="#2E241C" />
            <Circle cx={168.5} cy={135.5} r={1.8} fill="#2E241C" />
            <Circle cx={150.5} cy={139} r={2.8} fill="#EBC8B0" opacity={0.75} />
            <Circle cx={173.5} cy={139} r={2.8} fill="#EBC8B0" opacity={0.75} />
            <Path d={completion >= 0.5 ? 'M158.5 141.5 q3.5 3.4 7 0' : 'M159 141.5 q3 2.2 6 0'} stroke="#2E241C" strokeWidth={1.5} fill="none" strokeLinecap="round" />
          </G>

          {/* Completion sparkles */}
          {completion >= 0.4 && (
            <G fill="#E4B263" opacity={0.85}>
              <Path d="M136 92 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 z" />
              {completion >= 0.8 && (
                <Path d="M214 76 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 z" />
              )}
            </G>
          )}

          {/* Subtle ambient time tint */}
          <Rect
            x={0}
            y={0}
            width={340}
            height={176}
            fill={p.tint}
            opacity={Math.max(0, p.tintOpacity - completion * 0.05)}
          />
        </Svg>
      </Animated.View>

      {showWeatherBadge && weatherSnap && (
        <View style={styles.badgePos}>
          <GlassSurface borderRadius={t.radius.pill} intensity={28} contentStyle={styles.badgeInner}>
            <Icon name={weatherIconName(weatherSnap.condition, weatherSnap.isDay)} size={14} color={t.colors.ink} />
            <Text variant="caption" style={{ fontFamily: 'Karla_700Bold', color: t.colors.ink }}>
              {formatTemp(weatherSnap.tempC, tempUnit)}
            </Text>
          </GlassSurface>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badgePos: { position: 'absolute', top: 10, right: 10 },
  badgeInner: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5 },
});
