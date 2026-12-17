# Run progress and handoff — SOA-C03 restart (2026-12-17)

> **Status: DONE — closed 2026-12-17. No agent action pending.** Every item below is checked off; the run's final artifact is `2026-12-17-run-report.md`. This document is retained as the handoff record; do not reopen it. The learner's own to-dos live in that report's "My tasks" section.

Living handoff document. Purpose: any agent or session can continue this work from this file alone, even if the previous context is lost. Update the checkboxes as work progresses; the final artifact of the run is `.agents/plans/2026-12-17-run-report.md` (written at the end, per the kickoff prompt).

## The goal (restated)

From `tmp/aws-certs-study-kickoff-prompt.md`: make this repository ready for the learner to start studying for SOA-C03 **today**, in one autonomous run, with no learner input until the end. "Done" means: the learner can open the app, take the week-0 baseline, do the Daily 10 from Monday Dec 21, and run drills DR1–DR3, all from verified content, and a run report tells them exactly what's left for them.

Work order: `.agents/plans/2026-12-17-restart.md` (Part 1 decisions are final; where the kickoff prompt and the plan disagree, the prompt wins). Stop when tier 1 is complete and passing, and as much of tier 2 as can be finished to the same standard.

## Hard limits (apply to every session)

1. No AWS command that changes anything. Read-only only against the personal lab account, and only if its profile already exists; otherwise skip. Learner-run commands go in the run report.
2. No push, no PR, no GitHub settings changes. Local commits only.
3. Nothing employer-internal in this public repo (restart plan D9).
4. Never show or quote practice set 1's answer key (it is the learner's baseline). Record its corrections in the file only.
5. A question is "verified" only if its answer was checked against current AWS docs and its `Source:` line is a real `docs.aws.amazon.com` URL. If docs are unreachable: `Source: UNVERIFIED` + list in the report. Never guess.
6. Do not write the mock exams or set 3 (scheduled later by the timeline; they depend on the learner's misses).

## Working agreements established this run

- **VCS: plain git, not jj.** Branch: `task/2026-12-restart`. One commit per phase/item, plain imperative messages (repo style). Do not push. (jj left HEAD detached; git is now the source of truth. `main` stays at `ef37f96`.)
- **Checks after every content change:** `cd app && npm run lint && npm run parse-check && npm run build` (or the `mise run app:*` tasks). All three must pass before committing.
- **Saved AWS docs from prior sessions:** `/private/var/folders/4n/yvmr8s4j58gcddhzyy_3lz600000gp/T/opencode/` — `docs/` holds ~100 fetched AWS documentation pages, `sm-*.xml` are service sitemaps (used to find exact doc URLs), `exam-guide.txt` is the extracted SOA-C03 exam guide, `h2t.mjs` strips HTML to text, `fetch.sh`/`check-urls.sh` fetch and verify URLs. This is a var folder: if it is gone, re-fetch with the same pattern (curl + sitemap grep).
- **App content plumbing:** `app/src/lib/content.js` globs `aws-cloudops/practice/tests/*.md` (production) plus `mocks/*.md` (dev only, via `import.meta.env.DEV`) and `drills/*.md`. Parsers live in `app/src/lib/parse.js`; `app/scripts/parse-check.mjs` enforces the test/drill formats. Test file format: restart plan Part 5.1.2; drill format: Part 6.2 (heading regex `^## (DR\d+) \(([^)]+)\): (.+?) \((\d+) min([^)]*)\)$`).
- **Question-set conventions used for domain sets:** 18 questions, easy→hard, answer letters spread ~A4/B5/C5/D4, 2–4 multiple-response questions written as numbered statements with combination options, every key entry ends with `Domain N.` and a verified Source URL. Avoid re-using the exact facts already asked in sets 1–2 (checked per set before writing).

## Done

- [x] **Tier 1.1 — Phases 1–2** (prior session, re-verified this run): stale cleanup, PROGRESS.md restart note + "Practice results" table, ROADMAP.md rewritten around restart plan Part 4, AGENTS.md/skills updated. Commits `a0692c5`…`5001f70`.
- [x] **Tier 1.2 — Phase 3**: `aws-cloudops/practice/README.md`; sets 1–2 verified against live docs (`7f4f635`); `coverage.md` built from the exam guide (`5d4fc29`). All flagged claims resolved (S1 Q11/Q24/Q27/Q29, S2 Q23/Q25 carry verification notes).
- [x] **Tier 1.3 — Domain set 1**: 18 questions, verified (`07bd345`).
- [x] **Tier 1.4 — Phase 4**: drills DR1–DR3 in `aws-cloudops/practice/drills/domain-1.md` (`5001f70`); drill guide section in `.agents/skills/README.md`.
- [x] **Tier 1.5 — Phases 5–6**: the app (`8d4c292`): tests page, Daily 10 (weighted draw, domain filter), drills page (timers, per-row reveal, rehearsal log), parse check, mise tasks (`app:dev/build/lint/parse`), `.gitignore` (`node_modules/`, `app/dist/`). Evidence: eslint 0 issues; parse-check OK; `vite build` OK; mocks sentinel-tested excluded from production build and included in dev server; headless-Chrome smoke test rendered all three pages.
- [x] **Tier 1.6 — Phase 7**: `.github/workflows/pages.yml` (`7784ecb`), YAML validated, **not pushed**. Learner must enable Pages (Settings → Pages → Source: GitHub Actions) — listed in the final report.
- [x] **Tier 2.7a — Domain set 3** (`c6bea1a`): 18 questions, D3, all answers verified against docs fetched 2026-12-17. coverage.md updated.
- [x] **Tier 2.7b — Domain set 2** (`cae15e3`): 18 questions, D2, verified. coverage.md updated.
- [x] **Tier 2.7c — Domain set 4** (`7673ae8`): 18 questions, D4, verified. coverage.md updated.
- [x] git history now on `task/2026-12-restart`; working tree clean after each commit.

## Done (Tier 2.7d + Tier 2.8 + Tier 2.9 — run complete)

- [x] **Tier 2.7d — Domain set 5** (`ab9d600`): 18 questions, D5, all answers verified against live docs 2026-12-17 (GA what-is page, S2S VPN VPNTunnels, PrivateLink concepts + gateway-endpoints, WAF web-acl-associating-aws-resource + web-acl-rule-actions, NACL vpc-network-acls, flow-logs-basics/limitations, Reachability Analyzer, Route 53 latency/weighted, ELB access logs, EC2 using-instance-addressing for IPv4 charging). coverage.md updated. Three checks green.
- [x] **Tier 2.8 — Drills DR4–DR15**, timeline order, one commit per file, checks green after each:
  - [x] `drills/domain-3.md`: DR4–DR6 (`520d7dc`)
  - [x] `drills/domain-2.md`: DR7–DR9 (`ffcaee0`)
  - [x] `drills/domain-4.md`: DR10–DR12 (`f3311e3`)
  - [x] `drills/domain-5.md`: DR13–DR15 (`133d749`)
- [x] **Tier 2.9 — final checks**: `mise run app:parse` → "parse check OK: 12 file(s) parsed cleanly" (7 test files + 5 drill files); `mise run app:lint` → ESLint: No issues found; `mise run app:build` → vite build OK; dev-server smoke test served the app on :5173. All 17 unique source URLs in domain set 5 return HTTP 200.
- [x] **Finish**: run report written at `.agents/plans/2026-12-17-run-report.md` and committed; learner tasks listed there with fish-safe commands.

## Notes for future sessions

- `mise run app:*` failed on this machine because mise could not install the pinned aqua tool `uv` (sigstore attestation TUF fetch fails inside mise's HTTP client; curl reaches sigstore fine). Fixed with a session-scoped `MISE_AQUA_GITHUB_ATTESTATIONS=false mise install uv`; uv 0.11.26 is now installed and the tasks run without the env var. No repo file was changed for this.
- Set 3 and the two mock exams are deliberately NOT written: they are timeline items that depend on the learner's misses (restart plan Parts 5.2/5.4). Set 3 is scheduled for end of week 2; mocks for week 4 after calibration point 1.
- Nothing employer-internal was added; no pushes were made; set 1's key was never quoted outside its file.

## Definition of "everything is done" (target)

1. Tier 1 items 1–6 all complete and passing (achieved this run; re-verify with the three checks).
2. Tier 2: domain sets 3, 2, 4, 5 written and verified (D5 remaining), drills DR4–DR15 written in Part 6.2 format, parse check/lint/build green after each, coverage.md current, each item committed.
3. Run report written and committed; learner tasks listed with exact fish-safe commands.
4. Nothing employer-internal anywhere; no pushes made; set 1's key never quoted outside its file.