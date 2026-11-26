import type {Figure} from '../../types';

// Units: schematic focal scale. Thin converging lens at x = 0 with focal length f = 1.0,
// object at d_o = 1.8 (height h_o = 0.8), real inverted image at d_i = 2.25 (height h_i = -1.0),
// satisfying 1/d_o + 1/d_i = 1/1.8 + 1/2.25 = 1/f and magnification m = -d_i/d_o = -1.25.
const script = String.raw`
// Biconvex circular lens centered at origin, thin along X (0.42) and wide in YZ (2.5).
lobe('ConvergingLens', [0, 0, 0], [1, 0, 0], 0.42, 2.5, 0x6baed6, 0.42);
cylinder('OpticalAxis', [-2.4, 0, 0], [2.7, 0, 0], 0.02, 0x5f6a66);

sphere('FocalPoint_left', [-1.0, 0, 0], 0.08, 0xf0ad4e);
sphere('FocalPoint_right', [1.0, 0, 0], 0.08, 0xf0ad4e);

arrow('ObjectArrow', [-1.8, 0, 0], [-1.8, 0.8, 0], 0x3b6fd9, 0.042);
arrow('ImageArrow', [2.25, 0, 0], [2.25, -1.0, 0], 0xd9534f, 0.042);

// Three principal rays from object tip [-1.8, 0.8, 0] converging at image tip [2.25, -1.0, 0].
const rays = [
  ['p', [[-1.8, 0.8, 0], [0, 0.8, 0], [2.25, -1.0, 0]], 0x4fae5c],
  ['c', [[-1.8, 0.8, 0], [2.25, -1.0, 0]], 0xf0ad4e],
  ['f', [[-1.8, 0.8, 0], [0, -1.0, 0], [2.25, -1.0, 0]], 0x8e5bd0],
];
for (const [tag, pts, col] of rays) {
  for (let i = 0; i < pts.length - 1; i++) {
    cylinder('PrincipalRays_' + tag + i, pts[i], pts[i + 1], 0.02, col);
  }
}
`;

export const convexLens: Figure = {
  id: 'convex-lens',
  number: 20,
  title: 'Convex lens & ray optics',
  subject: 'Physics',
  caption: 'Thin converging lens · real image',
  verified: true,
  script,
  cameraOrbit: '14deg 14deg auto',
  parts: [
    {
      id: 'converging-lens',
      name: 'Biconvex lens',
      hint: 'f = 1.0 · >0',
      meshes: ['ConvergingLens'],
      anchor: [0.0, 1.18, 0.12],
      facts: [
        {label: 'Focal length f', value: 'positive (> 0)'},
        {label: 'Lens equation', value: '1/d_o + 1/d_i = 1/f'},
        {label: 'Power', value: 'P = 1/f (diopters)'},
      ],
      notes:
        'A biconvex lens is thicker at its center than at its edges, so glass refracts incoming parallel rays inward toward a common focal point. Its focal length f is positive by sign convention.',
    },
    {
      id: 'optical-axis',
      name: 'Optical axis',
      hint: 'symmetry axis',
      meshes: ['OpticalAxis'],
      anchor: [-2.25, -0.14, 0.05],
      facts: [
        {label: 'Passes through', value: 'center and both F'},
        {label: 'Axial ray', value: 'undeflected'},
      ],
      notes:
        'The optical axis is the line of symmetry passing straight through the center of the lens perpendicular to its surfaces. Rays traveling along the optical axis enter and leave without bending.',
    },
    {
      id: 'focal-points',
      name: 'Focal points (F)',
      hint: 'at ±f',
      meshes: ['FocalPoint'],
      anchor: [1.0, 0.16, 0.08],
      facts: [
        {label: 'Distance from lens', value: 'f = 1.0 unit'},
        {label: 'Parallel ray rule', value: 'refracts through F'},
      ],
      notes:
        'Because light can travel through a symmetric lens in either direction, it has two focal points at equal distance f on opposite sides. Parallel rays coming from the left converge at the right focal point F.',
    },
    {
      id: 'object-arrow',
      name: 'Object',
      hint: 'd_o = 1.8f',
      meshes: ['ObjectArrow'],
      anchor: [-1.8, 0.92, 0.05],
      facts: [
        {label: 'Object distance', value: 'd_o = 1.8 f'},
        {label: 'Orientation', value: 'upright (h_o > 0)'},
      ],
      notes:
        'The blue upright arrow represents the physical object placed beyond the front focal point (d_o > f). Every point on the object emits light rays in all directions; tracing three principal rays from its tip locates the image.',
    },
    {
      id: 'principal-rays',
      name: 'Principal light rays',
      hint: '3 ray rules',
      meshes: ['PrincipalRays'],
      anchor: [-0.85, 0.88, 0.05],
      facts: [
        {label: 'Parallel ray', value: 'bends through far F'},
        {label: 'Central ray', value: 'goes straight'},
        {label: 'Focal ray', value: 'exits parallel'},
      ],
      notes:
        'Three principal rays locate the image cleanly: the green ray enters parallel and exits through the far F; the amber central ray passes undeflected through the lens center; the violet ray passes through the near F and exits parallel.',
    },
    {
      id: 'real-image',
      name: 'Real inverted image',
      hint: 'm = −1.25×',
      meshes: ['ImageArrow'],
      anchor: [2.25, -1.12, 0.05],
      facts: [
        {label: 'Image distance', value: 'd_i = 2.25 f'},
        {label: 'Magnification', value: 'm = −d_i/d_o = −1.25'},
        {label: 'Type', value: 'real & inverted'},
      ],
      notes:
        'The converging rays actually intersect at d_i = 2.25 f on the opposite side, forming an inverted real image that can be projected onto a screen. Because d_o lies between f and 2f, the image is magnified (|m| > 1).',
    },
  ],
  layers: [
    {label: 'Principal rays', meshes: ['PrincipalRays']},
    {label: 'Focal points & axis', meshes: ['FocalPoint', 'OpticalAxis']},
    {label: 'Real image', meshes: ['ImageArrow']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the points on the axis where parallel incoming rays are brought to a focus.',
      answer: 'focal-points',
      explain:
        'Parallel rays entering a converging lens refract to meet at the focal point F at distance f from the lens.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the projected arrow formed where the refracted light rays physically intersect.',
      answer: 'real-image',
      explain:
        'The red inverted arrow is the real image formed where all three principal rays cross on the far side of the lens.',
    },
    {
      kind: 'choice',
      prompt: 'What kind of image is formed when an object is placed closer to a converging lens than its focal length (d_o < f)?',
      options: [
        'Real and inverted',
        'Virtual and upright (magnifier)',
        'Real and reduced',
        'No image can form',
      ],
      answer: 1,
      explain:
        'For d_o < f, exiting rays diverge and appear to trace back behind the object, forming an enlarged upright virtual image (magnifying glass).',
    },
    {
      kind: 'choice',
      prompt: 'Which principal ray passes through the thin lens without changing direction?',
      options: [
        'The ray entering parallel to the optical axis',
        'The ray passing through the near focal point',
        'The ray passing through the center of the lens',
        'Every ray entering above the axis',
      ],
      answer: 2,
      explain:
        'At the center of a thin lens the two faces are nearly parallel, so the central ray emerges essentially undeflected.',
    },
    {
      kind: 'type',
      prompt: 'Why can the image shown here be captured on a screen, unlike a virtual image?',
      answer:
        'The refracted rays physically converge and intersect at d_i on the far side of the lens, delivering light energy to that location.',
      explain:
        'A real image forms where light rays actually cross in space, so placing a screen at d_i captures a sharp focused image.',
    },
  ],
};
