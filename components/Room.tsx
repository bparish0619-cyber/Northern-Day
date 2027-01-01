// Living illustrated Rooms powered by real clock, task completion, selectable room theme,
// and live Open-Meteo weather (sun, clouds, fog, rain, snow, storm, moon & stars).
// Features multi-layer architectural depth, contact shadows, angled light beams,
// a looping Lottie cabin hearth, animated realistic pets, and compact icon-only pet controls.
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
import LottieView from 'lottie-react-native';
import { useTheme } from '../theme';
import { useWeather } from '../lib/store/weather';
import { RoomTheme, useSettings } from '../lib/store/settings';
import { derivePetMood, petLevel, usePet } from '../lib/store/pet';
import { formatTemp } from '../lib/weather';
import { WeatherCondition, PetType } from '../lib/types';
import { GlassSurface } from './GlassSurface';
import { Icon, IconName, weatherIconName } from './Icons';
import { PetCompanionSheet } from './PetCompanionSheet';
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

const SKY_PALETTES: Record<
  RoomTimeState,
  { skyTop: string; skyMid: string; skyBot: string; beamColor: string; beamOpacity: number; tint: string; tintOpacity: number; lampOn: boolean; stars: boolean }
> = {
  morning: {
    skyTop: '#E5B887',
    skyMid: '#F5D6AC',
    skyBot: '#FCF0DA',
    beamColor: '#FFE8B6',
    beamOpacity: 0.14,
    tint: '#F6E1B8',
    tintOpacity: 0.06,
    lampOn: false,
    stars: false,
  },
  afternoon: {
    skyTop: '#5E8EBA',
    skyMid: '#8AB4D8',
    skyBot: '#D2E5F2',
    beamColor: '#FFF6DE',
    beamOpacity: 0.11,
    tint: '#FFFFFF',
    tintOpacity: 0,
    lampOn: false,
    stars: false,
  },
  sunset: {
    skyTop: '#5E4266',
    skyMid: '#B86A62',
    skyBot: '#F2B986',
    beamColor: '#FFA970',
    beamOpacity: 0.16,
    tint: '#E89D72',
    tintOpacity: 0.11,
    lampOn: true,
    stars: false,
  },
  night: {
    skyTop: '#0E1428',
    skyMid: '#1C2847',
    skyBot: '#2E3D66',
    beamColor: '#A9C3E8',
    beamOpacity: 0.07,
    tint: '#11162B',
    tintOpacity: 0.22,
    lampOn: true,
    stars: true,
  },
};

const PET_ANCHOR: Record<CanonicalRoomTheme, { x: number; y: number }> = {
  cabin: { x: 146, y: 149 },
  loft: { x: 148, y: 148 },
  greenhouse: { x: 160, y: 147 },
  library: { x: 158, y: 149 },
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
  const [companionSheetOpen, setCompanionSheetOpen] = useState(false);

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
  const petDisplayName = petCare.petName.trim() || petMeta.label;
  const sky = SKY_PALETTES[s];
  const condition: WeatherCondition | null =
    weatherOverride !== undefined ? weatherOverride : rain ? 'rain' : weatherSnap?.condition ?? null;
  const bondLevel = petLevel(petCare.bondXp);
  const petMood = derivePetMood({
    hunger: petCare.hunger,
    happiness: petCare.happiness,
    energy: petCare.energy,
    sleeping: petCare.sleeping,
    completion,
    weatherCondition: condition,
  });
  const lampOn = sky.lampOn || completion >= 0.99 || condition === 'storm' || condition === 'rain';
  const isCloudy =
    condition === 'cloudy' ||
    condition === 'partly_cloudy' ||
    condition === 'rain' ||
    condition === 'snow' ||
    condition === 'storm';
  const isRaining = condition === 'rain' || condition === 'storm';
  const isSnowing = condition === 'snow';
  const isFoggy = condition === 'fog';
  const isSunny =
    (s === 'morning' || s === 'afternoon') &&
    (!condition || condition === 'clear' || condition === 'partly_cloudy');
  const night = s === 'night';

  const skyTopColor = condition === 'storm' ? '#252B3E' : condition === 'cloudy' ? '#798798' : sky.skyTop;
  const skyMidColor = condition === 'storm' ? '#364059' : condition === 'cloudy' ? '#9AA7B5' : sky.skyMid;
  const skyBotColor = condition === 'storm' ? '#4F5A73' : condition === 'cloudy' ? '#C0CAD4' : sky.skyBot;

  const scale = Math.max(boxWidth / 340, height / 176);
  const anchor = PET_ANCHOR[room];
  const petSize = Math.min(Math.round(height * 0.44), Math.round((showPetHud ? 68 : 54) * scale));
  const petLeft = boxWidth / 2 + (anchor.x - 170) * scale - petSize / 2;
  // Ground the pet onto the rug while clamping inside the container so short previews never clip it
  const rawPetTop = height / 2 + (anchor.y - 88) * scale - petSize * 0.72;
  const petTop = Math.min(height - petSize - (showPetHud ? 8 : 6), Math.max(8, rawPetTop));

  const flameSize = Math.round(42 * scale);
  const flameLeft = boxWidth / 2 + (266 - 170) * scale - flameSize / 2;
  const flameTop = height / 2 + (116 - 88) * scale - flameSize / 2;
  const animateFlame = animatePet && !reduceMotion;

  const renderWeatherOverlay = (x: number, y: number, w: number, h: number) => (
    <G>
      {night && !isCloudy && (
        <G>
          <Circle cx={x + w - 26} cy={y + 20} r={14} fill="#F5EBD4" opacity={0.14} />
          <Path d={`M${x + w - 24} ${y + 13}a8 8 0 1 1-9.2 9.2 6.8 6.8 0 0 0 9.2-9.2z`} fill="#F8F0DC" />
        </G>
      )}
      {isSunny && !isFoggy && (
        <G>
          <Circle cx={x + w - 30} cy={y + 22} r={22} fill="#FFE9A8" opacity={0.2} />
          <Circle cx={x + w - 30} cy={y + 22} r={15} fill="#FFE8A3" opacity={0.32} />
          <Circle cx={x + w - 30} cy={y + 22} r={9.5} fill={s === 'morning' ? '#FFE4A0' : '#FFF8DC'} opacity={0.95} />
        </G>
      )}
      {sky.stars && !isCloudy && (
        <G fill="#F8F1DE">
          <Circle cx={x + 16} cy={y + 12} r={1.2} opacity={0.95} />
          <Circle cx={x + 38} cy={y + 24} r={0.9} opacity={0.7} />
          <Circle cx={x + 62} cy={y + 11} r={1.3} opacity={0.9} />
          <Circle cx={x + 88} cy={y + 22} r={0.85} opacity={0.62} />
          <Circle cx={x + w - 52} cy={y + 14} r={1.1} opacity={0.88} />
          <Circle cx={x + 26} cy={y + 36} r={0.8} opacity={0.6} />
          <Circle cx={x + w - 18} cy={y + 36} r={0.9} opacity={0.65} />
        </G>
      )}
      {isCloudy && (
        <G>
          <G fill={condition === 'storm' ? '#2F364A' : night ? '#3E4865' : '#EFE8DC'} opacity={0.82}>
            <Ellipse cx={x + 32} cy={y + 23} rx={19} ry={7.5} />
            <Ellipse cx={x + 48} cy={y + 19} rx={16} ry={7} />
            <Ellipse cx={x + 20} cy={y + 26} rx={13} ry={5.5} />
          </G>
          <G fill={condition === 'storm' ? '#3B4258' : night ? '#485270' : '#F8F3EA'} opacity={0.86}>
            <Ellipse cx={x + w - 34} cy={y + 25} rx={20} ry={7.5} />
            <Ellipse cx={x + w - 50} cy={y + 22} rx={14} ry={6} />
          </G>
        </G>
      )}
      {isFoggy && (
        <G>
          <Rect x={x} y={y + h * 0.42} width={w} height={8} rx={4} fill="#EFE9DF" opacity={0.48} />
          <Rect x={x} y={y + h * 0.58} width={w} height={11} rx={5} fill="#EAE3D7" opacity={0.56} />
          <Rect x={x} y={y + h * 0.74} width={w} height={12} rx={6} fill="#F2ECE2" opacity={0.42} />
        </G>
      )}
      {isRaining && (
        <G stroke={night ? '#B2CBE8' : '#527394'} strokeWidth={1.25} strokeLinecap="round" opacity={0.78}>
          <Line x1={x + 18} y1={y + 14} x2={x + 13} y2={y + 27} />
          <Line x1={x + 42} y1={y + 10} x2={x + 37} y2={y + 23} />
          <Line x1={x + 68} y1={y + 18} x2={x + 63} y2={y + 31} />
          <Line x1={x + 94} y1={y + 12} x2={x + 89} y2={y + 25} />
          <Line x1={x + 28} y1={y + 40} x2={x + 23} y2={y + 53} />
          <Line x1={x + 58} y1={y + 44} x2={x + 53} y2={y + 57} />
          <Line x1={x + 86} y1={y + 38} x2={x + 81} y2={y + 51} />
          <Line x1={x + w - 24} y1={y + 30} x2={x + w - 29} y2={y + 43} />
        </G>
      )}
      {condition === 'storm' && (
        <Polygon
          points={`${x + w / 2},${y + 18} ${x + w / 2 - 7},${y + 36} ${x + w / 2},${y + 36} ${x + w / 2 - 5},${y + 54} ${x + w / 2 + 9},${y + 32} ${x + w / 2 + 2},${y + 32}`}
          fill="#FFE082"
          opacity={0.94}
        />
      )}
      {isSnowing && (
        <G fill="#FAF7F0" opacity={0.92}>
          <Circle cx={x + 16} cy={y + 18} r={1.9} />
          <Circle cx={x + 38} cy={y + 32} r={1.5} />
          <Circle cx={x + 62} cy={y + 15} r={1.8} />
          <Circle cx={x + 88} cy={y + 35} r={2.0} />
          <Circle cx={x + 30} cy={y + 52} r={1.6} />
          <Circle cx={x + 76} cy={y + 56} r={1.7} />
          <Circle cx={x + w - 20} cy={y + 26} r={1.5} />
          <Circle cx={x + w - 42} cy={y + 46} r={1.8} />
        </G>
      )}
    </G>
  );

  const renderWindowSheen = (x: number, y: number, w: number, h: number) => (
    <G opacity={night ? 0.08 : 0.16}>
      <Polygon points={`${x + w * 0.12},${y} ${x + w * 0.28},${y} ${x + w * 0.08},${y + h} ${x},${y + h}`} fill="#FFFFFF" />
      <Polygon points={`${x + w * 0.34},${y} ${x + w * 0.39},${y} ${x + w * 0.2},${y + h} ${x + w * 0.16},${y + h}`} fill="#FFFFFF" />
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
        backgroundColor: night ? '#241E1B' : '#6A4C36',
        borderWidth: 1,
        borderColor: t.dark ? 'rgba(255,255,255,0.14)' : 'rgba(46,36,28,0.16)',
        shadowColor: t.colors.shadow,
        shadowOpacity: t.dark ? 0.55 : 0.72,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 6 },
        elevation: 5,
      }}
    >
      <Svg width="100%" height={height} viewBox="0 0 340 176" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <SvgLinearGradient id="ndSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={skyTopColor} />
            <Stop offset="55%" stopColor={skyMidColor} />
            <Stop offset="100%" stopColor={skyBotColor} />
          </SvgLinearGradient>
          <SvgLinearGradient id="ndCabinWall" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={night ? '#3D2C21' : '#7E573B'} />
            <Stop offset="65%" stopColor={night ? '#4D3728' : '#966A48'} />
            <Stop offset="100%" stopColor={night ? '#32231A' : '#6B4830'} />
          </SvgLinearGradient>
          <SvgLinearGradient id="ndCabinFloor" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={night ? '#261B13' : '#583A26'} />
            <Stop offset="35%" stopColor={night ? '#36271C' : '#755035'} />
            <Stop offset="100%" stopColor={night ? '#221710' : '#4A301F'} />
          </SvgLinearGradient>
          <SvgLinearGradient id="ndLoftWall" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={night ? '#252333' : '#DDD2BF'} />
            <Stop offset="60%" stopColor={night ? '#312E42' : '#EFE7D8'} />
            <Stop offset="100%" stopColor={night ? '#201E2B' : '#CFC1AB'} />
          </SvgLinearGradient>
          <SvgLinearGradient id="ndLoftFloor" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={night ? '#1C1924' : '#B9A489'} />
            <Stop offset="45%" stopColor={night ? '#252130' : '#C9B59B'} />
            <Stop offset="100%" stopColor={night ? '#16131E' : '#9E8970'} />
          </SvgLinearGradient>
          <SvgLinearGradient id="ndGreenWall" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={night ? '#1C2621' : '#CED8C6'} />
            <Stop offset="100%" stopColor={night ? '#151E19' : '#B8C6AE'} />
          </SvgLinearGradient>
          <SvgLinearGradient id="ndGreenFloor" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={night ? '#26201D' : '#BE9F84'} />
            <Stop offset="100%" stopColor={night ? '#1B1614' : '#9C7F66'} />
          </SvgLinearGradient>
          <SvgLinearGradient id="ndLibWall" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={night ? '#221C1B' : '#43342A'} />
            <Stop offset="55%" stopColor={night ? '#302724' : '#584437'} />
            <Stop offset="100%" stopColor={night ? '#1D1715' : '#362920'} />
          </SvgLinearGradient>
          <SvgLinearGradient id="ndLibFloor" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={night ? '#1A1412' : '#33261E'} />
            <Stop offset="100%" stopColor={night ? '#110D0C' : '#261C15'} />
          </SvgLinearGradient>
          <RadialGradient id="ndWarmGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFE4A3" stopOpacity={String(0.68 + completion * 0.14)} />
            <Stop offset="45%" stopColor="#F09C4A" stopOpacity="0.28" />
            <Stop offset="100%" stopColor="#F09C4A" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="ndVignette" cx="50%" cy="46%" r="72%">
            <Stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <Stop offset="100%" stopColor="#000000" stopOpacity={night ? '0.32' : '0.18'} />
          </RadialGradient>
          <ClipPath id="ndCabinWin">
            <Rect x={34} y={24} width={140} height={80} rx={6} />
          </ClipPath>
          <ClipPath id="ndLoftWin">
            <Path d="M38 112 V54 A50 42 0 0 1 138 54 V112 Z" />
          </ClipPath>
          <ClipPath id="ndGreenhouseWin">
            <Rect x={18} y={14} width={304} height={106} rx={14} />
          </ClipPath>
          <ClipPath id="ndLibWin">
            <Rect x={126} y={18} width={88} height={84} rx={44} />
          </ClipPath>
        </Defs>

        {room === 'cabin' && (
          <G>
            {/* Warm timber cabin walls with shaded plank seams */}
            <Rect x={0} y={0} width={340} height={134} fill="url(#ndCabinWall)" />
            {[18, 34, 50, 66, 82, 98, 114].map((ly, idx) => (
              <G key={ly}>
                <Line x1={0} y1={ly} x2={340} y2={ly} stroke="rgba(28,16,8,0.28)" strokeWidth={1.1} />
                <Line x1={0} y1={ly + 1} x2={340} y2={ly + 1} stroke="rgba(255,220,180,0.08)" strokeWidth={0.8} />
                {/* Subtle staggered vertical plank joints */}
                <Line x1={(idx * 73 + 42) % 320} y1={ly - 16} x2={(idx * 73 + 42) % 320} y2={ly} stroke="rgba(28,16,8,0.16)" strokeWidth={0.9} />
              </G>
            ))}
            {/* Heavy ceiling timber beam + angled corner rafters */}
            <Polygon points="0,12 46,12 0,34" fill={night ? '#281B12' : '#4E3422'} opacity={0.7} />
            <Polygon points="340,12 294,12 340,34" fill={night ? '#281B12' : '#4E3422'} opacity={0.7} />
            <Rect x={0} y={0} width={340} height={11} fill={night ? '#261A12' : '#4F3422'} />
            <Line x1={0} y1={11} x2={340} y2={11} stroke="rgba(0,0,0,0.28)" strokeWidth={2} />
            {/* Baseboard molding & wall shadow */}
            <Rect x={0} y={128} width={340} height={6} fill={night ? '#2A1D15' : '#4D3321'} />

            {/* Deep perspective wood floor */}
            <Rect x={0} y={134} width={340} height={42} fill="url(#ndCabinFloor)" />
            <Line x1={0} y1={134} x2={340} y2={134} stroke="rgba(0,0,0,0.38)" strokeWidth={1.6} />
            {[146, 159, 171].map((fy) => (
              <Line key={fy} x1={0} y1={fy} x2={340} y2={fy} stroke="rgba(20,12,6,0.24)" strokeWidth={1} />
            ))}
            {[60, 128, 206, 282].map((fx, i) => (
              <Line key={fx} x1={fx} y1={134} x2={fx + (i - 1.5) * 28} y2={176} stroke="rgba(20,12,6,0.16)" strokeWidth={0.9} />
            ))}

            {/* Soft window sunlight/moonlight beam across cabin floor */}
            {!isFoggy && (
              <Polygon
                points="36,104 172,104 202,168 24,168"
                fill={sky.beamColor}
                opacity={sky.beamOpacity}
              />
            )}

            {/* Panoramic mountain cabin window with deep recessed frame */}
            <Rect x={26} y={17} width={156} height={95} rx={8} fill={night ? '#2B1F16' : '#4A3120'} />
            <Rect x={28} y={19} width={152} height={91} rx={7} fill={night ? '#3B2B1F' : '#61412A'} />
            <G clipPath="url(#ndCabinWin)">
              <Rect x={34} y={24} width={140} height={80} fill="url(#ndSky)" />
              {renderWeatherOverlay(34, 24, 140, 80)}
              {/* Far misty ridge */}
              <Polygon points="28,104 66,54 98,84 128,44 178,104" fill={night ? '#46587C' : '#8EA1B4'} opacity={0.78} />
              {/* Mid snow-capped peaks with moonlit / sunlit side shading */}
              <Polygon points="28,106 72,48 118,106" fill={night ? '#334366' : '#61768A'} />
              <Polygon points="72,48 118,106 72,106" fill={night ? '#485C84' : '#7B92A6'} />
              <Polygon points="72,48 61,63 69,59 74,64 83,61" fill={night ? '#DCE6F2' : '#F6F2EA'} />
              <Polygon points="84,106 126,38 174,106" fill={night ? '#2A3856' : '#4E6378'} />
              <Polygon points="126,38 174,106 126,106" fill={night ? '#3F5278' : '#677E94'} />
              <Polygon points="126,38 112,59 121,55 129,61 140,58" fill={night ? '#E6EEF7' : '#FCF9F2'} />
              {/* Valley mist layer */}
              <Rect x={34} y={84} width={140} height={16} fill={night ? '#33405C' : '#E7E1D5'} opacity={0.28} />
              {/* Layered pine forest ridge */}
              <Path
                d="M32 106 L44 84 L56 106 L68 80 L80 106 L94 87 L108 106 L124 82 L138 106 L154 84 L168 106 L176 92 L176 106 Z"
                fill={night ? '#16251C' : '#2C4934'}
              />
              {renderWindowSheen(34, 24, 140, 80)}
            </G>
            {/* Cross mullions & warm thick sill */}
            <Rect x={102} y={24} width={3.5} height={80} fill={night ? '#33251B' : '#523623'} />
            <Line x1={34} y1={66} x2={174} y2={66} stroke={night ? '#33251B' : '#523623'} strokeWidth={2.5} />
            <Rect x={22} y={104} width={164} height={7} rx={3} fill={night ? '#453122' : '#7A5337'} />
            <Rect x={22} y={110} width={164} height={2.5} fill="rgba(0,0,0,0.28)" />
            {/* Tiny potted succulent on windowsill */}
            <Rect x={148} y={96} width={10} height={8} rx={1.5} fill="#B35C3B" />
            <Ellipse cx={153} cy={94} rx={5.5} ry={3.2} fill="#5B7E54" />
            {/* Woven linen curtains flanking the window */}
            <Path d="M24 19 Q39 58 26 106 L18 106 Q26 62 18 19 Z" fill={night ? '#59483D' : '#DCCAB0'} opacity={0.92} />
            <Path d="M184 19 Q169 58 182 106 L190 106 Q182 62 190 19 Z" fill={night ? '#59483D' : '#DCCAB0'} opacity={0.92} />

            {/* Mortared multi-tone river-stone chimney & crackling hearth */}
            <Rect x={221} y={11} width={90} height={123} fill={night ? '#3E3A3A' : '#766E68'} />
            {/* Subtle stone blocks */}
            {[
              [224, 15, 22, 11], [248, 15, 28, 11], [278, 15, 30, 11],
              [224, 29, 32, 12], [258, 29, 24, 12], [284, 29, 24, 12],
              [224, 44, 20, 12], [246, 44, 34, 12], [282, 44, 26, 12],
              [224, 59, 30, 12], [256, 59, 24, 12], [282, 59, 26, 12],
              [224, 74, 24, 11], [250, 74, 30, 11], [282, 74, 26, 11],
              [224, 98, 12, 16], [296, 98, 12, 16],
              [224, 116, 12, 17], [296, 116, 12, 17],
            ].map(([bx, by, bw, bh], i) => (
              <Rect
                key={i}
                x={bx}
                y={by}
                width={bw}
                height={bh}
                rx={2.5}
                fill={i % 3 === 0 ? (night ? '#4D4846' : '#8C837C') : i % 3 === 1 ? (night ? '#454040' : '#7E756F') : (night ? '#56504D' : '#968D86')}
                opacity={0.92}
              />
            ))}
            {/* Chimney shadow onto wall */}
            <Rect x={218} y={11} width={3} height={123} fill="rgba(0,0,0,0.22)" />
            {/* Heavy timber mantel + shadow */}
            <Rect x={216} y={94} width={100} height={4} fill="rgba(0,0,0,0.26)" />
            <Rect x={215} y={86} width={102} height={9} rx={3} fill={night ? '#2E2016' : '#583B26'} />
            <Line x1={217} y1={87.5} x2={315} y2={87.5} stroke="rgba(255,215,170,0.16)" strokeWidth={1} />
            {/* Mantel lantern, pine garland & candle */}
            <Rect x={227} y={67} width={13} height={19} rx={3} fill={lampOn ? '#FFE3A3' : '#C9BFA8'} stroke="#2E2016" strokeWidth={1.6} />
            <Path d="M229 67 Q233.5 62 238 67" fill="none" stroke="#2E2016" strokeWidth={1.4} />
            <Circle cx={266} cy={72} r={8.5} fill="#EFE6D5" stroke="#4D3321" strokeWidth={1.6} />
            <Line x1={266} y1={72} x2={266} y2={67} stroke="#4D3321" strokeWidth={1.2} strokeLinecap="round" />
            <Line x1={266} y1={72} x2={270} y2={73.5} stroke="#4D3321" strokeWidth={1.1} strokeLinecap="round" />
            <Rect x={291} y={72} width={10} height={14} rx={2} fill="#B35C3B" />
            <Ellipse cx={296} cy={66} rx={6} ry={8.5} fill="#446944" />
            <Path d="M241 87 Q266 95 292 87" fill="none" stroke="#365736" strokeWidth={2.5} strokeLinecap="round" />

            {/* Stone hearth slab & deep firebox arch */}
            <Rect x={226} y={132} width={80} height={7} rx={2} fill={night ? '#3B3635' : '#6F6761'} />
            <Path d="M236 135 V111 A30 20 0 0 1 296 111 V135 Z" fill="#181312" />
            <Path d="M239 135 V112 A27 17 0 0 1 293 112 V135 Z" fill="#231915" />
            {/* Warm hearth radiance */}
            <Circle cx={266} cy={122} r={66} fill="url(#ndWarmGlow)" opacity={night ? 0.96 : 0.72} />
            {/* Stacked split logs + ember bed */}
            <Ellipse cx={266} cy={131} rx={20} ry={4} fill="#8C3318" opacity={0.6} />
            <Rect x={246} y={127} width={38} height={6} rx={3} fill="#4A301F" />
            <Rect x={252} y={124} width={28} height={5} rx={2.5} fill="#3A2417" transform="rotate(-7 266 126)" />

            {/* Small firewood basket right of fireplace */}
            <Rect x={313} y={122} width={18} height={15} rx={3} fill="#5C3D26" />
            <Circle cx={319} cy={120} r={4} fill="#7B5538" />
            <Circle cx={326} cy={121} r={3.6} fill="#6A482F" />

            {/* Side table with contact shadow, ceramic mug & folded blanket */}
            <Ellipse cx={54} cy={149} rx={24} ry={4.5} fill="#000000" opacity={0.22} />
            <Rect x={34} y={123} width={40} height={5} rx={2} fill="#5C3C26" />
            <Rect x={39} y={128} width={3.5} height={20} fill="#432B1B" />
            <Rect x={65} y={128} width={3.5} height={20} fill="#432B1B" />
            <Rect x={48} y={114} width={9.5} height={9} rx={2} fill="#EAE0CE" />
            <Path d="M57.5 116.5 h2.5 a2 2 0 0 1 0 4 h-2.5" fill="none" stroke="#EAE0CE" strokeWidth={1.4} />
            <Path d="M51 111 Q49.5 107 52 104" stroke="#F6EFE2" strokeWidth={1.1} fill="none" opacity={0.62} strokeLinecap="round" />
            <Path d="M55 111 Q56.5 107 54 103.5" stroke="#F6EFE2" strokeWidth={1.0} fill="none" opacity={0.45} strokeLinecap="round" />

            {/* Rich braided alpine rug + shadow */}
            <Ellipse cx={146} cy={156} rx={68} ry={15} fill="#000000" opacity={0.22} />
            <Ellipse cx={146} cy={154} rx={66} ry={14} fill="#8F4D34" opacity={0.9} />
            <Ellipse cx={146} cy={154} rx={54} ry={11} fill="#D5BC99" opacity={0.92} />
            <Ellipse cx={146} cy={154} rx={42} ry={8.5} fill="#4F6E4C" opacity={0.85} />
            <Ellipse cx={146} cy={154} rx={29} ry={5.8} fill="#E4D4BA" opacity={0.78} />

            {/* Ambient floating hearth dust motes */}
            {!reduceMotion && (
              <G fill="#FFE6A8" opacity={0.42}>
                <Circle cx={196} cy={78} r={1.1} />
                <Circle cx={126} cy={52} r={0.9} />
                <Circle cx={210} cy={112} r={0.85} />
              </G>
            )}
          </G>
        )}

        {room === 'loft' && (
          <G>
            <Rect x={0} y={0} width={340} height={134} fill="url(#ndLoftWall)" />
            {/* Subtle exposed brick accent panel on right */}
            <Rect x={274} y={0} width={66} height={134} fill={night ? '#352626' : '#C39F88'} opacity={0.45} />
            {[16, 30, 44, 58, 72, 86, 100, 114].map((by) => (
              <Line key={by} x1={274} y1={by} x2={340} y2={by} stroke="rgba(40,22,16,0.16)" strokeWidth={1} />
            ))}
            <Rect x={0} y={128} width={340} height={6} fill={night ? '#1B1824' : '#B7A790'} />
            <Rect x={0} y={134} width={340} height={42} fill="url(#ndLoftFloor)" />
            {/* Perspective oak floorboards */}
            <Line x1={0} y1={134} x2={340} y2={134} stroke="rgba(0,0,0,0.22)" strokeWidth={1.4} />
            {[147, 160].map((fy) => (
              <Line key={fy} x1={0} y1={fy} x2={340} y2={fy} stroke="rgba(40,30,20,0.14)" strokeWidth={0.9} />
            ))}
            {!isFoggy && (
              <Polygon points="40,112 138,112 192,172 18,172" fill={sky.beamColor} opacity={sky.beamOpacity} />
            )}

            {/* Tall arched steel-mullion loft window */}
            <G clipPath="url(#ndLoftWin)">
              <Rect x={38} y={12} width={100} height={100} fill="url(#ndSky)" />
              {renderWeatherOverlay(38, 12, 100, 100)}
              {/* Distant skyline */}
              <Rect x={38} y={70} width={22} height={44} fill={night ? '#222A40' : '#8A98A8'} opacity={0.6} />
              <Rect x={76} y={56} width={26} height={58} fill={night ? '#1C2338' : '#748294'} opacity={0.72} />
              {/* Foreground detailed towers */}
              <Rect x={42} y={78} width={18} height={36} fill={night ? '#151A2B' : '#5E6C7D'} />
              <Rect x={62} y={62} width={22} height={52} fill={night ? '#0E1322' : '#4E5C6E'} />
              <Rect x={88} y={74} width={20} height={40} fill={night ? '#151A2B' : '#5D6B7B'} />
              <Rect x={110} y={58} width={28} height={56} fill={night ? '#0F1424' : '#465466'} />
              {/* Glowing apartment windows at dusk/night */}
              {(night || s === 'sunset') && (
                <G fill="#FFD98A" opacity={0.8}>
                  <Rect x={46} y={84} width={3} height={4} />
                  <Rect x={52} y={92} width={3} height={4} />
                  <Rect x={67} y={70} width={3} height={4} />
                  <Rect x={74} y={78} width={3} height={4} />
                  <Rect x={67} y={88} width={3} height={4} />
                  <Rect x={116} y={68} width={3} height={4} />
                  <Rect x={125} y={76} width={3} height={4} />
                  <Rect x={118} y={86} width={3} height={4} />
                </G>
              )}
              {renderWindowSheen(38, 12, 100, 100)}
            </G>
            <Path d="M38 112 V54 A50 42 0 0 1 138 54 V112 Z" fill="none" stroke={night ? '#4F4B5E' : '#3A3430'} strokeWidth={4} />
            <Line x1={88} y1={14} x2={88} y2={112} stroke={night ? '#4F4B5E' : '#3A3430'} strokeWidth={2.4} />
            <Line x1={38} y1={72} x2={138} y2={72} stroke={night ? '#4F4B5E' : '#3A3430'} strokeWidth={2.4} />
            <Rect x={34} y={111} width={108} height={5} rx={2} fill={night ? '#3C3748' : '#776758'} />

            {/* Floating shelf with books & trailing pothos */}
            <Rect x={190} y={40} width={106} height={5} rx={1.5} fill={night ? '#4A4358' : '#6E5A48'} />
            <Rect x={198} y={22} width={11} height={18} rx={1.5} fill="#B55B3A" />
            <Rect x={212} y={18} width={10} height={22} rx={1.5} fill="#4F714C" />
            <Rect x={225} y={24} width={10} height={16} rx={1.5} fill="#46688B" />
            <Rect x={270} y={27} width={14} height={13} rx={3} fill="#D5C8B5" />
            <Path d="M273 32 Q268 48 271 62 M280 32 Q286 46 282 56" stroke="#4D754A" strokeWidth={2} fill="none" strokeLinecap="round" />
            {/* Framed geometric print */}
            <Rect x={152} y={32} width={26} height={34} rx={2} fill={night ? '#494256' : '#FAF6EE'} stroke={night ? '#2A2533' : '#5F4E3F'} strokeWidth={2} />
            <Circle cx={165} cy={47} r={7} fill="#D89D6A" opacity={0.85} />
            <Polygon points="156,62 165,51 174,62" fill="#4E6D50" />

            {/* Mid-century desk + brass lamp + laptop + stool shadow */}
            <Ellipse cx={250} cy={146} rx={52} ry={5} fill="#000000" opacity={0.18} />
            <Rect x={196} y={108} width={110} height={6} rx={2} fill={night ? '#3D374A' : '#7E6955'} />
            <Rect x={204} y={114} width={4} height={30} fill={night ? '#2B2635' : '#5C4B3B'} />
            <Rect x={294} y={114} width={4} height={30} fill={night ? '#2B2635' : '#5C4B3B'} />
            <Rect x={226} y={91} width={38} height={17} rx={2.5} fill="#2F2D3A" />
            <Rect x={229} y={94} width={32} height={11} rx={1.5} fill={lampOn ? '#4B5B78' : '#596980'} />
            {lampOn && <Circle cx={292} cy={92} r={42} fill="url(#ndWarmGlow)" opacity={0.82} />}
            <Line x1={292} y1={108} x2={292} y2={82} stroke="#C99A4B" strokeWidth={3.2} strokeLinecap="round" />
            <Path d="M279 82 h26 l-5 -10 h-16 z" fill="#C99A4B" />

            {/* Woven geometric loft rug */}
            <Ellipse cx={148} cy={154} rx={62} ry={13.5} fill="#000000" opacity={0.16} />
            <Ellipse cx={148} cy={152} rx={60} ry={12.5} fill={night ? '#3B4657' : '#C2CED9'} opacity={0.94} />
            <Ellipse cx={148} cy={152} rx={44} ry={9} fill={night ? '#4E5B70' : '#DCE4EC'} opacity={0.85} />
          </G>
        )}

        {room === 'greenhouse' && (
          <G>
            <Rect x={0} y={0} width={340} height={122} fill="url(#ndGreenWall)" />
            <G clipPath="url(#ndGreenhouseWin)">
              <Rect x={18} y={14} width={304} height={106} fill="url(#ndSky)" />
              {renderWeatherOverlay(18, 14, 304, 106)}
              {/* Layered misty garden hills */}
              <Path d="M14 122 Q90 76 172 94 T326 80 L326 124 L14 124 Z" fill={night ? '#263D30' : '#7FA079'} opacity={0.78} />
              <Path d="M14 122 Q86 88 184 104 T326 92 L326 124 L14 124 Z" fill={night ? '#193022' : '#4E7248'} />
              {renderWindowSheen(18, 14, 304, 106)}
            </G>
            {/* Vaulted glasshouse frame */}
            <Rect x={18} y={14} width={304} height={106} rx={14} fill="none" stroke={night ? '#37473D' : '#F4EEE2'} strokeWidth={5} />
            <Line x1={118} y1={14} x2={118} y2={120} stroke={night ? '#37473D' : '#F4EEE2'} strokeWidth={3} />
            <Line x1={222} y1={14} x2={222} y2={120} stroke={night ? '#37473D' : '#F4EEE2'} strokeWidth={3} />
            <Line x1={18} y1={62} x2={322} y2={62} stroke={night ? '#37473D' : '#F4EEE2'} strokeWidth={2.2} opacity={0.85} />

            {/* Terracotta tile floor with sunlit patch */}
            <Rect x={0} y={120} width={340} height={56} fill="url(#ndGreenFloor)" />
            {[136, 154, 170].map((ty) => (
              <Line key={ty} x1={0} y1={ty} x2={340} y2={ty} stroke="rgba(45,28,16,0.16)" strokeWidth={1} />
            ))}
            {[60, 120, 180, 240, 300].map((tx) => (
              <Line key={tx} x1={tx} y1={120} x2={tx + (tx - 170) * 0.2} y2={176} stroke="rgba(45,28,16,0.14)" strokeWidth={0.9} />
            ))}
            {!isFoggy && (
              <Polygon points="60,120 280,120 304,174 36,174" fill={sky.beamColor} opacity={sky.beamOpacity * 0.9} />
            )}

            {/* Hanging macramé fern */}
            <Line x1={170} y1={14} x2={170} y2={38} stroke="#634B35" strokeWidth={1.6} />
            <Path d="M161 42 L170 28 L179 42" fill="none" stroke="#EAE1D0" strokeWidth={1.2} />
            <Rect x={156} y={40} width={28} height={14} rx={6} fill="#B86B49" />
            <Ellipse cx={155} cy={56} rx={11} ry={4.5} fill="#507A4B" transform="rotate(-24 155 56)" />
            <Ellipse cx={185} cy={56} rx={11} ry={4.5} fill="#3E6439" transform="rotate(24 185 56)" />
            <Ellipse cx={170} cy={59} rx={8} ry={4} fill="#628D5C" />

            {/* Lush potted plants with shadows */}
            <Ellipse cx={50} cy={138} rx={22} ry={5} fill="#000000" opacity={0.2} />
            <Rect x={34} y={108} width={30} height={26} rx={4} fill="#B55B3A" />
            <Rect x={32} y={106} width={34} height={6} rx={2} fill="#C96D49" />
            <Path d="M49 106 C34 80 24 76 28 94 C24 70 49 62 49 90 C49 62 74 70 70 94 C74 76 64 80 49 106 Z" fill="#3D663A" />
            <Path d="M49 104 C41 86 38 78 49 74 C60 78 57 86 49 104 Z" fill="#5D8756" />

            <Ellipse cx={280} cy={136} rx={26} ry={5.5} fill="#000000" opacity={0.2} />
            <Rect x={262} y={102} width={36} height={30} rx={5} fill="#9C6A49" />
            <Rect x={259} y={99} width={42} height={6} rx={2.5} fill="#B47C57" />
            <Ellipse cx={273} cy={84} rx={8.5} ry={20} fill="#5E8A58" transform="rotate(-18 273 84)" />
            <Ellipse cx={289} cy={83} rx={9} ry={21} fill="#385D35" transform="rotate(18 289 83)" />
            <Ellipse cx={281} cy={78} rx={7} ry={18} fill="#4D7847" />

            {/* Woven jute sunroom rug */}
            <Ellipse cx={160} cy={153} rx={62} ry={13.5} fill="#000000" opacity={0.18} />
            <Ellipse cx={160} cy={151} rx={60} ry={12.5} fill="#C6D4B8" opacity={0.92} />
            <Ellipse cx={160} cy={151} rx={44} ry={9} fill="#A3B994" opacity={0.78} />
          </G>
        )}

        {room === 'library' && (
          <G>
            <Rect x={0} y={0} width={340} height={134} fill="url(#ndLibWall)" />
            <Rect x={0} y={128} width={340} height={6} fill={night ? '#161110' : '#2E221A'} />
            <Rect x={0} y={134} width={340} height={42} fill="url(#ndLibFloor)" />
            <Line x1={0} y1={134} x2={340} y2={134} stroke="rgba(0,0,0,0.4)" strokeWidth={1.6} />

            {/* Arched gable window in center */}
            <G clipPath="url(#ndLibWin)">
              <Rect x={126} y={18} width={88} height={84} fill="url(#ndSky)" />
              {renderWeatherOverlay(126, 18, 88, 84)}
              {renderWindowSheen(126, 18, 88, 84)}
            </G>
            <Rect x={126} y={18} width={88} height={84} rx={44} fill="none" stroke="#8C735B" strokeWidth={4} />
            <Line x1={170} y1={18} x2={170} y2={102} stroke="#8C735B" strokeWidth={2.4} />
            <Line x1={126} y1={62} x2={214} y2={62} stroke="#8C735B" strokeWidth={2} />

            {/* Twin deep library bookcases with varied spines & gold bands */}
            {[18, 240].map((bx) => (
              <G key={bx}>
                <Rect x={bx - 2} y={11} width={86} height={5} rx={1.5} fill="#5C4432" />
                <Rect x={bx} y={14} width={82} height={120} rx={3} fill="#2B1F17" />
                {[38, 66, 94, 120].map((sy, si) => (
                  <G key={sy}>
                    <Rect x={bx + 4} y={sy} width={74} height={4} fill="#6F533D" />
                    <Rect x={bx + 7} y={sy - 19} width={10} height={19} rx={1.5} fill={si % 2 ? '#9C4B32' : '#B55B3A'} />
                    <Rect x={bx + 18.5} y={sy - 15} width={9} height={15} rx={1.5} fill="#4D6E4B" />
                    <Rect x={bx + 29} y={sy - 20} width={12} height={20} rx={1.5} fill="#3E5D7D" />
                    <Rect x={bx + 30.5} y={sy - 14} width={9} height={1.8} fill="#E0C387" opacity={0.65} />
                    <Rect x={bx + 43} y={sy - 16} width={10} height={16} rx={1.5} fill="#A97525" />
                    <Rect x={bx + 55} y={sy - 18} width={9} height={18} rx={1.5} fill="#7D5E55" />
                    <Rect x={bx + 66} y={sy - 14} width={9} height={14} rx={1.5} fill="#566959" />
                  </G>
                ))}
              </G>
            ))}

            {/* Writing desk + banker's lamp glow under window */}
            <Rect x={122} y={108} width={96} height={6} rx={2} fill="#593F2B" />
            <Rect x={128} y={114} width={4} height={22} fill="#38271B" />
            <Rect x={208} y={114} width={4} height={22} fill="#38271B" />
            {lampOn && <Circle cx={170} cy={104} r={54} fill="url(#ndWarmGlow)" opacity={0.86} />}
            <Line x1={170} y1={108} x2={170} y2={92} stroke="#C99A4B" strokeWidth={2.8} />
            <Path d="M158 92 h24 l-3 -6 h-18 z" fill="#3D7051" />
            <Rect x={136} y={103} width={18} height={5} rx={1} fill="#E8DFCE" />

            {/* Deep Persian-style study rug */}
            <Ellipse cx={158} cy={156} rx={64} ry={13.5} fill="#000000" opacity={0.25} />
            <Ellipse cx={158} cy={154} rx={62} ry={12.5} fill="#7C3F2F" opacity={0.94} />
            <Ellipse cx={158} cy={154} rx={48} ry={9.5} fill="#D5BE97" opacity={0.9} />
            <Ellipse cx={158} cy={154} rx={30} ry={6} fill="#5B4437" opacity={0.72} />
          </G>
        )}

        {/* Completion gentle sparkle */}
        {completion >= 0.45 && (
          <G fill="#F0C778" opacity={0.88}>
            <Path d="M196 84 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4 z" />
          </G>
        )}

        {/* Ambient time tint & subtle atmospheric vignette for depth */}
        <Rect x={0} y={0} width={340} height={176} fill={sky.tint} opacity={Math.max(0, sky.tintOpacity - completion * 0.04)} />
        <Rect x={0} y={0} width={340} height={176} fill="url(#ndVignette)" />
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
            accessibilityLabel={`Pet ${petDisplayName}`}
            onPress={() => petCare.pet()}
          >
            <RoomPet
              pet={pet}
              size={petSize}
              completion={completion}
              animate={animatePet}
              reduceMotion={reduceMotion}
              sleeping={petCare.sleeping}
              hunger={petCare.hunger}
              happiness={petCare.happiness}
              energy={petCare.energy}
              reaction={petCare.lastAction}
              reactionKey={petCare.lastActionAt}
              weatherCondition={condition}
              bondLevel={bondLevel}
              petName={petCare.petName}
              showWhispers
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
            hunger={animatePet ? petCare.hunger : 75}
            happiness={animatePet ? petCare.happiness : 80}
            energy={animatePet ? petCare.energy : 80}
            reaction={animatePet ? petCare.lastAction : 'idle'}
            reactionKey={animatePet ? petCare.lastActionAt : 0}
            weatherCondition={condition}
            bondLevel={bondLevel}
            petName={petCare.petName}
          />
        )}
      </View>

      {/* Tappable Tamagotchi companion badge (opens full Companion Sheet with Fullness/Happiness/Rest) */}
      {showPetHud && (
        <Pressable
          style={({ pressed }) => [styles.hudTopLeft, { opacity: pressed ? 0.82 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel={`${petDisplayName}, level ${bondLevel}, mood ${petMood.label}. Fullness ${Math.round(petCare.hunger)} percent, happiness ${Math.round(petCare.happiness)} percent, rest ${Math.round(petCare.energy)} percent. Tap for companion details.`}
          onPress={() => setCompanionSheetOpen(true)}
        >
          <GlassSurface
            borderRadius={t.radius.md}
            intensity={34}
            contentStyle={{ paddingHorizontal: 8, paddingVertical: 5, gap: 4 }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Text variant="caption" style={{ fontFamily: 'Karla_700Bold', color: t.colors.ink, fontSize: 10.5 }}>
                {petDisplayName} · Lv.{bondLevel}
              </Text>
              <Text variant="caption" color={t.colors.sub} style={{ fontSize: 9.5 }}>
                {petMood.label}
              </Text>
              <Icon name="chevronRight" size={11} color={t.colors.sub} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <MiniMeter icon="bowl" value={petCare.hunger} color="#E8B86A" track={t.colors.trackFill} />
              <MiniMeter icon="heart" value={petCare.happiness} color="#E39270" track={t.colors.trackFill} />
              <MiniMeter icon="moon" value={petCare.energy} color="#82AED8" track={t.colors.trackFill} />
            </View>
          </GlassSurface>
        </Pressable>
      )}

      {/* Compact circular Liquid Glass icon-only pet controls tucked neatly at bottom-right */}
      {showPetHud && (
        <View style={styles.hudCornerCluster}>
          <HudIconAction
            icon="bowl"
            label="Feed pet"
            onPress={() => petCare.feed()}
            color={t.colors.amber}
          />
          <HudIconAction
            icon="heart"
            label="Pet companion"
            onPress={() => petCare.pet()}
            color={t.colors.terra}
          />
          <HudIconAction
            icon="sparkles"
            label="Play with pet"
            onPress={() => petCare.play()}
            color={t.colors.sageDeep}
          />
          <HudIconAction
            icon="moon"
            label={petCare.sleeping ? 'Wake pet' : 'Nap pet'}
            onPress={() => petCare.toggleSleep()}
            color={t.colors.blueText}
            active={petCare.sleeping}
            activeBorder={t.colors.blueText}
          />
        </View>
      )}

      {showWeatherBadge && weatherSnap && (
        <View style={styles.badgePos}>
          <GlassSurface borderRadius={t.radius.pill} intensity={28} contentStyle={styles.badgeInner}>
            <Icon name={weatherIconName(weatherSnap.condition, weatherSnap.isDay)} size={13} color={t.colors.ink} />
            <Text variant="caption" style={{ fontFamily: 'Karla_700Bold', color: t.colors.ink, fontSize: 11 }}>
              {formatTemp(weatherSnap.tempC, tempUnit)}
            </Text>
          </GlassSurface>
        </View>
      )}

      {showPetHud && (
        <PetCompanionSheet
          visible={companionSheetOpen}
          onClose={() => setCompanionSheetOpen(false)}
          pet={pet}
          weatherCondition={condition}
          completion={completion}
          reduceMotion={reduceMotion}
        />
      )}
    </View>
  );
}

function MiniMeter({ icon, value, color, track }: { icon: IconName; value: number; color: string; track: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      <Icon name={icon} size={10} color={color} />
      <View style={{ width: 22, height: 4.5, borderRadius: 3, backgroundColor: track, overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(5, Math.min(100, value))}%`, height: 4.5, borderRadius: 3, backgroundColor: color }} />
      </View>
    </View>
  );
}

function HudIconAction({
  icon,
  label,
  onPress,
  color,
  active,
  activeBorder,
}: {
  icon: 'bowl' | 'heart' | 'sparkles' | 'moon';
  label: string;
  onPress: () => void;
  color: string;
  active?: boolean;
  activeBorder?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(active) }}
      accessibilityLabel={label}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
    >
      <GlassSurface
        borderRadius={16}
        intensity={36}
        strong
        style={active && activeBorder ? { borderColor: activeBorder, borderWidth: 1.5 } : undefined}
        contentStyle={{
          width: 32,
          height: 32,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={14} color={color} />
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badgePos: { position: 'absolute', top: 9, right: 9 },
  badgeInner: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4 },
  hudTopLeft: { position: 'absolute', top: 9, left: 9 },
  hudCornerCluster: { position: 'absolute', right: 9, bottom: 9, flexDirection: 'row', gap: 6 },
});
