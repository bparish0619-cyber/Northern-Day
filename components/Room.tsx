// Living illustrated Rooms powered by real clock, task completion, selectable room theme,
// and live Open-Meteo weather (sun, clouds, fog, rain, snow, storm, moon & stars).
// Default room is a cozy timber cabin in the mountains, with 3 distinct alternatives.
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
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
import { useTheme } from '../theme';
import { useWeather } from '../lib/store/weather';
import { RoomTheme, useSettings } from '../lib/store/settings';
import { petBondTitle, petLevel, usePet } from '../lib/store/pet';
import { formatTemp } from '../lib/weather';
import { WeatherCondition, PetType } from '../lib/types';
import LottieView from 'lottie-react-native';
import { GlassSurface } from './GlassSurface';
import { Icon, weatherIconName } from './Icons';
import { PET_OPTIONS, RoomPet } from './RoomPet';
import { Text } from './Text';

const CABIN_FLAME_SOURCE = require('../assets/lottie/cabin-flame.json');

export type RoomTimeState = 'morning' | 'afternoon' | 'sunset' | 'night';
export type CanonicalRoomTheme = 'cabin' | 'loft' | 'greenhouse' | 'library';

export const ROOM_THEME_OPTIONS: { id: CanonicalRoomTheme; label: string; subtitle: string }[] = [
  { id: 'cabin', label: 'Mountain Cabin', subtitle: 'Timber, hearth & alpine peaks' },
  { id: 'loft', label: 'Skyline Loft', subtitle: 'Arched glass & city horizon' },
  { id: 'greenhouse', label: 'Botanical Nook', subtitle: 'Sunroom ferns & clay pots' },
  { id: 'library', label: 'Quiet Study', subtitle: 'Bookshelves & banker’s lamp' },
];

export function normalizeRoomTheme(theme?: RoomTheme): CanonicalRoomTheme {
  if (theme === 'loft') return 'loft';
  if (theme === 'greenhouse' || theme === 'plant') return 'greenhouse';
  if (theme === 'library' || theme === 'minimal') return 'library';
  return 'cabin';
}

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

const SKY_PALETTES: Record<RoomTimeState, { skyTop: string; skyBot: string; tint: string; tintOpacity: number; lampOn: boolean; stars: boolean }> = {
  morning: { skyTop: '#F3CFA0', skyBot: '#FCEFD6', tint: '#F6E1B8', tintOpacity: 0.08, lampOn: false, stars: false },
  afternoon: { skyTop: '#7EA7CC', skyBot: '#CCE0EE', tint: '#FFFFFF', tintOpacity: 0, lampOn: false, stars: false },
  sunset: { skyTop: '#9E5C5E', skyBot: '#F2B284', tint: '#E89D72', tintOpacity: 0.13, lampOn: true, stars: false },
  night: { skyTop: '#141B33', skyBot: '#29355B', tint: '#161C34', tintOpacity: 0.24, lampOn: true, stars: true },
};

const PET_ANCHOR: Record<CanonicalRoomTheme, { x: number; y: number }> = {
  cabin: { x: 158, y: 141 },
  loft: { x: 158, y: 139 },
  greenhouse: { x: 170, y: 137 },
  library: { x: 170, y: 141 },
};

interface Props {
  state?: RoomTimeState;
  themeOverride?: CanonicalRoomTheme;
  petOverride?: PetType;
  animatePet?: boolean;
  showPetHud?: boolean;
  rain?: boolean;
  weatherOverride?: WeatherCondition | null;
  completion?: number;
  height?: number;
  showWeatherBadge?: boolean;
}

export function Room({
  state,
  themeOverride,
  petOverride,
  animatePet = true,
  showPetHud = false,
  rain = false,
  weatherOverride,
  completion = 0,
  height = 186,
  showWeatherBadge = true,
}: Props) {
  const live = useLiveRoomState();
  const t = useTheme();
  const storedTheme = useSettings((s) => s.roomTheme);
  const storedPet = useSettings((s) => s.petType);
  const reduceMotion = useSettings((s) => s.reduceMotion);
  const weatherSnap = useWeather((s) => s.snapshot);
  const tempUnit = useWeather((s) => s.tempUnit);
  const petCare = usePet();
  const [boxWidth, setBoxWidth] = useState(340);

  useEffect(() => {
    if (showPetHud) {
      petCare.applyDecay();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPetHud]);

  const s = state ?? live;
  const room = themeOverride ?? normalizeRoomTheme(storedTheme);
  const pet: PetType = petOverride ?? storedPet ?? 'bunny';
  const petMeta = PET_OPTIONS.find((o) => o.id === pet) ?? PET_OPTIONS[2];
  const sky = SKY_PALETTES[s];
  const condition: WeatherCondition | null =
    weatherOverride !== undefined ? weatherOverride : rain ? 'rain' : weatherSnap?.condition ?? null;
  const lampOn = sky.lampOn || completion >= 0.99 || condition === 'storm' || condition === 'rain';
  const isCloudy = condition === 'cloudy' || condition === 'partly_cloudy' || condition === 'rain' || condition === 'snow' || condition === 'storm';
  const isRaining = condition === 'rain' || condition === 'storm';
  const isSnowing = condition === 'snow';
  const isFoggy = condition === 'fog';
  const isSunny = (s === 'morning' || s === 'afternoon') && (!condition || condition === 'clear' || condition === 'partly_cloudy');
  const night = s === 'night';

  const skyTopColor = condition === 'storm' ? '#2F354A' : condition === 'cloudy' ? '#8C99A8' : sky.skyTop;
  const skyBotColor = condition === 'storm' ? '#4B546E' : condition === 'cloudy' ? '#B9C4CD' : sky.skyBot;

  const scale = Math.max(boxWidth / 340, height / 176);
  const anchor = PET_ANCHOR[room];
  const petSize = Math.round((showPetHud ? 56 : 52) * scale);
  const petLeft = boxWidth / 2 + (anchor.x - 170) * scale - petSize / 2;
  const petTop = height / 2 + (anchor.y - 88) * scale - petSize * 0.56 - (showPetHud ? 20 : 0);
  const flameSize = Math.round(44 * scale);
  const flameLeft = boxWidth / 2 + (266 - 170) * scale - flameSize / 2;
  const flameTop = height / 2 + (116 - 88) * scale - flameSize / 2;
  const animateFlame = animatePet && !reduceMotion;

  const renderWeatherOverlay = (x: number, y: number, w: number, h: number) => (
    <G>
      {night && !isCloudy && (
        <Path d={`M${x + w - 26} ${y + 18}a8 8 0 1 1-9.2 9.2 6.8 6.8 0 0 0 9.2-9.2z`} fill="#F5EBD4" />
      )}
      {isSunny && !isFoggy && (
        <Circle cx={x + w - 28} cy={y + 20} r={11} fill={s === 'morning' ? '#FFE4A0' : '#FFF4C8'} opacity={0.92} />
      )}
      {sky.stars && !isCloudy && (
        <G fill="#F6EEDC">
          <Circle cx={x + 18} cy={y + 14} r={1.3} opacity={0.95} />
          <Circle cx={x + 42} cy={y + 24} r={1.0} opacity={0.7} />
          <Circle cx={x + 68} cy={y + 12} r={1.2} opacity={0.85} />
          <Circle cx={x + w - 50} cy={y + 16} r={1.0} opacity={0.8} />
          <Circle cx={x + 28} cy={y + 38} r={0.9} opacity={0.65} />
        </G>
      )}
      {isCloudy && (
        <G fill={condition === 'storm' ? '#3B4258' : night ? '#485270' : '#F3EDE2'} opacity={0.86}>
          <Ellipse cx={x + 34} cy={y + 22} rx={18} ry={8} />
          <Ellipse cx={x + 50} cy={y + 19} rx={15} ry={7} />
          <Ellipse cx={x + w - 34} cy={y + 26} rx={18} ry={7.5} />
        </G>
      )}
      {isFoggy && (
        <G fill="#ECE7DE" opacity={0.55}>
          <Rect x={x} y={y + h * 0.45} width={w} height={8} rx={4} />
          <Rect x={x} y={y + h * 0.64} width={w} height={10} rx={5} />
        </G>
      )}
      {isRaining && (
        <G stroke={night ? '#B2CBE8' : '#587899'} strokeWidth={1.4} strokeLinecap="round" opacity={0.8}>
          <Line x1={x + 20} y1={y + 14} x2={x + 15} y2={y + 28} />
          <Line x1={x + 44} y1={y + 10} x2={x + 39} y2={y + 24} />
          <Line x1={x + 70} y1={y + 18} x2={x + 65} y2={y + 32} />
          <Line x1={x + 96} y1={y + 12} x2={x + 91} y2={y + 26} />
          <Line x1={x + 32} y1={y + 42} x2={x + 27} y2={y + 56} />
          <Line x1={x + 60} y1={y + 46} x2={x + 55} y2={y + 60} />
          <Line x1={x + 88} y1={y + 40} x2={x + 83} y2={y + 54} />
        </G>
      )}
      {condition === 'storm' && (
        <Polygon points={`${x + w / 2},${y + 22} ${x + w / 2 - 7},${y + 38} ${x + w / 2},${y + 38} ${x + w / 2 - 5},${y + 56} ${x + w / 2 + 9},${y + 34} ${x + w / 2 + 2},${y + 34}`} fill="#FFE082" opacity={0.92} />
      )}
      {isSnowing && (
        <G fill="#FAF6EE" opacity={0.94}>
          <Circle cx={x + 18} cy={y + 18} r={2.0} />
          <Circle cx={x + 40} cy={y + 32} r={1.6} />
          <Circle cx={x + 64} cy={y + 16} r={1.9} />
          <Circle cx={x + 88} cy={y + 36} r={2.1} />
          <Circle cx={x + 30} cy={y + 54} r={1.7} />
          <Circle cx={x + 76} cy={y + 58} r={1.8} />
        </G>
      )}
    </G>
  );

  return (
    <View
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0 && Math.abs(w - boxWidth) > 1) setBoxWidth(w);
      }}
      accessible
      accessibilityLabel={`${ROOM_THEME_OPTIONS.find((o) => o.id === room)?.label} with ${pet}, ${s}${condition ? `, ${condition}` : ''}. ${Math.round(completion * 100)} percent of today done.`}
      style={{
        borderRadius: t.radius.lg,
        overflow: 'hidden',
        backgroundColor: night ? '#2B2420' : '#7D5C43',
        borderWidth: 1,
        borderColor: t.dark ? 'rgba(255,255,255,0.12)' : 'rgba(46,36,28,0.14)',
        shadowColor: t.colors.shadow,
        shadowOpacity: t.dark ? 0.5 : 0.72,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 5 },
        elevation: 4,
      }}
    >
      <Svg width="100%" height={height} viewBox="0 0 340 176" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <SvgLinearGradient id="ndSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={skyTopColor} />
            <Stop offset="100%" stopColor={skyBotColor} />
          </SvgLinearGradient>
          <RadialGradient id="ndWarmGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFE19B" stopOpacity={String(0.62 + completion * 0.14)} />
            <Stop offset="50%" stopColor="#F09C4A" stopOpacity="0.22" />
            <Stop offset="100%" stopColor="#F09C4A" stopOpacity="0" />
          </RadialGradient>
          <ClipPath id="ndCabinWin">
            <Rect x={26} y={24} width={144} height={82} rx={7} />
          </ClipPath>
          <ClipPath id="ndLoftWin">
            <Path d="M40 112 V54 A48 42 0 0 1 136 54 V112 Z" />
          </ClipPath>
          <ClipPath id="ndGreenhouseWin">
            <Rect x={20} y={14} width={300} height={106} rx={12} />
          </ClipPath>
          <ClipPath id="ndLibWin">
            <Rect x={126} y={20} width={88} height={80} rx={44} />
          </ClipPath>
        </Defs>

        {room === 'cabin' && (
          <G>
            {/* Warm timber cabin walls & plank lines */}
            <Rect x={0} y={0} width={340} height={134} fill={night ? '#463326' : '#8A6345'} />
            {[16, 36, 56, 76, 96, 116].map((ly) => (
              <Line key={ly} x1={0} y1={ly} x2={340} y2={ly} stroke="rgba(34,20,10,0.22)" strokeWidth={1.2} />
            ))}
            {/* Heavy roof timber beam */}
            <Rect x={0} y={0} width={340} height={10} fill={night ? '#2E2017' : '#5E402B'} />
            {/* Cozy wood floor */}
            <Rect x={0} y={134} width={340} height={42} fill={night ? '#2D2118' : '#6A4932'} />
            <Line x1={0} y1={149} x2={340} y2={149} stroke="rgba(25,15,8,0.25)" strokeWidth={1} />
            <Line x1={0} y1={164} x2={340} y2={164} stroke="rgba(25,15,8,0.25)" strokeWidth={1} />

            {/* Panoramic mountain cabin window */}
            <Rect x={20} y={18} width={156} height={94} rx={10} fill={night ? '#3B2B1F' : '#5D3F2A'} />
            <G clipPath="url(#ndCabinWin)">
              <Rect x={26} y={24} width={144} height={82} fill="url(#ndSky)" />
              {renderWeatherOverlay(26, 24, 144, 82)}
              {/* Distant alpine peaks with snow caps */}
              <Polygon points="20,108 62,48 106,108" fill={night ? '#2F3A52' : '#6B7E91'} />
              <Polygon points="62,48 51,64 59,60 64,65 73,63" fill={night ? '#C9D3E0' : '#F4F1EA'} />
              <Polygon points="76,108 118,40 166,108" fill={night ? '#253046' : '#576C80'} />
              <Polygon points="118,40 105,60 114,56 121,62 132,59" fill={night ? '#D2DAE6' : '#FAF6EE'} />
              <Polygon points="130,108 164,56 184,108" fill={night ? '#212B3E' : '#4E6275'} />
              {/* Foreground pine ridge */}
              <Path d="M24 108 L36 86 L48 108 L62 82 L76 108 L92 88 L106 108 L128 84 L144 108 L158 88 L174 108 Z" fill={night ? '#192920' : '#314D39'} />
            </G>
            {/* Cross mullions & warm sill */}
            <Rect x={96} y={24} width={4} height={82} fill={night ? '#3B2B1F' : '#5D3F2A'} />
            <Rect x={16} y={106} width={164} height={7} rx={3} fill={night ? '#473324' : '#734E34'} />

            {/* Stone chimney & crackling fireplace */}
            <Rect x={222} y={10} width={88} height={126} fill={night ? '#4A4645' : '#857C76'} />
            <Rect x={218} y={88} width={96} height={8} rx={3} fill={night ? '#332419' : '#5D3F2A'} />
            {/* Firebox */}
            <Path d="M236 136 V112 A30 20 0 0 1 296 112 V136 Z" fill="#1F1918" />
            <Circle cx={266} cy={124} r={54} fill="url(#ndWarmGlow)" opacity={night ? 0.95 : 0.72} />
            {/* Logs (animated Lottie flame mounts over the firebox) */}
            <Rect x={246} y={128} width={40} height={6} rx={3} fill="#4D3322" />
            {/* Mantel lantern & pine sprig */}
            <Rect x={230} y={70} width={12} height={18} rx={3} fill={lampOn ? '#FFE3A3' : '#C9BFA8'} stroke="#3B2B1F" strokeWidth={1.6} />
            <Rect x={274} y={74} width={10} height={14} rx={2} fill="#B55B3A" />
            <Ellipse cx={279} cy={68} rx={6} ry={8} fill="#4E6F4B" />

            {/* Side table + steaming mug + glowing lamp */}
            <Rect x={34} y={122} width={40} height={5} rx={2} fill="#5C3D28" />
            <Rect x={39} y={127} width={4} height={18} fill="#472E1E" />
            <Rect x={65} y={127} width={4} height={18} fill="#472E1E" />
            <Rect x={50} y={113} width={9} height={9} rx={2} fill="#EAE0CE" />
            <Path d="M53 110 Q51.5 106 54 103" stroke="#F6EFE2" strokeWidth={1.2} fill="none" opacity={0.65} strokeLinecap="round" />

            {/* Braided mountain rug & companion */}
            <Ellipse cx={158} cy={154} rx={60} ry={13.5} fill="#A35A3D" opacity={0.82} />
            <Ellipse cx={158} cy={154} rx={48} ry={10} fill="#D9C3A3" opacity={0.86} />
            <Ellipse cx={158} cy={154} rx={34} ry={7} fill="#5B7858" opacity={0.75} />
          </G>
        )}

        {room === 'loft' && (
          <G>
            <Rect x={0} y={0} width={340} height={134} fill={night ? '#2A2835' : '#E7DECE'} />
            <Rect x={0} y={134} width={340} height={42} fill={night ? '#1E1B26' : '#C9B89E'} />
            {/* Tall arched loft window */}
            <G clipPath="url(#ndLoftWin)">
              <Rect x={40} y={12} width={96} height={100} fill="url(#ndSky)" />
              {renderWeatherOverlay(40, 12, 96, 100)}
              {/* City skyline silhouette */}
              <Rect x={42} y={78} width={18} height={36} fill={night ? '#191D2C' : '#6F7B8A'} />
              <Rect x={62} y={64} width={22} height={50} fill={night ? '#121624' : '#586575'} />
              <Rect x={86} y={74} width={20} height={40} fill={night ? '#191D2C' : '#6D7A89'} />
              <Rect x={108} y={60} width={26} height={54} fill={night ? '#121624' : '#526070'} />
            </G>
            <Path d="M40 112 V54 A48 42 0 0 1 136 54 V112 Z" fill="none" stroke={night ? '#4F4B5E' : '#3C3632'} strokeWidth={4} />
            <Line x1={88} y1={14} x2={88} y2={112} stroke={night ? '#4F4B5E' : '#3C3632'} strokeWidth={2.5} />
            <Line x1={40} y1={72} x2={136} y2={72} stroke={night ? '#4F4B5E' : '#3C3632'} strokeWidth={2.5} />

            {/* Modern desk + brass lamp + bookshelf */}
            <Rect x={200} y={42} width={108} height={6} rx={2} fill={night ? '#453F52' : '#7B6958'} />
            <Rect x={210} y={24} width={12} height={18} rx={2} fill="#B55B3A" />
            <Rect x={225} y={20} width={11} height={22} rx={2} fill="#587855" />
            <Rect x={239} y={26} width={10} height={16} rx={2} fill="#4A6B8E" />
            <Rect x={210} y={108} width={102} height={6} rx={2} fill={night ? '#3D374A' : '#85715D'} />
            <Rect x={234} y={92} width={40} height={16} rx={3} fill="#36343F" />
            {lampOn && <Circle cx={294} cy={92} r={38} fill="url(#ndWarmGlow)" opacity={0.8} />}
            <Line x1={294} y1={108} x2={294} y2={82} stroke="#C99A4B" strokeWidth={3.5} strokeLinecap="round" />
            <Path d="M282 82 h24 l-4 -9 h-16 z" fill="#C99A4B" />

            <Ellipse cx={158} cy={152} rx={52} ry={12} fill={night ? '#3C4654' : '#B9C7D4'} opacity={0.85} />
          </G>
        )}

        {room === 'greenhouse' && (
          <G>
            <Rect x={0} y={0} width={340} height={134} fill={night ? '#202924' : '#DCE3D5'} />
            <G clipPath="url(#ndGreenhouseWin)">
              <Rect x={20} y={14} width={300} height={106} fill="url(#ndSky)" />
              {renderWeatherOverlay(20, 14, 300, 106)}
              <Path d="M16 122 Q86 82 170 100 T324 88 L324 124 L16 124 Z" fill={night ? '#1B3124' : '#65855F'} />
            </G>
            {/* Glass panes frame */}
            <Rect x={20} y={14} width={300} height={106} rx={12} fill="none" stroke={night ? '#3D4D42' : '#F4EEE2'} strokeWidth={5} />
            <Line x1={120} y1={14} x2={120} y2={120} stroke={night ? '#3D4D42' : '#F4EEE2'} strokeWidth={3} />
            <Line x1={220} y1={14} x2={220} y2={120} stroke={night ? '#3D4D42' : '#F4EEE2'} strokeWidth={3} />

            {/* Tile floor */}
            <Rect x={0} y={120} width={340} height={56} fill={night ? '#2A2522' : '#C9B59E'} />
            {/* Lush potted plants */}
            <G>
              <Rect x={34} y={108} width={28} height={24} rx={4} fill="#B55B3A" />
              <Path d="M48 108 C36 82 26 78 30 96 C26 72 48 64 48 92 C48 64 70 72 66 96 C70 78 60 82 48 108 Z" fill="#466E43" />
              <Rect x={264} y={102} width={34} height={28} rx={4} fill="#9C6A49" />
              <Ellipse cx={274} cy={90} rx={8} ry={18} fill="#5E8A58" transform="rotate(-16 274 90)" />
              <Ellipse cx={288} cy={88} rx={8} ry={20} fill="#3E633B" transform="rotate(18 288 88)" />
              {/* Hanging fern */}
              <Line x1={170} y1={14} x2={170} y2={42} stroke="#5F4A36" strokeWidth={1.5} />
              <Rect x={156} y={40} width={28} height={14} rx={6} fill="#B86B49" />
              <Ellipse cx={158} cy={58} rx={9} ry={4} fill="#587E53" transform="rotate(-24 158 58)" />
              <Ellipse cx={182} cy={58} rx={9} ry={4} fill="#4B7046" transform="rotate(24 182 58)" />
            </G>
            <Ellipse cx={170} cy={150} rx={54} ry={12} fill="#C6D6BA" opacity={0.85} />
          </G>
        )}

        {room === 'library' && (
          <G>
            <Rect x={0} y={0} width={340} height={134} fill={night ? '#2A2322' : '#4E3E33'} />
            <Rect x={0} y={134} width={340} height={42} fill={night ? '#1E1816' : '#3C2F26'} />

            {/* Arched gable window in center */}
            <G clipPath="url(#ndLibWin)">
              <Rect x={126} y={20} width={88} height={80} fill="url(#ndSky)" />
              {renderWeatherOverlay(126, 20, 88, 80)}
            </G>
            <Rect x={126} y={20} width={88} height={80} rx={44} fill="none" stroke="#8C735B" strokeWidth={4} />
            <Line x1={170} y1={20} x2={170} y2={100} stroke="#8C735B" strokeWidth={2.5} />

            {/* Left & Right tall bookcases */}
            {[22, 238].map((bx) => (
              <G key={bx}>
                <Rect x={bx} y={14} width={80} height={120} rx={4} fill="#36281F" />
                {[38, 66, 94, 120].map((sy) => (
                  <G key={sy}>
                    <Rect x={bx + 4} y={sy} width={72} height={4} fill="#6F533D" />
                    <Rect x={bx + 8} y={sy - 18} width={10} height={18} rx={1.5} fill="#B55B3A" />
                    <Rect x={bx + 20} y={sy - 15} width={9} height={15} rx={1.5} fill="#587855" />
                    <Rect x={bx + 31} y={sy - 19} width={12} height={19} rx={1.5} fill="#4A6B8E" />
                    <Rect x={bx + 46} y={sy - 16} width={10} height={16} rx={1.5} fill="#B17B26" />
                    <Rect x={bx + 59} y={sy - 17} width={11} height={17} rx={1.5} fill="#8C6D62" />
                  </G>
                ))}
              </G>
            ))}

            {/* Banker's lamp warm glow */}
            {lampOn && <Circle cx={170} cy={112} r={44} fill="url(#ndWarmGlow)" opacity={0.85} />}
            <Ellipse cx={170} cy={154} rx={54} ry={12} fill="#8E4E3B" opacity={0.78} />
            <Ellipse cx={170} cy={154} rx={40} ry={8.5} fill="#D9C5A3" opacity={0.82} />
          </G>
        )}

        {/* Completion gentle stars */}
        {completion >= 0.45 && (
          <G fill="#E8B86A" opacity={0.85}>
            <Path d="M188 86 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4 z" />
          </G>
        )}

        {/* Subtle ambient time tint */}
        <Rect x={0} y={0} width={340} height={176} fill={sky.tint} opacity={Math.max(0, sky.tintOpacity - completion * 0.04)} />
      </Svg>

      {/* Animated Lottie fireplace flame anchored inside the Mountain Cabin firebox */}
      {room === 'cabin' && (
        <View pointerEvents="none" style={{ position: 'absolute', left: flameLeft, top: flameTop }}>
          <LottieView
            key={animateFlame ? 'flame-live' : 'flame-still'}
            source={CABIN_FLAME_SOURCE}
            autoPlay={animateFlame}
            loop={animateFlame}
            progress={animateFlame ? undefined : 0.25}
            renderMode="AUTOMATIC"
            style={{ width: flameSize, height: flameSize }}
          />
        </View>
      )}

      {/* Animated Room Pet anchored to each room's rug (tap to pet!) */}
      <View
        pointerEvents={showPetHud ? 'box-none' : 'none'}
        style={{ position: 'absolute', left: petLeft, top: petTop }}
      >
        {showPetHud ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Pet your ${petMeta.label}`}
            onPress={() => petCare.pet()}
          >
            <RoomPet
              pet={pet}
              size={petSize}
              completion={completion}
              animate={animatePet}
              reduceMotion={reduceMotion}
              sleeping={petCare.sleeping}
              wander={!petCare.sleeping}
              reaction={petCare.lastAction}
              reactionKey={petCare.lastActionAt}
            />
          </Pressable>
        ) : (
          <RoomPet
            pet={pet}
            size={petSize}
            completion={completion}
            animate={animatePet}
            reduceMotion={reduceMotion}
            sleeping={animatePet ? petCare.sleeping : false}
            wander={animatePet && !petCare.sleeping}
            reaction={animatePet ? petCare.lastAction : 'idle'}
            reactionKey={animatePet ? petCare.lastActionAt : 0}
          />
        )}
      </View>

      {/* Integrated Tamagotchi status badge (top-left of room graphic) */}
      {showPetHud && (
        <View style={styles.hudTopLeft}>
          <GlassSurface
            borderRadius={t.radius.md}
            intensity={32}
            contentStyle={{ paddingHorizontal: 10, paddingVertical: 6, gap: 4 }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text variant="caption" style={{ fontFamily: 'Karla_700Bold', color: t.colors.ink, fontSize: 11 }}>
                {petMeta.label} · Lv.{petLevel(petCare.bondXp)}
              </Text>
              <Text variant="caption" color={t.colors.sub} style={{ fontSize: 9.5 }}>
                {petCare.sleeping ? 'Napping' : petBondTitle(petCare.bondXp)}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <MiniMeter label="Full" value={petCare.hunger} color="#E8B86A" track={t.colors.trackFill} textColor={t.colors.sub} />
              <MiniMeter label="Joy" value={petCare.happiness} color="#E39270" track={t.colors.trackFill} textColor={t.colors.sub} />
              <MiniMeter label="Rest" value={petCare.energy} color="#82AED8" track={t.colors.trackFill} textColor={t.colors.sub} />
            </View>
          </GlassSurface>
        </View>
      )}

      {/* Individual floating Liquid Glass pet interaction buttons */}
      {showPetHud && (
        <View style={styles.hudBottomRow}>
          <HudAction
            icon="bowl"
            label="Feed"
            onPress={() => petCare.feed()}
            color={t.colors.amber}
            textColor={t.colors.ink}
            radius={t.radius.pill}
          />
          <HudAction
            icon="heart"
            label="Pet"
            onPress={() => petCare.pet()}
            color={t.colors.terra}
            textColor={t.colors.ink}
            radius={t.radius.pill}
          />
          <HudAction
            icon="sparkles"
            label="Play"
            onPress={() => petCare.play()}
            color={t.colors.sageDeep}
            textColor={t.colors.ink}
            radius={t.radius.pill}
          />
          <HudAction
            icon="moon"
            label={petCare.sleeping ? 'Wake' : 'Nap'}
            onPress={() => petCare.toggleSleep()}
            color={t.colors.blueText}
            textColor={t.colors.ink}
            active={petCare.sleeping}
            activeBorder={t.colors.blueText}
            radius={t.radius.pill}
          />
        </View>
      )}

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

function MiniMeter({ label, value, color, track, textColor }: { label: string; value: number; color: string; track: string; textColor: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      <Text variant="caption" style={{ fontSize: 9, color: textColor }}>{label}</Text>
      <View style={{ width: 28, height: 5, borderRadius: 3, backgroundColor: track, overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(4, Math.min(100, value))}%`, height: 5, borderRadius: 3, backgroundColor: color }} />
      </View>
    </View>
  );
}

function HudAction({
  icon,
  label,
  onPress,
  color,
  textColor,
  active,
  activeBorder,
  radius,
}: {
  icon: 'bowl' | 'heart' | 'sparkles' | 'moon';
  label: string;
  onPress: () => void;
  color: string;
  textColor: string;
  active?: boolean;
  activeBorder?: string;
  radius: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(active) }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.76 : 1 })}
    >
      <GlassSurface
        borderRadius={radius}
        intensity={38}
        strong
        style={active && activeBorder ? { borderColor: activeBorder, borderWidth: 1.5 } : undefined}
        contentStyle={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          minHeight: 36,
          paddingHorizontal: 6,
        }}
      >
        <Icon name={icon} size={13} color={color} />
        <Text variant="caption" style={{ fontFamily: 'Karla_700Bold', color: textColor, fontSize: 11 }} numberOfLines={1}>
          {label}
        </Text>
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badgePos: { position: 'absolute', top: 10, right: 10 },
  badgeInner: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5 },
  hudTopLeft: { position: 'absolute', top: 10, left: 10 },
  hudBottomRow: { position: 'absolute', left: 10, right: 10, bottom: 10, flexDirection: 'row', gap: 7 },
});
