/** A part the learner can point at. */
export interface Part {
  id: string;
  name: string;
  /** Short readout shown at the end of the row (formula, value, charge). */
  hint?: string;
  /**
   * Mesh keys. A key matches a mesh named exactly `Key` or `Key_<anything>`,
   * so `Hydrogen` covers `Hydrogen_1` and `Hydrogen_2`.
   */
  meshes: string[];
  /** Where the numbered callout is pinned. Computed from the mesh bounds when omitted. */
  anchor?: [number, number, number];
  /** Checked notes (or generated notes for unreviewed figures). The tutor answers from these. */
  notes: string;
  facts?: {label: string; value: string}[];
}

/**
 * Quiz questions. Tap and choice questions are graded instantly on the page;
 * typed answers are graded by the study model (on-device when available).
 */
export type Question =
  | {kind: 'tap'; prompt: string; answer: string; explain: string}
  | {kind: 'choice'; prompt: string; options: string[]; answer: number; explain: string}
  | {kind: 'type'; prompt: string; answer: string; explain: string};

export type Subject ='Chemistry' | 'Biology' | 'Physics' | 'Engineering' | 'Math' | 'Earth science';

export interface Figure {
  id: string;
  number: number;
  title: string;
  subject: Subject;
  caption: string;
  /** Checked by a person. Generated figures start unverified. */
  verified: boolean;
  /** Scene code run after the scene kit in the three-live sandbox. */
  script: string;
  parts: Part[];
  /** Layer toggles: label -> mesh keys. */
  layers?: {label: string; meshes: string[]}[];
  /** Quiz. For `tap` questions, `answer` is a part id. */
  questions?: Question[];
  /** Initial camera, three-live syntax ("theta elevation radius"). */
  cameraOrbit?: string;
  /** For generated figures. */
  prompt?: string;
  createdAt?: number;
  thumbnail?: string;
  /** Which cloud model wrote it. */
  builtWith?: string;
}
