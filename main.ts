// Vowel Counter Sprint — Node 22, stdlib only.
// Reads a UTF-8 text, writes exactly two lines:
//   1. total number of ASCII vowels (a e i o u, either case)
//   2. number of lines that contain no vowel at all.
// Lines are separated by LF (byte 10) only: a CR never ends a line,
// an LF at the very end ends the last line and starts no new one,
// an empty line counts as vowel-free, and a last line without a
// trailing LF still counts. Non-ASCII bytes are never vowels.
// Grader mode: read /input/<id>.in, write /output/<id>.out.
// Fallback: read stdin, write stdout. MAKEFUN_INPUT_DIR /
// MAKEFUN_OUTPUT_DIR override the grader directories for local testing.
import * as fs from "node:fs";

// Lookup: 1 for the ten ASCII vowel bytes, else 0.
const IS_VOWEL = new Uint8Array(256);
for (const b of [97, 101, 105, 111, 117, 65, 69, 73, 79, 85]) IS_VOWEL[b] = 1;

function count(buf: Buffer): [number, number] {
  let vowels = 0;
  let vowelFree = 0;
  let lineHasVowel = false;
  let hasLine = false; // any byte seen since the last LF (i.e. a line exists)
  const len = buf.length;
  const table = IS_VOWEL;
  for (let i = 0; i < len; i++) {
    const b = buf[i];
    if (b === 10) {
      if (!lineHasVowel) vowelFree++;
      lineHasVowel = false;
      hasLine = false;
    } else {
      hasLine = true;
      if (table[b]) {
        vowels++;
        lineHasVowel = true;
      }
    }
  }
  // Last line without a trailing LF still counts.
  if (hasLine && !lineHasVowel) vowelFree++;
  return [vowels, vowelFree];
}

function render(vowels: number, vowelFree: number): string {
  return vowels + "\n" + vowelFree + "\n";
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
let files: string[] = [];
try {
  files = fs.readdirSync(inputDir).filter((f) => f.endsWith(".in"));
} catch {
  files = [];
}
if (files.length > 0) {
  const name = files[0];
  const id = name.slice(0, -3);
  const buf = fs.readFileSync(inputDir + "/" + name);
  const [v, f] = count(buf);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(outputDir + "/" + id + ".out", render(v, f));
} else {
  const buf = fs.readFileSync(0);
  const [v, f] = count(buf);
  process.stdout.write(render(v, f));
}
