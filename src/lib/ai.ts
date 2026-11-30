import {Schema, type Content, type Part as AIPart} from 'firebase/ai';
import type {Figure, GrillTurn, GrillVerdict, Part} from '../data/types';
import {buildModel, MODELS, studyModel} from './firebase';
import type {AIChatMessage, ThreeLiveAIProvider} from './threeLive';
import {buildTutorStageAction, type StageAction} from './webmcp';

export type InferenceWhere = 'on_device' | 'in_cloud';

export interface TutorAnswer {
  text: string;
  where: InferenceWhere;
  action?: StageAction;
}

let deviceModelRequested = false;

/**
 * Starts loading Gemini Nano. Chrome only allows the download after a user
 * gesture, so call this from a click handler before any await.
 */
export function warmUpDeviceModel(onProgress?: (fraction: number) => void): void {
  if (deviceModelRequested && !onProgress) return;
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

const tutorAnswerSchema = Schema.object({
  properties: {
    answer: Schema.string(),
    applyImmediately: Schema.boolean(),
    resetFirst: Schema.boolean(),
    focusPartId: Schema.string(),
    isolatePart: Schema.boolean(),
    sliceAxis: Schema.enumString({enum: ['off', 'x', 'y', 'z']}),
    separatePercent: Schema.integer(),
    pullOutPart: Schema.object({
      properties: {
        partId: Schema.string(),
        dx: Schema.number(),
        dy: Schema.number(),
        dz: Schema.number(),
      },
    }),
  },
  optionalProperties: [
    'applyImmediately',
    'resetFirst',
    'focusPartId',
    'isolatePart',
    'sliceAxis',
    'separatePercent',
    'pullOutPart',
  ],
});

/**
 * Answers a question about one part, grounded in that part's checked notes,
 * and proposes or auto-executes a StageAction on the 3D figure.
 * The prompt is deliberately small so it fits Gemini Nano's context window.
 */
export async function askTutor(figure: Figure, part: Part | null, question: string): Promise<TutorAnswer> {
  // All of a figure's notes together are well under a thousand tokens, so the
  // whole figure fits Gemini Nano's context with room to spare.
  const notes = figure.parts.map((p) => `- [${p.id}] ${p.name}: ${p.notes}`).join('\n');
  const prompt = [
    `You are a patient STEM tutor helping a student who is looking at a 3D figure of ${figure.title} (you can also manipulate the 3D stage directly).`,
    part ? `The student has selected this part: [${part.id}] ${part.name}.` : 'No part is selected.',
    'Return JSON with:',
    '- answer: 2 to 4 short sentences of plain text, no markdown. Treat the checked notes below as your source of truth. Only if none of the notes cover the question, answer from well-established science and end with "(This goes beyond the figure.)"',
    '- applyImmediately: true when the student asks to take apart, separate, pull out, slice open, isolate, show, or reset the 3D figure; false for pure questions.',
    '- resetFirst: true only when the student asks to put the figure back together or reset.',
    '- focusPartId: exact [id] of the part most central to your explanation (optional when taking the whole figure apart).',
    '- isolatePart: true only when showing a single part alone.',
    '- sliceAxis: "x", "y", or "z" when slicing open an enclosed interior; otherwise "off".',
    '- separatePercent: 55 to 80 when taking the figure apart / exploding its parts so every component separates clearly; omit otherwise.',
    '- pullOutPart: {partId, dx, dy, dz} (offset 0.7 to 1.2 in world units, +Y is up, +X is right, +Z is front) only when asked to pull one specific part out of the assembly.',
    '',
    'Checked notes for this figure:',
    notes,
    '',
    `Question: ${question}`,
  ].join('\n');

  const {text, where} = await runStudy({
    contents: [{role: 'user', parts: [{type: 'text', text: prompt}]}],
    generationConfig: {responseMimeType: 'application/json', responseSchema: tutorAnswerSchema},
  });

  try {
    const parsed = JSON.parse(text.replace(/^```(?:json)?|```$/g, '').trim()) as {
      answer?: string;
      applyImmediately?: boolean;
      resetFirst?: boolean;
      focusPartId?: string;
      isolatePart?: boolean;
      sliceAxis?: string;
      separatePercent?: number;
      pullOutPart?: {partId?: string; dx?: number; dy?: number; dz?: number};
    };
    const cleanAnswer = parsed.answer?.trim() || text.trim();
    const action = buildTutorStageAction(figure, part, question, cleanAnswer, parsed);
    return {text: cleanAnswer, where, action};
  } catch {
    const cleanAnswer = text.trim();
    const action = buildTutorStageAction(figure, part, question, cleanAnswer);
    return {text: cleanAnswer, where, action};
  }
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
  const {text, where} = await runStudy({
    contents: [{role: 'user', parts: [{type: 'text', text: prompt}]}],
    generationConfig: {responseMimeType: 'application/json', responseSchema: gradeSchema},
  });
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
  const {text, where} = await runStudy(prompt);
  return {text: text.trim(), where};
}

/* ---------- PDF highlight grilling (prefers on-device Gemini Nano) ---------- */

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

async function runStudy(
  request: Parameters<typeof studyModel.generateContent>[0],
): Promise<{text: string; where: InferenceWhere}> {
  try {
    const result = await studyModel.generateContent(request);
    return {
      text: result.response.text(),
      where: (result.response.inferenceSource ?? 'in_cloud') as InferenceWhere,
    };
  } catch (err) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) throw err;
    // On-device session failed (context limit, JSON schema support, or model state): retry in cloud.
    const cloud = await buildModel(MODELS.fallback).generateContent(request);
    return {text: cloud.response.text(), where: 'in_cloud'};
  }
}

/**
 * Starts a Socratic grill on a highlighted PDF passage. Asks one probing
 * question (why, how, or what-if) rather than simple factual recall.
 */
export async function startGrill(docTitle: string, quote: string, context: string): Promise<TutorAnswer> {
  const prompt = [
    `You are a sharp, supportive STEM tutor grilling a student on a passage they highlighted in "${clip(docTitle, 80)}".`,
    'Ask ONE probing question (1 to 2 short sentences, plain text, no markdown, no greeting) that tests WHY or HOW this works, or what would change if a variable shifted.',
    'Do not ask them to simply repeat words from the quote.',
    '',
    `Highlighted passage: "${clip(quote, 500)}"`,
    context ? `Surrounding text: ${clip(context, 500)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const {text, where} = await runStudy(prompt);
  return {text: text.trim(), where};
}

export interface GrillReply {
  verdict: GrillVerdict;
  feedback: string;
  followUp: string;
  readyToWrap: boolean;
  where: InferenceWhere;
}

const grillReplySchema = Schema.object({
  properties: {
    verdict: Schema.enumString({enum: ['solid', 'partial', 'shaky']}),
    feedback: Schema.string(),
    followUp: Schema.string(),
    readyToWrap: Schema.boolean(),
  },
});

/**
 * Evaluates a student's reply during an ongoing grill and poses the next
 * targeted follow-up question. Compact single-turn prompt so Gemini Nano runs it.
 */
export async function replyGrill(
  docTitle: string,
  quote: string,
  context: string,
  turns: GrillTurn[],
  userReply: string,
): Promise<GrillReply> {
  const history = turns
    .slice(-3)
    .map((t) => `${t.role === 'ai' ? 'Tutor' : 'Student'}: ${clip(t.text, 220)}`)
    .join('\n');

  const userCount = turns.filter((t) => t.role === 'user').length + 1;

  const prompt = [
    `Grilling a student on "${clip(docTitle, 80)}". Judge the student’s latest answer on reasoning accuracy.`,
    'Return JSON:',
    '- verdict: "solid" (accurate), "partial" (incomplete/vague), or "shaky" (wrong/misconception).',
    '- feedback: 1-2 encouraging plain-text sentences ("you") on what is right and what to sharpen.',
    '- followUp: 1 concise plain-text follow-up question.',
    `- readyToWrap: true only if solid across >=2 answers (count=${userCount}).`,
    '',
    `Passage: "${clip(quote, 320)}"`,
    turns.length === 0 && context ? `Context: ${clip(context, 240)}` : '',
    history ? `Recent turns:\n${history}` : '',
    `Student: ${clip(userReply, 350)}`,
  ]
    .filter(Boolean)
    .join('\n');

  const {text, where} = await runStudy({
    contents: [{role: 'user', parts: [{type: 'text', text: prompt}]}],
    generationConfig: {responseMimeType: 'application/json', responseSchema: grillReplySchema},
  });

  try {
    const parsed = JSON.parse(text.replace(/^```(?:json)?|```$/g, '').trim()) as {
      verdict?: string;
      feedback?: string;
      followUp?: string;
      readyToWrap?: boolean;
    };
    const verdict = (['solid', 'partial', 'shaky'] as const).find((v) => v === parsed.verdict) ?? 'partial';
    return {
      verdict,
      feedback: parsed.feedback?.trim() || 'Good effort — let’s test the next step.',
      followUp: parsed.followUp?.trim() || 'Can you trace what happens next in this mechanism?',
      readyToWrap: Boolean(parsed.readyToWrap),
      where,
    };
  } catch {
    const verdict: GrillVerdict = /\bshaky\b/i.test(text) ? 'shaky' : /\bsolid\b/i.test(text) ? 'solid' : 'partial';
    return {
      verdict,
      feedback: text.trim(),
      followUp: 'How would you explain the core reason behind this in one sentence?',
      readyToWrap: userCount >= 2 && verdict === 'solid',
      where,
    };
  }
}

/** Distills a completed grill session into a crisp 1–2 sentence study note takeaway. */
export async function summarizeGrill(docTitle: string, quote: string, turns: GrillTurn[]): Promise<TutorAnswer> {
  const transcript = turns
    .slice(-4)
    .map((t) => `${t.role === 'ai' ? 'Tutor' : 'Student'}: ${clip(t.text, 200)}`)
    .join('\n');

  const prompt = [
    `Distill this study grill from "${clip(docTitle, 80)}" into a crisp 1 to 2 sentence study note takeaway (plain text, no markdown).`,
    'Capture the key principle and any nuance uncovered.',
    '',
    `Passage: "${clip(quote, 320)}"`,
    transcript ? `Exchange:\n${transcript}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const {text, where} = await runStudy(prompt);
  return {text: text.trim(), where};
}
