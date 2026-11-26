import type {Figure} from '../../types';

// Units: schematic cross-section (1 unit ≈ 15 km horizontally; vertical relief exaggerated).
// Key textbook values: global ridge length ~65,000 km, crest depth ~2,500 m,
// rift valley 1–2 km deep, full spreading rates 2–16 cm/yr, symmetric magnetic
// polarity stripes recording geomagnetic reversals.
const script = String.raw`
lobe('MantlePlume_stem', [0, -0.58, 0], [0, 1, 0], 1.15, 0.72, 0xf04a0e, 0.95);
lobe('MantlePlume_head', [0, -0.08, 0], [1, 0, 0], 1.18, 0.44, 0xf06529, 0.95);

box('RiftValley_floor', [0, 0.08, 0], [0.36, 0.22, 1.54], 0x5f6a66);
box('RiftValley_wallL', [-0.22, 0.26, 0], [0.12, 0.24, 1.54], 0x46514d);
box('RiftValley_wallR', [0.22, 0.26, 0], [0.12, 0.24, 1.54], 0x46514d);

const bands = [
  [0.48, 0.22, 0x2c3330],
  [0.96, 0.16, 0xd8ddd9],
  [1.44, 0.10, 0x2c3330],
  [1.92, 0.04, 0xd8ddd9],
];
bands.forEach(([x, y, col], i) => {
  box('MagneticStripes_L' + i, [-x, y, 0], [0.46, 0.32, 1.54], col);
  box('MagneticStripes_R' + i, [x, y, 0], [0.46, 0.32, 1.54], col);
});

arrow('SpreadingArrows_L', [-0.45, 0.58, 0], [-1.75, 0.58, 0], 0xf04a0e, 0.042);
arrow('SpreadingArrows_R', [0.45, 0.58, 0], [1.75, 0.58, 0], 0xf04a0e, 0.042);

box('OceanLayer', [0, 0.65, 0], [4.34, 0.85, 1.56], 0x3b6fd9, {
  material: translucent(0x3b6fd9, 0.25),
});
`;

export const midOceanRidge: Figure = {
  id: 'mid-ocean-ridge',
  number: 30,
  title: 'Mid-ocean ridge',
  subject: 'Earth science',
  caption: 'Divergent boundary · spreading · magnetic stripes',
  verified: true,
  script,
  cameraOrbit: '22deg 22deg auto',
  layers: [
    {label: 'Mantle & rift', meshes: ['MantlePlume', 'RiftValley']},
    {label: 'Magnetic stripes', meshes: ['MagneticStripes']},
    {label: 'Ocean & motion', meshes: ['OceanLayer', 'SpreadingArrows']},
  ],
  parts: [
    {
      id: 'mantle-plume',
      name: 'Rising mantle plume',
      hint: 'decompression',
      meshes: ['MantlePlume'],
      anchor: [0, -0.48, 0.45],
      facts: [
        {label: 'Melt process', value: 'decompression melting'},
        {label: 'Magma type', value: 'tholeiitic basalt'},
      ],
      notes:
        'As tectonic plates diverge, hot solid asthenosphere rises passively beneath the ridge axis. Falling confining pressure causes decompression melting without added water, generating basaltic magma that feeds new oceanic crust.',
    },
    {
      id: 'rift-valley',
      name: 'Central rift valley',
      hint: 'axial graben',
      meshes: ['RiftValley'],
      anchor: [0, 0.26, 0.82],
      facts: [
        {label: 'Depth', value: '≈ 1–2 km'},
        {label: 'Width', value: '10–30 km'},
        {label: 'Ridge system', value: '≈ 65,000 km total'},
      ],
      notes:
        'At slow-spreading ridges such as the Mid-Atlantic Ridge, stretching faults drop a central trough—the axial rift valley—between uplifted ridge crests. Pillow lavas erupt onto the valley floor and black-smoker hydrothermal vents circulate heated seawater.',
    },
    {
      id: 'magnetic-stripes',
      name: 'Magnetic stripes',
      hint: 'polarity bands',
      meshes: ['MagneticStripes'],
      anchor: [1.44, 0.1, 0.82],
      facts: [
        {label: 'Record', value: 'geomagnetic reversals'},
        {label: 'Pattern', value: 'mirror-symmetric'},
        {label: 'Max seafloor age', value: '≈ 200 Myr'},
      ],
      notes:
        'As newly erupted basalt cools below its Curie temperature (~580 °C for magnetite), iron-bearing minerals lock in Earth’s magnetic field direction. Because Earth’s poles flip irregularly over geologic time, seafloor spreading creates mirror-image normal (dark) and reversed (light) stripes on both flanks.',
    },
    {
      id: 'spreading-arrows',
      name: 'Spreading velocity',
      hint: '2–16 cm/yr',
      meshes: ['SpreadingArrows'],
      anchor: [-1.2, 0.64, 0.08],
      facts: [
        {label: 'Mid-Atlantic', value: '≈ 2–4 cm/yr full'},
        {label: 'East Pacific Rise', value: '≈ 8–16 cm/yr full'},
      ],
      notes:
        'Newly formed oceanic crust moves symmetrically away from the ridge axis as plates diverge. As the lithosphere ages and cools over tens of millions of years, it becomes denser and subsides into deeper abyssal plains.',
    },
    {
      id: 'ocean-layer',
      name: 'Overlying ocean',
      hint: '~2.5 km deep',
      meshes: ['OceanLayer'],
      anchor: [1.62, 0.96, 0.82],
      facts: [
        {label: 'Crest depth', value: '≈ 2,500 m'},
        {label: 'Abyssal depth', value: '4,000–6,000 m'},
      ],
      notes:
        'Almost the entire 65,000 km global mid-ocean ridge chain lies underwater, rising 2–3 km above the surrounding abyssal seafloor. Thermal buoyancy keeps the young ridge crest elevated near 2,500 m depth.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the mirror-image seafloor bands that preserve past reversals of Earth’s magnetic field.',
      answer: 'magnetic-stripes',
      explain: 'Alternating normal and reversed polarity bands in cooling basalt form symmetric stripes on both sides of the ridge.',
    },
    {
      kind: 'choice',
      prompt: 'Which process melts rising mantle rock beneath a mid-ocean ridge?',
      options: [
        'Flux melting from subducted seawater',
        'Decompression melting as pressure drops',
        'Friction from colliding continents',
        'Heat conducted straight from the inner core',
      ],
      answer: 1,
      explain: 'Hot asthenosphere rises into lower-pressure zones faster than it cools, crossing its melting curve via decompression melting.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the axial trough where new basaltic magma erupts and plates diverge.',
      answer: 'rift-valley',
      explain: 'Normal faults drop the central rift valley floor along the active spreading axis.',
    },
    {
      kind: 'choice',
      prompt: 'Where is the oldest oceanic crust located relative to the mid-ocean ridge?',
      options: [
        'Directly inside the rift valley',
        'Farthest from the ridge axis on both flanks',
        'Only beneath the ridge crest walls',
        'Immediately above the mantle plume',
      ],
      answer: 1,
      explain: 'New crust forms at the center and is pushed outward, so crust age increases symmetrically with distance from the ridge.',
    },
    {
      kind: 'type',
      prompt: 'How do magnetic stripes on the seafloor support the theory of seafloor spreading?',
      answer: 'Cooling basalt records Earth’s magnetic polarity at formation, and periodic field reversals produce symmetric matching stripes moving away equally on both sides of the ridge.',
      explain: 'Mirror-image polarity bands on opposite flanks prove new crust is continuously created at the ridge and carried outward.',
    },
  ],
};
