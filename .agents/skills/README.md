# Repo-local skills

These skills describe how to maintain and teach from this study repository:

- [AWS CloudOps tutoring](aws-cloudops-tutoring/SKILL.md) — session flow, balanced exam coverage, learner-specific pacing, and evidence-based progress tracking.
- [AWS knowledge graph](aws-knowledge-graph/SKILL.md) — canonical notes, typed edges, original scenarios, and graph maintenance.
- [AWS source research](aws-source-research/SKILL.md) — source hierarchy, cross-validation, and claim classification before writing AWS facts.
- [CloudOps quiz authoring](aws-cloudops-quiz-authoring/SKILL.md) — original exam-aligned questions, precise distractors, rationales, and graph links.
- [OpenTofu/AWS labs](aws-opentofu-labs/SKILL.md) — transparent, cost-aware CLI → Console → IaC lab design and safe lifecycle handling.
- [Upstream AWS note sync](aws-upstream-concept-sync/SKILL.md) — authorization-aware discovery, provenance, and safe syncing of third-party service and concept notes.
- [Writing voice](reference/writing-voice.md) — shared prose standards, banned words, voice tests, and callout rules.

Practical drills (`aws-cloudops/practice/drills/`) follow the format and safety rules in the restart plan, Parts 6.1–6.3: one file per domain, `## DRn (Task X.Y): title (N min)` headings the app parses, a cost/setup/teardown line, a Find table (service → resource → tab), numbered steps ending in teardown-plus-verification, and a hidden "Good answer". Personal lab account only, tagged `study=soa-c03` and `drill=<id>`, behind the AWS Budgets alerts at $10 and $25.

Use the tutoring skill for lesson flow, the quiz skill for reusable question content, the graph skill for canonical knowledge, the research skill to verify AWS facts before they are written down, the upstream sync skill for explicitly requested source updates, and the lab skill for infrastructure exercises. They are complementary: learner evidence stays in `PROGRESS.md` and relevant domain pages; reusable technical content stays in the graph.

`reference/writing-voice.md` is not a workflow and has no trigger of its own. Read it when writing or revising study prose.
