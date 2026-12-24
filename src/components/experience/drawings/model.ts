// The Mobdec drawing's furniture, each piece drawn as a wireframe and as a solid from the same faces, and the
// room they share.
type Point = [x: number, y: number, z: number];
type Flat = [u: number, v: number];
/** x goes right along the back wall, y towards the viewer and z up. */
type Place = (u: number, v: number, along: number) => Point;

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const TURN = rad(30);
const TILT = rad(22);
const [cosTurn, sinTurn, cosTilt, sinTilt] = [Math.cos(TURN), Math.sin(TURN), Math.cos(TILT), Math.sin(TILT)];
/** Where a point is on the drawing, and how near it is to the viewer. */
const project = ([x, y, z]: Point) => {
  const depth = y * cosTurn - x * sinTurn;
  return { x: x * cosTurn + y * sinTurn, y: depth * sinTilt - z * cosTilt, near: depth * cosTilt + z * sinTilt };
};
const screen = (point: Point) => {
  const { x, y } = project(point);
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
};
/** For flat things drawn straight on the floor in x and y, or on the walls in x or y and downwards. */
const plane = (...sides: [Point, Point]) =>
  `matrix(${sides
    .map(project)
    .flatMap(({ x, y }) => [x.toFixed(4), y.toFixed(4)])
    .join(' ')} 0 0)`;
export const planes = {
  floor: plane([1, 0, 0], [0, 1, 0]),
  back: plane([1, 0, 0], [0, 0, -1]),
  side: plane([0, 1, 0], [0, 0, -1]),
};

const LIGHT = [-0.38, 0.55, 0.74];
const DARKEST = [0x5a, 0x55, 0x4f];
const LIGHTEST = [0xf1, 0xee, 0xe9];
const mix = (amount: number) =>
  `rgb(${DARKEST.map((dark, i) => Math.round(dark + (LIGHTEST[i] - dark) * Math.min(1, amount))).join(' ')})`;
const tone = (normal: Point, shade: number) => {
  const lit = Math.max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]);
  return mix((0.12 + lit) * shade);
};

export interface Face {
  path: string;
  tone: string;
}

/** The faces of a convex part that the viewer sees. */
function facing(faces: Point[][], middle: Point, shade: number): Face[] {
  return faces.flatMap((points) => {
    const [a, b, c] = [points[0], points[Math.floor(points.length / 3)], points[Math.floor((points.length * 2) / 3)]];
    const [u, v] = [b.map((n, i) => n - a[i]), c.map((n, i) => n - a[i])];
    let normal: Point = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const size = Math.hypot(...normal) || 1;
    const outwards = normal.reduce((sum, n, i) => sum + n * (a[i] - middle[i]), 0) < 0 ? -size : size;
    normal = normal.map((n) => n / outwards) as Point;
    if (project(normal).near <= 0.001) return [];
    return [{ path: `M${points.map(screen).join('L')}Z`, tone: tone(normal, shade) }];
  });
}

/** A flat outline pulled from `from` to `to`, cut into `cuts` along the way. */
function pull(outline: Flat[], place: Place, from: number, to: number, cuts: number, shade = 1): Face[] {
  const at = (cut: number) => from + ((to - from) * cut) / cuts;
  const sides = outline.flatMap(([u, v], i) => {
    const [nextU, nextV] = outline[(i + 1) % outline.length];
    return Array.from({ length: cuts }, (_, cut) => [
      place(u, v, at(cut)),
      place(nextU, nextV, at(cut)),
      place(nextU, nextV, at(cut + 1)),
      place(u, v, at(cut + 1)),
    ]);
  });
  const [us, vs] = [outline.map(([u]) => u), outline.map(([, v]) => v)];
  const centre = (all: number[]) => (Math.min(...all) + Math.max(...all)) / 2;
  const middle = place(centre(us), centre(vs), (from + to) / 2);
  return facing([...sides, ...[from, to].map((end) => outline.map(([u, v]) => place(u, v, end)))], middle, shade);
}

const CORNER = 3;
function rounded(left: number, right: number, bottom: number, top: number, radius: number, foot = 0): Flat[] {
  const corner = (u: number, v: number, r: number, start: number): Flat[] =>
    r
      ? Array.from({ length: CORNER + 1 }, (_, i) => {
          const angle = rad(start + (90 * i) / CORNER);
          return [u + r * Math.cos(angle), v + r * Math.sin(angle)];
        })
      : [[u, v]];
  return [
    ...corner(right - foot, bottom + foot, foot, -90),
    ...corner(right - radius, top - radius, radius, 0),
    ...corner(left + radius, top - radius, radius, 90),
    ...corner(left + foot, bottom + foot, foot, 180),
  ];
}

/** A profile of [radius, height] turned round an upright line. */
function turned(profile: Flat[], shade = 1, around = 16, [x, y]: Flat = [0, 0]): Face[] {
  const ring = ([r, z]: Flat) =>
    Array.from({ length: around }, (_, i): Point => {
      const angle = rad((360 * i) / around);
      return [x + r * Math.cos(angle), y + r * Math.sin(angle), z];
    });
  const rings = profile.map(ring);
  const middle: Point = [x, y, (profile[0][1] + profile[profile.length - 1][1]) / 2];
  const sides = rings
    .slice(1)
    .flatMap((upper, i) =>
      upper.map((point, n) => [rings[i][n], rings[i][(n + 1) % around], upper[(n + 1) % around], point]),
    );
  return facing([...sides, rings[0], rings[rings.length - 1]], middle, shade);
}

/** Outlines in x and z, pulled towards the viewer. */
const front: Place = (x, z, y) => [x, y, z];
/** The same for something that looks left, its back to the side wall: outlines in y and z, pulled away from that wall. */
const left: Place = (y, z, away) => [-away, y, z];
const box = (place: Place, u: Flat, v: Flat, along: Flat, shade: number, radius = 0, foot = 0, cuts = 1) =>
  pull(rounded(u[0], u[1], v[0], v[1], radius, foot), place, along[0], along[1], cuts, shade);

// Each list goes from the farthest part to the nearest.
const WOOD = 0.42;
const sofa: Face[] = [
  ...box(front, [52, 57], [0, 9], [-25, -20], WOOD),
  ...box(front, [52, 57], [0, 9], [22, 27], WOOD),
  ...box(front, [-54, 54], [9, 66], [-31, -17], 0.62, 9, 0, 1),
  ...box(front, [48, 63], [8, 49], [-30, 30], 0.72, 7, 0, 3),
  ...box(front, [-49, 49], [8, 25], [-20, 28], 0.6),
  ...box(front, [0.5, 48], [25, 37], [-17, 31], 0.86, 4, 3, 2),
  ...box(front, [-48, -0.5], [25, 37], [-17, 31], 0.86, 4, 3, 2),
  ...box(front, [1, 47], [37, 71], [-18, -6], 0.78, 8, 4, 1),
  ...box(front, [-47, -1], [37, 71], [-18, -6], 0.78, 8, 4, 1),
  ...box(front, [18, 45], [37, 62], [-5, 3], 1.25, 7, 6, 1),
  ...box(front, [-57, -52], [0, 9], [22, 27], WOOD),
  ...box(front, [-63, -48], [8, 49], [-30, 30], 0.72, 7, 0, 3),
];
const armchair: Face[] = [
  ...box(left, [-27, -22], [0, 12], [18, 23], WOOD),
  ...box(left, [22, 27], [0, 12], [-22, -17], WOOD),
  ...box(left, [-31, -20], [12, 47], [-24, 26], 1, 5, 0, 2),
  ...box(left, [-28, 28], [12, 74], [-28, -15], 1, 13, 0, 1),
  ...box(left, [-21, 21], [12, 25], [-16, 24], 0.8),
  ...box(left, [-20, 20], [25, 37], [-15, 28], 1.15, 5, 3, 2),
  ...box(left, [22, 27], [0, 12], [18, 23], WOOD),
  ...box(left, [20, 31], [12, 47], [-24, 26], 1, 5, 0, 2),
];
const POLE: Flat[] = [
  [1.7, 3],
  [1.7, 108],
];
const SHADE: Flat[] = [
  [22, 100],
  [18.5, 116],
  [15, 132],
];
const base = turned(
  [
    [15, 0],
    [15, 2.5],
    [3, 5],
  ],
  0.55,
);
const lamp: Face[] = [...base, ...turned(POLE, 0.6, 8), ...turned(SHADE, 0.8)];
const lampLit: Face[] = [...base, ...turned(POLE, 0.8, 8), ...turned(SHADE, 9)];

const tableLeg = (degrees: number) =>
  turned(
    [
      [1.6, 0],
      [2.4, 30],
    ],
    WOOD,
    6,
    [21 * Math.cos(rad(degrees)), 21 * Math.sin(rad(degrees))],
  );
const table: Face[] = [
  ...tableLeg(-65),
  ...tableLeg(55),
  ...tableLeg(175),
  ...turned(
    [
      [31, 29],
      [32, 30.5],
      [32, 32.5],
      [31, 34],
    ],
    0.66,
    24,
  ),
  ...box(front, [-18, 4], [34, 37], [-9, 7], 1.2),
  ...box(front, [-15, 3], [37, 39.5], [-8, 5], 0.55),
  ...turned(
    [
      [4, 34],
      [4.6, 43],
    ],
    1.3,
    10,
    [14, 8],
  ),
];
const roll: Face[] = pull(
  Array.from({ length: 14 }, (_, i): Flat => {
    const angle = rad((360 * i) / 14);
    return [9 * Math.cos(angle), 9 + 9 * Math.sin(angle)];
  }),
  front,
  -41,
  41,
  4,
  0.95,
);

const LEAVES = 13;
/** Two halves of a leaf that rises from the pot and bends outwards. */
function leaf(i: number): { near: number; faces: Face[] } {
  const angle = i * 2.4;
  const up = 1 - i / LEAVES;
  const [reach, high] = [15 + (1 - up) * 20, 38 + up * 40];
  const width = 6.5 + (i % 3);
  const at = (t: number, side: number): Point => {
    const out = reach * t ** 1.4;
    const w = side * width * Math.sin(Math.PI * Math.min(1, t ** 1.25)) ** 0.8;
    const z = 24 + (high - 12) * (1 - (1 - t) ** 1.7) - (1 - up) * 16 * t ** 3 - Math.abs(w) * 0.25;
    return [out * Math.cos(angle) - w * Math.sin(angle), out * Math.sin(angle) + w * Math.cos(angle), z];
  };
  const steps = [0, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92, 1];
  const half = (side: number) => [...steps.map((t) => at(t, side)), ...[...steps].reverse().map((t) => at(t, 0))];
  const lightness = 0.2 + 0.32 * up + 0.12 * (i % 2);
  return {
    near: project(at(0.8, 0)).near,
    faces: [1, -1].map((side) => ({
      path: `M${half(side).map(screen).join('L')}Z`,
      tone: mix(lightness + side * 0.08),
    })),
  };
}
const plant: Face[] = [
  ...turned(
    [
      [11, 0],
      [15, 14],
      [15, 27],
    ],
    1.1,
  ),
  ...Array.from({ length: LEAVES }, (_, i) => leaf(i))
    .sort((a, b) => a.near - b.near)
    .flatMap(({ faces }) => faces),
];

const flat = (tone: number, points: Flat[]): Face => ({
  path: `M${points.map(([x, z]) => screen([x, 2.5, z])).join('L')}Z`,
  tone: mix(tone),
});
const picture: Face[] = [
  ...box(front, [-34, 34], [0, 46], [0, 2.5], 1.25),
  flat(0.32, [
    [-30, 4],
    [30, 4],
    [30, 42],
    [-30, 42],
  ]),
  flat(
    0.95,
    Array.from(
      { length: 16 },
      (_, i): Flat => [11 + 7 * Math.cos((i * Math.PI) / 8), 29 + 7 * Math.sin((i * Math.PI) / 8)],
    ),
  ),
  flat(0.55, [
    [-30, 4],
    [30, 4],
    [30, 17],
    [16, 24],
    [2, 13],
    [-12, 27],
    [-30, 12],
  ]),
  flat(0.12, [
    [-30, 4],
    [30, 4],
    [30, 9],
    [10, 15],
    [-10, 9],
    [-30, 14],
  ]),
];

export const models = { sofa, lamp, roll, table, armchair, plant, picture, lampLit };
export type Model = keyof typeof models;

/** Where each piece stands in the furnished room, from the floor in its corner, in the order they arrive. */
export const pieces: { model: Model; at: Point }[] = [
  { model: 'sofa', at: [-128, 36, 0] },
  { model: 'lamp', at: [-30, 28, 0] },
  { model: 'roll', at: [-190, 124, 0] },
  { model: 'armchair', at: [-32, 132, 0] },
  { model: 'table', at: [-124, 122, 0] },
  { model: 'plant', at: [-216, 30, 0] },
  { model: 'picture', at: [-128, 0, 98] },
];
export const spot = (point: Point) => {
  const { x, y } = project(point);
  return { x, y };
};

const TICK = 13;
/** The corners of a box round something `wide`, `deep` and `high`: those behind it, and those in front. */
export function brackets(wide: number, deep: number, high: number) {
  const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [0, 1].map((z) => [x, y, z])));
  const draw = (some: number[][]) =>
    some
      .flatMap(([x, y, z]) => {
        const [cx, cy, cz] = [(x * wide) / 2, (y * deep) / 2, z * high];
        const ends: Point[] = [
          [cx - x * TICK, cy, cz],
          [cx, cy - y * TICK, cz],
          [cx, cy, cz + (z ? -TICK : TICK)],
        ];
        return ends.map((end) => `M${screen([cx, cy, cz])}L${screen(end)}`);
      })
      .join('');
  // The nearest upper one would lie on the thing itself.
  const isClear = ([x, y, z]: number[]) => !(x < 0 && y > 0 && z);
  const isBehind = ([x, y]: number[]) => y < 0 && x > 0;
  return {
    behind: draw(corners.filter(isBehind)),
    before: draw(corners.filter((corner) => !isBehind(corner) && isClear(corner))),
  };
}
