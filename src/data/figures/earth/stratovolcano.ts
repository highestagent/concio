import type {Figure} from '../../types';

// Units: schematic cross-section (1 unit ≈ 1.5 km; magma chamber 3–10 km deep).
// Key textbook values: composite cones have 30°–35° summit slopes built from
// alternating viscous intermediate/felsic lava flows and pyroclastic ash/tephra.
const script = String.raw`
lobe('MagmaChamber', [0, -1.16, 0], [1, 0, 0], 1.75, 0.72, 0xe5483b, 0.96);
cylinder('CentralConduit', [0, -0.96, 0], [0, 1.06, 0], 0.11, 0xf04a0e);

const strata = [
  ['lava1', 0.18, 1.18, 1.72, 0.30 * Math.PI, 1.56 * Math.PI, 0x8c3b2b],
  ['ash1',  0.22, 1.38, 1.76, 0.35 * Math.PI, 1.46 * Math.PI, 0x9aa3a0],
  ['lava2', 0.26, 1.58, 1.80, 0.40 * Math.PI, 1.36 * Math.PI, 0x6e352c],
  ['ash2',  0.30, 1.78, 1.84, 0.45 * Math.PI, 1.26 * Math.PI, 0x5f6a66],
];
for (const [tag, rTop, rBot, h, tStart, tLen, col] of strata) {
  addMesh(
    'Strata_' + tag,
    new THREE.CylinderGeometry(rTop, rBot, h, 36, 1, false, tStart, tLen),
    material(col, { side: THREE.DoubleSide, roughness: 0.75 }),
    [0, 0.12, 0]
  );
}
box('Strata_ground', [0, -0.82, 0], [3.6, 0.12, 2.8], 0x46514d);

cylinder('SideVent_dike', [0, -0.24, 0], [-1.08, 0.32, 0.22], 0.055, 0xf06529);
addMesh('SideVent_cone', new THREE.ConeGeometry(0.28, 0.34, 24), material(0x46514d), [-1.08, 0.24, 0.22]);

ring('AshPlume_crater', [0, 1.05, 0], 0.2, [0, 1, 0], 0.04, 0xf08c2e);
lobe('AshPlume_stem', [0, 1.38, 0], [0, 1, 0], 0.72, 0.36, 0x8e9894, 0.9);
const puffs = [
  [0, 1.78, 0, 0.34, 0x8e9894],
  [-0.28, 1.94, 0.12, 0.28, 0xb7bdba],
  [0.3, 1.98, -0.08, 0.3, 0x9aa3a0],
  [0.06, 2.12, 0.08, 0.26, 0xb7bdba],
];
puffs.forEach(([x, y, z, r, col], i) => {
  sphere('AshPlume_puff' + (i + 1), [x, y, z], r, col);
});
`;

export const stratovolcano: Figure = {
  id: 'stratovolcano',
  number: 31,
  title: 'Stratovolcano',
  subject: 'Earth science',
  caption: 'Composite cone · alternating strata · conduit',
  verified: true,
  script,
  cameraOrbit: '24deg 14deg auto',
  layers: [
    {label: 'Magma plumbing', meshes: ['MagmaChamber', 'CentralConduit', 'SideVent']},
    {label: 'Cone strata', meshes: ['Strata']},
    {label: 'Crater & plume', meshes: ['AshPlume']},
  ],
  parts: [
    {
      id: 'magma-chamber',
      name: 'Magma chamber',
      hint: '3–10 km deep',
      meshes: ['MagmaChamber'],
      anchor: [0.45, -1.18, 0.45],
      facts: [
        {label: 'Depth', value: '≈ 3–10 km'},
        {label: 'Volatiles', value: 'H₂O, CO₂, SO₂'},
        {label: 'Composition', value: 'andesite–dacite'},
      ],
      notes:
        'Deep beneath the edifice lies a magma chamber storing molten rock, suspended crystals, and dissolved volcanic gases under high pressure. As magma cools and differentiates in the chamber, silica and gas content rise, increasing explosive potential.',
    },
    {
      id: 'central-conduit',
      name: 'Central conduit',
      hint: 'main pipe',
      meshes: ['CentralConduit'],
      anchor: [0, 0.25, 0.18],
      facts: [
        {label: 'Role', value: 'primary magma pipe'},
        {label: 'Driving force', value: 'buoyancy & gas pressure'},
      ],
      notes:
        'The central conduit is the vertical pipelike fracture linking the magma chamber to the summit crater. As magma climbs the conduit and confining pressure falls, dissolved gases exsolve into rapidly expanding bubbles that propel eruptions upward.',
    },
    {
      id: 'strata',
      name: 'Alternating strata',
      hint: 'ash & lava',
      meshes: ['Strata'],
      anchor: [1.05, 0.02, 0.72],
      facts: [
        {label: 'Slope angle', value: '30°–35° near summit'},
        {label: 'Layers', value: 'lava + tephra/ash'},
        {label: 'Examples', value: 'Mt. Fuji, Mt. Rainier'},
      ],
      notes:
        'A stratovolcano (composite cone) is built by thousands of eruptions that alternate between thick, slow-moving lava flows and explosive blasts of volcanic ash and cinders. Because viscous lava cools near the vent and tephra rests at steep angles, composite cones grow tall and steep-sided.',
    },
    {
      id: 'side-vent',
      name: 'Parasitic dike & vent',
      hint: 'flank branch',
      meshes: ['SideVent'],
      anchor: [-1.15, 0.42, 0.26],
      facts: [
        {label: 'Structure', value: 'dike + parasitic cone'},
        {label: 'Trigger', value: 'high conduit pressure'},
      ],
      notes:
        'When the central vent is plugged by cooled lava or internal pressure fractures the volcano’s flank, magma injects outward as a sheetlike dike and erupts at a parasitic side cone.',
    },
    {
      id: 'ash-plume',
      name: 'Crater & ash plume',
      hint: 'explosive gas',
      meshes: ['AshPlume'],
      anchor: [0.32, 1.95, 0.16],
      facts: [
        {label: 'Plume height', value: 'up to 20–40 km'},
        {label: 'Particles', value: 'pulverized rock & glass'},
      ],
      notes:
        'Explosive decompression at the summit crater shatters frothy magma into fine volcanic ash, pumice, and hot gases that rise as a buoyant convective column. Dense portions of the column can collapse down the slopes as fast pyroclastic flows.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the subsurface reservoir where molten rock and dissolved gases accumulate before an eruption.',
      answer: 'magma-chamber',
      explain: 'The magma chamber stores buoyant melt and volatiles several kilometers below the volcanic edifice.',
    },
    {
      kind: 'choice',
      prompt: 'Why do stratovolcanoes grow into steep-sided cones rather than broad, gently sloping shield volcanoes?',
      options: [
        'They erupt only runny basaltic lava',
        'Alternating viscous lava and pyroclastic ash pile up near the vent',
        'Ocean currents carve steep cliffs around them',
        'They form exclusively at mid-ocean ridges',
      ],
      answer: 1,
      explain: 'Sticky intermediate-to-felsic lava travels short distances and alternates with tephra layers, building 30°–35° slopes.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the branching flank fracture where magma escapes along the side of the volcano.',
      answer: 'side-vent',
      explain: 'A parasitic dike branches off the main conduit to feed a secondary vent on the flank.',
    },
    {
      kind: 'choice',
      prompt: 'What primarily drives an explosive ash plume out of the summit crater?',
      options: [
        'Rapid expansion of trapped dissolved gases as magma decompresses',
        'Freezing of groundwater inside the crater',
        'Surface winds blowing down the conduit',
        'Gravity pulling the crater rim inward',
      ],
      answer: 0,
      explain: 'As magma rises and pressure drops, dissolved H₂O and CO₂ form bubbles that expand explosively, fragmenting the melt into ash.',
    },
    {
      kind: 'type',
      prompt: 'What produces the alternating rock bands seen in a stratovolcano’s cross-section?',
      answer: 'Successive eruptions switch between effusive flows of viscous lava and explosive blasts that blanket the slopes in ash and tephra, building alternating layers.',
      explain: 'Composite volcanoes record changing eruption styles—thick lava flows alternating with pyroclastic ash deposits.',
    },
  ],
};
