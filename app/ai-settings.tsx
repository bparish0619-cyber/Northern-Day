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
        ? settings.rememberAiKeys
          ? `${spec.name} key saved securely on device.`
          : `${spec.name} key kept in memory for this session.`
        : `${spec.name} key cleared.`,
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
      toast.show({ message: `Loaded persona “${parsed.persona.name}”.` });
    } catch {
      toast.show({ message: 'Could not read persona JSON file.' });
    }
  };

  return (
    <Screen padBottom={48}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
          <Icon name="chevronLeft" size={20} color={c.sub} />
          <Text variant="bodyBold" color={c.sub}>Back</Text>
        </Pressable>
        <Button title="Open AI Chat" icon="sparkles" compact onPress={() => router.push('/study-ai' as never)} />
      </View>

      <Text variant="display" style={{ marginTop: 6 }}>AI Agent</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Optional & bring-your-own-key. Choose OpenAI, Gemini, Claude, Grok, or Meta Muse — everything else stays 100% offline.
      </Text>

      {/* Provider Selector */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Provider</Text>
      <View style={{ gap: 10, marginTop: t.spacing.sm }}>
        {AI_PROVIDERS.map((p) => {
          const active = p.id === selected;
          return (
            <Pressable key={p.id} accessibilityRole="radio" accessibilityState={{ selected: active }} onPress={() => handleSelectProvider(p.id)}>
              <Card
                variant={active ? 'glass' : 'surface'}
                style={{
                  borderWidth: active ? 2 : 1,
                  borderColor: active ? c.sage : c.border,
                  padding: t.spacing.md,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: p.badgeColor }} />
                <View style={{ flex: 1 }}>
                  <Text variant="cardTitle">{p.name}</Text>
                  <Text variant="caption" color={c.sub}>{p.vendor}</Text>
                </View>
                {active && <Icon name="check" size={18} color={c.sageDeep} strokeWidth={2.6} />}
              </Card>
            </Pressable>
          );
        })}
      </View>

      {/* Easy API Key Guide with Direct Hyperlinks */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>How to get your {spec.name} key</Text>
      <Card variant="tonal" style={{ marginTop: t.spacing.sm, gap: 10 }}>
        {spec.keySteps.map((step, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: c.sage,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 1,
              }}
            >
              <Text variant="caption" color={c.onSage} style={{ fontFamily: 'Karla_700Bold', fontSize: 11 }}>
                {i + 1}
              </Text>
            </View>
            <Text variant="body" color={c.ink} style={{ flex: 1 }}>{step}</Text>
          </View>
        ))}

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          <Button
            title={`Open ${spec.shortName} keys`}
            icon="key"
            compact
            style={{ flex: 1 }}
            onPress={() => openExternal(spec.keyUrl)}
          />
          <Button
            title="Model docs"
            kind="secondary"
            compact
            onPress={() => openExternal(spec.docsUrl)}
          />
        </View>
        <Pressable onPress={() => openExternal(spec.keyUrl)}>
          <Text variant="caption" color={c.blueText} style={{ textDecorationLine: 'underline' }}>
            {spec.keyUrl}
          </Text>
        </Pressable>
      </Card>

      {/* API Key Vault */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>{spec.name} API key</Text>
      <Card style={{ marginTop: t.spacing.sm, gap: 12 }}>
        <Text variant="caption" color={c.sub}>
          Keys are never included in backups, exports, or logs.
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <TextField
            value={apiKeyInput}
            onChangeText={setApiKeyInput}
            placeholder={spec.keyPlaceholder}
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
            <Text variant="taskTitle">Remember securely on device</Text>
            <Text variant="caption" color={c.sub}>
              Off = memory only (cleared on restart). On = encrypted Keystore/Keychain.
            </Text>
          </View>
          <Toggle
            value={settings.rememberAiKeys}
            onChange={(v) => settings.set({ rememberAiKeys: v })}
            label="Remember API keys securely"
          />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title="Save key" icon="key" compact style={{ flex: 1 }} onPress={handleSaveKey} />
          <Button
            title="Clear all keys"
            kind="tertiary"
            compact
            onPress={async () => {
              await clearAllStoredAiKeys();
              setApiKeyInput('');
              toast.show({ message: 'All API keys cleared.' });
            }}
          />
        </View>
      </Card>

      {/* Model Selector */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Model</Text>
      <Card style={{ marginTop: t.spacing.sm, gap: 10 }}>
        {spec.models.map((m) => {
          const isCurrent = activeModel === m.id;
          return (
            <Pressable
              key={m.id}
              onPress={() => {
                setCustomModel(m.id);
                settings.set({ aiModels: { ...settings.aiModels, [selected]: m.id } });
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: t.radius.sm,
                backgroundColor: isCurrent ? c.primaryContainer : c.surfaceAlt,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text variant="taskTitle" color={isCurrent ? c.onPrimaryContainer : c.ink}>{m.label}</Text>
                <Text variant="caption" color={isCurrent ? c.onPrimaryContainer : c.sub} style={{ opacity: isCurrent ? 0.85 : 1 }}>
                  {m.id}
                </Text>
              </View>
              {isCurrent && <Icon name="check" size={16} color={c.onPrimaryContainer} strokeWidth={2.6} />}
            </Pressable>
          );
        })}

        <Text variant="label" color={c.sub} style={{ marginTop: 6 }}>Custom model ID (optional)</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextField
            value={customModel}
            onChangeText={setCustomModel}
            placeholder={spec.defaultModel}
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
              toast.show({ message: `Model set to ${customModel.trim() || spec.defaultModel}` });
            }}
          />
        </View>
      </Card>

      {/* Personas */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Persona</Text>
      <Card style={{ marginTop: t.spacing.sm, gap: 10 }}>
        <Text variant="caption" color={c.sub}>
          Active: {settings.aiPersona ? settings.aiPersona.name : 'Default calm companion'}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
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
        <Button title="Import persona JSON" icon="download" kind="secondary" compact onPress={handleImportPersona} />
      </Card>
    </Screen>
  );
}
