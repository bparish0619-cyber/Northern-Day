import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { GlassSurface } from '../components/GlassSurface';
import { Icon } from '../components/Icons';
import { SegmentedControl, TextField } from '../components/controls';
import { useTheme } from '../theme';
import { useSettings } from '../lib/store/settings';
import { useStudy } from '../lib/store/study';
import { useTasks } from '../lib/store/tasks';
import { getProviderSpec, parseInline, parseMarkdownLite, sendAiRequest } from '../lib/study/ai';
import { loadAiKey } from '../lib/secureKeys';
import { useAndroidKeyboardInset } from '../lib/useKeyboardInset';
import { useToast } from '../components/Toast';

type AiMode = 'chat' | 'translate';

function RichReply({ text, color }: { text: string; color: string }) {
  const t = useTheme();
  const blocks = parseMarkdownLite(text);
  return (
    <View style={{ gap: 6 }}>
      {blocks.map((block, bi) => {
        if (block.type === 'code') {
          return (
            <View key={bi} style={{ backgroundColor: t.colors.surfaceAlt, padding: 10, borderRadius: t.radius.sm }}>
              <Text variant="caption" style={{ fontFamily: 'Karla_600SemiBold', color }}>{block.text}</Text>
            </View>
          );
        }
        if (block.type === 'list') {
          return (
            <View key={bi} style={{ gap: 4, paddingLeft: 4 }}>
              {block.items.map((item, ii) => (
                <Text key={ii} variant="body" color={color}>
                  {block.ordered ? `${ii + 1}. ` : '• '}
                  {parseInline(item).map((tok, ti) => (
                    <Text key={ti} variant={tok.type === 'bold' ? 'bodyBold' : 'body'} color={color}>
                      {tok.text}
                    </Text>
                  ))}
                </Text>
              ))}
            </View>
          );
        }
        return (
          <Text key={bi} variant="body" color={color}>
            {parseInline(block.text).map((tok, ti) => (
              <Text key={ti} variant={tok.type === 'bold' ? 'bodyBold' : 'body'} color={color}>
                {tok.text}
              </Text>
            ))}
          </Text>
        );
      })}
    </View>
  );
}

export default function StudyAiScreen() {
  const t = useTheme();
  const c = t.colors;
  const insets = useSafeAreaInsets();
  const kb = useAndroidKeyboardInset();
  const router = useRouter();
  const toast = useToast();

  const settings = useSettings();
  const messages = useStudy((s) => s.aiMessages);
  const addMessage = useStudy((s) => s.addAiMessage);
  const clearMessages = useStudy((s) => s.clearAiMessages);
  const addTask = useTasks((s) => s.addTask);

  const [mode, setMode] = useState<AiMode>('chat');
  const [input, setInput] = useState('');
  const [targetLang, setTargetLang] = useState('Spanish');
  const [busy, setBusy] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  const spec = getProviderSpec(settings.aiProvider);
  const model = settings.aiModels[settings.aiProvider] || spec.defaultModel;

  useEffect(() => {
    loadAiKey(settings.aiProvider).then((k) => setHasKey(Boolean(k)));
  }, [settings.aiProvider]);

  const send = async (overrideText?: string) => {
    const raw = (overrideText ?? input).trim();
    if (!raw || busy) return;
    const apiKey = await loadAiKey(settings.aiProvider);
    if (!apiKey) {
      toast.show({ message: `Add your ${spec.name} API key first.` });
      router.push('/ai-settings' as never);
      return;
    }

    const promptText = mode === 'translate' ? `Translate cleanly into ${targetLang}:\n\n${raw}` : raw;
    addMessage({ role: 'user', text: promptText, provider: settings.aiProvider, model });
    if (!overrideText) setInput('');
    setBusy(true);

    try {
      const history = [...messages, { role: 'user' as const, text: promptText }];
      const res = await sendAiRequest({
        provider: settings.aiProvider,
        model,
        apiKey,
        messages: history,
        persona: settings.aiPersona,
        systemInstruction:
          mode === 'translate'
            ? `You are a clear, natural translator. Return the ${targetLang} translation followed by a one-line nuance note only if helpful.`
            : undefined,
      });
      addMessage({ role: 'assistant', text: res.text, provider: settings.aiProvider, model: res.model });
    } catch (err: any) {
      toast.show({ message: err instanceof Error ? err.message : 'AI request failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      onLayout={kb.onLayout}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 6 }}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: t.spacing.lg }}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
          <Icon name="chevronLeft" size={20} color={c.sub} />
          <Text variant="bodyBold" color={c.sub}>Back</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable onPress={() => router.push('/ai-settings' as never)}>
            <GlassSurface borderRadius={t.radius.pill} intensity={28} contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: spec.badgeColor }} />
              <Text variant="caption" style={{ fontFamily: 'Karla_700Bold', color: c.ink }}>{spec.shortName}</Text>
              <Icon name="settings" size={14} color={c.sub} />
            </GlassSurface>
          </Pressable>
          {messages.length > 0 && (
            <Pressable onPress={clearMessages} hitSlop={8}>
              <Icon name="trash" size={18} color={c.sub} />
            </Pressable>
          )}
        </View>
      </View>

      <View style={{ paddingHorizontal: t.spacing.lg, marginTop: 6 }}>
        <SegmentedControl<AiMode>
          options={[
            { key: 'chat', label: 'Plan & Study Chat' },
            { key: 'translate', label: 'Translator' },
          ]}
          value={mode}
          onChange={setMode}
        />
        {mode === 'translate' && (
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            {['Spanish', 'French', 'German', 'Japanese', 'Arabic'].map((lang) => {
              const active = targetLang === lang;
              return (
                <Pressable
                  key={lang}
                  onPress={() => setTargetLang(lang)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: t.radius.pill,
                    backgroundColor: active ? c.blue : c.surfaceAlt,
                  }}
                >
                  <Text variant="caption" color={active ? c.onBlue : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                    {lang}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <ScrollView
        style={{ flex: 1, marginTop: 10 }}
        contentContainerStyle={{ paddingHorizontal: t.spacing.lg, paddingBottom: 20, gap: 10 }}
        keyboardShouldPersistTaps="handled"
      >
        {!hasKey && (
          <Card variant="glass" style={{ gap: 10 }}>
            <Text variant="cardTitle">Connect {spec.name} to begin</Text>
            <Text variant="body" color={c.sub}>
              Get a free or pay-as-you-go API key in under a minute, then paste it into AI Agent settings.
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button title="Configure key" icon="key" compact style={{ flex: 1 }} onPress={() => router.push('/ai-settings' as never)} />
              <Button
                title={`Get ${spec.shortName} key`}
                kind="secondary"
                compact
                onPress={() => {
                  WebBrowser.openBrowserAsync(spec.keyUrl).catch(() => Linking.openURL(spec.keyUrl).catch(() => {}));
                }}
              />
            </View>
          </Card>
        )}

        {messages.length === 0 && (
          <View style={{ gap: 8, marginTop: 8 }}>
            <Text variant="caption" color={c.sub} center>Try a gentle prompt:</Text>
            {[
              'Break down writing a 5-page research report into calm 30-min steps.',
              'Quiz me on the key difference between BFS and DFS.',
              'Help me prioritize when I feel low energy today.',
            ].map((prompt) => (
              <Pressable key={prompt} onPress={() => send(prompt)}>
                <Card variant="tonal" style={{ padding: 12 }}>
                  <Text variant="body" color={c.ink}>{prompt}</Text>
                </Card>
              </Pressable>
            ))}
          </View>
        )}

        {messages.map((m) => (
          <View key={m.id} style={{ alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <Card
              variant={m.role === 'user' ? 'surface' : 'glass'}
              style={{
                maxWidth: '88%',
                padding: 13,
                backgroundColor: m.role === 'user' ? c.primaryContainer : undefined,
              }}
            >
              {m.role === 'assistant' ? (
                <>
                  <RichReply text={m.text} color={c.ink} />
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                    <Text variant="caption" color={c.faint}>{m.model ?? model}</Text>
                    <Pressable
                      onPress={() => {
                        const title = m.text.split('\n')[0].replace(/[*#`]/g, '').slice(0, 64).trim();
                        if (title) {
                          addTask({ name: title, category: 'study', priority: 'should' });
                          toast.show({ message: 'Saved as a task.' });
                        }
                      }}
                    >
                      <Text variant="caption" color={c.sageDeep} style={{ fontFamily: 'Karla_700Bold' }}>+ Add task</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <Text variant="body" color={c.onPrimaryContainer}>{m.text}</Text>
              )}
            </Card>
          </View>
        ))}

        {busy && (
          <Text variant="caption" color={c.sub} style={{ marginLeft: 8 }}>
            {spec.name} is thinking…
          </Text>
        )}
      </ScrollView>

      {/* Composer */}
      <View
        style={{
          paddingHorizontal: t.spacing.lg,
          paddingTop: 10,
          paddingBottom: kb.keyboardVisible ? Math.max(kb.inset, 12) : Math.max(insets.bottom, 12),
          borderTopWidth: 1,
          borderTopColor: c.border,
          backgroundColor: c.glassBgStrong,
          flexDirection: 'row',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <TextField
          value={input}
          onChangeText={setInput}
          placeholder={mode === 'translate' ? 'Text to translate…' : 'Message…'}
          multiline
          style={{ flex: 1, maxHeight: 110 }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send"
          disabled={busy || !input.trim()}
          onPress={() => send()}
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: busy || !input.trim() ? c.beige : c.sage,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="send" size={20} color={busy || !input.trim() ? c.faint : c.onSage} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
