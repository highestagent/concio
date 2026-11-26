import type {Figure} from '../../types';

// Units: millimeters (1 scene unit ≈ 6.5 mm; human eyeball ~24 mm diameter).
// Orientation: sagittal cutaway open toward +Z; cornea faces -X (left), optic nerve exits +X (right).
const script = String.raw`
// Sclera: tough outer white cutaway shell (wraps +X back & -Z side, open at -X cornea and +Z cut)
addMesh(
  'Sclera',
  new THREE.SphereGeometry(1.56, 48, 32, Math.PI * 0.86, Math.PI * 1.02, 0, Math.PI),
  material(0xf0ede4, { side: THREE.DoubleSide, roughness: 0.55 }),
  [0, 0, 0]
);

// Retina: golden-amber neural cup lining the posterior 2/3 inside the sclera
addMesh(
  'Retina',
  new THREE.SphereGeometry(1.42, 44, 28, Math.PI * 0.86, Math.PI * 0.72, Math.PI * 0.08, Math.PI * 0.84),
  material(0xe6a145, { side: THREE.DoubleSide, roughness: 0.6 }),
  [0, 0, 0]
);
// Macula / fovea spot on the posterior optical axis
sphere('Retina_fovea', [1.36, 0.04, -0.06], 0.11, 0xc9533a);

// Cornea: translucent curved anterior window bulging toward -X
const cornea = addMesh(
  'Cornea',
  new THREE.SphereGeometry(0.84, 36, 24, Math.PI * 1.38, Math.PI * 1.24, Math.PI * 0.1, Math.PI * 0.8),
  translucent(0x9fd6f5, 0.48),
  [-1.24, 0, 0]
);
cornea.material.side = THREE.DoubleSide;

// Iris: colored muscular diaphragm ring with central pupil opening facing -X
ring('Iris', [-1.22, 0, 0], 0.56, [1, 0, 0], 0.18, 0x3b6fd9);

// Crystalline lens: biconvex transparent focusing lobe behind the iris
lobe('Lens', [-0.88, 0, 0], [0, 1, 0], 1.12, 0.44, 0xd8eef9, 0.78);

// Optic nerve exiting posteriorly and slightly inferiorly, with central retinal vessels
cylinder('OpticNerve', [1.42, -0.22, -0.06], [2.42, -0.38, -0.14], 0.24, 0xe5d3a4);
tube('OpticNerve_artery', [[1.40, -0.18, -0.02], [1.92, -0.26, -0.05], [2.40, -0.34, -0.10]], 0.032, 0xd9534f);
tube('OpticNerve_vein', [[1.40, -0.26, -0.10], [1.92, -0.34, -0.14], [2.40, -0.42, -0.18]], 0.032, 0x3b6fd9);
`;

export const humanEye: Figure = {
  id: 'human-eye',
  number: 14,
  title: 'Human eye',
  subject: 'Biology',
  caption: 'Sagittal section · refraction · photoreception',
  verified: true,
  cameraOrbit: '18deg 12deg auto',
  modelUrl: '/models/human-eye.glb',
  thumbnail: '/thumbs/human-eye.jpg',
  script,
  parts: [
    {
      id: 'cornea',
      name: 'Cornea',
      hint: '≈ 43 diopters',
      meshes: ['Cornea'],
      anchor: [-1.88, -0.06, 0.14],
      facts: [
        {label: 'Optical power', value: '≈ +43 diopters (~2/3)'},
        {label: 'Vascularity', value: 'avascular, transparent'},
      ],
      notes:
        'The cornea is the clear, curved anterior window of the eye. Because light passes from air into its dense collagen stroma, the cornea provides roughly two-thirds of the eye’s total focusing power, while remaining avascular and nourished by tears and aqueous humor.',
    },
    {
      id: 'iris',
      name: 'Iris',
      hint: 'pupil control',
      meshes: ['Iris'],
      anchor: [-1.28, 0.68, -0.16],
      facts: [
        {label: 'Pupil range', value: '2–8 mm'},
        {label: 'Muscles', value: 'sphincter & dilator'},
      ],
      notes:
        'The iris is a pigmented smooth-muscle ring suspended between the cornea and lens. Parasympathetic constriction shrinks the pupil in bright light to protect the retina and sharpen depth of field, while sympathetic dilation widens it in dim light.',
    },
    {
      id: 'lens',
      name: 'Crystalline lens',
      hint: 'accommodation',
      meshes: ['Lens'],
      anchor: [-0.82, -0.42, 0.24],
      facts: [
        {label: 'Optical power', value: '+15 to +29 diopters'},
        {label: 'Suspension', value: 'zonular fibers'},
      ],
      notes:
        'The flexible, transparent crystalline lens sits just behind the iris, suspended by zonular fibers attached to the ciliary muscle. When the ciliary muscle contracts, zonular tension relaxes and the elastic lens bulges rounder to focus on nearby objects (accommodation).',
    },
    {
      id: 'sclera',
      name: 'Sclera & vitreous chamber',
      hint: 'outer shell',
      meshes: ['Sclera'],
      anchor: [0.05, 1.48, -0.18],
      facts: [
        {label: 'Eyeball length', value: '≈ 24 mm'},
        {label: 'Vitreous volume', value: '≈ 4 mL (80% of eye)'},
      ],
      notes:
        'The tough, white collagenous sclera maintains eyeball shape and anchors the six extraocular muscles. Inside the posterior cavity, clear gelatinous vitreous humor presses the delicate retina smoothly against the choroid and sclera.',
    },
    {
      id: 'retina',
      name: 'Retina',
      hint: 'rods & cones',
      meshes: ['Retina'],
      anchor: [1.18, 0.62, -0.35],
      facts: [
        {label: 'Rods', value: '≈ 120 million (dim light)'},
        {label: 'Cones', value: '≈ 6 million (color, fovea)'},
      ],
      notes:
        'The retina lines the back of the eyeball with layered photoreceptors (rods and cones), bipolar cells, and ganglion cells. Cones packed in the central fovea deliver sharp color vision, while rods across the periphery detect faint light and motion.',
    },
    {
      id: 'optic-nerve',
      name: 'Optic nerve',
      hint: 'visual output',
      meshes: ['OpticNerve'],
      anchor: [2.15, -0.32, -0.04],
      facts: [
        {label: 'Axon count', value: '≈ 1.2 million'},
        {label: 'Exit point', value: 'optic disc (blind spot)'},
      ],
      notes:
        'Axons of retinal ganglion cells converge at the optic disc and exit the back of the eye as the optic nerve (CN II), alongside the central retinal artery and vein. Because the optic disc lacks rods and cones, it creates a natural physiological blind spot.',
    },
  ],
  layers: [
    {label: 'Anterior optics', meshes: ['Cornea', 'Iris', 'Lens']},
    {label: 'Posterior cup & nerve', meshes: ['Retina', 'OpticNerve']},
    {label: 'Outer sclera', meshes: ['Sclera']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the flexible structure whose curvature changes to focus near versus distant objects.',
      answer: 'lens',
      explain: 'The crystalline lens changes shape via ciliary muscle contraction and zonular tension during visual accommodation.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the neural layer containing rods and cones that converts light into electrical signals.',
      answer: 'retina',
      explain: 'The retina lines the posterior interior of the eye and houses rod and cone photoreceptors, including the cone-rich fovea.',
    },
    {
      kind: 'choice',
      prompt: 'Which structure provides the majority (~two-thirds) of the eye’s refractive focusing power?',
      options: ['Iris', 'Cornea', 'Crystalline lens', 'Vitreous humor'],
      answer: 1,
      explain: 'The air–cornea interface produces the steepest refractive index jump, giving the cornea ~43 diopters of fixed focusing power.',
    },
    {
      kind: 'choice',
      prompt: 'Why is there a small blind spot where the optic nerve leaves the retina?',
      options: [
        'The cornea blocks light at that angle',
        'The optic disc has no rods or cones',
        'The lens casts a permanent shadow',
        'Rods there respond only to infrared light',
      ],
      answer: 1,
      explain: 'Retinal ganglion axons and blood vessels pierce the retina at the optic disc, leaving no space for photoreceptors.',
    },
    {
      kind: 'type',
      prompt: 'How do the ciliary muscle and zonular fibers work together to let you read text held close to your face?',
      answer: 'The ciliary muscle contracts inward, reducing tension on the zonular fibers so the elastic lens springs into a rounder, thicker shape with stronger focusing power.',
      explain: 'Near accommodation requires ciliary contraction to slacken the suspensory zonules, letting the lens bulge.',
    },
  ],
};
