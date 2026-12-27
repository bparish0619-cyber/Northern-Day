import React from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { WeatherCondition } from '../lib/types';

export type IconName =
  | 'sparkles'
  | 'sun'
  | 'partly_cloudy'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'storm'
  | 'waves'
  | 'tree'
  | 'keys'
  | 'music'
  | 'flame'
  | 'wind'
  | 'moon'
  | 'play'
  | 'pause'
  | 'stop'
  | 'calendar'
  | 'location'
  | 'refresh'
  | 'check'
  | 'lock'
  | 'compass'
  | 'book'
  | 'chart'
  | 'close'
  | 'chevronDown'
  | 'chevronRight'
  | 'chevronLeft'
  | 'plus'
  | 'trash'
  | 'download'
  | 'upload'
  | 'key'
  | 'send'
  | 'bolt'
  | 'volume'
  | 'settings'
  | 'rest'
  | 'inbox'
  | 'tour'
  | 'swap'
  | 'mic'
  | 'heart'
  | 'bowl'
  | 'info'
  | 'shield';

export function Icon({
  name,
  size = 20,
  color = '#2E241C',
  strokeWidth = 1.9,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const p = {
    fill: 'none' as const,
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
      {name === 'sparkles' && (
        <>
          <Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" {...p} />
          <Path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" fill={color} />
        </>
      )}
      {name === 'sun' && (
        <>
          <Circle cx={12} cy={12} r={4.5} {...p} />
          <Line x1={12} y1={2.5} x2={12} y2={5} {...p} />
          <Line x1={12} y1={19} x2={12} y2={21.5} {...p} />
          <Line x1={2.5} y1={12} x2={5} y2={12} {...p} />
          <Line x1={19} y1={12} x2={21.5} y2={12} {...p} />
          <Line x1={5.3} y1={5.3} x2={7.1} y2={7.1} {...p} />
          <Line x1={16.9} y1={16.9} x2={18.7} y2={18.7} {...p} />
          <Line x1={18.7} y1={5.3} x2={16.9} y2={7.1} {...p} />
          <Line x1={7.1} y1={16.9} x2={5.3} y2={18.7} {...p} />
        </>
      )}
      {name === 'partly_cloudy' && (
        <>
          <Path d="M12 3v1.5M5.6 5.6l1.1 1.1M18.4 5.6l-1.1 1.1M4 12H2.5" {...p} />
          <Path d="M9.5 11.5a3.5 3.5 0 0 1 6.4-1.5" {...p} />
          <Path d="M7 18h10a3.5 3.5 0 0 0 .5-6.95A4.5 4.5 0 0 0 8.8 10.2 3.8 3.8 0 0 0 7 18z" {...p} />
        </>
      )}
      {name === 'cloudy' && (
        <Path d="M6.5 18h11a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.4 9.5 4.2 4.2 0 0 0 6.5 18z" {...p} />
      )}
      {name === 'fog' && (
        <>
          <Path d="M6 12h12a3.5 3.5 0 0 0-.2-7A4.8 4.8 0 0 0 8.6 6 3 3 0 0 0 6 12z" {...p} />
          <Line x1={4} y1={16} x2={20} y2={16} {...p} />
          <Line x1={6} y1={19.5} x2={18} y2={19.5} {...p} />
        </>
      )}
      {name === 'rain' && (
        <>
          <Path d="M6.5 14h11a3.6 3.6 0 0 0 .5-7.15A5 5 0 0 0 8.3 6.2 3.9 3.9 0 0 0 6.5 14z" {...p} />
          <Line x1={8.5} y1={17} x2={7.5} y2={20.5} {...p} />
          <Line x1={12.5} y1={17} x2={11.5} y2={20.5} {...p} />
          <Line x1={16.5} y1={17} x2={15.5} y2={20.5} {...p} />
        </>
      )}
      {name === 'snow' && (
        <>
          <Path d="M6.5 13.5h11a3.6 3.6 0 0 0 .5-7.15A5 5 0 0 0 8.3 5.8 3.9 3.9 0 0 0 6.5 13.5z" {...p} />
          <Circle cx={8.5} cy={17.5} r={1} fill={color} />
          <Circle cx={12.5} cy={19} r={1} fill={color} />
          <Circle cx={16.5} cy={17.5} r={1} fill={color} />
        </>
      )}
      {name === 'storm' && (
        <>
          <Path d="M6.5 13.5h11a3.6 3.6 0 0 0 .5-7.15A5 5 0 0 0 8.3 5.8 3.9 3.9 0 0 0 6.5 13.5z" {...p} />
          <Path d="M13 13.5l-3 4.5h3.5l-2 4" {...p} />
        </>
      )}
      {name === 'waves' && (
        <>
          <Path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0" {...p} />
          <Path d="M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0" {...p} />
          <Path d="M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0" {...p} />
        </>
      )}
      {name === 'tree' && (
        <>
          <Path d="M12 3l6 8h-3l4 6H5l4-6H6z" {...p} />
          <Line x1={12} y1={17} x2={12} y2={21} {...p} />
        </>
      )}
      {name === 'keys' && (
        <>
          <Rect x={3} y={6} width={18} height={12} rx={2.5} {...p} />
          <Line x1={9} y1={6} x2={9} y2={18} {...p} />
          <Line x1={15} y1={6} x2={15} y2={18} {...p} />
          <Rect x={7.5} y={6} width={3} height={7} rx={1} fill={color} />
          <Rect x={13.5} y={6} width={3} height={7} rx={1} fill={color} />
        </>
      )}
      {name === 'music' && (
        <>
          <Path d="M9 18V6l11-2v12" {...p} />
          <Circle cx={6.5} cy={18} r={2.5} {...p} />
          <Circle cx={17.5} cy={16} r={2.5} {...p} />
        </>
      )}
      {name === 'flame' && (
        <Path d="M12 3c2 4 6 5.5 6 10a6 6 0 1 1-12 0c0-2.5 1.3-4.5 2.5-6 .3 2 1.8 2.5 2 1.2C10.8 6.5 11.4 4.8 12 3z" {...p} />
      )}
      {name === 'wind' && (
        <>
          <Path d="M3 9h12a2.5 2.5 0 1 0-2.5-2.5" {...p} />
          <Path d="M3 13h15.5a2.5 2.5 0 1 1-2.5 2.5" {...p} />
          <Path d="M3 17h7" {...p} />
        </>
      )}
      {name === 'moon' && <Path d="M20 14.2A8 8 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2z" {...p} />}
      {name === 'play' && <Path d="M7 5l12 7-12 7z" fill={color} stroke={color} strokeWidth={1.2} strokeLinejoin="round" />}
      {name === 'pause' && (
        <>
          <Rect x={6.5} y={5} width={3.8} height={14} rx={1.2} fill={color} />
          <Rect x={13.7} y={5} width={3.8} height={14} rx={1.2} fill={color} />
        </>
      )}
      {name === 'stop' && <Rect x={6} y={6} width={12} height={12} rx={2.5} fill={color} />}
      {name === 'calendar' && (
        <>
          <Rect x={3.5} y={5.5} width={17} height={15} rx={3} {...p} />
          <Line x1={3.5} y1={10} x2={20.5} y2={10} {...p} />
          <Line x1={8} y1={3} x2={8} y2={7} {...p} />
          <Line x1={16} y1={3} x2={16} y2={7} {...p} />
        </>
      )}
      {name === 'location' && (
        <>
          <Path d="M12 21s7-5.8 7-11a7 7 0 1 0-14 0c0 5.2 7 11 7 11z" {...p} />
          <Circle cx={12} cy={10} r={2.5} {...p} />
        </>
      )}
      {name === 'refresh' && (
        <>
          <Path d="M20 11a8 8 0 1 0-2.3 5.6L20 14" {...p} />
          <Path d="M20 6v5h-5" {...p} />
        </>
      )}
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} strokeWidth={2.4} />}
      {name === 'lock' && (
        <>
          <Rect x={5} y={10.5} width={14} height={10} rx={2.5} {...p} />
          <Path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" {...p} />
        </>
      )}
      {name === 'compass' && (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M15.8 8.2l-2 5.6-5.6 2 2-5.6z" {...p} />
        </>
      )}
      {name === 'book' && (
        <>
          <Path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h12.5v15H7a2.5 2.5 0 0 0-2.5 2.5z" {...p} />
          <Line x1={4.5} y1={17.5} x2={4.5} y2={6.5} {...p} />
          <Line x1={9} y1={8.5} x2={15.5} y2={8.5} {...p} />
        </>
      )}
      {name === 'chart' && (
        <>
          <Line x1={4} y1={20} x2={20} y2={20} {...p} />
          <Rect x={6} y={12} width={3} height={8} rx={1} {...p} />
          <Rect x={10.5} y={7} width={3} height={13} rx={1} {...p} />
          <Rect x={15} y={10} width={3} height={10} rx={1} {...p} />
        </>
      )}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} strokeWidth={2.2} />}
      {name === 'chevronDown' && <Path d="M6 9l6 6 6-6" {...p} />}
      {name === 'chevronRight' && <Path d="M9 6l6 6-6 6" {...p} />}
      {name === 'chevronLeft' && <Path d="M15 6l-6 6 6 6" {...p} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...p} strokeWidth={2.3} />}
      {name === 'trash' && (
        <>
          <Path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" {...p} />
        </>
      )}
      {name === 'download' && (
        <>
          <Path d="M12 4v11M7.5 11.5L12 16l4.5-4.5M5 19.5h14" {...p} />
        </>
      )}
      {name === 'upload' && (
        <>
          <Path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19.5h14" {...p} />
        </>
      )}
      {name === 'key' && (
        <>
          <Circle cx={8.5} cy={14.5} r={4} {...p} />
          <Path d="M11.5 11.5L19.5 4M16 7.5l2.5 2.5" {...p} />
        </>
      )}
      {name === 'send' && <Path d="M4 12l16-8-5 16-3.5-6.5z" {...p} />}
      {name === 'bolt' && <Path d="M13 3L5 13h6l-1 8 9-11h-6z" {...p} />}
      {name === 'volume' && (
        <>
          <Path d="M4.5 9.5H8l5-4v13l-5-4H4.5z" {...p} />
          <Path d="M16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" {...p} />
        </>
      )}
      {name === 'settings' && (
        <>
          <Circle cx={12} cy={12} r={3.2} {...p} />
          <Path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" {...p} />
        </>
      )}
      {name === 'rest' && (
        <>
          <Path d="M4 13a8 8 0 0 0 16 0H4z" {...p} />
          <Path d="M9 6.5c0 1.2 1 1.8 1 3M14 5.5c0 1.2 1 1.8 1 3" {...p} />
        </>
      )}
      {name === 'inbox' && (
        <>
          <Path d="M4 13l2.5-7h11L20 13v6.5H4z" {...p} />
          <Path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20" {...p} />
        </>
      )}
      {name === 'tour' && (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M9.6 9.5a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.3 1.1-1.3 2v.4" {...p} />
          <Circle cx={12} cy={17.2} r={0.9} fill={color} />
        </>
      )}
      {name === 'swap' && (
        <>
          <Path d="M7 7h11l-3-3M17 17H6l3 3" {...p} />
        </>
      )}
      {name === 'mic' && (
        <>
          <Rect x={9} y={3} width={6} height={11} rx={3} {...p} />
          <Path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" {...p} />
        </>
      )}
      {name === 'heart' && (
        <Path d="M12 20s-7-4.6-7-9.6A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 7 2.9C19 15.4 12 20 12 20z" {...p} />
      )}
      {name === 'bowl' && (
        <>
          <Path d="M3.5 12h17a8.5 8.5 0 0 1-17 0z" {...p} />
          <Path d="M8.5 8.5c0-1.4 1.2-2.2 2.2-2.2M13.5 8.5c0-1.4 1.2-2.2 2.2-2.2" {...p} />
        </>
      )}
      {name === 'info' && (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Line x1={12} y1={11} x2={12} y2={16} {...p} />
          <Circle cx={12} cy={7.8} r={0.9} fill={color} />
        </>
      )}
      {name === 'shield' && (
        <>
          <Path d="M12 3l7.5 3v5.8c0 4.6-3.2 8.2-7.5 9.2-4.3-1-7.5-4.6-7.5-9.2V6L12 3z" {...p} />
          <Path d="M9 12l2 2 4-4" {...p} />
        </>
      )}
    </Svg>
  );
}

export function weatherIconName(condition: WeatherCondition, isDay = true): IconName {
  if (condition === 'clear') return isDay ? 'sun' : 'moon';
  return condition;
}
