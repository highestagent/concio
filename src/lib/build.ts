import {Schema} from 'firebase/ai';
import type {Figure, Part, Question, Subject} from '../data/types';
import {generateWithFallback} from './ai';
import {boundsByNodeName, meshMatches} from './gltfBounds';
import {SCENE_KIT_DOCS} from './sceneKit';
import {nextFigureNumber} from './store';
import {composeScript, STAGE_CAPABILITIES, whenThreeLiveReady, type ThreeLiveElement} from './threeLive';

export type BuildStep = 'plan' | 'scene' | 'check' | 'repair';

export class BuildRefused extends Error {}

const SUBJECTS: Subject[] = ['Chemistry', 'Biology', 'Physics', 'Engineering', 'Math', 'Earth science'];

interface Plan {
  refusal?: string;
  title: string;
  subject: Subject;
  caption: string;
  units: string;
  sceneBrief: string;
  parts: {key: string; name: string; hint?: string; notes: string; facts?: {label: string; value: string}[]}[];
  layers?: {label: string; keys: string[]}[];
  questions?: {
    kind: 'tap' | 'choice' | 'type';
    prompt: string;
    answerKey?: string;
    options?: string[];
    answerIndex?: number;
    answerText?: string;
    explain: string;
  }[];
}

const planSchema = Schema.object({
  properties: {
    refusal: Schema.string({description: 'Only when the request cannot be shown as a STEM 3D figure.'}),
    title: Schema.string(),
    subject: Schema.enumString({enum: SUBJECTS}),
    caption: Schema.string(),
    units: Schema.string(),
    sceneBrief: Schema.string(),
    parts: Schema.array({
      items: Schema.object({
        properties: {
          key: Schema.string(),
          name: Schema.string(),
          hint: Schema.string(),
          notes: Schema.string(),
          facts: Schema.array({
            items: Schema.object({properties: {label: Schema.string(), value: Schema.string()}}),
          }),
        },
        optionalProperties: ['hint', 'facts'],
      }),
    }),
    layers: Schema.array({
      items: Schema.object({properties: {label: Schema.string(), keys: Schema.array({items: Schema.string()})}}),
    }),
    questions: Schema.array({
      items: Schema.object({
        properties: {
          kind: Schema.enumString({enum: ['tap', 'choice', 'type']}),
          prompt: Schema.string(),
          answerKey: Schema.string(),
          options: Schema.array({items: Schema.string()}),
          answerIndex: Schema.integer(),
          answerText: Schema.string(),
          explain: Schema.string(),
        },
        optionalProperties: ['answerKey', 'options', 'answerIndex', 'answerText'],
      }),
    }),
  },
  optionalProperties: ['refusal', 'layers', 'questions'],
});

const PLAN_PROMPT = (topic: string) => `You are planning an accurate 3D figure that helps a student understand: "${topic}".

Choose a subject with clear spatial structure that a simple 3D model can show accurately: a molecule, crystal, cell or organ structure, mechanism, field, wave or geometric shape.
If the request is not a STEM concept, or cannot honestly be shown as a 3D figure, set "refusal" to one sentence explaining why and fill the other fields minimally.

Fields:
- title: short, e.g. "Ammonia, NH₃".
- subject: one of ${SUBJECTS.join(', ')}.
- caption: 3 to 6 words separated by " · ", e.g. "Ammonia · trigonal pyramidal · ball-and-stick".
- units: the unit for scene coordinates (e.g. "ångströms", "nanometers", "arbitrary").
- sceneBrief: precise geometry for a modeler: every part's position, size, angle and color, in those units.
- parts: 3 to 7 things a student should be able to point at. For molecules include the bonds and the key bond angle as their own parts. For each:
  - key: PascalCase letters only, unique (it becomes the mesh name, e.g. "Nitrogen", "LonePair").
  - name: display name, e.g. "Nitrogen · N" or "Lone pair".
  - hint: up to 12 characters, a value or formula, e.g. "107°".
  - notes: 2 to 4 accurate sentences a student can learn from. Plain text.
  - facts: 2 to 4 label/value pairs. Only numbers you are sure of.
- layers: optional, 2 to 4 groups of part keys by kind (e.g. "Atoms", "Bonds", "Lone pairs") that a student can show or hide. Never a layer containing every part.
- questions: 4 or 5 quiz questions that check understanding, not trivia, mixing kinds:
  - "tap": the student taps a part on the figure. answerKey is that part's key. Ask about a property or role ("Which atom carries a partial negative charge?"), never just "tap the part called X".
  - "choice": 3 or 4 short options, exactly one correct; answerIndex is its 0-based index.
  - "type": a why/how question answered in one sentence; answerText is a model answer.
  - explain: one or two sentences explaining the right answer.
Accuracy matters more than detail.`;

const SCENE_RULES = `You write a Three.js scene script for the three-live sandbox. It illustrates a STEM concept for students, following a plan.

Rules:
- Globals: THREE and scene. Do not create a renderer, camera, controls, animation loop, imports, DOM access, fetch, timers or URL textures.
- Use the helpers below. They are already defined: do not redefine them and do not add lights.
- Name every mesh. Each part key from the plan must name at least one mesh: exactly the key, or key_<number> for repeats (Hydrogen_1, Hydrogen_2). A mesh belongs to exactly one part: never name a bond after an atom's key.
- Be scientifically accurate: real proportions, angles and arrangement, in the plan's units.
- Molecules: call atom() without a radius (the defaults are correct ball-and-stick sizes), place atoms with bondDirections() and along() using real bond lengths, connect every bonded pair with bond(), and use lonePair() for lone pairs.
- Mark the key angle with arc() when the plan has an angle part.
- Keep the figure 2 to 10 units across, centered near the origin, +Y up, viewed from +Z.
- Give each part a distinct color; follow conventions where they exist (CPK for atoms).
- Under 120 lines. Use loops for repeated structure.
- Output JavaScript only: no markdown fences, no explanation.

${SCENE_KIT_DOCS}`;

/** Builds a new figure: plan (cloud), scene code (cloud), compile check, one repair if needed. */
export async function buildFigure(topic: string, onStep: (step: BuildStep) => void): Promise<Figure> {
  onStep('plan');
  const planResult = await generateWithFallback({
    contents: [{role: 'user', parts: [{type: 'text', text: PLAN_PROMPT(topic)}]}],
    generationConfig: {responseMimeType: 'application/json', responseSchema: planSchema},
  });
  const plan = normalizePlan(JSON.parse(planResult.text) as Plan);
  if (plan.refusal) throw new BuildRefused(plan.refusal);

  onStep('scene');
  const sceneRequest = (extra: string) => ({
    systemInstruction: {role: 'system' as const, parts: [{type: 'text' as const, text: SCENE_RULES}]},
    contents: [
      {
        role: 'user' as const,
        parts: [{type: 'text' as const, text: `Plan:\n${JSON.stringify(plan, null, 2)}${extra}`}],
      },
    ],
  });
  let scene = await generateWithFallback(sceneRequest(''));
  let code = stripFences(scene.text);

  onStep('check');
  let check = await checkScene(code, plan.parts.map((p) => p.key));
  if (!check.ok) {
    onStep('repair');
    scene = await generateWithFallback(
      sceneRequest(`\n\nYour previous script:\n${code}\n\nIt failed this check: ${check.error}\nReturn the corrected full script.`),
    );
    code = stripFences(scene.text);
    check = await checkScene(code, plan.parts.map((p) => p.key));
    if (!check.ok) throw new Error(`The figure didn't pass its check: ${check.error}`);
  }

  const parts: Part[] = plan.parts.map((p) => ({
    id: p.key.toLowerCase(),
    name: p.name,
    hint: p.hint,
    meshes: [p.key],
    notes: p.notes,
    facts: p.facts?.slice(0, 4),
  }));
  return {
    id: `u-${Date.now().toString(36)}`,
    number: nextFigureNumber(),
    title: plan.title,
    subject: plan.subject,
    caption: plan.caption,
    verified: false,
    script: code,
    parts,
    // A layer that hides every part (or none) is not a useful toggle.
    layers: plan.layers
      ?.map((l) => ({label: l.label, meshes: l.keys.filter((k) => parts.some((p) => p.meshes[0] === k))}))
      .filter((l) => l.meshes.length > 0 && l.meshes.length < parts.length),
    questions: normalizeQuestions(plan, parts),
    prompt: topic,
    createdAt: Date.now(),
    builtWith: scene.model,
  };
}

/** Keeps only questions that can be graded: tap answers must be real parts, choices need a valid answer. */
function normalizeQuestions(plan: Plan, parts: Part[]): Question[] {
  const out: Question[] = [];
  for (const q of plan.questions ?? []) {
    if (!q.prompt?.trim() || !q.explain?.trim()) continue;
    if (q.kind === 'tap') {
      const part = parts.find((p) => p.meshes[0] === q.answerKey);
      if (part) out.push({kind: 'tap', prompt: q.prompt, answer: part.id, explain: q.explain});
    } else if (q.kind === 'choice') {
      const options = (q.options ?? []).map((o) => o.trim()).filter(Boolean).slice(0, 4);
      const answer = q.answerIndex ?? -1;
      if (options.length >= 2 && answer >= 0 && answer < options.length && new Set(options).size === options.length)
        out.push({kind: 'choice', prompt: q.prompt, options, answer, explain: q.explain});
    } else if (q.kind === 'type' && q.answerText?.trim()) {
      out.push({kind: 'type', prompt: q.prompt, answer: q.answerText, explain: q.explain});
    }
  }
  return out.slice(0, 5);
}

function normalizePlan(plan: Plan): Plan {
  const seen = new Set<string>();
  const parts = (plan.parts ?? [])
    .map((p) => ({...p, key: (p.key || p.name).replace(/[^A-Za-z]/g, '') || 'Part'}))
    .filter((p) => {
      if (seen.has(p.key)) return false;
      seen.add(p.key);
      return true;
    })
    .slice(0, 7);
  return {
    ...plan,
    subject: SUBJECTS.includes(plan.subject) ? plan.subject : 'Physics',
    parts,
  };
}

function stripFences(text: string): string {
  const fenced = text.match(/```(?:javascript|js)?\s*([\s\S]*?)```/);
  return (fenced ? fenced[1] : text).trim();
}

let checker: ThreeLiveElement | null = null;

/** Compiles a script on an off-screen stage and checks every part key names a mesh. */
async function checkScene(code: string, keys: string[]): Promise<{ok: true} | {ok: false; error: string}> {
  await whenThreeLiveReady();
  if (!checker) {
    checker = document.createElement('three-live') as ThreeLiveElement;
    checker.setAttribute('capabilities', STAGE_CAPABILITIES);
    checker.setAttribute('aria-hidden', 'true');
    Object.assign(checker.style, {position: 'fixed', left: '-10000px', top: '0', width: '64px', height: '64px'});
    document.body.appendChild(checker);
  }
  try {
    await checker.executeScript(composeScript(code, {hide: [], separate: 0, center: [0, 0, 0], generated: true}));
  } catch (err) {
    return {ok: false, error: err instanceof Error ? err.message : String(err)};
  }
  const gltf = checker.getLoadedModel?.()?.gltf;
  if (!gltf) return {ok: false, error: 'The scene produced no geometry.'};
  const names = [...boundsByNodeName(gltf as Parameters<typeof boundsByNodeName>[0]).nodes.keys()];
  if (names.length < 2) return {ok: false, error: 'The scene has fewer than two named meshes.'};
  const missing = keys.filter((k) => !names.some((n) => meshMatches(n, k)));
  if (missing.length)
    return {ok: false, error: `No mesh is named for these part keys: ${missing.join(', ')}. Meshes found: ${names.slice(0, 30).join(', ')}.`};
  return {ok: true};
}
