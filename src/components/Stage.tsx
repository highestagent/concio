import {useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type RefObject} from 'react';
import type {Figure} from '../data/types';
import {boundsByNodeName, centerOf, meshMatches, type Box, type Vec3} from '../lib/gltfBounds';
import type {StageController} from '../lib/webmcp';
import {
  composeScript,
  separatedAnchor,
  separationFactor,
  STAGE_CAPABILITIES,
  whenThreeLiveReady,
  type MeshClickDetail,
  type ThreeLiveElement,
} from '../lib/threeLive';
import {Icon} from './Icon';

export type StageTool = 'orbit' | 'pan' | 'move';

interface StageProps {
  figure: Figure;
  hidden: string[];
  separate: number;
  selectedPartId: string | null;
  showLabels: boolean;
  sectionPlane?: string;
  isFullscreen?: boolean;
  inspectorOpen?: boolean;
  onToggleLabels(): void;
  onToggleFullscreen?(): void;
  onToggleInspector?(): void;
  onPickPart(partId: string | null): void;
  /** Called after each successful load with the stage element. */
  onLoaded?(el: ThreeLiveElement): void;
  /** Reports world-space bounds of the unseparated figure for dynamic slice sliders. */
  onBoundsChange?(box: Box | null): void;
  /** Optional imperative handle used by WebMCP tools and Tutor "Show on figure" actions. */
  controllerRef?: RefObject<StageController | null>;
  /** Replaces the caption's subtitle (e.g. during a quiz). */
  captionNote?: string;
}

type Status = {kind: 'loading'} | {kind: 'ready'} | {kind: 'error'; message: string};

interface SceneInfo {
  meshNames: string[];
  boxes: Map<string, Box>;
  center: Vec3;
}

interface DragSession {
  pointerId: number;
  kind: 'pan' | 'move';
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  moved: boolean;
  partId: string | null;
  startOffset: Vec3;
  depth: number;
}

const DEFAULT_ORBIT = '18deg 12deg auto';
const IDENTITY_MAT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const HIDDEN_MAT = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1];

export function Stage({
  figure,
  hidden,
  separate,
  selectedPartId,
  showLabels,
  sectionPlane,
  isFullscreen = false,
  inspectorOpen = true,
  onToggleLabels,
  onToggleFullscreen,
  onToggleInspector,
  onPickPart,
  onLoaded,
  onBoundsChange,
  controllerRef,
  captionNote,
}: StageProps) {
  const ref = useRef<ThreeLiveElement | null>(null);
  const [status, setStatus] = useState<Status>({kind: 'loading'});
  // Geometry of the unseparated figure: anchors and the separation center.
  const [info, setInfo] = useState<SceneInfo | null>(null);
  const [tool, setTool] = useState<StageTool>('orbit');
  const [partOffsets, setPartOffsets] = useState<Record<string, Vec3>>({});
  const [isDragging, setIsDragging] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const loadedFigure = useRef<string | null>(null);
  const baseTransforms = useRef<Map<string, Float32Array>>(new Map());
  const partOffsetsRef = useRef<Record<string, Vec3>>({});
  const dragRef = useRef<DragSession | null>(null);
  const announceTimer = useRef<number | null>(null);
  const zoom = useRef(0.75);

  const announce = useCallback((msg: string) => {
    setAnnouncement(msg);
    if (announceTimer.current !== null) window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => setAnnouncement(''), 1200);
  }, []);

  useEffect(() => {
    return () => {
      if (announceTimer.current !== null) window.clearTimeout(announceTimer.current);
    };
  }, []);

  const partOfMesh = useMemo(() => {
    return (mesh: string) => figure.parts.find((p) => p.meshes.some((k) => meshMatches(mesh, k)))?.id ?? null;
  }, [figure]);

  const center: Vec3 = info?.center ?? [0, 0, 0];
  const script = useMemo(
    () =>
      figure.modelUrl
        ? ''
        : composeScript(figure.script, {hide: hidden, separate, center, generated: !figure.verified}),
    // center only matters once separation is in use
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [figure.modelUrl, figure.script, hidden, separate, info?.center.join(',')],
  );

  // Quizzes require parts in their canonical anatomical positions and standard orbit/tap mode.
  const quizzing = Boolean(captionNote);
  useEffect(() => {
    if (quizzing) {
      partOffsetsRef.current = {};
      setPartOffsets({});
      setTool('orbit');
    }
  }, [quizzing]);

  // A new figure starts with a fresh camera, fresh geometry info, and zero part offsets.
  useEffect(() => {
    setInfo(null);
    onBoundsChange?.(null);
    loadedFigure.current = null;
    baseTransforms.current.clear();
    partOffsetsRef.current = {};
    setPartOffsets({});
    ref.current?.setAttribute('camera-orbit', figure.cameraOrbit ?? DEFAULT_ORBIT);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [figure.id, figure.modelUrl, figure.cameraOrbit]);

  const syncViewerTransforms = useCallback(
    (offsets: Record<string, Vec3>) => {
      const el = ref.current;
      const viewer = el?.viewer;
      if (!viewer || !viewer.meshes.length) return;
      const isGlb = Boolean(figure.modelUrl);
      const k = isGlb ? separationFactor(separate) : 0;
      const map = new Map<string, Float32Array>();

      for (const m of viewer.meshes) {
        if (isGlb && hidden.some((key) => meshMatches(m.name, key))) {
          m.visible = false;
          map.set(m.name, new Float32Array(HIDDEN_MAT));
          continue;
        }
        m.visible = true;
        const base = baseTransforms.current.get(m.name);
        const mat = base ? new Float32Array(base) : new Float32Array(IDENTITY_MAT);
        if (k > 0 && info) {
          const box = info.boxes.get(m.name);
          if (box) {
            const mc = centerOf(box);
            mat[12] += (mc[0] - center[0]) * k;
            mat[13] += (mc[1] - center[1]) * k;
            mat[14] += (mc[2] - center[2]) * k;
          }
        }
        const pid = partOfMesh(m.name);
        const off = pid ? offsets[pid] : undefined;
        if (off) {
          mat[12] += off[0];
          mat[13] += off[1];
          mat[14] += off[2];
        }
        map.set(m.name, mat);
      }

      viewer.updateMeshTransforms(map);
      viewer.render();
      el?.updateHotspots?.();
    },
    [figure.modelUrl, separate, hidden, info, center, partOfMesh],
  );

  // Binary .glb load path (loaded once per figure; transforms handle layers, separation & part dragging at 60 fps).
  useEffect(() => {
    if (!figure.modelUrl) return;
    let cancelled = false;
    const el = ref.current;
    if (!el) return;
    setStatus({kind: 'loading'});
    whenThreeLiveReady()
      .then(async () => {
        const res = await fetch(figure.modelUrl!);
        if (!res.ok) throw new Error(`Could not load 3D model (${res.status}).`);
        const buffer = await res.arrayBuffer();
        if (cancelled) return;
        if (!el.loadModel) throw new Error('three-live GLB loader is unavailable.');
        await el.loadModel(buffer);
        if (cancelled) return;
        baseTransforms.current.clear();
        for (const m of el.viewer?.meshes ?? []) {
          baseTransforms.current.set(m.name, new Float32Array(m.transform));
        }
        loadedFigure.current = figure.id;
        const gltf = el.getLoadedModel?.()?.gltf;
        if (gltf) {
          const {nodes, all} = boundsByNodeName(gltf as Parameters<typeof boundsByNodeName>[0]);
          setInfo({meshNames: [...nodes.keys()], boxes: nodes, center: all ? centerOf(all) : [0, 0, 0]});
          onBoundsChange?.(all);
          zoom.current = zoomFor(all);
        }
        frame(el, zoom.current);
        setStatus({kind: 'ready'});
        onLoaded?.(el);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setStatus({kind: 'error', message: err instanceof Error ? err.message : String(err)});
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [figure.id, figure.modelUrl]);

  useEffect(() => {
    if (figure.modelUrl) return;
    let cancelled = false;
    const el = ref.current;
    if (!el) return;
    const sameFigure = loadedFigure.current === figure.id;
    const orbit = sameFigure ? safeOrbit(el) : null;
    setStatus((s) => (s.kind === 'ready' && sameFigure ? s : {kind: 'loading'}));
    whenThreeLiveReady()
      .then(() => el.executeScript(script))
      .then(() => {
        if (cancelled) return;
        baseTransforms.current.clear();
        for (const m of el.viewer?.meshes ?? []) {
          baseTransforms.current.set(m.name, new Float32Array(m.transform));
        }
        if (!sameFigure) {
          loadedFigure.current = figure.id;
          const gltf = el.getLoadedModel?.()?.gltf;
          if (gltf) {
            const {nodes, all} = boundsByNodeName(gltf as Parameters<typeof boundsByNodeName>[0]);
            setInfo({meshNames: [...nodes.keys()], boxes: nodes, center: all ? centerOf(all) : [0, 0, 0]});
            onBoundsChange?.(all);
            zoom.current = zoomFor(all);
          }
        }
        if (orbit) restoreOrbit(el, orbit);
        else frame(el, zoom.current);
        if (Object.keys(partOffsetsRef.current).length > 0) {
          syncViewerTransforms(partOffsetsRef.current);
        }
        setStatus({kind: 'ready'});
        onLoaded?.(el);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setStatus({kind: 'error', message: err instanceof Error ? err.message : String(err)});
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [script]);

  // Re-apply transforms whenever layers, separation, or per-part drag offsets change.
  useEffect(() => {
    if (status.kind !== 'ready') return;
    if (!figure.modelUrl && Object.keys(partOffsets).length === 0) {
      ref.current?.updateHotspots?.();
      return;
    }
    syncViewerTransforms(partOffsets);
  }, [figure.modelUrl, hidden, separate, info, partOffsets, status.kind, syncViewerTransforms]);

  // Tap a mesh to select its part in standard Orbit mode; tap empty space to clear.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onClick = (e: Event) => {
      const name = (e as CustomEvent<MeshClickDetail>).detail?.meshName;
      onPickPart(name ? partOfMesh(name) : null);
    };
    el.addEventListener('meshclick', onClick);
    return () => el.removeEventListener('meshclick', onClick);
  }, [partOfMesh, onPickPart]);

  // Capture-phase pointer handling for Pan mode and Move-part (virtual dissection) mode.
  useEffect(() => {
    const el = ref.current;
    if (!el || quizzing) return;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if ((e.target as Element | null)?.closest?.('button, input, select, textarea, a')) return;
      const viewer = el.viewer;
      if (!viewer) return;

      const wantsMove = tool === 'move' || e.altKey;
      const wantsPan = tool === 'pan';
      if (!wantsMove && !wantsPan) return;

      if (wantsMove) {
        const hit = viewer.raycastFromScreenPoint?.(e.clientX, e.clientY);
        const hitPartId = hit?.meshName ? partOfMesh(hit.meshName) : null;
        if (!hitPartId) {
          // Clicking/dragging empty background in Move mode still lets the user orbit freely.
          return;
        }
        e.stopPropagation();
        el.setPointerCapture(e.pointerId);
        dragRef.current = {
          pointerId: e.pointerId,
          kind: 'move',
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          moved: false,
          partId: hitPartId,
          startOffset: partOffsetsRef.current[hitPartId] ?? [0, 0, 0],
          depth: hit?.distance || viewer.currDistance || 4,
        };
        return;
      }

      // Pan mode
      e.stopPropagation();
      el.setPointerCapture(e.pointerId);
      dragRef.current = {
        pointerId: e.pointerId,
        kind: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
        partId: null,
        startOffset: [0, 0, 0],
        depth: viewer.currDistance || 4,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      e.stopPropagation();
      const viewer = el.viewer;
      if (!viewer || !viewer.viewMatrix) return;

      const totalDist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      if (!drag.moved) {
        if (totalDist < 4) return;
        drag.moved = true;
        setIsDragging(true);
        if (drag.kind === 'move' && drag.partId && drag.partId !== selectedPartId) {
          onPickPart(drag.partId);
        }
      }

      const vm = viewer.viewMatrix;
      const right: Vec3 = [vm[0], vm[4], vm[8]];
      const up: Vec3 = [vm[1], vm[5], vm[9]];
      const rect = (viewer.canvas ?? el).getBoundingClientRect();
      const height = Math.max(rect.height, 1);

      if (drag.kind === 'move' && drag.partId) {
        const dxPx = e.clientX - drag.startX;
        const dyPx = e.clientY - drag.startY;
        const pm = viewer.projMatrix;
        const projScale = pm && pm[5] > 1e-4 ? pm[5] : 1.732;
        const worldPerPx = (2 * drag.depth) / (projScale * height);
        const nextOff: Vec3 = [
          drag.startOffset[0] + (dxPx * right[0] - dyPx * up[0]) * worldPerPx,
          drag.startOffset[1] + (dxPx * right[1] - dyPx * up[1]) * worldPerPx,
          drag.startOffset[2] + (dxPx * right[2] - dyPx * up[2]) * worldPerPx,
        ];
        const nextMap = {...partOffsetsRef.current, [drag.partId]: nextOff};
        partOffsetsRef.current = nextMap;
        syncViewerTransforms(nextMap);
        setPartOffsets(nextMap);
      } else if (drag.kind === 'pan') {
        const stepX = e.clientX - drag.lastX;
        const stepY = e.clientY - drag.lastY;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        const scale = ((viewer.currDistance ?? 4) / height) * 1.5;
        const cur = viewer.customTarget ? [...viewer.customTarget] : [...(viewer.bounds?.center ?? [0, 0, 0])];
        const nextTarget: Vec3 = [
          cur[0] + (-stepX * right[0] + stepY * up[0]) * scale,
          cur[1] + (-stepX * right[1] + stepY * up[1]) * scale,
          cur[2] + (-stepX * right[2] + stepY * up[2]) * scale,
        ];
        viewer.customTarget = nextTarget;
        viewer.lastInteractionTime = performance.now();
        viewer.setTarget?.(nextTarget[0], nextTarget[1], nextTarget[2]);
        viewer.render();
        el.updateHotspots?.();
      }
    };

    const finishDrag = (e: PointerEvent, cancelled: boolean) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      dragRef.current = null;
      setIsDragging(false);
      try {
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      if (cancelled) return;
      e.stopPropagation();

      if (!drag.moved) {
        const hit = el.viewer?.raycastFromScreenPoint?.(e.clientX, e.clientY);
        const hitPartId = hit?.meshName ? partOfMesh(hit.meshName) : null;
        onPickPart(hitPartId && hitPartId === selectedPartId ? null : hitPartId);
      } else if (drag.kind === 'move' && drag.partId) {
        const movedPart = figure.parts.find((p) => p.id === drag.partId);
        if (movedPart) announce(`${movedPart.name} moved`);
      }
    };

    const onPointerUp = (e: PointerEvent) => finishDrag(e, false);
    const onPointerCancel = (e: PointerEvent) => finishDrag(e, true);
    const onLostCapture = (e: PointerEvent) => {
      if (dragRef.current?.pointerId === e.pointerId) {
        dragRef.current = null;
        setIsDragging(false);
      }
    };

    el.addEventListener('pointerdown', onPointerDown, {capture: true});
    el.addEventListener('pointermove', onPointerMove, {capture: true});
    el.addEventListener('pointerup', onPointerUp, {capture: true});
    el.addEventListener('pointercancel', onPointerCancel, {capture: true});
    el.addEventListener('lostpointercapture', onLostCapture);
    return () => {
      el.removeEventListener('pointerdown', onPointerDown, {capture: true});
      el.removeEventListener('pointermove', onPointerMove, {capture: true});
      el.removeEventListener('pointerup', onPointerUp, {capture: true});
      el.removeEventListener('pointercancel', onPointerCancel, {capture: true});
      el.removeEventListener('lostpointercapture', onLostCapture);
    };
  }, [tool, quizzing, partOfMesh, onPickPart, selectedPartId, syncViewerTransforms, figure.parts, announce]);

  const selectedPart = figure.parts.find((p) => p.id === selectedPartId) ?? null;

  // Keyboard arrow-key movement for the selected part (Move mode) or camera target (Pan mode).
  useEffect(() => {
    const el = ref.current;
    if (!el || quizzing || tool === 'orbit') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as Element | null)?.closest?.('button, input, select, textarea, a')) return;
      let sx = 0;
      let sy = 0;
      let dirLabel = '';
      if (e.key === 'ArrowLeft') {
        sx = -1;
        dirLabel = 'left';
      } else if (e.key === 'ArrowRight') {
        sx = 1;
        dirLabel = 'right';
      } else if (e.key === 'ArrowUp') {
        sy = 1;
        dirLabel = 'up';
      } else if (e.key === 'ArrowDown') {
        sy = -1;
        dirLabel = 'down';
      } else {
        return;
      }

      const viewer = el.viewer;
      if (!viewer?.viewMatrix) return;
      e.preventDefault();
      e.stopPropagation();

      const vm = viewer.viewMatrix;
      const right: Vec3 = [vm[0], vm[4], vm[8]];
      const up: Vec3 = [vm[1], vm[5], vm[9]];
      const step = 0.14;

      if (tool === 'move' && selectedPart) {
        const cur = partOffsetsRef.current[selectedPart.id] ?? [0, 0, 0];
        const nextOff: Vec3 = [
          cur[0] + (sx * right[0] + sy * up[0]) * step,
          cur[1] + (sx * right[1] + sy * up[1]) * step,
          cur[2] + (sx * right[2] + sy * up[2]) * step,
        ];
        const nextMap = {...partOffsetsRef.current, [selectedPart.id]: nextOff};
        partOffsetsRef.current = nextMap;
        syncViewerTransforms(nextMap);
        setPartOffsets(nextMap);
        announce(`${selectedPart.name} moved ${dirLabel}`);
      } else if (tool === 'pan') {
        const cur = viewer.customTarget ? [...viewer.customTarget] : [...(viewer.bounds?.center ?? [0, 0, 0])];
        const nextTarget: Vec3 = [
          cur[0] + (-sx * right[0] - sy * up[0]) * step,
          cur[1] + (-sx * right[1] - sy * up[1]) * step,
          cur[2] + (-sx * right[2] - sy * up[2]) * step,
        ];
        viewer.customTarget = nextTarget;
        viewer.lastInteractionTime = performance.now();
        viewer.setTarget?.(nextTarget[0], nextTarget[1], nextTarget[2]);
        viewer.render();
        el.updateHotspots?.();
        announce(`Panned view ${dirLabel}`);
      }
    };

    el.addEventListener('keydown', onKeyDown, {capture: true});
    return () => el.removeEventListener('keydown', onKeyDown, {capture: true});
  }, [tool, quizzing, selectedPart, syncViewerTransforms, announce]);

  const selectedMeshes = useMemo(
    () =>
      selectedPart && info
        ? info.meshNames.filter(
            (n) =>
              selectedPart.meshes.some((k) => meshMatches(n, k)) &&
              !hidden.some((hk) => meshMatches(n, hk)),
          )
        : [],
    [selectedPart, info, hidden],
  );

  const visiblePartIds = useMemo(() => {
    const visible = new Set<string>();
    for (const part of figure.parts) {
      if (info) {
        const hasVisibleMesh = info.meshNames.some(
          (n) => part.meshes.some((k) => meshMatches(n, k)) && !hidden.some((hk) => meshMatches(n, hk)),
        );
        if (hasVisibleMesh) visible.add(part.id);
      } else {
        const allHidden = part.meshes.every((pm) => hidden.some((hk) => meshMatches(pm, hk)));
        if (!allHidden) visible.add(part.id);
      }
    }
    return visible;
  }, [figure.parts, info, hidden]);

  // Outline every mesh of the selected part.
  useEffect(() => {
    const el = ref.current;
    if (!el || status.kind !== 'ready') return;
    try {
      if ('selectedMeshes' in el) el.selectedMeshes = selectedMeshes;
    } catch {
      /* the selected-mesh attribute still outlines the first mesh */
    }
  }, [selectedMeshes, status.kind]);

  // Callouts: pinned by the figure, or placed on the front face of one of the
  // part's meshes. Parts with many meshes (four hydrogens, six bonds) use the
  // mesh farthest from callouts already placed, so labels spread out.
  const anchors = useMemo(() => {
    const out = new Map<string, Vec3>();
    const placed: Vec3[] = [];
    const spread = (p: Vec3) =>
      placed.length ? Math.min(...placed.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))) : 0;
    for (const part of figure.parts) if (part.anchor) placed.push(part.anchor);
    // Single-mesh parts first: they have no choice to make.
    const candidatesOf = (keys: string[]) =>
      (info?.meshNames ?? [])
        .filter((n) => keys.some((k) => meshMatches(n, k)))
        .map((n) => info!.boxes.get(n)!)
        .filter(Boolean)
        .map((b): Vec3 => {
          const c = centerOf(b);
          return [c[0], c[1], b.max[2]];
        });
    const order = [...figure.parts].sort((a, b) => candidatesOf(a.meshes).length - candidatesOf(b.meshes).length);
    for (const part of order) {
      if (part.anchor) {
        out.set(part.id, part.anchor);
        continue;
      }
      const candidates = candidatesOf(part.meshes);
      if (!candidates.length) continue;
      const best = candidates.reduce((a, b) => (spread(b) > spread(a) ? b : a));
      out.set(part.id, best);
      placed.push(best);
    }
    return out;
  }, [figure.parts, info]);

  const hasMovedParts = Object.keys(partOffsets).length > 0;
  const resetAll = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    partOffsetsRef.current = {};
    setPartOffsets({});
    syncViewerTransforms({});
    el.viewer?.resetCamera?.();
    el.setAttribute('camera-orbit', figure.cameraOrbit ?? DEFAULT_ORBIT);
    frame(el, zoom.current);
    el.updateHotspots?.();
    announce('Reset view and part positions');
  }, [figure.cameraOrbit, syncViewerTransforms, announce]);

  useImperativeHandle(
    controllerRef,
    () => ({
      setCameraOrbit(orbit: string) {
        const el = ref.current;
        if (!el) return;
        el.setAttribute('camera-orbit', orbit);
        el.jumpCameraToGoal?.();
        el.updateHotspots?.();
      },
      setPartOffset(partId: string, offset: Vec3) {
        const nextMap = {...partOffsetsRef.current, [partId]: offset};
        partOffsetsRef.current = nextMap;
        syncViewerTransforms(nextMap);
        setPartOffsets(nextMap);
      },
      fitExploded(separateFraction: number) {
        const el = ref.current;
        if (!el) return;
        const cur = safeOrbit(el);
        el.setAttribute('camera-orbit', figure.cameraOrbit ?? DEFAULT_ORBIT);
        el.jumpCameraToGoal?.();
        const base = safeOrbit(el);
        if (!base) return;
        const scale = zoom.current * (1 + Math.max(0, Math.min(1, separateFraction)) * 0.55);
        const theta = cur ? cur.theta : base.theta;
        const phi = cur ? cur.phi : base.phi;
        el.setAttribute('camera-orbit', `${theta}rad ${phi}rad ${base.radius * scale}m`);
        el.jumpCameraToGoal?.();
        el.updateHotspots?.();
      },
      reset() {
        resetAll();
      },
      getSnapshot() {
        return {
          cameraOrbit: safeOrbit(ref.current!),
          partOffsets: {...partOffsetsRef.current},
        };
      },
    }),
    [resetAll, syncViewerTransforms],
  );

  const stageHint =
    !quizzing && tool === 'move'
      ? 'Drag any part to pull it aside · drag empty space to orbit'
      : !quizzing && tool === 'pan'
        ? 'Drag anywhere to pan the figure · scroll to zoom'
        : undefined;

  return (
    <div
      className={`stage stage--tool-${quizzing ? 'orbit' : tool}${isDragging ? ' is-dragging' : ''}`}
    >
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <three-live
        ref={(node: HTMLElement | null) => {
          ref.current = node as ThreeLiveElement | null;
        }}
        capabilities={STAGE_CAPABILITIES}
        camera-controls=""
        // three-live measures the vertical angle from the horizon: 12deg is a slightly raised front view.
        camera-orbit={figure.cameraOrbit ?? DEFAULT_ORBIT}
        tone-mapping="neutral"
        exposure="1.05"
        shadow-intensity="0.25"
        shadow-softness="1"
        outline-selected=""
        outline-color="#F04A0E"
        section-plane={sectionPlane ?? 'none'}
        selected-mesh={selectedMeshes[0] ?? ''}
        aria-label={`3D figure: ${figure.title}. Use Orbit, Pan, or Move part tools, scroll to zoom, or tap a part to select it. Focusing the viewport in Move or Pan mode supports arrow-key movement.`}
      >
        {showLabels &&
          status.kind === 'ready' &&
          figure.parts.map((part, i) => {
            if (!visiblePartIds.has(part.id)) return null;
            const anchor = anchors.get(part.id);
            if (!anchor) return null;
            const [sx, sy, sz] = separatedAnchor(anchor, {separate, center});
            const off = partOffsets[part.id];
            const [x, y, z] = off ? [sx + off[0], sy + off[1], sz + off[2]] : [sx, sy, sz];
            const pressed = part.id === selectedPartId;
            return (
              <button
                key={`${figure.id}-${part.id}`}
                type="button"
                slot={`hotspot-${part.id}`}
                data-position={`${x}m ${y}m ${z}m`}
                data-normal="0 0 1"
                className="callout"
                aria-pressed={pressed}
                onClick={() => onPickPart(pressed ? null : part.id)}
              >
                <span className="callout__num">{i + 1}</span>
                <span className="callout__label">{part.name}</span>
              </button>
            );
          })}
      </three-live>

      <div className="stage__caption">
        <span className="stage__fig">
          FIG. {String(figure.number).padStart(2, '0')}
          {isFullscreen ? ` — ${figure.title}` : ''}
        </span>
        <span className="stage__sub">{captionNote ?? stageHint ?? figure.caption}</span>
      </div>

      <div className="stage__tools">
        {!quizzing && (
          <div className="stage__modes" role="group" aria-label="Canvas drag mode">
            {(
              [
                {id: 'orbit', label: 'Orbit', icon: 'orbit', tip: 'Orbit camera (drag)'},
                {id: 'pan', label: 'Pan', icon: 'pan', tip: 'Pan figure across canvas (or Shift+drag)'},
                {id: 'move', label: 'Move', icon: 'grab', tip: 'Grab & move individual parts (or Alt+drag)'},
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                className="stage__mode-btn"
                aria-pressed={tool === m.id}
                title={m.tip}
                onClick={() => setTool(m.id)}
              >
                <Icon name={m.icon} size={15} />
                <span className="stage__mode-label">{m.label}</span>
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          className={`icon-btn icon-btn--sm${hasMovedParts ? ' icon-btn--dirty' : ''}`}
          aria-label={hasMovedParts ? 'Reset view and part positions' : 'Reset view'}
          title={hasMovedParts ? 'Reset camera & snap moved parts back' : 'Reset view'}
          onClick={resetAll}
        >
          <Icon name="reset" />
        </button>
        {!captionNote && (
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            aria-label="Part labels"
            aria-pressed={showLabels}
            onClick={onToggleLabels}
          >
            <Icon name="tag" />
          </button>
        )}
        {isFullscreen && onToggleInspector && (
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            aria-label="Inspector panel"
            aria-pressed={inspectorOpen}
            onClick={onToggleInspector}
          >
            <Icon name="sidebar" />
          </button>
        )}
        {onToggleFullscreen && (
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
            onClick={onToggleFullscreen}
          >
            <Icon name={isFullscreen ? 'collapse' : 'expand'} />
          </button>
        )}
      </div>

      {status.kind === 'loading' && (
        <div className="stage__status" role="status">
          Building figure…
        </div>
      )}
      {status.kind === 'error' && (
        <div className="stage__error" role="alert">
          <strong>The figure didn’t load.</strong> {status.message}
        </div>
      )}
    </div>
  );
}

/**
 * three-live's automatic framing leaves a wide margin around the model, which
 * crowds the callouts. Wide figures can come in closer; tall ones (a DNA
 * helix) would be cropped, so they keep more of the margin.
 */
function zoomFor(all: Box | null): number {
  if (!all) return 0.75;
  const w = Math.max(all.max[0] - all.min[0], all.max[2] - all.min[2]);
  const h = all.max[1] - all.min[1];
  const tall = h / Math.max(w, 1e-6);
  return tall > 1.3 ? 1 : tall > 0.9 ? 0.85 : 0.75;
}

function frame(el: ThreeLiveElement, zoom: number) {
  try {
    el.jumpCameraToGoal?.();
    const orbit = el.getCameraOrbit?.();
    if (!orbit || zoom >= 1 || !(el.getAttribute('camera-orbit') ?? '').includes('auto')) return;
    el.setAttribute('camera-orbit', `${orbit.theta}rad ${orbit.phi}rad ${orbit.radius * zoom}m`);
    el.jumpCameraToGoal?.();
  } catch {
    /* keep three-live's framing */
  }
}

function safeOrbit(el: ThreeLiveElement) {
  try {
    return el.getCameraOrbit?.() ?? null;
  } catch {
    return null;
  }
}

function restoreOrbit(el: ThreeLiveElement, orbit: {theta: number; phi: number; radius: number}) {
  try {
    el.setAttribute('camera-orbit', `${orbit.theta}rad ${orbit.phi}rad ${orbit.radius}m`);
    el.jumpCameraToGoal?.();
  } catch {
    /* keep whatever framing three-live chose */
  }
}
