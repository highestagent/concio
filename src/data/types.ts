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
  /** Optional binary glTF (.glb) model URL loaded directly instead of `script`. */
  modelUrl?: string;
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

/* ---------- PDF documents & grill notes ---------- */

/** Normalized 0..1 page coordinates so highlights align across zoom changes. */
export interface HighlightRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type GrillVerdict = 'solid' | 'partial' | 'shaky';

export interface GrillTurn {
  role: 'ai' | 'user';
  text: string;
  where?: 'on_device' | 'in_cloud';
  verdict?: GrillVerdict;
  at: number;
}

export interface GrillNote {
  id: string;
  docId: string;
  number: number;
  page: number;
  quote: string;
  context: string;
  rects: HighlightRect[];
  turns: GrillTurn[];
  takeaway?: string;
  takeawayWhere?: 'on_device' | 'in_cloud';
  userNote?: string;
  status: 'active' | 'done';
  figureId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface PdfDoc {
  id: string;
  title: string;
  fileName: string;
  pageCount: number;
  sizeBytes: number;
  thumbnail?: string;
  createdAt: number;
}
