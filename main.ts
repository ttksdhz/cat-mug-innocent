// main.ts — entrypoint for "The Cat Clearly Did Not Knock Over That Mug".
// Runs generate.js (pure Node, standard library only) to produce a
// deterministic 1024x1024 PNG, then writes it to
// (process.env.MAKEFUN_OUTPUT_DIR || "/output") + "/entry.png" and prints
// the PNG size and SHA-256.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const generateJs = join(here, "generate.js");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outPath = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });

// generate.js writes the PNG to the path given as its first argument.
execFileSync(process.execPath, [generateJs, outPath], { stdio: "inherit" });

// The picture is fully deterministic: generate.js uses no randomness,
// no clocks and no network, so repeated runs produce identical bytes.
const png = readFileSync(outPath);
// Sanity-check the PNG signature before reporting the hash.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!png.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error(`not a PNG: ${outPath}`);
}
const sha256 = createHash("sha256").update(png).digest("hex");
console.log(`entry.png: ${png.length} bytes, sha256=${sha256}`);
