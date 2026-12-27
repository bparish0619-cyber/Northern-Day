// Pure multi-provider AI engine supporting OpenAI, Google Gemini, Anthropic Claude,
// xAI Grok, and Meta Muse — bring your own API key, zero backend proxy.
import { AiChatMessage, AiPersona, AiProviderId } from '../types';

export const HISTORY_MAX_MESSAGES = 20;
export const HISTORY_MAX_CHARS = 24000;
export const CHAT_TIMEOUT_MS = 60000;

export interface AiModelOption {
  id: string;
  label: string;
  tier: 'fast' | 'balanced' | 'flagship';
}

export interface AiProviderSpec {
  id: AiProviderId;
  name: string;
  shortName: string;
  vendor: string;
  badgeColor: string;
  keyPlaceholder: string;
  docsHint: string;
  keyUrl: string;
  docsUrl: string;
  keySteps: string[];
  defaultModel: string;
  models: AiModelOption[];
}

export const AI_PROVIDERS: AiProviderSpec[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    shortName: 'OpenAI',
    vendor: 'api.openai.com',
    badgeColor: '#587855',
    keyPlaceholder: 'sk-proj-…',
    docsHint: 'platform.openai.com/api-keys',
    keyUrl: 'https://platform.openai.com/api-keys',
    docsUrl: 'https://developers.openai.com/api/docs/models',
    keySteps: [
      'Open platform.openai.com/api-keys and sign in.',
      'Tap “Create new secret key”, name it Northern Day, and copy it.',
      'Ensure billing credit is added if required, then paste the key below.',
    ],
    defaultModel: 'gpt-6.1-terra',
    models: [
      { id: 'gpt-6-luna', label: 'GPT-6 Luna · lightweight', tier: 'fast' },
      { id: 'gpt-6.1-terra', label: 'GPT-6.1 Terra · balanced', tier: 'balanced' },
      { id: 'gpt-6.2-sol', label: 'GPT-6.2 Sol · advanced', tier: 'flagship' },
      { id: 'gpt-6.3-astra', label: 'GPT-6.3 Astra · frontier', tier: 'flagship' },
    ],
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    shortName: 'Gemini',
    vendor: 'generativelanguage.googleapis.com',
    badgeColor: '#4A6B8E',
    keyPlaceholder: 'AIza…',
    docsHint: 'aistudio.google.com/apikey',
    keyUrl: 'https://aistudio.google.com/apikey',
    docsUrl: 'https://aistudio.google.com/docs/models',
    keySteps: [
      'Open Google AI Studio using the link below and sign in with Google.',
      'Tap “Get API key” → “Create API key”.',
      'Copy the generated key and paste it below (free tier available on supported models).',
    ],
    defaultModel: 'gemini-3.5-flash-lite',
    models: [
      { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite · fast', tier: 'fast' },
      { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash · balanced', tier: 'balanced' },
      { id: 'gemini-helium', label: 'Gemini Helium · efficient', tier: 'balanced' },
      { id: 'gemini-4-neon', label: 'Gemini 4 Neon · deep', tier: 'flagship' },
      { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon · strongest', tier: 'flagship' },
    ],
  },
  {
    id: 'claude',
    name: 'Anthropic Claude',
    shortName: 'Claude',
    vendor: 'api.anthropic.com',
    badgeColor: '#B55B3A',
    keyPlaceholder: 'sk-ant-…',
    docsHint: 'console.anthropic.com/settings/keys',
    keyUrl: 'https://console.anthropic.com/settings/keys',
    docsUrl: 'https://platform.claude.com/docs/en/models/overview',
    keySteps: [
      'Open console.anthropic.com and sign in to your developer account.',
      'Go to API Keys → “Create Key” and copy the sk-ant-… value.',
      'Add API credits under Billing if needed, then paste the key below.',
    ],
    defaultModel: 'claude-sonnet-5-6',
    models: [
      { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 · fast', tier: 'fast' },
      { id: 'claude-sonnet-5-6', label: 'Claude Sonnet 5.6 · balanced', tier: 'balanced' },
      { id: 'claude-opus-5-6', label: 'Claude Opus 5.6 · deepest', tier: 'flagship' },
    ],
  },
  {
    id: 'grok',
    name: 'xAI Grok',
    shortName: 'Grok',
    vendor: 'api.x.ai',
    badgeColor: '#6E7896',
    keyPlaceholder: 'xai-…',
    docsHint: 'console.x.ai',
    keyUrl: 'https://console.x.ai',
    docsUrl: 'https://docs.grok.com/developers/models',
    keySteps: [
      'Open console.x.ai and sign in with your X or xAI account.',
      'Select “API Keys” → “Create API key” and copy the xai-… key.',
      'Paste the key below and tap Save key.',
    ],
    defaultModel: 'grok-4.7',
    models: [
      { id: 'grok-4.7', label: 'Grok 4.7 · reasoning & code', tier: 'flagship' },
    ],
  },
  {
    id: 'meta_muse',
    name: 'Meta Muse',
    shortName: 'Meta Muse',
    vendor: 'api.meta.ai',
    badgeColor: '#4D8382',
    keyPlaceholder: 'meta-…',
    docsHint: 'dev.meta.ai/docs/overview',
    keyUrl: 'https://dev.meta.ai/docs/overview',
    docsUrl: 'https://dev.meta.ai/docs/models',
    keySteps: [
      'Open Meta Model API at dev.meta.ai and sign in.',
      'Generate a Bearer API key in your developer dashboard.',
      'Paste the key below and select Muse Ember, Spark, or Wonder.',
    ],
    defaultModel: 'muse-spark-1.3',
    models: [
      { id: 'muse-ember-1.1', label: 'Muse Ember 1.1 · fast', tier: 'fast' },
      { id: 'muse-spark-1.3', label: 'Muse Spark 1.3 · balanced', tier: 'balanced' },
      { id: 'muse-spark-1.1', label: 'Muse Spark 1.1 · agentic', tier: 'balanced' },
      { id: 'muse-wonder-1.0', label: 'Muse Wonder 1.0 · flagship', tier: 'flagship' },
    ],
  },
];

export function getProviderSpec(id: AiProviderId): AiProviderSpec {
  return AI_PROVIDERS.find((p) => p.id === id) ?? AI_PROVIDERS[1];
}

export const BASE_STUDY_INSTRUCTION =
  'You are Northern Day’s calm, practical planning and study companion. ' +
  'Keep explanations clear, structured, encouraging, and concise. Never shame missed work or procrastination. ' +
  'Break big tasks into manageable steps when asked.';

export function composeSystemInstruction(baseInstruction: string, persona?: AiPersona | null): string {
  if (!persona || !persona.systemPrompt.trim()) return baseInstruction;
  return `${persona.systemPrompt.trim()}\n\n---\nNorthern Day note: the text above is a user-imported persona prompt running on the configured AI model. It is not the real person or assistant it may be named after; say so plainly if asked. ${baseInstruction}`;
}

export function capHistory(
  messages: Pick<AiChatMessage, 'role' | 'text'>[],
  maxMessages = HISTORY_MAX_MESSAGES,
  maxChars = HISTORY_MAX_CHARS
) {
  if (!Array.isArray(messages) || messages.length === 0) return [];
  const kept: Pick<AiChatMessage, 'role' | 'text'>[] = [];
  let chars = 0;
  for (let i = messages.length - 1; i >= 0 && kept.length < maxMessages; i -= 1) {
    const text = typeof messages[i]?.text === 'string' ? messages[i].text : '';
    if (kept.length > 0 && chars + text.length > maxChars) break;
    kept.unshift(messages[i]);
    chars += text.length;
  }
  return kept;
}

export function sanitizeErrorDetail(body: unknown): string {
  let msg = '';
  if (typeof body === 'string') msg = body;
  else if (body && typeof body === 'object') {
    const rec = body as Record<string, any>;
    msg = rec.error?.message ?? rec.message ?? rec.error ?? '';
    if (typeof msg !== 'string') msg = '';
  }
  const clean = msg
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/(sk-[A-Za-z0-9_-]{8,}|AIza[0-9A-Za-z_-]{8,}|xai-[A-Za-z0-9_-]{8,}|meta-[A-Za-z0-9_-]{8,})/g, '[redacted]')
    .replace(/([?&]key=)[^&\s]+/gi, '$1[redacted]')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  return clean.length > 220 ? `${clean.slice(0, 217).trimEnd()}…` : clean;
}

function mapHttpError(provider: AiProviderSpec, status: number, body: unknown): string {
  const detail = sanitizeErrorDetail(body);
  const suffix = detail ? ` (${detail})` : '';
  if (status === 401 || status === 403) {
    return `${provider.name} rejected the API key or model access.${suffix}`;
  }
  if (status === 404) {
    return `Model not found on ${provider.name}. Choose another model or enter a valid model ID in Settings.${suffix}`;
  }
  if (status === 429) {
    return `${provider.name} rate limit or quota reached. Try again shortly.${suffix}`;
  }
  if (status >= 500) {
    return `${provider.name} is temporarily unavailable. Try again in a moment.${suffix}`;
  }
  return `${provider.name} request failed (${status}).${suffix}`;
}

function extractResponsesApiText(data: any): string {
  if (typeof data?.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }
  const outputs = data?.output;
  if (Array.isArray(outputs)) {
    const chunks: string[] = [];
    for (const item of outputs) {
      if (item?.type === 'message' && Array.isArray(item.content)) {
        for (const c of item.content) {
          if (typeof c?.text === 'string') chunks.push(c.text);
        }
      } else if (typeof item?.text === 'string') {
        chunks.push(item.text);
      }
    }
    if (chunks.length > 0) return chunks.join('\n').trim();
  }
  // Fallback for OpenAI-compatible chat completions payload
  const chatContent = data?.choices?.[0]?.message?.content;
  if (typeof chatContent === 'string') return chatContent.trim();
  return '';
}

function extractGeminiText(data: any): string {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .filter((p: any) => p && !p.thought && typeof p.text === 'string')
    .map((p: any) => p.text)
    .join('\n')
    .trim();
}

function extractClaudeText(data: any): string {
  const blocks = data?.content;
  if (!Array.isArray(blocks)) return '';
  return blocks
    .filter((b: any) => b && b.type === 'text' && typeof b.text === 'string')
    .map((b: any) => b.text)
    .join('\n')
    .trim();
}

export interface SendAiOptions {
  provider: AiProviderId;
  model?: string;
  apiKey: string;
  messages: Pick<AiChatMessage, 'role' | 'text'>[];
  systemInstruction?: string;
  persona?: AiPersona | null;
  maxOutputTokens?: number;
  signal?: AbortSignal;
}

export async function sendAiRequest(opts: SendAiOptions): Promise<{ text: string; model: string }> {
  const spec = getProviderSpec(opts.provider);
  const apiKey = opts.apiKey.trim();
  if (!apiKey) {
    throw new Error(`Add your ${spec.name} API key in Profile → AI Agent settings first.`);
  }
  const model = (opts.model?.trim() || spec.defaultModel).trim();
  const instruction = composeSystemInstruction(opts.systemInstruction ?? BASE_STUDY_INSTRUCTION, opts.persona);
  const history = capHistory(opts.messages);
  const maxTokens = opts.maxOutputTokens ?? 2048;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  opts.signal?.addEventListener('abort', onExternalAbort);

  try {
    let url = '';
    let headers: Record<string, string> = { 'Content-Type': 'application/json' };
    let body: Record<string, unknown> = {};
    let parseText: (d: any) => string = extractResponsesApiText;

    if (opts.provider === 'gemini') {
      url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      headers['x-goog-api-key'] = apiKey;
      body = {
        systemInstruction: { parts: [{ text: instruction }] },
        contents: history.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.text }],
        })),
        generationConfig: { maxOutputTokens: maxTokens },
      };
      parseText = extractGeminiText;
    } else if (opts.provider === 'claude') {
      url = 'https://api.anthropic.com/v1/messages';
      headers['x-api-key'] = apiKey;
      headers['anthropic-version'] = '2026-10-21';
      body = {
        model,
        max_tokens: maxTokens,
        system: instruction,
        messages: history.map((m) => ({ role: m.role, content: m.text })),
      };
      parseText = extractClaudeText;
    } else {
      // OpenAI, xAI Grok, and Meta Muse all support the Responses API with Bearer auth.
      url =
        opts.provider === 'openai'
          ? 'https://api.openai.com/v1/responses'
          : opts.provider === 'grok'
          ? 'https://api.x.ai/v1/responses'
          : 'https://api.meta.ai/v1/responses';
      headers['Authorization'] = `Bearer ${apiKey}`;
      body = {
        model,
        instructions: instruction,
        max_output_tokens: maxTokens,
        input: history.map((m) => ({
          role: m.role,
          content: [{ type: m.role === 'assistant' ? 'output_text' : 'input_text', text: m.text }],
        })),
      };
      parseText = extractResponsesApiText;
    }

    let response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    // If a custom OpenAI/Grok/Meta Muse model rejects Responses API with 404/400, retry Chat Completions once.
    if (
      !response.ok &&
      (response.status === 404 || response.status === 400) &&
      (opts.provider === 'openai' || opts.provider === 'grok' || opts.provider === 'meta_muse')
    ) {
      const chatUrl = url.replace('/v1/responses', '/v1/chat/completions');
      const retry = await fetch(chatUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          max_tokens: maxTokens,
          messages: [
            { role: 'system', content: instruction },
            ...history.map((m) => ({ role: m.role, content: m.text })),
          ],
        }),
        signal: controller.signal,
      });
      if (retry.ok) {
        response = retry;
      }
    }

    const rawText = await response.text();
    let parsed: any = rawText;
    try {
      parsed = rawText ? JSON.parse(rawText) : {};
    } catch {
      // leave raw string for error sanitizer
    }

    if (!response.ok) {
      throw new Error(mapHttpError(spec, response.status, parsed));
    }

    const reply = parseText(parsed);
    if (!reply) {
      throw new Error(`${spec.name} returned an empty response. Try rephrasing or selecting another model.`);
    }
    return { text: reply, model };
  } catch (err: any) {
    if (controller.signal.aborted) {
      throw new Error(opts.signal?.aborted ? 'Request cancelled.' : 'The request timed out. Check your connection and try again.');
    }
    if (err instanceof TypeError) {
      throw new Error(`Could not reach ${spec.name}. Check your internet connection and try again.`);
    }
    throw err instanceof Error ? err : new Error('Request failed. Try again.');
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener('abort', onExternalAbort);
  }
}

export interface DecipheredTask {
  name: string;
  durationMin: number;
  priority: 'must' | 'should' | 'optional';
  category: 'work' | 'study' | 'health' | 'errand' | 'personal' | 'appointment' | 'routine' | 'meal' | 'break' | 'travel';
  startMin: number | null;
}

const VALID_PRIORITIES = new Set(['must', 'should', 'optional']);
const VALID_CATEGORIES = new Set([
  'work', 'study', 'health', 'errand', 'personal',
  'appointment', 'routine', 'meal', 'break', 'travel',
]);

/** Turns messy typed or spoken text into structured tasks via the user's chosen AI provider. */
export async function decipherVoiceToTasks(opts: {
  text: string;
  provider: AiProviderId;
  model?: string;
  apiKey: string;
}): Promise<DecipheredTask[]> {
  const prompt =
    'Extract actionable tasks from the note or voice transcript below. ' +
    'Return ONLY a valid JSON array (no markdown fences, no prose). Each item must have: ' +
    '{"name": string (short clear title), "durationMin": number (15-180, default 30), ' +
    '"priority": "must"|"should"|"optional", ' +
    '"category": "work"|"study"|"health"|"errand"|"personal"|"appointment"|"routine"|"meal"|"break"|"travel", ' +
    '"startMin": number (minutes from midnight 0-1439) or null}.\n\n' +
    `Input:\n${opts.text.trim()}`;

  const res = await sendAiRequest({
    provider: opts.provider,
    model: opts.model,
    apiKey: opts.apiKey,
    systemInstruction: 'You are a strict JSON task extractor. Output only a raw JSON array.',
    messages: [{ role: 'user', text: prompt }],
  });

  const stripped = res.text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = stripped.indexOf('[');
  const end = stripped.lastIndexOf(']');
  if (start === -1 || end <= start) {
    throw new Error('AI did not return a valid task list.');
  }
  const parsed = JSON.parse(stripped.slice(start, end + 1));
  if (!Array.isArray(parsed)) throw new Error('AI returned an unexpected format.');

  return parsed
    .filter((item) => item && typeof item.name === 'string' && item.name.trim().length > 0)
    .map((item) => {
      const dur = Number(item.durationMin);
      const startMin = item.startMin == null ? null : Number(item.startMin);
      return {
        name: String(item.name).trim().slice(0, 80),
        durationMin: Number.isFinite(dur) ? Math.min(240, Math.max(10, Math.round(dur / 5) * 5)) : 30,
        priority: VALID_PRIORITIES.has(item.priority) ? item.priority : 'should',
        category: VALID_CATEGORIES.has(item.category) ? item.category : 'personal',
        startMin: startMin != null && Number.isFinite(startMin) && startMin >= 0 && startMin < 1440
          ? Math.round(startMin)
          : null,
      } as DecipheredTask;
    });
}

export type MarkdownBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'code'; lang: string; text: string };

/** Safe React-element-ready Markdown parser (no HTML injection possible). */
export function parseMarkdownLite(text: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const lines = String(text ?? '').split('\n');
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flushP = () => {
    if (paragraph.length) blocks.push({ type: 'paragraph', text: paragraph.join('\n') });
    paragraph = [];
  };
  const flushL = () => {
    if (list) blocks.push({ type: 'list', ordered: list.ordered, items: list.items });
    list = null;
  };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const fence = line.match(/^```(\S*)\s*$/);
    if (fence) {
      flushP();
      flushL();
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        code.push(lines[i]);
        i += 1;
      }
      blocks.push({ type: 'code', lang: fence[1] || '', text: code.join('\n') });
      continue;
    }
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (bullet || numbered) {
      flushP();
      const ordered = Boolean(numbered);
      if (!list || list.ordered !== ordered) {
        flushL();
        list = { ordered, items: [] };
      }
      list.items.push((bullet || numbered)![1]);
      continue;
    }
    if (!line.trim()) {
      flushP();
      flushL();
      continue;
    }
    flushL();
    paragraph.push(line);
  }
  flushP();
  flushL();
  return blocks;
}

export function parseInline(text: string): { type: 'text' | 'bold' | 'code'; text: string }[] {
  const tokens: { type: 'text' | 'bold' | 'code'; text: string }[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  for (const match of String(text ?? '').matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > last) tokens.push({ type: 'text', text: text.slice(last, idx) });
    const raw = match[0];
    if (raw.startsWith('**')) tokens.push({ type: 'bold', text: raw.slice(2, -2) });
    else tokens.push({ type: 'code', text: raw.slice(1, -1) });
    last = idx + raw.length;
  }
  if (last < String(text ?? '').length) tokens.push({ type: 'text', text: String(text).slice(last) });
  return tokens;
}
