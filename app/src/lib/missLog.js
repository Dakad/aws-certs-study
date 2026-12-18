// Durable record of missed questions. The Daily page keeps a per-question
// lastCorrect history for draw weighting, but that is overwritten on every
// later session; this log keeps the identity of each miss (date, source,
// file, question number, domain, stem snippet) so misconceptions can be
// recorded in LEARNING_NOTES.md without relying on memory. Storage-only,
// like all app state (restart plan Part 7.1: no backend, no telemetry).
// Run with: mise run app:test (app/test/missLog.test.js covers the pure parts)

import { load, save, remove } from "./store.js";
import { DOMAIN_LABEL } from "./domains.js";

const MISS_KEY = "miss-log";
const CAP = 500;
const SNIPPET_LEN = 140;

export function loadMisses() {
  const v = load(MISS_KEY, []);
  return Array.isArray(v) ? v : [];
}

// Collapse a question's raw stem lines to one short line for the log.
export function stemSnippet(stem) {
  const lines = Array.isArray(stem) ? stem : [String(stem ?? "")];
  const text = lines.join(" ").replace(/\s+/g, " ").trim();
  return text.length > SNIPPET_LEN ? `${text.slice(0, SNIPPET_LEN)}…` : text;
}

// Append the misses of one session/submit. entries: [{ fileId, n, domain,
// stem }]; source labels the origin ("Daily 10" or a test title). Returns the
// updated log. The log is capped so it cannot grow without bound.
// Dev-only like the miss-log page: the production (Pages) build never writes
// the log, so the phone build keeps the four study routes and clean storage.
export function logMisses(entries, source) {
  if (!import.meta.env.DEV || !entries.length) return loadMisses();
  const date = new Date().toISOString().slice(0, 10);
  const fresh = entries.map((e) => ({
    date,
    source,
    fileId: e.fileId,
    n: e.n,
    domain: e.domain ?? null,
    stem: stemSnippet(e.stem),
  }));
  const next = [...loadMisses(), ...fresh].slice(-CAP);
  save(MISS_KEY, next);
  return next;
}

export function clearMisses() {
  remove(MISS_KEY);
}

// Markdown export for LEARNING_NOTES.md: one "## date" section per date (newest
// first), one bullet per miss. The misconception/follow-up half is left for the
// learner to fill in — the app records facts, not explanations.
export function formatMissesMarkdown(misses) {
  const byDate = new Map();
  for (const m of misses) {
    const list = byDate.get(m.date) ?? [];
    list.push(m);
    byDate.set(m.date, list);
  }
  const dates = [...byDate.keys()].sort().reverse();
  return dates
    .map((date) => {
      const rows = byDate.get(date).map((m) => {
        const dom = m.domain ? ` — ${DOMAIN_LABEL[m.domain] ?? `D${m.domain}`}` : "";
        const stem = m.stem ? ` — "${m.stem}"` : "";
        return `- Miss (${m.source}): ${m.fileId} Q${m.n}${dom}${stem} — misconception/follow-up: (fill in)`;
      });
      return `## ${date}\n\n${rows.join("\n")}`;
    })
    .join("\n\n");
}
