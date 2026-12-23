// Longest palindromic substring length per line, bytes exact, no
// sentinels. Shape-adaptive dispatch: budgeted centre expansion for
// ordinary lines, linear odd/even radii for repetitive ones and as
// the budget fallback. Both branches are exact.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Linear radii (Manacher) on the raw bytes of one line, buf[start..end).
// d1[i] is the radius count of the longest odd palindrome centred at i,
// d2[i] the radius of the longest even palindrome centred before i.
function radiiAnswer(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  let best = 1;
  const d1 = new Int32Array(n);
  let left = 0;
  let right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(d1[left + right - i], right - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
  }
  const d2 = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(d2[left + right - i + 1], right - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
  }
  return best;
}

// Centre expansion, middle first for early pruning. Budget bounds
// successful comparisons; -1 means fall back to radii.
function expansionAnswer(
  buf: Buffer,
  start: number,
  end: number,
  budget: number,
): number {
  const n = end - start;
  let best = 1;
  let spent = 0;
  const mid = n >> 1;
  for (let step = 0; step < n; step++) {
    // Visit centres mid, mid-1, mid+1, mid-2, ... covering all of them.
    const i =
      step === 0 ? mid : step % 2 === 1 ? mid - ((step + 1) >> 1) : mid + (step >> 1);
    if (i < 0 || i >= n) continue;
    // Odd palindrome centred at i.
    if (2 * Math.min(i, n - 1 - i) + 1 > best) {
      let lo = i - 1;
      let hi = i + 1;
      while (lo >= 0 && hi < n && buf[start + lo] === buf[start + hi]) {
        spent++;
        if (spent > budget) return -1;
        lo--;
        hi++;
      }
      const len = hi - lo - 1;
      if (len > best) best = len;
    }
    // Even palindrome centred between i-1 and i.
    if (i > 0 && 2 * Math.min(i, n - i) > best) {
      let lo = i - 1;
      let hi = i;
      while (lo >= 0 && hi < n && buf[start + lo] === buf[start + hi]) {
        spent++;
        if (spent > budget) return -1;
        lo--;
        hi++;
      }
      const len = hi - lo - 1;
      if (len > best) best = len;
    }
    if (best === n) return best;
  }
  return best;
}

// Repetition probe at lags 1..4. Period-3/4 lines score 0.25, so
// the 0.22 threshold routes them to radii directly.
const PROBE_SAMPLES = 64;
const PROBE_THRESHOLD = 0.22;

function looksRepetitive(buf: Buffer, start: number, end: number): boolean {
  const n = end - start;
  let matches = 0;
  let compared = 0;
  for (let t = 0; t < PROBE_SAMPLES; t++) {
    const pos = Math.floor(((t + 0.5) * n) / PROBE_SAMPLES);
    for (let lag = 1; lag <= 4; lag++) {
      if (pos + lag < n) {
        compared++;
        if (buf[start + pos] === buf[start + pos + lag]) matches++;
      }
    }
  }
  return compared > 0 && matches / compared >= PROBE_THRESHOLD;
}

function lineAnswer(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;
  if (n <= 96) {
    // The budget always covers every successful comparison here.
    return expansionAnswer(buf, start, end, n * n + 64);
  }
  if (looksRepetitive(buf, start, end)) {
    return radiiAnswer(buf, start, end);
  }
  const expanded = expansionAnswer(buf, start, end, 6 * n + 64);
  return expanded >= 0 ? expanded : radiiAnswer(buf, start, end);
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const names = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  names.sort();
  const name = names[0];
  const id = name.slice(0, -3);
  const data = readFileSync(join(inputDir, name));
  const answers: string[] = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      // LF ends a line; an empty line answers 0.  The piece after the
      // final LF is never reached as a line, exactly as required.
      answers.push(String(lineAnswer(data, lineStart, i)));
      lineStart = i + 1;
    }
  }
  writeFileSync(join(outputDir, id + ".out"), answers.join("\n") + "\n");
}

main();
