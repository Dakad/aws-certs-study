# AWS CloudOps study repository

This is a personal study workspace for the AWS Certified CloudOps Engineer – Associate (SOA-C03) exam, targeted for 2027-02-12. Keep SOA-C03 learning material and learner progress distinct from supplemental question banks for other certifications.

**This repository is public.** Employer-internal material never goes into it: no employer account IDs, ARNs, IP addresses, tenant or account names, employer Console paths, tests, drills, or onboarding-app content. Lessons drawn from work are recorded only in generic AWS terms (restart plan Part 1, D8–D9).

**Time budget (planning constraint):** about 6–7 h/week total — weekdays 5 × 20–30 min for recall (Daily 10 plus miss review), weekends for new material, one drill or lab, and one timed set. Never plan above this budget. PTO Thu Dec 24 – Mon Jan 4 is the largest pre-exam block; Dec 24–25 and Dec 31–Jan 1 stay free.

## Start here

- For tutoring or progress updates, read `ROADMAP.md` for phase order and exit criteria, `PROGRESS.md` for learner/phase status and the next exercise, `LEARNING_NOTES.md` for personal learning context, and the relevant `aws-cloudops/domains/*/README.md` for topic content.
- Read `.agents/skills/README.md` and follow the relevant detailed skill: tutoring, knowledge graph, source research, quiz authoring, AWS/OpenTofu labs, or upstream note sync. These skills contain the workflows; this file sets repo-wide boundaries.
- Keep study across all five SOA-C03 domains. Give networking/investigation modest extra practice, not disproportionate focus.

## Canonical agent guidance

- `.agents/` is the source of truth for repository agent guidance. Store skills in `.agents/skills/` and custom subagent definitions in `.agents/subagents/`.
- `.cursor/agents/` and `.cursor/skills/` are compatibility symlinks to `.agents/subagents/` and `.agents/skills/`. Do not maintain duplicate files under `.cursor/`.

## Plans and run history

- `.agents/plans/` holds dated work orders named `YYYY-MM-DD-<name>.md`. Every plan starts with a status banner (DONE / pending / to-do) under its title; update it as a run progresses. A plan whose banner says DONE is closed: read it for context and decisions, do not execute it. An autonomous run ends with a run report as its final artifact.
- The 2026-12-17 restart run is complete and closed: `2026-12-17-restart.md` (work order, decisions D1–D20, content spec), `2026-12-17-run-progress.md` (handoff record, every box checked), `2026-12-17-run-report.md` (final report; its "My tasks" list belongs to the learner and is tracked in `PROGRESS.md`).
- The learner's current next steps live in `PROGRESS.md` and `ROADMAP.md`, never in a closed plan. Set 3 and mock exams 1–2 are deliberately unwritten timeline items (see `ROADMAP.md`). Start a new dated plan in `.agents/plans/` for the next run instead of reopening a closed one.

## Practice content, drills, and the app

- Practice tests live in `aws-cloudops/practice/tests/` in the app's test format: `# Title`, `## Questions` with `### N.` entries (level line, stem, options `- A.` … `- D.`), and `## Answer key` with `**N. X.**` explanation lines plus a `Source:` line carrying a real `docs.aws.amazon.com` URL for every verified question. Do not add front matter or stable IDs to these files; the app and parse check parse this format.
- Practical drills live in `aws-cloudops/practice/drills/domain-N.md` (format in restart plan Part 6.2: `## DRn (Task X.Y): title (N min)` headings, cost/setup/teardown line, Find table, numbered steps, Good answer).
- `coverage.md` maps every exam-guide task statement and in-scope service to question IDs; update it with every new set.
- The app in `app/` is a study tool (Vite + React + Tailwind): practice tests, Daily 10, drills, and a dev-only miss log, with progress in browser storage. The miss log (`#misses`, dev-only like the knowledge center — never in the Pages build) records every miss from Daily 10 and submitted tests; its "Copy as notes" export produces the LEARNING_NOTES.md bullets the repo rules require for misconceptions. It is an exception to the "no app required" rule that applied to the knowledge graph. `mocks/` content is dev-only and excluded from the Pages build.
- `app/screenshots/` holds the theme/page gallery used in PR descriptions; regenerate with `mise run app:shots -- [targets…]` — targets are app routes (bare hashes: `tests`, `drills/domain-4/DR12`; needs the dev server running) or full URLs, themes via `--themes` (default phosphor,riso), output via `--out DIR`. The harness drives the system Chromium via the playwright-core devDependency; override the browser with `CHROME_PATH` and the base URL with `--url`/`APP_URL`.
- **App pages:** the deprecated v1 design pages (`app/src/pages/{Daily,Tests,Drills}Page.jsx`) and the variant handling were removed on 2026-12-18. The app uses the design that lived in `app/src/pages/v2/`; hashes are bare routes (`#home`, `#daily`, `#tests/<id>`, `#drills/<file>/<drill>`). Old `#v1/…`/`#v2/…` links still parse and are rewritten to the bare form.
- Before committing any change to `aws-cloudops/practice/` or `app/`, run the gates and make them pass: `mise run app:parse`, `mise run app:schedule`, `mise run app:lint`, `mise run app:test`, `mise run app:build`. The parse check (`app/scripts/parse-check.mjs`) enforces the test and drill formats above; the schedule sync check (`app/scripts/schedule-sync-check.mjs`) verifies ROADMAP.md's study timeline table and the restart plan's Part 4 week table (`.agents/plans/2026-12-17-restart.md`, per-week weekday/weekend detail) still match `app/src/lib/schedule.js` (the app-side schedule source used by the v2 home page); `app:test` unit-tests `app/src/lib/parse.js`, `app/src/lib/attemptClock.js`, and `app/src/lib/missLog.js`.

## Learning and progress

- Teach from the learner's Senior Platform Engineer experience; focus on newer AWS CloudOps and direct Terraform/OpenTofu authoring concepts rather than re-teaching familiar Kubernetes/platform basics.
- Give specific feedback and explain with concrete examples. Preserve partially correct answers and valid alternatives; distinguish learner misconceptions from unclear tutoring or question wording.
- Teach the map before testing recall: introduce the relevant AWS service(s), where their signals appear, and what each signal can establish before asking the learner to choose a service, metric, log, or alarm state. Do not assume familiarity with CloudWatch alarm states or metric names that have not been taught.
- For troubleshooting, model the path from symptom to request path/component, metric for trends, logs for request-level detail, and CloudTrail for AWS control-plane changes. Demonstrate one worked example before guided practice, then independent recall.
- Track strengths, mistakes, and mastery only from observed answers or actions. A written note, generated question, or successful lab alone is not evidence of mastery.
- Keep `PROGRESS.md` and domain README progress notes concise: phase/domain state, durable evidence, lab/resource state, and the next study action. Append verbatim personal observations, corrections, and useful teaching context to `LEARNING_NOTES.md`, ordered oldest to newest; do not turn it into a scorecard or duplicate it into progress files.
- During an active lesson, finish with one concrete next exercise or question. Do not end with only a recap or a vague “what next?” prompt.

## AWS labs and safety

- The learner prefers AWS CLI creation, their own Console inspection, then Terraform/OpenTofu recreation. Never request AWS credentials or take control of their Console or laptop; they may share screenshots for interpretation.
- Before an AWS mutation, show the exact command or configuration and explain its target, expected change, cost, risk, and cleanup. Verify identity with `aws sts get-caller-identity`; use the configured profile and do not add `--device-code` to SSO login by default.
- Keep labs disposable and scoped to the learner's personal lab account (profile `personal-cloudops-lab`, region `eu-north-1`). Do not use production, shared, or employer accounts as lab targets. A high budget alert is not blanket approval for avoidable spend. Never create an AWS Organization or Control Tower landing zone in the lab account (it upgrades the Free plan and expires the credits).
- Review plans and state before applying. Never blindly duplicate a CLI-created resource with IaC; explain import versus safe recreation. Clean up temporary resources and verify the result.
- Do not commit credentials, state, plans, or sensitive account output.

## Content and provenance

- Keep original SOA-C03 notes and scenarios in their designated `aws-cloudops/` pages. Record learner status in `PROGRESS.md` and concise domain progress notes; retain personal learning context in `LEARNING_NOTES.md`.
- Third-party question banks are supplemental and must stay separate from SOA-C03 coverage and scores. Import only when explicitly requested and redistribution is permitted; preserve the complete license, source, and pinned upstream revision. Do not present them as official AWS exam questions.
- Track imported upstream study notes in `aws-cloudops/knowledge/upstream-sources.yml`, including the permission scope, pinned revision, and mapping from upstream paths to local service/concept paths. Personal-study-only content must not be publicly redistributed.
- The imported `jgyy/awsquiz` banks are YAML in `assets/quiz-banks/imported/jgyy-awsquiz/`. Their `accepted_correct_option_ids` is the source's answer pool; retain `answer_type` and `author_notes` when updating or transforming them.
- Never invent learner results, source provenance, AWS behavior, or exam scope. Verify mutable or answer-critical technical claims against current official sources using `.agents/skills/aws-source-research/SKILL.md`.

## Repository workflow

- Version control is mixed: plain-git branches plus an active Jujutsu (`jj`) working copy. The learner currently drives commits and pushes with plain git; use `gh` for GitHub operations. Keep changes focused and preserve unrelated work. Do not restructure VCS state (move or delete branches or jj bookmarks, rewrite, or prune) without the learner's explicit approval.
- Prefer relative Markdown links. After documentation changes, validate links and any YAML/front matter you edited.
- Never store AWS credentials or sensitive account output in this repository.
