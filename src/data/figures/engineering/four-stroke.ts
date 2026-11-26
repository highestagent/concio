import type {Figure} from '../../types';

// Units: schematic cm (1 unit ≈ 5 cm). Square 4-stroke cylinder: bore 86 mm,
// stroke 86 mm, compression ratio ~10:1. Shown early in power stroke (~35 deg ATDC).
const script = String.raw`
// Translucent cylinder sleeve & head ring.
addMesh('CylinderSleeve', new THREE.CylinderGeometry(0.84, 0.84, 2.25, 48, 1, true),
  material(0x9aa3a0, { transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }), [0, 0.52, 0]);
ring('CylinderSleeve_Head', [0, 1.65, 0], 0.85, [0, 1, 0], 0.045, 0x5f6a66);

// Reciprocating piston + 2 compression rings + wrist pin.
addMesh('Piston', new THREE.CylinderGeometry(0.75, 0.75, 0.62, 40),
  material(0x9ea7a4, { metalness: 0.55, roughness: 0.35 }), [0, 0.22, 0]);
ring('Piston_Ring1', [0, 0.44, 0], 0.76, [0, 1, 0], 0.02, 0x2e3432);
ring('Piston_Ring2', [0, 0.33, 0], 0.76, [0, 1, 0], 0.02, 0x2e3432);
cylinder('Piston_Pin', [0, 0.12, -0.52], [0, 0.12, 0.52], 0.11, 0x46514d, { metalness: 0.6 });

// Connecting rod from wrist pin (0, 0.12, 0) to crankpin (0.36, -1.04, 0).
const wrist = [0, 0.12, 0], crankPin = [0.36, -1.04, 0], crankAxis = [0, -1.45, 0];
bond('ConnectingRod', wrist, crankPin, 0.095, 0x6c7773);
const bigEnd = addMesh('ConnectingRod_Cap', new THREE.CylinderGeometry(0.18, 0.18, 0.24, 24),
  material(0x6c7773, { metalness: 0.55 }), crankPin);
bigEnd.rotation.x = Math.PI / 2;

// Crankshaft main journals, crankpin, crank webs, and counterweight opposite throw.
cylinder('Crankshaft_MainF', [0, -1.45, 0.35], [0, -1.45, 0.85], 0.14, 0x46514d, { metalness: 0.6 });
cylinder('Crankshaft_MainR', [0, -1.45, -0.85], [0, -1.45, -0.35], 0.14, 0x46514d, { metalness: 0.6 });
cylinder('Crankshaft_Pin', [0.36, -1.04, -0.25], [0.36, -1.04, 0.25], 0.12, 0x8e9894, { metalness: 0.6 });
for (const z of [-0.28, 0.28]) {
  bond('Crankshaft_Web_' + z, crankAxis.slice(0, 2).concat(z), [0.36, -1.04, z], 0.11, 0x46514d);
  box('Crankshaft_Weight_' + z, [-0.28, -1.76, z], [0.46, 0.42, 0.14], 0x3d4643, { metalness: 0.5 });
}

// Intake (blue, -X) and Exhaust (red, +X) poppet valves.
for (const [tag, sx, col] of [['In', -1, 0x3b6fd9], ['Ex', 1, 0xd9534f]]) {
  const head = [sx * 0.38, 1.56, 0], stemTop = [sx * 0.46, 2.22, 0];
  bond('Valve_' + tag + '_Stem', head, stemTop, 0.04, col);
  const discV = addMesh('Valve_' + tag + '_Head', new THREE.CylinderGeometry(0.22, 0.18, 0.06, 28), material(col, { metalness: 0.35 }), head);
  discV.rotation.z = -sx * 0.12;
}

// Central spark plug + ignition arc sphere.
cylinder('SparkPlug_Insulator', [0, 1.88, 0], [0, 2.38, 0], 0.1, 0xf4f5f4);
cylinder('SparkPlug_Body', [0, 1.58, 0], [0, 1.9, 0], 0.13, 0x8e9894, { metalness: 0.6 });
sphere('SparkPlug_Spark', [0, 1.48, 0], 0.09, 0xf0ad4e);
`;

export const fourStroke: Figure = {
  id: 'four-stroke',
  number: 40,
  title: 'Four-stroke cylinder',
  subject: 'Engineering',
  caption: 'Otto cycle · slider-crank mechanism',
  verified: true,
  cameraOrbit: '22deg 14deg auto',
  script,
  parts: [
    {
      id: 'cylinder',
      name: 'Cylinder sleeve',
      hint: '86 mm bore',
      meshes: ['CylinderSleeve'],
      anchor: [-0.84, 0.72, 0],
      facts: [
        {label: 'Bore × stroke', value: '86 × 86 mm'},
        {label: 'Compression ratio', value: '10 : 1'},
        {label: 'Material', value: 'honed cast iron / Nikasil'},
      ],
      notes:
        'The cylinder sleeve guides the piston in a straight line and forms the rigid combustion chamber wall. Cross-hatch honing marks on the inner surface hold a microscopic oil film to lubricate the sliding piston rings.',
    },
    {
      id: 'piston',
      name: 'Piston & rings',
      hint: 'reciprocating',
      meshes: ['Piston'],
      facts: [
        {label: 'Motion', value: 'TDC ↔ BDC linear'},
        {label: 'Alloy', value: 'cast aluminum'},
        {label: 'Top rings', value: 'gas-tight seal'},
      ],
      notes:
        'Gas pressure from burning fuel drives the aluminum piston downward during the power stroke. Springy cast-iron compression rings seal the narrow clearance against blow-by gases while scraping excess oil down the wall.',
    },
    {
      id: 'connecting-rod',
      name: 'Connecting rod',
      hint: 'con-rod link',
      meshes: ['ConnectingRod'],
      facts: [
        {label: 'Small end', value: 'wrist pin pivot'},
        {label: 'Big end', value: 'crankpin journal'},
        {label: 'Load', value: 'axial compression & whip'},
      ],
      notes:
        'The forged steel connecting rod links the reciprocating wrist pin at the piston to the orbiting crankpin below. It converts straight-line piston force into tangential force on the crank throw.',
    },
    {
      id: 'crankshaft',
      name: 'Crankshaft & counterweight',
      hint: 'rotary output',
      meshes: ['Crankshaft'],
      facts: [
        {label: 'Throw radius', value: 'stroke / 2 (43 mm)'},
        {label: 'Cycle duration', value: '720° (2 turns)'},
        {label: 'Counterweight', value: 'balances crank inertia'},
      ],
      notes:
        'The crankshaft turns linear slider motion into continuous shaft rotation, completing all four strokes (intake, compression, power, exhaust) in two full revolutions (720°). Heavy counterweights opposite the crankpin cancel shaking forces.',
    },
    {
      id: 'valves',
      name: 'Intake & exhaust valves',
      hint: 'gas exchange',
      meshes: ['Valve'],
      facts: [
        {label: 'Intake (blue)', value: 'admits air-fuel charge'},
        {label: 'Exhaust (red)', value: 'vents hot combustion gas'},
        {label: 'Drive speed', value: 'camshaft at 1/2 crank RPM'},
      ],
      notes:
        'Poppet valves seal the top of the chamber during compression and combustion, then open in sequence via a camshaft spinning at half crankshaft speed. The intake valve is typically slightly larger to improve volumetric breathing.',
    },
    {
      id: 'spark-plug',
      name: 'Spark plug',
      hint: 'ignition arc',
      meshes: ['SparkPlug'],
      facts: [
        {label: 'Voltage', value: '15 – 30 kV'},
        {label: 'Timing', value: 'just before TDC'},
        {label: 'Insulator', value: 'alumina ceramic'},
      ],
      notes:
        'Positioned at the center of the cylinder head, the spark plug fires a high-voltage arc just before top dead center (TDC) at the end of compression. The flame front spreads rapidly across the compressed charge to raise peak pressure early in the power stroke.',
    },
  ],
  layers: [
    {label: 'Cylinder & valves', meshes: ['CylinderSleeve', 'Valve', 'SparkPlug']},
    {label: 'Piston & rod', meshes: ['Piston', 'ConnectingRod']},
    {label: 'Crankshaft', meshes: ['Crankshaft']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the linkage that converts the piston’s vertical push into a tangential crank force.',
      answer: 'connecting-rod',
      explain: 'The connecting rod pivots between the linear wrist pin and the circular crankpin.',
    },
    {
      kind: 'choice',
      prompt: 'How many full revolutions does the crankshaft complete during one complete four-stroke cycle?',
      options: ['1/2 revolution (180°)', '1 revolution (360°)', '2 revolutions (720°)', '4 revolutions (1440°)'],
      answer: 2,
      explain: 'Each stroke takes 180°, so intake + compression + power + exhaust equals 4 × 180° = 720° (two crankshaft turns).',
    },
    {
      kind: 'tap',
      prompt: 'Tap the components that seal the chamber during compression and open to exchange gases.',
      answer: 'valves',
      explain: 'The intake and exhaust poppet valves open at half crankshaft speed to admit fresh charge and expel exhaust.',
    },
    {
      kind: 'choice',
      prompt: 'Why does the camshaft spin at half the speed (1:2) of the crankshaft?',
      options: [
        'To double fuel consumption',
        'Each valve must open only once per two crankshaft revolutions',
        'To slow down the piston rings',
        'Because the spark plug fires every stroke',
      ],
      answer: 1,
      explain: 'A full four-stroke cycle spans 720° of crank rotation, so each valve opens once every two turns.',
    },
    {
      kind: 'type',
      prompt: 'What is the purpose of the heavy counterweight cast opposite the crankpin on a crankshaft?',
      answer: 'It offsets the eccentric mass of the crankpin and lower connecting rod, reducing vibration and bearing loads at high RPM.',
      explain: 'Counterweights balance rotating centrifugal forces generated by the offset crank throw.',
    },
  ],
};
