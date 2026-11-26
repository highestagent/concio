import type {Figure} from '../../types';

// Units: unit circle of radius R = 1.0 in XY plane at z = -1.55.
// Helix traces one full 2π period from θ₀ = 52° to θ₀ + 2π as z advances from -1.55 to +1.65 (pitch L = 3.2).
// Sine wave projects onto YZ plane at x = -1.55; Cosine wave projects onto XZ plane at y = -1.45.
const script = String.raw`
const R = 1.0, z0 = -1.55, L = 3.2;
const theta0 = 52 * Math.PI / 180;

function centeredTube(name, pts, rad, color) {
  let cx = 0, cy = 0, cz = 0;
  for (const p of pts) { cx += p[0]; cy += p[1]; cz += p[2]; }
  cx /= pts.length; cy /= pts.length; cz /= pts.length;
  const rel = pts.map((p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
  const m = tube(name, rel, rad, color);
  m.position.set(cx, cy, cz);
  return m;
}

// Unit circle at z = z0
ring('UnitCircle', [0, 0, z0], R, [0, 0, 1], 0.026, 0x46514d);

// Rotating radius arm & point P = (cos θ₀, sin θ₀, z0), plus +X reference ray
const px = R * Math.cos(theta0), py = R * Math.sin(theta0);
cylinder('RadiusArm_ref', [0, 0, z0], [R, 0, z0], 0.012, 0xb7bdba);
arrow('RadiusArm', [0, 0, z0], [px, py, z0], 0xd9534f, 0.03);
sphere('CirclePoint', [px, py, z0], 0.08, 0xd9534f);

// Phase angle arc at θ₀
arc('PhaseAngle', [0, 0, z0], [1, 0, 0], [px, py, 0], 0.42, 0xf08c2e);

// 3D Helix, Sine wave on YZ plane (x = -1.55), and Cosine wave on XZ plane (y = -1.45)
const helixPts = [], sinPts = [], cosPts = [];
const N = 80;
for (let i = 0; i <= N; i++) {
  const u = i / N;
  const th = theta0 + u * Math.PI * 2;
  const z = z0 + u * L;
  helixPts.push([R * Math.cos(th), R * Math.sin(th), z]);
  sinPts.push([-1.55, R * Math.sin(th), z]);
  cosPts.push([R * Math.cos(th), -1.45, z]);
}
centeredTube('HelixTrace', helixPts, 0.032, 0xf08c2e);
centeredTube('SineWave', sinPts, 0.03, 0x3b6fd9);
centeredTube('CosineWave', cosPts, 0.03, 0x4fae5c);
`;

export const trigHelix: Figure = {
  id: 'trig-helix',
  number: 55,
  title: 'Unit circle to sine & cosine',
  subject: 'Math',
  caption: 'Unit circle · helix · sine & cosine',
  verified: true,
  cameraOrbit: '32deg 20deg auto',
  script,
  layers: [
    {label: 'Unit circle & angle', meshes: ['UnitCircle', 'RadiusArm', 'CirclePoint', 'PhaseAngle']},
    {label: '3D circular helix', meshes: ['HelixTrace']},
    {label: 'Sine & cosine waves', meshes: ['SineWave', 'CosineWave']},
  ],
  parts: [
    {
      id: 'unit-circle',
      name: 'Unit circle',
      hint: 'x² + y² = 1',
      meshes: ['UnitCircle'],
      anchor: [-0.88, 0.65, -1.55],
      facts: [
        {label: 'Equation', value: 'x² + y² = 1'},
        {label: 'Period', value: '2π rad (360°)'},
      ],
      notes:
        'A point moving at constant angular rate around the unit circle traces x = cosθ and y = sinθ simultaneously. Viewing the circle head-on along the z-axis collapses the 3D helix right onto this ring.',
    },
    {
      id: 'radius-arm',
      name: 'Rotating radius & point',
      hint: '(cos θ, sin θ)',
      meshes: ['RadiusArm', 'CirclePoint'],
      anchor: [0.72, 0.88, -1.55],
      facts: [
        {label: 'Coordinates', value: '(cosθ, sinθ)'},
        {label: 'Norm', value: 'cos²θ + sin²θ = 1'},
      ],
      notes:
        'The rotating radius arm points from the center of the unit circle to (cosθ, sinθ) at the starting phase θ₀ = 52°. Its horizontal shadow gives cosθ and its vertical height gives sinθ.',
    },
    {
      id: 'phase-angle',
      name: 'Phase angle θ',
      hint: 'θ = 52°',
      meshes: ['PhaseAngle'],
      anchor: [0.46, 0.18, -1.55],
      facts: [
        {label: 'Measured from', value: '+X axis'},
        {label: 'Shown phase', value: '52° (0.91 rad)'},
      ],
      notes:
        'The phase angle θ is measured counterclockwise from the positive x-axis. Advancing θ linearly with z unrolls circular rotation into sinusoidal waves along the z axis.',
    },
    {
      id: 'helix-trace',
      name: '3D circular helix',
      hint: 'e^(iθ) helix',
      meshes: ['HelixTrace'],
      anchor: [0.95, 0.45, 0.15],
      facts: [
        {label: 'Parametric curve', value: '(cosθ, sinθ, z)'},
        {label: 'Complex form', value: 'e^(iθ) = cosθ + i sinθ'},
      ],
      notes:
        'Stretching circular motion along a third axis z turns the unit circle into a 3D helix—a geometric picture of Euler’s complex exponential e^(iθ). Both sine and cosine are just perpendicular side shadows of this single helix.',
    },
    {
      id: 'sine-wave',
      name: 'Sine wave (YZ plane)',
      hint: 'y = sin θ',
      meshes: ['SineWave'],
      anchor: [-1.55, 1.05, 0.15],
      facts: [
        {label: 'Projection', value: 'side view (x collapsed)'},
        {label: 'Amplitude / Period', value: '1 / 2π'},
        {label: 'Symmetry', value: 'odd: sin(−θ) = −sinθ'},
      ],
      notes:
        'Projecting the helix onto the vertical YZ wall keeps only the vertical y = sinθ coordinate against phase z. Starting at θ₀ = 52°, the wave rises toward its peak +1 at 90° and sweeps a full cycle.',
    },
    {
      id: 'cosine-wave',
      name: 'Cosine wave (XZ plane)',
      hint: 'x = cos θ',
      meshes: ['CosineWave'],
      anchor: [0.5, -1.45, 0.4],
      facts: [
        {label: 'Projection', value: 'top view (y collapsed)'},
        {label: 'Phase shift', value: 'cosθ = sin(θ + π/2)'},
        {label: 'Symmetry', value: 'even: cos(−θ) = cosθ'},
      ],
      notes:
        'Projecting the same helix straight down onto the horizontal XZ floor tracks the horizontal coordinate x = cosθ. Cosine has the identical wave shape as sine, simply shifted 90° (π/2) earlier in phase.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the side projection curve that plots vertical height y = sinθ against phase.',
      answer: 'sine-wave',
      explain: 'The blue curve on the vertical YZ plane records the y-coordinate sinθ of the helix as phase advances.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the 3D curve whose side and top shadows produce both sine and cosine.',
      answer: 'helix-trace',
      explain: 'The orange circular helix (cosθ, sinθ, z) projects onto the YZ plane as sinθ and onto the XZ plane as cosθ.',
    },
    {
      kind: 'choice',
      prompt: 'How are the sine and cosine projections related in phase?',
      options: [
        'They are 180° out of phase',
        'Cosine leads sine by 90° (π/2): cosθ = sin(θ + π/2)',
        'They have different periods',
        'Cosine has half the amplitude of sine',
      ],
      answer: 1,
      explain: 'Because cosθ and sinθ come from orthogonal projections of the same unit circle, they are 90° (π/2) out of phase.',
    },
    {
      kind: 'choice',
      prompt: 'Which Pythagorean identity expresses that the helix always stays at unit radius from the z-axis?',
      options: ['sinθ + cosθ = 1', 'cos²θ − sin²θ = 1', 'cos²θ + sin²θ = 1', 'tan²θ + 1 = cos²θ'],
      answer: 2,
      explain: 'Every point (cosθ, sinθ) lies on the unit circle x² + y² = 1, so cos²θ + sin²θ = 1 for every θ.',
    },
    {
      kind: 'type',
      prompt: 'What happens to the two wave projections if you view the 3D helix straight down the z-axis?',
      answer: 'The z coordinate collapses and the helix projects directly onto the unit circle x² + y² = 1.',
      explain: 'Looking along the z-axis flattens (cosθ, sinθ, z) to (cosθ, sinθ), recovering the original unit circle.',
    },
  ],
};
