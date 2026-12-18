# app knowledge center: read-only reference surface in the study app

> **Status: DONE — built 2026-12-17. Run report: [2026-12-17-app-knowledge-center-run-report.md](2026-12-17-app-knowledge-center-run-report.md).** Written 2026-12-17, planning session with an LLM; Q1–Q5 answered by the learner the same day (§4).

**Written:** 2026-12-17, planning session with an LLM. Source chat: "Drills page V2 design feedback" (ses_d7be54c71ffeP7Kp6V7asyBDXm), interrupted at the plan-writing step; this plan captures its last four exchanges.
**For:** an LLM session building this in `app/`, and for the learner.

## 0. Context

The app currently has one job: exercises (Daily 10, practice tests, drills). The learner wants the app to also be the place they *look things up* while studying — in their words: "If I need to quickly look at some specific details about the IAM or the technical details behind a CloudWatch composite alarm, I don't want to spend five minutes… I want to be able to use the app and see that information, look for that information by myself."

The source of truth is the existing knowledge graph `aws-cloudops/knowledge/` (~66 Markdown files across `concepts/`, `services/`, `relationships/`, `scenarios/`, `cheatsheets/`, `labs/`, `templates/`). The app renders it; it never duplicates or rewrites it.

Learner workflow: localhost dev server for learning; the GitHub Pages build stays exercises-only. The center follows the mocks precedent and is dev-only.

## 1. Decisions agreed in the session

| # | Decision | Notes |
|---|---|---|
| D1 | The knowledge center lives inside the app: one nav entry, folder groups inside it | Lookup must not require leaving the app (no wiki browsing, no asking an LLM mid-study) |
| D2 | Read-only: no editing from the app, no flashcards inside the center | Flashcards are the separate retrieval layer, a supplement; editing from the app would create a second source of truth |
| D3 | Both tree navigation and search | Learner wants both: structure is what you browse, search is what answers a query ("look up IAM specifics" is a query, not a folder walk) |
| D4 | Dev-only gate: `import.meta.env.DEV`, same precedent as mocks (`app/src/lib/content.js`) | Accepted caveat: `vite preview` (prod build) also hides the center, since DEV=false there; the learner's workflow is the dev server, so this matches |
| D5 | One mechanism: build-time Markdown rendering + a generated index; labs become just a folder view, not a special tab | Less IA, not less functionality |
| D6 | In-app hash routing for links between knowledge pages; external links open in a new tab | Kills the GitHub blob-URL trap from the drill→lab linking discussion |
| D7 | Repo Markdown stays the only source of truth; the app never writes to it | The center is a rendering surface |

## 2. First-iteration scope

- Render the knowledge Markdown read-only: **concepts, services, labs** (Q3, learner's subset). `relationships/`, `scenarios/`, and `cheatsheets/` stay repo-only for now; adding them later is a glob-pattern change, not a redesign.
- Surface front matter where cheap: `sources` (external links), `related` (see-also links), `last_verified`, `domains`. No domain filter in iteration one; search covers lookup.
- Search: client-side, title + body substring/keyword match across the files. No index library, no dependency at this corpus size.
- Labs appear as a folder view of their READMEs. Nothing executes from the app; the app adds no lab content beyond what the repo holds.
- Service-graph `.svg` files: linked, not embedded (first iteration). `.dot` files are not rendered.
- Not in scope: flashcards, editing, test→concept linking, drill→lab pointer rendering (deferred to Q4), service-graph rendering.

## 3. Work items

1. `app/package.json`: add `react-markdown` + `remark-gfm` (Q1).
2. `app/src/lib/knowledge.js`: dev-only-gated `import.meta.glob` of the three indexed groups (`aws-cloudops/knowledge/{concepts,services,labs}/**/*.md`, Q3), mirroring the mocks gate; parse front matter; build the index ({id, kind, domains, title, body, path}).
3. Markdown rendering via react-markdown + remark-gfm.
4. Routing: new shared route `#v1|v2/knowledge/...` in `App.jsx` ROUTES with nav label "Knowledge" (Q2, Q5); existing `parseHash` already handles `#v1|v2/<page>/<rest>`. Rewrite relative Markdown links between knowledge files to in-app routes; external links get `target="_blank"`.
5. Index/browse view: tree by group (concepts / services / labs) + search box; a page view renders one file with its front-matter metadata.
6. Dev-only gating of the nav entry and route; verify the prod build contains zero knowledge content (grep the bundle for a known heading).
7. Gates: `mise run app:parse`, `app:lint`, `app:build` green before committing (AGENTS.md). Confirm `app:parse` is unaffected (knowledge files are not tests/drills).
8. Run report as the final artifact; flip this banner per repo workflow.

## 4. Q1–Q5 — answered by the learner 2026-12-17

| # | Question | Decision |
|---|---|---|
| Q1 | Markdown renderer | **react-markdown + remark-gfm** (new deps in `app/package.json`) |
| Q2 | Variant placement | **Shared route, both variants** (single component in the shared ROUTES list) |
| Q3 | First-iteration scope | **concepts + services + labs** (subset; relationships/scenarios/cheatsheets later) |
| Q4 | Drill→lab in-app pointers | **Defer** — small follow-up plan after the center exists (closes deferred Q5 of `2026-12-17-drill-lab-linking.md` when done) |
| Q5 | Nav label | **"Knowledge"** |

## 5. Budget and scheduling

One weekend slot of app work; fits the 6–7 h/week budget. The learner schedules it alongside the pending items in `2026-12-17-lab-gap-extensions.md`.