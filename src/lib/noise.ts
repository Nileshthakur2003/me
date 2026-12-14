/**
 * Lightweight Seeded 2D Gradient Noise & FBM Utility
 * Generates organic sculpted topographic ridge contours for the 3D terrain plane.
 */

const PERM = new Uint8Array(512);
const GRAD2: [number, number][] = [
  [1, 1], [-1, 1], [1, -1], [-1, -1],
  [1, 0], [-1, 0], [0, 1], [0, -1]
];

(function initPermutation(seed = 42) {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;

  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }

  for (let i = 0; i < 512; i++) {
    PERM[i] = p[i & 255];
  }
})();

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

function grad(hash: number, x: number, y: number): number {
  const g = GRAD2[hash & 7];
  return g[0] * x + g[1] * y;
}

export function perlin2D(x: number, y: number): number {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);

  const u = fade(xf);
  const v = fade(yf);

  const aa = PERM[PERM[xi] + yi];
  const ab = PERM[PERM[xi] + yi + 1];
  const ba = PERM[PERM[xi + 1] + yi];
  const bb = PERM[PERM[xi + 1] + yi + 1];

  const x1 = lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u);
  const x2 = lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u);

  return lerp(x1, x2, v);
}

export function fbm2D(x: number, y: number, octaves = 3): number {
  let value = 0;
  let amplitude = 1.0;
  let frequency = 1.0;
  let norm = 0;

  for (let i = 0; i < octaves; i++) {
    const n = perlin2D(x * frequency, y * frequency);
    const ridge = 1.0 - Math.abs(n);
    value += (n * 0.65 + (ridge * ridge - 0.5) * 0.45) * amplitude;
    norm += amplitude;
    amplitude *= 0.48;
    frequency *= 2.05;
  }

  return value / norm;
}
