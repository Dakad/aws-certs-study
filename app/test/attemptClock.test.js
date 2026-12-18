// Unit tests for the test-attempt clock semantics (app/src/lib/attemptClock.js):
// the clock counts only time on the page — leaving banks the segment, returning
// resumes. Run with: mise run app:test
import { test } from "node:test";
import assert from "node:assert/strict";
import { migrateAttempt, elapsedOf, bankClock, resumeClock } from "../src/lib/attemptClock.js";

const T = 1_700_000_000_000;

test("migrateAttempt banks wall-clock elapsed from legacy attempts", (t) => {
  t.mock.method(Date, "now", () => T);
  const legacy = { startedAt: T - 60_000, timeUsedSec: null, submittedAt: null };
  const migrated = migrateAttempt(legacy);
  assert.equal(migrated.accumulatedSec, 60);
  assert.equal(migrated.runningSince, null);
  // Idempotent: an already-migrated attempt passes through untouched.
  assert.equal(migrateAttempt(migrated), migrated);
  // An attempt that never started has nothing to bank.
  assert.equal(migrateAttempt({ startedAt: null }).accumulatedSec, 0);
});

test("elapsedOf freezes at submit and sums banked plus live time", (t) => {
  t.mock.method(Date, "now", () => T);
  const submitted = { timeUsedSec: 42, runningSince: T - 5000, accumulatedSec: 10 };
  assert.equal(elapsedOf(submitted), 42);
  const running = { timeUsedSec: null, runningSince: T - 5000, accumulatedSec: 10 };
  assert.equal(elapsedOf(running), 15);
  const stopped = { timeUsedSec: null, runningSince: null, accumulatedSec: 10 };
  assert.equal(elapsedOf(stopped), 10);
});

test("bankClock freezes the live segment once", (t) => {
  t.mock.method(Date, "now", () => T);
  const running = { runningSince: T - 5000, accumulatedSec: 10 };
  const banked = bankClock(running);
  assert.equal(banked.accumulatedSec, 15);
  assert.equal(banked.runningSince, null);
  // Banking a stopped clock is a no-op that returns the same object.
  assert.equal(bankClock(banked), banked);
});

test("resumeClock restarts only a started, unsubmitted, stopped clock", (t) => {
  t.mock.method(Date, "now", () => T);
  const stopped = { startedAt: T - 10_000, submittedAt: null, runningSince: null };
  assert.equal(resumeClock(stopped).runningSince, T);
  // resumeClock returns the input object untouched when the clock must not run.
  const submitted = { ...stopped, submittedAt: "x" };
  assert.equal(resumeClock(submitted), submitted);
  const alreadyRunning = { ...stopped, runningSince: T - 100 };
  assert.equal(resumeClock(alreadyRunning), alreadyRunning);
  const unstarted = { startedAt: null, submittedAt: null, runningSince: null };
  assert.equal(resumeClock(unstarted), unstarted);
});
