import type {Figure} from '../../types';

// Units: centimeters (1 scene unit ≈ 3 cm; adult heart ~12 cm × 8.5 cm × 6 cm).
// Anatomical orientation: patient's right is on viewer's left (-X), left on +X.
const script = String.raw`
// Right atrium (upper right of patient, -X) and auricle
lobe('RightAtrium', [-0.78, 0.72, 0.04], [-0.3, 1.0, 0.1], 1.05, 0.88, 0x3b6fd9);
lobe('RightAtrium_auricle', [-0.52, 0.95, 0.36], [0.8, 0.3, 0.5], 0.52, 0.34, 0x3462c2);

// Vena cava (superior & inferior) entering the right atrium
tube('VenaCava_sup', [[-0.86, 1.85, -0.06], [-0.84, 1.38, -0.04], [-0.80, 0.95, 0.0]], 0.22, 0x2d58b5);
tube('VenaCava_inf', [[-0.78, 0.38, -0.14], [-0.82, -0.35, -0.24], [-0.82, -1.15, -0.28]], 0.23, 0x2d58b5);

// Right ventricle (thinner anterior-right pump, -X)
lobe('RightVentricle', [-0.46, -0.44, 0.14], [0.42, -1.0, 0.05], 1.65, 1.02, 0x4b80e6);

// Interventricular septum (muscular partition between ventricles)
lobe('Septum', [0.02, -0.52, 0.06], [0.28, -1.0, 0.0], 1.48, 0.30, 0x8f3a38);

// Left atrium (upper left of patient, +X) and pulmonary vein stubs
lobe('LeftAtrium', [0.76, 0.74, -0.08], [0.3, 1.0, -0.1], 0.98, 0.84, 0xd9534f);
tube('LeftAtrium_pv1', [[0.92, 0.86, -0.12], [1.38, 0.98, -0.18]], 0.13, 0xc44541);
tube('LeftAtrium_pv2', [[0.94, 0.62, -0.16], [1.38, 0.56, -0.22]], 0.13, 0xc44541);

// Left ventricle (thick muscular myocardium forming the cardiac apex)
lobe('LeftVentricle', [0.48, -0.52, 0.04], [-0.26, -1.0, 0.05], 1.82, 1.18, 0xd9534f);
lobe('LeftVentricle_wall', [0.74, -0.50, 0.02], [-0.26, -1.0, 0.05], 1.45, 0.52, 0xb83b37);

// Pulmonary trunk rising anteriorly and bifurcating left/right
tube('PulmonaryArtery_trunk', [[-0.24, -0.02, 0.28], [-0.14, 0.58, 0.26], [0.02, 1.06, 0.10]], 0.22, 0x5288eb);
tube('PulmonaryArtery_left', [[0.0, 1.04, 0.10], [0.55, 1.12, -0.06], [1.05, 1.06, -0.16]], 0.16, 0x5288eb);
tube('PulmonaryArtery_right', [[0.0, 1.04, 0.10], [-0.52, 1.08, -0.12], [-1.08, 1.02, -0.22]], 0.16, 0x5288eb);

// Aorta: ascending arch sweeping up, back, and down behind the heart
tube('Aorta_arch', [
  [0.22, 0.12, 0.06],
  [0.16, 0.92, 0.08],
  [0.06, 1.52, 0.02],
  [-0.24, 1.62, -0.14],
  [-0.44, 1.18, -0.34],
  [-0.42, -0.15, -0.44],
  [-0.38, -1.18, -0.44],
], 0.24, 0xc93834);
// Three superior branches off the aortic arch
tube('Aorta_b1', [[0.10, 1.50, 0.02], [0.16, 1.94, 0.06]], 0.08, 0xc93834);
tube('Aorta_b2', [[-0.08, 1.58, -0.06], [-0.08, 1.98, -0.04]], 0.075, 0xc93834);
tube('Aorta_b3', [[-0.26, 1.54, -0.16], [-0.34, 1.92, -0.18]], 0.075, 0xc93834);
`;

export const humanHeart: Figure = {
  id: 'human-heart',
  number: 7,
  title: 'Human heart',
  subject: 'Biology',
  caption: 'Four chambers · double circulation',
  verified: true,
  cameraOrbit: '20deg 14deg auto',
  modelUrl: '/models/human-heart.glb',
  thumbnail: '/thumbs/human-heart.jpg',
  script,
  parts: [
    {
      id: 'right-atrium',
      name: 'Right atrium',
      hint: 'receives body',
      meshes: ['RightAtrium'],
      anchor: [-1.25, 0.72, 0.25],
      facts: [
        {label: 'Blood', value: 'deoxygenated'},
        {label: 'Inflow', value: 'superior & inferior vena cava'},
        {label: 'Outflow valve', value: 'tricuspid (AV)'},
      ],
      notes:
        'The right atrium receives oxygen-poor venous blood returning from the body via the superior and inferior venae cavae and the coronary sinus. It houses the sinoatrial (SA) node, the heart’s natural pacemaker, and contracts gently to top off the right ventricle through the tricuspid valve.',
    },
    {
      id: 'right-ventricle',
      name: 'Right ventricle',
      hint: 'pumps lungs',
      meshes: ['RightVentricle'],
      anchor: [-0.88, -0.48, 0.45],
      facts: [
        {label: 'Destination', value: 'lungs (pulmonary)'},
        {label: 'Wall thickness', value: '3–5 mm'},
        {label: 'Systolic pressure', value: '≈ 25 mmHg'},
      ],
      notes:
        'The right ventricle pumps deoxygenated blood through the pulmonary valve into the pulmonary trunk toward the lungs. Because the pulmonary circuit is short and low-resistance, its muscular wall is much thinner than that of the left ventricle.',
    },
    {
      id: 'left-atrium',
      name: 'Left atrium',
      hint: 'receives lungs',
      meshes: ['LeftAtrium'],
      anchor: [1.12, 0.78, 0.15],
      facts: [
        {label: 'Blood', value: 'oxygenated'},
        {label: 'Inflow', value: '4 pulmonary veins'},
        {label: 'Outflow valve', value: 'mitral (bicuspid)'},
      ],
      notes:
        'The left atrium receives freshly oxygenated blood from the lungs via four pulmonary veins. During ventricular diastole, it delivers blood across the mitral (bicuspid) valve into the left ventricle.',
    },
    {
      id: 'left-ventricle',
      name: 'Left ventricle',
      hint: 'pumps body',
      meshes: ['LeftVentricle'],
      anchor: [1.18, -0.58, 0.35],
      facts: [
        {label: 'Destination', value: 'systemic body'},
        {label: 'Wall thickness', value: '10–15 mm'},
        {label: 'Systolic pressure', value: '≈ 120 mmHg'},
      ],
      notes:
        'The left ventricle is the heart’s main systemic pump, forming the pointed cardiac apex. Its myocardium is roughly three times thicker than the right ventricle’s so it can generate enough pressure to push blood through the aortic valve to the entire body.',
    },
    {
      id: 'septum',
      name: 'Interventricular septum',
      hint: 'divides sides',
      meshes: ['Septum'],
      anchor: [0.02, -1.18, 0.32],
      facts: [
        {label: 'Composition', value: 'thick myocardium'},
        {label: 'Conduction', value: 'bundle branches'},
      ],
      notes:
        'The interventricular septum is the sturdy muscular wall separating the right and left ventricles. It prevents oxygenated and deoxygenated blood from mixing and carries the left and right bundle branches that coordinate ventricular contraction.',
    },
    {
      id: 'great-arteries',
      name: 'Aorta & pulmonary trunk',
      hint: 'outflow arches',
      meshes: ['Aorta', 'PulmonaryArtery'],
      anchor: [0.38, 1.62, 0.24],
      facts: [
        {label: 'Aorta diameter', value: '≈ 2.5–3 cm'},
        {label: 'Pulmonary trunk', value: 'splits L & R'},
        {label: 'Valves', value: 'semilunar'},
      ],
      notes:
        'Two great arteries leave the base of the heart. The pulmonary trunk arches anteriorly from the right ventricle and splits into left and right pulmonary arteries to the lungs, while the aorta rises from the left ventricle and arches over it to supply the systemic circulation.',
    },
    {
      id: 'vena-cava',
      name: 'Venae cavae',
      hint: 'venous return',
      meshes: ['VenaCava'],
      anchor: [-1.38, 1.66, 0.05],
      facts: [
        {label: 'Superior', value: 'head & arms'},
        {label: 'Inferior', value: 'trunk & legs'},
        {label: 'Pressure', value: '2–6 mmHg'},
      ],
      notes:
        'The superior and inferior venae cavae are the largest veins in the body. They collect low-pressure, deoxygenated blood from all systemic tissues and empty directly into the posterior wall of the right atrium.',
    },
  ],
  layers: [
    {label: 'Right side (deoxygenated)', meshes: ['RightAtrium', 'RightVentricle', 'PulmonaryArtery', 'VenaCava']},
    {label: 'Left side (oxygenated)', meshes: ['LeftAtrium', 'LeftVentricle', 'Aorta']},
    {label: 'Great vessels', meshes: ['Aorta', 'PulmonaryArtery', 'VenaCava']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the chamber with the thickest muscular wall.',
      answer: 'left-ventricle',
      explain: 'The left ventricle has the thickest myocardium (10–15 mm) because it pumps blood against high systemic resistance to the whole body.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the wall that keeps oxygenated and deoxygenated blood from mixing.',
      answer: 'septum',
      explain: 'The interventricular septum separates the right and left ventricles and houses the bundle branches of the conduction system.',
    },
    {
      kind: 'choice',
      prompt: 'Which vessel carries deoxygenated blood from the right ventricle toward the lungs?',
      options: ['Aorta', 'Pulmonary trunk', 'Pulmonary vein', 'Superior vena cava'],
      answer: 1,
      explain: 'The pulmonary trunk exits the right ventricle and branches into left and right pulmonary arteries carrying blood to the lungs for gas exchange.',
    },
    {
      kind: 'choice',
      prompt: 'Which chamber receives oxygenated blood directly from the pulmonary veins?',
      options: ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'],
      answer: 2,
      explain: 'Four pulmonary veins empty oxygen-rich blood from the lungs into the left atrium.',
    },
    {
      kind: 'type',
      prompt: 'Why is the left ventricular wall about three times thicker than the right ventricular wall?',
      answer: 'The left ventricle pumps blood through the entire systemic circulation at high pressure (~120 mmHg), whereas the right ventricle only pumps to the nearby low-resistance lungs (~25 mmHg).',
      explain: 'Both ventricles eject the same stroke volume per beat, but systemic vascular resistance is much higher than pulmonary resistance, requiring greater wall muscle mass on the left.',
    },
  ],
};
