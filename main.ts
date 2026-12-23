// Longest palindromic substring length per line via single-array
// radii on an interleaved transform: separator bytes (value 1,
// outside printable ASCII) between every byte, distinct boundary
// bytes 0 and 2, so odd/even cases collapse into one pass and the
// radius at a centre is exactly the palindrome length there, and
// a whole-line palindrome exits as soon as its radius is seen.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function lineAnswer(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;
  const m = 2 * n + 3;
  const t = new Uint8Array(m);
  t[0] = 0;
  for (let i = 0; i < n; i++) {
    t[2 * i + 1] = 1;
    t[2 * i + 2] = buf[start + i];
  }
  t[2 * n + 1] = 1;
  t[2 * n + 2] = 2;
  const radius = new Int32Array(m);
  let centre = 0;
  let right = 0;
  let best = 1;
  for (let i = 1; i < m - 1; i++) {
    let k = i < right ? Math.min(radius[2 * centre - i], right - i) : 0;
    while (t[i + k + 1] === t[i - k - 1]) k++;
    radius[i] = k;
    if (i + k > right) {
      centre = i;
      right = i + k;
    }
    if (k > best) {
      best = k;
      if (best === n) return best;
    }
  }
  return best;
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
      answers.push(String(lineAnswer(data, lineStart, i)));
      lineStart = i + 1;
    }
  }
  writeFileSync(join(outputDir, id + ".out"), answers.join("\n") + "\n");
}

main();
