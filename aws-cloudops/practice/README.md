# Practice content

Verified original practice material for the AWS Certified CloudOps Engineer – Associate (SOA-C03) exam, taken through the practice app in [`app/`](../../../app/). Nothing here is official AWS exam content; the original sets were generated for this study plan and every answer is verified against current AWS documentation before use (restart plan Part 5.1).

## What is here

| Path | What it holds | When it is used |
|---|---|---|
| `tests/SOA-C03-practice-1.md` | 30-question mixed set (D1 7 · D2 6 · D3 7 · D4 5 · D5 5) | Week-0 baseline, timed at 60 min |
| `tests/SOA-C03-practice-2.md` | 30-question mixed set, no topic repeats from set 1 | Sun Jan 3 (PTO week), timed |
| `tests/SOA-C03-domain-N.md` | 15–20 questions on one domain, written before that domain's week | Daily 10 on weekday slots |
| `tests/SOA-C03-practice-3.md` | 30 questions aimed at the weakest domains (week 4) | Timed, week 4 |
| `mocks/` | Two full 65-question generated exams, written in week 4 after calibration | Timed at 130 min, once each; excluded from the Pages build |
| `drills/domain-N.md` | Three 30–45 min hands-on drills per domain, run in the personal lab account | Weekend blocks; see restart plan Part 6 |
| `coverage.md` | Every exam-guide task statement and in-scope service mapped to question IDs | Updated with every new set |

## Test file format

The app and the parse check parse this format; do not add front matter or extra metadata to test files:

- `# Title`, then an intro paragraph.
- `## Questions`. Each question: `### N.`, a level line (`` `low` `` / `` `medium` `` / `` `higher` `` / `` `high` ``), the stem, then options `- A. …` to `- D. …`. Typed questions use `` `medium` · typed `` and no options. Multiple-response questions are written as numbered statements in the stem with combinations as the options, so each still has a single letter.
- `## Answer key`: one entry per question, `**N. X.** explanation … Domain N.`, then a `Source:` line with a real `docs.aws.amazon.com` URL. `Source: UNVERIFIED` means the question was not verified and must not be trusted until checked.

## Logging results

Per-set results (date, source, timed or untimed, score, score by domain) go in the **Practice results** table in [PROGRESS.md](../../../PROGRESS.md). The app's "Copy result summary" button produces the row. Each miss's misconception and follow-up action goes in [LEARNING_NOTES.md](../../../LEARNING_NOTES.md).

## Rules

- Original questions only; never reuse paid question-bank questions. Import of third-party banks stays out of this directory.
- Spread answer letters evenly; order questions easy → hard; one qualifier per question; cite an official source for every answer.
- A question is verified only when its answer matches current AWS documentation and its `Source:` line is a real `docs.aws.amazon.com` URL. Verification uses the [aws-source-research skill](../../../.agents/skills/aws-source-research/SKILL.md).
- Never open `mocks/` before a mock attempt; take each mock once as a measurement.