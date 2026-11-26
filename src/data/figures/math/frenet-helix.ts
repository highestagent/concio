import type {Figure} from '../../types';

// Units: right-handed circular helix around +Y axis: r(t) = (R cos t, b t, -R sin t), R = 1.0, b = 0.28.
// At t0 = -0.35: curvature κ = R / (R^2 + b^2) ≈ 0.927, radius of curvature ρ = 1/κ ≈ 1.078, torsion τ = b / (R^2 + b^2) ≈ 0.260.
const script = String.raw`
const R = 1.0, b = 0.28;
const v = Math.sqrt(R * R + b * b);

function centeredTube(name, pts, rad, color) {
  let cx = 0, cy = 0, cz = 0;
  for (const p of pts) { cx += p[0]; cy += p[1]; cz += p[2]; }
  cx /= pts.length; cy /= pts.length; cz /= pts.length;
  const rel = pts.map((p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
  const m = tube(name, rel, rad, color);
  m.position.set(cx, cy, cz);
  return m;
}

// Smooth circular helix spanning t in [-4.8, 4.8]
const helixPts = [];
for (let i = 0; i <= 140; i++) {
  const t = -4.8 + (9.6 * i) / 140;
  helixPts.push([R * Math.cos(t), b * t, -R * Math.sin(t)]);
}
centeredTube('HelixCurve', helixPts, 0.04, 0x46514d);

// Central helix axis (+Y) so normal N clearly points perpendicular to the axis
cylinder('HelixAxis', [0, -1.5, 0], [0, 1.5, 0], 0.012, 0xb7bdba);

// Sample point P at t0 = -0.35 (front-right facing +Z)
const t0 = -0.35;
const P = [R * Math.cos(t0), b * t0, -R * Math.sin(t0)];
sphere('CurvePoint', P, 0.085, 0x101614);

// Frenet-Serret orthonormal basis (T, N, B)
const T = [(-R * Math.sin(t0)) / v, b / v, (-R * Math.cos(t0)) / v];
const N = [-Math.cos(t0), 0, Math.sin(t0)];
const B = [(b * Math.sin(t0)) / v, R / v, (b * Math.cos(t0)) / v];
const tip = (vec, len) => [P[0] + vec[0] * len, P[1] + vec[1] * len, P[2] + vec[2] * len];

arrow('TangentVec', P, tip(T, 0.95), 0x3b6fd9, 0.032);
arrow('NormalVec', P, tip(N, 0.95), 0xd9534f, 0.032);
arrow('BinormalVec', P, tip(B, 0.95), 0x4fae5c, 0.032);

// Osculating circle in the T-N plane (normal = B), radius ρ = (R^2 + b^2)/R
const rho = (R * R + b * b) / R;
const C = [P[0] + N[0] * rho, P[1] + N[1] * rho, P[2] + N[2] * rho];
ring('OsculatingCircle', C, rho, B, 0.018, 0xf08c2e);
`;

export const frenetHelix: Figure = {
  id: 'frenet-helix',
  number: 51,
  title: 'Helix & Frenet–Serret frame',
  subject: 'Math',
  caption: 'Helix · Frenet frame · osculating circle',
  verified: true,
  cameraOrbit: '24deg 18deg auto',
  script,
  layers: [
    {label: 'Helix & axis', meshes: ['HelixCurve', 'HelixAxis']},
    {label: 'Frenet frame (T, N, B)', meshes: ['TangentVec', 'NormalVec', 'BinormalVec']},
    {label: 'Osculating circle', meshes: ['OsculatingCircle']},
  ],
  parts: [
    {
      id: 'helix',
      name: 'Circular helix',
      hint: 'κ, τ constant',
      meshes: ['HelixCurve', 'HelixAxis'],
      anchor: [-0.95, 1.05, 0.2],
      facts: [
        {label: 'Parametrization', value: '(R cos t, bt, −R sin t)'},
        {label: 'Curvature κ', value: 'R / (R² + b²) ≈ 0.93'},
        {label: 'Torsion τ', value: 'b / (R² + b²) ≈ 0.26'},
      ],
      notes:
        'A circular helix winds around a central axis at a constant radius and constant slope. Because both its curvature κ and torsion τ are nonzero constants, it serves as the classic benchmark for 3D space curves.',
    },
    {
      id: 'curve-point',
      name: 'Point on curve',
      hint: 'P = r(t₀)',
      meshes: ['CurvePoint'],
      anchor: [1.14, -0.1, 0.45],
      facts: [
        {label: 'Position', value: 'P = r(t₀)'},
        {label: 'Osculating plane', value: 'span{T, N}'},
      ],
      notes:
        'At any regular point P along the curve, the Frenet–Serret frame attaches a right-handed orthonormal triad of unit vectors (T, N, B) that moves and turns with the curve.',
    },
    {
      id: 'tangent',
      name: 'Unit tangent T',
      hint: 'dr/ds',
      meshes: ['TangentVec'],
      anchor: [1.32, 0.26, -0.45],
      facts: [
        {label: 'Definition', value: 'T = r′(t) / ‖r′(t)‖'},
        {label: 'Derivative', value: 'dT/ds = κ N'},
      ],
      notes:
        'The unit tangent vector T points straight along the curve’s instantaneous direction of travel. Differentiating T with respect to arc length s measures how fast the curve bends, pointing along N with magnitude κ.',
    },
    {
      id: 'normal',
      name: 'Principal normal N',
      hint: 'toward axis',
      meshes: ['NormalVec'],
      anchor: [0.35, -0.1, 0.15],
      facts: [
        {label: 'Definition', value: 'N = T′(t) / ‖T′(t)‖'},
        {label: 'Direction', value: 'horizontal to axis'},
        {label: 'Derivative', value: 'dN/ds = −κT + τB'},
      ],
      notes:
        'The principal unit normal N points in the direction the tangent turns, which for a circular helix is horizontally inward toward the central axis. It always lies perpendicular to T.',
    },
    {
      id: 'binormal',
      name: 'Binormal vector B',
      hint: 'T × N',
      meshes: ['BinormalVec'],
      anchor: [0.85, 0.72, 0.58],
      facts: [
        {label: 'Definition', value: 'B = T × N'},
        {label: 'Derivative', value: 'dB/ds = −τ N'},
        {label: 'Role', value: 'osculating normal'},
      ],
      notes:
        'The binormal B = T × N completes the right-handed orthonormal frame and is perpendicular to the osculating plane. Its rate of change with arc length defines the curve’s torsion τ, measuring how quickly the curve twists out of its plane.',
    },
    {
      id: 'osculating-circle',
      name: 'Osculating circle',
      hint: 'radius ρ = 1/κ',
      meshes: ['OsculatingCircle'],
      anchor: [-0.95, -0.35, 0.45],
      facts: [
        {label: 'Radius ρ', value: '1/κ = R + b²/R ≈ 1.08'},
        {label: 'Plane', value: 'normal to B'},
      ],
      notes:
        'The osculating circle lies in the plane of T and N and shares the same position, tangent, and curvature as the helix at point P. Notice its radius ρ = 1.08 is slightly larger than the helix cylinder radius R = 1.0 because the helix tilts upward.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the unit vector that always points horizontally toward the central axis of the helix.',
      answer: 'normal',
      explain: 'The red principal normal vector N = T′/‖T′‖ points horizontally inward toward the helix axis.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the circle that shares the exact tangent and curvature of the helix at point P.',
      answer: 'osculating-circle',
      explain: 'The orange osculating circle sits in the T–N plane with radius ρ = 1/κ, matching the curve up to second order.',
    },
    {
      kind: 'choice',
      prompt: 'How is the binormal vector B defined from T and N?',
      options: ['B = T + N', 'B = T × N', 'B = N · T', 'B = dT/ds'],
      answer: 1,
      explain: 'B = T × N forms a right-handed orthonormal triad with T and N and acts as the normal vector to the osculating plane.',
    },
    {
      kind: 'choice',
      prompt: 'Which quantity measures how quickly the osculating plane tilts as you move along the curve?',
      options: ['Speed ‖r′(t)‖', 'Curvature κ', 'Torsion τ', 'Arc length s'],
      answer: 2,
      explain: 'Torsion τ appears in dB/ds = −τ N and measures how fast the curve twists out of its instantaneous osculating plane.',
    },
    {
      kind: 'type',
      prompt: 'Why is the osculating circle radius ρ = R + b²/R larger than the helix cylinder radius R?',
      answer: 'Because the helix climbs vertically with pitch slope b, flattening its path in 3D space so it curves more gently than a flat circle of radius R.',
      explain: 'Tilting upward along the cylinder stretches out the path; when b = 0 (a flat circle), ρ reduces to R.',
    },
  ],
};
