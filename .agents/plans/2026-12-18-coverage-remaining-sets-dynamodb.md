# Coverage mapping extension + DynamoDB node

> **Status: DONE — executed 2026-12-18.** Mapping extended to S1/S2/D2–D5 and the `dynamodb` node created; `D1:18` closed. See `2026-12-18-coverage-remaining-sets-dynamodb-run-report.md` for evidence and the remaining node-less areas.

**Goal:** extend the `coverage.md` "Question → knowledge node" table from the D1 pilot to all remaining sets (S1, S2, D2–D5), and add the DynamoDB knowledge node that closes the recorded `D1:18` gap.

**Current state (verified 2026-12-18):**

- The pilot mapped D1:1–D1:18; `D1:18` is a deliberate "—" because no DynamoDB node existed (run report `2026-12-18-quiz-node-links-run-report.md`).
- Node ids available to the mapping gate: 19 service nodes (`app/scripts/parse-check.mjs` collects front-matter `id:` under `aws-cloudops/knowledge/`) plus the concept nodes `effective-authorization-evaluation` and `recovery-objectives-and-verification`.
- Sets S1/S2 have 30 questions each; D1–D5 have 18 each. The gate requires every mapped question number to exist in its set file and every node id to exist as a front-matter id.
- Mapping rule applied (documented in the coverage.md header note): a cell links the node that is the review home for the question's focus — the canonical node for the service area under test, plus a concept node when one covers the tested distinction; "—" records that no node exists yet for the focus.

**Tasks:**

1. Create `aws-cloudops/knowledge/services/dynamodb/README.md` (front-matter `id: "dynamodb"`); mutable facts verified against current official docs on 2026-12-18: capacity modes (`ProvisionedThroughputIntro.html`), PITR new-table restore and 1–35-day recovery period (`PointInTimeRecovery.html`), MREC last-writer-wins whole-item resolution (`global-tables-mrec.html`), consumed-capacity/throttle metrics and the `UserErrors` exclusion (`metrics-dimensions.html`), gateway endpoints for S3/DynamoDB (VPC `gateway-endpoints.html`).
2. Register the node in `aws-cloudops/knowledge/services/README.md`.
3. Extend `coverage.md`: map S1:1–30, S2:1–30, D2:1–18, D3:1–18, D4:1–18, D5:1–18; change `D1:18` from "—" to `dynamodb`; update the header note.
4. Gates: `mise run app:parse`, `app:schedule`, `app:lint`, `app:test`, `app:build` green; negative-test the parse gate once (bogus node id) and restore.
5. Run report in `.agents/plans/`; flip this banner to DONE.

**Exit criteria:** every question in S1/S2/D2–D5 has a mapping row; `D1:18` maps to `dynamodb`; no fabricated node ids; gates green.

**Constraints:** repo rules in `AGENTS.md`; no employer material; test file formats untouched.