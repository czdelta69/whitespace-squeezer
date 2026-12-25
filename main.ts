import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const name = readdirSync(inDir).find((n) => n.endsWith(".in")) as string;
const buf = readFileSync(join(inDir, name));

// Single pass over raw bytes: collapse each space/tab run to one space,
// drop runs at line starts and ends, keep every other byte (UTF-8
// sequences and a byte-order mark included) exactly as read.
const out = Buffer.allocUnsafe(buf.length);
let o = 0;
let pendingSpace = false;
let lineStart = true;
for (let i = 0; i < buf.length; i++) {
  const c = buf[i];
  if (c === 32 || c === 9) {
    if (!lineStart) pendingSpace = true;
  } else if (c === 10) {
    pendingSpace = false;
    out[o++] = 10;
    lineStart = true;
  } else {
    if (pendingSpace) {
      out[o++] = 32;
      pendingSpace = false;
    }
    out[o++] = c;
    lineStart = false;
  }
}
writeFileSync(join(outDir, name.slice(0, -3) + ".out"), out.subarray(0, o));
