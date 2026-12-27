// Persona JSON validation adapted from StudyFlow.
import { AiPersona } from '../types';

export const PERSONA_MAX_FILE_BYTES = 64 * 1024;
export const PERSONA_MAX_NAME_CHARS = 80;
export const PERSONA_MAX_DESCRIPTION_CHARS = 500;
export const PERSONA_MAX_PROMPT_CHARS = 20000;

export function parsePersonaJson(text: string): { ok: true; persona: AiPersona } | { ok: false; error: string } {
  if (!text.trim()) return { ok: false, error: 'Persona JSON is empty.' };
  if (text.length * 4 > PERSONA_MAX_FILE_BYTES && new TextEncoder().encode(text).length > PERSONA_MAX_FILE_BYTES) {
    return { ok: false, error: `Persona file must be ${Math.round(PERSONA_MAX_FILE_BYTES / 1024)} KB or smaller.` };
  }
  let value: any;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Persona file is not valid JSON.' };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, error: 'Expected a JSON object with name, description, and system_prompt.' };
  }
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const description = typeof value.description === 'string' ? value.description.trim() : '';
  const systemPrompt = typeof value.system_prompt === 'string' ? value.system_prompt.trim() : '';
  if (!name) return { ok: false, error: 'Persona "name" must be a non-empty string.' };
  if (name.length > PERSONA_MAX_NAME_CHARS) return { ok: false, error: `Persona "name" must be ${PERSONA_MAX_NAME_CHARS} characters or fewer.` };
  if (description.length > PERSONA_MAX_DESCRIPTION_CHARS) {
    return { ok: false, error: `Persona "description" must be ${PERSONA_MAX_DESCRIPTION_CHARS} characters or fewer.` };
  }
  if (!systemPrompt) return { ok: false, error: 'Persona "system_prompt" must be a non-empty string.' };
  if (systemPrompt.length > PERSONA_MAX_PROMPT_CHARS) {
    return { ok: false, error: `Persona "system_prompt" must be ${PERSONA_MAX_PROMPT_CHARS} characters or fewer.` };
  }
  return { ok: true, persona: { name, description, systemPrompt } };
}

export function personaToJson(persona: AiPersona): string {
  return JSON.stringify({
    name: persona.name,
    description: persona.description,
    system_prompt: persona.systemPrompt,
  }, null, 2);
}

export const BUILTIN_PERSONAS: AiPersona[] = [
  {
    name: 'Calm Tutor',
    description: 'Patient Socratic explanations and step-by-step practice.',
    systemPrompt:
      'Explain concepts clearly using everyday analogies, then ask one gentle check-in question to confirm understanding. Break multi-step problems into small bites.',
  },
  {
    name: 'Gentle Coach',
    description: 'Warm accountability and low-pressure task initiation.',
    systemPrompt:
      'Help the user get unstuck with tiny 5-minute starter steps. Keep replies short, grounded, and reassuring — never harsh or hustling.',
  },
  {
    name: 'Concise Strategist',
    description: 'Crisp bullet points, timeboxes, and prioritization.',
    systemPrompt:
      'Respond with crisp structured plans, estimated durations, and clear priority ordering (▲ Must, ● Should, ○ Optional). Avoid fluff.',
  },
];
