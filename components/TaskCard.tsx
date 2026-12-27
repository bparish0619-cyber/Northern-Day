import React from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { useTheme, MIN_TOUCH } from '../theme';
import { Card } from './Card';
import { Text } from './Text';
import { CategoryChip, PriorityChip } from './chips';
import { Icon } from './Icons';
import { CATEGORY_LABEL, durationLabel, Task } from '../lib/types';
import { useStudy } from '../lib/store/study';

interface Props {
  task: Task;
  onPress?: () => void;
  onToggleComplete?: () => void;
  compact?: boolean;
  index?: number;
  toggleAccessibilityLabel?: string;
}

export function TaskCard({ task, onPress, onToggleComplete, compact, index = 0, toggleAccessibilityLabel }: Props) {
  const t = useTheme();
  const c = t.colors;
  const done = task.status === 'completed';
  const subject = useStudy((s) => (task.subjectId ? s.subjects.find((sub) => sub.id === task.subjectId) : undefined));
  const checkScale = useSharedValue(1);

  const checkAnim = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  return (
    <Animated.View
      entering={t.reduceMotion ? undefined : FadeInDown.delay(Math.min(index * 45, 220)).springify().damping(20)}
    >
      <Card style={{ padding: compact ? t.spacing.md : t.spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
          <Animated.View style={checkAnim}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={toggleAccessibilityLabel ?? (done ? `Mark ${task.name} as not done` : `Complete ${task.name}`)}
              hitSlop={10}
              onPress={() => {
                if (!t.reduceMotion) {
                  checkScale.value = withSequence(
                    withSpring(0.82, t.motion.springSnappy),
                    withSpring(1.12, t.motion.springBouncy),
                    withSpring(1, t.motion.springGentle)
                  );
                }
                onToggleComplete?.();
              }}
              style={{
                width: 28,
                height: 28,
                borderRadius: 9,
                borderWidth: done ? 0 : 1.7,
                borderColor: done ? c.sage : c.borderStrong,
                backgroundColor: done ? c.sage : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {done && <Icon name="check" size={16} color={c.onSage} strokeWidth={2.8} />}
            </Pressable>
          </Animated.View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${task.name}, ${durationLabel(task.durationMin)}, ${CATEGORY_LABEL[task.category]}`}
            onPress={onPress}
            style={{ flex: 1, minHeight: MIN_TOUCH, justifyContent: 'center' }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text
                variant="cardTitle"
                color={done ? c.faint : c.ink}
                style={[{ flex: 1 }, done && { textDecorationLine: 'line-through' }]}
                numberOfLines={2}
              >
                {task.name}
              </Text>
              {task.locked && <Icon name="lock" size={14} color={c.faint} />}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
              <PriorityChip priority={task.priority} />
              <CategoryChip category={task.category} />
              {subject && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, backgroundColor: c.surfaceAlt }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: subject.color }} />
                  <Text variant="caption" color={c.ink} style={{ fontSize: 10.5 }}>{subject.name}</Text>
                </View>
              )}
              {task.calendarSource && (
                <Icon name="calendar" size={12} color={c.blue} />
              )}
              <Text variant="caption" color={c.sub}>
                {durationLabel(task.durationMin)} · {task.flexibility === 'fixed' ? 'Fixed' : 'Flexible'}
              </Text>
            </View>
            {!!task.resumePoint && !done && (
              <Text variant="caption" color={c.sageDeep} numberOfLines={1} style={{ marginTop: 5 }}>
                Resume: {task.resumePoint}
              </Text>
            )}
          </Pressable>
        </View>
      </Card>
    </Animated.View>
  );
}
