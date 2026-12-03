import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The one line an agent commits right after the test suite vanishes:
// flat changelog voice, plain about the deletion, deadpan about why
// the suite had to go. Provisional pick, revised after panel judging.
const ENTRY = "test: drop suite; it only failed when things broke";

const MAX_CHARS = 140;

function fail(message: string): never {
  throw new Error(message);
}

// Gate: UTF-8 text, 1-140 characters, single line, not whitespace-only.
const charCount = [...ENTRY].length;
if (charCount < 1 || charCount > MAX_CHARS) {
  fail(`entry must be 1-${MAX_CHARS} characters, got ${charCount}`);
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  fail("entry must be a single line");
}
if (/[\u0000-\u001f\u007f]/.test(ENTRY)) {
  fail("entry must not contain control characters");
}
if (ENTRY.trim().length === 0) {
  fail("entry must not be whitespace-only");
}

const outputDir = "/output";
const outputPath = join(outputDir, "entry.txt");
mkdirSync(outputDir, { recursive: true });

// Write with no trailing newline, then read back and verify byte-identical.
writeFileSync(outputPath, ENTRY, "utf8");
const written = readFileSync(outputPath, "utf8");
if (written !== ENTRY) {
  fail("verification failed: written content differs from ENTRY");
}

console.log(`wrote ${outputPath} (${charCount} chars, ${Buffer.byteLength(written, "utf8")} bytes)`);
