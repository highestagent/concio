import type {Figure} from '../../types';

// Units: centimeters (1 scene unit ≈ 5 cm; adult brain ~16 cm AP × 14 cm W × 12 cm H).
// Orientation: anterior/frontal toward +Z, posterior/occipital toward -Z, +Y up.
const script = String.raw`
// Slight midline separation (±0.14) and translucent cortex reveal the internal corpus callosum
const sides = [-1, 1];
for (const s of sides) {
  const tag = s < 0 ? 'R' : 'L';
  // Frontal lobes (anterior +Z, translucent coral)
  lobe('FrontalLobe_' + tag, [s * 0.62, 0.28, 0.72], [s * 0.08, 0.15, 1.0], 1.48, 1.02, 0xe0856b, 0.62);
  // Parietal lobes (superior-posterior, translucent warm gold)
  lobe('ParietalLobe_' + tag, [s * 0.64, 0.68, -0.32], [s * 0.1, 0.25, -1.0], 1.32, 1.04, 0xdfb254, 0.62);
  // Temporal lobes (lateral-inferior, translucent sage green)
  lobe('TemporalLobe_' + tag, [s * 0.94, -0.22, 0.08], [0.05, -0.15, 1.0], 1.36, 0.74, 0x5aa67a, 0.70);
  // Occipital lobes (posterior pole -Z, translucent slate blue)
  lobe('OccipitalLobe_' + tag, [s * 0.50, 0.08, -1.16], [-s * 0.1, 0.0, 1.0], 0.96, 0.84, 0x5c84d6, 0.66);

  // Paired cerebellar hemispheres underneath the occipital lobes
  lobe('Cerebellum_' + tag, [s * 0.44, -0.70, -0.84], [s * 0.35, 0.0, 1.0], 0.88, 0.72, 0xc27f72);
  for (let i = -2; i <= 2; i++) {
    ring('Cerebellum_folia_' + tag + (i + 3), [s * 0.44, -0.70 + i * 0.10, -0.84], 0.34 - Math.abs(i) * 0.03, [0, 1, 0], 0.015, 0x9b5a4e);
  }
}

// Corpus callosum: C-shaped white-matter commissure bridging the midline fissure
tube('CorpusCallosum_arch', [
  [0, -0.02, 0.56],
  [0, 0.24, 0.46],
  [0, 0.34, 0.10],
  [0, 0.30, -0.30],
  [0, 0.12, -0.58],
], 0.16, 0xf2ede2);
// Lateral radiations into each hemisphere
cylinder('CorpusCallosum_bridge1', [-0.42, 0.32, 0.10], [0.42, 0.32, 0.10], 0.12, 0xf2ede2);
cylinder('CorpusCallosum_bridge2', [-0.36, 0.24, 0.42], [0.36, 0.24, 0.42], 0.11, 0xf2ede2);
cylinder('CorpusCallosum_bridge3', [-0.36, 0.16, -0.45], [0.36, 0.16, -0.45], 0.11, 0xf2ede2);

// Brainstem: midbrain, bulging pons, and tapered medulla descending to spinal cord
cylinder('Brainstem_mid', [0, -0.22, -0.18], [0, -0.52, -0.24], 0.24, 0xd8c6a8);
sphere('Brainstem_pons', [0, -0.60, -0.18], 0.32, 0xdfd0b4);
tube('Brainstem_medulla', [[0, -0.72, -0.24], [0, -1.18, -0.32], [0, -1.56, -0.38]], 0.19, 0xd2be9e);
`;

export const humanBrain: Figure = {
  id: 'human-brain',
  number: 8,
  title: 'Human brain',
  subject: 'Biology',
  caption: 'Cerebral lobes · cerebellum · brainstem',
  verified: true,
  cameraOrbit: '38deg 18deg auto',
  modelUrl: '/models/human-brain.glb',
  thumbnail: '/thumbs/human-brain.jpg',
  script,
  parts: [
    {
      id: 'frontal-lobe',
      name: 'Frontal lobe',
      hint: 'executive',
      meshes: ['FrontalLobe'],
      anchor: [0.76, 0.26, 1.24],
      facts: [
        {label: 'Key cortex', value: 'prefrontal & motor'},
        {label: 'Border', value: 'central sulcus'},
        {label: 'Proportion', value: '≈ 1/3 of cortex'},
      ],
      notes:
        'The frontal lobes occupy the anterior third of the cerebral hemispheres, forward of the central sulcus. They house the primary motor cortex for voluntary movement, Broca’s speech area, and the prefrontal cortex responsible for planning, working memory, and impulse control.',
    },
    {
      id: 'parietal-lobe',
      name: 'Parietal lobe',
      hint: 'sensory',
      meshes: ['ParietalLobe'],
      anchor: [0.84, 1.04, -0.36],
      facts: [
        {label: 'Key cortex', value: 'somatosensory'},
        {label: 'Modalities', value: 'touch, pain, space'},
      ],
      notes:
        'The parietal lobes sit behind the central sulcus at the crown of the cerebrum. They process somatosensory signals—touch, temperature, pain, and proprioception—and integrate spatial coordinates for reaching and attention.',
    },
    {
      id: 'temporal-lobe',
      name: 'Temporal lobe',
      hint: 'auditory',
      meshes: ['TemporalLobe'],
      anchor: [1.06, -0.34, -0.04],
      facts: [
        {label: 'Key cortex', value: 'auditory & Wernicke'},
        {label: 'Deep structure', value: 'hippocampus'},
      ],
      notes:
        'Tucked beneath the lateral sulcus on each side, the temporal lobes house the primary auditory cortex and Wernicke’s language comprehension area. Their medial surfaces also fold around the hippocampus and amygdala, linking sound and sight to memory and emotion.',
    },
    {
      id: 'occipital-lobe',
      name: 'Occipital lobe',
      hint: 'visual',
      meshes: ['OccipitalLobe'],
      anchor: [0.75, 0.25, -1.62],
      facts: [
        {label: 'Key cortex', value: 'primary visual (V1)'},
        {label: 'Location', value: 'posterior pole'},
      ],
      notes:
        'The occipital lobes form the posterior pole of the cerebrum above the tentorium cerebelli. They contain the primary visual cortex (V1) and visual association areas that decode edges, color, depth, and motion from the optic tracts.',
    },
    {
      id: 'cerebellum',
      name: 'Cerebellum',
      hint: 'coordination',
      meshes: ['Cerebellum'],
      anchor: [0.85, -0.78, -1.18],
      facts: [
        {label: 'Neuron share', value: '> 50% of brain'},
        {label: 'Surface ridges', value: 'folia'},
        {label: 'Role', value: 'balance & timing'},
      ],
      notes:
        'Nestled beneath the occipital lobes behind the pons, the cerebellum has tightly folded parallel ridges called folia and holds more than half of all neurons in the brain. It compares motor commands with sensory feedback to fine-tune posture, balance, and smooth, coordinated movement.',
    },
    {
      id: 'brainstem',
      name: 'Brainstem',
      hint: 'autonomic',
      meshes: ['Brainstem'],
      anchor: [-0.25, -1.25, 0.05],
      facts: [
        {label: 'Divisions', value: 'midbrain, pons, medulla'},
        {label: 'Controls', value: 'breathing & heart rate'},
      ],
      notes:
        'The brainstem consists of the midbrain, pons, and medulla oblongata, funneling all ascending and descending tracts between the brain and spinal cord. Its autonomic nuclei regulate vital involuntary functions including breathing, heart rate, blood pressure, and sleep–wake arousal.',
    },
    {
      id: 'corpus-callosum',
      name: 'Corpus callosum',
      hint: 'axon bridge',
      meshes: ['CorpusCallosum'],
      anchor: [-0.32, 0.45, 0.25],
      facts: [
        {label: 'Axon count', value: '≈ 200 million'},
        {label: 'Tissue', value: 'myelinated white matter'},
      ],
      notes:
        'The corpus callosum is a thick C-shaped arch of roughly 200 million myelinated axons spanning the longitudinal fissure. It connects matching cortical regions in the left and right hemispheres so sensory, motor, and cognitive information is shared rapidly across both sides.',
    },
  ],
  layers: [
    {label: 'Cerebral lobes', meshes: ['FrontalLobe', 'ParietalLobe', 'TemporalLobe', 'OccipitalLobe']},
    {label: 'Deep & hindbrain', meshes: ['CorpusCallosum', 'Cerebellum', 'Brainstem']},
    {label: 'Posterior & visual', meshes: ['OccipitalLobe', 'Cerebellum']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the white-matter tract that links the left and right cerebral hemispheres.',
      answer: 'corpus-callosum',
      explain: 'The corpus callosum bridges the midline fissure with ~200 million axons connecting corresponding regions of both hemispheres.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the ridged posterior structure that coordinates balance and fine motor timing.',
      answer: 'cerebellum',
      explain: 'The cerebellum sits below the occipital lobes and uses sensory feedback to smooth posture, balance, and movement.',
    },
    {
      kind: 'choice',
      prompt: 'Which lobe contains the primary visual cortex (V1)?',
      options: ['Frontal lobe', 'Parietal lobe', 'Temporal lobe', 'Occipital lobe'],
      answer: 3,
      explain: 'The occipital lobe at the back of the brain receives visual input from the thalamus and processes edges, color, and motion.',
    },
    {
      kind: 'choice',
      prompt: 'Which three divisions make up the brainstem from top to bottom?',
      options: [
        'Thalamus, hypothalamus, pituitary',
        'Midbrain, pons, medulla oblongata',
        'Frontal, parietal, occipital',
        'Corpus callosum, fornix, cerebellum',
      ],
      answer: 1,
      explain: 'The brainstem consists of the midbrain, pons, and medulla oblongata, transitioning smoothly into the spinal cord.',
    },
    {
      kind: 'type',
      prompt: 'Why is damage to the medulla oblongata immediately life-threatening compared with injury to a single cortical lobe?',
      answer: 'The medulla houses vital autonomic centers that control breathing, heart rate, and blood pressure, and carries all nerve tracts between brain and spinal cord.',
      explain: 'Unlike higher cortical regions, the brainstem directly drives automatic respiration and cardiovascular tone.',
    },
  ],
};
