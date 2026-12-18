# Quiz → knowledge-node links: run report (2026-12-18)

**Run:** 2026-12-18, interactive with the learner. Work order: `2026-12-18-quiz-node-links.md`.

## Decisions (learner-confirmed)

- **D1 mapping location:** the "Question → knowledge node" table in `aws-cloudops/practice/coverage.md`. Test files keep their frozen format (AGENTS.md forbids stable IDs there).
- **D2 pilot scope:** `SOA-C03-domain-1.md` (18 questions), mapped end-to-end.
- **D3 UI surface:** test results view (v1 + v2) and the Daily 10 misses list (v1 + v2).

## What shipped

- `aws-cloudops/practice/coverage.md`: new section with 18 mapped rows (`D1:n` → node ids); `D1:18` is a deliberate "—" gap (no DynamoDB knowledge node exists yet). Commit `0c0d189`.
- `app/src/lib/nodeMap.js`: parses the coverage table (dev-only glob, same gate as knowledge content); `setOfFileId` maps `SOA-C03-domain-N` → `DN`, `practice-N` → `SN`.
- `app/src/components/NodeLinks.jsx`: renders "Review: <node title>" links to the knowledge routes; renders nothing in production builds (knowledge content is dev-only) and nothing for unmapped or gap rows.
- Wired into `TestsPage.jsx`, `v2/TestsPage.jsx` (submitted explanation block) and `DailyPage.jsx`, `v2/DailyPage.jsx` (misses list).
- `app/scripts/parse-check.mjs`: new gate — every mapping row's question number must exist in its set file, every node id must exist as a front-matter `id:` in `aws-cloudops/knowledge/`, unknown sets fail. Negative-tested: injected `D1:99`, `D9:1`, and a bogus node id were all caught; the file was then restored clean. Commit `87ba48a`.

## Verification

- `mise run app:parse`, `app:lint`, `app:build` green after each commit.
- Gate negative test caught all three fault classes (out-of-range question, unknown set, unknown node id).

## Remaining gaps (not this run)

- Sets S1, S2, D2–D5 have no mapping rows yet; extend the coverage table set by set.
- `D1:18` stays "—" until a DynamoDB node page exists.
- Mapping rows are human-authored; the parse-check gate keeps them honest but cannot know intent.
