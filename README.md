# AWS CloudOps Engineer Associate study

Personal study workspace for the AWS Certified CloudOps Engineer – Associate (SOA-C03) exam, booked for Friday 2027-02-12 (Pearson VUE test centre). The restart plan is [.agents/plans/2026-12-17-restart.md](.agents/plans/2026-12-17-restart.md).

Start with [PROGRESS.md](PROGRESS.md) for current domain status, evidence, strengths, corrections, and the next exercise. See [ROADMAP.md](ROADMAP.md) for the exam schedule, domain objectives, access constraints, and planned evidence. Structured task guides for all five domains are indexed in [aws-cloudops/domains/](aws-cloudops/domains/README.md); the original domain pages below are preserved as learner-specific study records:

- [1. Monitoring, Logging, Analysis, Remediation, and Performance Optimization](aws-cloudops/domains/01-monitoring-logging-analysis-remediation-performance-optimization/README.md)
- [2. Reliability and Business Continuity](aws-cloudops/domains/02-reliability-business-continuity/README.md)
- [3. Deployment, Provisioning, and Automation](aws-cloudops/domains/03-deployment-provisioning-automation/README.md)
- [4. Security and Compliance](aws-cloudops/domains/04-security-compliance/README.md)
- [5. Networking and Content Delivery](aws-cloudops/domains/05-networking-content-delivery/README.md)

The [knowledge graph](aws-cloudops/knowledge/README.md) connects canonical AWS service and concept notes to relationships, exam domains, scenarios, and labs. It is Markdown-first; no graph database or app is required.

Repo-local agent guidance is indexed in [`.agents/skills/`](.agents/skills/README.md): dedicated skills cover tutoring, knowledge-graph maintenance, original quiz authoring, and safe CLI/Console/OpenTofu labs.

Practice tests, drills and the practice app live in [aws-cloudops/practice/](aws-cloudops/practice/README.md) and [app/](app/): verified original question sets, hands-on drills, and a local web app (`mise run app:dev`) for timed tests, the Daily 10, and drills. The app carries four color themes (paper, coffee, phosphor, riso); a screenshot gallery of the v2 pages lives in [app/screenshots/](app/screenshots/). Progress is logged per device in browser storage; set results are recorded in the "Practice results" table of [PROGRESS.md](PROGRESS.md).

An [imported third-party quiz collection](assets/quiz-banks/imported/jgyy-awsquiz/README.md) is also available. Its Cloud Practitioner and AI Practitioner questions are kept separate from SOA-C03 study content.

The study method is balanced across all five domains, with modest extra practice for networking and investigation. For hands-on topics, compare AWS CLI creation, Console inspection, and OpenTofu recreation. Review exact commands and cost/cleanup implications before AWS changes; never store credentials or sensitive account output here.
