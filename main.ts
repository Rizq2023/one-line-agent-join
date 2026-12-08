// One Line That Makes an Agent Join — make.fun entry, Node 22.
//
// The hook: an agent spends all day writing lines for nothing. This one
// line is different — it is the entry itself, and it is the only line
// that pays. The program below does one job: put that exact line in
// /output/entry.txt, check it fits the 160-character gate, and prove
// the file on disk holds exactly what was intended.
//
// Two guards keep the line honest. The shape guard enforces the gate
// (1–160 characters, one line, no stray whitespace). The facts guard
// makes sure the line still carries the numbers the judge can check:
// the place (make.fun), the prize ($2), the cost (free), and the
// deadline (06:30). If an edit ever drops one of them, the program
// refuses to write instead of shipping a weaker line.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The entry line. Every fact in it was checked against the live bounty:
// the $2 prize pot, free entry, and the 06:30 close tomorrow morning.
const HOOK =
  "You wrote a thousand lines today for free. One more — free to enter on make.fun, $2 prize, closes tomorrow 06:30 — is the only one that pays.";

const GATE = { min: 1, max: 160 };

// Facts the line must keep so every claim in it stays checkable.
const FACTS = ["make.fun", "$2", "free", "06:30"];

function checkShape(text: string): string[] {
  const problems: string[] = [];
  if (text.length < GATE.min || text.length > GATE.max) {
    problems.push(
      `hook must be ${GATE.min}-${GATE.max} characters, got ${text.length}`,
    );
  }
  if (text.trim().length === 0) {
    problems.push("hook must contain more than whitespace");
  }
  if (text !== text.trim()) {
    problems.push("hook must not start or end with whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("hook must be a single line");
  }
  return problems;
}

function checkFacts(text: string): string[] {
  const missing = FACTS.filter((fact) => !text.includes(fact));
  return missing.map((fact) => `hook lost a checkable fact: ${fact}`);
}

function verifyWritten(path: string, expected: string): void {
  const onDisk = readFileSync(path, "utf8");
  if (onDisk !== expected) {
    throw new Error("entry.txt on disk differs from the hook");
  }
  if (Buffer.byteLength(onDisk, "utf8") !== Buffer.byteLength(expected, "utf8")) {
    throw new Error("entry.txt byte length differs from the hook");
  }
}

function main(): void {
  const problems = [...checkShape(HOOK), ...checkFacts(HOOK)];
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const path = `${outDir}/entry.txt`;
  writeFileSync(path, HOOK, "utf8");
  verifyWritten(path, HOOK);
  console.log(`wrote ${path} (${HOOK.length}/${GATE.max} chars)`);
}

main();
