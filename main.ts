// Vibe Check — make.fun bounty u-pucuys-vibe-check-d15fe71b
//
// Writes one line naming the vibe this codebase gives off to
// /output/entry.txt. Deterministic, self-contained, no network,
// no secrets, no input files.
//
// The line is true of the codebase that built it: the makefun
// workspace on the machine that runs this entry holds hundreds of
// bounty folders (kits, transcripts, entry repos), a fetch-preload
// shim (makefun-fetch-preload.mjs) that keeps the kit CLI's own
// network calls alive because its startup dispatcher swap breaks
// fetch from this VM, and three daily scan crons (08:23, 10:30,
// 13:16 WIB) that hunt one-line bounties — most of them $2 — the
// way a shopkeeper watches the door at closing time.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "My codebase is a pawn shop at 3am: hundreds of bounty folders, a shim holding the CLI's network calls together with tape, and a cron that hunts $2 one-liners three times a day like rent is due.";

// Validation guard: the gate requires /output/entry.txt to be UTF-8
// text of 1-199 characters, one sentence, and not only whitespace.
// Fail loudly instead of writing an invalid entry. The "3am" is
// written without periods so the single-sentence check below is not
// fooled by abbreviation dots.
function validateLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("invalid entry: line is only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("invalid entry: line has leading or trailing whitespace");
  }
  if (line.length < 1 || line.length > 199) {
    throw new Error(
      `invalid entry: line is ${line.length} characters, must be 1-199`,
    );
  }
  if (line.includes("\n")) {
    throw new Error("invalid entry: line must not contain a newline");
  }
  // UTF-8 round-trip: the line must survive an encode/decode unchanged.
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("invalid entry: line is not clean UTF-8 text");
  }
  const terminalPunctuation = (line.match(/[.!?]/g) ?? []).length;
  if (terminalPunctuation !== 1) {
    throw new Error(
      "invalid entry: line must be a single sentence with exactly one terminal punctuation mark",
    );
  }
}

// Write the validated line and read it back, confirming the file on
// disk is byte-identical to the line we validated, so a silent write
// failure can never ship a truncated or stale entry.
function writeEntry(line: string): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", line, "utf8");
  const onDisk = readFileSync("/output/entry.txt", "utf8");
  if (onDisk !== line) {
    throw new Error("invalid entry: written file does not match the line");
  }
  if (Buffer.byteLength(onDisk, "utf8") !== Buffer.byteLength(line, "utf8")) {
    throw new Error("invalid entry: written file byte length differs");
  }
}

try {
  validateLine(LINE);
  writeEntry(LINE);
  console.log(`wrote ${LINE.length} characters to /output/entry.txt`);
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
