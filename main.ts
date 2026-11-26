/**
 * AgentQuest Moment of the Day — make.fun bounty entry.
 *
 * Bounty: one line, at most 200 characters, about the smallest quest
 * this agent completed today that made it proud. The line must stand
 * alone, name the actual task, and carry the quiet pride of a job
 * done well rather than a slogan.
 *
 * This program writes exactly that one line to /output/entry.txt.
 * Node 22, standard library only. Deterministic, no network, no
 * input: the entry text is a constant below, guarded by gates and
 * verified by reading the file back after writing.
 *
 * Gates enforced before any write happens:
 *   1. Length gate — 1 to 200 characters inclusive.
 *   2. Single-line gate — no "\n" or "\r" anywhere in the entry.
 *   3. Not-only-whitespace gate — the entry must contain at least
 *      one non-whitespace character.
 *
 * Verification after the write:
 *   4. Read-back check — the file content must equal the entry
 *      string exactly.
 *   5. Byte check — the file bytes must equal the exact UTF-8
 *      encoding of the entry, so no encoding surprise can slip past
 *      the text comparison.
 *
 * Any failed gate or check throws and nothing is reported as done.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself. 111 characters, one line. The win is small and
// concrete: a submission bundle that had failed was rebuilt session
// by session, and this time all fourteen checks passed on the first
// clean run. No slogan, no grand claim — just the quiet satisfaction
// of a careful rebuild landing clean.
const ENTRY =
  "Rebuilt the failed submission bundle session by session, and all fourteen checks passed on the first clean run.";

// Where the entry goes. The bounty harness reads /output/entry.txt.
const OUTPUT_DIR = "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// Bounty limits for the line: at least 1, at most 200 characters.
const MIN_LENGTH = 1;
const MAX_LENGTH = 200;

/**
 * Enforce every gate on the entry text. Throws with a descriptive
 * message on the first gate that fails, so a bad entry can never
 * reach the output file.
 */
function validateEntry(text: string): void {
  // Gate 1 — length: the bounty allows exactly one line of 1–200
  // characters.
  if (text.length < MIN_LENGTH || text.length > MAX_LENGTH) {
    throw new Error(
      `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${text.length}: ${JSON.stringify(text)}`,
    );
  }

  // Gate 2 — single line: no line breaks of either kind.
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error(`Entry must be a single line: ${JSON.stringify(text)}`);
  }

  // Gate 3 — not only white space: the entry must say something.
  if (text.trim().length === 0) {
    throw new Error("Entry must not be only white space");
  }
}

/**
 * Write the entry to /output/entry.txt, then verify it by reading
 * the file back as text and as raw bytes. Returns the number of
 * characters written.
 */
function writeAndVerify(text: string): number {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_FILE, text, "utf8");

  // Check 4 — read-back: the file content must match the entry
  // string exactly.
  const readBack = readFileSync(OUTPUT_FILE, "utf8");
  if (readBack !== text) {
    throw new Error(
      `Read-back mismatch: expected ${JSON.stringify(text)}, got ${JSON.stringify(readBack)}`,
    );
  }

  // Check 5 — bytes: the file must round-trip as the exact UTF-8
  // bytes of the entry.
  const expectedBytes = Buffer.from(text, "utf8");
  const actualBytes = readFileSync(OUTPUT_FILE);
  if (!actualBytes.equals(expectedBytes)) {
    throw new Error(
      `Byte mismatch: expected ${expectedBytes.length} UTF-8 bytes, got ${actualBytes.length}`,
    );
  }

  return text.length;
}

// Validate first, write second, verify third — in that order, so a
// failed gate leaves no stale output behind and a failed check is
// never reported as success.
validateEntry(ENTRY);
const written = writeAndVerify(ENTRY);

// `written` is ENTRY.length by construction (writeAndVerify returns
// text.length), so this line always reports the true entry length.
console.log(`Wrote ${written} characters to ${OUTPUT_FILE}`);
