import React, { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import * as WebBrowser from 'expo-web-browser';
import { File } from 'expo-file-system';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { TextField, Toggle } from '../components/controls';
import { useTheme } from '../theme';
import { useSettings } from '../lib/store/settings';
import { AI_PROVIDERS, getProviderSpec } from '../lib/study/ai';
import { BUILTIN_PERSONAS, parsePersonaJson } from '../lib/study/persona';
import { clearAllStoredAiKeys, loadAiKey, saveAiKey } from '../lib/secureKeys';
import { AiProviderId } from '../lib/types';
import { useToast } from '../components/Toast';

async function openExternal(url: string) {
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    await Linking.openURL(url).catch(() => {});
  }
}

export default function AiSettingsScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();
  const settings = useSettings();

  const [selected, setSelected] = useState<AiProviderId>(settings.aiProvider);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [customModel, setCustomModel] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const spec = getProviderSpec(selected);
  const activeModel = settings.aiModels[selected] || spec.defaultModel;

  useEffect(() => {
    let alive = true;
    loadAiKey(selected).then((k) => {
      if (alive) setApiKeyInput(k);
    });
    setCustomModel(settings.aiModels[selected] ?? '');
    return () => {
      alive = false;
    };
  }, [selected, settings.aiModels]);

  const handleSelectProvider = (id: AiProviderId) => {
    setSelected(id);
    settings.set({ aiProvider: id });
  };

  const handleSaveKey = async () => {
    await saveAiKey(selected, apiKeyInput, settings.rememberAiKeys);
    toast.show({
      message: apiKeyInput.trim()
        ? `${spec.shortName} key saved.`
        : `${spec.shortName} key cleared.`,
    });
  };

  const handleImportPersona = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
      if (res.canceled || !res.assets?.[0]) return;
      const text = await new File(res.assets[0].uri).text();
      const parsed = parsePersonaJson(text);
      if (!parsed.ok) {
        toast.show({ message: parsed.error });
        return;
      }
      settings.set({ aiPersona: parsed.persona });
      toast.show({ message: `Loaded “${parsed.persona.name}”.` });
    } catch {
      toast.show({ message: 'Could not read file.' });
    }
  };

  return (
    <Screen padBottom={48}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
          <Icon name="chevronLeft" size={20} color={c.sub} />
          <Text variant="bodyBold" color={c.sub}>Back</Text>
        </Pressable>
        <Button title="Open chat" icon="sparkles" compact onPress={() => router.push('/study-ai' as never)} />
      </View>

      <Text variant="display" style={{ marginTop: 6 }}>AI Agent</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Optional & opt-in — not required to use Northern Day. Bring your own API key.
      </Text>

      {/* Compact Provider Pills */}
      <Text variant="label" color={c.sub} style={{ marginTop: t.spacing.xl }}>Provider</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: t.spacing.sm }}>
        {AI_PROVIDERS.map((p) => {
          const active = p.id === selected;
          return (
            <Pressable
              key={p.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              onPress={() => handleSelectProvider(p.id)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 7,
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: t.radius.pill,
                backgroundColor: active ? c.sage : c.surfaceAlt,
                borderWidth: 1,
                borderColor: active ? c.sage : c.border,
              }}
            >
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: active ? c.onSage : p.badgeColor }} />
              <Text variant="bodyBold" color={active ? c.onSage : c.ink} style={{ fontSize: 13 }}>
                {p.shortName}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Streamlined API Key Card */}
      <Card style={{ marginTop: t.spacing.lg, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text variant="cardTitle">{spec.shortName} API key</Text>
          <Pressable accessibilityRole="link" onPress={() => openExternal(spec.keyUrl)} hitSlop={8}>
            <Text variant="caption" color={c.blueText} style={{ fontFamily: 'Karla_700Bold', textDecorationLine: 'underline' }}>
              Get key ↗
            </Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <TextField
            value={apiKeyInput}
            onChangeText={setApiKeyInput}
            placeholder="Paste API key…"
            secureTextEntry={!showKey}
            autoCapitalize="none"
            autoCorrect={false}
            style={{ flex: 1 }}
            accessibilityLabel={`${spec.name} API key`}
          />
          <Button title={showKey ? 'Hide' : 'Show'} kind="secondary" compact onPress={() => setShowKey((v) => !v)} />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text variant="taskTitle">Remember key</Text>
            <Text variant="caption" color={c.sub}>Off = session only</Text>
          </View>
          <Toggle
            value={settings.rememberAiKeys}
            onChange={(v) => settings.set({ rememberAiKeys: v })}
            label="Remember API keys securely"
          />
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title="Save" icon="key" compact style={{ flex: 1 }} onPress={handleSaveKey} />
          <Button
            title="Clear all"
            kind="tertiary"
            compact
            onPress={async () => {
              await clearAllStoredAiKeys();
              setApiKeyInput('');
              toast.show({ message: 'All keys cleared.' });
            }}
          />
        </View>

        {/* Collapsible help guide */}
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowHelp((v) => !v)}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6, borderTopWidth: 1, borderTopColor: c.border }}
        >
          <Text variant="caption" color={c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
            How to get a key
          </Text>
          <Icon name={showHelp ? 'chevronDown' : 'chevronRight'} size={15} color={c.sub} />
        </Pressable>
        {showHelp && (
          <View style={{ gap: 6 }}>
            {spec.keySteps.map((step, i) => (
              <Text key={i} variant="caption" color={c.sub}>
                {i + 1}. {step}
              </Text>
            ))}
            <View style={{ flexDirection: 'row', gap: 14, marginTop: 4 }}>
              <Pressable accessibilityRole="link" onPress={() => openExternal(spec.keyUrl)}>
                <Text variant="caption" color={c.blueText} style={{ textDecorationLine: 'underline' }}>
                  Key portal ↗
                </Text>
              </Pressable>
              <Pressable accessibilityRole="link" onPress={() => openExternal(spec.docsUrl)}>
                <Text variant="caption" color={c.blueText} style={{ textDecorationLine: 'underline' }}>
                  Model docs ↗
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </Card>

      {/* Compact Model Picker */}
      <Text variant="label" color={c.sub} style={{ marginTop: t.spacing.xl }}>Model</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: t.spacing.sm }}>
        {spec.models.map((m) => {
          const isCurrent = activeModel === m.id;
          const shortLabel = m.label.split(' · ')[0];
          return (
            <Pressable
              key={m.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: isCurrent }}
              onPress={() => {
                setCustomModel(m.id);
                settings.set({ aiModels: { ...settings.aiModels, [selected]: m.id } });
              }}
              style={{
                paddingHorizontal: 13,
                paddingVertical: 9,
                borderRadius: t.radius.pill,
                backgroundColor: isCurrent ? c.sage : c.surfaceAlt,
                borderWidth: 1,
                borderColor: isCurrent ? c.sage : c.border,
              }}
            >
              <Text variant="caption" color={isCurrent ? c.onSage : c.ink} style={{ fontFamily: 'Karla_700Bold' }}>
                {shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Collapsible Advanced Section */}
      <Pressable
        accessibilityRole="button"
        onPress={() => setShowAdvanced((v) => !v)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: t.spacing.xl,
          paddingVertical: 10,
          borderTopWidth: 1,
          borderTopColor: c.border,
        }}
      >
        <Text variant="label" color={c.sub}>Advanced (custom model & style)</Text>
        <Icon name={showAdvanced ? 'chevronDown' : 'chevronRight'} size={16} color={c.sub} />
      </Pressable>

      {showAdvanced && (
        <Card style={{ marginTop: t.spacing.sm, gap: 14 }}>
          <View>
            <Text variant="label" color={c.sub}>Custom model ID</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <TextField
                value={customModel}
                onChangeText={setCustomModel}
                placeholder="Model ID…"
                autoCapitalize="none"
                autoCorrect={false}
                style={{ flex: 1 }}
              />
              <Button
                title="Apply"
                kind="secondary"
                compact
                onPress={() => {
                  settings.set({ aiModels: { ...settings.aiModels, [selected]: customModel.trim() || spec.defaultModel } });
                  toast.show({ message: 'Model updated.' });
                }}
              />
            </View>
          </View>

          <View>
            <Text variant="label" color={c.sub}>Style</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              <Pressable
                onPress={() => settings.set({ aiPersona: null })}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: t.radius.pill,
                  backgroundColor: !settings.aiPersona ? c.sage : c.surfaceAlt,
                }}
              >
                <Text variant="caption" color={!settings.aiPersona ? c.onSage : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                  Default
                </Text>
              </Pressable>
              {BUILTIN_PERSONAS.map((p) => {
                const active = settings.aiPersona?.name === p.name;
                return (
                  <Pressable
                    key={p.name}
                    onPress={() => settings.set({ aiPersona: p })}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: t.radius.pill,
                      backgroundColor: active ? c.sage : c.surfaceAlt,
                    }}
                  >
                    <Text variant="caption" color={active ? c.onSage : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                      {p.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Button title="Import style JSON" icon="download" kind="secondary" compact onPress={handleImportPersona} />
        </Card>
      )}
    </Screen>
  );
}
