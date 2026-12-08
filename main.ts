// make.fun entry — Your Houseplant's One-Line Review of You
// Writes exactly one line to ${MAKEFUN_OUTPUT_DIR:-/output}/entry.txt.
// No network, stdlib only. The gate accepts 1..199 UTF-8 characters.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "You drowned me in September, apologized to my pot, and gave my window to a newer plant in November. " +
  "Three stars: attentive, consistent, and easily replaced.";

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });

  const text = LINE.replace(/\s+/g, " ").trim();
  const chars = [...text].length;
  if (chars < 1 || chars > 199) {
    throw new Error(`entry text is ${chars} characters, gate wants 1..199`);
  }

  const target = join(outDir, "entry.txt");
  writeFileSync(target, text, "utf8");

  // Both graded runs must emit identical bytes: the text is a constant and the
  // only transformation is whitespace collapse, so there is nothing to vary.
  if (text.includes("\n") || text.trim() !== text) {
    throw new Error("entry text must be a single trimmed line");
  }

  console.log(`wrote ${chars} chars to ${target}`);
  console.log(text);
}

main();
