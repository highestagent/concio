import {applyStageAction, type LessonStageEnv} from './stageAction';
import type {WebMcpTool} from './types';

/** Route-scoped WebMCP tools for `#/fig/:id` (3D Stage inspection & manipulation, no quiz auto-answering). */
export function createStageTools(env: LessonStageEnv): WebMcpTool<never, unknown>[] {
  const partEnum = env.figure.parts.map((p) => p.id);
  const layerNames = (env.figure.layers ?? []).map((l) => l.label);

  const getContext: WebMcpTool<Record<string, never>> = {
    name: 'get_figure_context',
    description:
      'Reads the active 3D STEM figure, including all parts (ids, names, checked notes, facts), layers, world bounding box, and current 3D stage controls.',
    inputSchema: {type: 'object', properties: {}},
    annotations: {readOnlyHint: true},
    execute: () => ({
      id: env.figure.id,
      number: env.figure.number,
      title: env.figure.title,
      subject: env.figure.subject,
      caption: env.figure.caption,
      verified: env.figure.verified,
      mode: env.mode,
      bounds: env.sceneBounds,
      stage: {
        selectedPartId: env.selectedPartId,
        isolate: env.isolate,
        showLabels: env.showLabels,
        separatePercent: env.separatePercent,
        sliceAxis: env.sliceAxis,
        slicePos: env.slicePos,
        layersOn: env.layersOn,
        ...env.stageRef.current?.getSnapshot(),
      },
      parts: env.figure.parts.map((p) => ({
        id: p.id,
        name: p.name,
        hint: p.hint,
        facts: p.facts,
        notes: p.notes,
      })),
      layers: layerNames,
      quizQuestionCount: env.figure.questions?.length ?? 0,
    }),
  };

  const manipulate: WebMcpTool<{
    selectPartId?: string;
    isolate?: boolean;
    showLabels?: boolean;
    separatePercent?: number;
    sliceAxis?: 'off' | 'x' | 'y' | 'z';
    slicePos?: number;
    hiddenLayers?: string[];
    cameraOrbit?: string;
    dissectPart?: {partId: string; x: number; y: number; z: number};
    reset?: boolean;
  }> = {
    name: 'manipulate_3d_stage',
    description:
      'Controls the interactive 3D WebGL stage: selects or isolates a part, slices the model open along X/Y/Z, separates parts (0-100%), toggles layers, orbits the camera, or pulls a part aside in 3D.',
    inputSchema: {
      type: 'object',
      properties: {
        selectPartId: {
          type: 'string',
          enum: partEnum,
          description: 'Part id to highlight and inspect (or omit to keep current selection).',
        },
        isolate: {type: 'boolean', description: 'When true, hides all parts except the selected part.'},
        showLabels: {type: 'boolean', description: 'Show or hide numbered 3D callout labels.'},
        separatePercent: {
          type: 'integer',
          minimum: 0,
          maximum: 100,
          description: 'Exploded-view separation percentage from 0 to 100.',
        },
        sliceAxis: {
          type: 'string',
          enum: ['off', 'x', 'y', 'z'],
          description: 'Cross-section clipping plane axis (or "off" to disable slicing).',
        },
        slicePos: {type: 'number', description: 'World-space slice coordinate along sliceAxis.'},
        hiddenLayers: {
          type: 'array',
          items: {type: 'string', enum: layerNames},
          description: 'Layer labels to hide (all unlisted layers stay visible).',
        },
        cameraOrbit: {
          type: 'string',
          description: 'Camera orbit string in three-live format "theta phi radius", e.g. "25deg 15deg auto".',
        },
        dissectPart: {
          type: 'object',
          description: 'Pulls a single part aside by a 3D world-space offset [x, y, z].',
          properties: {
            partId: {type: 'string', enum: partEnum},
            x: {type: 'number'},
            y: {type: 'number'},
            z: {type: 'number'},
          },
          required: ['partId', 'x', 'y', 'z'],
        },
        reset: {type: 'boolean', description: 'Reset camera, slice, separation, layers, and moved parts first.'},
      },
    },
    execute: (args) => {
      applyStageAction(env, {
        selectPartId: args.selectPartId,
        isolate: args.isolate,
        showLabels: args.showLabels,
        separatePercent: args.separatePercent,
        sliceAxis: args.sliceAxis,
        slicePos: args.slicePos,
        hiddenLayers: args.hiddenLayers,
        cameraOrbit: args.cameraOrbit,
        partOffset: args.dissectPart
          ? {partId: args.dissectPart.partId, offset: [args.dissectPart.x, args.dissectPart.y, args.dissectPart.z]}
          : undefined,
        reset: args.reset,
      });
      return {ok: true, figureId: env.figure.id, applied: args};
    },
  };

  const openQuiz: WebMcpTool<Record<string, never>> = {
    name: 'start_figure_quiz',
    description:
      'Switches the current figure into interactive Quiz mode so the student can test their recall (never submits answers on behalf of the student).',
    inputSchema: {type: 'object', properties: {}},
    execute: () => {
      if (!env.figure.questions?.length) return {ok: false, reason: 'This figure has no quiz questions.'};
      env.setMode('quiz');
      return {ok: true, figureId: env.figure.id, questionCount: env.figure.questions.length};
    },
  };

  return [getContext, manipulate, openQuiz] as unknown as WebMcpTool<never, unknown>[];
}
