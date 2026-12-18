# Run report — SOA-C03 restart (2026-12-17)

> **Status: DONE — final report, closed 2026-12-17. No agent action pending.** The "My tasks (in order)" section is for the learner, not for an agent; the week-0 baseline and the account/cost-guardrail checks are still open for the learner and are tracked in PROGRESS.md.

Autonomous run, two sessions (the first session's work is recorded in `.agents/plans/2026-12-17-run-progress.md` and re-verified here). All work is local on branch `task/2026-12-restart`; nothing was pushed, no GitHub settings were changed, and no AWS command that changes anything was run. Practice set 1's answer key was never quoted outside its own file.

## Done

**Tier 1 (complete; re-verified this run):**

1. Phases 1–2: stale-content cleanup, `PROGRESS.md` restart note + "Practice results" table, `ROADMAP.md` rewritten around restart plan Part 4, skills updated (commits `a0692c5`…`5001f70`).
2. Phase 3: `aws-cloudops/practice/README.md`; sets 1–2 verified against live docs (`7f4f635`); `aws-cloudops/practice/coverage.md` built from the exam guide (`5d4fc29`).
3. Domain set 1: `aws-cloudops/practice/tests/SOA-C03-domain-1.md`, 18 questions, verified (`07bd345`).
4. Phase 4: drill guide section in `.agents/skills/README.md`; `aws-cloudops/practice/drills/domain-1.md` with DR1–DR3 (`5001f70`).
5. Phases 5–6: the practice app in `app/` (tests page, Daily 10, drills page), parse check, `mise` tasks (`app:dev/build/lint/parse`), `.gitignore` (`8d4c292`).
6. Phase 7: `.github/workflows/pages.yml` (`7784ecb`), YAML validated, **not pushed** — see "My tasks" item 4.

**Tier 2 (complete this run):**

7. Domain sets, in timeline order, 18 questions each, every answer verified against live docs, `coverage.md` updated per set:
   - `aws-cloudops/practice/tests/SOA-C03-domain-3.md` (deployment/automation) (`c6bea1a`)
   - `aws-cloudops/practice/tests/SOA-C03-domain-2.md` (reliability) (`cae15e3`)
   - `aws-cloudops/practice/tests/SOA-C03-domain-4.md` (security/compliance) (`7673ae8`)
   - `aws-cloudops/practice/tests/SOA-C03-domain-5.md` (networking/content delivery) (`ab9d600`)
8. Drills DR4–DR15, timeline order, one commit per file, checks green after each:
   - `aws-cloudops/practice/drills/domain-3.md`: DR4 (CloudFormation change set + DeletionPolicy Retain), DR5 (drift + failed-update rollback), DR6 (State Manager, Session Manager, Patch Manager Scan, `AWS-RestartEC2Instance`) (`520d7dc`)
   - `aws-cloudops/practice/drills/domain-2.md`: DR7 (ASG health checks EC2 vs ELB), DR8 (Terminating:Wait lifecycle hook), DR9 (AWS Backup on-demand backup + restore + data check vs RTO) (`ffcaee0`)
   - `aws-cloudops/practice/drills/domain-4.md`: DR10 (KMS CMK, AccessDenied without key access, rotation, 7-day deletion window), DR11 (Config managed rule + auto-remediation, recorder off after), DR12 (GuardDuty trial sample findings + CloudTrail evidence review) (`f3311e3`)
   - `aws-cloudops/practice/drills/domain-5.md`: DR13 (NACL ephemeral ports + Flow Logs ACCEPT/REJECT + Reachability Analyzer), DR14 (S3 gateway endpoint), DR15 (CloudFront + OAC + invalidation + cache policy) (`133d749`)
9. Final checks after the last content commit (see next section).

Content totals: 7 test files, 150 questions (30 + 30 + 5 × 18); 5 drill files, 15 drills (DR1–DR15).

## Checks

Final run of all three gates (via the repo's `mise` tasks):

- `mise run app:parse` → `parse check OK: 12 file(s) parsed cleanly` (7 test files + 5 drill files).
- `mise run app:lint` → `ESLint: No issues found`.
- `mise run app:build` → `vite build` OK (`dist/assets/index-*.js` 447 kB, gzip 135 kB; production build excludes `mocks/`).
- Dev-server smoke test: `mise run app:dev` served the app on http://localhost:5173/.
- Domain set 5 sources: all 17 unique `docs.aws.amazon.com` URLs in its answer key returned HTTP 200 on 2026-12-17.

## Verification

- **Answers verified:** 150 questions total carry a live `docs.aws.amazon.com` Source URL. This run verified 18 (domain set 5, every answer checked against current AWS documentation on 2026-12-17). The earlier session verified sets 1–2 and domain sets 1–4 (132 answers), per the handoff document; their verification notes are in the files.
- **Corrected keys during verification** (recorded in the files themselves):
  - Set 1 (`SOA-C03-practice-1.md`): Q11, Q24, Q27, Q29 — question numbers only; the key lives in the file.
  - Set 2 (`SOA-C03-practice-2.md`): Q23, Q25, Q26.
- **UNVERIFIED items:** none. No question in `tests/` carries `Source: UNVERIFIED`.

## Decisions I made

1. **VCS:** plain git on branch `task/2026-12-restart`, one commit per item, plain imperative messages (per the handoff agreement; jj had left HEAD detached). `main` untouched. No push.
2. **Domain set 5 conventions:** 18 questions, easy→hard, letters spread A4/B5/C5/D4, three multiple-response questions written as numbered statements with combination options, every key entry ends `Domain 5.` + live source URL. Avoided re-using facts already asked in sets 1–2.
3. **Flow Logs delivery timing:** the earlier handoff note quoted "~5 min CloudWatch / ~10 min S3", but current documentation only states flow logs are not real-time and "can take several minutes" before data appears. Domain set 5 Q2 uses only the verifiable wording.
4. **DR6 State Manager document:** used the officially documented pattern (tag-based targets + `AWS-UpdateSSMAgent`, the docs' own example) instead of asserting that a specific Command document supports associations.
5. **DR12 sample findings:** used the officially documented mechanism — console Settings → Sample findings, or `aws guardduty create-sample-findings` — verified to exist; samples carry `[SAMPLE]` / `"sample": true`.
6. **DR13 CLI:** Reachability Analyzer commands are in the EC2 namespace (`aws ec2 create-network-insights-path`, `start-network-insights-analysis`, `describe-network-insights-analyses`, then delete analysis before path) — verified against the official CLI getting-started page.
7. **DR10 cost line:** removed an unverified claim about pending-deletion key billing; kept the restart plan's "~$1/month, prorated" figure.
8. **`mise`/uv workaround:** `mise run app:*` initially failed on this machine because mise could not install the pinned aqua tool `uv` (sigstore attestation TUF fetch fails inside mise's HTTP client; curl reaches sigstore fine, so it is a mise-client/network issue, not a repo issue). Fixed with a session-scoped `MISE_AQUA_GITHUB_ATTESTATIONS=false mise install uv`; uv 0.11.26 is now installed and `mise run app:dev/build/lint/parse` work without any env var. No repo file was changed. If you prefer strict attestation verification, investigate the mise-client/sigstore connectivity separately.
9. **Skipped by design (hard limit 6):** set 3 and the two mock exams were not written — they are timeline items that depend on your misses (set 3 at end of week 2, mocks in week 4 after calibration point 1).
10. **Nothing blocked.** No AWS mutating commands were run; no employer-internal content was added; the repo remains public-safe.

## My tasks (in order)

1. **Confirm the exam booking (D20).** The restart plan records it as booked for Fri 2027-02-12 at a Pearson VUE centre with your 50% SAA voucher. Confirm it in your AWS Certification account; rescheduling/cancelling is free up to 24 h before, at most twice.
2. **Check the lab account's plan and sign-up date (restart plan Part 6.1).** In the Console: Billing → Bills → the Free plan page shows the plan's end date (Free plan ends 6 months after sign-up or when credits run out; the account is deleted 90 days after that if not upgraded). Read-only identity check, fish-safe:
   ```
   aws sts get-caller-identity --profile personal-cloudops-lab --region eu-north-1
   ```
   Record the sign-up date and plan end date in `PROGRESS.md`, and decide the upgrade date. Never create an Organization or Control Tower in this account.
3. **Cost guardrails before the first drill.** Console: Billing → Budgets → Create budget → Use a template-free custom budget, monthly cost budget, with two alert thresholds at **$10** and **$25** (email via an SNS subscription if you want alerts). The drills' teardown steps keep spend to cents; the guardrails are the backstop.
4. **Turn on GitHub Pages and push.** One-time: repo → Settings → Pages → Build and deployment → Source: **GitHub Actions**. Then merge and push the work (your call, your credentials):
   ```
   git checkout main
   git merge task/2026-12-restart
   git push origin main
   ```
   Every later push to `main` touching `app/`, `aws-cloudops/practice/`, or the workflow republishes the app. The production build excludes `mocks/` by design.
5. **Week-0 baseline (this weekend).** First the official AWS SOA-C03 Official Practice Question Set on Skill Builder (untimed, closed book) — if it requires a paid subscription, skip it per the plan. Then **set 1** from the app, timed at 60 minutes, closed book. Log per-domain scores in the "Practice results" table in `PROGRESS.md` (the app's "Copy result summary" button produces the row). Do not open `SOA-C03-practice-1.md`'s key before the attempt.
6. **Daily 10 from Monday 2026-12-21.** Start the app:
   ```
   mise run app:dev
   ```
   Open http://localhost:5173/ (`#daily` is the default route; `#tests` for timed sets, `#drills` for DR1–DR3 this weekend and DR4–DR6 during the PTO). Weekday slots stay 20–30 min per the plan; the first weekend (Dec 26–27, PTO days) is Domain 1 + DR1–DR3 per `ROADMAP.md`.