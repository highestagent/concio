import type {Figure} from '../../types';

// Units: dimensionless hyperbolic paraboloid y = k (x^2 - z^2) with k = 0.55 over x, z ∈ [-1.25, 1.25].
// (In standard z-up notation: z = x^2 - y^2.) Principal curvatures at origin: κ₁ = +2k = +1.1, κ₂ = -2k = -1.1.
// Gaussian curvature K = κ₁κ₂ = -1.21 < 0. Asymptotic rulings: z = x - u and z = v - x.
const script = String.raw`
const L = 1.25, k = 0.55;

function centeredTube(name, pts, rad, color) {
  let cx = 0, cy = 0, cz = 0;
  for (const p of pts) { cx += p[0]; cy += p[1]; cz += p[2]; }
  cx /= pts.length; cy /= pts.length; cz /= pts.length;
  const rel = pts.map((p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
  const m = tube(name, rel, rad, color);
  m.position.set(cx, cy, cz);
  return m;
}

const slices = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2];

// Upward-opening parabolas along x (fixed z = zc)
slices.forEach((zc, idx) => {
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const x = -L + (2 * L * i) / 28;
    pts.push([x, k * (x * x - zc * zc), zc]);
  }
  centeredTube('ParabolaUp_' + (idx + 1), pts, 0.024, 0x3b6fd9);
});

// Downward-opening parabolas along z (fixed x = xc)
slices.forEach((xc, idx) => {
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const z = -L + (2 * L * i) / 28;
    pts.push([xc, k * (xc * xc - z * z), z]);
  }
  centeredTube('ParabolaDown_' + (idx + 1), pts, 0.024, 0x4fae5c);
});

// Doubly-ruled straight lines lying completely on y = k(x - z)(x + z)
let rIdx = 0;
for (const u of [-1.0, 0, 1.0]) {
  const xMin = Math.max(-L, -L + u), xMax = Math.min(L, L + u);
  const p1 = [xMin, k * u * (2 * xMin - u), xMin - u];
  const p2 = [xMax, k * u * (2 * xMax - u), xMax - u];
  bond('RulingLine_' + (++rIdx), p1, p2, 0.022, 0xf08c2e);
}
for (const v of [-1.0, 0, 1.0]) {
  const xMin = Math.max(-L, v - L), xMax = Math.min(L, v + L);
  const p1 = [xMin, k * v * (2 * xMin - v), v - xMin];
  const p2 = [xMax, k * v * (2 * xMax - v), v - xMax];
  bond('RulingLine_' + (++rIdx), p1, p2, 0.022, 0xf08c2e);
}

// Saddle point at origin
sphere('SaddlePoint', [0, 0, 0], 0.1, 0xd9534f);

// Principal curvature axes and surface normal at the origin
arrow('PrincipalAxis_x', [-0.7, 0, 0], [0.7, 0, 0], 0x101614, 0.02);
arrow('PrincipalAxis_z', [0, 0, -0.7], [0, 0, 0.7], 0x101614, 0.02);
arrow('PrincipalAxis_y', [0, 0, 0], [0, 0.95, 0], 0x5f6a66, 0.02);
`;

export const saddleSurface: Figure = {
  id: 'saddle-surface',
  number: 52,
  title: 'Hyperbolic paraboloid',
  subject: 'Math',
  caption: 'Saddle surface · doubly ruled · negative curvature',
  verified: true,
  cameraOrbit: '28deg 22deg auto',
  script,
  layers: [
    {label: 'Parabolic grid', meshes: ['ParabolaUp', 'ParabolaDown']},
    {label: 'Straight rulings', meshes: ['RulingLine']},
    {label: 'Principal axes', meshes: ['PrincipalAxis']},
  ],
  parts: [
    {
      id: 'upward-parabolas',
      name: 'Upward parabolas',
      hint: 'κ₁ > 0 (x-dir)',
      meshes: ['ParabolaUp'],
      anchor: [1.15, 0.72, -1.2],
      facts: [
        {label: 'Cross-section', value: 'y = k(x² − c²)'},
        {label: 'Curvature at (0,0)', value: 'κ₁ = +2k > 0'},
        {label: 'Shape', value: 'concave up'},
      ],
      notes:
        'Slicing the surface parallel to the x direction produces upward-opening parabolas. Along the x axis through the origin, the surface bends upward to a local minimum.',
    },
    {
      id: 'downward-parabolas',
      name: 'Downward parabolas',
      hint: 'κ₂ < 0 (y-dir)',
      meshes: ['ParabolaDown'],
      anchor: [-1.2, -0.72, 1.15],
      facts: [
        {label: 'Cross-section', value: 'y = k(c² − z²)'},
        {label: 'Curvature at (0,0)', value: 'κ₂ = −2k < 0'},
        {label: 'Shape', value: 'concave down'},
      ],
      notes:
        'Slicing perpendicular to the upward curves yields downward-opening parabolas. Along this orthogonal ridge through the origin, the surface reaches a local maximum.',
    },
    {
      id: 'ruling-lines',
      name: 'Straight ruling lines',
      hint: 'doubly ruled',
      meshes: ['RulingLine'],
      anchor: [0.85, 0.05, 0.85],
      facts: [
        {label: 'Factorization', value: 'z = (x − y)(x + y)'},
        {label: 'Families', value: '2 lines per point'},
        {label: 'Use', value: 'shell roofs & cooling towers'},
      ],
      notes:
        'Even though the saddle looks curved everywhere, two distinct straight lines pass through every point while staying completely inside the surface. That makes the hyperbolic paraboloid doubly ruled and straightforward to frame with straight beams.',
    },
    {
      id: 'saddle-point',
      name: 'Saddle point',
      hint: 'K = κ₁κ₂ < 0',
      meshes: ['SaddlePoint'],
      anchor: [-0.22, 0.16, 0.2],
      facts: [
        {label: 'Gradient ∇f', value: '(0, 0)'},
        {label: 'Hessian det', value: 'fₓₓfᵧᵧ − fₓᵧ² < 0'},
        {label: 'Gaussian curvature', value: 'K < 0 (hyperbolic)'},
      ],
      notes:
        'At the origin, all first partial derivatives vanish so the tangent plane is horizontal, yet the point is neither a minimum nor a maximum. Because the principal curvatures have opposite signs, its Gaussian curvature K = κ₁κ₂ is negative.',
    },
    {
      id: 'principal-axes',
      name: 'Principal curvature axes',
      hint: 'min & max κ',
      meshes: ['PrincipalAxis'],
      anchor: [0.05, 0.98, 0.05],
      facts: [
        {label: 'Directions', value: 'orthogonal at 90°'},
        {label: 'Asymptotic angle', value: '±45° bisecting axes'},
      ],
      notes:
        'The black arrows mark the orthogonal principal curvature directions (maximum upward and downward bending) along with the surface normal. The straight ruling lines bisect these principal axes at 45°.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the two families of straight segments that lie completely inside the curved surface.',
      answer: 'ruling-lines',
      explain: 'The orange ruling lines form two families of straight lines embedded inside the saddle because x² − y² factors as (x − y)(x + y).',
    },
    {
      kind: 'tap',
      prompt: 'Tap the critical point where the gradient is zero and curvature flips sign.',
      answer: 'saddle-point',
      explain: 'The red sphere marks the saddle point at the origin, a stationary point that is a minimum along x and a maximum along the perpendicular direction.',
    },
    {
      kind: 'choice',
      prompt: 'What is the sign of the Gaussian curvature K = κ₁κ₂ at a saddle point?',
      options: ['K > 0', 'K = 0', 'K < 0', 'Undefined'],
      answer: 2,
      explain: 'One principal curvature is positive (upward) and the other is negative (downward), so their product K = κ₁κ₂ is negative.',
    },
    {
      kind: 'choice',
      prompt: 'What shape do horizontal level curves z = c (for c ≠ 0) trace on z = x² − y²?',
      options: ['Circles', 'Ellipses', 'Hyperbolas', 'Parabolas'],
      answer: 2,
      explain: 'Setting x² − y² = c ≠ 0 gives standard hyperbolas opening along x for c > 0 and along y for c < 0.',
    },
    {
      kind: 'type',
      prompt: 'Why can a curved hyperbolic paraboloid roof be built entirely out of straight beams?',
      answer: 'Because the surface is doubly ruled: through every point there pass two straight lines that lie completely on the surface.',
      explain: 'Factoring x² − y² = (x − y)(x + y) gives two families of straight lines whose union sweeps out the entire curved surface.',
    },
  ],
};
