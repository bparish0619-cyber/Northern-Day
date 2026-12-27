import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { HeatmapGrid, WeeklyBarChart } from '../components/HeatmapGrid';
import { useTheme } from '../theme';
import { useStudy } from '../lib/store/study';
import { useTasks } from '../lib/store/tasks';
import {
  aggregateSessions,
  buildHeatmap,
  buildInsights,
  calculateStudyRhythm,
  examCountdowns,
  weeklyComparison,
} from '../lib/study/insights';
import { todayISO } from '../lib/types';
import { useToast } from '../components/Toast';

export default function InsightsScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();

  const sessions = useStudy((s) => s.focusSessions);
  const subjects = useStudy((s) => s.subjects);
  const exams = useStudy((s) => s.exams);
  const markers = useStudy((s) => s.studyDayMarkers);
  const setDayMarker = useStudy((s) => s.setDayMarker);
  const clearDayMarker = useStudy((s) => s.clearDayMarker);
  const snapshots = useTasks((s) => s.snapshots);

  const today = todayISO();
  const agg = useMemo(() => aggregateSessions(sessions, snapshots), [sessions, snapshots]);
  const weekly = useMemo(() => weeklyComparison(agg.daily, today), [agg.daily, today]);
  const heatmap = useMemo(() => buildHeatmap(agg.daily, today, 12), [agg.daily, today]);
  const rhythm = useMemo(() => calculateStudyRhythm(agg.daily, markers, today, 35), [agg.daily, markers, today]);
  const insights = useMemo(
    () => buildInsights({ daily: agg.daily, hourly: agg.hourly, subjectWeek: agg.subjectWeek, subjects, exams, today }),
    [agg, subjects, exams, today]
  );
  const countdowns = useMemo(() => examCountdowns(exams, subjects, agg.subjectAll, today), [exams, subjects, agg.subjectAll, today]);

  const todayMarker = markers.find((m) => m.date === today);
  const totalWeekMin = Math.round(weekly.thisWeek.seconds / 60);

  return (
    <Screen padBottom={48}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      <Text variant="display" style={{ marginTop: 4 }}>Insights & Rhythm</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Honest focus stats built strictly from recorded sessions — planned rest preserves your rhythm without guilt.
      </Text>

      {/* Top KPI strip */}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: t.spacing.lg }}>
        <Card variant="glass" style={{ flex: 1, alignItems: 'center' }}>
          <Text variant="display" color={c.sageDeep}>{totalWeekMin}m</Text>
          <Text variant="caption" color={c.sub}>last 7 days</Text>
          {weekly.pctDelta !== null && (
            <Text variant="caption" color={weekly.pctDelta >= 0 ? c.sageDeep : c.terra}>
              {weekly.pctDelta >= 0 ? `+${weekly.pctDelta}%` : `${weekly.pctDelta}%`} vs prev
            </Text>
          )}
        </Card>
        <Card variant="glass" style={{ flex: 1, alignItems: 'center' }}>
          <Text variant="display" color={c.amber}>{rhythm.currentStreakDays}d</Text>
          <Text variant="caption" color={c.sub}>current rhythm</Text>
          <Text variant="caption" color={c.faint}>best {rhythm.longestStreakDays}d</Text>
        </Card>
        <Card variant="glass" style={{ flex: 1, alignItems: 'center' }}>
          <Text variant="display" color={c.blueText}>{rhythm.studyDaysLast30}</Text>
          <Text variant="caption" color={c.sub}>days / 30d</Text>
          <Text variant="caption" color={c.faint}>{sessions.length} logs</Text>
        </Card>
      </View>

      {/* Planned rest / exception toggle */}
      <Card style={{ marginTop: t.spacing.lg, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="rest" size={18} color={c.sageDeep} />
          <Text variant="cardTitle">Today’s rhythm marker</Text>
        </View>
        <Text variant="caption" color={c.sub}>
          Need a break or unexpected day off? Mark today as Rest or Exception to preserve continuity honestly.
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button
            title={todayMarker?.dayType === 'rest' ? 'Rest ✓' : 'Planned rest'}
            kind={todayMarker?.dayType === 'rest' ? 'primary' : 'secondary'}
            compact
            style={{ flex: 1 }}
            onPress={() => {
              if (todayMarker?.dayType === 'rest') clearDayMarker(today);
              else setDayMarker(today, 'rest', 'Planned rest day');
              toast.show({ message: todayMarker?.dayType === 'rest' ? 'Cleared rest marker.' : 'Marked today as planned rest.' });
            }}
          />
          <Button
            title={todayMarker?.dayType === 'exception' ? 'Exception ✓' : 'Exception day'}
            kind={todayMarker?.dayType === 'exception' ? 'primary' : 'secondary'}
            compact
            style={{ flex: 1 }}
            onPress={() => {
              if (todayMarker?.dayType === 'exception') clearDayMarker(today);
              else setDayMarker(today, 'exception', 'Life happened');
              toast.show({ message: todayMarker?.dayType === 'exception' ? 'Cleared exception marker.' : 'Marked today as an exception day.' });
            }}
          />
        </View>
      </Card>

      {/* 7-day bar chart */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Last 7 days</Text>
      <Card style={{ marginTop: t.spacing.sm }}>
        <WeeklyBarChart days={weekly.days} />
      </Card>

      {/* 12-week Heatmap */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>12-week activity</Text>
      <Card style={{ marginTop: t.spacing.sm }}>
        <HeatmapGrid weeks={heatmap.weeks} />
      </Card>

      {/* Smart Insights */}
      {insights.length > 0 && (
        <>
          <Text variant="title" style={{ marginTop: t.spacing.xl }}>Patterns</Text>
          <View style={{ gap: 10, marginTop: t.spacing.sm }}>
            {insights.map((ins) => (
              <Card key={ins.id} variant={ins.kind === 'warning' ? 'surface' : 'tonal'} style={ins.kind === 'warning' ? { borderColor: c.terra } : undefined}>
                <Text variant="cardTitle" color={ins.kind === 'warning' ? c.mustText : c.ink}>{ins.title}</Text>
                <Text variant="body" color={c.sub} style={{ marginTop: 3 }}>{ins.text}</Text>
              </Card>
            ))}
          </View>
        </>
      )}

      {/* Subject Breakdown */}
      {agg.subjectAll.length > 0 && (
        <>
          <Text variant="title" style={{ marginTop: t.spacing.xl }}>Subject balance</Text>
          <Card style={{ marginTop: t.spacing.sm, gap: 12 }}>
            {(() => {
              const total = agg.subjectAll.reduce((s, r) => s + r.seconds, 0);
              return [...agg.subjectAll]
                .sort((a, b) => b.seconds - a.seconds)
                .map((row) => {
                  const subj = subjects.find((s) => s.id === row.subjectId);
                  if (!subj) return null;
                  const pct = total ? Math.round((row.seconds / total) * 100) : 0;
                  return (
                    <View key={row.subjectId} style={{ gap: 4 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text variant="taskTitle">{subj.name}</Text>
                        <Text variant="caption" color={c.sub}>{Math.round(row.seconds / 60)}m · {pct}%</Text>
                      </View>
                      <View style={{ height: 7, backgroundColor: c.trackFill, borderRadius: 4, overflow: 'hidden' }}>
                        <View style={{ height: 7, width: `${pct}%`, backgroundColor: subj.color, borderRadius: 4 }} />
                      </View>
                    </View>
                  );
                });
            })()}
          </Card>
        </>
      )}

      {/* Exam Countdowns */}
      {countdowns.length > 0 && (
        <>
          <Text variant="title" style={{ marginTop: t.spacing.xl }}>Upcoming exams</Text>
          <View style={{ gap: 8, marginTop: t.spacing.sm }}>
            {countdowns.map((item) => (
              <Card key={item.exam.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 10, height: 36, borderRadius: 5, backgroundColor: item.color }} />
                <View style={{ flex: 1 }}>
                  <Text variant="cardTitle">{item.exam.title}</Text>
                  <Text variant="caption" color={c.sub}>
                    {item.subjectName ? `${item.subjectName} · ` : ''}{item.studiedMinutes}m studied
                  </Text>
                </View>
                <Text variant="title" color={item.daysLeft <= 3 ? c.terra : c.sageDeep}>
                  {item.daysLeft === 0 ? 'Today' : `${item.daysLeft}d`}
                </Text>
              </Card>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}
