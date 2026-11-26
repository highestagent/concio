import type {Figure} from '../../types';

// Units: linear transformation A = diag(1.85, 0.55, 1.15) acting on the unit sphere (‖v‖ = 1).
// Eigenvector 1 along +X has λ₁ = 1.85 (stretched); Eigenvector 2 along +Y has λ₂ = 0.55 (compressed).
// Sample non-eigenvector u = (0.60, 0.72, 0.3487), ‖u‖ = 1 -> Au = (1.11, 0.396, 0.401), rotated by 28.8°.
const script = String.raw`
const l1 = 1.85, l2 = 0.55, l3 = 1.15;

// Translucent unit sphere (input space)
sphere('UnitSphere', [0, 0, 0], 1.0, 0x9aa3a0, {
  material: translucent(0x9aa3a0, 0.16),
});

// Transformed ellipsoid A(S²) scaled along principal eigenvector axes
const ell = sphere('Ellipsoid', [0, 0, 0], 1.0, 0x3b6fd9, {
  material: translucent(0x3b6fd9, 0.24),
});
ell.scale.set(l1, l2, l3);

// Eigenvector 1 along +X (λ₁ = 1.85, stretched): input tip marker + output arrow
sphere('Eigen1_tip', [1.0, 0, 0], 0.055, 0xd9534f);
arrow('Eigen1_out', [0, 0, 0], [l1, 0, 0], 0xd9534f, 0.036);

// Eigenvector 2 along +Y (λ₂ = 0.55, compressed): thin input vector + bold output vector
arrow('Eigen2_in', [0, 0, 0], [0, 1.0, 0], 0x8e9894, 0.018);
arrow('Eigen2_out', [0, 0, 0], [0, l2, 0], 0x4fae5c, 0.038);

// Non-eigenvector sample vector u -> Au showing both scaling and direction shift (28.8°)
const u = [0.6, 0.72, 0.3487];
const Au = [l1 * u[0], l2 * u[1], l3 * u[2]];
arrow('SampleVec_in', [0, 0, 0], u, 0x5f6a66, 0.025);
arrow('SampleVec_out', [0, 0, 0], Au, 0xf08c2e, 0.032);
arc('ShiftAngle', [0, 0, 0], u, Au, 0.62, 0x101614);
`;

export const eigenvectors3d: Figure = {
  id: 'eigenvectors-3d',
  number: 56,
  title: '3D eigenvectors',
  subject: 'Math',
  caption: 'Unit sphere · ellipsoid · invariant axes',
  verified: true,
  cameraOrbit: '26deg 18deg auto',
  script,
  layers: [
    {label: 'Input & output spaces', meshes: ['UnitSphere', 'Ellipsoid']},
    {label: 'Eigenvectors', meshes: ['Eigen1', 'Eigen2']},
    {label: 'Direction shift (u → Au)', meshes: ['SampleVec', 'ShiftAngle']},
  ],
  parts: [
    {
      id: 'unit-sphere',
      name: 'Unit sphere (input)',
      hint: '‖v‖ = 1',
      meshes: ['UnitSphere'],
      anchor: [-0.85, 0.72, 0.32],
      facts: [
        {label: 'Domain', value: 'all unit directions'},
        {label: 'Radius', value: '1'},
      ],
      notes:
        'The translucent gray unit sphere holds every possible 3D input direction v of length 1. Watching how a matrix A deforms this sphere reveals its stretching and rotating action across all directions at once.',
    },
    {
      id: 'ellipsoid',
      name: 'Transformed ellipsoid',
      hint: 'image Av',
      meshes: ['Ellipsoid'],
      anchor: [-1.45, -0.35, 0.45],
      facts: [
        {label: 'Semi-axes', value: '(1.85, 0.55, 1.15)'},
        {label: 'Volume scale', value: 'det(A) = λ₁λ₂λ₃ ≈ 1.17'},
      ],
      notes:
        'Applying the linear map A maps the unit sphere onto this blue ellipsoid. For a symmetric matrix, the principal semi-axes of the ellipsoid point along the orthogonal eigenvectors, and their lengths are |λᵢ|.',
    },
    {
      id: 'eigenvector-1',
      name: 'Eigenvector 1 (λ₁ = 1.85)',
      hint: 'stretched',
      meshes: ['Eigen1'],
      anchor: [1.55, 0.14, 0.08],
      facts: [
        {label: 'Equation', value: 'Av₁ = 1.85 v₁'},
        {label: 'Direction shift', value: '0° (invariant)'},
        {label: 'Sphere → ellipsoid', value: '1.00 → 1.85'},
      ],
      notes:
        'The red vector along +X is an eigenvector with eigenvalue λ₁ = 1.85. The matrix stretches it from the unit sphere marker (r = 1) straight outward to the longest semi-axis (1.85) without changing its direction.',
    },
    {
      id: 'eigenvector-2',
      name: 'Eigenvector 2 (λ₂ = 0.55)',
      hint: 'compressed',
      meshes: ['Eigen2'],
      anchor: [0.06, 0.85, 0.06],
      facts: [
        {label: 'Equation', value: 'Av₂ = 0.55 v₂'},
        {label: 'Direction shift', value: '0° (invariant)'},
        {label: 'Sphere → ellipsoid', value: '1.00 → 0.55'},
      ],
      notes:
        'The vertical vector along +Y is an eigenvector with eigenvalue λ₂ = 0.55. Because 0 < λ₂ < 1, the transformation shrinks it from length 1.0 (gray) down to 0.55 (green) along the same line.',
    },
    {
      id: 'non-eigenvector',
      name: 'Non-eigenvector u → Au',
      hint: 'rotates 28.8°',
      meshes: ['SampleVec', 'ShiftAngle'],
      anchor: [0.85, 0.68, 0.48],
      facts: [
        {label: 'Input u', value: '(0.60, 0.72, 0.35)'},
        {label: 'Output Au', value: '(1.11, 0.40, 0.40)'},
        {label: 'Direction shift', value: '28.8° toward +X'},
      ],
      notes:
        'A generic unit vector u combines both eigenvectors, so stretching X by 1.85 while shrinking Y by 0.55 tilts Au = (1.11, 0.40, 0.40) away from u by 28.8°. Because Au does not lie on the same line as u, u is not an eigenvector.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the vector pair whose direction rotates by 28.8° under the transformation.',
      answer: 'non-eigenvector',
      explain: 'The dark input vector u and orange output vector Au do not stay collinear because u is a mix of axes with different eigenvalues.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the eigenvector whose length shrinks from 1.0 to 0.55 along the same vertical line.',
      answer: 'eigenvector-2',
      explain: 'The vertical eigenvector has eigenvalue λ₂ = 0.55, compressing it along +Y without rotating its direction.',
    },
    {
      kind: 'choice',
      prompt: 'What defines a nonzero vector v as an eigenvector of a matrix A?',
      options: [
        'Av = 0 for every v',
        'Av = λv for some scalar λ (same line)',
        '‖Av‖ = ‖v‖ (length never changes)',
        'Av is perpendicular to v',
      ],
      answer: 1,
      explain: 'An eigenvector keeps its span invariant: applying A only scales v by its eigenvalue λ.',
    },
    {
      kind: 'choice',
      prompt: 'For A = diag(1.85, 0.55, 1.15), by what factor does A scale volumes in 3D?',
      options: ['1.85 + 0.55 + 1.15 = 3.55', '1.85 × 0.55 × 1.15 ≈ 1.17', '1.85 − 0.55 = 1.30', '1.00'],
      answer: 1,
      explain: 'The determinant equals the product of the eigenvalues λ₁λ₂λ₃ ≈ 1.17, giving the volume ratio of the ellipsoid to the sphere.',
    },
    {
      kind: 'type',
      prompt: 'Why does the non-eigenvector u tilt toward the +X axis when transformed to Au?',
      answer: 'Because A stretches the x-component by 1.85 while shrinking the y-component by 0.55, pulling Au closer to the dominant +X eigenvector.',
      explain: 'Different eigenvalues scale each component unevenly: larger λ₁ amplifies x relative to y, rotating u toward the +X axis.',
    },
  ],
};
