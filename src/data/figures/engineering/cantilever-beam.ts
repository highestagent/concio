import type {Figure} from '../../types';

// Units: schematic meters (span L = 3.2 m, I-section depth h = 0.80 m, flange width b = 0.56 m).
// Euler-Bernoulli deflection profile under downward tip load P: top flange in tension (blue),
// bottom flange in compression (red), neutral axis at y = 0 (zero bending stress).
const script = String.raw`
const L = 3.2, N = 16, DX = L / N;
const sag = (u) => -0.14 * (3 * u * u - u * u * u);
const slope = (u) => (-0.14 * (6 * u - 3 * u * u)) / L;

// Fixed wall anchor support at x = -1.6.
box('WallSupport', [-1.92, 0, 0], [0.64, 2.15, 1.35], 0x5f6a66, { roughness: 0.75 });
box('WallSupport_Plate', [-1.58, 0, 0], [0.06, 1.15, 0.85], 0x3d4643, { metalness: 0.4 });
for (const [y, z] of [[0.44, 0.3], [0.44, -0.3], [-0.44, 0.3], [-0.44, -0.3]]) {
  cylinder('WallSupport_Bolt_' + y + '_' + z, [-1.62, y, z], [-1.52, y, z], 0.045, 0x8e9894, { metalness: 0.6 });
}

// Curved deflected I-beam segments: Top flange (tension), Bottom flange (compression), Web & Neutral axis.
for (let i = 0; i < N; i++) {
  const xm = -1.6 + (i + 0.5) * DX;
  const u = (xm + 1.6) / L;
  const ym = sag(u), ang = Math.atan(slope(u));
  const nx = -Math.sin(ang), ny = Math.cos(ang);

  const top = box('TopFlange_' + i, [xm + nx * 0.35, ym + ny * 0.35, 0], [DX * 1.06, 0.1, 0.56], 0x3b6fd9, { roughness: 0.42 });
  top.rotation.z = ang;

  const bot = box('BottomFlange_' + i, [xm - nx * 0.35, ym - ny * 0.35, 0], [DX * 1.06, 0.1, 0.56], 0xd9534f, { roughness: 0.42 });
  bot.rotation.z = ang;

  const web = box('BeamWeb_' + i, [xm, ym, 0], [DX * 1.05, 0.6, 0.09], 0x7a8581, { metalness: 0.35, roughness: 0.45 });
  web.rotation.z = ang;

  if (i % 2 === 0) {
    const na = box('NeutralAxis_' + i, [xm, ym, 0], [DX * 0.8, 0.025, 0.66], 0xf0ad4e, { material: translucent(0xf0ad4e, 0.55) });
    na.rotation.z = ang;
  }
}

// Tip point load P (downward at free end x = +1.55).
const tipY = sag(1) + 0.42;
arrow('TipLoad', [1.55, tipY + 0.82, 0], [1.55, tipY, 0], 0xf0ad4e, 0.046);

// Wall upward shear reaction R = P and resisting bending moment M_0 = P*L.
arrow('ReactionForce', [-1.42, -1.18, 0], [-1.42, -0.44, 0], 0x4fae5c, 0.044);
const mArc = addMesh('MomentArc', new THREE.TorusGeometry(0.46, 0.025, 10, 40, Math.PI * 1.15),
  material(0x4fae5c), [-1.42, 0.05, 0.48]);
mArc.rotation.z = Math.PI * 0.42;
const mTip = addMesh('MomentArc_Head', new THREE.ConeGeometry(0.068, 0.16, 18), material(0x4fae5c), [-1.32, -0.39, 0.48]);
mTip.rotation.z = -Math.PI * 0.42;
`;

export const cantileverBeam: Figure = {
  id: 'cantilever-beam',
  number: 42,
  title: 'Cantilever I-beam',
  subject: 'Engineering',
  caption: 'Cantilever I-beam · bending & shear',
  verified: true,
  cameraOrbit: '24deg 16deg auto',
  script,
  parts: [
    {
      id: 'wall-support',
      name: 'Fixed wall support',
      hint: 'clamped x = 0',
      meshes: ['WallSupport'],
      facts: [
        {label: 'Boundary condition', value: 'w = 0, dw/dx = 0'},
        {label: 'DOFs restrained', value: 'X, Y, and rotation θ'},
        {label: 'Peak moment', value: 'M_max = P·L at wall'},
      ],
      notes:
        'A cantilevered support clamps the beam rigidly into the wall, preventing both vertical displacement and slope rotation at x = 0. Because the bending moment builds linearly from zero at the tip to P·L at the root, the wall joint carries the highest stress.',
    },
    {
      id: 'top-flange',
      name: 'Top flange (tension)',
      hint: 'tension σ > 0',
      meshes: ['TopFlange'],
      anchor: [0, 0.34, 0.28],
      facts: [
        {label: 'Stress state', value: 'axial tension (+σ)'},
        {label: 'Formula', value: 'σ = M·y / I'},
        {label: 'Role', value: 'resists bending moment'},
      ],
      notes:
        'As the downward tip load bends the cantilever convex-upward, the top flange stretches along its length and enters uniaxial tension. Placing wide flanges far from the centerline maximizes the second moment of area I for a given mass.',
    },
    {
      id: 'bottom-flange',
      name: 'Bottom flange (compression)',
      hint: 'compression',
      meshes: ['BottomFlange'],
      anchor: [0, -0.45, 0.28],
      facts: [
        {label: 'Stress state', value: 'axial compression (−σ)'},
        {label: 'Peak magnitude', value: 'at x = 0 (root)'},
        {label: 'Buckling mode', value: 'lateral-torsional'},
      ],
      notes:
        'Below the neutral axis, fibers shorten under downward curvature, placing the bottom flange in compression. Near the wall where compressive stress peaks, engineers check both yielding and local flange buckling.',
    },
    {
      id: 'web-neutral',
      name: 'Central web & neutral axis',
      hint: 'shear & σ = 0',
      meshes: ['BeamWeb', 'NeutralAxis'],
      anchor: [0.4, -0.05, 0.34],
      facts: [
        {label: 'Neutral axis', value: 'σ_x = 0 (centroid)'},
        {label: 'Web function', value: 'carries vertical shear V'},
        {label: 'Shear stress', value: 'peaks at neutral axis'},
      ],
      notes:
        'At the centroidal neutral axis (amber ribbon), bending normal stress passes through zero as tension transitions to compression. The thin vertical web connects the two flanges and carries nearly all of the vertical shear force V = P.',
    },
    {
      id: 'tip-load',
      name: 'Tip point load',
      hint: 'load P at L',
      meshes: ['TipLoad'],
      facts: [
        {label: 'Tip deflection', value: 'δ = P·L³ / (3·E·I)'},
        {label: 'Tip slope', value: 'θ = P·L² / (2·E·I)'},
        {label: 'Shear along span', value: 'constant V = P'},
      ],
      notes:
        'A downward concentrated load P at the free tip produces a cubic deflection curve δ proportional to L³. Doubling the overhang length therefore increases tip deflection eightfold unless depth or stiffness E·I is raised.',
    },
    {
      id: 'wall-reactions',
      name: 'Wall shear & bending moment',
      hint: 'R = P, M = PL',
      meshes: ['ReactionForce', 'MomentArc'],
      facts: [
        {label: 'Shear reaction', value: 'R_y = P upward'},
        {label: 'Moment reaction', value: 'M_0 = P·L (CCW)'},
        {label: 'Equilibrium', value: 'ΣF_y = 0, ΣM = 0'},
      ],
      notes:
        'Static equilibrium requires the wall to supply both an upward shear force R_y = P and a counterclockwise resisting moment M_0 = P·L. Without the resisting moment from anchor bolts, a single pin at the wall could not hold the cantilever up.',
    },
  ],
  layers: [
    {label: 'Support & force vectors', meshes: ['WallSupport', 'TipLoad', 'ReactionForce', 'MomentArc']},
    {label: 'Flanges (tension & comp.)', meshes: ['TopFlange', 'BottomFlange']},
    {label: 'Web & neutral axis', meshes: ['BeamWeb', 'NeutralAxis']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the flange that stretches in axial tension under the downward tip load.',
      answer: 'top-flange',
      explain: 'Downward bending makes the top surface convex, stretching the top flange in tension.',
    },
    {
      kind: 'choice',
      prompt: 'Where along a cantilever beam with an end load P is the bending moment largest?',
      options: [
        'At the free tip (x = L)',
        'At midspan (x = L / 2)',
        'At the fixed wall support (x = 0)',
        'Uniformly zero everywhere',
      ],
      answer: 2,
      explain: 'Bending moment M(x) = P·(L − x) grows linearly from 0 at the tip to P·L at the fixed wall.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the part containing the plane where bending normal stress equals zero.',
      answer: 'web-neutral',
      explain: 'Bending normal stress σ = −M·y/I vanishes along the neutral axis at y = 0, while the web resists shear.',
    },
    {
      kind: 'choice',
      prompt: 'If the length L of a cantilever beam is doubled while P, E, and I stay fixed, how does tip deflection change?',
      options: ['Doubles (2×)', 'Quadruples (4×)', 'Increases 8×', 'Increases 16×'],
      answer: 2,
      explain: 'Tip deflection δ = P·L³/(3·E·I) scales with the cube of length, so 2³ = 8×.',
    },
    {
      kind: 'type',
      prompt: 'Why is an I-beam cross-section much stiffer in bending than a solid square bar of the same mass?',
      answer: 'An I-beam places most of its area in the top and bottom flanges far from the neutral axis, greatly increasing the area moment of inertia I.',
      explain: 'Because I integrates y² dA, moving material away from the neutral axis boosts bending stiffness and strength per unit weight.',
    },
  ],
};
