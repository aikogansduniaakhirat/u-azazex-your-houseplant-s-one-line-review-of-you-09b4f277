import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

type GuardName =
  | 'singleLine'
  | 'notBlank'
  | 'length'
  | 'ascii'
  | 'noDoubledSpace'
  | 'trimmed'
  | 'artifactPresent'
  | 'verdictPresent'
  | 'noHedge';

type Review = {
  text: string;
  artifact: string;
  verdict: string;
  criteriaByGuard: Record<GuardName, readonly number[]>;
};

const artifact = 'yellow leaves';
const verdict = 'One star:';
const review: Review = {
  text: "One star: you flood my saucer, ration my window, and cut off my yellow leaves so my file shows no complaints.",
  artifact,
  verdict,
  criteriaByGuard: {
    singleLine: [5],
    notBlank: [1],
    length: [5],
    ascii: [5],
    noDoubledSpace: [5],
    trimmed: [5],
    artifactPresent: [1, 2],
    verdictPresent: [1],
    noHedge: [3]
  }
};

/*
 * Assertion-to-judge mapping (criteria 1..5):
 * singleLine -> 5: preserve a compact, one-line delivery.
 * notBlank -> 1: require an actual review rather than an empty entry.
 * length -> 5: enforce the entry's economy and hard character gate.
 * ascii -> 5: keep plain, predictable typography and byte counts.
 * noDoubledSpace -> 5: remove wasted spacing.
 * trimmed -> 5: remove padding around the review.
 * artifactPresent (including the explicit assertion) -> 1, 2:
 * retain literal plant evidence anchoring the subject and plant viewpoint.
 * verdictPresent -> 1: retain an explicit caretaker performance verdict.
 * noHedge -> 3: keep the comic verdict direct rather than tentative.
 * Read-back equality -> 1..5: preserve the selected text on disk unchanged.
 * Criterion 4 is an editorial judgment, not a mechanically provable property.
 * Rejected draft: "call the standing water a benefit package" used a familiar
 * office joke; yellow-leaf complaint suppression is more specific to a plant.
 */
const checks: Record<GuardName, (text: string) => boolean> = {
  singleLine: text => !/[\r\n\u2028\u2029]/.test(text),
  notBlank: text => text.trim().length > 0,
  length: text => [...text].length >= 1 && [...text].length <= 199,
  ascii: text => /^[\x20-\x7e]*$/.test(text),
  noDoubledSpace: text => !text.includes('  '),
  trimmed: text => text === text.trim(),
  artifactPresent: text => text.includes(review.artifact),
  verdictPresent: text => text.includes(review.verdict),
  noHedge: text => !/\b(could|might|maybe|possibly|perhaps|probably)\b/i.test(text)
};

for (const name of Object.keys(checks) as GuardName[]) {
  if (!checks[name](review.text)) {
    throw new Error(`Guard failed: ${name}`);
  }
}
assert.ok(review.text.includes(artifact), 'Guard failed: artifactPresent');

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, 'entry.txt');
writeFileSync(outputPath, review.text, 'utf8');
const readBack = readFileSync(outputPath);
const expected = Buffer.from(review.text, 'utf8');
if (!readBack.equals(expected)) throw new Error('Output read-back differs from review');
console.log(`Characters: ${[...review.text].length}`);
console.log(`Bytes: ${readBack.length}`);
console.log(review.text);
