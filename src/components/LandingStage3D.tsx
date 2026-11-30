import {useEffect, useRef, useState, type PointerEvent as ReactPointerEvent} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {Figure} from '../data/types';
import type {HeroSpecimenId} from '../data/showcase';
import {Icon} from './Icon';
import {Thumb} from './Thumb';

interface LandingStage3DProps {
  activeId: HeroSpecimenId;
  figure: Figure;
  hook: string;
}

interface AnimatedSpecimen {
  group: THREE.Group;
  update?: (elapsed: number) => void;
}

function makeMat(color: number, roughness = 0.42, metalness = 0.08) {
  return new THREE.MeshStandardMaterial({color, roughness, metalness});
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      for (const m of mat) m.dispose();
    } else if (mat) {
      mat.dispose();
    }
  });
}

function normalizeModel(root: THREE.Object3D, targetSpan = 2.65) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetSpan / maxDim;
  root.scale.multiplyScalar(scale);
  root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
}

function cylinderBetween(a: THREE.Vector3, b: THREE.Vector3, radius: number, material: THREE.Material) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 18);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function buildDnaSpecimen(): AnimatedSpecimen {
  const group = new THREE.Group();
  const strandA = makeMat(0x2d3733, 0.35, 0.15);
  const strandB = makeMat(0x64726d, 0.35, 0.15);
  const basePairs: [number, number][] = [
    [0xd9534f, 0x3b6fd9],
    [0x4fae5c, 0xf0ad4e],
    [0x3b6fd9, 0xd9534f],
    [0xf0ad4e, 0x4fae5c],
  ];
  const turns = 1.45;
  const height = 2.7;
  const radius = 0.68;
  const ptsA: THREE.Vector3[] = [];
  const ptsB: THREE.Vector3[] = [];
  const steps = 48;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const y = (t - 0.5) * height;
    ptsA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    ptsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius));
  }

  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 64, 0.065, 12, false), strandA));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 64, 0.065, 12, false), strandB));

  const beadGeo = new THREE.SphereGeometry(0.085, 14, 14);
  const hBondMat = makeMat(0xdfe5e2, 0.5, 0.05);
  const rungCount = 11;
  for (let i = 0; i < rungCount; i++) {
    const t = (i + 0.6) / (rungCount + 0.2);
    const angle = t * Math.PI * 2 * turns;
    const y = (t - 0.5) * height;
    const pA = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    const pB = new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius);
    const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
    const [cA, cB] = basePairs[i % basePairs.length];

    group.add(cylinderBetween(pA, mid, 0.044, makeMat(cA, 0.35, 0.08)));
    group.add(cylinderBetween(mid, pB, 0.044, makeMat(cB, 0.35, 0.08)));

    const phosA = new THREE.Mesh(beadGeo, makeMat(0xf04a0e, 0.32, 0.12));
    phosA.position.copy(pA);
    group.add(phosA);

    const phosB = new THREE.Mesh(beadGeo, makeMat(0x2440e6, 0.32, 0.12));
    phosB.position.copy(pB);
    group.add(phosB);

    const hGap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), hBondMat);
    hGap.position.copy(mid);
    group.add(hGap);
  }
  group.rotation.z = 0.22;
  return {group};
}

function buildWaterSpecimen(): AnimatedSpecimen {
  const group = new THREE.Group();
  const deg = Math.PI / 180;
  const bondLen = 1.15;
  const half = (104.5 / 2) * deg;
  const h1 = new THREE.Vector3(-bondLen * Math.sin(half), -bondLen * Math.cos(half), 0);
  const h2 = new THREE.Vector3(bondLen * Math.sin(half), -bondLen * Math.cos(half), 0);
  const origin = new THREE.Vector3(0, 0.18, 0);
  h1.add(origin);
  h2.add(origin);

  const oxygen = new THREE.Mesh(new THREE.SphereGeometry(0.54, 32, 32), makeMat(0xe5483b, 0.28, 0.1));
  oxygen.position.copy(origin);
  group.add(oxygen);

  const hMat = makeMat(0xf8faf9, 0.25, 0.05);
  for (const hp of [h1, h2]) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), hMat);
    h.position.copy(hp);
    group.add(h);
    group.add(cylinderBetween(origin, hp, 0.095, makeMat(0x8e9894, 0.35, 0.25)));
  }

  const lobeMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b6fd9,
    roughness: 0.2,
    metalness: 0,
    transparent: true,
    opacity: 0.36,
    transmission: 0.25,
  });
  const tilt = 55 * deg;
  for (const sign of [1, -1]) {
    const dir = new THREE.Vector3(0, Math.cos(tilt), sign * Math.sin(tilt)).normalize();
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), lobeMat);
    lobe.scale.set(0.75, 1.5, 0.75);
    lobe.position.copy(origin).addScaledVector(dir, 0.68);
    lobe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    group.add(lobe);
  }

  // Signal-orange 104.5 deg bond angle arc
  const arcPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = -half + (i / 24) * half * 2;
    arcPts.push(new THREE.Vector3(Math.sin(a) * 0.62, origin.y - Math.cos(a) * 0.62, 0));
  }
  group.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 24, 0.025, 8, false),
      makeMat(0xf04a0e, 0.35, 0.1),
    ),
  );
  return {group};
}

function buildEmWaveSpecimen(): AnimatedSpecimen {
  const group = new THREE.Group();
  const length = 2.8;
  const count = 17;
  group.add(
    cylinderBetween(
      new THREE.Vector3(-length / 2 - 0.15, 0, 0),
      new THREE.Vector3(length / 2 + 0.15, 0, 0),
      0.025,
      makeMat(0x46514d, 0.4, 0.2),
    ),
  );

  const eMat = makeMat(0xf04a0e, 0.32, 0.12);
  const bMat = makeMat(0x2440e6, 0.32, 0.12);
  const eBars: THREE.Mesh[] = [];
  const bBars: THREE.Mesh[] = [];
  const eHeads: THREE.Mesh[] = [];
  const bHeads: THREE.Mesh[] = [];
  const barGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 10);
  const headGeo = new THREE.ConeGeometry(0.055, 0.14, 12);

  for (let i = 0; i < count; i++) {
    const x = -length / 2 + (i / (count - 1)) * length;
    const eBar = new THREE.Mesh(barGeo, eMat);
    eBar.position.set(x, 0, 0);
    const eHead = new THREE.Mesh(headGeo, eMat);
    eHead.position.set(x, 0, 0);
    group.add(eBar, eHead);
    eBars.push(eBar);
    eHeads.push(eHead);

    const bBar = new THREE.Mesh(barGeo, bMat);
    bBar.rotation.x = Math.PI / 2;
    bBar.position.set(x, 0, 0);
    const bHead = new THREE.Mesh(headGeo, bMat);
    bHead.position.set(x, 0, 0);
    group.add(bBar, bHead);
    bBars.push(bBar);
    bHeads.push(bHead);
  }

  const update = (elapsed: number) => {
    const amp = 0.72;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const val = Math.sin(t * Math.PI * 3.2 - elapsed * 2.4) * amp;
      const abs = Math.max(Math.abs(val), 0.02);
      const sign = val >= 0 ? 1 : -1;
      const x = eBars[i].position.x;

      eBars[i].scale.set(1, abs, 1);
      eBars[i].position.set(x, val / 2, 0);
      eHeads[i].position.set(x, val, 0);
      eHeads[i].rotation.set(sign > 0 ? 0 : Math.PI, 0, 0);
      eHeads[i].visible = Math.abs(val) > 0.12;

      bBars[i].scale.set(1, abs, 1);
      bBars[i].position.set(x, 0, val / 2);
      bHeads[i].position.set(x, 0, val);
      bHeads[i].rotation.set(sign > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0);
      bHeads[i].visible = Math.abs(val) > 0.12;
    }
  };
  update(0.4);
  group.rotation.set(0.18, -0.35, 0);
  return {group, update};
}

function makeGearMesh(outerR: number, teeth: number, thickness: number, mat: THREE.Material) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(outerR * 0.84, outerR * 0.84, thickness, 32), mat);
  body.rotation.x = Math.PI / 2;
  grp.add(body);

  const toothW = (Math.PI * 2 * outerR) / (teeth * 2.3);
  const toothGeo = new THREE.BoxGeometry(toothW, outerR * 0.24, thickness * 0.92);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const t = new THREE.Mesh(toothGeo, mat);
    t.position.set(Math.cos(a) * (outerR * 0.9), Math.sin(a) * (outerR * 0.9), 0);
    t.rotation.z = a - Math.PI / 2;
    grp.add(t);
  }
  return grp;
}

function buildPlanetaryGearsSpecimen(): AnimatedSpecimen {
  const group = new THREE.Group();
  const sun = makeGearMesh(0.48, 12, 0.28, makeMat(0xf04a0e, 0.3, 0.45));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 20), makeMat(0x101614, 0.35, 0.5));
  hub.rotation.x = Math.PI / 2;
  sun.add(hub);
  group.add(sun);

  const carrier = new THREE.Group();
  const planetMat = makeMat(0x46514d, 0.28, 0.6);
  const planets: THREE.Group[] = [];
  const orbitR = 0.86;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const planet = makeGearMesh(0.32, 9, 0.26, planetMat);
    planet.position.set(Math.cos(a) * orbitR, Math.sin(a) * orbitR, 0);
    carrier.add(planet);
    planets.push(planet);
  }
  group.add(carrier);

  const ringMat = makeMat(0x2440e6, 0.35, 0.35);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.11, 14, 48), ringMat);
  group.add(ring);

  group.rotation.x = -0.35;
  const update = (elapsed: number) => {
    sun.rotation.z = elapsed * 1.1;
    carrier.rotation.z = elapsed * 0.35;
    for (const p of planets) p.rotation.z = -elapsed * 1.4;
  };
  return {group, update};
}

function buildEarthInteriorSpecimen(): AnimatedSpecimen {
  const group = new THREE.Group();
  const phiStart = 0.25 * Math.PI;
  const phiLen = 1.5 * Math.PI;

  const layers: {r: number; color: number; full?: boolean; rough?: number}[] = [
    {r: 0.38, color: 0xf7b93e, full: true, rough: 0.25},
    {r: 0.68, color: 0xf04a0e, rough: 0.35},
    {r: 1.06, color: 0xb33305, rough: 0.55},
    {r: 1.18, color: 0x2b6cb0, rough: 0.4},
  ];
  for (const l of layers) {
    const geo = new THREE.SphereGeometry(l.r, 36, 28, l.full ? 0 : phiStart, l.full ? Math.PI * 2 : phiLen);
    const mat = new THREE.MeshStandardMaterial({
      color: l.color,
      roughness: l.rough ?? 0.45,
      metalness: 0.08,
      side: l.full ? THREE.FrontSide : THREE.DoubleSide,
    });
    group.add(new THREE.Mesh(geo, mat));
  }

  // Cutaway flat cross-section faces so the interior looks solid rather than hollow
  for (const angle of [phiStart, phiStart + phiLen]) {
    const faceGroup = new THREE.Group();
    faceGroup.rotation.y = angle;
    for (const [innerR, outerR, color] of [
      [0.37, 0.68, 0xf26419],
      [0.68, 1.06, 0xc84b24],
      [1.06, 1.18, 0x5c7a67],
    ] as const) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(innerR, outerR, 32, 1, -Math.PI / 2, Math.PI),
        new THREE.MeshStandardMaterial({color, roughness: 0.5, side: THREE.DoubleSide}),
      );
      faceGroup.add(ring);
    }
    group.add(faceGroup);
  }

  // 23.4 deg polar axis
  group.add(cylinderBetween(new THREE.Vector3(0, -1.48, 0), new THREE.Vector3(0, 1.48, 0), 0.025, makeMat(0x101614, 0.4, 0.3)));
  group.rotation.z = -(23.4 * Math.PI) / 180;
  group.rotation.y = -0.35;
  return {group};
}

export function LandingStage3D({activeId, figure, hook}: LandingStage3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [loadingGlb, setLoadingGlb] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const activeIdRef = useRef<HeroSpecimenId>(activeId);
  activeIdRef.current = activeId;

  const sceneRefs = useRef<{
    stagePivot: THREE.Group;
    cache: Map<HeroSpecimenId, AnimatedSpecimen>;
    loader: GLTFLoader;
    renderNow: () => void;
    triggerSwap: () => void;
  } | null>(null);

  const orbitRef = useRef({rotX: 0.12, rotY: 0.35, targetX: 0.12, targetY: 0.35, dragging: false, lastX: 0, lastY: 0});

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, powerPreference: 'high-performance'});
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'landing-stage__canvas';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0.35, 5.3);
    camera.lookAt(0, 0, 0);

    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8dfdb, 0.85);
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(3.5, 4.5, 5);
    const rim = new THREE.DirectionalLight(0xdfe6ff, 0.65);
    rim.position.set(-4, 2, -3);
    scene.add(hemi, key, rim);

    // Bench precision reticle + signal-orange orbital arc underneath the specimen
    const baseGroup = new THREE.Group();
    baseGroup.position.set(0, -1.52, 0);
    const ringMat = new THREE.MeshBasicMaterial({color: 0xc8d2cc, transparent: true, opacity: 0.85, side: THREE.DoubleSide});
    for (const r of [1.15, 1.65]) {
      const rMesh = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.015, 72), ringMat);
      rMesh.rotation.x = -Math.PI / 2;
      baseGroup.add(rMesh);
    }
    const accentArc = new THREE.Mesh(
      new THREE.TorusGeometry(1.78, 0.014, 8, 64, Math.PI * 0.55),
      new THREE.MeshBasicMaterial({color: 0xf04a0e}),
    );
    accentArc.rotation.x = Math.PI / 2;
    baseGroup.add(accentArc);
    scene.add(baseGroup);

    const stagePivot = new THREE.Group();
    scene.add(stagePivot);

    const cache = new Map<HeroSpecimenId, AnimatedSpecimen>();
    const loader = new GLTFLoader();
    let swapScale = 0.88;
    let alive = true;

    const renderNow = () => {
      renderer.render(scene, camera);
    };

    const triggerSwap = () => {
      swapScale = 0.84;
    };

    sceneRefs.current = {stagePivot, cache, loader, renderNow, triggerSwap};

    const resize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderNow();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      if (!alive) return;
      raf = window.requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const orb = orbitRef.current;

      if (!pausedRef.current && !orb.dragging) {
        orb.targetY += dt * 0.34;
      }
      orb.rotX += (orb.targetX - orb.rotX) * 0.12;
      orb.rotY += (orb.targetY - orb.rotY) * 0.12;
      stagePivot.rotation.set(orb.rotX, orb.rotY, 0);

      swapScale += (1 - swapScale) * 0.16;
      stagePivot.scale.setScalar(swapScale);

      if (!pausedRef.current) {
        accentArc.rotation.z = elapsed * 0.25;
        const current = cache.get(activeIdRef.current);
        current?.update?.(elapsed);
      }

      renderer.render(scene, camera);
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      sceneRefs.current = null;
      for (const spec of cache.values()) disposeObject(spec.group);
      cache.clear();
      disposeObject(baseGroup);
      envTex.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  // Swap the active 3D specimen whenever activeId changes
  useEffect(() => {
    const ctx = sceneRefs.current;
    if (!ctx) return;
    let cancelled = false;

    const showSpecimen = (spec: AnimatedSpecimen) => {
      ctx.stagePivot.clear();
      ctx.stagePivot.add(spec.group);
      ctx.triggerSwap();
      ctx.renderNow();
    };

    const existing = ctx.cache.get(activeId);
    if (existing) {
      setLoadingGlb(false);
      showSpecimen(existing);
      return;
    }

    if (activeId === 'dna') {
      const spec = buildDnaSpecimen();
      ctx.cache.set(activeId, spec);
      setLoadingGlb(false);
      showSpecimen(spec);
      return;
    }
    if (activeId === 'water') {
      const spec = buildWaterSpecimen();
      ctx.cache.set(activeId, spec);
      setLoadingGlb(false);
      showSpecimen(spec);
      return;
    }
    if (activeId === 'em-wave') {
      const spec = buildEmWaveSpecimen();
      ctx.cache.set(activeId, spec);
      setLoadingGlb(false);
      showSpecimen(spec);
      return;
    }
    if (activeId === 'planetary-gears') {
      const spec = buildPlanetaryGearsSpecimen();
      ctx.cache.set(activeId, spec);
      setLoadingGlb(false);
      showSpecimen(spec);
      return;
    }
    if (activeId === 'earth-interior') {
      const spec = buildEarthInteriorSpecimen();
      ctx.cache.set(activeId, spec);
      setLoadingGlb(false);
      showSpecimen(spec);
      return;
    }

    // Binary PBR .glb specimens (human-heart, human-brain, human-eye)
    setLoadingGlb(true);
    ctx.loader.load(
      `/models/${activeId}.glb`,
      (gltf) => {
        if (cancelled) {
          disposeObject(gltf.scene);
          return;
        }
        const wrapper = new THREE.Group();
        normalizeModel(gltf.scene, 2.7);
        wrapper.add(gltf.scene);
        const spec: AnimatedSpecimen = {
          group: wrapper,
          update:
            activeId === 'human-heart'
              ? (elapsed) => {
                  const beat = 1 + Math.pow(Math.max(0, Math.sin(elapsed * 3.1)), 6) * 0.028;
                  wrapper.scale.setScalar(beat);
                }
              : undefined,
        };
        ctx.cache.set(activeId, spec);
        setLoadingGlb(false);
        if (activeIdRef.current === activeId) {
          showSpecimen(spec);
        }
      },
      undefined,
      () => {
        if (!cancelled) setLoadingGlb(false);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [activeId]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const orb = orbitRef.current;
    if (!orb.dragging) return;
    const dx = e.clientX - orb.lastX;
    const dy = e.clientY - orb.lastY;
    orb.lastX = e.clientX;
    orb.lastY = e.clientY;
    orb.targetY += dx * 0.0085;
    orb.targetX = Math.max(-0.9, Math.min(0.9, orb.targetX + dy * 0.0065));
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    orbitRef.current.dragging = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      ref={hostRef}
      className="landing-stage"
      role="region"
      aria-label={`Interactive 3D preview of ${figure.title}. Drag to rotate.`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="landing-stage__top">
        <span className="mono landing-stage__plate">
          FIG. {String(figure.number).padStart(2, '0')} · {figure.subject.toUpperCase()}
        </span>
        <button
          type="button"
          className="icon-btn icon-btn--sm landing-stage__pause"
          aria-label={paused ? 'Play rotation' : 'Pause rotation'}
          title={paused ? 'Play rotation' : 'Pause rotation'}
          onClick={() => setPaused((p) => !p)}
        >
          <Icon name={paused ? 'play' : 'pause'} size={15} />
        </button>
      </div>

      {webglFailed && (
        <div className="landing-stage__fallback">
          <Thumb figure={figure} />
        </div>
      )}

      {loadingGlb && !webglFailed && (
        <div className="landing-stage__status mono caption" role="status">
          Loading 3D specimen…
        </div>
      )}

      <div className="landing-stage__hud">
        <div className="landing-stage__copy">
          <strong className="landing-stage__title">{hook}</strong>
          <span className="mono caption">{figure.title} · Drag to orbit</span>
        </div>
        <a href={`#/fig/${figure.id}`} className="btn btn--secondary landing-stage__open">
          Open 3D
          <Icon name="arrowRight" size={16} />
        </a>
      </div>
    </div>
  );
}
