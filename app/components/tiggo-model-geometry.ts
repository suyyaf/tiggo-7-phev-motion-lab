import * as THREE from "three";

/**
 * A stylized procedural Tiggo 7 PHEV, built in code.
 *
 * Proportions are read off the one official render the repo has
 * (`public/assets/tiggo/raw/tiggo-7-csh-official-front-left.jpg`): 4.5 m long,
 * 1.86 m wide, 1.70 m tall, 2.67 m wheelbase, 18" wheels. It is NOT official
 * Tiggo geometry and NOT a licensed model — no external mesh is used.
 *
 * How it is built, in order, so the next person can edit it:
 *   1. `KEYS` — height / width envelopes keyed along the length of the car.
 *   2. `ringAt(x)` — one closed cross-section at any x: a 14-point loop
 *      (top centre → roof rail → glass → shoulder → door → cladding → rocker →
 *      underbody → mirror), sampled with a uniform Catmull-Rom.
 *   3. `buildBody()` — the loft: 128 stations × 112 ring points (both SUB and
 *      STATIONS matter: they size the wheel-arch cut). Cladding is assigned by
 *      ring segment, and the nose/tail faces are closed as triangle fans.
 *   4. `glassPatch()` — lofted sub-patches of the *same* surface with slanted
 *      edges (A/B/C/D pillars), offset 12 mm along their normals.
 *   5. `bandGeometry()` — skirt bands (front and rear cladding).
 *   6. The furniture: wheels (lathe tyre + modelled rim), arch liners and lips,
 *      grille + emblem + plate, headlamps + DRL, tail bar, roof rails, mirrors,
 *      door seams and handles.
 *
 * The stage that lights and frames it lives in `hero-stage-3d.tsx`.
 */

/* ------------------------------------------------------------------ sizes */

const NOSE_X = 2.25;
const TAIL_X = -2.25;
const WHEEL_Y = 0.36;
const WHEEL_Z = 0.81;
const ARCH_R = 0.42;
const FRONT_AXLE = 1.33;
const REAR_AXLE = -1.34;

const STATIONS = 128;
const SUB = 8;
const CTRL = 14;
const RING = CTRL * SUB; // 98 points per loop

/* ---------------------------------------------------------- body envelopes */

type Key = {
  x: number;
  /** Top surface height: hood → windscreen → roof → rear glass → tailgate. */
  yTop: number;
  /** Half-width at the top surface. */
  wTop: number;
  /** Height at which the body reaches `wMax` (the shoulder / beltline). */
  yBelt: number;
  /** Half-width at the beltline — the widest point of the body. */
  wMax: number;
  /** Height of the underbody. */
  yFloor: number;
};

const KEYS: Key[] = [
  { x: -2.25, yTop: 1.22, wTop: 0.6, yBelt: 1.04, wMax: 0.82, yFloor: 0.31 },
  { x: -2.12, yTop: 1.4, wTop: 0.63, yBelt: 1.08, wMax: 0.885, yFloor: 0.27 },
  { x: -1.82, yTop: 1.535, wTop: 0.635, yBelt: 1.1, wMax: 0.91, yFloor: 0.22 },
  { x: -1.18, yTop: 1.64, wTop: 0.635, yBelt: 1.11, wMax: 0.925, yFloor: 0.2 },
  { x: -0.55, yTop: 1.665, wTop: 0.65, yBelt: 1.11, wMax: 0.93, yFloor: 0.19 },
  { x: 0.42, yTop: 1.645, wTop: 0.655, yBelt: 1.09, wMax: 0.93, yFloor: 0.19 },
  { x: 0.92, yTop: 1.42, wTop: 0.66, yBelt: 1.05, wMax: 0.925, yFloor: 0.19 },
  { x: 1.12, yTop: 1.16, wTop: 0.67, yBelt: 1.0, wMax: 0.92, yFloor: 0.2 },
  { x: 1.62, yTop: 1.08, wTop: 0.675, yBelt: 0.93, wMax: 0.9, yFloor: 0.21 },
  { x: 2.02, yTop: 1.01, wTop: 0.675, yBelt: 0.85, wMax: 0.86, yFloor: 0.24 },
  { x: 2.25, yTop: 0.95, wTop: 0.655, yBelt: 0.78, wMax: 0.79, yFloor: 0.27 },
];

function hermite(v0: number, v1: number, m0: number, m1: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * v0 +
    (t3 - 2 * t2 + t) * m0 +
    (-2 * t3 + 3 * t2) * v1 +
    (t3 - t2) * m1
  );
}

function envelope(prop: keyof Omit<Key, "x">, x: number): number {
  const k = KEYS;
  if (x <= k[0].x) return k[0][prop];
  if (x >= k[k.length - 1].x) return k[k.length - 1][prop];
  let i = 0;
  while (i < k.length - 2 && x > k[i + 1].x) i++;
  const k0 = k[Math.max(0, i - 1)];
  const k1 = k[i];
  const k2 = k[i + 1];
  const k3 = k[Math.min(k.length - 1, i + 2)];
  const dx = k2.x - k1.x;
  const t = (x - k1.x) / dx;
  const m1 = ((k2[prop] - k0[prop]) / (k2.x - k0.x)) * dx;
  const m2 = ((k3[prop] - k1[prop]) / (k3.x - k1.x)) * dx;
  return hermite(k1[prop], k2[prop], m1, m2, t);
}

/* ------------------------------------------------------------- cross-section */

type Pt2 = [number, number]; // [z, y]

function ringControl(x: number): Pt2[] {
  const yTop = envelope("yTop", x);
  const wTop = envelope("wTop", x);
  const yBelt = envelope("yBelt", x);
  const wMax = envelope("wMax", x);
  const yFloor = envelope("yFloor", x);

  const crown = 0.045; // roof rail drop from the centre line
  const yRail = yTop - crown;
  const yLow = yFloor + 0.19; // cladding line

  const A: Pt2 = [0, yTop];
  const B: Pt2 = [wTop, yRail];
  const B2: Pt2 = [wTop + (wMax - wTop) * 0.45, yRail + (yBelt - yRail) * 0.42];
  const C: Pt2 = [wMax, yBelt];
  const D: Pt2 = [wMax * 0.985, yBelt - (yBelt - yFloor) * 0.3];
  const E: Pt2 = [wMax * 0.95, yLow];
  const F: Pt2 = [wMax * 0.8, yFloor + 0.012];
  const G: Pt2 = [0, yFloor];

  const mirror = (p: Pt2): Pt2 => [-p[0], p[1]];

  return [
    A,
    B,
    B2,
    C,
    D,
    E,
    F,
    G,
    mirror(F),
    mirror(E),
    mirror(D),
    mirror(C),
    mirror(B2),
    mirror(B),
  ];
}

function catmull2(p0: Pt2, p1: Pt2, p2: Pt2, p3: Pt2, t: number): Pt2 {
  const t2 = t * t;
  const t3 = t2 * t;
  const f = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
}

function ringAt(x: number): Pt2[] {
  const c = ringControl(x);
  const out: Pt2[] = [];
  for (let s = 0; s < CTRL; s++) {
    const p0 = c[(s - 1 + CTRL) % CTRL];
    const p1 = c[s];
    const p2 = c[(s + 1) % CTRL];
    const p3 = c[(s + 2) % CTRL];
    for (let k = 0; k < SUB; k++) out.push(catmull2(p0, p1, p2, p3, k / SUB));
  }
  return out;
}

const xs: number[] = [];
const rings: Pt2[][] = [];
for (let i = 0; i < STATIONS; i++) {
  const x = TAIL_X + (i / (STATIONS - 1)) * (NOSE_X - TAIL_X);
  xs.push(x);
  rings.push(ringAt(x));
}

/* --------------------------------------------------------- geometry helpers */

function gridIndices(rows: number, cols: number): number[] {
  const index: number[] = [];
  for (let i = 0; i < rows - 1; i++) {
    for (let w = 0; w < cols - 1; w++) {
      const a = i * cols + w;
      const b = (i + 1) * cols + w;
      const c = (i + 1) * cols + (w + 1);
      const d = i * cols + (w + 1);
      index.push(a, d, c, a, c, b);
    }
  }
  return index;
}

function offsetAlongNormals(geo: THREE.BufferGeometry, offset: number): void {
  const nrm = geo.attributes.normal;
  const p = geo.attributes.position;
  for (let k = 0; k < p.count; k++) {
    p.setXYZ(
      k,
      p.getX(k) + nrm.getX(k) * offset,
      p.getY(k) + nrm.getY(k) * offset,
      p.getZ(k) + nrm.getZ(k) * offset,
    );
  }
  p.needsUpdate = true;
}

/** Sub-patch of the body surface over a station range and a ring-index list. */
function bandGeometry(stationIdx: number[], ringIdx: number[], offset: number): THREE.BufferGeometry {
  const W = ringIdx.length;
  const H = stationIdx.length;
  const pos: number[] = [];
  for (const s of stationIdx) {
    for (const j of ringIdx) {
      const [z, y] = rings[s][j];
      pos.push(xs[s], y, z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(gridIndices(H, W));
  geo.computeVertexNormals();
  if (offset !== 0) offsetAlongNormals(geo, offset);
  return geo;
}

const ringCache = new Map<number, Pt2[]>();
function ringAtCached(x: number): Pt2[] {
  const key = Math.round(x * 5000);
  let r = ringCache.get(key);
  if (!r) {
    r = ringAt(key / 5000);
    ringCache.set(key, r);
  }
  return r;
}

/**
 * Glass patch with slanted edges: `xStart(vTop)` and `xEnd(vTop)` give the two
 * x limits of the patch for a ring row, where vTop = 0 at the roof rail and
 * 1 at the beltline (the caller flips it for the left-hand side).
 */
function glassPatch(
  ringIdx: number[],
  reversed: boolean,
  xStart: (vTop: number) => number,
  xEnd: (vTop: number) => number,
  steps: number,
  offset: number,
): THREE.BufferGeometry {
  const W = ringIdx.length;
  const rows = steps + 1;
  const pos: number[] = [];
  for (let i = 0; i < rows; i++) {
    const u = i / steps;
    for (let w = 0; w < W; w++) {
      const v = w / (W - 1);
      const vTop = reversed ? 1 - v : v;
      const a = xStart(vTop);
      const b = xEnd(vTop);
      const x = a + (b - a) * u;
      const [z, y] = ringAtCached(x)[ringIdx[w]];
      pos.push(x, y, z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(gridIndices(rows, W));
  geo.computeVertexNormals();
  if (offset !== 0) offsetAlongNormals(geo, offset);
  return geo;
}

function range(a: number, b: number): number[] {
  const out: number[] = [];
  const step = a <= b ? 1 : -1;
  for (let i = a; step > 0 ? i <= b : i >= b; i += step) out.push(i);
  return out;
}

function stationIndexAt(x: number): number {
  return Math.max(
    0,
    Math.min(STATIONS - 1, Math.round(((x - TAIL_X) / (NOSE_X - TAIL_X)) * (STATIONS - 1))),
  );
}

/* -------------------------------------------------------------- body loft */

const SIDE_SEGS = new Set([3, 4, 5, 8, 9, 10]);
const CLAD_SEGS = new Set([5, 6, 7, 8]);

function nearArch(x: number, y: number): number {
  let best = Infinity;
  for (const wx of [FRONT_AXLE, REAR_AXLE]) {
    const d = Math.hypot(x - wx, y - WHEEL_Y);
    if (d < best) best = d;
  }
  return best;
}

function buildBody(): THREE.BufferGeometry {
  const positions: number[] = [];
  const paint: number[] = [];
  const clad: number[] = [];

  for (let si = 0; si < STATIONS; si++) {
    for (let j = 0; j < RING; j++) {
      const [z, y] = rings[si][j];
      positions.push(xs[si], y, z);
    }
  }

  for (let si = 0; si < STATIONS - 1; si++) {
    for (let j = 0; j < RING; j++) {
      const jn = (j + 1) % RING;
      const seg = Math.floor(j / SUB);
      const cx = (xs[si] + xs[si + 1]) / 2;
      const cy = (rings[si][j][1] + rings[si][jn][1] + rings[si + 1][j][1] + rings[si + 1][jn][1]) / 4;
      const cz = (rings[si][j][0] + rings[si][jn][0] + rings[si + 1][j][0] + rings[si + 1][jn][0]) / 4;

      // Wheel arches are cut out of the side surface only.
      if (SIDE_SEGS.has(seg) && Math.abs(cz) > 0.45 && nearArch(cx, cy) < ARCH_R) continue;

      const a = si * RING + j;
      const b = (si + 1) * RING + j;
      const c = (si + 1) * RING + jn;
      const d = si * RING + jn;
      const target = CLAD_SEGS.has(seg) ? clad : paint;
      target.push(a, d, c, a, c, b);
    }
  }

  const index = [...paint, ...clad];

  // End caps: nose and tail faces, closed as triangle fans about the ring centroid.
  for (const end of [
    { si: STATIONS - 1, x: NOSE_X, out: new THREE.Vector3(1, 0, 0), cladBelow: 0.52 },
    { si: 0, x: TAIL_X, out: new THREE.Vector3(-1, 0, 0), cladBelow: 0.64 },
  ]) {
    const ring = rings[end.si];
    const centroid = new THREE.Vector3(end.x, 0, 0);
    for (const [z, y] of ring) centroid.add(new THREE.Vector3(0, y, z));
    centroid.multiplyScalar(1 / (RING + 1));
    const centreIdx = positions.length / 3;
    positions.push(centroid.x, centroid.y, centroid.z);

    for (let j = 0; j < RING; j++) {
      const [z0, y0] = ring[j];
      const [z1, y1] = ring[(j + 1) % RING];
      const p0 = new THREE.Vector3(end.x, y0, z0);
      const p1 = new THREE.Vector3(end.x, y1, z1);
      const triCentreY = (y0 + y1 + centroid.y) / 3;
      const first = positions.length / 3;
      positions.push(end.x, y0, z0, end.x, y1, z1);
      const n = new THREE.Vector3()
        .subVectors(p1, p0)
        .cross(new THREE.Vector3().subVectors(centroid, p0));
      const tri = n.dot(end.out) >= 0 ? [first, first + 1, centreIdx] : [first + 1, first, centreIdx];
      (triCentreY < end.cladBelow ? clad : paint).push(...tri);
    }
  }

  index.length = 0;
  index.push(...paint, ...clad);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(index);
  geo.addGroup(0, paint.length, 0);
  geo.addGroup(paint.length, clad.length, 1);
  geo.computeVertexNormals();
  return geo;
}

/* -------------------------------------------------------------- ring bands */

const TOP_BAND: number[] = [
  ...range(RING - SUB, RING - 1),
  ...range(0, SUB),
];
const SIDE_BAND_RIGHT: number[] = range(SUB, 3 * SUB);
const SIDE_BAND_LEFT: number[] = range(11 * SUB, 13 * SUB);
const SKIRT_BAND: number[] = range(5 * SUB, 9 * SUB);

/** Thin tube following the ring between the given indices at a fixed x. */
function seamTube(
  x: number,
  ringIdx: number[],
  radius: number,
  material: THREE.Material,
  zBias = 0,
): THREE.Mesh {
  const ring = ringAtCached(x);
  const pts = ringIdx.map((j) => new THREE.Vector3(x, ring[j][1], ring[j][0] + Math.sign(ring[j][0]) * zBias));
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 6, false), material);
}

/* -------------------------------------------------------------- materials */

function createMaterials() {
  return {
    paint: new THREE.MeshPhysicalMaterial({
      color: 0xa7aeb9,
      metalness: 0.72,
      roughness: 0.34,
      clearcoat: 1,
      clearcoatRoughness: 0.07,
      envMapIntensity: 1,
    }),
    cladding: new THREE.MeshStandardMaterial({
      color: 0x0b0e13,
      metalness: 0.25,
      roughness: 0.72,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x28364a,
      metalness: 0.3,
      roughness: 0.07,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.1,
    }),
    lens: new THREE.MeshPhysicalMaterial({
      color: 0x222a34,
      metalness: 0.75,
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.5,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xdde3ec,
      metalness: 1,
      roughness: 0.14,
      envMapIntensity: 1.35,
    }),
    tyre: new THREE.MeshStandardMaterial({
      color: 0x0d0f12,
      roughness: 0.9,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    rim: new THREE.MeshStandardMaterial({
      color: 0xa7aeb9,
      metalness: 0.9,
      roughness: 0.22,
      envMapIntensity: 1.1,
    }),
    rimDark: new THREE.MeshStandardMaterial({
      color: 0x1c2026,
      metalness: 0.85,
      roughness: 0.42,
      side: THREE.DoubleSide,
    }),
    brake: new THREE.MeshStandardMaterial({
      color: 0x2b2f35,
      metalness: 0.7,
      roughness: 0.55,
    }),
    lampHousing: new THREE.MeshStandardMaterial({
      color: 0x070a0f,
      metalness: 0.65,
      roughness: 0.18,
    }),
    drl: new THREE.MeshStandardMaterial({
      color: 0xdae8ff,
      emissive: 0xa9c8ff,
      emissiveIntensity: 1.6,
      roughness: 0.3,
    }),
    tail: new THREE.MeshStandardMaterial({
      color: 0x8b0e18,
      emissive: 0xff2233,
      emissiveIntensity: 1.5,
      roughness: 0.28,
      metalness: 0.3,
    }),
    grille: new THREE.MeshStandardMaterial({
      color: 0x090b10,
      metalness: 0.7,
      roughness: 0.42,
    }),
    plate: new THREE.MeshStandardMaterial({
      color: 0x1f7a45,
      metalness: 0.1,
      roughness: 0.6,
    }),
  };
}

type Materials = ReturnType<typeof createMaterials>;

/* --------------------------------------------------------------- furniture */

/** Extrude a polygon drawn in the car's (z, y) plane forward along +x. */
function extrudeZY(points: Pt2[], depth: number, bevel = 0.012): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  points.forEach(([z, y], i) => {
    // rotation.y = PI/2 maps shape x → world -z, shape y → world y, extrude z → world +x.
    const x = -z;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
}

function shieldShape(halfW: number, halfH: number, chamfer: number): Pt2[] {
  return [
    [-halfW + chamfer, halfH],
    [halfW - chamfer, halfH],
    [halfW, halfH - chamfer * 1.2],
    [halfW * 0.92, -halfH + chamfer * 0.8],
    [halfW * 0.82, -halfH],
    [-halfW * 0.82, -halfH],
    [-halfW * 0.92, -halfH + chamfer * 0.8],
    [-halfW, halfH - chamfer * 1.2],
  ];
}

function createWheel(mats: Materials): THREE.Group {
  const g = new THREE.Group();

  const tyreProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.229, -0.105),
    new THREE.Vector2(0.252, -0.122),
    new THREE.Vector2(0.3, -0.128),
    new THREE.Vector2(0.338, -0.108),
    new THREE.Vector2(0.356, -0.06),
    new THREE.Vector2(0.36, 0),
    new THREE.Vector2(0.356, 0.06),
    new THREE.Vector2(0.338, 0.108),
    new THREE.Vector2(0.3, 0.128),
    new THREE.Vector2(0.252, 0.122),
    new THREE.Vector2(0.229, 0.105),
  ];
  const tyre = new THREE.Mesh(new THREE.LatheGeometry(tyreProfile, 48), mats.tyre);
  tyre.rotation.x = Math.PI / 2;
  g.add(tyre);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.231, 0.231, 0.21, 40, 1, true),
    mats.rimDark,
  );
  barrel.rotation.x = Math.PI / 2;
  g.add(barrel);

  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.228, 40), mats.rimDark);
  disc.position.z = 0.05;
  g.add(disc);

  const brake = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), mats.brake);
  brake.position.z = 0.068;
  g.add(brake);

  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.011, 8, 40), mats.rim);
  lip.position.z = 0.094;
  g.add(lip);

  // Ten spokes in five V pairs, dished outward.
  const spokeGeo = new THREE.BoxGeometry(0.042, 0.2, 0.026);
  for (let k = 0; k < 10; k++) {
    const angle = (k / 10) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, mats.rim);
    spoke.position.set(Math.sin(angle) * 0.115, Math.cos(angle) * 0.115, 0.082);
    spoke.rotation.z = -angle;
    spoke.rotation.x = -0.2; // dish
    g.add(spoke);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 24), mats.rim);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.086;
  g.add(hub);

  const cap = new THREE.Mesh(new THREE.CircleGeometry(0.032, 24), mats.rimDark);
  cap.position.z = 0.103;
  g.add(cap);

  return g;
}

function addArchFurniture(group: THREE.Group, mats: Materials) {
  const linerMat = mats.cladding.clone();
  linerMat.side = THREE.DoubleSide;

  for (const wx of [FRONT_AXLE, REAR_AXLE]) {
    for (const side of [1, -1]) {
      const lip = new THREE.Mesh(
        new THREE.TorusGeometry(ARCH_R, 0.045, 12, 52, Math.PI * 1.06),
        mats.cladding,
      );
      lip.rotation.z = -Math.PI * 0.03;
      lip.position.set(wx, WHEEL_Y, side * 0.893);
      lip.scale.z = 0.9;
      group.add(lip);

      const liner = new THREE.Mesh(
        new THREE.CylinderGeometry(0.437, 0.437, 0.42, 28, 1, true, Math.PI / 2, Math.PI),
        linerMat,
      );
      liner.rotation.x = Math.PI / 2;
      liner.position.set(wx, WHEEL_Y, side * 0.7);
      group.add(liner);
    }
  }
}

function addFrontFurniture(group: THREE.Group, mats: Materials) {
  // Chrome surround, then the shield grille on the nose face.
  const surround = new THREE.Mesh(extrudeZY(shieldShape(0.535, 0.262, 0.11), 0.02, 0.01), mats.chrome);
  surround.rotation.y = Math.PI / 2;
  surround.position.set(2.24, 0.7, 0);
  group.add(surround);

  const grille = new THREE.Mesh(extrudeZY(shieldShape(0.5, 0.232, 0.1), 0.03, 0.012), mats.grille);
  grille.rotation.y = Math.PI / 2;
  grille.position.set(2.245, 0.7, 0);
  group.add(grille);

  // Parametric diamond mesh: small flat diamond plates on the grille face.
  const dotGeo = new THREE.BoxGeometry(0.021, 0.021, 0.005);
  const dotMat = new THREE.MeshStandardMaterial({
    color: 0x8f99a8,
    metalness: 1,
    roughness: 0.3,
    envMapIntensity: 1.2,
  });
  const cols = 11;
  const rows = 6;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const z = (c - (cols - 1) / 2) * 0.078 + (r % 2 ? 0.039 : 0);
      const y = 0.7 + (r - (rows - 1) / 2) * 0.066;
      if (Math.abs(z) > 0.43) continue;
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.rotation.x = Math.PI / 4;
      dot.position.set(2.296, y, z);
      group.add(dot);
    }
  }

  // Emblem: chrome oval with a dark centre, top of the grille.
  const emblem = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.011, 10, 28), mats.chrome);
  emblem.rotation.y = Math.PI / 2;
  emblem.position.set(2.294, 0.872, 0);
  emblem.scale.set(0.72, 1, 1);
  group.add(emblem);
  const emblemCentre = new THREE.Mesh(new THREE.CircleGeometry(0.048, 24), mats.lampHousing);
  emblemCentre.rotation.y = Math.PI / 2;
  emblemCentre.position.set(2.29, 0.872, 0);
  emblemCentre.scale.set(0.72, 1, 1);
  group.add(emblemCentre);

  // Chrome brow across the top of the grille, tying into the headlamps.
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.026, 1.16), mats.chrome);
  brow.position.set(2.262, 0.925, 0);
  group.add(brow);

  // Number plate (the green "TIGGO 7 CSH" plate from the official render):
  // green band over a pale strip.
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 0.3), mats.plate);
  plate.position.set(2.294, 0.575, 0);
  group.add(plate);
  const plateStrip = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.3), mats.chrome);
  plateStrip.position.set(2.294, 0.52, 0);
  group.add(plateStrip);

  // Lower intake.
  const intake = new THREE.Mesh(
    extrudeZY(
      [
        [-0.42, 0.44],
        [0.42, 0.44],
        [0.33, 0.32],
        [-0.33, 0.32],
      ],
      0.03,
      0.01,
    ),
    mats.grille,
  );
  intake.rotation.y = Math.PI / 2;
  intake.position.set(2.222, 0, 0);
  group.add(intake);

  // Headlamps: a glassy lens on the nose face beside the grille plus a bright
  // DRL blade inside it.
  for (const side of [1, -1]) {
    const lens = new THREE.Mesh(
      extrudeZY(
        [
          [side * 0.5, 0.912],
          [side * 0.73, 0.888],
          [side * 0.73, 0.8],
          [side * 0.5, 0.822],
        ],
        0.03,
        0.01,
      ),
      mats.lens,
    );
    lens.rotation.y = Math.PI / 2;
    lens.position.set(2.238, 0, 0);
    group.add(lens);

    const drl = new THREE.Mesh(
      extrudeZY(
        [
          [side * 0.52, 0.895],
          [side * 0.715, 0.874],
          [side * 0.715, 0.852],
          [side * 0.52, 0.869],
        ],
        0.012,
        0.003,
      ),
      mats.drl,
    );
    drl.rotation.y = Math.PI / 2;
    drl.position.set(2.272, 0, 0);
    group.add(drl);
  }
}

function addRearFurniture(group: THREE.Group, mats: Materials) {
  // Full-width light bar across the tailgate.
  const bar = new THREE.Mesh(
    extrudeZY(
      [
        [-0.62, 1.06],
        [0.62, 1.06],
        [0.62, 1.12],
        [-0.62, 1.12],
      ],
      0.03,
      0.006,
    ),
    mats.tail,
  );
  bar.rotation.y = Math.PI / 2;
  bar.position.set(-2.292, 0, 0);
  group.add(bar);

  for (const side of [1, -1]) {
    const corner = new THREE.Mesh(
      extrudeZY(
        [
          [side * 0.62, 1.12],
          [side * 0.74, 1.06],
          [side * 0.74, 0.98],
          [side * 0.62, 1.0],
        ],
        0.03,
        0.006,
      ),
      mats.tail,
    );
    corner.rotation.y = Math.PI / 2;
    corner.position.set(-2.292, 0, 0);
    group.add(corner);
  }

  // Twin exhaust finishers under the rear bumper.
  for (const side of [1, -1]) {
    const finisher = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.2), mats.chrome);
    finisher.position.set(-2.2, 0.34, side * 0.5);
    group.add(finisher);
  }
}

function addSideFurniture(group: THREE.Group, mats: Materials) {
  // Roof rails, sitting on the roof corner (not floating above the crown).
  for (const side of [1, -1]) {
    const pts: THREE.Vector3[] = [];
    for (let x = 0.4; x >= -1.4; x -= 0.05) {
      pts.push(
        new THREE.Vector3(x, envelope("yTop", x) - 0.028, side * (envelope("wTop", x) - 0.04)),
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.017, 10, false), mats.rim);
    group.add(rail);
    // Close the open tube ends so they do not read as a torn edge.
    for (const end of [pts[0], pts[pts.length - 1]]) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), mats.rim);
      cap.position.copy(end);
      group.add(cap);
    }
  }

  // Door mirrors: arm + compact housing + mirror face.
  for (const side of [1, -1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.1), mats.lampHousing);
    arm.position.set(0.955, 1.03, side * 0.92);
    group.add(arm);

    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), mats.paint);
    pod.scale.set(1.1, 0.7, 1.25);
    pod.position.set(0.945, 1.045, side * 0.975);
    group.add(pod);

    const face = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), mats.glass);
    face.rotation.y = -Math.PI / 2;
    face.scale.set(0.7, 1.3, 1);
    face.position.set(0.877, 1.045, side * 0.975);
    group.add(face);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.01, 0.07), mats.drl);
    strip.position.set(0.935, 0.988, side * 0.975);
    group.add(strip);
  }

  // Black beltline trim: a slim tube along the base of the side glass.
  for (const side of [1, -1]) {
    const pts: THREE.Vector3[] = [];
    for (let x = 0.92; x >= -1.3; x -= 0.12) {
      pts.push(new THREE.Vector3(x, envelope("yBelt", x) + 0.012, side * (envelope("wMax", x) + 0.004)));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.013, 6, false), mats.cladding));
  }

  // Door shut seams: thin dark tubes down the door band, aligned with the
  // pillars (B-pillar at the glass gap, D-pillar at the rear quarter gap).
  const doorSeamBand = range(3 * SUB, 5 * SUB); // shoulder → cladding line
  for (const x of [0.66, -0.19, -0.87]) {
    for (const side of [1, -1]) {
      const band = side > 0 ? doorSeamBand : doorSeamBand.map((j) => RING - j);
      group.add(seamTube(x, band, 0.0075, mats.cladding, 0.003));
    }
  }

  // Door handles.
  for (const x of [0.3, -0.55]) {
    for (const side of [1, -1]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.026), mats.chrome);
      handle.position.set(x, envelope("yBelt", x) - 0.06, side * 0.926);
      group.add(handle);
    }
  }
}

/* ------------------------------------------------------------------ export */

export type TiggoModel = { group: THREE.Group; triangles: number };

export function createTiggoModel(): TiggoModel {
  const mats = createMaterials();
  const group = new THREE.Group();
  group.name = "tiggo-7-phev-stylized";

  const bodyGeo = buildBody();

  const body = new THREE.Mesh(bodyGeo, [mats.paint, mats.cladding]);
  group.add(body);

  const GLASS_OFFSET = 0.012;

  // Windscreen — trapezoid: narrower at the roof edge, wider at the cowl.
  group.add(
    new THREE.Mesh(
      glassPatch(
        TOP_BAND,
        false,
        (v) => 0.44 + Math.abs(v - 0.5) * 0.3,
        (v) => 1.1 - Math.abs(v - 0.5) * 0.3,
        14,
        GLASS_OFFSET,
      ),
      mats.glass,
    ),
  );

  // Rear glass — same trapezoid, roof edge at -1.18 down to the tailgate at -1.8.
  group.add(
    new THREE.Mesh(
      glassPatch(
        TOP_BAND,
        false,
        (v) => -1.82 + Math.abs(v - 0.5) * 0.3,
        (v) => -1.2 - Math.abs(v - 0.5) * 0.3,
        12,
        GLASS_OFFSET,
      ),
      mats.glass,
    ),
  );

  // Side glass: front door, rear door, rear quarter. Pillars left as paint.
  for (const [band, reversed] of [
    [SIDE_BAND_RIGHT, false] as const,
    [SIDE_BAND_LEFT, true] as const,
  ]) {
    // Front door — the front edge follows the A-pillar rake (roof edge back at
    // x 0.5, beltline edge forward at x 0.9).
    group.add(
      new THREE.Mesh(
        glassPatch(
          band,
          reversed,
          () => -0.16,
          (v) => 0.44 + 0.44 * v,
          12,
          GLASS_OFFSET,
        ),
        mats.glass,
      ),
    );
    // Rear door.
    group.add(
      new THREE.Mesh(
        glassPatch(
          band,
          reversed,
          () => -0.84,
          () => -0.22,
          10,
          GLASS_OFFSET,
        ),
        mats.glass,
      ),
    );
    // Rear quarter — bottom edge runs further back than the top (D-pillar rake).
    group.add(
      new THREE.Mesh(
        glassPatch(
          band,
          reversed,
          (v) => -1.06 - 0.42 * v,
          () => -0.9,
          10,
          GLASS_OFFSET,
        ),
        mats.glass,
      ),
    );
  }

  // Front and rear lower skirts, lofted off the same surface as cladding.
  group.add(
    new THREE.Mesh(
      bandGeometry(range(stationIndexAt(1.9), stationIndexAt(2.25)), SKIRT_BAND, 0.004),
      mats.cladding,
    ),
  );
  group.add(
    new THREE.Mesh(
      bandGeometry(range(stationIndexAt(-2.25), stationIndexAt(-1.92)), SKIRT_BAND, 0.004),
      mats.cladding,
    ),
  );

  // Wheels: front pair steered a touch, like the photo.
  for (const axle of [
    { x: FRONT_AXLE, steer: 0.11 },
    { x: REAR_AXLE, steer: 0 },
  ]) {
    for (const side of [1, -1]) {
      const pivot = new THREE.Group();
      pivot.position.set(axle.x, WHEEL_Y, side * WHEEL_Z);
      pivot.rotation.y = axle.steer;
      const wheel = createWheel(mats);
      if (side < 0) wheel.rotation.y = Math.PI;
      pivot.add(wheel);
      group.add(pivot);
    }
  }

  addArchFurniture(group, mats);
  addFrontFurniture(group, mats);
  addRearFurniture(group, mats);
  addSideFurniture(group, mats);

  let triangles = 0;
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const geo = mesh.geometry;
    triangles += (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
  });

  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) mesh.castShadow = true;
  });

  return { group, triangles: Math.round(triangles) };
}
