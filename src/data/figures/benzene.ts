import type {Figure} from '../types';

// Units: ångströms. C–C = 1.39 Å (all equal), C–H = 1.09 Å, angles 120°.
const script = String.raw`
const CC = 1.39, CH = 1.09;
const C = [], H = [];
for (let i = 0; i < 6; i++) {
  const a = Math.PI / 2 + i * Math.PI / 3;
  C.push([CC * Math.cos(a), CC * Math.sin(a), 0]);
  H.push([(CC + CH) * Math.cos(a), (CC + CH) * Math.sin(a), 0]);
}
for (let i = 0; i < 6; i++) {
  atom('Carbon_' + (i + 1), 'C', C[i]);
  atom('Hydrogen_' + (i + 1), 'H', H[i]);
  bond('CC_' + (i + 1), C[i], C[(i + 1) % 6], 0.07);
  bond('CH_' + (i + 1), C[i], H[i]);
}

// Delocalized pi electrons: rings of density above and below the plane.
const pi = { transparent: true, opacity: 0.32, depthWrite: false, roughness: 0.8 };
ring('PiCloud_1', [0, 0, 0.42], CC, [0, 0, 1], 0.2, 0x7d8bd6, pi);
ring('PiCloud_2', [0, 0, -0.42], CC, [0, 0, 1], 0.2, 0x7d8bd6, pi);

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
arc('BondAngle', C[0], sub(C[5], C[0]), sub(C[1], C[0]), 0.38);
`;

export const benzene: Figure = {
  id: 'benzene',
  number: 3,
  title: 'Benzene, C₆H₆',
  subject: 'Chemistry',
  caption: 'Benzene · planar ring · delocalized π electrons',
  verified: true,
  script,
  questions: [
    {
      "kind": "tap",
      "prompt": "Tap the delocalized electrons.",
      "answer": "pi",
      "explain": "The π electron cloud: six p electrons spread around the whole ring, above and below its plane."
    },
    {
      "kind": "choice",
      "prompt": "How long is each C–C bond in benzene?",
      "options": [
        "1.20 Å",
        "1.34 Å",
        "1.39 Å",
        "1.54 Å"
      ],
      "answer": 2,
      "explain": "1.39 Å, between a single C–C bond (1.54 Å) and a double C=C bond (1.34 Å)."
    },
    {
      "kind": "type",
      "prompt": "What does it tell us that all six C–C bonds are the same length?",
      "answer": "The electrons are shared around the whole ring (delocalized) instead of sitting in alternating single and double bonds.",
      "explain": "Equal bond lengths show the electrons are delocalized around the ring rather than locked into alternating single and double bonds."
    },
    {
      "kind": "choice",
      "prompt": "What is the C–C–C bond angle in benzene?",
      "options": [
        "90°",
        "109.5°",
        "120°",
        "180°"
      ],
      "answer": 2,
      "explain": "120°. Each carbon has three electron groups in a flat triangle, which also makes the molecule planar."
    },
    {
      "kind": "tap",
      "prompt": "Tap the bonds that hold the hydrogens to the ring.",
      "answer": "ch-bond",
      "explain": "The C–H bonds: single covalent bonds about 1.09 Å long, in the plane of the ring."
    }
  ],
  cameraOrbit: '0deg 18deg auto',
  layers: [
    {label: 'Atoms', meshes: ['Carbon', 'Hydrogen']},
    {label: 'Bonds', meshes: ['CC', 'CH']},
    {label: 'π cloud', meshes: ['PiCloud']},
    {label: 'Angle', meshes: ['BondAngle']},
  ],
  parts: [
    {
      id: 'carbon',
      name: 'Carbon · C ×6',
      hint: 'sp²',
      meshes: ['Carbon'],
      facts: [
        {label: 'Atomic number', value: '6'},
        {label: 'σ bonds each', value: '3'},
        {label: 'Hybridization', value: 'sp²'},
        {label: 'Geometry', value: 'trigonal planar'},
      ],
      notes:
        'Six carbon atoms form a flat hexagon. Each carbon bonds to two neighboring carbons and one hydrogen. Its fourth valence electron sits in a p orbital pointing above and below the ring, and these six p electrons are shared by the whole ring.',
    },
    {
      id: 'hydrogen',
      name: 'Hydrogen · H ×6',
      hint: 'in plane',
      meshes: ['Hydrogen'],
      facts: [
        {label: 'Count', value: '6'},
        {label: 'C–H length', value: '1.09 Å'},
      ],
      notes: 'Each hydrogen lies in the plane of the ring, pointing straight out from its carbon.',
    },
    {
      id: 'cc-bond',
      name: 'C–C bond ×6',
      hint: '1.39 Å',
      meshes: ['CC'],
      facts: [
        {label: 'Length', value: '1.39 Å'},
        {label: 'Single C–C', value: '1.54 Å'},
        {label: 'Double C=C', value: '1.34 Å'},
        {label: 'Bond order', value: '1.5'},
      ],
      notes:
        'All six carbon–carbon bonds are the same length, 1.39 Å. That is between a single C–C bond (1.54 Å) and a double C=C bond (1.34 Å). It is the evidence that the electrons are shared around the whole ring instead of sitting in alternating single and double bonds.',
    },
    {
      id: 'ch-bond',
      name: 'C–H bond ×6',
      hint: '1.09 Å',
      meshes: ['CH'],
      facts: [
        {label: 'Length', value: '1.09 Å'},
        {label: 'Bond order', value: '1'},
      ],
      notes: 'Each C–H bond is a single covalent bond about 1.09 Å long, lying in the plane of the ring.',
    },
    {
      id: 'pi',
      name: 'π electron cloud',
      hint: '6 e⁻',
      meshes: ['PiCloud'],
      facts: [
        {label: 'Electrons', value: '6'},
        {label: 'Where', value: 'above and below'},
        {label: 'Class', value: 'aromatic'},
      ],
      notes:
        'The six p electrons, one from each carbon, are delocalized: they spread into two rings of electron density above and below the plane of the molecule. This delocalization makes benzene unusually stable, which is what chemists call aromatic.',
    },
    {
      id: 'angle',
      name: 'Bond angle',
      hint: '120°',
      meshes: ['BondAngle'],
      facts: [
        {label: 'C–C–C angle', value: '120°'},
        {label: 'Shape', value: 'planar hexagon'},
      ],
      notes:
        'Every C–C–C and C–C–H angle is 120°, because each carbon has three electron groups arranged in a flat triangle. That is why the whole molecule is flat.',
    },
  ],
};
