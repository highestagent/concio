import type {Figure} from '../../types';

// Units: micrometers (1 scene unit ≈ 1 µm; typical plant chloroplast ~4–6 µm long).
// Lens-shaped cutaway opens toward +Z to expose grana stacks, lamellae, stroma, and starch.
const script = String.raw`
// Double envelope (cutaway outer & concentric inner membranes)
const outer = addMesh(
  'OuterEnvelope',
  new THREE.SphereGeometry(1.0, 48, 32, Math.PI * 0.84, Math.PI * 1.32, 0, Math.PI),
  translucent(0x3a8248, 0.48),
  [0, 0, 0]
);
outer.scale.set(2.22, 0.96, 1.12);

const inner = addMesh(
  'InnerEnvelope',
  new THREE.SphereGeometry(1.0, 44, 28, Math.PI * 0.88, Math.PI * 1.24, 0, Math.PI),
  translucent(0x5eb86e, 0.56),
  [0, 0, 0]
);
inner.scale.set(2.04, 0.84, 0.98);

// Stroma: translucent interior enzyme-rich fluid bed
const stroma = addMesh(
  'Stroma',
  new THREE.CylinderGeometry(1.0, 1.0, 0.08, 48),
  translucent(0xa9dba6, 0.42),
  [0, -0.34, -0.05]
);
stroma.scale.set(1.88, 1, 0.84);

// Grana: 4 stacks of coin-like thylakoid discs
const stacks = [
  { x: -1.08, z: 0.04, count: 6, y0: -0.24 },
  { x: -0.32, z: -0.14, count: 7, y0: -0.26 },
  { x: 0.42, z: 0.14, count: 6, y0: -0.24 },
  { x: 1.12, z: -0.04, count: 5, y0: -0.20 },
];
stacks.forEach((st, sIdx) => {
  for (let d = 0; d < st.count; d++) {
    addMesh(
      'Granum_' + (sIdx + 1) + '_d' + (d + 1),
      new THREE.CylinderGeometry(0.27, 0.27, 0.065, 28),
      material(0x286938, { roughness: 0.45 }),
      [st.x, st.y0 + d * 0.095, st.z]
    );
  }
});

// Stroma lamellae: unstacked tubular bridges linking adjacent grana
const bridges = [
  [[-0.84, -0.14, 0.04], [-0.56, -0.08, -0.12]],
  [[-0.84, 0.12, 0.04], [-0.56, 0.18, -0.12]],
  [[-0.08, -0.06, -0.12], [0.18, -0.02, 0.12]],
  [[-0.08, 0.20, -0.12], [0.18, 0.16, 0.12]],
  [[0.66, -0.12, 0.12], [0.88, -0.10, -0.02]],
  [[0.66, 0.12, 0.12], [0.88, 0.08, -0.02]],
];
bridges.forEach((b, i) => cylinder('Lamella_' + (i + 1), b[0], b[1], 0.038, 0x6ec276));

// Starch granules stored in the stroma
lobe('StarchGranule_1', [-0.68, -0.18, 0.36], [1, 0.15, 0.2], 0.42, 0.24, 0xebe5d0);
lobe('StarchGranule_2', [0.84, 0.16, -0.32], [0.8, -0.2, 0.3], 0.38, 0.22, 0xebe5d0);
`;

export const chloroplast: Figure = {
  id: 'chloroplast',
  number: 13,
  title: 'Chloroplast',
  subject: 'Biology',
  caption: 'Thylakoid grana · stroma · photosynthesis',
  verified: true,
  cameraOrbit: '18deg 22deg auto',
  script,
  parts: [
    {
      id: 'outer-envelope',
      name: 'Outer envelope',
      hint: 'porin boundary',
      meshes: ['OuterEnvelope'],
      anchor: [-1.85, 0.56, 0.16],
      facts: [
        {label: 'Permeability', value: 'small solutes via porins'},
        {label: 'Thickness', value: '≈ 5 nm'},
      ],
      notes:
        'The outer envelope membrane forms the smooth external boundary of the chloroplast. Like the mitochondrial outer membrane, it contains porin channels that allow small ions and metabolites to pass into the narrow intermembrane space.',
    },
    {
      id: 'inner-envelope',
      name: 'Inner envelope',
      hint: 'carrier gate',
      meshes: ['InnerEnvelope'],
      anchor: [-1.52, 0.44, 0.32],
      facts: [
        {label: 'Transporters', value: 'triose-P / Pᵢ antiporter'},
        {label: 'Role', value: 'regulates stroma flux'},
      ],
      notes:
        'The inner envelope membrane is selectively impermeable and studded with specific carrier proteins. It controls the export of triose phosphates (G3P) to the cytosol in exchange for inorganic phosphate needed for photophosphorylation.',
    },
    {
      id: 'grana',
      name: 'Thylakoid grana',
      hint: 'light capture',
      meshes: ['Granum'],
      anchor: [-0.32, 0.42, -0.05],
      facts: [
        {label: 'Pigments', value: 'chlorophyll a & b'},
        {label: 'Lumen pH', value: '≈ 5.5 in light'},
      ],
      notes:
        'Thylakoids are flattened green membrane sacs stacked like coins into grana. Their membranes hold Photosystems II and I, cytochrome b₆f, and ATP synthase, using sunlight to split water, release O₂, and build a proton gradient in the thylakoid lumen.',
    },
    {
      id: 'stroma-lamellae',
      name: 'Stroma lamellae',
      hint: 'connect stacks',
      meshes: ['Lamella'],
      anchor: [0.05, 0.22, 0.05],
      facts: [
        {label: 'Enriched in', value: 'Photosystem I & ATP synthase'},
        {label: 'Structure', value: 'unstacked frets'},
      ],
      notes:
        'Stroma lamellae are unstacked thylakoid membrane bridges connecting neighboring grana into one continuous internal lumen. Because they are exposed to the stroma without steric crowding, they are enriched in Photosystem I and ATP synthase complexes.',
    },
    {
      id: 'stroma',
      name: 'Stroma',
      hint: 'Calvin cycle',
      meshes: ['Stroma'],
      anchor: [0.12, -0.34, 0.45],
      facts: [
        {label: 'Key enzyme', value: 'RuBisCO'},
        {label: 'Also contains', value: 'cpDNA & 70S ribosomes'},
      ],
      notes:
        'The stroma is the dense, alkaline fluid surrounding the thylakoid network inside the inner envelope. It contains RuBisCO and the rest of the Calvin cycle enzymes that use ATP and NADPH from the light reactions to fix CO₂ into sugar.',
    },
    {
      id: 'starch-granule',
      name: 'Starch granule',
      hint: 'sugar store',
      meshes: ['StarchGranule'],
      anchor: [-0.68, -0.18, 0.52],
      facts: [
        {label: 'Polymer', value: 'amylose & amylopectin'},
        {label: 'Purpose', value: 'daytime carbon store'},
      ],
      notes:
        'During bright daylight when photosynthesis outpaces sucrose export, excess fixed carbon is polymerized inside the stroma into insoluble starch granules. At night, the chloroplast breaks down these reserves to fuel cellular respiration and export.',
    },
  ],
  layers: [
    {label: 'Double envelope', meshes: ['OuterEnvelope', 'InnerEnvelope']},
    {label: 'Thylakoid network', meshes: ['Granum', 'Lamella']},
    {label: 'Stroma & starch', meshes: ['Stroma', 'StarchGranule']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the stacked chlorophyll-rich membrane discs where the light-dependent reactions capture photons.',
      answer: 'grana',
      explain: 'Thylakoids stacked into grana house Photosystems I and II, absorbing light to split water and generate ATP and NADPH.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the insoluble carbohydrate storage bodies accumulated in the stroma during daylight.',
      answer: 'starch-granule',
      explain: 'Excess fixed carbon from the Calvin cycle is temporarily stored as starch granules inside the chloroplast stroma.',
    },
    {
      kind: 'choice',
      prompt: 'Where does carbon fixation via RuBisCO (the Calvin cycle) occur?',
      options: ['Thylakoid lumen', 'Stroma', 'Intermembrane space', 'Outer envelope'],
      answer: 1,
      explain: 'RuBisCO and the Calvin cycle enzymes are dissolved in the stroma, directly receiving ATP and NADPH released onto the stromal face of thylakoids.',
    },
    {
      kind: 'choice',
      prompt: 'During the light reactions, protons (H⁺) are pumped into which compartment to drive ATP synthase?',
      options: ['Cytosol', 'Intermembrane space', 'Thylakoid lumen', 'Starch granule'],
      answer: 2,
      explain: 'Protons accumulate inside the enclosed thylakoid lumen (lowering its pH) and flow back into the stroma through ATP synthase.',
    },
    {
      kind: 'type',
      prompt: 'Why does the chloroplast have two distinct internal fluid compartments—the stroma and the thylakoid lumen—inside its inner envelope?',
      answer: 'Separating the thylakoid lumen from the stroma lets the light reactions trap a steep proton gradient across the thylakoid membrane to power ATP synthesis while keeping Calvin cycle enzymes in the alkaline stroma.',
      explain: 'The enclosed lumen holds high H⁺ concentration for chemiosmosis, while the stroma maintains the higher pH and Mg²⁺ needed by Calvin cycle enzymes.',
    },
  ],
};
