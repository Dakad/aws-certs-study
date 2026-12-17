#!/usr/bin/env node
// Parse check for practice content (restart plan Part 7.5).
//
// Fails if any file in tests/ or mocks/ has a multiple-choice question without
// 4 options or without a key letter (typed questions have neither), if a
// question has no key entry, if a key entry lacks a Source line that is a real
// docs.aws.amazon.com URL or UNVERIFIED, or if any drill heading does not match
// the app's heading regex.
//
// Run: node scripts/parse-check.mjs   (or: mise run app:parse)

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseTest, parseDrills } from "../src/lib/parse.js";

const here = dirname(fileURLToPath(import.meta.url));
const practice = join(here, "..", "..", "aws-cloudops", "practice");
const testsDir = join(practice, "tests");
const mocksDir = join(practice, "mocks");
const drillsDir = join(practice, "drills");

const problems = [];

function listMd(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => join(dir, f));
}

function checkTestFile(file) {
  const raw = readFileSync(file, "utf8");
  const { title, questions, keys } = parseTest(raw);
  const rel = file.slice(here.length + 1);
  if (!title) problems.push(`${rel}: missing "# Title" heading`);
  if (!questions.length) problems.push(`${rel}: no questions parsed`);

  const keyByN = new Map(keys.map((k) => [k.n, k]));
  const seen = new Set();
  for (const q of questions) {
    if (seen.has(q.n)) problems.push(`${rel}: duplicate question number ${q.n}`);
    seen.add(q.n);
    const key = keyByN.get(q.n);
    if (!key) {
      problems.push(`${rel}: Q${q.n} has no answer-key entry`);
      continue;
    }
    if (q.typed) {
      if (q.options.length !== 0) {
        problems.push(`${rel}: typed question Q${q.n} must not have options`);
      }
      if (key.letter) {
        problems.push(`${rel}: typed question Q${q.n} key must not carry a letter`);
      }
    } else {
      if (q.options.length !== 4) {
        problems.push(
          `${rel}: multiple-choice question Q${q.n} has ${q.options.length} options (expected 4)`
        );
      }
      const optKeys = q.options.map((o) => o.key).join("");
      if (optKeys !== "ABCD") {
        problems.push(`${rel}: Q${q.n} options are "${optKeys}" (expected A, B, C, D)`);
      }
      if (!key.letter) {
        problems.push(`${rel}: Q${q.n} key entry has no answer letter`);
      } else if (!q.options.some((o) => o.key === key.letter)) {
        problems.push(`${rel}: Q${q.n} key letter ${key.letter} is not among the options`);
      }
    }
    if (!key.source) {
      problems.push(`${rel}: Q${q.n} key entry has no Source line`);
    } else if (
      key.source !== "UNVERIFIED" &&
      !/https:\/\/docs\.aws\.amazon\.com\//.test(key.source)
    ) {
      problems.push(`${rel}: Q${q.n} Source is not a docs.aws.amazon.com URL: ${key.source}`);
    }
  }
  // Every key entry should correspond to a question.
  for (const k of keys) {
    if (!seen.has(k.n)) problems.push(`${rel}: answer key entry ${k.n} has no question`);
  }
}

function checkDrillFile(file) {
  const raw = readFileSync(file, "utf8");
  const rel = file.slice(here.length + 1);
  const drills = parseDrills(raw);
  if (!drills.length) {
    problems.push(`${rel}: no drills parsed (no "## DRn (...): ... (N min)" headings)`);
    return;
  }
  const ids = new Set();
  for (const d of drills) {
    if (ids.has(d.id)) problems.push(`${rel}: duplicate drill id ${d.id}`);
    ids.add(d.id);
    if (!d.steps.length) problems.push(`${rel}: ${d.id} has no numbered steps`);
    if (!d.goodAnswer) problems.push(`${rel}: ${d.id} has no "Good answer"`);
  }
}

for (const dir of [testsDir, mocksDir]) {
  for (const file of listMd(dir)) checkTestFile(file);
}
for (const file of listMd(drillsDir)) checkDrillFile(file);

const checked =
  listMd(testsDir).length + listMd(mocksDir).length + listMd(drillsDir).length;
if (problems.length) {
  console.error(`parse check FAILED (${problems.length} problem(s) in ${checked} file(s)):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`parse check OK: ${checked} file(s) parsed cleanly`);