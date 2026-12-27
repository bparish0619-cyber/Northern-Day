import React, { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '../theme';
import { GlassSurface } from './GlassSurface';
import { Icon, IconName } from './Icons';
import { Text } from './Text';
import { Button } from './Button';

const STEPS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'sun',
    title: 'Welcome to Northern Day',
    body: 'A warm, offline-first planner blending Tiny Day’s calm timeline with StudyFlow’s smart scheduling, soundscapes, insights, and multi-provider AI.',
  },
  {
    icon: 'rain',
    title: 'Your Living Weather Room',
    body: 'The Room reflects your real clock, progress, and live local weather (GPS or manual city). Pair it with 8 offline soundscapes or your own music files.',
  },
  {
    icon: 'bolt',
    title: 'Energy Match & Flowtime Focus',
    body: 'Pick your energy (High / Medium / Low) for explainable task suggestions, track timestamp-recovered focus sessions, or launch open-ended Flowtime.',
  },
  {
    icon: 'calendar',
    title: '7-Day Planner & Calendar Sync',
    body: 'Track subjects, exams, and habits. Sync iOS/Android calendars, iCloud/Google .ics feeds, or Google Calendar directly — and never lose locked blocks.',
  },
  {
    icon: 'sparkles',
    title: 'Choose Your AI Agent',
    body: 'Optionally connect OpenAI, Gemini, Claude, Grok, or Meta Muse with your own API key in Profile. Import custom personas or stay 100% offline.',
  },
];

export function AppTourModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Animated.View
        entering={FadeIn.duration(200)}
        style={{ flex: 1, backgroundColor: t.colors.scrim, alignItems: 'center', justifyContent: 'center', padding: 24 }}
      >
        <Animated.View entering={t.reduceMotion ? undefined : ZoomIn.springify().damping(18)} style={{ width: '100%', maxWidth: 400 }}>
          <GlassSurface strong borderRadius={t.radius.xl} contentStyle={{ padding: t.spacing.xl, alignItems: 'center' }}>
            <View
              style={{
                width: 60,
                height: 60,
                borderRadius: 30,
                backgroundColor: t.colors.primaryContainer,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: t.spacing.lg,
              }}
            >
              <Icon name={current.icon} size={28} color={t.colors.onPrimaryContainer} />
            </View>
            <Text variant="headline" center>{current.title}</Text>
            <Text variant="body" color={t.colors.sub} center style={{ marginTop: t.spacing.sm }}>
              {current.body}
            </Text>

            <View style={{ flexDirection: 'row', gap: 6, marginTop: t.spacing.xl }}>
              {STEPS.map((_, idx) => (
                <View
                  key={idx}
                  style={{
                    width: idx === step ? 22 : 7,
                    height: 7,
                    borderRadius: 4,
                    backgroundColor: idx === step ? t.colors.sage : t.colors.trackFill,
                  }}
                />
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: t.spacing.sm, width: '100%', marginTop: t.spacing.xl }}>
              {step < STEPS.length - 1 ? (
                <>
                  <Pressable onPress={onClose} style={{ justifyContent: 'center', paddingHorizontal: 14, minHeight: 48 }}>
                    <Text variant="bodyBold" color={t.colors.sub}>Skip</Text>
                  </Pressable>
                  <Button title="Next" style={{ flex: 1 }} onPress={() => setStep((s) => s + 1)} />
                </>
              ) : (
                <Button title="Let’s begin" style={{ flex: 1 }} onPress={() => { setStep(0); onClose(); }} />
              )}
            </View>
          </GlassSurface>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
