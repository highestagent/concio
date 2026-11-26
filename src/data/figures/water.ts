import type {Figure} from '../types';

// Units: ångströms. O–H = 0.96 Å, H–O–H = 104.5°.
const script = String.raw`
const DEG = Math.PI / 180;
const L = 0.96, HALF = 104.5 / 2 * DEG;
const H1 = [-L * Math.sin(HALF), -L * Math.cos(HALF), 0];
const H2 = [L * Math.sin(HALF), -L * Math.cos(HALF), 0];

atom('Oxygen', 'O', [0, 0, 0]);
atom('Hydrogen_1', 'H', H1);
atom('Hydrogen_2', 'H', H2);
bond('Bond_1', [0, 0, 0], H1);
bond('Bond_2', [0, 0, 0], H2);

// Two lone pairs in the plane perpendicular to the H–O–H plane.
const T = 57.5 * DEG;
lobe('LonePair_1', [0, 0.42 * Math.cos(T), 0.42 * Math.sin(T)], [0, Math.cos(T), Math.sin(T)], 0.52, 0.3, 0x8e9894, 0.38);
lobe('LonePair_2', [0, 0.42 * Math.cos(T), -0.42 * Math.sin(T)], [0, Math.cos(T), -Math.sin(T)], 0.52, 0.3, 0x8e9894, 0.38);

arc('BondAngle', [0, 0, 0], H1, H2, 0.42);
`;

export const water: Figure = {
  id: 'water',
  number: 1,
  title: 'Water, H₂O',
  subject: 'Chemistry',
  caption: 'Water · bent · ball-and-stick',
  verified: true,
  script,
  questions: [
    {
      "kind": "tap",
      "prompt": "Which atom carries a partial negative charge (δ−)?",
      "answer": "oxygen",
      "explain": "Oxygen (3.44) is far more electronegative than hydrogen (2.20), so it pulls the shared electrons toward itself and ends up slightly negative."
    },
    {
      "kind": "choice",
      "prompt": "What is the H–O–H bond angle in water?",
      "options": [
        "90°",
        "104.5°",
        "109.5°",
        "180°"
      ],
      "answer": 1,
      "explain": "About 104.5°. Four electron groups alone would give 109.5°, but the two lone pairs push harder than the bonds and squeeze the angle."
    },
    {
      "kind": "tap",
      "prompt": "Tap the part that pushes the two O–H bonds closer together.",
      "answer": "lone-pair",
      "explain": "The lone pairs. They take up more room around oxygen than bonding pairs, so they squeeze the bonds together."
    },
    {
      "kind": "type",
      "prompt": "In one sentence: why is a water molecule bent rather than straight?",
      "answer": "Oxygen has two lone pairs as well as two bonds. The four electron groups spread out roughly like a tetrahedron, so the two bonds cannot point in opposite directions, and the lone pairs push them even closer together.",
      "explain": "Oxygen has four electron groups: two bonds and two lone pairs. They spread out roughly tetrahedrally, so the bonds can't be opposite each other, and the lone pairs squeeze them to 104.5°."
    },
    {
      "kind": "choice",
      "prompt": "How many lone pairs does the oxygen atom in water have?",
      "options": [
        "0",
        "1",
        "2",
        "3"
      ],
      "answer": 2,
      "explain": "Two. Oxygen has six valence electrons: two go into the bonds and the other four form two lone pairs."
    }
  ],
  layers: [
    {label: 'Atoms', meshes: ['Oxygen', 'Hydrogen']},
    {label: 'Bonds', meshes: ['Bond']},
    {label: 'Lone pairs', meshes: ['LonePair']},
    {label: 'Angle', meshes: ['BondAngle']},
  ],
  parts: [
    {
      id: 'oxygen',
      name: 'Oxygen · O',
      hint: 'δ−',
      meshes: ['Oxygen'],
      anchor: [0.21, 0.21, 0.12],
      facts: [
        {label: 'Atomic number', value: '8'},
        {label: 'Electronegativity', value: '3.44'},
        {label: 'Bonds', value: '2'},
        {label: 'Lone pairs', value: '2'},
      ],
      notes:
        'Oxygen is the central atom. It forms two single covalent bonds, one to each hydrogen, and keeps two lone pairs. Oxygen (electronegativity 3.44 on the Pauling scale) pulls shared electrons more strongly than hydrogen (2.20), so it carries a partial negative charge (δ−).',
    },
    {
      id: 'hydrogen',
      name: 'Hydrogen · H ×2',
      hint: 'δ+',
      meshes: ['Hydrogen'],
      anchor: [0.92, -0.6, 0.1],
      facts: [
        {label: 'Atomic number', value: '1'},
        {label: 'Electronegativity', value: '2.20'},
        {label: 'Bonds', value: '1 each'},
        {label: 'Charge', value: 'δ+'},
      ],
      notes:
        'Each hydrogen shares its single electron with oxygen in one covalent bond. Oxygen pulls that shared pair toward itself, so each hydrogen carries a partial positive charge (δ+). The δ+ hydrogens of one water molecule are attracted to the δ− oxygen of neighboring molecules. That attraction is a hydrogen bond.',
    },
    {
      id: 'bond',
      name: 'Covalent bond · O–H ×2',
      hint: '0.96 Å',
      meshes: ['Bond'],
      anchor: [-0.4, -0.3, 0.07],
      facts: [
        {label: 'Length', value: '0.96 Å'},
        {label: 'Type', value: 'polar covalent'},
        {label: 'Shared electrons', value: '2'},
        {label: 'Bond order', value: '1'},
      ],
      notes:
        'Each O–H bond is a single covalent bond: one shared pair of electrons. The bond is polar because oxygen is more electronegative than hydrogen, so the shared electrons sit closer to oxygen. The bond length is about 0.96 Å (96 pm).',
    },
    {
      id: 'lone-pair',
      name: 'Lone pair ×2',
      hint: 'non-bonding',
      meshes: ['LonePair'],
      anchor: [0, 0.32, 0.5],
      facts: [
        {label: 'Count', value: '2'},
        {label: 'Electrons', value: '4'},
      ],
      notes:
        'Oxygen has six valence electrons. Two are used in the bonds to hydrogen; the other four form two lone pairs that are not shared with any atom. Lone pairs take up more room around the atom than bonding pairs, which pushes the two O–H bonds closer together.',
    },
    {
      id: 'angle',
      name: 'Bond angle',
      hint: '104.5°',
      meshes: ['BondAngle'],
      anchor: [0, -0.46, 0.04],
      facts: [
        {label: 'H–O–H angle', value: '104.5°'},
        {label: 'Shape', value: 'bent'},
        {label: 'Electron groups', value: '4'},
        {label: 'Electron geometry', value: 'tetrahedral'},
      ],
      notes:
        'The H–O–H angle is about 104.5°. Oxygen has four electron groups (two bonds and two lone pairs). On their own they would point to the corners of a tetrahedron, 109.5° apart. Lone pairs repel more strongly than bonding pairs, which squeezes the angle down to about 104.5°. That is why water is bent, not straight.',
    },
  ],
};
