import type {Figure} from '../../types';

// Units: schematic cm (1 unit = 5 cm). Open automotive bevel differential:
// drive pinion -> crown ring gear -> carrier cage -> 2 spider gears -> 2 axle side gears.
const script = String.raw`
// Helper: bevel gear cone + radial teeth around an oriented axis.
const addBevel = (prefix, pos, axis, r1, r2, h, nTeeth, col) => {
  const c = addMesh(prefix + '_Cone', new THREE.CylinderGeometry(r1, r2, h, 28),
    material(col, { metalness: 0.5, roughness: 0.36 }), pos);
  __orient(c, [0, 1, 0], axis);
  const rMid = (r1 + r2) * 0.52;
  for (let k = 0; k < nTeeth; k++) {
    const a = (k * 2 * Math.PI) / nTeeth;
    let dx, dy, dz;
    if (Math.abs(axis[0]) > 0.5) { dx = 0; dy = rMid * Math.cos(a); dz = rMid * Math.sin(a); }
    else if (Math.abs(axis[1]) > 0.5) { dx = rMid * Math.cos(a); dy = 0; dz = rMid * Math.sin(a); }
    else { dx = rMid * Math.cos(a); dy = rMid * Math.sin(a); dz = 0; }
    sphere(prefix + '_T_' + k, [pos[0] + dx, pos[1] + dy, pos[2] + dz], 0.055, col, { metalness: 0.5 });
  }
};

// Drive pinion gear entering along +Z and meshing with the crown ring gear front face.
cylinder('PinionGear_Shaft', [-0.46, 0, 1.18], [-0.46, 0, 2.08], 0.13, 0x8e9894, { metalness: 0.6 });
addBevel('PinionGear', [-0.46, 0, 1.08], [0, 0, -1], 0.22, 0.34, 0.24, 10, 0xd97a3a);

// Large crown ring gear at x = -0.66 in YZ plane.
ring('RingGear_Body', [-0.66, 0, 0], 1.02, [1, 0, 0], 0.13, 0x5f6a66, { metalness: 0.45, roughness: 0.4 });
for (let k = 0; k < 24; k++) {
  const a = (k * 2 * Math.PI) / 24;
  box('RingGear_T_' + k, [-0.55, 0.96 * Math.cos(a), 0.96 * Math.sin(a)], [0.1, 0.08, 0.08], 0x5f6a66, { metalness: 0.45 });
}

// Carrier cage (two side rings + bridge struts + vertical spider cross-pin).
ring('CarrierCage_FL', [-0.54, 0, 0], 0.64, [1, 0, 0], 0.06, 0x7a8581, { metalness: 0.4 });
ring('CarrierCage_FR', [0.54, 0, 0], 0.64, [1, 0, 0], 0.06, 0x7a8581, { metalness: 0.4 });
bond('CarrierCage_Strut1', [-0.54, 0, 0.64], [0.54, 0, 0.64], 0.055, 0x7a8581);
bond('CarrierCage_Strut2', [-0.54, 0, -0.64], [0.54, 0, -0.64], 0.055, 0x7a8581);
cylinder('CarrierCage_Pin', [0, -0.58, 0], [0, 0.58, 0], 0.065, 0x46514d, { metalness: 0.6 });

// Top & bottom spider bevel gears on vertical cross-pin.
addBevel('SpiderGear_Top', [0, 0.34, 0], [0, -1, 0], 0.14, 0.25, 0.16, 8, 0xf0ad4e);
addBevel('SpiderGear_Bot', [0, -0.34, 0], [0, 1, 0], 0.14, 0.25, 0.16, 8, 0xf0ad4e);

// Left & right axle bevel side gears + output half-shafts.
addBevel('LeftAxle', [-0.34, 0, 0], [1, 0, 0], 0.18, 0.33, 0.18, 12, 0x3b6fd9);
cylinder('LeftAxle_Shaft', [-2.05, 0, 0], [-0.42, 0, 0], 0.12, 0x3b6fd9, { metalness: 0.5 });

addBevel('RightAxle', [0.34, 0, 0], [-1, 0, 0], 0.18, 0.33, 0.18, 12, 0x4fae5c);
cylinder('RightAxle_Shaft', [0.42, 0, 0], [2.05, 0, 0], 0.12, 0x4fae5c, { metalness: 0.5 });
`;

export const differentialGear: Figure = {
  id: 'differential-gear',
  number: 46,
  title: 'Differential gear assembly',
  subject: 'Engineering',
  caption: 'Bevel differential · speed split',
  verified: true,
  cameraOrbit: '32deg 20deg auto',
  script,
  parts: [
    {
      id: 'pinion-gear',
      name: 'Drive pinion gear',
      hint: 'input bevel',
      meshes: ['PinionGear'],
      facts: [
        {label: 'Input source', value: 'driveshaft (prop shaft)'},
        {label: 'Tooth count', value: '10 – 13 teeth typical'},
        {label: 'Axis angle', value: '90° turn to axles'},
      ],
      notes:
        'Connected to the vehicle’s propeller shaft, the drive pinion turns incoming rotational power 90° into the much larger crown ring gear. Because the pinion has far fewer teeth than the ring gear, this stage provides the final-drive speed reduction.',
    },
    {
      id: 'ring-gear',
      name: 'Crown ring gear',
      hint: 'final drive',
      meshes: ['RingGear'],
      anchor: [-0.66, 0.98, 0],
      facts: [
        {label: 'Final drive ratio', value: '3.2 : 1 – 4.1 : 1'},
        {label: 'Mount', value: 'bolted to carrier cage'},
        {label: 'Torque effect', value: 'multiplies axle torque'},
      ],
      notes:
        'The large crown ring gear meshes with the pinion and is bolted directly to the differential carrier cage. Multiplying torque here lets the upstream transmission and driveshaft remain lighter and spin faster.',
    },
    {
      id: 'carrier-cage',
      name: 'Carrier cage & cross-pin',
      hint: 'holds spiders',
      meshes: ['CarrierCage'],
      anchor: [0, 0, 0.64],
      facts: [
        {label: 'Rotation', value: 'average wheel speed'},
        {label: 'Cross-pin', value: 'drives spider gear hubs'},
        {label: 'Equation', value: 'ω_c = (ω_L + ω_R) / 2'},
      ],
      notes:
        'Driven by the ring gear, the carrier cage revolves around the axle centerline at the average speed of both wheels. Its internal cross-pin carries the spider bevel gears around with the cage while letting them spin on their own pin axis.',
    },
    {
      id: 'spider-gears',
      name: 'Spider bevel gears ×2',
      hint: 'allow speed Δ',
      meshes: ['SpiderGear'],
      facts: [
        {label: 'Straight driving', value: 'stationary on cross-pin'},
        {label: 'Cornering', value: 'spin to split wheel speeds'},
        {label: 'Torque split', value: '50% / 50% (open diff)'},
      ],
      notes:
        'When driving straight, the spider gears do not spin on the cross-pin—they lock both side gears to turn together with the cage. In a corner, as the outer wheel speeds up and the inner wheel slows down, the spider gears spin on their pin to allow the speed difference while keeping equal torque on both axles.',
    },
    {
      id: 'left-axle',
      name: 'Left side gear & half-shaft',
      hint: 'left wheel',
      meshes: ['LeftAxle'],
      anchor: [-1.45, 0.14, 0],
      facts: [
        {label: 'Spline', value: 'coupled to left wheel'},
        {label: 'Cornering role', value: 'slower or faster arc'},
        {label: 'Kinematics', value: 'ω_L + ω_R = 2·ω_carrier'},
      ],
      notes:
        'The left bevel side gear splines directly onto the left output half-shaft and meshes simultaneously with both top and bottom spider gears. Whenever one side gear slows down by Δω, the spider gears force the opposite side gear to speed up by the exact same Δω.',
    },
    {
      id: 'right-axle',
      name: 'Right side gear & half-shaft',
      hint: 'right wheel',
      meshes: ['RightAxle'],
      anchor: [1.45, 0.14, 0],
      facts: [
        {label: 'Spline', value: 'coupled to right wheel'},
        {label: 'Open diff limit', value: 'traction set by weakest wheel'},
        {label: 'Torque balance', value: 'τ_R ≈ τ_L'},
      ],
      notes:
        'The right bevel side gear drives the right wheel half-shaft. Because an open differential acts as a torque-balancing lever, if one wheel slips on ice and supports almost zero torque, the spider gears limit torque to the other wheel to that same low value.',
    },
  ],
  layers: [
    {label: 'Input drive (pinion & ring)', meshes: ['PinionGear', 'RingGear']},
    {label: 'Carrier & spider gears', meshes: ['CarrierCage', 'SpiderGear']},
    {label: 'Output side gears & axles', meshes: ['LeftAxle', 'RightAxle']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the gears mounted on the cross-pin that spin on their own axes only when the left and right wheels turn at different speeds.',
      answer: 'spider-gears',
      explain: 'The spider bevel gears remain stationary relative to the cage when driving straight, and spin during turns to allow ω_L ≠ ω_R.',
    },
    {
      kind: 'choice',
      prompt: 'If a vehicle turns a corner so the outer wheel turns at 120 RPM while the carrier cage spins at 100 RPM, how fast does the inner wheel turn?',
      options: ['60 RPM', '80 RPM', '100 RPM', '120 RPM'],
      answer: 1,
      explain: 'Differential kinematics require ω_carrier = (ω_L + ω_R) / 2, so 100 = (120 + ω_inner) / 2 → ω_inner = 80 RPM.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the large gear bolted to the carrier cage that provides the 90° final-drive reduction from the driveshaft.',
      answer: 'ring-gear',
      explain: 'The crown ring gear receives torque from the small drive pinion and spins the differential carrier cage.',
    },
    {
      kind: 'choice',
      prompt: 'What happens in an open differential if the right tire sits on slick ice while the left tire is on dry pavement?',
      options: [
        'All engine torque goes automatically to the dry left wheel',
        'Both wheels receive nearly zero torque and the icy wheel spins freely',
        'The pinion gear reverses direction',
        'The spider gears lock solid',
      ],
      answer: 1,
      explain: 'An open differential equalizes torque between both axles (τ_L ≈ τ_R), so total drive force is capped by the slipping wheel.',
    },
    {
      kind: 'type',
      prompt: 'Why does a car need a differential between its driven left and right wheels?',
      answer: 'During a turn, the outer wheel must travel a longer arc than the inner wheel; the differential lets the wheels spin at different speeds without tire scrubbing or axle wind-up.',
      explain: 'Allowing ω_L ≠ ω_R prevents tire slip and drivetrain stress around curves.',
    },
  ],
};
