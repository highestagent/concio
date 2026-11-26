/**
 * Thin typed wrapper around the <three-live> custom element.
 * The element is loaded from /vendor/three-live (see index.html), so it is
 * not imported here; these types cover only the members Concio uses.
 */
import type {DetailedHTMLProps, HTMLAttributes as ReactHTMLAttributes} from 'react';
import {GENERATED_GUARD, SCENE_KIT} from './sceneKit';

export interface AIChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | {type: string; text?: string; image_url?: {url: string}}[];
}

export interface ThreeLiveAIProvider {
  complete(request: {messages: AIChatMessage[]; signal?: AbortSignal}): Promise<string>;
}

export interface EditSceneResult {
  applied: boolean;
  /** The scene code that was compiled (and applied, when `applied`). */
  code?: string;
  /** How many automatic repair rounds were needed. */
  repairs?: number;
  warnings?: unknown[];
  error?: string;
}

export interface ThreeLiveViewerMesh {
  name: string;
  transform: Float32Array;
}

export interface ThreeLiveElement extends HTMLElement {
  executeScript(script: string): Promise<void>;
  loadModel?(data: ArrayBuffer | string): Promise<void>;
  viewer?: {
    meshes: ThreeLiveViewerMesh[];
    updateMeshTransforms(transforms: Map<string, Float32Array>): void;
    render(): void;
  };
  selectedMeshes?: string[];
  aiProvider?: ThreeLiveAIProvider;
  editScene?(instruction: string, options?: Record<string, unknown>): Promise<EditSceneResult>;
  undoEdit?(): Promise<unknown>;
  getCameraOrbit?(): {theta: number; phi: number; radius: number} | null;
  jumpCameraToGoal?(): void;
  resetCamera?(): void;
  getLoadedModel?(): {gltf?: unknown} | null;
  toDataURL?(type?: string, quality?: number): string;
}

export interface MeshClickDetail {
  meshName?: string;
  hitPoint?: unknown;
}

/**
 * Capabilities granted to <three-live>. Scene scripts stay sandboxed with no
 * network; `ai` (needed by editScene) also requires a network grant, which is
 * scoped to the Firebase AI Logic origin only.
 */
export const STAGE_CAPABILITIES = 'scripts ai network:https@https://firebasevertexai.googleapis.com';

let ready: Promise<void> | null = null;

/** Resolves once the vendor bundle has registered <three-live>. */
export function whenThreeLiveReady(): Promise<void> {
  ready ??= customElements.whenDefined('three-live').then(() => undefined);
  return ready;
}

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'three-live': DetailedHTMLProps<ReactHTMLAttributes<HTMLElement>, HTMLElement> & {
        capabilities?: string;
        'camera-controls'?: boolean | string;
        'camera-orbit'?: string;
        'tone-mapping'?: string;
        exposure?: string | number;
        'shadow-intensity'?: string | number;
        'shadow-softness'?: string | number;
        'selected-mesh'?: string;
        outline?: string;
        'outline-selected'?: string;
        'outline-color'?: string;
        'section-plane'?: string;
        'interaction-prompt'?: string;
      };
    }
  }
}

export interface SceneOptions {
  /** Mesh keys to leave out (exact name or `Key_` prefix). */
  hide: string[];
  /** 0..1, pushes meshes away from `center`. */
  separate: number;
  center: [number, number, number];
  /** Unreviewed (generated) figure: apply the generated-scene guard. */
  generated?: boolean;
}

/**
 * Builds the script three-live runs: the scene kit (shared helpers), the
 * figure's own code, then a postlude that removes hidden meshes and pushes
 * parts apart. Because figures are code, every figure, curated or generated,
 * gets layers and separation for free.
 */
export function composeScript(script: string, options: SceneOptions): string {
  const config = JSON.stringify({
    hide: options.hide,
    separate: separationFactor(options.separate),
    center: options.center,
  });
  return `${SCENE_KIT}
${options.generated ? GENERATED_GUARD : ''}
${script}
;(function () {
  var cfg = ${config};
  var hidden = function (name) {
    for (var i = 0; i < cfg.hide.length; i++) {
      var key = cfg.hide[i];
      if (name === key || name.indexOf(key + '_') === 0) return true;
    }
    return false;
  };
  var meshes = [];
  scene.traverse(function (o) { if (o.isMesh) meshes.push(o); });
  for (var i = 0; i < meshes.length; i++) {
    var m = meshes[i];
    if (hidden(m.name) && m.parent) { m.parent.remove(m); continue; }
    if (cfg.separate > 0) {
      m.position.x += (m.position.x - cfg.center[0]) * cfg.separate;
      m.position.y += (m.position.y - cfg.center[1]) * cfg.separate;
      m.position.z += (m.position.z - cfg.center[2]) * cfg.separate;
    }
  }
})();
`;
}

export const separationFactor = (v: number) => Math.max(0, Math.min(1, v)) * 1.2;

/** Moves a callout anchor the same way `composeScript` moves meshes. */
export function separatedAnchor(
  anchor: [number, number, number],
  options: Pick<SceneOptions, 'separate' | 'center'>,
): [number, number, number] {
  const k = separationFactor(options.separate);
  return anchor.map((v, i) => v + (v - options.center[i]) * k) as [number, number, number];
}
