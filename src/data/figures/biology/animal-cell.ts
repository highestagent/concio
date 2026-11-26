import type {Figure} from '../../types';

// Units: micrometers (1 scene unit ≈ 5 µm; typical animal cell ~20 µm diameter).
// Cutaway bowl opens toward +Z so internal organelles are directly clickable.
const script = String.raw`
// Cutaway plasma membrane bowl (open toward +Z)
addMesh(
  'Membrane',
  new THREE.SphereGeometry(1.85, 48, 32, Math.PI * 0.84, Math.PI * 1.32, 0, Math.PI),
  translucent(0xe3bd7e, 0.72),
  [0, 0, 0]
);
// Subtle cutaway rim highlight
addMesh(
  'Membrane_rim',
  new THREE.SphereGeometry(1.86, 48, 32, Math.PI * 0.84, Math.PI * 1.32, 0, Math.PI),
  material(0xd4a45a, { side: THREE.BackSide, roughness: 0.65 }),
  [0, 0, 0]
);

// Central nucleus (cutaway outer envelope + dark nucleolus inside)
const nucPos = [-0.15, 0.15, -0.18];
addMesh(
  'Nucleus_envelope',
  new THREE.SphereGeometry(0.62, 36, 24, Math.PI * 0.85, Math.PI * 1.3, 0, Math.PI),
  material(0x6e5dc6, { side: THREE.DoubleSide, roughness: 0.45 }),
  nucPos
);
sphere('Nucleus_nucleolus', [-0.15, 0.15, -0.18], 0.23, 0x3b2d7a);

// Rough ER: folded cisternae curves hugging the left/lower side of the nucleus + bound ribosomes
const erCurves = [
  [[-0.86, 0.48, 0.05], [-0.95, 0.12, 0.18], [-0.82, -0.32, 0.25], [-0.45, -0.58, 0.22]],
  [[-1.08, 0.34, -0.05], [-1.18, -0.04, 0.10], [-1.02, -0.46, 0.18], [-0.62, -0.74, 0.12]],
  [[-0.96, -0.18, 0.36], [-0.72, -0.42, 0.44], [-0.36, -0.48, 0.40]],
];
erCurves.forEach((pts, i) => {
  tube('RoughER_' + (i + 1), pts, 0.075, 0x4b89c8);
  pts.forEach((p, j) => sphere('RoughER_ribo_' + i + '_' + j, [p[0], p[1] + 0.08, p[2] + 0.06], 0.032, 0xd97a3a));
});

// Golgi apparatus: stacked curved cisternae + budding secretory vesicles
const golgiOffsets = [-0.18, 0, 0.18, 0.34];
golgiOffsets.forEach((dy, i) => {
  const s = 1 - Math.abs(i - 1.5) * 0.12;
  tube('Golgi_sac_' + (i + 1), [
    [0.52, -0.35 + dy, 0.48],
    [0.86, -0.28 + dy, 0.56 * s],
    [1.14, -0.42 + dy, 0.36],
  ], 0.055, 0xe8a135);
});
sphere('Golgi_vesicle_1', [1.26, -0.25, 0.46], 0.09, 0xf2ba52);
sphere('Golgi_vesicle_2', [1.18, -0.62, 0.48], 0.08, 0xf2ba52);

// Mitochondria (three bean-shaped lobes in the cytoplasm)
lobe('Mitochondrion_1', [0.78, 0.68, 0.18], [0.8, 0.4, 0.3], 0.68, 0.34, 0xd9534f);
lobe('Mitochondrion_2', [-0.76, -0.82, 0.36], [0.7, -0.5, 0.2], 0.64, 0.32, 0xd9534f);
lobe('Mitochondrion_3', [0.18, -1.08, 0.38], [1.0, 0.1, -0.2], 0.66, 0.32, 0xd9534f);

// Centrosome: pair of perpendicular centriole barrels near the nucleus
cylinder('Centrosome_c1', [0.58, 0.52, 0.58], [0.58, 0.80, 0.58], 0.075, 0x4fae5c);
cylinder('Centrosome_c2', [0.68, 0.58, 0.52], [0.92, 0.58, 0.52], 0.075, 0x4fae5c);

// Free cytosolic ribosomes scattered in the open cytoplasm
const riboCoords = [
  [-0.25, 0.98, 0.35], [0.22, 1.05, 0.12], [-1.18, 0.72, 0.25],
  [0.12, -0.48, 0.66], [0.96, 0.18, 0.68], [-0.36, -1.16, 0.15],
];
riboCoords.forEach((p, i) => sphere('Ribosome_' + (i + 1), p, 0.048, 0x46514d));
`;

export const animalCell: Figure = {
  id: 'animal-cell',
  number: 10,
  title: 'Animal cell',
  subject: 'Biology',
  caption: 'Eukaryotic cell · membrane-bound organelles',
  verified: true,
  cameraOrbit: '18deg 14deg auto',
  script,
  parts: [
    {
      id: 'plasma-membrane',
      name: 'Plasma membrane',
      hint: 'cell barrier',
      meshes: ['Membrane'],
      anchor: [-1.52, 1.08, 0.18],
      facts: [
        {label: 'Thickness', value: '≈ 7–10 nm'},
        {label: 'Structure', value: 'phospholipid bilayer'},
      ],
      notes:
        'The plasma membrane is a flexible phospholipid bilayer studded with transport proteins, cholesterol, and glycoproteins. It encloses the cytoplasm and selectively regulates what enters and leaves the cell.',
    },
    {
      id: 'nucleus',
      name: 'Nucleus & nucleolus',
      hint: 'DNA & rRNA',
      meshes: ['Nucleus'],
      anchor: [-0.15, 0.68, 0.18],
      facts: [
        {label: 'Diameter', value: '5–10 µm'},
        {label: 'Envelope', value: 'double membrane + pores'},
      ],
      notes:
        'Surrounded by a double nuclear envelope perforated by nuclear pores, the nucleus stores linear chromosomes as chromatin. Inside sits the dense nucleolus, where ribosomal RNA (rRNA) is transcribed and assembled with proteins into ribosomal subunits.',
    },
    {
      id: 'rough-er',
      name: 'Rough ER',
      hint: 'folds protein',
      meshes: ['RoughER'],
      anchor: [-1.05, -0.18, 0.38],
      facts: [
        {label: 'Ribosomes', value: 'attached to outer face'},
        {label: 'Outputs', value: 'secreted & membrane proteins'},
      ],
      notes:
        'Continuous with the outer nuclear envelope, the rough endoplasmic reticulum forms flattened membrane sacs studded with ribosomes. It folds newly translated polypeptides, adds initial sugar tags, and buds transport vesicles toward the Golgi.',
    },
    {
      id: 'golgi',
      name: 'Golgi apparatus',
      hint: 'sorts & ships',
      meshes: ['Golgi'],
      anchor: [1.05, -0.12, 0.62],
      facts: [
        {label: 'Faces', value: 'cis (entry) → trans (exit)'},
        {label: 'Role', value: 'glycosylation & sorting'},
      ],
      notes:
        'The Golgi apparatus is a polarized stack of curved cisternae that receives proteins and lipids from the ER at its cis face. As cargo moves toward the trans face, enzymes modify carbohydrate tags and package products into vesicles bound for lysosomes, secretion, or the plasma membrane.',
    },
    {
      id: 'mitochondria',
      name: 'Mitochondria',
      hint: 'ATP synthesis',
      meshes: ['Mitochondrion'],
      anchor: [0.88, 0.85, 0.32],
      facts: [
        {label: 'Membranes', value: '2 (outer & folded inner)'},
        {label: 'Genome', value: 'circular mtDNA'},
      ],
      notes:
        'Mitochondria generate most of the cell’s ATP through oxidative phosphorylation across their folded inner membrane. They divide independently by binary fission and retain their own circular DNA and 70S-like ribosomes.',
    },
    {
      id: 'centrosome',
      name: 'Centrosome',
      hint: 'spindle hub',
      meshes: ['Centrosome'],
      anchor: [0.76, 0.72, 0.72],
      facts: [
        {label: 'Core', value: '2 orthogonal centrioles'},
        {label: 'Microtubules', value: '9×3 triplet blades'},
      ],
      notes:
        'The centrosome is the main microtubule-organizing center (MTOC) of an animal cell, containing a pair of perpendicular centrioles. During mitosis, duplicated centrosomes migrate to opposite poles to assemble the mitotic spindle.',
    },
    {
      id: 'ribosomes',
      name: 'Free ribosomes',
      hint: 'translation',
      meshes: ['Ribosome'],
      anchor: [0.22, 1.12, 0.25],
      facts: [
        {label: 'Size', value: '80S (60S + 40S)'},
        {label: 'Role', value: 'cytosolic proteins'},
      ],
      notes:
        'Eukaryotic 80S ribosomes are ribonucleoprotein complexes that decode mRNA into polypeptide chains. Free ribosomes suspended in the cytosol synthesize proteins destined to stay in the cytoplasm, nucleus, or mitochondria.',
    },
  ],
  layers: [
    {label: 'Plasma membrane', meshes: ['Membrane']},
    {label: 'Endomembrane system', meshes: ['Nucleus', 'RoughER', 'Golgi']},
    {label: 'Energy & cytoskeleton', meshes: ['Mitochondrion', 'Centrosome', 'Ribosome']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the organelle that modifies, sorts, and packages ER cargo into secretory vesicles.',
      answer: 'golgi',
      explain: 'The Golgi apparatus receives vesicles at its cis face, modifies carbohydrate tags, and dispatches sorted cargo from its trans face.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the organelle containing a pair of perpendicular centrioles that organizes the mitotic spindle.',
      answer: 'centrosome',
      explain: 'The centrosome acts as the animal cell’s microtubule-organizing center during interphase and mitosis.',
    },
    {
      kind: 'choice',
      prompt: 'Where inside the nucleus are ribosomal RNA (rRNA) subunits assembled?',
      options: ['Nuclear pore', 'Nucleolus', 'Golgi cis face', 'Centriole'],
      answer: 1,
      explain: 'The nucleolus transcribes rRNA genes and combines rRNA with ribosomal proteins into immature 40S and 60S subunits.',
    },
    {
      kind: 'choice',
      prompt: 'What distinguishes proteins made on rough ER ribosomes from those made on free cytosolic ribosomes?',
      options: [
        'Rough ER proteins are always enzymes',
        'Rough ER proteins enter the secretory pathway, membranes, or lysosomes',
        'Free ribosomes cannot read mRNA',
        'Rough ER proteins lack peptide bonds',
      ],
      answer: 1,
      explain: 'Ribosomes translating polypeptides with an ER signal peptide dock onto the rough ER so the protein enters the endomembrane pathway.',
    },
    {
      kind: 'type',
      prompt: 'Trace the path of a secreted digestive enzyme from translation to release outside the cell.',
      answer: 'Translated on rough ER ribosomes into the ER lumen, carried in a vesicle to the Golgi apparatus for sorting, and packaged into a secretory vesicle that fuses with the plasma membrane (exocytosis).',
      explain: 'Secreted proteins follow the endomembrane route: Rough ER → transport vesicle → Golgi → secretory vesicle → plasma membrane.',
    },
  ],
};
