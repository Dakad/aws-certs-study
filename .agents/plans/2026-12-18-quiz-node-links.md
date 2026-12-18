# Quiz → knowledge-node links (feature 4)

> **Status: DONE — executed 2026-12-18. Do not pick this up as agent work.** Decisions D1–D3 confirmed with the learner and implemented; see `2026-12-18-quiz-node-links-run-report.md` for evidence and the remaining gaps (other sets unmapped, D1:18 recorded as a coverage gap).

**Goal:** a missed practice-test answer should point at the knowledge node to review, per the knowledge-graph skill ("Link quiz questions to stable node IDs so a missed answer can point to the concept to review"). Today the app shows explanations and `Source:` URLs but nothing links a wrong answer back into `aws-cloudops/knowledge/`.

**Current state (verified 2026-12-18):**

- Practice tests live in `aws-cloudops/practice/tests/` in the enforced format (`# Title`, `## Questions` with `### N.` entries, `## Answer key` with `**N. X.**` lines plus a `Source:` line). AGENTS.md forbids front matter or stable IDs in these files; `app/scripts/parse-check.mjs` enforces the format.
- `coverage.md` already maps exam-guide task statements and in-scope services to question IDs — a question-centric mapping document exists.
- Knowledge nodes expose stable ids only when front matter carries `id:` (e.g. `services/cloudtrail/README.md`); many concept/lab pages have no front matter id today (domains were added 2026-12-18, ids were not). `app/src/lib/knowledge.js` builds `byNodeId` from fm ids; `resolveNodeId` is used for `related` edges.
- Knowledge content is dev-only in the app (globs behind `import.meta.env.DEV`); a production Pages build ships none of it.

**Decisions to make before executing (open):**

1. **Where the question→node mapping lives.** Options:
   - a. Inline `Nodes:` line in each answer-key explanation. Simplest parser change, but edits the enforced test format (parse-check + AGENTS.md format rules) and puts ids in test files.
   - b. Extend `coverage.md` with a node column per question. Keeps test files untouched; the app gains a new content source to parse (and a parse-check gate for the mapping).
   - c. Separate mapping file (`aws-cloudops/practice/node-map.yml`). Same as b but focused; needs its own validation.
   - Recommendation: (b) — coverage.md is already the question-id authority, stays human-readable, and keeps test format frozen.
2. **Node ids must exist for every linked node.** Expect a content pass adding `id:` front matter to concept/lab pages that lack it. Never invent ids; derive them from the node's existing `id` where present, else propose slugs and record them.
3. **UI surface.** Missed-question review link on test results (v1 and v2 variants share TestsPage), and Daily 10 review? Start with results page only.
4. **Pilot scope.** One test file end-to-end first, then the rest.

**Tasks when executed:**

1. Decide D1–D4 above with the learner; record decisions in this plan.
2. Content pass: add `id:` front matter to linked nodes that lack it; add the mapping per D1.
3. App: parse the mapping (new gate in parse-check if a new format is introduced), surface review links on results; keep the dev-only knowledge gate consistent if knowledge entries are needed for titles.
4. Gates: `mise run app:parse`, `app:lint`, `app:build` green; verify links resolve (no dead node ids).
5. Run report in `.agents/plans/` per repo convention; flip banner to DONE with evidence.

**Exit criteria:** answering any pilot test shows a working in-app review link to the knowledge node for each missed question; no fabricated node ids; format gates green.

**Constraints:** repo rules in `AGENTS.md` (test format, gates, provenance); do not store employer material; keep SOA-C03 content separate from supplemental banks.
