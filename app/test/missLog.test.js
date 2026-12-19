// Unit tests for the miss log (app/src/lib/missLog.js): the export format and
// the stem snippet are the pure parts; storage goes through store.js guards.
// Run with: mise run app:test
import { test } from "node:test";
import assert from "node:assert/strict";
import { stemSnippet, formatMissesMarkdown } from "../src/lib/missLog.js";

test("stemSnippet collapses raw stem lines and truncates long text", () => {
  assert.equal(stemSnippet(["A company needs", "to size a subnet."]), "A company needs to size a subnet.");
  assert.equal(stemSnippet([]), "");
  assert.equal(stemSnippet(undefined), "");
  const long = stemSnippet(["x".repeat(300)]);
  assert.equal(long.length, 141); // 140 chars + ellipsis
  assert.ok(long.endsWith("…"));
});

test("formatMissesMarkdown groups by date, newest first, one bullet per miss", () => {
  const misses = [
    { date: "2026-12-18", source: "Daily 10", fileId: "SOA-C03-domain-2", n: 23, domain: 2, stem: "Replication lag grows…" },
    { date: "2026-12-17", source: "SOA-C03 Domain 3", fileId: "SOA-C03-domain-3", n: 5, domain: 3, stem: "" },
    { date: "2026-12-18", source: "Daily 10", fileId: "SOA-C03-domain-3", n: 7, domain: null, stem: null },
  ];
  const md = formatMissesMarkdown(misses);
  const lines = md.split("\n");
  assert.equal(lines[0], "## 2026-12-18");
  assert.ok(lines.some((l) => l.startsWith("- Miss (Daily 10): SOA-C03-domain-2 Q23 — D2 Reliability")));
  assert.ok(lines.some((l) => l.startsWith("- Miss (Daily 10): SOA-C03-domain-3 Q7 —")));
  assert.ok(lines.includes("## 2026-12-17"));
  assert.ok(lines.some((l) => l.startsWith("- Miss (SOA-C03 Domain 3): SOA-C03-domain-3 Q5 — D3 Deployment")));
  // Every bullet ends with the placeholder the learner fills in.
  for (const l of lines.filter((l) => l.startsWith("- Miss"))) {
    assert.ok(l.endsWith("— misconception/follow-up: (fill in)"));
  }
  // No domain label and no stem render cleanly.
  assert.ok(lines.some((l) => l.includes("SOA-C03-domain-3 Q7 — misconception/follow-up")));
});

test("formatMissesMarkdown of an empty log is empty", () => {
  assert.equal(formatMissesMarkdown([]), "");
});
