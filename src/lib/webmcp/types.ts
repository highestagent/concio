import type {Vec3} from '../gltfBounds';

export interface JsonSchema {
  type: 'object' | 'string' | 'number' | 'integer' | 'boolean' | 'array';
  description?: string;
  enum?: readonly (string | number)[];
  minimum?: number;
  maximum?: number;
  items?: JsonSchema;
  properties?: Record<string, JsonSchema>;
  required?: readonly string[];
}

export interface WebMcpAnnotations {
  readOnlyHint?: boolean;
  consequentialHint?: boolean;
  untrustedContentHint?: boolean;
}

export interface WebMcpTool<TArgs = Record<string, unknown>, TResult = unknown> {
  name: string;
  description: string;
  inputSchema: JsonSchema;
  annotations?: WebMcpAnnotations;
  execute(args: TArgs): TResult | Promise<TResult>;
}

/** Imperative handle exposed by <Stage> so WebMCP tools and the Tutor share one controller. */
export interface StageController {
  setCameraOrbit(orbit: string): void;
  setPartOffset(partId: string, offset: Vec3): void;
  fitExploded(separateFraction: number): void;
  reset(): void;
  getSnapshot(): {
    cameraOrbit: {theta: number; phi: number; radius: number} | null;
    partOffsets: Record<string, Vec3>;
  };
}

/** Stage choreography shared between WebMCP `manipulate_3d_stage` and Tutor "Show on figure". */
export interface StageAction {
  selectPartId?: string | null;
  isolate?: boolean;
  showLabels?: boolean;
  separatePercent?: number;
  sliceAxis?: 'off' | 'x' | 'y' | 'z';
  slicePos?: number;
  hiddenLayers?: string[];
  cameraOrbit?: string;
  partOffset?: {partId: string; offset: Vec3};
  reset?: boolean;
  /** True when the user explicitly asked to manipulate/disassemble the 3D model. */
  autoApply?: boolean;
  /** Short human-readable summary for UI pills (e.g. "Show on figure · Left ventricle"). */
  label?: string;
}
