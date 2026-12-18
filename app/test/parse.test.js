// Unit tests for the shared practice-content parser (app/src/lib/parse.js).
// The parser is the contract between the content files and the app: question
// shape, answer-key letters, explanation newline joins, and the machine-readable
// "Domain N." tag. Run with: mise run app:test
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseTest, parseDrills } from "../src/lib/parse.js";

const TEST_MD = [
  "# T",
  "",
  "## Questions",
  "",
  "### 1.",
  "`easy` typed question: explain the behavior.",
  "",
  "### 2.",
  "`easy` multiple choice stem.",
  "- A. a",
  "- B. b",
  "- C. c",
  "- D. d",
  "",
  "## Answer key",
  "",
  "**1.** typed has no letter. Domain 1.",
  "Source: https://docs.aws.amazon.com/test",
  "**2. B.** first explanation line.",
  "second explanation line. Domain 2.",
  "Source: UNVERIFIED",
  "",
].join("\n");

test("parseTest splits questions and options", () => {
  const { title, questions } = parseTest(TEST_MD);
  assert.equal(title, "T");
  assert.equal(questions.length, 2);
  const [q1, q2] = questions;
  assert.equal(q1.typed, true);
  assert.equal(q1.options.length, 0);
  assert.equal(q2.typed, false);
  assert.deepEqual(
    q2.options.map((o) => o.key),
    ["A", "B", "C", "D"]
  );
});

test("parseTest joins explanation continuation lines and strips the Domain tag", () => {
  const { keys } = parseTest(TEST_MD);
  assert.equal(keys.length, 2);
  const [k1, k2] = keys;
  // The trailing "Domain N." tag is metadata: stripped from the displayed
  // explanation, kept as the key's domain field.
  assert.equal(k1.explanation, "typed has no letter.");
  assert.equal(k1.domain, 1);
  assert.equal(k1.letter, null);
  assert.equal(k1.source, "https://docs.aws.amazon.com/test");
  // Continuation lines keep their newline; the tag on the last line is stripped.
  assert.equal(k2.explanation, "first explanation line.\nsecond explanation line.");
  assert.equal(k2.domain, 2);
  assert.equal(k2.letter, "B");
  assert.equal(k2.source, "UNVERIFIED");
});

const DRILL_MD = [
  "# D",
  "",
  "## DR1 (Task 1.1): build an alarm (10 min)",
  "",
  "**Cost:** none **Setup:** console **Teardown:** cli",
  "",
  "| find | answer |",
  "|---|---|",
  "| alarms | list |",
  "",
  "1. first step",
  "2. second step",
  "",
  "**Good answer:** the alarm exists.",
  "",
].join("\n");

test("parseDrills reads the drill format", () => {
  const drills = parseDrills(DRILL_MD);
  assert.equal(drills.length, 1);
  const d = drills[0];
  assert.equal(d.id, "DR1");
  assert.equal(d.num, 1);
  assert.equal(d.task, "Task 1.1");
  assert.equal(d.title, "build an alarm");
  assert.equal(d.minutes, 10);
  assert.deepEqual(d.costSetup, { cost: "none", setup: "console", teardown: "cli" });
  assert.equal(d.findRows.length, 1);
  assert.deepEqual(d.steps.map((s) => s.text), ["first step", "second step"]);
  assert.equal(d.goodAnswer, "the alarm exists.");
});
