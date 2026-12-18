---
name: aws-opentofu-labs
description: Design, teach, execute, or review AWS infrastructure labs that compare AWS CLI, the learner's Console inspection, and Terraform/OpenTofu. Use for hands-on CloudOps and Domain 3 exercises involving plans, state, imports, drift, dependencies, or cleanup.
---

# AWS CLI, Console, and OpenTofu labs

## Plan the lab

1. Read the current study journal/domain page and the canonical graph nodes for the services involved. Choose a small objective tied to an exam domain.
2. Prefer disposable, low-cost resources in an isolated scope. Do not use an existing workload merely because it is convenient, and do not size up because a budget alert exists.
3. Before any mutation, show the exact CLI command or HCL that will be run and explain the target, expected change, cost, possible impact, and cleanup. Do not ask generic permission to run a command; pause when scope, target, sensitive effects, or material risk is unclear.
4. Verify the AWS identity with `aws sts get-caller-identity` before changes. Use the learner's configured profile; do not add `--device-code` to SSO login by default. Never request credentials or control the learner's computer/Console.

## Teach the three representations

1. **AWS CLI:** explain each option, execute the presented command, and interpret the returned resource IDs/configuration.
2. **AWS Console:** ask the learner to inspect the same resource and optionally share a screenshot; explain what the visible fields confirm or leave uncertain.
3. **Terraform/OpenTofu:** build the equivalent desired-state configuration incrementally. Explain provider, resource, arguments, references, dependency graph, variables/outputs as they appear. Use the repo's configured tool (`tofu` for OpenTofu); clearly distinguish compatible concepts from tool-specific behavior.
4. Review `plan` and state before applying. Explain how the tool identifies existing resources and what replacement, deletion, or import would mean. Never blindly apply a second copy of a CLI-created resource: explicitly choose either safe deletion/recreation under IaC or a documented import workflow.
5. Compare configuration, plan/state, CLI observations, and Console view. Then remove temporary resources and verify cleanup; report any state still present or cost-bearing resource.

## Safety and learning evidence

- Protect state files, plans, credentials, and account-specific identifiers from Git. Use the study repo's `.gitignore`; never commit secrets or raw sensitive account output.
- Keep labs scoped to the learner's personal lab account (profile `personal-cloudops-lab`, region `eu-north-1`). Employer accounts are off-limits for study; the repo must never refer to them. Never create an AWS Organization or Control Tower landing zone in the lab account: either one upgrades a Free plan account automatically and expires the remaining credits.
- Before the first drill, set the cost guardrails (restart plan Part 6.1): an AWS Budgets monthly budget with alerts at $10 and $25. Tag every resource `study=soa-c03` and `drill=<id>`; every drill ends with a teardown step and a describe/list call that returns nothing.
- Link the lab to its graph nodes and exam domain. Update learner progress only from observed answers/actions; successful provisioning alone is not mastery.

For tutoring turn structure and progress tracking, follow [`../aws-cloudops-tutoring/SKILL.md`](../aws-cloudops-tutoring/SKILL.md). For canonical service/concept notes and scenario links, follow [`../aws-knowledge-graph/SKILL.md`](../aws-knowledge-graph/SKILL.md).

## Practical drills (restart plan Part 6)

Timed, hands-on drills live in `aws-cloudops/practice/drills/domain-N.md`, one file per domain, three drills per domain (DR1–DR15 across the files, IDs running in order). The app parses the heading format `## DRn (Task X.Y): title (N min)`, so keep it exactly:

1. Each drill section opens with a `**Cost:** … **Setup:** … **Teardown:** …` line.
2. A Find table trains "where to look" (service → resource → tab); console labels drift, so teach the path, not the exact label.
3. Numbered steps: predict before acting; the last step is always teardown plus a describe/list verification that returns nothing.
4. A `**Good answer:**` paragraph closes the section (hidden until revealed in the app).

Safety rules extend the lab rules above: personal account only (`personal-cloudops-lab`, `eu-north-1`); `aws sts get-caller-identity` before any mutation; tag every resource `study=soa-c03` and `drill=<id>`; cost guardrails (AWS Budgets alerts at $10 and $25) before the first drill; NAT gateways, ALBs, and EKS-class resources are avoided or torn down the same day; GuardDuty/Security Hub/Inspector/Config recorders are switched off after their drills. Never create an Organization or Control Tower landing zone in the lab account.
