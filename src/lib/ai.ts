import {Schema, type Content, type Part as AIPart} from 'firebase/ai';
import type {Figure, Part} from '../data/types';
import {buildModel, MODELS, studyModel} from './firebase';
import type {AIChatMessage, ThreeLiveAIProvider} from './threeLive';

export type InferenceWhere = 'on_device' | 'in_cloud';

export interface TutorAnswer {
  text: string;
  where: InferenceWhere;
}

let deviceModelRequested = false;

/**
 * Starts loading Gemini Nano. Chrome only allows the download after a user
 * gesture, so call this from a click handler before any await.
 */
export function warmUpDeviceModel(onProgress?: (fraction: number) => void): void {
  if (deviceModelRequested) return;
  deviceModelRequested = true;
  studyModel.initializeDeviceModel(onProgress).catch(() => {
    // No on-device model on this browser: requests fall back to the cloud.
  });
}

export type NanoAvailability = 'available' | 'downloadable' | 'downloading' | 'unavailable' | 'unsupported';

/** Reads Chrome's Prompt API status without starting a download. */
export async function nanoAvailability(): Promise<NanoAvailability> {
  const lm = (globalThis as unknown as {LanguageModel?: {availability(o?: unknown): Promise<string>}}).LanguageModel;
  if (!lm) return 'unsupported';
  try {
    const status = await lm.availability({
      expectedInputs: [{type: 'text', languages: ['en']}],
      expectedOutputs: [{type: 'text', languages: ['en']}],
    });
    return (['available', 'downloadable', 'downloading', 'unavailable'].includes(status)
      ? status
      : 'unavailable') as NanoAvailability;
  } catch {
    return 'unavailable';
  }
}

/**
 * Answers a question about one part, grounded in that part's checked notes.
 * The prompt is deliberately small so it fits Gemini Nano's context window.
 */
export async function askTutor(figure: Figure, part: Part | null, question: string): Promise<TutorAnswer> {
  // All of a figure's notes together are well under a thousand tokens, so the
  // whole figure fits Gemini Nano's context with room to spare.
  const notes = figure.parts.map((p) => `- ${p.name}: ${p.notes}`).join('\n');
  const prompt = [
    `You are a patient STEM tutor helping a student who is looking at a 3D figure of ${figure.title}.`,
    part ? `The student has selected this part: ${part.name}.` : 'No part is selected.',
    'Answer in 2 to 4 short sentences of plain text, no markdown. Treat the checked notes below as your source of truth.',
    'Only if none of the notes cover the question, answer from well-established science and end with "(This goes beyond the figure.)"',
    '',
    'Checked notes for this figure:',
    notes,
    '',
    `Question: ${question}`,
  ].join('\n');

  const result = await studyModel.generateContent(prompt);
  const where = (result.response.inferenceSource ?? 'in_cloud') as InferenceWhere;
  return {text: result.response.text().trim(), where};
}

/**
 * Lets three-live's scene editing (editScene) run on Firebase AI Logic.
 * three-live sends Chat Completions-style messages; this maps them to Gemini.
 */
export const sceneProvider: ThreeLiveAIProvider = {
  async complete({messages}) {
    const system = messages
      .filter((m) => m.role === 'system')
      .map((m) => textOf(m.content))
      .join('\n\n');
    const contents: Content[] = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({role: m.role === 'assistant' ? 'model' : 'user', parts: partsOf(m.content)}));
    const request = {
      systemInstruction: system ? {role: 'system' as const, parts: [{type: 'text' as const, text: system}]} : undefined,
      contents,
    };
    const {text} = await generateWithFallback(request);
    return text;
  },
};

/** The cloud model that answered the most recent build request. */
export let lastBuildModel: string | null = null;

const BUILD_TIMEOUT_MS = 45_000;

/** Per-call timings for build requests, newest last (for the build status UI). */
export const buildLog: {model: string; ms: number; ok: boolean}[] = [];

/**
 * Tries each build model in order. A busy (429/5xx) model gets one quick retry;
 * a missing model (404) is skipped. Only the last error is thrown.
 */
export async function generateWithFallback(request: Parameters<ReturnType<typeof buildModel>['generateContent']>[0]) {
  let lastError: unknown = null;
  for (const name of MODELS.build) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const started = performance.now();
      try {
        // A stalled model fails over instead of holding the student hostage.
        const result = await buildModel(name).generateContent(request, {timeout: BUILD_TIMEOUT_MS});
        lastBuildModel = name;
        buildLog.push({model: name, ms: Math.round(performance.now() - started), ok: true});
        return {text: result.response.text(), model: name};
      } catch (err) {
        buildLog.push({model: name, ms: Math.round(performance.now() - started), ok: false});
        lastError = err;
        const message = err instanceof Error ? err.message : String(err);
        const busy = /\[(429|500|503)\b|high demand|overloaded|unavailable|timed? ?out|abort/i.test(message);
        if (!busy || attempt === 1) break;
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

function textOf(content: AIChatMessage['content']): string {
  return typeof content === 'string' ? content : content.map((c) => c.text ?? '').join('\n');
}

function partsOf(content: AIChatMessage['content']): AIPart[] {
  if (typeof content === 'string') return [{type: 'text', text: content}];
  const parts: AIPart[] = [];
  for (const c of content) {
    if (c.text) parts.push({type: 'text', text: c.text});
    const url = c.image_url?.url;
    const match = url?.match(/^data:([^;]+);base64,(.+)$/);
    if (match) parts.push({type: 'inlineData', inlineData: {mimeType: match[1], data: match[2]}});
  }
  return parts.length ? parts : [{type: 'text', text: ''}];
}

export type Verdict = 'correct' | 'partly' | 'incorrect';

export interface Grade {
  verdict: Verdict;
  feedback: string;
  where: InferenceWhere;
}

const gradeSchema = Schema.object({
  properties: {
    verdict: Schema.enumString({enum: ['correct', 'partly', 'incorrect']}),
    feedback: Schema.string(),
  },
});

/**
 * Grades a typed answer against the reference answer. Small, self-contained
 * prompt with JSON output, so Gemini Nano can do it on the device: a student's
 * answers (and mistakes) never have to leave the browser.
 */
export async function gradeAnswer(question: string, reference: string, answer: string): Promise<Grade> {
  const prompt = [
    'You grade a short answer from a student studying science.',
    'Compare the student answer with the reference answer. Judge the idea, not the wording or spelling.',
    'verdict: "correct" if the key idea is there, "partly" if it is incomplete or vague, "incorrect" if it is wrong or missing.',
    'feedback: one or two encouraging sentences, addressed to the student as "you", saying what was right and what to add or fix.',
    '',
    `Question: ${question}`,
    `Reference answer: ${reference}`,
    `Student answer: ${answer}`,
  ].join('\n');
  const result = await studyModel.generateContent({
    contents: [{role: 'user', parts: [{type: 'text', text: prompt}]}],
    generationConfig: {responseMimeType: 'application/json', responseSchema: gradeSchema},
  });
  const where = (result.response.inferenceSource ?? 'in_cloud') as InferenceWhere;
  const text = result.response.text();
  try {
    const parsed = JSON.parse(text.replace(/^```(?:json)?|```$/g, '').trim()) as {verdict?: string; feedback?: string};
    const verdict = (['correct', 'partly', 'incorrect'] as const).find((v) => v === parsed.verdict) ?? 'partly';
    return {verdict, feedback: parsed.feedback?.trim() || '', where};
  } catch {
    // Some on-device responses ignore the schema: read the verdict from the text.
    const verdict: Verdict = /\bincorrect\b/i.test(text) ? 'incorrect' : /\bpartly\b/i.test(text) ? 'partly' : 'correct';
    return {verdict, feedback: text.trim(), where};
  }
}

/** A nudge after a wrong answer that points toward the idea without giving the answer away. */
export async function quizHint(figure: Figure, question: string, given: string): Promise<TutorAnswer> {
  const notes = figure.parts.map((p) => `- ${p.name}: ${p.notes}`).join('\n');
  const prompt = [
    `A student studying a 3D figure of ${figure.title} answered a quiz question wrongly.`,
    'Write ONE short sentence that nudges them toward the right idea. Do not state the answer or name the correct part.',
    '',
    'Checked notes for this figure:',
    notes,
    '',
    `Question: ${question}`,
    `Their answer: ${given}`,
  ].join('\n');
  const result = await studyModel.generateContent(prompt);
  return {text: result.response.text().trim(), where: (result.response.inferenceSource ?? 'in_cloud') as InferenceWhere};
}
