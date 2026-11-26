import {useEffect, useMemo, useRef, useState} from 'react';
import type {Figure} from '../data/types';
import {boundsByNodeName, centerOf, meshMatches, type Box, type Vec3} from '../lib/gltfBounds';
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

interface StageProps {
  figure: Figure;
  hidden: string[];
  separate: number;
  selectedPartId: string | null;
  showLabels: boolean;
  sectionPlane?: string;
  onToggleLabels(): void;
  onPickPart(partId: string | null): void;
  /** Called after each successful load with the stage element. */
  onLoaded?(el: ThreeLiveElement): void;
  /** Replaces the caption's subtitle (e.g. during a quiz). */
  captionNote?: string;
}

type Status = {kind: 'loading'} | {kind: 'ready'} | {kind: 'error'; message: string};

interface SceneInfo {
  meshNames: string[];
  boxes: Map<string, Box>;
  center: Vec3;
}

const DEFAULT_ORBIT = '18deg 12deg auto';

export function Stage({
  figure,
  hidden,
  separate,
  selectedPartId,
  showLabels,
  sectionPlane,
  onToggleLabels,
  onPickPart,
  onLoaded,
  captionNote,
}: StageProps) {
  const ref = useRef<ThreeLiveElement | null>(null);
  const [status, setStatus] = useState<Status>({kind: 'loading'});
  // Geometry of the unseparated figure: anchors and the separation center.
  const [info, setInfo] = useState<SceneInfo | null>(null);
  const loadedFigure = useRef<string | null>(null);
  const baseTransforms = useRef<Map<string, Float32Array>>(new Map());
  const zoom = useRef(0.75);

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

  // A new figure starts with a fresh camera and fresh geometry info.
  useEffect(() => {
    setInfo(null);
    loadedFigure.current = null;
    baseTransforms.current.clear();
    ref.current?.setAttribute('camera-orbit', figure.cameraOrbit ?? DEFAULT_ORBIT);
  }, [figure.id, figure.modelUrl, figure.cameraOrbit]);

  // Binary .glb load path (loaded once per figure; transforms handle layers & separation at 60 fps).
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

  // 60 fps layer hiding + explosion for loaded .glb models.
  useEffect(() => {
    if (!figure.modelUrl || !info) return;
    const viewer = ref.current?.viewer;
    if (!viewer) return;
    const k = separationFactor(separate);
    const map = new Map<string, Float32Array>();
    for (const m of viewer.meshes) {
      if (hidden.some((key) => meshMatches(m.name, key))) {
        map.set(m.name, new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]));
        continue;
      }
      const base = baseTransforms.current.get(m.name);
      const mat = base ? new Float32Array(base) : new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      if (k > 0) {
        const box = info.boxes.get(m.name);
        if (box) {
          const mc = centerOf(box);
          mat[12] += (mc[0] - center[0]) * k;
          mat[13] += (mc[1] - center[1]) * k;
          mat[14] += (mc[2] - center[2]) * k;
        }
      }
      map.set(m.name, mat);
    }
    viewer.updateMeshTransforms(map);
    viewer.render();
  }, [figure.modelUrl, hidden, separate, info, center]);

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
        if (!sameFigure) {
          loadedFigure.current = figure.id;
          const gltf = el.getLoadedModel?.()?.gltf;
          if (gltf) {
            const {nodes, all} = boundsByNodeName(gltf as Parameters<typeof boundsByNodeName>[0]);
            setInfo({meshNames: [...nodes.keys()], boxes: nodes, center: all ? centerOf(all) : [0, 0, 0]});
            zoom.current = zoomFor(all);
          }
        }
        if (orbit) restoreOrbit(el, orbit);
        else frame(el, zoom.current);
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

  // Tap a mesh to select its part; tap empty space to clear.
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

  const selectedPart = figure.parts.find((p) => p.id === selectedPartId) ?? null;
  const selectedMeshes = useMemo(
    () =>
      selectedPart && info
        ? info.meshNames.filter((n) => selectedPart.meshes.some((k) => meshMatches(n, k)))
        : [],
    [selectedPart, info],
  );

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

  return (
    <div className="stage">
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
        aria-label={`3D figure: ${figure.title}. Drag to rotate, scroll to zoom, tap a part to select it.`}
      >
        {showLabels &&
          status.kind === 'ready' &&
          figure.parts.map((part, i) => {
            const anchor = anchors.get(part.id);
            if (!anchor) return null;
            const [x, y, z] = separatedAnchor(anchor, {separate, center});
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
        <span className="stage__fig">FIG. {String(figure.number).padStart(2, '0')}</span>
        <span className="stage__sub">{captionNote ?? figure.caption}</span>
      </div>

      <div className="stage__tools">
        <button
          type="button"
          className="icon-btn icon-btn--sm"
          aria-label="Reset view"
          onClick={() => {
            const el = ref.current;
            if (!el) return;
            el.setAttribute('camera-orbit', figure.cameraOrbit ?? DEFAULT_ORBIT);
            frame(el, zoom.current);
          }}
        >
          <Icon name="reset" />
        </button>
        {!captionNote && (
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            aria-label={showLabels ? 'Hide labels' : 'Show labels'}
            aria-pressed={showLabels}
            onClick={onToggleLabels}
          >
            <Icon name="tag" />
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
