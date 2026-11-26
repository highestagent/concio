import type {Figure} from '../../types';

// Units: schematic spatial scale. Equilateral crown-glass prism (apex angle A = 60°, radius 1.25).
// Refractive index increases at shorter wavelengths (normal dispersion): in crown glass,
// n(red ≈ 650 nm) ≈ 1.514, n(green ≈ 530 nm) ≈ 1.520, n(violet ≈ 400 nm) ≈ 1.532.
// Ray refraction angles inside the script use slightly amplified n (1.48, 1.56, 1.65) for 3D clarity.
const script = String.raw`
const R = 1.25, DEPTH = 1.3;
const prism = addMesh(
  'GlassPrism',
  new THREE.CylinderGeometry(R, R, DEPTH, 3),
  translucent(0x8ecae6, 0.34)
);
prism.rotation.x = -Math.PI / 2;

// Entry point on left face (runs from (-R*sqrt3/2, -R/2) to (0, R)) at midpoint.
const S3 = Math.sqrt(3);
const pIn = [(-R * S3) / 4, R / 4, 0];
const pStart = [-2.25, 0.0, 0];
cylinder('IncidentRay', pStart, pIn, 0.032, 0xf4f5f4, { emissive: 0x333333 });

// Dashed normal line perpendicular to left face (outward normal (-sqrt3/2, +0.5)).
for (let k = -2; k <= 2; k++) {
  const c = k * 0.22;
  const a = [pIn[0] + (-S3 / 2) * (c - 0.06), pIn[1] + 0.5 * (c - 0.06), 0];
  const b = [pIn[0] + (-S3 / 2) * (c + 0.06), pIn[1] + 0.5 * (c + 0.06), 0];
  cylinder('NormalLine_' + (k + 3), a, b, 0.013, 0x5f6a66);
}

// Trace each wavelength through the left and right faces by exact Snell's law.
const theta1 = (40 * Math.PI) / 180; // angle between incident (+10°) and inward normal (-30°)
const bands = [
  ['RedRay', 1.48, 0xd9534f],
  ['GreenRay', 1.56, 0x4fae5c],
  ['VioletRay', 1.65, 0x8e5bd0],
];
for (const [name, n, col] of bands) {
  const theta2 = Math.asin(Math.sin(theta1) / n);
  const alphaIn = -Math.PI / 6 + theta2; // interior ray angle
  const dx = Math.cos(alphaIn), dy = Math.sin(alphaIn);
  // Right face line: sqrt(3)*x + y = R. Solve for parameter t from pIn.
  const tExit = (R - S3 * pIn[0] - pIn[1]) / (S3 * dx + dy);
  const pExit = [pIn[0] + tExit * dx, pIn[1] + tExit * dy, 0];
  const theta3 = Math.PI / 6 - alphaIn; // angle relative to right-face outward normal (+30°)
  const theta4 = Math.asin(Math.min(0.995, n * Math.sin(theta3)));
  const alphaOut = Math.PI / 6 - theta4;
  const pEnd = [pExit[0] + 1.55 * Math.cos(alphaOut), pExit[1] + 1.55 * Math.sin(alphaOut), 0];
  cylinder(name + '_in', pIn, pExit, 0.024, col);
  cylinder(name + '_out', pExit, pEnd, 0.024, col);
}
`;

export const prismDispersion: Figure = {
  id: 'prism-dispersion',
  number: 21,
  title: 'Prism dispersion',
  subject: 'Physics',
  caption: 'White light · chromatic dispersion',
  verified: true,
  script,
  cameraOrbit: '16deg 18deg auto',
  parts: [
    {
      id: 'glass-prism',
      name: 'Triangular glass prism',
      hint: 'n ≈ 1.52',
      meshes: ['GlassPrism'],
      anchor: [0.0, 1.12, 0.15],
      facts: [
        {label: 'Apex angle A', value: '60°'},
        {label: 'Crown glass n', value: '≈ 1.52'},
        {label: 'Snell’s law', value: 'n₁ sin θ₁ = n₂ sin θ₂'},
      ],
      notes:
        'Because the two faces of a triangular prism are angled rather than parallel, light refracts in the same rotational sense at both interfaces. Glass slows shorter wavelengths more than longer ones, separating colors by angle.',
    },
    {
      id: 'incident-ray',
      name: 'Incident white ray',
      hint: 'white light',
      meshes: ['IncidentRay'],
      anchor: [-1.75, 0.16, 0.08],
      facts: [
        {label: 'Spectrum', value: '400–700 nm mix'},
        {label: 'Speed in air', value: 'n_air ≈ 1.0003'},
      ],
      notes:
        'White light is a superposition of all visible wavelengths traveling together at essentially speed c in air. Until it enters a dispersive medium, every wavelength travels along the exact same ray.',
    },
    {
      id: 'normal-line',
      name: 'Normal reference line',
      hint: '⊥ to face',
      meshes: ['NormalLine'],
      anchor: [-0.95, 0.62, 0.06],
      facts: [
        {label: 'Angle', value: '90° to surface'},
        {label: 'Measures', value: 'θ₁ and θ₂'},
      ],
      notes:
        'Optical angles of incidence θ₁ and refraction θ₂ are always measured relative to the surface normal—the line perpendicular to the glass face at the point of entry. Entering a denser medium (n₂ > n₁) bends rays toward the normal.',
    },
    {
      id: 'red-ray',
      name: 'Red refracted ray',
      hint: '~650 nm · min',
      meshes: ['RedRay'],
      anchor: [1.65, -0.52, 0.06],
      facts: [
        {label: 'Wavelength λ', value: '≈ 650 nm'},
        {label: 'Crown glass n', value: '≈ 1.514'},
        {label: 'Deviation', value: 'smallest angle'},
      ],
      notes:
        'Red light has the longest visible wavelength and lowest refractive index in glass (~1.514). Because it travels faster inside the glass than shorter wavelengths, it bends the least at both prism faces.',
    },
    {
      id: 'green-ray',
      name: 'Green refracted ray',
      hint: '~530 nm',
      meshes: ['GreenRay'],
      anchor: [1.55, -0.82, 0.06],
      facts: [
        {label: 'Wavelength λ', value: '≈ 530 nm'},
        {label: 'Crown glass n', value: '≈ 1.520'},
      ],
      notes:
        'Green light sits near the middle of the visible spectrum with an intermediate refractive index (~1.520 in crown glass). It refracts more strongly than red light but less than blue and violet light.',
    },
    {
      id: 'violet-ray',
      name: 'Violet refracted ray',
      hint: '~400 nm · max',
      meshes: ['VioletRay'],
      anchor: [1.22, -1.25, 0.06],
      facts: [
        {label: 'Wavelength λ', value: '≈ 400 nm'},
        {label: 'Crown glass n', value: '≈ 1.532'},
        {label: 'Deviation', value: 'steepest angle'},
      ],
      notes:
        'Violet light has the shortest visible wavelength (~400 nm) and highest refractive index in glass (~1.532). Because its phase velocity drops the most inside the prism, it undergoes the steepest overall deviation.',
    },
  ],
  layers: [
    {label: 'Normal reference', meshes: ['NormalLine']},
    {label: 'Refracted spectrum', meshes: ['RedRay', 'GreenRay', 'VioletRay']},
    {label: 'Glass prism', meshes: ['GlassPrism']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the visible wavelength band that undergoes the steepest bend through the prism.',
      answer: 'violet-ray',
      explain:
        'Violet light (~400 nm) experiences the highest refractive index in glass, so it slows the most and deviates the furthest.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the dashed construction line used to define the angles of incidence and refraction.',
      answer: 'normal-line',
      explain:
        'Angles θ₁ and θ₂ in Snell’s law are always measured from the normal line perpendicular to the surface.',
    },
    {
      kind: 'choice',
      prompt: 'Why does violet light bend more than red light in crown glass?',
      options: [
        'Violet light has a higher refractive index n in glass',
        'Violet light has a longer wavelength',
        'Red light is absorbed and re-emitted straight',
        'Prism faces are curved for violet light',
      ],
      answer: 0,
      explain:
        'In normal dispersion, refractive index n(λ) increases as wavelength decreases, so n_violet > n_red and Snell’s law yields a larger bend.',
    },
    {
      kind: 'choice',
      prompt: 'When light crosses from air (n ≈ 1.0) into glass (n ≈ 1.52) at an angle, how does the ray bend?',
      options: [
        'Away from the normal',
        'Toward the normal',
        'Parallel to the surface',
        'It does not bend',
      ],
      answer: 1,
      explain:
        'Since n₂ > n₁, Snell’s law (n₁ sin θ₁ = n₂ sin θ₂) gives θ₂ < θ₁, bending the ray toward the normal.',
    },
    {
      kind: 'type',
      prompt: 'Why does a flat glass window pane not split sunlight into a rainbow the way a prism does?',
      answer:
        'Its entrance and exit faces are parallel, so the second refraction bends every wavelength back parallel to the original ray, leaving the colors recombined.',
      explain:
        'On a parallel-sided slab, the second interface reverses the angular spread created at the first face; a prism’s tilted faces add the deviations instead of canceling them.',
    },
  ],
};
