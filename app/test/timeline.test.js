import test from "node:test";
import assert from "node:assert/strict";
import { colsForWidth, pathFor } from "../src/lib/timeline.js";
import { statusOf, parseISO, formatDay } from "../src/lib/dates.js";
import { WEEKS } from "../src/lib/schedule.js";

test("statusOf classifies a week with inclusive bounds", () => {
  const w = { start: "2026-12-21", end: "2026-12-27" };
  assert.equal(statusOf(w, parseISO("2026-12-21")), "now");
  assert.equal(statusOf(w, parseISO("2026-12-27")), "now");
  assert.equal(statusOf(w, parseISO("2026-12-20")), "upcoming");
  assert.equal(statusOf(w, parseISO("2026-12-28")), "past");
});

test("colsForWidth follows the 480/900/1400 thresholds", () => {
  assert.equal(colsForWidth(479), 1);
  assert.equal(colsForWidth(480), 2);
  assert.equal(colsForWidth(899), 2);
  assert.equal(colsForWidth(900), 3);
  assert.equal(colsForWidth(1399), 3);
  assert.equal(colsForWidth(1400), 5);
});

test("pathFor emits one cubic per connector, deterministic and index-varying", () => {
  const a = { x: 10, y: 10 };
  const b = { x: 210, y: 10 };
  const c = { x: 10, y: 90 };
  const same = pathFor(a, b, true, 0);
  assert.ok(same.startsWith("M 10 10 C "));
  assert.ok(same.endsWith("210 10"));
  assert.equal(same, pathFor(a, b, true, 0));
  assert.notEqual(same, pathFor(a, b, true, 1)); // bow alternates per segment
  const cross = pathFor(a, c, false, 0);
  assert.ok(cross.startsWith("M 10 10 C "));
  assert.ok(cross.endsWith("10 90"));
});

test("formatDay renders weekday, month and day from an ISO date", () => {
  assert.equal(formatDay("2027-02-12"), "Fri Feb 12");
  assert.equal(formatDay("2026-12-17"), "Thu Dec 17");
});

test("every schedule week carries the fields the home page renders", () => {
  for (const w of WEEKS) {
    assert.match(w.start, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(w.end, /^\d{4}-\d{2}-\d{2}$/);
    for (const field of ["dates", "focus", "weekdays", "weekend", "labs"]) {
      assert.equal(typeof w[field], "string", `week ${w.week}.${field}`);
    }
    assert.ok(Array.isArray(w.domains), `week ${w.week}.domains`);
  }
});