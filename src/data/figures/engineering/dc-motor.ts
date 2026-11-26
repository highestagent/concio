import type {Figure} from '../../types';

// Units: schematic cm (1 unit = 1 cm). Stator flux density B ≈ 0.5 T, armature
// current I = 4 A, torque tau = N * I * A * B * sin(theta).
const script = String.raw`
// Stator pole magnets (N at -X, S at +X) with curved inner faces.
box('StatorMagnet_N', [-1.8, 0, 0], [0.65, 1.45, 1.8], 0xd9534f, { roughness: 0.5 });
box('StatorMagnet_S', [1.8, 0, 0], [0.65, 1.45, 1.8], 0x3b6fd9, { roughness: 0.5 });

// Central drive shaft along Z.
cylinder('DriveShaft', [0, 0, -1.55], [0, 0, 1.65], 0.085, 0x7a8581, { metalness: 0.55, roughness: 0.35 });

// Rotating copper armature coil (tilted 15 deg around Z for clear Lorentz torque).
const tilt = 15 * Math.PI / 180;
const rot = (x, y, z) => [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt), z];
const coilCenter = [0, 0, -0.22];
const coilPts = [
  rot(-0.14, 0, 0.95),
  rot(-0.85, 0, 0.72),
  rot(-0.85, 0, -0.78),
  rot(0.85, 0, -0.78),
  rot(0.85, 0, 0.72),
  rot(0.14, 0, 0.95),
].map((p) => new THREE.Vector3(p[0], p[1], p[2]));
addMesh(
  'ArmatureCoil',
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 64, 0.065, 14, false),
  material(0xd97a3a, { metalness: 0.6, roughness: 0.3 }),
  coilCenter
);

// Split-ring commutator (two insulated copper half-rings at z = 0.92).
for (let i = 0; i < 2; i++) {
  const seg = addMesh(
    'Commutator_' + (i + 1),
    new THREE.TorusGeometry(0.24, 0.06, 16, 36, Math.PI * 0.8),
    material(0xe8a838, { metalness: 0.55, roughness: 0.32 }),
    [0, 0, 0.92]
  );
  seg.rotation.z = tilt + i * Math.PI + 0.1 * Math.PI;
}

// Stationary carbon brushes pressing against the commutator.
for (const [i, sx] of [[-1, -1], [1, 1]].entries()) {
  box('CarbonBrush_' + (i + 1), [sx * 0.42, 0, 0.92], [0.24, 0.16, 0.24], 0x2e3432, { roughness: 0.85 });
  cylinder('CarbonBrush_Lead_' + (i + 1), [sx * 0.54, 0, 0.92], [sx * 0.95, 0, 0.92], 0.03, 0x8e9894);
}

// Lorentz force vectors F = I L x B on left (-Y) and right (+Y) coil legs.
const pL = rot(-0.85, 0, -0.22);
const pR = rot(0.85, 0, -0.22);
arrow('LorentzArrow_L', pL, [pL[0], pL[1] - 0.92, pL[2]], 0x4fae5c, 0.042);
arrow('LorentzArrow_R', pR, [pR[0], pR[1] + 0.92, pR[2]], 0x4fae5c, 0.042);
`;

export const dcMotor: Figure = {
  id: 'dc-motor',
  number: 37,
  title: 'DC electric motor',
  subject: 'Engineering',
  caption: 'Brushed DC motor · Lorentz torque',
  verified: true,
  cameraOrbit: '28deg 20deg auto',
  script,
  parts: [
    {
      id: 'stator',
      name: 'Stator pole magnets',
      hint: 'N & S poles',
      meshes: ['StatorMagnet'],
      anchor: [-1.85, 0.85, 0.45],
      facts: [
        {label: 'Field direction', value: 'N → S (+X)'},
        {label: 'Flux density B', value: '0.4 – 0.8 T'},
        {label: 'Role', value: 'stationary magnetic field'},
      ],
      notes:
        'The stator houses permanent magnets (or field windings) that establish a steady magnetic field pointing from the North pole to the South pole across the air gap. Because the stator does not rotate, the field direction stays fixed in space while the rotor turns inside it.',
    },
    {
      id: 'armature',
      name: 'Armature copper coil',
      hint: 'copper loop',
      meshes: ['ArmatureCoil'],
      anchor: [0.35, 0.48, -0.95],
      facts: [
        {label: 'Conductor', value: 'annealed copper'},
        {label: 'Typical current', value: '2 – 5 A'},
        {label: 'Torque law', value: 'τ = N·I·A·B·sinθ'},
      ],
      notes:
        'Current flows through the copper armature loop in opposite directions along its left and right sides. In the stator field, those opposite currents experience equal and opposite forces that form a couple, turning the rotor around the shaft axis.',
    },
    {
      id: 'commutator',
      name: 'Split-ring commutator',
      hint: '2 half-rings',
      meshes: ['Commutator'],
      anchor: [-0.45, 0.46, 0.98],
      facts: [
        {label: 'Segments', value: '2 copper half-rings'},
        {label: 'Switch timing', value: 'every 180°'},
        {label: 'Function', value: 'mechanical rectifier'},
      ],
      notes:
        'The split-ring commutator consists of two insulated copper half-cylinders rotating with the shaft. Every half-turn, as the coil crosses the vertical neutral plane, the segments swap which brush they touch—reversing coil current so torque always pushes in the same rotational direction.',
    },
    {
      id: 'brushes',
      name: 'Carbon brushes',
      hint: 'slide contact',
      meshes: ['CarbonBrush'],
      anchor: [0.92, -0.18, 0.98],
      facts: [
        {label: 'Material', value: 'graphite-copper'},
        {label: 'Contact type', value: 'spring-loaded sliding'},
        {label: 'Connection', value: 'DC power supply'},
      ],
      notes:
        'Stationary carbon-graphite brushes press lightly against the spinning commutator to deliver DC current from the external supply without tangling wires. Graphite conducts electricity well while self-lubricating to limit wear against copper.',
    },
    {
      id: 'shaft',
      name: 'Central drive shaft',
      hint: 'torque output',
      meshes: ['DriveShaft'],
      anchor: [0.05, -0.52, 1.55],
      facts: [
        {label: 'Material', value: 'hardened steel'},
        {label: 'Output power', value: 'P = τ · ω'},
        {label: 'Axis', value: 'central rotation'},
      ],
      notes:
        'The steel drive shaft supports the armature and commutator on low-friction bearings and transmits mechanical torque to the external load. Mechanical power delivered equals shaft torque times angular velocity (P = τω).',
    },
    {
      id: 'lorentz-force',
      name: 'Lorentz force vectors',
      hint: 'F = I·L × B',
      meshes: ['LorentzArrow'],
      anchor: [1.05, 0.88, -0.22],
      facts: [
        {label: 'Force law', value: 'F = I·(L × B)'},
        {label: 'Left side', value: 'downward (−Y)'},
        {label: 'Right side', value: 'upward (+Y)'},
      ],
      notes:
        'By the right-hand rule for F = I(L × B), current flowing forward on the right leg in a +X magnetic field feels an upward force, while return current on the left leg feels a downward force. Together they produce continuous clockwise torque when viewed from the front.',
    },
  ],
  layers: [
    {label: 'Stator magnets', meshes: ['StatorMagnet']},
    {label: 'Armature & commutator', meshes: ['ArmatureCoil', 'Commutator', 'DriveShaft']},
    {label: 'Brushes & forces', meshes: ['CarbonBrush', 'LorentzArrow']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the rotating switch that reverses current in the coil every half-turn.',
      answer: 'commutator',
      explain: 'The split-ring commutator swaps brush contacts every 180°, keeping the torque direction constant.',
    },
    {
      kind: 'choice',
      prompt: 'What happens to a simple DC motor loop if the commutator is replaced by unbroken slip rings?',
      options: [
        'It spins twice as fast',
        'It oscillates back and forth instead of spinning continuously',
        'It draws zero current',
        'The magnetic poles flip automatically',
      ],
      answer: 1,
      explain: 'Without current reversal every 180°, the Lorentz force reverses its torque direction past vertical and rocks the coil back.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the stationary sliding contacts that feed DC current into the rotor.',
      answer: 'brushes',
      explain: 'Carbon brushes slide on the commutator segments to conduct current from the fixed supply into the rotating armature.',
    },
    {
      kind: 'choice',
      prompt: 'Which physical law determines the direction of the force on each side of the current-carrying coil?',
      options: [
        'Ohm’s law (V = I·R)',
        'Lorentz force law (F = I·L × B)',
        'Hooke’s law (F = −k·x)',
        'Bernoulli’s principle',
      ],
      answer: 1,
      explain: 'The magnetic Lorentz force F = I(L × B) acts perpendicular to both the current direction and the stator magnetic field.',
    },
    {
      kind: 'type',
      prompt: 'Why must the armature current reverse every half-revolution for continuous rotation?',
      answer: 'As the coil passes vertical, each side moves to the opposite magnetic pole direction, so reversing the current keeps the Lorentz force pushing in the same rotational sense.',
      explain: 'Swapping current direction every 180° cancels the sign flip of the lever arm, maintaining unidirectional torque.',
    },
  ],
};
