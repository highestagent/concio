import type {RefObject} from 'react';
import type {Figure, Part} from '../../data/types';
import type {Box} from '../gltfBounds';
import type {StageAction, StageController} from './types';

export interface LessonStageEnv {
  figure: Figure;
  mode: 'explore' | 'steps' | 'quiz';
  selectedPartId: string | null;
  isolate: boolean;
  showLabels: boolean;
  separatePercent: number;
  sliceAxis: 'off' | 'x' | 'y' | 'z';
  slicePos: number;
  layersOn: Record<string, boolean>;
  sceneBounds: Box | null;
  stageRef: RefObject<StageController | null>;
  setMode(mode: 'explore' | 'quiz'): void;
  setSelectedPartId(partId: string | null): void;
  setIsolate(isolate: boolean): void;
  setShowLabels(show: boolean): void;
  setSeparatePercent(pct: number): void;
  setSliceAxis(axis: 'off' | 'x' | 'y' | 'z'): void;
  setSlicePos(pos: number): void;
  setLayersOn(updater: (prev: Record<string, boolean>) => Record<string, boolean>): void;
}

/** Executes a StageAction against Lesson + Stage state (shared by WebMCP and Tutor "Show on figure"). */
export function applyStageAction(env: LessonStageEnv, action: StageAction) {
  if (env.mode !== 'explore') env.setMode('explore');

  if (action.reset) {
    env.setIsolate(false);
    env.setSeparatePercent(0);
    env.setSliceAxis('off');
    env.setSlicePos(0);
    env.setLayersOn((prev) => Object.fromEntries(Object.keys(prev).map((k) => [k, true])));
    env.stageRef.current?.reset();
  }

  if (action.selectPartId !== undefined) {
    const valid =
      action.selectPartId === null || env.figure.parts.some((p) => p.id === action.selectPartId)
        ? action.selectPartId
        : null;
    env.setSelectedPartId(valid);
  }

  if (typeof action.isolate === 'boolean') env.setIsolate(action.isolate);
  if (typeof action.showLabels === 'boolean') env.setShowLabels(action.showLabels);

  if (typeof action.separatePercent === 'number' && Number.isFinite(action.separatePercent)) {
    const clamped = Math.round(Math.min(100, Math.max(0, action.separatePercent)));
    env.setSeparatePercent(clamped);
    if (!action.cameraOrbit) {
      env.stageRef.current?.fitExploded(clamped / 100);
    }
  }

  if (action.sliceAxis) {
    env.setSliceAxis(action.sliceAxis);
    if (action.sliceAxis === 'off') {
      env.setSlicePos(0);
    } else if (typeof action.slicePos === 'number' && Number.isFinite(action.slicePos)) {
      env.setSlicePos(clampSlice(action.sliceAxis, action.slicePos, env.sceneBounds));
    } else if (env.sceneBounds) {
      const idx = action.sliceAxis === 'x' ? 0 : action.sliceAxis === 'y' ? 1 : 2;
      env.setSlicePos(Number(((env.sceneBounds.min[idx] + env.sceneBounds.max[idx]) / 2).toFixed(2)));
    }
  } else if (typeof action.slicePos === 'number' && env.sliceAxis !== 'off') {
    env.setSlicePos(clampSlice(env.sliceAxis, action.slicePos, env.sceneBounds));
  }

  if (Array.isArray(action.hiddenLayers) && env.figure.layers?.length) {
    const hideSet = new Set(action.hiddenLayers.map((l) => l.toLowerCase()));
    env.setLayersOn(() =>
      Object.fromEntries((env.figure.layers ?? []).map((l) => [l.label, !hideSet.has(l.label.toLowerCase())])),
    );
  }

  if (action.cameraOrbit) env.stageRef.current?.setCameraOrbit(action.cameraOrbit);
  if (action.partOffset && env.figure.parts.some((p) => p.id === action.partOffset!.partId)) {
    env.stageRef.current?.setPartOffset(action.partOffset.partId, action.partOffset.offset);
  }
}

function clampSlice(axis: 'x' | 'y' | 'z', value: number, bounds: Box | null): number {
  if (!bounds) return Math.min(2.5, Math.max(-2.5, value));
  const idx = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
  const span = Math.max(0.4, bounds.max[idx] - bounds.min[idx]);
  const pad = span * 0.06;
  return Number(Math.min(bounds.max[idx] + pad, Math.max(bounds.min[idx] - pad, value)).toFixed(2));
}

/** Builds a StageAction label and falls back to matching part names when the model omits JSON fields. */
export function buildTutorStageAction(
  figure: Figure,
  currentPart: Part | null,
  question: string,
  answerText: string,
  raw?: {
    applyImmediately?: boolean;
    resetFirst?: boolean;
    focusPartId?: string;
    isolatePart?: boolean;
    sliceAxis?: string;
    separatePercent?: number;
    pullOutPart?: {partId?: string; dx?: number; dy?: number; dz?: number};
  },
): StageAction | undefined {
  const qLower = question.toLowerCase();
  const wantsTakeApart = /\b(take\b.*\bapart|pull\b.*\bapart|separate|explode|disassemble|spread\b.*\bout)\b/i.test(question);
  const wantsSlice = /\b(slice|cut\s+open|cross[- ]?section|cutaway)\b/i.test(question);
  const wantsIsolate = /\b(isolate|show\s+only|hide\s+everything\s+else)\b/i.test(question);
  const wantsReset = /\b(put\b.*\bback|reassemble|reset\s+(the\s+)?(view|figure|model|parts))\b/i.test(question);
  const explicitCommand = Boolean(
    raw?.applyImmediately || wantsTakeApart || wantsSlice || wantsIsolate || wantsReset || raw?.pullOutPart?.partId,
  );

  let target = raw?.focusPartId ? figure.parts.find((p) => p.id === raw.focusPartId) : undefined;
  if (!target && raw?.pullOutPart?.partId) {
    target = figure.parts.find((p) => p.id === raw.pullOutPart!.partId);
  }
  if (!target) {
    const hay = `${qLower} ${answerText.toLowerCase()}`;
    target = figure.parts.find((p) => {
      const base = p.name.split(' · ')[0].trim().toLowerCase();
      return base.length >= 3 && hay.includes(base);
    });
  }
  if (!wantsReset && !wantsTakeApart) {
    target ??= currentPart ?? undefined;
  }

  let sliceAxis: 'x' | 'y' | 'z' | undefined =
    raw?.sliceAxis === 'x' || raw?.sliceAxis === 'y' || raw?.sliceAxis === 'z' ? raw.sliceAxis : undefined;
  if (!sliceAxis && wantsSlice) sliceAxis = 'z';

  let separatePercent =
    typeof raw?.separatePercent === 'number' && raw.separatePercent > 0
      ? Math.min(100, Math.max(20, Math.round(raw.separatePercent)))
      : undefined;
  if (separatePercent === undefined && wantsTakeApart) separatePercent = 65;

  const isolate = Boolean((raw?.isolatePart || wantsIsolate) && target);
  const reset = Boolean(raw?.resetFirst || wantsReset);

  let partOffset: StageAction['partOffset'];
  if (raw?.pullOutPart?.partId && figure.parts.some((p) => p.id === raw.pullOutPart!.partId)) {
    const clampDelta = (n: number | undefined) =>
      typeof n === 'number' && Number.isFinite(n) ? Math.max(-2.5, Math.min(2.5, n)) : 0;
    const dx = clampDelta(raw.pullOutPart.dx);
    const dy = clampDelta(raw.pullOutPart.dy);
    const dz = clampDelta(raw.pullOutPart.dz);
    if (Math.hypot(dx, dy, dz) > 0.05) {
      partOffset = {partId: raw.pullOutPart.partId, offset: [dx, dy, dz]};
    }
  }

  if (!target && !sliceAxis && separatePercent === undefined && !partOffset && !reset) return undefined;

  const shortName = target ? target.name.split(' · ')[0] : figure.title;
  const verb = reset
    ? 'Reassembled'
    : partOffset
      ? 'Pulled out'
      : separatePercent
        ? `Separated (${separatePercent}%)`
        : sliceAxis
          ? `Sliced (${sliceAxis.toUpperCase()})`
          : isolate
            ? 'Isolated'
            : 'Show on figure';

  return {
    selectPartId: target?.id,
    isolate,
    showLabels: true,
    sliceAxis,
    separatePercent,
    partOffset,
    reset,
    autoApply: explicitCommand,
    label: explicitCommand && verb !== 'Show on figure' ? `${verb} · ${shortName}` : `${verb} · ${shortName}`,
  };
}
