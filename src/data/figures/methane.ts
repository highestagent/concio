import type {Figure} from '../types';

// Units: ångströms. C–H = 1.09 Å, H–C–H = 109.5° (tetrahedral).
const script = String.raw`
const D = 1.09;
const dirs = [
  [0, 1, 0],
  [0, -1 / 3, 0.9428],
  [-0.8165, -1 / 3, -0.4714],
  [0.8165, -1 / 3, -0.4714],
];
const H = dirs.map((d) => [d[0] * D, d[1] * D, d[2] * D]);

atom('Carbon', 'C', [0, 0, 0]);
H.forEach((p, i) => {
  atom('Hydrogen_' + (i + 1), 'H', p);
  bond('Bond_' + (i + 1), [0, 0, 0], p);
});

// Edges of the tetrahedron the four hydrogens sit on.
let edge = 0;
for (let i = 0; i < 4; i++)
  for (let j = i + 1; j < 4; j++) bond('Tetrahedron_' + (++edge), H[i], H[j], 0.012, 0xb7bdba);

arc('BondAngle', [0, 0, 0], dirs[0], dirs[1], 0.45);
`;

export const methane: Figure = {
  id: 'methane',
  number: 2,
  title: 'Methane, CH₄',
  subject: 'Chemistry',
  caption: 'Methane · tetrahedral · ball-and-stick',
  verified: true,
  script,
  questions: [
    {
      "kind": "tap",
      "prompt": "Tap the central atom.",
      "answer": "carbon",
      "explain": "Carbon is the central atom. It forms four single bonds, one to each hydrogen."
    },
    {
      "kind": "choice",
      "prompt": "What is the H–C–H bond angle in methane?",
      "options": [
        "90°",
        "104.5°",
        "109.5°",
        "120°"
      ],
      "answer": 2,
      "explain": "About 109.5°: the widest possible spacing for four electron groups around one atom."
    },
    {
      "kind": "choice",
      "prompt": "What shape do the four hydrogens outline?",
      "options": [
        "A square",
        "A tetrahedron",
        "A triangle",
        "An octahedron"
      ],
      "answer": 1,
      "explain": "A regular tetrahedron, with carbon at its center."
    },
    {
      "kind": "type",
      "prompt": "Why is methane nonpolar even though each C–H bond is slightly polar?",
      "answer": "The four bonds point symmetrically in a tetrahedron, so their small polarities cancel out.",
      "explain": "The four C–H bonds are arranged symmetrically, so their small polarities cancel and the molecule has no overall dipole."
    },
    {
      "kind": "choice",
      "prompt": "How many lone pairs does carbon have in methane?",
      "options": [
        "0",
        "1",
        "2",
        "4"
      ],
      "answer": 0,
      "explain": "None. All four of carbon's valence electrons are used in bonds to hydrogen."
    }
  ],
  layers: [
    {label: 'Atoms', meshes: ['Carbon', 'Hydrogen']},
    {label: 'Bonds', meshes: ['Bond']},
    {label: 'Tetrahedron', meshes: ['Tetrahedron']},
    {label: 'Angle', meshes: ['BondAngle']},
  ],
  parts: [
    {
      id: 'carbon',
      name: 'Carbon · C',
      hint: '4 bonds',
      meshes: ['Carbon'],
      anchor: [-0.22, -0.08, 0.2],
      facts: [
        {label: 'Atomic number', value: '6'},
        {label: 'Valence electrons', value: '4'},
        {label: 'Bonds', value: '4'},
        {label: 'Lone pairs', value: '0'},
      ],
      notes:
        'Carbon is the central atom. It has four valence electrons and shares one with each hydrogen, forming four single covalent bonds and keeping no lone pairs. With four bonding groups and nothing else around it, the bonds spread as far apart as possible.',
    },
    {
      id: 'hydrogen',
      name: 'Hydrogen · H ×4',
      hint: 'H',
      meshes: ['Hydrogen'],
      facts: [
        {label: 'Atomic number', value: '1'},
        {label: 'Electronegativity', value: '2.20'},
        {label: 'Bonds', value: '1 each'},
      ],
      notes:
        'Each hydrogen shares its one electron with carbon. Carbon (electronegativity 2.55) and hydrogen (2.20) pull on electrons almost equally, so each C–H bond is only very slightly polar.',
    },
    {
      id: 'bond',
      name: 'Covalent bond · C–H ×4',
      hint: '1.09 Å',
      meshes: ['Bond'],
      facts: [
        {label: 'Length', value: '1.09 Å'},
        {label: 'Bond order', value: '1'},
        {label: 'Molecule polarity', value: 'nonpolar'},
      ],
      notes:
        'Each C–H bond is a single covalent bond about 1.09 Å long. Because the four bonds point symmetrically in space, their small polarities cancel out, so methane as a whole is nonpolar.',
    },
    {
      id: 'angle',
      name: 'Bond angle',
      hint: '109.5°',
      meshes: ['BondAngle'],
      // Midway along the arc between the top and front hydrogens.
      anchor: [0, 0.26, 0.37],
      facts: [
        {label: 'H–C–H angle', value: '109.5°'},
        {label: 'Electron groups', value: '4'},
        {label: 'Lone pairs', value: '0'},
        {label: 'Shape', value: 'tetrahedral'},
      ],
      notes:
        'Every H–C–H angle is about 109.5°. That is the widest possible spacing for four electron groups around one atom, which gives the tetrahedral shape. Compare water: two of its four groups are lone pairs, which squeeze its angle to 104.5°.',
    },
    {
      id: 'tetrahedron',
      name: 'Tetrahedral shape',
      hint: 'sp³',
      meshes: ['Tetrahedron'],
      facts: [
        {label: 'Faces', value: '4'},
        {label: 'Edges', value: '6'},
        {label: 'Hybridization', value: 'sp³'},
      ],
      notes:
        'Join the four hydrogens and you get a regular tetrahedron: four triangular faces with carbon at the center. VSEPR theory explains it: electron groups around an atom repel each other and spread as far apart as they can. The carbon is described as sp³ hybridized.',
    },
  ],
};
