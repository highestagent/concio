import type {Figure} from '../../types';

// Units: nanometers (1 scene unit ≈ 45 nm; synaptic cleft width ~25–30 nm -> 0.56 units).
// Presynaptic terminal sits above y = +0.28; postsynaptic spine sits below y = -0.28.
const script = String.raw`
// Presynaptic axon terminal bulb (cutaway shell open toward +Z so vesicles are clickable)
const bulb = addMesh(
  'Presynaptic',
  new THREE.SphereGeometry(1.25, 40, 28, Math.PI * 0.84, Math.PI * 1.32, 0, Math.PI),
  translucent(0x6c9ee3, 0.62),
  [0, 1.15, 0]
);
bulb.scale.set(1.12, 0.85, 0.92);
bulb.material.side = THREE.DoubleSide;
cylinder('Presynaptic_stalk', [0, 1.95, -0.08], [0, 2.55, -0.08], 0.34, 0x6c9ee3);
disc('Presynaptic_zone', [0, 0.28, 0], 1.02, [0, 1, 0], 0x5c8fd6, 0.36);

// Synaptic vesicles filled with neurotransmitter molecules (one docked near the active zone)
const vesiclePos = [
  [-0.58, 1.24, 0.10],
  [0.52, 1.32, -0.08],
  [-0.22, 0.86, 0.24],
  [0.42, 0.78, 0.16],
  [-0.08, 0.48, 0.12],
];
vesiclePos.forEach((p, i) => {
  sphere('Vesicle_' + (i + 1), p, 0.20, 0xf0ad4e, { transparent: true, opacity: 0.78 });
  sphere('Vesicle_nt_' + (i + 1), p, 0.06, 0xd9534f);
});

// Voltage-gated Ca2+ channels embedded in the presynaptic membrane + entering Ca2+ ions
const caChannels = [
  [[-1.12, 0.68, 0.12], [-0.82, 0.68, 0.08]],
  [[1.12, 0.68, 0.12], [0.82, 0.68, 0.08]],
  [[0.92, 0.56, -0.44], [0.68, 0.56, -0.32]],
];
caChannels.forEach((pair, i) => {
  cylinder('CalciumChannel_' + (i + 1), pair[0], pair[1], 0.11, 0x4fae5c);
  const caOut = [pair[0][0] * 1.22, pair[0][1], pair[0][2] * 1.22];
  sphere('CalciumChannel_ca_' + (i + 1), caOut, 0.065, 0x3d9a6b);
});

// Synaptic cleft space plane and diffusing neurotransmitter spheres
disc('Cleft', [0, 0.0, 0], 1.22, [0, 1, 0], 0xb7bdba, 0.16);
const ntCoords = [
  [-0.45, 0.12, 0.22], [-0.12, 0.06, 0.32], [0.22, 0.14, 0.18],
  [0.48, 0.02, -0.10], [-0.28, -0.08, -0.16], [0.05, -0.14, 0.10],
  [0.34, -0.12, 0.32], [-0.52, -0.10, 0.04], [0.16, 0.04, -0.26],
];
ntCoords.forEach((p, i) => sphere('Neurotransmitter_' + (i + 1), p, 0.062, 0xd9534f));

// Postsynaptic dendritic membrane slab
const post = addMesh(
  'Postsynaptic',
  new THREE.CylinderGeometry(1.36, 1.12, 0.58, 40),
  material(0x8e9894, { roughness: 0.58 }),
  [0, -0.62, 0]
);
post.scale.set(1.08, 1, 0.88);

// Ligand-gated receptor channels embedded along the postsynaptic membrane
const recCoords = [
  [-0.64, -0.28, 0.22],
  [-0.20, -0.28, 0.38],
  [0.24, -0.28, 0.28],
  [0.62, -0.28, -0.14],
];
recCoords.forEach((p, i) => {
  cylinder('Receptor_' + (i + 1), [p[0], -0.44, p[2]], [p[0], -0.18, p[2]], 0.13, 0x8e5bd0);
  ring('Receptor_site_' + (i + 1), [p[0], -0.17, p[2]], 0.13, [0, 1, 0], 0.036, 0x6a3dad);
});
`;

export const chemicalSynapse: Figure = {
  id: 'chemical-synapse',
  number: 16,
  title: 'Chemical synapse',
  subject: 'Biology',
  caption: 'Exocytosis · cleft diffusion · receptors',
  verified: true,
  cameraOrbit: '18deg 14deg auto',
  script,
  parts: [
    {
      id: 'presynaptic-terminal',
      name: 'Presynaptic terminal',
      hint: 'axon bouton',
      meshes: ['Presynaptic'],
      anchor: [-1.18, 1.38, 0.18],
      facts: [
        {label: 'Arrival signal', value: 'action potential'},
        {label: 'Release site', value: 'active zone'},
      ],
      notes:
        'The presynaptic axon terminal (synaptic bouton) converts an incoming electrical action potential into a chemical output. Its thickened active zone aligns precisely opposite the postsynaptic receptors to minimize diffusion delay.',
    },
    {
      id: 'synaptic-vesicles',
      name: 'Synaptic vesicles',
      hint: 'quanta packets',
      meshes: ['Vesicle'],
      anchor: [-0.58, 1.24, 0.34],
      facts: [
        {label: 'Diameter', value: '≈ 40–50 nm'},
        {label: 'Fusion machinery', value: 'SNARE proteins'},
      ],
      notes:
        'Synaptic vesicles are tiny membrane spheres loaded with thousands of neurotransmitter molecules (one quantum per vesicle). Docked vesicles use SNARE proteins to fuse rapidly with the active-zone membrane and release their cargo by exocytosis.',
    },
    {
      id: 'calcium-channels',
      name: 'Voltage-gated Ca²⁺ channels',
      hint: 'Ca²⁺ trigger',
      meshes: ['CalciumChannel'],
      anchor: [1.22, 0.72, 0.14],
      facts: [
        {label: 'Trigger', value: 'depolarization'},
        {label: 'Sensor', value: 'synaptotagmin'},
      ],
      notes:
        'Depolarization from an arriving action potential opens voltage-gated Ca²⁺ channels in the presynaptic membrane. Because extracellular Ca²⁺ is much higher than inside, Ca²⁺ rushes in and binds synaptotagmin to trigger vesicle fusion within a fraction of a millisecond.',
    },
    {
      id: 'synaptic-cleft',
      name: 'Synaptic cleft & neurotransmitters',
      hint: '20–40 nm gap',
      meshes: ['Cleft', 'Neurotransmitter'],
      anchor: [-0.45, 0.10, 0.44],
      facts: [
        {label: 'Cleft width', value: '≈ 20–40 nm'},
        {label: 'Examples', value: 'glutamate, GABA, ACh'},
      ],
      notes:
        'The synaptic cleft is the narrow fluid-filled extracellular gap separating the two neurons. Neurotransmitter molecules diffuse across this tiny distance in microseconds before being cleared by enzymatic breakdown or reuptake transporters.',
    },
    {
      id: 'postsynaptic-membrane',
      name: 'Postsynaptic membrane',
      hint: 'dendrite spine',
      meshes: ['Postsynaptic'],
      anchor: [1.18, -0.62, 0.28],
      facts: [
        {label: 'Response', value: 'EPSP or IPSP'},
        {label: 'Density', value: 'PSD scaffold'},
      ],
      notes:
        'The postsynaptic membrane—often on a dendritic spine—contains a dense protein scaffold (postsynaptic density) that anchors receptors directly across from the active zone. Ion flow across this membrane produces graded excitatory (EPSP) or inhibitory (IPSP) postsynaptic potentials.',
    },
    {
      id: 'receptor-channels',
      name: 'Receptor ion channels',
      hint: 'ligand-gated',
      meshes: ['Receptor'],
      anchor: [-0.20, -0.14, 0.54],
      facts: [
        {label: 'Gating', value: 'ligand binding'},
        {label: 'Excitatory ion', value: 'Na⁺ / Ca²⁺ influx'},
      ],
      notes:
        'Ionotropic receptor channels span the postsynaptic membrane and carry extracellular binding sites for a specific neurotransmitter. When ligand binds, the central pore snaps open, letting Na⁺ (depolarizing) or Cl⁻ (hyperpolarizing) cross into the receiving neuron.',
    },
  ],
  layers: [
    {label: 'Presynaptic apparatus', meshes: ['Presynaptic', 'Vesicle', 'CalciumChannel']},
    {label: 'Cleft & transmitter', meshes: ['Cleft', 'Neurotransmitter']},
    {label: 'Postsynaptic target', meshes: ['Postsynaptic', 'Receptor']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the membrane channels whose opening lets an ion rush in to trigger vesicle fusion.',
      answer: 'calcium-channels',
      explain: 'Action potential depolarization opens voltage-gated Ca²⁺ channels; Ca²⁺ influx triggers SNARE-mediated exocytosis.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the postsynaptic transmembrane proteins that open an ion pore when neurotransmitter binds.',
      answer: 'receptor-channels',
      explain: 'Ligand-gated (ionotropic) receptor channels open when neurotransmitter binds, generating an EPSP or IPSP.',
    },
    {
      kind: 'choice',
      prompt: 'How do neurotransmitters cross the 20–40 nm synaptic cleft to reach the postsynaptic membrane?',
      options: ['Active ATP pumping', 'Simple diffusion', 'Action potential jumping', 'Microtubule transport'],
      answer: 1,
      explain: 'Over a 20–40 nm gap, passive thermal diffusion carries neurotransmitter molecules across in microseconds.',
    },
    {
      kind: 'choice',
      prompt: 'What happens to synaptic transmission if extracellular Ca²⁺ is removed around the presynaptic terminal?',
      options: [
        'Action potentials travel faster',
        'Vesicles fuse continuously without stimulation',
        'Neurotransmitter release fails despite arriving action potentials',
        'Postsynaptic receptors close permanently',
      ],
      answer: 2,
      explain: 'Without Ca²⁺ influx through voltage-gated channels, synaptotagmin cannot trigger SNARE-mediated vesicle fusion.',
    },
    {
      kind: 'type',
      prompt: 'Why must neurotransmitter be rapidly cleared from the synaptic cleft after binding receptors?',
      answer: 'Clearing neurotransmitter by reuptake or enzymatic breakdown ends receptor activation promptly so the synapse stays ready to encode new, precisely timed signals.',
      explain: 'If neurotransmitter lingered in the cleft, postsynaptic receptors would remain locked open or desensitize, blurring signal timing.',
    },
  ],
};
