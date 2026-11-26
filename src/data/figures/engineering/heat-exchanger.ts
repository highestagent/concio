import type {Figure} from '../../types';

// Units: schematic meters (shell length 3.2 m, diameter 1.84 m).
// Single-pass counter-flow shell-and-tube heat exchanger with 3 segmental baffles.
const script = String.raw`
// Translucent outer cylindrical shell + shell-side inlet/outlet nozzles.
const shell = addMesh('OuterShell', new THREE.CylinderGeometry(0.92, 0.92, 3.2, 48, 1, true),
  material(0x7a929e, { transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }), [0, 0, 0]);
shell.rotation.z = Math.PI / 2;
addMesh('OuterShell_NozIn', new THREE.CylinderGeometry(0.2, 0.2, 0.55, 24, 1, true),
  material(0x3b6fd9, { transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), [1.12, -1.16, 0]);
addMesh('OuterShell_NozOut', new THREE.CylinderGeometry(0.2, 0.2, 0.55, 24, 1, true),
  material(0x3b6fd9, { transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), [-1.12, 1.16, 0]);

// 7 parallel copper inner tubes (1 center + 6 hexagonally arranged).
const tubeOffsets = [[0, 0]];
for (let k = 0; k < 6; k++) {
  const a = (k * Math.PI) / 3;
  tubeOffsets.push([0.48 * Math.cos(a), 0.48 * Math.sin(a)]);
}
tubeOffsets.forEach(([y, z], i) => {
  cylinder('TubeBundle_' + i, [-1.72, y, z], [1.72, y, z], 0.085, 0xd97a3a, { metalness: 0.55, roughness: 0.32 });
});

// 3 alternating segmental baffles forcing cross-flow serpentine path.
[[-0.76, 0.17], [0, -0.17], [0.76, 0.17]].forEach(([x, y], i) => {
  disc('BafflePlate_' + i, [x, y, 0], 0.72, [1, 0, 0], 0x46514d, 0.52);
});

// Tube sheets & hemispherical end headers (bonnets) for hot tube-side fluid.
for (const [tag, sx] of [['L', -1], ['R', 1]]) {
  const sheet = addMesh('HeaderCap_Sheet_' + tag, new THREE.CylinderGeometry(0.95, 0.95, 0.09, 44),
    material(0x5f6a66, { metalness: 0.45 }), [sx * 1.64, 0, 0]);
  sheet.rotation.z = Math.PI / 2;
  const dome = addMesh('HeaderCap_Dome_' + tag,
    new THREE.SphereGeometry(0.92, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
    material(0x8e9894, { transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide }), [sx * 1.68, 0, 0]);
  dome.rotation.z = sx * (-Math.PI / 2);
}

// Hot fluid flow arrows (+X inside tubes) and Cold shell-side serpentine counter-flow (-X overall).
arrow('HotFlow_In', [-2.55, 0, 0], [-1.85, 0, 0], 0xd9534f, 0.045);
arrow('HotFlow_Mid', [-0.65, 0.24, 0.24], [0.65, 0.24, 0.24], 0xd9534f, 0.04);
arrow('HotFlow_Out', [1.85, 0, 0], [2.55, 0, 0], 0xd9534f, 0.045);

arrow('ColdFlow_In', [1.12, -1.62, 0], [1.12, -0.88, 0], 0x3b6fd9, 0.042);
arrow('ColdFlow_Seg1', [1.05, -0.58, 0.35], [0.38, 0.58, 0.35], 0x3b6fd9, 0.035);
arrow('ColdFlow_Seg2', [0.32, 0.58, 0.35], [-0.36, -0.58, 0.35], 0x3b6fd9, 0.035);
arrow('ColdFlow_Seg3', [-0.42, -0.58, 0.35], [-1.08, 0.58, 0.35], 0x3b6fd9, 0.035);
arrow('ColdFlow_Out', [-1.12, 0.88, 0], [-1.12, 1.62, 0], 0x3b6fd9, 0.042);
`;

export const heatExchanger: Figure = {
  id: 'heat-exchanger',
  number: 45,
  title: 'Shell-and-tube heat exchanger',
  subject: 'Engineering',
  caption: 'Counter-flow exchanger · baffled shell',
  verified: true,
  cameraOrbit: '22deg 16deg auto',
  script,
  parts: [
    {
      id: 'outer-shell',
      name: 'Outer shell & nozzles',
      hint: 'shell side',
      meshes: ['OuterShell'],
      anchor: [0, 0.92, 0],
      facts: [
        {label: 'Containment', value: 'pressure vessel shell'},
        {label: 'Nozzles', value: 'shell inlet & outlet'},
        {label: 'Flow regime', value: 'cross-counter-flow'},
      ],
      notes:
        'The cylindrical pressure shell encloses the tube bundle and routes the second fluid stream from the lower inlet nozzle to the upper outlet nozzle. Placing the lower-temperature stream on the shell side minimizes heat loss to the surrounding room.',
    },
    {
      id: 'tube-bundle',
      name: 'Inner tube bundle',
      hint: '7 copper pipes',
      meshes: ['TubeBundle'],
      facts: [
        {label: 'Material', value: 'copper / Cu-Ni / stainless'},
        {label: 'Heat transfer', value: 'Q = U · A · ΔT_lm'},
        {label: 'Boundary', value: 'prevents fluid mixing'},
      ],
      notes:
        'Parallel thin-walled metal tubes maximize contact surface area A per unit volume while keeping the hot and cold streams physically separated. High thermal conductivity walls (such as copper) minimize conductive resistance.',
    },
    {
      id: 'baffles',
      name: 'Segmental baffles',
      hint: 'cross-flow',
      meshes: ['BafflePlate'],
      facts: [
        {label: 'Arrangement', value: 'alternating windows'},
        {label: 'Benefit 1', value: 'forces turbulent cross-flow'},
        {label: 'Benefit 2', value: 'supports long tubes'},
      ],
      notes:
        'Segmental baffle plates sit with alternating top and bottom flow windows, forcing shell-side fluid to zig-zag perpendicularly across the tubes rather than channeling straight down the shell. Cross-flow turbulence boosts the convective heat transfer coefficient h while mechanically bracing the tubes against vibration.',
    },
    {
      id: 'headers',
      name: 'Tube sheets & headers',
      hint: 'fluid seal',
      meshes: ['HeaderCap'],
      anchor: [-1.64, 0.72, 0],
      facts: [
        {label: 'Tube sheet', value: 'drilled steel plate'},
        {label: 'Joint', value: 'rolled or welded tubes'},
        {label: 'Bonnet', value: 'distributes tube flow'},
      ],
      notes:
        'Thick perforated tube sheets seal every tube end cleanly so the shell and tube fluids never mix. Domed end headers (bonnets) distribute incoming tube-side flow evenly across all seven pipes and collect it at the outlet.',
    },
    {
      id: 'hot-flow',
      name: 'Hot tube-side flow',
      hint: 'cools left→rt',
      meshes: ['HotFlow'],
      facts: [
        {label: 'Direction', value: 'left → right (+X)'},
        {label: 'Thermal change', value: 'cools T_h,in → T_h,out'},
        {label: 'Path', value: 'inside copper tubes'},
      ],
      notes:
        'Hot process fluid enters the left header, splits evenly through the parallel copper tubes, and transfers thermal energy through the tube walls before exiting cooler on the right. High-pressure or fouling fluids are usually placed inside the tubes for easier mechanical cleaning.',
    },
    {
      id: 'cold-flow',
      name: 'Cold shell-side flow',
      hint: 'counter-flow',
      meshes: ['ColdFlow'],
      facts: [
        {label: 'Overall direction', value: 'right → left (−X)'},
        {label: 'Path', value: 'serpentine cross-flow'},
        {label: 'Advantage', value: 'higher ΔT_lm than parallel'},
      ],
      notes:
        'Cold coolant enters at the right and weaves overall to the left—opposite to the hot tube flow (counter-flow). Counter-flow maintains a larger log-mean temperature difference ΔT_lm along the exchanger and even allows the cold outlet to exceed the hot outlet temperature.',
    },
  ],
  layers: [
    {label: 'Shell & headers', meshes: ['OuterShell', 'HeaderCap']},
    {label: 'Tubes & baffles', meshes: ['TubeBundle', 'BafflePlate']},
    {label: 'Hot & cold flows', meshes: ['HotFlow', 'ColdFlow']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the alternating plates inside the shell that force serpentine cross-flow and support the pipes.',
      answer: 'baffles',
      explain: 'Segmental baffles divert shell fluid across the tube bundle in a zig-zag path and prevent tube sag or vibration.',
    },
    {
      kind: 'choice',
      prompt: 'Why does a counter-flow heat exchanger transfer more heat for a given area than a parallel-flow design?',
      options: [
        'It doubles the density of copper',
        'It maintains a larger log-mean temperature difference (ΔT_lm) along the length',
        'It eliminates conduction through the tube wall',
        'It stops fluid mixing inside the headers',
      ],
      answer: 1,
      explain: 'Counter-flow keeps a steady temperature gradient along the whole exchanger, raising ΔT_lm in Q = U·A·ΔT_lm.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the perforated end plates and domed bonnets that seal the two fluids from mixing.',
      answer: 'headers',
      explain: 'Tube sheets seal each pipe end while the bonnets distribute and collect the tube-side stream.',
    },
    {
      kind: 'choice',
      prompt: 'In the rate equation Q = U · A · ΔT_lm, what does A represent?',
      options: [
        'Cross-sectional area of the inlet pipe',
        'Total heat-transfer surface area of the tube bundle',
        'Volume of the outer shell',
        'Area of a single baffle cut',
      ],
      answer: 1,
      explain: 'Heat transfers across the total outer/inner surface area A of all tubes in the bundle.',
    },
    {
      kind: 'type',
      prompt: 'Give two reasons engineers install segmental baffles inside a shell-and-tube heat exchanger.',
      answer: 'Baffles force the shell-side fluid to flow back and forth across the tubes (raising turbulence and heat transfer) and mechanically support the long tubes against sagging and vibration.',
      explain: 'Cross-flow increases the convective coefficient h while baffle plates brace the tube bundle.',
    },
  ],
};
