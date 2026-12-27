// In-memory cache + optional expo-secure-store persistence for AI API keys and Google OAuth tokens.
// Keys are NEVER written to AsyncStorage or workspace backups.
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { AiProviderId } from './types';

const memoryAiKeys: Partial<Record<AiProviderId, string>> = {};
let memoryGoogleToken = '';

const keyName = (p: AiProviderId) => `nd_ai_key_${p}`;
const GOOGLE_TOKEN_KEY = 'nd_google_cal_token';

async function canUseSecureStore(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

export function getAiKeySync(provider: AiProviderId): string {
  return memoryAiKeys[provider] ?? '';
}

export async function loadAiKey(provider: AiProviderId): Promise<string> {
  if (memoryAiKeys[provider]) return memoryAiKeys[provider]!;
  if (await canUseSecureStore()) {
    try {
      const saved = await SecureStore.getItemAsync(keyName(provider));
      if (saved) {
        memoryAiKeys[provider] = saved;
        return saved;
      }
    } catch {
      // ignore unavailable store
    }
  }
  return '';
}

export async function saveAiKey(provider: AiProviderId, value: string, persistSecurely: boolean): Promise<void> {
  const clean = value.trim();
  if (clean) memoryAiKeys[provider] = clean;
  else delete memoryAiKeys[provider];

  if (await canUseSecureStore()) {
    try {
      if (persistSecurely && clean) {
        await SecureStore.setItemAsync(keyName(provider), clean);
      } else {
        await SecureStore.deleteItemAsync(keyName(provider));
      }
    } catch {
      // ignore store error; memory copy still works for session
    }
  }
}

export async function clearAllStoredAiKeys(): Promise<void> {
  const providers: AiProviderId[] = ['openai', 'gemini', 'claude', 'grok', 'meta_muse'];
  for (const p of providers) {
    delete memoryAiKeys[p];
    if (await canUseSecureStore()) {
      try {
        await SecureStore.deleteItemAsync(keyName(p));
      } catch {
        // ignore
      }
    }
  }
}

export async function loadGoogleToken(): Promise<string> {
  if (memoryGoogleToken) return memoryGoogleToken;
  if (await canUseSecureStore()) {
    try {
      const t = await SecureStore.getItemAsync(GOOGLE_TOKEN_KEY);
      if (t) {
        memoryGoogleToken = t;
        return t;
      }
    } catch {
      // ignore
    }
  }
  return '';
}

export async function saveGoogleToken(token: string): Promise<void> {
  memoryGoogleToken = token.trim();
  if (await canUseSecureStore()) {
    try {
      if (memoryGoogleToken) await SecureStore.setItemAsync(GOOGLE_TOKEN_KEY, memoryGoogleToken);
      else await SecureStore.deleteItemAsync(GOOGLE_TOKEN_KEY);
    } catch {
      // ignore
    }
  }
}
