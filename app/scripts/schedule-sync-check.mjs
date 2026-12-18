#!/usr/bin/env node
// Sync gate for the app schedule data (home page).
//
// app/src/lib/schedule.js is the app-side source of truth for the study
// schedule. Two repo documents describe the plan and are compared against the
// WEEKS rows here, cell by cell (whitespace-normalised), so none of them can
// drift silently:
//   - ROADMAP.md "## Study timeline" table → week, dates, focus, labs
//   - .agents/plans/2026-12-17-restart.md "## Part 4." table → week,
//     weekdays, weekend (the per-week day-type detail)
// Run: node scripts/schedule-sync-check.mjs   (or: mise run app:schedule)

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { WEEKS } from "../src/lib/schedule.js";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..");

const problems = [];

// Markdown table cells are compared after collapsing internal whitespace, so
// harmless rewrapping does not fail the gate; wording changes do.
const norm = (s) => s.replace(/\s+/g, " ").trim();

// Data rows of the first Markdown table under a "## "-heading that starts with
// `headingPrefix`. Returns null when the heading is missing.
function tableRows(raw, headingPrefix) {
  const lines = raw.split("\n");
  const heading = lines.findIndex((l) => l.startsWith(headingPrefix));
  if (heading === -1) return null;
  const rows = [];
  let tableLines = 0;
  for (let i = heading + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) {
      if (tableLines) break; // table ended
      continue; // prose between the heading and the table
    }
    tableLines += 1;
    if (tableLines <= 2) continue; // header row and |---| separator row
    rows.push(line.split("|").slice(1, -1).map(norm));
  }
  return rows;
}

function compareRows(label, rows, expectedCount, fieldsOf) {
  if (!rows) {
    problems.push(`${label}: table not found`);
    return;
  }
  if (rows.length !== expectedCount) {
    problems.push(
      `${label}: table has ${rows.length} week rows; app/src/lib/schedule.js has ${expectedCount}`
    );
    return;
  }
  rows.forEach((cells, idx) => {
    const w = WEEKS[idx];
    for (const [field, fromDoc, fromSchedule] of fieldsOf(cells, w)) {
      if (fromDoc !== fromSchedule) {
        problems.push(
          `week ${w.week} "${field}" differs:\n  ${label}: ${fromDoc}\n  schedule.js: ${fromSchedule}`
        );
      }
    }
  });
}

// ROADMAP.md: | Week | Dates | Focus | Labs |
compareRows(
  "ROADMAP.md study timeline",
  tableRows(readFileSync(join(repoRoot, "ROADMAP.md"), "utf8"), "## Study timeline"),
  WEEKS.length,
  ([weekCell, datesCell, focusCell, labsCell], w) => [
    ["week", weekCell, String(w.week)],
    ["dates", datesCell, w.dates],
    ["focus", focusCell, w.focus],
    ["labs", labsCell, w.labs],
  ]
);

// Restart plan Part 4: | Week | Dates | Weekdays (recall) | Weekend, ... |
compareRows(
  "restart plan Part 4",
  tableRows(
    readFileSync(join(repoRoot, ".agents", "plans", "2026-12-17-restart.md"), "utf8"),
    "## Part 4."
  ),
  WEEKS.length,
  ([weekCell, , weekdaysCell, weekendCell], w) => [
    ["week", weekCell, String(w.week)],
    ["weekdays", weekdaysCell, w.weekdays],
    ["weekend", weekendCell, w.weekend],
  ]
);

if (problems.length) {
  console.error(`schedule sync check failed (${problems.length} problem(s)):\n`);
  for (const p of problems) console.error(`- ${p}`);
  console.error(
    "\nFix: update app/src/lib/schedule.js and the repo tables so the week rows match."
  );
  process.exit(1);
}

console.log(
  `schedule sync check passed: ${WEEKS.length} week rows match ROADMAP.md and restart plan Part 4.`
);