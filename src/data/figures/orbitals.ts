import type {Figure} from '../types';

// Schematic shapes, arbitrary units. Solid and faint lobes show opposite phase.
const script = String.raw`
sphere('Nucleus', [0, 0, 0], 0.11, 0x3d4643);
sphere('Orbital2s', [0, 0, 0], 1.05, 0x9aa3a0, { material: translucent(0x9aa3a0, 0.1) });

const P = [
  ['Px', [1, 0, 0], 0x3b6fd9],
  ['Py', [0, 1, 0], 0x4fae5c],
  ['Pz', [0, 0, 1], 0xd9534f],
];
for (const [name, axis, color] of P) {
  const out = (k) => axis.map((v) => v * k);
  lobe(name + '_plus', out(0.78), axis, 1.35, 0.78, color, 0.85);
  lobe(name + '_minus', out(-0.78), axis.map((v) => -v), 1.35, 0.78, color, 0.32);
}

arrow('Axis_x', [-2.1, 0, 0], [2.3, 0, 0], 0x5f6a66, 0.012);
arrow('Axis_y', [0, -2.1, 0], [0, 2.3, 0], 0x5f6a66, 0.012);
arrow('Axis_z', [0, 0, -2.1], [0, 0, 2.3], 0x5f6a66, 0.012);

// Nodal plane of the 2p (y) orbital: the horizontal xz plane.
disc('NodalPlane', [0, 0, 0], 1.7, [0, 1, 0], 0x101614, 0.1);
`;

export const orbitals: Figure = {
  id: 'orbitals',
  number: 6,
  title: 'Atomic orbitals: s and p',
  subject: 'Chemistry',
  caption: '2s and 2p orbitals · schematic shapes',
  verified: true,
  script,
  questions: [
    {
      "kind": "tap",
      "prompt": "Tap the spherical orbital.",
      "answer": "s",
      "explain": "The 2s orbital. s orbitals are spherical: the electron is equally likely in every direction."
    },
    {
      "kind": "choice",
      "prompt": "How many electrons can one p orbital hold?",
      "options": [
        "1",
        "2",
        "3",
        "6"
      ],
      "answer": 1,
      "explain": "Two, with opposite spins. The three p orbitals of a shell hold six together."
    },
    {
      "kind": "tap",
      "prompt": "Tap the orbital that lies along the z axis.",
      "answer": "pz",
      "explain": "The red 2p orbital lies along z, at right angles to the x and y orbitals."
    },
    {
      "kind": "choice",
      "prompt": "What is the probability of finding the electron on a nodal plane?",
      "options": [
        "0",
        "0.5",
        "1",
        "It depends on the axis"
      ],
      "answer": 0,
      "explain": "Zero. A nodal plane is exactly where the orbital's probability density drops to nothing."
    },
    {
      "kind": "type",
      "prompt": "How do the three 2p orbitals differ from each other?",
      "answer": "Only in orientation: they have the same dumbbell shape and energy but lie along the x, y and z axes, at right angles to each other.",
      "explain": "Only in direction. They share the same shape and energy, but point along x, y and z."
    }
  ],
  cameraOrbit: '35deg 20deg auto',
  layers: [
    {label: '2s', meshes: ['Orbital2s']},
    {label: '2p (x)', meshes: ['Px']},
    {label: '2p (y)', meshes: ['Py']},
    {label: '2p (z)', meshes: ['Pz']},
    {label: 'Axes and plane', meshes: ['Axis', 'NodalPlane']},
  ],
  parts: [
    {
      id: 'nucleus',
      name: 'Nucleus',
      hint: 'enlarged',
      meshes: ['Nucleus'],
      anchor: [0.05, -0.1, 0.12],
      facts: [{label: 'Drawn', value: 'far larger than real'}],
      notes:
        'The nucleus sits where the three axes meet. It is drawn far larger than it really is: a nucleus is roughly 100,000 times smaller across than the atom around it.',
    },
    {
      id: 's',
      name: '2s orbital',
      hint: 'l = 0',
      meshes: ['Orbital2s'],
      anchor: [-0.72, 0.74, 0.2],
      facts: [
        {label: 'Shape', value: 'sphere'},
        {label: 'Angular momentum l', value: '0'},
        {label: 'Holds', value: '2 electrons'},
        {label: 'Radial nodes', value: '1'},
      ],
      notes:
        'An s orbital is spherical: the electron is equally likely to be found in every direction from the nucleus. The 2s orbital is larger than 1s and has one spherical node inside it, where the probability drops to zero (not drawn here).',
    },
    {
      id: 'px',
      name: '2p orbital (x)',
      hint: 'blue',
      meshes: ['Px'],
      anchor: [1.25, 0.05, 0.3],
      facts: [
        {label: 'Axis', value: 'x'},
        {label: 'Angular momentum l', value: '1'},
        {label: 'Holds', value: '2 electrons'},
        {label: 'Nodal planes', value: '1'},
      ],
      notes:
        'A p orbital has two lobes on opposite sides of the nucleus along one axis. This one lies along the x axis. The two lobes have opposite phase (drawn solid and faint), which matters when orbitals overlap to form bonds.',
    },
    {
      id: 'py',
      name: '2p orbital (y)',
      hint: 'green',
      meshes: ['Py'],
      anchor: [0.05, 1.55, 0.25],
      facts: [
        {label: 'Axis', value: 'y'},
        {label: 'Holds', value: '2 electrons'},
      ],
      notes:
        'The second 2p orbital has the same dumbbell shape, turned to lie along the y axis. All three 2p orbitals have the same energy in an isolated atom.',
    },
    {
      id: 'pz',
      name: '2p orbital (z)',
      hint: 'red',
      meshes: ['Pz'],
      anchor: [0.05, -0.3, 1.45],
      facts: [
        {label: 'Axis', value: 'z'},
        {label: 'Holds', value: '2 electrons'},
        {label: 'All three 2p', value: '6 electrons'},
      ],
      notes:
        'The third 2p orbital lies along the z axis. Each shell from n = 2 upward has three p orbitals at right angles to each other; together they hold up to 6 electrons.',
    },
    {
      id: 'node',
      name: 'Nodal plane',
      hint: 'probability 0',
      meshes: ['NodalPlane'],
      anchor: [-1.65, 0, 0.2],
      facts: [
        {label: 'Probability', value: '0'},
        {label: 'For 2p (y)', value: 'the xz plane'},
      ],
      notes:
        'Every p orbital has a flat nodal plane through the nucleus where the chance of finding the electron is zero. The plane drawn here belongs to the 2p (y) orbital: the horizontal xz plane between its two lobes.',
    },
  ],
};
