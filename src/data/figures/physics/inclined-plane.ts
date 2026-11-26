import type {Figure} from '../../types';

// Units: schematic spatial scale; ramp slope θ = 30°, force vectors scaled to mg = 1.5 units.
// Normal force N = mg cos 30° ≈ 0.866 mg (1.30 units); down-ramp gravity component mg sin 30° = 0.5 mg (0.75 units);
// static friction opposing slip f_s = mg sin 30° = 0.5 mg (0.75 units).
const script = String.raw`
const THETA = (30 * Math.PI) / 180;
const C = Math.cos(THETA), S = Math.sin(THETA); // 0.8660, 0.5

// Ramp wedge apparatus: horizontal base, vertical support, and 30° tilted deck passing through [0, 0, 0].
box('RampWedge_base', [0.0, -0.96, 0], [3.26, 0.12, 1.3], 0x8e9894);
box('RampWedge_post', [-1.55, 0.0, 0], [0.14, 1.82, 1.3], 0x8e9894);
const deck = box('RampWedge_deck', [-0.052 * S, -0.052 * C, 0], [3.62, 0.104, 1.3], 0x7a8581);
deck.rotation.z = -THETA;

// Sliding block resting on ramp at origin; center lies 0.22 above ramp surface along normal (S, C, 0).
const B = [0.22 * S, 0.22 * C, 0];
const block = box('SlidingBlock', B, [0.64, 0.44, 0.64], 0x3d4643);
block.rotation.z = -THETA;

const nDir = [S, C, 0];
const tDown = [C, -S, 0];
const tUp = [-C, S, 0];

arrow('WeightVector', B, [B[0], B[1] - 1.5, 0], 0xd9534f, 0.036);
arrow('NormalForce', B, along(B, nDir, 1.3), 0x3b6fd9, 0.036);
arrow('ParallelComponent', B, along(B, tDown, 0.75), 0xf0ad4e, 0.032);
arrow('FrictionForce', [0, 0.03, 0], along([0, 0.03, 0], tUp, 0.75), 0x4fae5c, 0.034);

// Slope angle θ = 30° arc at bottom-right front edge [1.559, -0.9, 0.66].
arc('SlopeAngle', [1.559, -0.9, 0.66], [-1, 0, 0], tUp, 0.62, 0x101614);
const midAng = (15 * Math.PI) / 180;
sphere('SlopeAngle_dot', [1.559 - 0.62 * Math.cos(midAng), -0.9 + 0.62 * Math.sin(midAng), 0.66], 0.04, 0x101614);
`;

export const inclinedPlane: Figure = {
  id: 'inclined-plane',
  number: 23,
  title: 'Inclined plane forces',
  subject: 'Physics',
  caption: 'Free-body diagram · θ = 30° ramp',
  verified: true,
  script,
  cameraOrbit: '18deg 16deg auto',
  parts: [
    {
      id: 'ramp-wedge',
      name: 'Inclined ramp',
      hint: 'θ = 30°',
      meshes: ['RampWedge'],
      anchor: [-1.45, 0.92, 0.55],
      facts: [
        {label: 'Incline angle θ', value: '30°'},
        {label: 'sin 30°', value: '0.500'},
        {label: 'cos 30°', value: '0.866'},
      ],
      notes:
        'An inclined plane splits gravity into two orthogonal components aligned with the ramp: one pressing the block into the surface and one pulling it down the slope. Tilting the coordinate axes along the ramp simplifies Newton’s second law.',
    },
    {
      id: 'sliding-block',
      name: 'Block (mass m)',
      hint: 'mass m',
      meshes: ['SlidingBlock'],
      anchor: [0.05, 0.42, 0.34],
      facts: [
        {label: 'Equilibrium test', value: 'tan θ ≤ μ_s'},
        {label: 'Acceleration (no f)', value: 'a = g sin θ'},
      ],
      notes:
        'The block experiences gravity downward and contact forces (normal force and friction) from the ramp surface. If static friction balances mg sin θ, the block stays at rest; otherwise it accelerates down-ramp.',
    },
    {
      id: 'weight-mg',
      name: 'Weight vector (mg)',
      hint: 'mg · down',
      meshes: ['WeightVector'],
      anchor: [0.16, -1.2, 0.06],
      facts: [
        {label: 'Direction', value: 'straight down (−y)'},
        {label: 'Magnitude', value: 'mg (g ≈ 9.81 m/s²)'},
      ],
      notes:
        'Earth’s gravitational pull acts vertically downward toward Earth’s center regardless of the ramp angle. Its magnitude is mg, which serves as the hypotenuse when decomposed parallel and perpendicular to the slope.',
    },
    {
      id: 'normal-force',
      name: 'Normal force (N)',
      hint: 'N = mg cos θ',
      meshes: ['NormalForce'],
      anchor: [0.78, 1.28, 0.06],
      facts: [
        {label: 'Direction', value: '⊥ to ramp surface'},
        {label: 'Magnitude', value: 'N = mg cos θ'},
      ],
      notes:
        'The normal force is the perpendicular contact push exerted by the ramp to prevent the block from sinking through it. With no acceleration perpendicular to the slope, N balances the perpendicular component mg cos θ.',
    },
    {
      id: 'parallel-component',
      name: 'Parallel gravity (mg sin θ)',
      hint: 'mg sin θ',
      meshes: ['ParallelComponent'],
      anchor: [0.82, -0.18, 0.08],
      facts: [
        {label: 'Direction', value: 'down the ramp'},
        {label: 'At θ = 30°', value: '0.50 mg'},
      ],
      notes:
        'The component of weight parallel to the incline, mg sin θ, pulls the block down the slope. As the ramp gets steeper (θ increases toward 90°), mg sin θ grows toward full weight mg while normal force N shrinks toward zero.',
    },
    {
      id: 'friction-force',
      name: 'Friction vector (f)',
      hint: 'f ≤ μN',
      meshes: ['FrictionForce'],
      anchor: [-0.62, 0.44, 0.08],
      facts: [
        {label: 'Direction', value: 'opposes slip (up)'},
        {label: 'Static limit', value: 'f_s,max = μ_s N'},
        {label: 'Kinetic friction', value: 'f_k = μ_k N'},
      ],
      notes:
        'Friction acts along the contact interface opposing the tendency to slide downward. Static friction matches mg sin θ up to its maximum μ_s N; once sliding begins, kinetic friction opposes motion with magnitude μ_k N.',
    },
    {
      id: 'slope-angle',
      name: 'Slope angle (θ)',
      hint: '30° incline',
      meshes: ['SlopeAngle'],
      anchor: [0.92, -0.72, 0.68],
      facts: [
        {label: 'Critical slip angle', value: 'θ_c = arctan(μ_s)'},
        {label: 'Geometry', value: 'equals angle of mg to ⊥'},
      ],
      notes:
        'The ramp angle θ above the horizontal equals the angle between the vertical weight vector mg and the line perpendicular to the ramp. At the tipping point where sliding begins, tan θ equals the coefficient of static friction μ_s.',
    },
  ],
  layers: [
    {label: 'Gravity & component', meshes: ['WeightVector', 'ParallelComponent']},
    {label: 'Surface forces (N, f)', meshes: ['NormalForce', 'FrictionForce']},
    {label: 'Ramp & angle', meshes: ['RampWedge', 'SlopeAngle']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the contact force that acts perpendicular to the ramp surface.',
      answer: 'normal-force',
      explain:
        'The blue normal force N acts perpendicular to the ramp, balancing the mg cos θ component of weight.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the component of gravitational force responsible for pulling the block down the slope.',
      answer: 'parallel-component',
      explain:
        'The amber vector mg sin θ is the projection of weight parallel to the ramp that drives down-slope acceleration.',
    },
    {
      kind: 'choice',
      prompt: 'What is the normal force N on a 10 kg block resting on a 30° frictionless ramp (g = 9.8 m/s²)?',
      options: ['49 N', '85 N (mg cos 30°)', '98 N', '113 N'],
      answer: 1,
      explain:
        'N = mg cos 30° = 10 × 9.8 × 0.866 ≈ 85 N, smaller than full weight 98 N because the ramp supports only the perpendicular component.',
    },
    {
      kind: 'choice',
      prompt: 'At what incline angle θ does a block just begin to slide when static friction coefficient is μ_s?',
      options: ['sin θ = μ_s', 'cos θ = μ_s', 'tan θ = μ_s', 'θ = 45° always'],
      answer: 2,
      explain:
        'Sliding starts when mg sin θ = μ_s N = μ_s mg cos θ, which simplifies (independent of mass m and g) to tan θ = μ_s.',
    },
    {
      kind: 'type',
      prompt: 'Why does friction decrease as a ramp is tilted steeper, even for the same block and surfaces?',
      answer:
        'As θ increases, normal force N = mg cos θ decreases, so the maximum static or kinetic friction f = μN decreases while mg sin θ increases.',
      explain:
        'Friction scales with normal force N = mg cos θ; tilting the ramp steeper reduces how hard the block presses against the surface.',
    },
  ],
};
