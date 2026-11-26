import type {Figure} from '../types';

// Units: ångströms. Na–Cl spacing 2.82 Å. Ion sizes drawn at 40% of their
// ionic radii (Na+ 1.02 Å, Cl− 1.81 Å) so the lattice inside stays visible.
const script = String.raw`
const S = 2.82;
const ions = [];
let na = 0, cl = 0;
for (let i = -1; i <= 1; i++)
  for (let j = -1; j <= 1; j++)
    for (let k = -1; k <= 1; k++) {
      const p = [i * S, j * S, k * S];
      const chloride = (i + j + k) % 2 === 0;
      const center = i === 0 && j === 0 && k === 0;
      const name = chloride ? (center ? 'Cl_center' : 'Cl_' + (++cl)) : 'Na_' + (++na);
      atom(name, chloride ? 'Cl' : 'Na', p, chloride ? 0.72 : 0.41);
      ions.push({ p, i, j, k });
    }

// Rods mark nearest-neighbor distances; the six around the center are highlighted.
let link = 0, near = 0;
for (const a of ions)
  for (const b of ions) {
    const d = Math.abs(a.i - b.i) + Math.abs(a.j - b.j) + Math.abs(a.k - b.k);
    const forward = a.i < b.i || (a.i === b.i && (a.j < b.j || (a.j === b.j && a.k < b.k)));
    if (d !== 1 || !forward) continue;
    const touchesCenter = [a, b].some((n) => n.i === 0 && n.j === 0 && n.k === 0);
    if (touchesCenter) bond('Nearest_' + (++near), a.p, b.p, 0.06, 0x101614);
    else bond('Link_' + (++link), a.p, b.p, 0.035, 0xb7bdba);
  }
`;

export const nacl: Figure = {
  id: 'nacl',
  number: 4,
  title: 'Sodium chloride lattice',
  subject: 'Chemistry',
  caption: 'NaCl · rock salt · ions at 40% size',
  verified: true,
  script,
  questions: [
    {
      "kind": "tap",
      "prompt": "Tap a positive ion.",
      "answer": "sodium",
      "explain": "The sodium ions (Na⁺). Each sodium atom has given up one electron, leaving a +1 charge."
    },
    {
      "kind": "choice",
      "prompt": "How many nearest neighbors of the opposite charge does each ion have?",
      "options": [
        "4",
        "6",
        "8",
        "12"
      ],
      "answer": 1,
      "explain": "Six, arranged as an octahedron: a coordination number of 6."
    },
    {
      "kind": "choice",
      "prompt": "Which ion is larger?",
      "options": [
        "Na⁺",
        "Cl⁻",
        "They are the same size"
      ],
      "answer": 1,
      "explain": "Chloride. Cl⁻ has an ionic radius of 1.81 Å, compared with 1.02 Å for Na⁺."
    },
    {
      "kind": "type",
      "prompt": "What holds the ions together in the crystal?",
      "answer": "The electrostatic attraction between positive sodium ions and negative chloride ions throughout the lattice (ionic bonding).",
      "explain": "Electrostatic attraction: every positive ion attracts the negative ions around it, throughout the whole lattice. That is ionic bonding."
    },
    {
      "kind": "tap",
      "prompt": "Tap the rods that connect the center ion to its nearest neighbors.",
      "answer": "neighbors",
      "explain": "These six rods join the central chloride to the six sodium ions that surround it."
    }
  ],
  cameraOrbit: '28deg 22deg auto',
  layers: [
    {label: 'Na⁺', meshes: ['Na']},
    {label: 'Cl⁻', meshes: ['Cl']},
    {label: 'Spacing rods', meshes: ['Link', 'Nearest']},
  ],
  parts: [
    {
      id: 'sodium',
      name: 'Sodium ion · Na⁺',
      hint: '+1',
      meshes: ['Na'],
      facts: [
        {label: 'Charge', value: '+1'},
        {label: 'Ionic radius', value: '1.02 Å'},
        {label: 'Configuration', value: '[Ne]'},
        {label: 'Neighbors', value: '6 Cl⁻'},
      ],
      notes:
        'Each sodium atom has given up its single outer electron, leaving a sodium ion with a +1 charge and the same electron arrangement as neon. It is much smaller than a chloride ion. Ions are drawn at 40% of their real size so you can see inside the lattice.',
    },
    {
      id: 'chloride',
      name: 'Chloride ion · Cl⁻',
      hint: '−1',
      meshes: ['Cl'],
      facts: [
        {label: 'Charge', value: '−1'},
        {label: 'Ionic radius', value: '1.81 Å'},
        {label: 'Configuration', value: '[Ar]'},
        {label: 'Neighbors', value: '6 Na⁺'},
      ],
      notes:
        'Each chlorine atom has gained one electron, becoming a chloride ion with a −1 charge and the same electron arrangement as argon. Sodium and chloride ions alternate in every direction, so each ion is surrounded by ions of the opposite charge.',
    },
    {
      id: 'attraction',
      name: 'Ionic attraction',
      hint: '2.82 Å',
      meshes: ['Link'],
      facts: [
        {label: 'Na–Cl distance', value: '2.82 Å'},
        {label: 'Lattice constant', value: '5.64 Å'},
        {label: 'Lattice energy', value: '≈ 787 kJ/mol'},
      ],
      notes:
        'The thin rods are not bonds between pairs of atoms. They mark the nearest-neighbor distance of 2.82 Å. In an ionic solid every positive ion attracts all the negative ions around it, and that electrostatic attraction holds the whole crystal together. Breaking it apart takes about 787 kJ per mole (the lattice energy).',
    },
    {
      id: 'neighbors',
      name: 'Six nearest neighbors',
      hint: 'octahedral',
      meshes: ['Nearest'],
      facts: [
        {label: 'Coordination number', value: '6'},
        {label: 'Arrangement', value: 'octahedral'},
        {label: 'Structure', value: 'rock salt'},
      ],
      notes:
        'The chloride ion in the center touches six sodium ions: above, below, left, right, in front and behind. Every ion in the crystal has six neighbors of the opposite charge arranged as an octahedron, a coordination number of 6. Each kind of ion on its own forms a face-centered cubic pattern.',
    },
  ],
};
