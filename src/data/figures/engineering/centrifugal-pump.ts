import type {Figure} from '../../types';

// Units: schematic decimeters (1 unit = 10 cm). Radial-flow centrifugal pump:
// 6 backward-curved vanes, expanding spiral volute casing, axial suction eye, tangential discharge.
const script = String.raw`
// Expanding translucent spiral volute casing (radius grows from cutwater theta=0 to throat theta=2pi).
const volMat = translucent(0x4a7c9b, 0.3);
for (let i = 0; i < 28; i++) {
  const t = (i / 27) * Math.PI * 1.92;
  const rPath = 1.06 + 0.34 * (t / (2 * Math.PI));
  const rTube = 0.22 + 0.22 * (t / (2 * Math.PI));
  sphere('VoluteCasing_' + i, [rPath * Math.cos(t), rPath * Math.sin(t), 0], rTube, 0x4a7c9b, { material: volMat });
}

// Axial suction eye inlet pipe entering along +Z into impeller center.
const suc = addMesh('SuctionInlet', new THREE.CylinderGeometry(0.42, 0.42, 1.05, 32, 1, true),
  material(0x3b6fd9, { transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }), [0, 0, 0.84]);
suc.rotation.x = Math.PI / 2;
ring('SuctionInlet_Flange', [0, 0, 1.36], 0.5, [0, 0, 1], 0.055, 0x3b6fd9);

// Rotating impeller hub, back shroud, and 6 backward-curved vanes.
const hub = addMesh('Impeller_Hub', new THREE.CylinderGeometry(0.28, 0.28, 0.44, 28),
  material(0xd99b3a, { metalness: 0.55, roughness: 0.32 }), [0, 0, 0]);
hub.rotation.x = Math.PI / 2;
const shroud = addMesh('Impeller_Back', new THREE.CylinderGeometry(0.92, 0.92, 0.06, 40),
  material(0xc7882b, { metalness: 0.5, roughness: 0.38 }), [0, 0, -0.2]);
shroud.rotation.x = Math.PI / 2;

for (let v = 0; v < 6; v++) {
  const a0 = (v * 2 * Math.PI) / 6;
  const pts = [];
  for (let k = 0; k <= 5; k++) {
    const f = k / 5;
    const r = 0.26 + f * 0.64;
    const a = a0 - f * 0.85; // backward-curved vane sweep
    pts.push(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), 0));
  }
  const mid = pts[2].clone();
  const rel = pts.map((p) => p.clone().sub(mid));
  addMesh('Impeller_Vane_' + v, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rel), 20, 0.048, 8, false),
    material(0xe8a838, { metalness: 0.55, roughness: 0.32 }), [mid.x, mid.y, 0]);
}

// Tangential discharge outlet nozzle rising at x = 1.38.
addMesh('DischargeNozzle', new THREE.CylinderGeometry(0.36, 0.4, 1.35, 32, 1, true),
  material(0x5f6a66, { transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide }), [1.38, 0.72, 0]);
ring('DischargeNozzle_Flange', [1.38, 1.4, 0], 0.44, [0, 1, 0], 0.055, 0x5f6a66);

// Fluid flow arrows: axial entry -> radial acceleration -> tangential high-P exit.
arrow('FlowInlet', [0, 0, 1.85], [0, 0, 0.62], 0x3b6fd9, 0.044);
arrow('FlowRadial_1', [0.22, 0.22, 0.05], [0.85, 0.58, 0.05], 0x4fae5c, 0.036);
arrow('FlowRadial_2', [-0.24, -0.2, 0.05], [-0.88, -0.52, 0.05], 0x4fae5c, 0.036);
arrow('FlowOutlet', [1.38, 0.78, 0], [1.38, 2.02, 0], 0xf0ad4e, 0.046);
`;

export const centrifugalPump: Figure = {
  id: 'centrifugal-pump',
  number: 43,
  title: 'Centrifugal pump',
  subject: 'Engineering',
  caption: 'Centrifugal pump · impeller & volute',
  verified: true,
  cameraOrbit: '22deg 16deg auto',
  script,
  parts: [
    {
      id: 'volute',
      name: 'Volute spiral casing',
      hint: 'spiral casing',
      meshes: ['VoluteCasing'],
      anchor: [-1.15, 0.65, 0],
      facts: [
        {label: 'Geometry', value: 'expanding logarithmic scroll'},
        {label: 'Energy conversion', value: 'kinetic → pressure'},
        {label: 'Cutwater', value: 'guides flow to outlet'},
      ],
      notes:
        'The volute casing wraps around the impeller with a gradually increasing cross-sectional area toward the discharge throat. As high-speed fluid slows down inside this expanding diffuser passage, dynamic kinetic energy converts smoothly into static pressure head.',
    },
    {
      id: 'suction-inlet',
      name: 'Suction eye inlet',
      hint: 'axial low-P in',
      meshes: ['SuctionInlet'],
      facts: [
        {label: 'Flow direction', value: 'axial (+Z → −Z)'},
        {label: 'Local pressure', value: 'lowest (cavitation zone)'},
        {label: 'Requirement', value: 'NPSH_A > NPSH_R'},
      ],
      notes:
        'Fluid enters axially into the low-pressure suction eye at the center of the rotating impeller. If suction pressure falls below the liquid’s vapor pressure, vapor bubbles form and violently collapse downstream—a damaging condition called cavitation.',
    },
    {
      id: 'impeller',
      name: 'Impeller hub & vanes',
      hint: '6 curved vanes',
      meshes: ['Impeller'],
      facts: [
        {label: 'Vane geometry', value: '6 backward-curved'},
        {label: 'Work transfer', value: 'Euler turbomachinery eq.'},
        {label: 'Tip speed', value: 'u₂ = ω · r₂'},
      ],
      notes:
        'Driven by a motor shaft, the impeller imparts angular momentum and radial velocity to the fluid as it sweeps outward from hub to rim. Backward-curved vanes stabilize the head-capacity curve and prevent flow separation across varying operating flow rates.',
    },
    {
      id: 'discharge',
      name: 'Discharge nozzle',
      hint: 'high-P outlet',
      meshes: ['DischargeNozzle'],
      facts: [
        {label: 'Orientation', value: 'tangential to volute'},
        {label: 'Static pressure', value: 'maximum (outlet head)'},
        {label: 'Total head', value: 'H ∝ ω² · D² / g'},
      ],
      notes:
        'Exiting tangentially from the widest part of the volute, the discharge nozzle delivers pressurized fluid into the downstream piping network. Pump head scales with the square of rotational speed and impeller diameter (pump affinity laws).',
    },
    {
      id: 'flow-arrows',
      name: 'Fluid flow path',
      hint: 'energy gain',
      meshes: ['FlowInlet', 'FlowRadial', 'FlowOutlet'],
      facts: [
        {label: 'Path', value: 'axial → radial → tangential'},
        {label: 'Head equation', value: 'H = (u₂·V_θ2 − u₁·V_θ1)/g'},
        {label: 'Efficiency', value: '65% – 88% typical'},
      ],
      notes:
        'Fluid enters axially at low pressure, turns 90° radially through the spinning vane passages where it gains velocity and angular momentum, and exits tangentially at elevated static pressure. Unlike positive-displacement pumps, centrifugal pumps deliver smooth, pulsation-free flow.',
    },
  ],
  layers: [
    {label: 'Casing & nozzles', meshes: ['VoluteCasing', 'SuctionInlet', 'DischargeNozzle']},
    {label: 'Rotating impeller', meshes: ['Impeller']},
    {label: 'Fluid flow path', meshes: ['FlowInlet', 'FlowRadial', 'FlowOutlet']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the expanding spiral housing that slows high-speed fluid down to raise its static pressure.',
      answer: 'volute',
      explain: 'The volute’s growing cross-section acts as a diffuser, converting velocity head into static pressure.',
    },
    {
      kind: 'choice',
      prompt: 'Where in a centrifugal pump is static pressure lowest, making it most vulnerable to cavitation?',
      options: [
        'At the discharge flange',
        'At the suction eye inlet entering the impeller',
        'On the outer wall of the volute throat',
        'Behind the back shroud',
      ],
      answer: 1,
      explain: 'Pressure is lowest at the suction eye as fluid accelerates into the impeller; if it drops below vapor pressure, cavitation occurs.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the rotating component with backward-curved blades that adds angular momentum to the fluid.',
      answer: 'impeller',
      explain: 'The impeller vanes transfer shaft work into fluid velocity and angular momentum.',
    },
    {
      kind: 'choice',
      prompt: 'According to the pump affinity laws, if impeller speed (RPM) doubles, how does pump head H change?',
      options: ['Halves (0.5×)', 'Doubles (2×)', 'Quadruples (4×)', 'Increases 8×'],
      answer: 2,
      explain: 'Head scales with speed squared (H ∝ N²), while flow scales with N and shaft power scales with N³.',
    },
    {
      kind: 'type',
      prompt: 'How do the impeller and the volute casing work together to raise fluid pressure?',
      answer: 'The spinning impeller accelerates the fluid radially outward (increasing kinetic energy), and the expanding volute slows it down to convert that kinetic energy into static pressure.',
      explain: 'Work added as angular momentum by the impeller is recovered as pressure rise in the volute diffuser.',
    },
  ],
};
