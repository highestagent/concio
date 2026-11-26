import type {Figure} from '../../types';

// Units: spherical coordinates on a unit sphere drawn at R = 1.25 scene units (representing r = 1).
// Physics/ISO convention with +Y as polar axis: polar θ = 42° from +Y, azimuthal φ = 50° from +X toward +Z.
// P = (r sinθ cosφ, r cosθ, r sinθ sinφ).
const script = String.raw`
const R = 1.25;
const theta = 42 * Math.PI / 180;
const phi = 50 * Math.PI / 180;

const dirP = [Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi)];
const dirQ = [Math.cos(phi), 0, Math.sin(phi)];
const P = dirP.map((v) => v * R);
const Q = [P[0], 0, P[2]];

// Translucent unit sphere + equator ring
sphere('UnitSphere', [0, 0, 0], R, 0x9aa3a0, { material: translucent(0x9aa3a0, 0.15) });
ring('EquatorRing', [0, 0, 0], R, [0, 1, 0], 0.012, 0xb7bdba);

// X, Y, Z coordinate axes (+Y up, +Z toward viewer)
arrow('Axis_x', [-1.6, 0, 0], [1.75, 0, 0], 0x5f6a66, 0.016);
arrow('Axis_y', [0, -1.6, 0], [0, 1.75, 0], 0x5f6a66, 0.016);
arrow('Axis_z', [0, 0, -1.6], [0, 0, 1.75], 0x5f6a66, 0.016);

// Radius vector r and point P on sphere
arrow('RadiusVec', [0, 0, 0], P, 0xd9534f, 0.032);
sphere('PointP', P, 0.085, 0xd9534f);

// Vertical and equatorial projection lines
cylinder('Projection_vert', Q, P, 0.018, 0x4fae5c);
cylinder('Projection_eq', [0, 0, 0], Q, 0.018, 0x4fae5c);

// Polar angle θ (from +Y pole) and azimuthal angle φ (in XZ plane from +X)
arc('PolarAngle', [0, 0, 0], [0, 1, 0], dirP, 0.52, 0x3b6fd9);
arc('AzimuthalAngle', [0, 0, 0], [1, 0, 0], dirQ, 0.56, 0xf08c2e);
`;

export const sphericalCoords: Figure = {
  id: 'spherical-coords',
  number: 47,
  title: 'Spherical coordinates',
  subject: 'Math',
  caption: 'Unit sphere · polar · azimuthal angles',
  verified: true,
  cameraOrbit: '28deg 18deg auto',
  script,
  layers: [
    {label: 'Sphere & axes', meshes: ['UnitSphere', 'EquatorRing', 'Axis']},
    {label: 'Angles (θ, φ)', meshes: ['PolarAngle', 'AzimuthalAngle']},
    {label: 'Projections', meshes: ['Projection']},
  ],
  parts: [
    {
      id: 'radius-vector',
      name: 'Radius vector r & point P',
      hint: '(r, θ, φ)',
      meshes: ['RadiusVec', 'PointP'],
      anchor: [0.68, 1.05, 0.72],
      facts: [
        {label: 'Radial distance', value: 'r ≥ 0'},
        {label: 'Cartesian x', value: 'r sinθ cosφ'},
        {label: 'Polar height', value: 'r cosθ'},
      ],
      notes:
        'The radius vector connects the origin to point P at distance r. Its length r is always non-negative and equals the Euclidean norm √(x² + y² + z²).',
    },
    {
      id: 'polar-angle',
      name: 'Polar angle θ',
      hint: 'from +Y',
      meshes: ['PolarAngle'],
      anchor: [0.05, 0.62, 0.25],
      facts: [
        {label: 'Range', value: '0 ≤ θ ≤ π (180°)'},
        {label: 'Shown value', value: '42°'},
        {label: 'Jacobian factor', value: 'sinθ'},
      ],
      notes:
        'The polar angle θ (colatitude) tilts away from the positive polar axis toward the opposite pole. At θ = π/2 the point lies on the equator, and θ never exceeds π.',
    },
    {
      id: 'azimuthal-angle',
      name: 'Azimuthal angle φ',
      hint: 'in XZ plane',
      meshes: ['AzimuthalAngle'],
      anchor: [0.58, -0.32, 0.65],
      facts: [
        {label: 'Range', value: '0 ≤ φ < 2π (360°)'},
        {label: 'Shown value', value: '50°'},
        {label: 'Relation', value: 'tanφ = z / x'},
      ],
      notes:
        'The azimuthal angle φ sweeps around the polar axis inside the equatorial plane, starting from the +X reference ray. Sweeping φ from 0 to 2π traces a full circle of latitude.',
    },
    {
      id: 'projections',
      name: 'Projection lines',
      hint: 'r sin θ',
      meshes: ['Projection'],
      anchor: [0.85, 0.25, 0.75],
      facts: [
        {label: 'Equatorial radius', value: 'ρ = r sinθ'},
        {label: 'Vertical drop', value: 'h = r cosθ'},
        {label: 'Right triangle', value: 'ρ² + h² = r²'},
      ],
      notes:
        'Dropping a vertical segment from P onto the equatorial plane forms a right triangle with the radius vector. The shadow on the equatorial plane has length r sinθ, which then splits into cosφ and sinφ components.',
    },
    {
      id: 'axes',
      name: 'Coordinate axes',
      hint: 'X, Y, Z',
      meshes: ['Axis'],
      anchor: [1.55, -0.05, 0.08],
      facts: [
        {label: 'Polar axis', value: '+Y (θ = 0)'},
        {label: 'Equatorial plane', value: 'XZ (θ = π/2)'},
        {label: 'Azimuthal origin', value: '+X (φ = 0)'},
      ],
      notes:
        'Spherical coordinates relate directly to the orthogonal Cartesian axes. Here the vertical +Y axis serves as the polar reference ray (θ = 0), while the horizontal XZ plane forms the equator.',
    },
    {
      id: 'unit-sphere',
      name: 'Unit sphere',
      hint: 'r = 1',
      meshes: ['UnitSphere', 'EquatorRing'],
      anchor: [-1.18, 0.62, 0.35],
      facts: [
        {label: 'Equation', value: 'x² + y² + z² = r²'},
        {label: 'Surface area', value: '4πr²'},
        {label: 'Volume element', value: 'r² sinθ dr dθ dφ'},
      ],
      notes:
        'Holding the radial coordinate r constant traces a sphere centered at the origin. Every point on the unit sphere has r = 1 and is uniquely located by the two angles θ and φ away from the poles.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the arc measuring the angle tilted away from the polar axis.',
      answer: 'polar-angle',
      explain: 'The blue arc marks the polar angle θ, measured from the vertical +Y pole down toward the radius vector.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the segments that project point P onto the equatorial plane.',
      answer: 'projections',
      explain: 'The green projection lines drop vertically from P and run radially in the equatorial plane with length r sinθ.',
    },
    {
      kind: 'choice',
      prompt: 'For a point at (r, θ, φ) with θ measured from the polar axis, what is its radial projection onto the equatorial plane?',
      options: ['r cosθ', 'r sinθ', 'r tanθ', 'r sinφ'],
      answer: 1,
      explain: 'Because θ is measured from the pole, the side opposite θ in the vertical right triangle has length r sinθ.',
    },
    {
      kind: 'choice',
      prompt: 'Which parameter ranges cover all points of 3D space without double-counting?',
      options: [
        'r ≥ 0, 0 ≤ θ ≤ π, 0 ≤ φ < 2π',
        'r ≥ 0, 0 ≤ θ < 2π, 0 ≤ φ ≤ π',
        'r ≥ 0, −π ≤ θ ≤ π, 0 ≤ φ ≤ π',
        'r ≥ 0, 0 ≤ θ ≤ π/2, 0 ≤ φ < 2π',
      ],
      answer: 0,
      explain: 'θ sweeps 0 to π from north pole to south pole, while φ sweeps a full 2π circle around the equator.',
    },
    {
      kind: 'type',
      prompt: 'Why does the spherical volume element r² sinθ dr dθ dφ vanish near the poles (θ → 0 or π)?',
      answer: 'Near the poles the circles of latitude shrink with radius r sinθ, so an angular step dφ sweeps a smaller arc length.',
      explain: 'Circles of constant θ have radius r sinθ, so an azimuthal sweep dφ covers arc length r sinθ dφ, shrinking to zero at the poles.',
    },
  ],
};
