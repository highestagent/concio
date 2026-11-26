/**
 * World-space bounding boxes per node name, read from the glTF that three-live
 * compiled. Lets any figure (including generated ones) get callout anchors and
 * a true center without running code outside the sandbox.
 */
export type Vec3 = [number, number, number];
export interface Box {
  min: Vec3;
  max: Vec3;
}

interface GltfNode {
  name?: string;
  mesh?: number;
  children?: number[];
  matrix?: number[];
  translation?: number[];
  rotation?: number[];
  scale?: number[];
}

interface Gltf {
  scenes?: {nodes?: number[]}[];
  scene?: number;
  nodes?: GltfNode[];
  meshes?: {primitives: {attributes: {POSITION?: number}}[]}[];
  accessors?: {min?: number[]; max?: number[]}[];
}

type Mat4 = number[]; // column-major, like glTF

const IDENTITY: Mat4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

function compose(t: number[] = [0, 0, 0], r: number[] = [0, 0, 0, 1], s: number[] = [1, 1, 1]): Mat4 {
  const [x, y, z, w] = r;
  const [sx, sy, sz] = s;
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    t[0], t[1], t[2], 1,
  ];
}

function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Array<number>(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + r] * b[c * 4 + k];
      out[c * 4 + r] = sum;
    }
  return out;
}

function apply(m: Mat4, p: Vec3): Vec3 {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ];
}

function grow(box: Box | undefined, p: Vec3): Box {
  if (!box) return {min: [...p], max: [...p]};
  for (let i = 0; i < 3; i++) {
    box.min[i] = Math.min(box.min[i], p[i]);
    box.max[i] = Math.max(box.max[i], p[i]);
  }
  return box;
}

export function boundsByNodeName(gltf: Gltf): {nodes: Map<string, Box>; all: Box | null} {
  const nodes = new Map<string, Box>();
  let all: Box | undefined;
  const roots = gltf.scenes?.[gltf.scene ?? 0]?.nodes ?? [];

  const visit = (index: number, parent: Mat4) => {
    const node = gltf.nodes?.[index];
    if (!node) return;
    const local = node.matrix ?? compose(node.translation, node.rotation, node.scale);
    const world = multiply(parent, local);
    if (node.mesh !== undefined) {
      let box: Box | undefined;
      for (const prim of gltf.meshes?.[node.mesh]?.primitives ?? []) {
        const acc = prim.attributes.POSITION === undefined ? undefined : gltf.accessors?.[prim.attributes.POSITION];
        if (!acc?.min || !acc.max) continue;
        const [x0, y0, z0] = acc.min;
        const [x1, y1, z1] = acc.max;
        for (const corner of [
          [x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0],
          [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1],
        ] as Vec3[]) {
          const p = apply(world, corner);
          box = grow(box, p);
          all = grow(all, p);
        }
      }
      if (box && node.name) nodes.set(node.name, box);
    }
    for (const child of node.children ?? []) visit(child, world);
  };
  for (const root of roots) visit(root, IDENTITY);
  return {nodes, all: all ?? null};
}

export const centerOf = (b: Box): Vec3 => [0, 1, 2].map((i) => (b.min[i] + b.max[i]) / 2) as Vec3;

/** Does a scene mesh name belong to a part key? Keys match exactly or as a `Key_` prefix. */
export function meshMatches(meshName: string, key: string): boolean {
  return meshName === key || meshName.startsWith(key + '_');
}
