import React from 'react';
import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useTheme } from '../theme';
import { HeatmapCell } from '../lib/study/insights';
import { Text } from './Text';

export function HeatmapGrid({ weeks }: { weeks: (HeatmapCell | null)[][] }) {
  const t = useTheme();
  const c = t.colors;
  const levelColors = [c.heat0, c.heat1, c.heat2, c.heat3, c.heat4];
  const cell = 14;
  const gap = 4;
  const width = weeks.length * (cell + gap);
  const height = 7 * (cell + gap);

  return (
    <View>
      <Svg width="100%" height={height} viewBox={`0 0 ${Math.max(1, width)} ${height}`} preserveAspectRatio="xMinYMid meet">
        {weeks.map((col, ci) =>
          col.map((item, ri) => {
            if (!item) return null;
            return (
              <Rect
                key={item.day}
                x={ci * (cell + gap)}
                y={ri * (cell + gap)}
                width={cell}
                height={cell}
                rx={3.5}
                fill={levelColors[item.level]}
                stroke={item.isToday ? c.amber : 'none'}
                strokeWidth={item.isToday ? 1.6 : 0}
              />
            );
          })
        )}
      </Svg>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 8 }}>
        <Text variant="caption" color={c.sub} style={{ marginRight: 2 }}>Less</Text>
        {levelColors.map((col, idx) => (
          <View key={idx} style={{ width: 10, height: 10, borderRadius: 2.5, backgroundColor: col }} />
        ))}
        <Text variant="caption" color={c.sub} style={{ marginLeft: 2 }}>More</Text>
      </View>
    </View>
  );
}

export function WeeklyBarChart({
  days,
}: {
  days: { day: string; label: string; seconds: number; isToday: boolean }[];
}) {
  const t = useTheme();
  const max = Math.max(1800, ...days.map((d) => d.seconds));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 112, gap: 8 }}>
      {days.map((d) => {
        const pct = Math.max(0.06, d.seconds / max);
        const mins = Math.round(d.seconds / 60);
        return (
          <View key={d.day} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
            <Text variant="caption" color={t.colors.faint} style={{ fontSize: 10 }}>
              {mins > 0 ? `${mins}m` : ''}
            </Text>
            <View
              style={{
                width: '78%',
                maxWidth: 28,
                height: Math.round(72 * pct),
                borderRadius: 8,
                backgroundColor: d.seconds === 0 ? t.colors.trackFill : d.isToday ? t.colors.sage : t.colors.blue,
              }}
            />
            <Text
              variant="caption"
              color={d.isToday ? t.colors.ink : t.colors.sub}
              style={{ fontFamily: d.isToday ? 'Karla_700Bold' : 'Karla_400Regular' }}
            >
              {d.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
