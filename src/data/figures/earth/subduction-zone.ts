import type {Figure} from '../../types';

// Units: schematic cross-section (1 unit ≈ 50 km).
// Key textbook values: oceanic crust ~7 km (basalt, ~3.0 g/cm³), continental crust ~35–70 km
// (granite, ~2.7 g/cm³), lithosphere ~80–100 km, ocean trenches up to ~11 km deep,
// volcanic arcs form ~100–200 km inland via flux melting in the mantle wedge.
const script = String.raw`
box('Asthenosphere', [0.25, -0.78, 0], [4.3, 1.32, 1.5], 0xd96b43, { roughness: 0.7 });

box('SubductingPlate_horiz', [-1.55, 0.25, 0], [1.7, 0.28, 1.52], 0x3d4643);
const slab = box('SubductingPlate_slab', [0.28, -0.44, 0], [2.4, 0.28, 1.52], 0x3d4643);
const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -35 * Math.PI / 180);
slab.quaternion.copy(q);

box('OverridingPlate', [1.15, 0.35, 0], [2.4, 0.56, 1.52], 0xc4a47c);

box('OceanTrench_sea', [-1.42, 0.52, 0], [1.96, 0.26, 1.5], 0x3b6fd9, {
  material: translucent(0x3b6fd9, 0.42),
});
box('OceanTrench_trough', [-0.32, 0.42, 0], [0.54, 0.32, 1.5], 0x2b59c3, {
  material: translucent(0x2b59c3, 0.54),
});

lobe('MagmaPlume_1', [0.85, -0.35, 0], [0.1, 1, 0], 0.55, 0.24, 0xf04a0e, 0.92);
lobe('MagmaPlume_2', [0.96, 0.14, 0.1], [0.05, 1, 0], 0.54, 0.2, 0xf04a0e, 0.92);
cylinder('MagmaPlume_conduit', [0.98, 0.35, 0], [1.05, 0.95, 0], 0.08, 0xf04a0e);

addMesh('VolcanicArc_1', new THREE.ConeGeometry(0.36, 0.52, 24), material(0x5f6a66), [1.05, 0.88, 0]);
addMesh('VolcanicArc_2', new THREE.ConeGeometry(0.28, 0.42, 24), material(0x5f6a66), [1.14, 0.83, -0.45]);
sphere('VolcanicArc_crater', [1.05, 1.13, 0], 0.07, 0xf08c2e);
`;

export const subductionZone: Figure = {
  id: 'subduction-zone',
  number: 29,
  title: 'Subduction zone',
  subject: 'Earth science',
  caption: 'Convergent margin · trench · volcanic arc',
  verified: true,
  script,
  cameraOrbit: '16deg 14deg auto',
  layers: [
    {label: 'Lithospheric plates', meshes: ['SubductingPlate', 'OverridingPlate']},
    {label: 'Ocean & trench', meshes: ['OceanTrench']},
    {label: 'Magmatism & arc', meshes: ['MagmaPlume', 'VolcanicArc']},
  ],
  parts: [
    {
      id: 'subducting-plate',
      name: 'Subducting oceanic plate',
      hint: 'dense basalt',
      meshes: ['SubductingPlate'],
      anchor: [-1.5, 0.24, 0.8],
      facts: [
        {label: 'Crust thickness', value: '≈ 7 km (basalt)'},
        {label: 'Density', value: '≈ 3.0–3.3 g/cm³'},
        {label: 'Slab dip', value: '30°–60° typical'},
      ],
      notes:
        'Cool, dense oceanic lithosphere bends downward at a convergent plate boundary and sinks back into the mantle. As the slab descends into hotter rock, hydrous minerals break down and release water into the overlying mantle wedge.',
    },
    {
      id: 'overriding-plate',
      name: 'Overriding continental plate',
      hint: 'buoyant crust',
      meshes: ['OverridingPlate'],
      anchor: [1.72, 0.38, 0.8],
      facts: [
        {label: 'Crust thickness', value: '35–70 km (granite)'},
        {label: 'Density', value: '≈ 2.7 g/cm³'},
      ],
      notes:
        'Thick, silica-rich continental crust is far more buoyant than oceanic lithosphere, so it rides over the descending slab. Compression across the margin thickens the crust, uplifts coastal mountain ranges, and hosts megathrust earthquakes.',
    },
    {
      id: 'ocean-trench',
      name: 'Ocean & trench',
      hint: 'up to ~11 km',
      meshes: ['OceanTrench'],
      anchor: [-0.62, 0.64, 0.78],
      facts: [
        {label: 'Mariana Trench', value: '10,984 m deep'},
        {label: 'Width', value: '50–100 km'},
      ],
      notes:
        'Where the oceanic plate flexes downward before plunging into the mantle, it carves a long, narrow seafloor trough called an ocean trench. Trenches are the deepest places on Earth, reaching nearly 11 km below sea level.',
    },
    {
      id: 'asthenosphere',
      name: 'Asthenosphere',
      hint: 'ductile mantle',
      meshes: ['Asthenosphere'],
      anchor: [-0.4, -0.95, 0.8],
      facts: [
        {label: 'Depth', value: '≈ 100–410 km'},
        {label: 'Behavior', value: 'solid, ductile flow'},
      ],
      notes:
        'The asthenosphere is the mechanically weak, ductile upper mantle beneath the rigid lithospheric plates. Although solid rock, it flows slowly over geologic time, allowing dense subducting slabs to sink through it.',
    },
    {
      id: 'magma-plume',
      name: 'Rising magma plumes',
      hint: 'flux melting',
      meshes: ['MagmaPlume'],
      anchor: [0.68, 0.05, 0.35],
      facts: [
        {label: 'Mechanism', value: 'flux melting (H₂O)'},
        {label: 'Arc distance', value: '100–200 km inland'},
      ],
      notes:
        'Water expelled from the warming slab rises into the hot mantle wedge above it and lowers the rock’s melting temperature—a process called flux melting. The buoyant magma ascends through the overriding plate to feed surface volcanoes.',
    },
    {
      id: 'volcanic-arc',
      name: 'Volcanic arc',
      hint: 'strato cones',
      meshes: ['VolcanicArc'],
      anchor: [1.05, 1.24, 0.08],
      facts: [
        {label: 'Magma type', value: 'andesite to dacite'},
        {label: 'Examples', value: 'Andes, Cascades, Japan'},
      ],
      notes:
        'Chains of explosive stratovolcanoes form parallel to the trench, typically 100–200 km inland above the melting zone. Because the rising magma mixes with continental crust and retains water, volcanic arc eruptions tend to be gas-rich and explosive.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the denser lithospheric slab that bends and sinks back into the mantle.',
      answer: 'subducting-plate',
      explain: 'Dense basaltic oceanic lithosphere subducts beneath the lighter continental plate.',
    },
    {
      kind: 'choice',
      prompt: 'What triggers partial melting in the mantle wedge above a subducting slab?',
      options: [
        'Dry friction heating granite',
        'Water released from the slab lowers the mantle’s melting point',
        'Seawater freezing the crust',
        'Continental crust sinking to the core',
      ],
      answer: 1,
      explain: 'Volatiles (mainly water) driven out of the descending slab induce flux melting in the hot overlying asthenosphere.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the deep seafloor depression formed right where the oceanic plate bends downward.',
      answer: 'ocean-trench',
      explain: 'Ocean trenches form along the hinge where the subducting slab flexes into the mantle.',
    },
    {
      kind: 'choice',
      prompt: 'How thick is typical oceanic crust compared to continental crust?',
      options: [
        '~7 km vs ~35–70 km',
        '~70 km vs ~7 km',
        'Both are ~100 km thick',
        '~1 km vs ~5 km',
      ],
      answer: 0,
      explain: 'Oceanic crust averages ~7 km thick, whereas buoyant continental crust averages ~35–40 km and reaches ~70 km under mountain belts.',
    },
    {
      kind: 'type',
      prompt: 'Why does the oceanic plate subduct beneath the continental plate rather than the reverse?',
      answer: 'Oceanic crust is made of denser basalt (~3.0 g/cm³) than thicker, buoyant granitic continental crust (~2.7 g/cm³), so the oceanic plate sinks when they collide.',
      explain: 'Higher density causes cold oceanic lithosphere to sink into the asthenosphere while buoyant continental lithosphere stays on top.',
    },
  ],
};
