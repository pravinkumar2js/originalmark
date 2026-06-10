// src/lib/phash.ts
/**
 * Pure-JS perceptual hash (pHash) implementation using DCT.
 * Returns a 64-bit hex string.
 * Does not require external libraries — uses sharp pixel data directly.
 */

/** Compute pHash from a 32×32 grayscale pixel array */
export function computePhashFromPixels(pixels: number[]): string {
  const SIZE = 32;
  const DCT_SIZE = 8;

  // Build 32×32 float matrix
  const matrix: number[][] = [];
  for (let y = 0; y < SIZE; y++) {
    matrix[y] = [];
    for (let x = 0; x < SIZE; x++) {
      matrix[y][x] = pixels[y * SIZE + x];
    }
  }

  // Apply 2D DCT
  const dct = dct2d(matrix, SIZE);

  // Extract top-left 8×8 (low frequencies), exclude [0][0] (DC)
  const coeffs: number[] = [];
  for (let y = 0; y < DCT_SIZE; y++) {
    for (let x = 0; x < DCT_SIZE; x++) {
      if (y === 0 && x === 0) continue;
      coeffs.push(dct[y][x]);
    }
  }

  // Compute median
  const sorted = [...coeffs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];

  // Build hash: 1 if coeff >= median, else 0
  let hash = "";
  for (let i = 0; i < coeffs.length; i += 4) {
    let nibble = 0;
    for (let j = 0; j < 4 && i + j < coeffs.length; j++) {
      if (coeffs[i + j] >= median) nibble |= 1 << j;
    }
    hash += nibble.toString(16);
  }

  return hash.padEnd(16, "0");
}

/** 2D DCT (type-II) on a SIZE×SIZE matrix */
function dct2d(matrix: number[][], size: number): number[][] {
  // Apply 1D DCT to each row
  const rowDct = matrix.map((row) => dct1d(row, size));
  // Apply 1D DCT to each column
  const result: number[][] = Array.from({ length: size }, () =>
    new Array(size).fill(0)
  );
  for (let x = 0; x < size; x++) {
    const col = rowDct.map((row) => row[x]);
    const colDct = dct1d(col, size);
    for (let y = 0; y < size; y++) {
      result[y][x] = colDct[y];
    }
  }
  return result;
}

/** 1D DCT (type-II) */
function dct1d(signal: number[], n: number): number[] {
  const out = new Array(n).fill(0);
  for (let k = 0; k < n; k++) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      sum += signal[i] * Math.cos((Math.PI * k * (2 * i + 1)) / (2 * n));
    }
    const scale = k === 0 ? Math.sqrt(1 / n) : Math.sqrt(2 / n);
    out[k] = scale * sum;
  }
  return out;
}

/**
 * Hamming distance between two hex hash strings (lower = more similar).
 */
export function hammingDistance(hash1: string, hash2: string): number {
  const len = Math.min(hash1.length, hash2.length);
  let dist = 0;
  for (let i = 0; i < len; i++) {
    const a = parseInt(hash1[i], 16);
    const b = parseInt(hash2[i], 16);
    let xor = a ^ b;
    while (xor) {
      dist += xor & 1;
      xor >>= 1;
    }
  }
  return dist;
}

/**
 * Similarity percentage (0–100) from hamming distance.
 * 64-bit hash = 64 bits max distance.
 */
export function phashSimilarity(hash1: string, hash2: string): number {
  const maxBits = hash1.length * 4;
  const dist = hammingDistance(hash1, hash2);
  return Math.round(((maxBits - dist) / maxBits) * 100);
}
