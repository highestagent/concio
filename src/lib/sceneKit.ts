/**
 * Concio scene kit: small geometry helpers that run inside the three-live
 * sandbox ahead of every figure script, curated or generated.
 *
 * Why: positioning cylinders and lobes by hand is where generated scenes go
 * wrong (bonds that miss their atoms). With `bond(name, from, to)` the
 * geometry is correct by construction, and the scripts Gemini writes are
 * shorter, faster to generate and easier to repair.
 *
 * All positions are [x, y, z] arrays. Every helper names its mesh, adds it to
 * `scene` and returns it.
 */
export const SCENE_KIT = String.raw`
const CPK = { H: 0xf4f5f4, C: 0x3d4643, N: 0x3b5bdb, O: 0xe5483b, F: 0x7ccf5a, Na: 0x8e5bd0, Mg: 0x4fa36b,
  P: 0xf08c2e, S: 0xe8c547, Cl: 0x4daa57, K: 0x8f40d4, Ca: 0x3d9a6b, Fe: 0xd97a3a };
const ATOM_RADIUS = { H: 0.2, C: 0.3, N: 0.29, O: 0.3, F: 0.28, Na: 0.38, Mg: 0.36, P: 0.34, S: 0.34,
  Cl: 0.4, K: 0.42, Ca: 0.4, Fe: 0.34 };
const __UP = new THREE.Vector3(0, 1, 0);
const __v = (p) => (Array.isArray(p) ? new THREE.Vector3(p[0], p[1], p[2]) : p.clone());
// three-live's sandbox mis-applies setFromUnitVectors called on mesh.quaternion
// directly, so rotations are computed on a fresh quaternion and copied over.
const __turn = (from, to) => new THREE.Quaternion().setFromUnitVectors(__v(from).normalize(), __v(to).normalize());
const __orient = (mesh, from, to) => { mesh.quaternion.copy(__turn(from, to)); return mesh; };

function material(color, options) {
  return new THREE.MeshStandardMaterial(Object.assign(
    { color: color === undefined ? 0x9aa3a0 : color, roughness: 0.45, metalness: 0.0 }, options || {}));
}
function translucent(color, opacity) {
  return material(color, { transparent: true, opacity: opacity === undefined ? 0.4 : opacity, depthWrite: false, roughness: 0.7 });
}
function addMesh(name, geometry, mat, position) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.name = name;
  if (position) mesh.position.copy(__v(position));
  scene.add(mesh);
  return mesh;
}
function sphere(name, position, radius, color, options) {
  return addMesh(name, new THREE.SphereGeometry(radius, 28, 20), options && options.material ? options.material : material(color, options), position);
}
function atom(name, element, position, radius) {
  const r = radius === undefined ? (ATOM_RADIUS[element] || 0.3) : radius;
  return addMesh(name, new THREE.SphereGeometry(r, 32, 22), material(CPK[element] === undefined ? 0xb7bdba : CPK[element], { roughness: 0.4 }), position);
}
function cylinder(name, from, to, radius, color, options) {
  const a = __v(from), b = __v(to);
  const d = b.clone().sub(a);
  const mesh = addMesh(name, new THREE.CylinderGeometry(radius, radius, d.length(), 24), material(color, options));
  mesh.position.copy(a.clone().add(b).multiplyScalar(0.5));
  __orient(mesh, __UP, d.normalize());
  return mesh;
}
function bond(name, from, to, radius, color) {
  return cylinder(name, from, to, radius === undefined ? 0.06 : radius, color === undefined ? 0x8e9894 : color, { roughness: 0.55, metalness: 0.1 });
}
function lobe(name, center, direction, length, width, color, opacity) {
  const mesh = addMesh(name, new THREE.SphereGeometry(0.5, 36, 24),
    opacity === undefined || opacity >= 1 ? material(color) : translucent(color, opacity), center);
  mesh.scale.set(width, length, width);
  __orient(mesh, __UP, __v(direction).normalize());
  return mesh;
}
function tube(name, points, radius, color, options) {
  const pts = points.map(__v);
  const center = new THREE.Vector3();
  for (let i = 0; i < pts.length; i++) center.add(pts[i]);
  if (pts.length > 0) center.multiplyScalar(1 / pts.length);
  const rel = pts.map((p) => p.clone().sub(center));
  const curve = new THREE.CatmullRomCurve3(rel);
  const segs = Math.min(96, Math.max(24, rel.length * 4));
  return addMesh(name, new THREE.TubeGeometry(curve, segs, radius, 10, false), material(color, options), center);
}
function arrow(name, from, to, color, radius) {
  const r = radius === undefined ? 0.03 : radius;
  const a = __v(from), b = __v(to);
  const dir = b.clone().sub(a).normalize();
  const head = Math.min(r * 6, b.distanceTo(a) * 0.35);
  const neck = b.clone().sub(dir.clone().multiplyScalar(head));
  const shaft = cylinder(name, a, neck, r, color);
  const tip = addMesh(name + '_head', new THREE.ConeGeometry(r * 2.6, head, 24), material(color), neck.clone().add(dir.clone().multiplyScalar(head / 2)));
  __orient(tip, __UP, dir);
  return shaft;
}
function ring(name, center, radius, normal, thickness, color, options) {
  const mesh = addMesh(name, new THREE.TorusGeometry(radius, thickness === undefined ? 0.02 : thickness, 12, 96), material(color, options), center);
  __orient(mesh, new THREE.Vector3(0, 0, 1), __v(normal || [0, 0, 1]).normalize());
  return mesh;
}
function arc(name, center, fromDirection, toDirection, radius, color) {
  const x = __v(fromDirection).normalize();
  const t = __v(toDirection).normalize();
  let z = new THREE.Vector3().crossVectors(x, t);
  // Opposite directions (a 180° angle) don't define a plane: draw the arc in
  // the view plane, or the horizontal plane if the line points at the viewer.
  if (z.length() < 1e-5) z =Math.abs(x.z) > 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
  z.normalize();
  const angle = Math.acos(Math.max(-1, Math.min(1, x.dot(t))));
  const mesh = addMesh(name, new THREE.TorusGeometry(radius, 0.008, 8, 64, angle), material(color === undefined ? 0x101614 : color, { roughness: 0.9 }), center);
  // Torus arcs start on +X in the XY plane: turn the plane to face z, then spin it so the arc starts on x.
  const tilt = __turn(new THREE.Vector3(0, 0, 1), z);
  const start = new THREE.Vector3(1, 0, 0).applyQuaternion(tilt);
  const spin = start.dot(x) < -0.9999 ? new THREE.Quaternion().setFromAxisAngle(z, Math.PI) : __turn(start, x);
  mesh.quaternion.copy(new THREE.Quaternion().multiplyQuaternions(spin, tilt));
  return mesh;
}
function box(name, position, size, color, options) {
  return addMesh(name, new THREE.BoxGeometry(size[0], size[1], size[2]), material(color, options), position);
}
function disc(name, center, radius, normal, color, opacity) {
  const mesh = addMesh(name, new THREE.CylinderGeometry(radius, radius, 0.004, 64), translucent(color, opacity === undefined ? 0.18 : opacity), center);
  __orient(mesh, __UP, __v(normal || [0, 1, 0]).normalize());
  return mesh;
}

// Molecular geometry: unit bond directions for VSEPR shapes, +Y up, viewer at +Z.
function bondDirections(shape, angleDeg) {
  const D = Math.PI / 180;
  const pyramid = (theta) => {
    // Three bonds with mutual angle theta, symmetric about -Y.
    const c = -Math.sqrt(Math.max(0, (2 * Math.cos(theta * D) + 1) / 3));
    const s = Math.sqrt(1 - c * c);
    return [90, 210, 330].map((a) => [s * Math.cos(a * D), c, s * Math.sin(a * D)]);
  };
  switch (shape) {
    case 'linear': return [[-1, 0, 0], [1, 0, 0]];
    case 'bent': {
      const h = (angleDeg || 104.5) / 2 * D;
      return [[-Math.sin(h), -Math.cos(h), 0], [Math.sin(h), -Math.cos(h), 0]];
    }
    case 'trigonalPlanar': return [90, 210, 330].map((a) => [Math.cos(a * D), Math.sin(a * D), 0]);
    case 'trigonalPyramidal': return pyramid(angleDeg || 107);
    case 'tetrahedral': return [[0, 1, 0]].concat(pyramid(109.47));
    case 'trigonalBipyramidal': return [[0, 1, 0], [0, -1, 0]].concat([90, 210, 330].map((a) => [Math.cos(a * D), 0, Math.sin(a * D)]));
    case 'octahedral': return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    default: throw new Error('bondDirections: unknown shape ' + shape);
  }
}
function along(origin, direction, distance) {
  const o = __v(origin), d = __v(direction).normalize();
  return [o.x + d.x * distance, o.y + d.y * distance, o.z + d.z * distance];
}
function lonePair(name, atomPosition, direction, element) {
  const r = ATOM_RADIUS[element || 'N'] || 0.3;
  return lobe(name, along(atomPosition, direction, r + 0.22), direction, 0.5, 0.3, 0x8e9894, 0.38);
}

scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe5e2, 1.1));
const __key = new THREE.DirectionalLight(0xffffff, 1.6);
__key.position.set(2, 3, 4);
scene.add(__key);
`;

/**
 * Prepended to generated (unreviewed) figures only: atoms always use the
 * kit's ball-and-stick sizes. Models tend to pass covalent or van der Waals
 * radii, which makes atoms swallow their bonds.
 */
export const GENERATED_GUARD = String.raw`
const __kitAtom = atom;
atom = function (name, element, position) { return __kitAtom(name, element, position); };
`;

/** Helper reference given to Gemini when it writes a scene. */
export const SCENE_KIT_DOCS = `Helpers already defined (use them; all positions are [x, y, z] arrays; each adds a named mesh to the scene and returns it):
- atom(name, element, position, radius?)  CPK-colored sphere. element: 'H','C','N','O','F','Na','Mg','P','S','Cl','K','Ca','Fe'.
- sphere(name, position, radius, color)
- bond(name, from, to, radius = 0.06, color?)  cylinder exactly between two points (use for bonds, rods, links).
- cylinder(name, from, to, radius, color)
- lobe(name, center, direction, length, width, color, opacity?)  ellipsoid along a direction (orbitals, lone pairs, chambers).
- tube(name, points[], radius, color)  smooth tube through points (backbones, wires, vessels, field lines).
- arrow(name, from, to, color, radius = 0.03)  vector or force arrow.
- ring(name, center, radius, normal, thickness = 0.02, color)  torus ring facing \`normal\`.
- arc(name, center, fromDirection, toDirection, radius, color?)  thin arc marking an angle between two directions.
- box(name, position, [w, h, d], color)
- disc(name, center, radius, normal, color, opacity = 0.18)  thin translucent disc (planes, membranes, cross-sections).
- bondDirections(shape, angleDeg?) unit directions for molecular shapes: 'linear', 'bent' (angle, default 104.5), 'trigonalPlanar', 'trigonalPyramidal' (angle, default 107), 'tetrahedral', 'trigonalBipyramidal', 'octahedral'. For a central atom with lone pairs, the lone pairs point the opposite way (e.g. [0, 1, 0] for trigonalPyramidal).
- along(origin, direction, distance) -> point. Use it with bondDirections and a real bond length to place atoms.
- lonePair(name, atomPosition, direction, element) translucent lone-pair lobe placed just outside the atom.
- material(color, options?) and translucent(color, opacity?) return MeshStandardMaterials for custom THREE.Mesh objects.
- CPK and ATOM_RADIUS lookup tables. Lights are already in the scene.

Example (water, units ångströms):
const O = [0, 0, 0];
atom('Oxygen', 'O', O);
bondDirections('bent', 104.5).forEach((d, i) => {
  const h = along(O, d, 0.96);
  atom('Hydrogen_' + (i + 1), 'H', h);
  bond('Bond_' + (i + 1), O, h);
});
const t = 57.5 * Math.PI / 180;
lonePair('LonePair_1', O, [0, Math.cos(t), Math.sin(t)], 'O');
lonePair('LonePair_2', O, [0, Math.cos(t), -Math.sin(t)], 'O');
const H = bondDirections('bent', 104.5);
arc('BondAngle', O, H[0], H[1], 0.42);`;
