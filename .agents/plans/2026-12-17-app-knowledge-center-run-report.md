# Run report — app knowledge center (2026-12-17)

> **Status: DONE.** Final artifact of [2026-12-17-app-knowledge-center.md](2026-12-17-app-knowledge-center.md) (DONE). Learner decisions D1–D7 and Q1–Q5 as recorded in that plan (§1, §4); no new decisions were needed during the build.

## What was executed

| Plan item | Result |
|---|---|
| §3.1 deps | `react-markdown@^10.1.0`, `remark-gfm@^4.0.1` added to `app/package.json` (+ lockfile) |
| §3.2 index | `app/src/lib/knowledge.js` (new): three dev-only-gated `import.meta.glob`s (`knowledge/{concepts,services,labs}/**/*.md`, mirroring the mocks gate in `content.js`), minimal front-matter parser for the shapes the repo uses (scalars, inline arrays, block sequences of maps), index entries `{id, group, kind, nodeId, title, domains, sources, related, lastVerified, body, path}`, AND-token client-side search, relative-link resolver, front-matter node-id map |
| §3.3 rendering | `react-markdown` + `remark-gfm`; `.knowledge-body` typography in `index.css` (Tailwind preflight resets heading/list/table styling) |
| §3.4 routing | shared route `#knowledge` in `App.jsx` ROUTES behind `import.meta.env.DEV`, nav label "Knowledge" (Q2/Q5); relative Markdown links between indexed files rewritten to in-app hash routes; external links `target="_blank" rel="noreferrer"`; links into non-indexed repo areas and in-page anchors render as plain text (no dead links, D6) |
| §3.5 views | `app/src/pages/KnowledgePage.jsx` (new): sidebar tree by group + search box; page view with front-matter metadata (kind, domains, last_verified, related edges as in-app links where the target is indexed, sources as external links); 404 state for unknown paths |
| §3.6 dev gate | verified: prod bundle contains zero knowledge content and zero markdown-renderer code (grep below); prod JS bundle byte-identical (`index-CVdmvnHN.js`) before and after the final component-only change, i.e. the component is fully tree-shaken from the Pages build |
| §3.7 gates | `mise run app:parse` (12 files, unaffected by knowledge content), `app:lint`, `app:build` green on the final tree |
| §3.8 report | this file; plan banner flipped to DONE; `ROADMAP.md` practice-content line updated |

## Verification evidence

- **Gates:** `app:parse` OK (12 files), `app:lint` clean, `app:build` OK (JS 485.19 kB / gzip 143.50 kB).
- **Dev-only gate (work item 6):** prod bundle greps for knowledge-only strings ("Lab 01 — Disposable instance, CloudWatch alarm", "CIDR notation", "Effective authorization evaluation", "collects-metrics-from", "soa-c03-lab01", "aws-cloudops/knowledge/concepts", "Knowledge", "Search titles and bodies") → 0 hits; `remarkGfm`/`micromark`/`mdast` → 0 hits. The only near-misses are legitimately bundled practice content ("Lab 01" and "10.0.0.0/24" come from `practice/drills/domain-{1,5}.md` back-links/stems) and the parser's own `last_verified` field-name literal.
- **Parser/index (node smoke test against the real corpus, 19 checks, all pass):** 52 entries indexed = exactly the non-hidden md files under the three groups; cloudwatch front matter fully parsed (1 domain, 11 sources, 9 related edges, last_verified 2026-10-04); front-matter-less files parse to empty fm with intact body; link resolution correct for same-dir, sibling-dir, group-relative, out-of-scope (`domains/`, `relationships/` → null), and in-page anchors (`#grant-mechanism` → null); node-id resolution (`iam`, `cloudwatch`, unknown → null); search token-AND, empty query returns all, body-text match works.
- **Browser end-to-end (headless Chrome against the dev server):** nav "Knowledge" entry renders and highlights; index view shows tree counts Concepts (11) / Services (28) / Labs (13) = 52; page view renders title, path, domain chip, last-verified, related edges as links, sources as external links, GFM tables, body without a duplicated H1; v1 links are `#v1/knowledge/…`, v2 links `#v2/knowledge/…`; the legacy `#knowledge/…` hash and the `#/drills/…`-style fragment behave as `parseHash` defines; 404 state renders for unknown paths; 29 external links carry `target="_blank"`. Screenshots: `knowledge-index.png`, `knowledge-cloudwatch2.png` (session temp dir).
- **Corpus note:** the six md files under `labs/*/tofu/.terraform/providers/…` (OpenTofu provider caches) are excluded — both Vite's and node's glob engines skip dot directories. They are not knowledge content; nothing indexes them.

## Decisions as executed (deviations and calls made during the build)

- **Hash form:** in-app links and `goTo` write the canonical variant form on both variants (`#v1/knowledge/…`, `#v2/knowledge/…`). The v1 legacy bare `#knowledge/…` still parses, but writing one canonical shape avoids the fragment trap described under "Open" below.
- **H1 de-duplication:** the file's first `#` heading is shown as the page title and stripped from the rendered body (body may start with blank lines after front matter).
- **Mermaid fences** render as plain code blocks (no diagram renderer in iteration one); GitHub callout blockquotes render as blockquotes. Both are content-faithful, just unstyled diagrams.
- **`labs/**/EVIDENCE.md` are indexed** as part of the labs folder view (the glob is folder-scoped per Q3); provider caches under `.terraform/` are excluded by the glob engines' dot-directory default.
- **No domain filter, no flashcards, no editing, no test→concept or drill→lab pointer rendering** — all out of scope per plan §2.

## Post-run adjustments (same day, learner request)

- The index view's empty main column now carries an overview of each section: one collapsible card per group (Concepts / Services / Labs) with count, one-line description, and the full page list to select from (default expanded; live-filtered by the sidebar search). `app/src/pages/KnowledgePage.jsx` only.
- Mermaid fences render as inline SVG diagrams (`app/src/components/Mermaid.jsx`, dep `mermaid@13`), themed through `--mermaid-*` custom properties mapped to each theme's slate variables in `index.css`; parse errors fall back to the raw fence. Two `flowchart TD` diagrams exist in the indexed groups; verified in paper/coffee/phosphor.

## Open / follow-ups

- **Pre-existing bug, not touched (out of scope):** `app/src/pages/DrillsPage.jsx` (v1) writes `window.location.hash = "/drills/…"` (its `variantPrefix` is `""`), producing the fragment `#/drills/…`, which `parseHash` maps to `daily` — verified in headless Chrome (loading `#/drills/domain-1` renders the Daily page). So v1 drill sidebar/toggle navigation falls back to Daily 10. One-word fix (`"#v1"` prefix) or retire v1; learner's call, natural home is the deferred drill→lab pointers work below.
- **Q4 (plan §4):** drill→lab in-app pointers were deferred to a small follow-up plan "after the center exists" — the center now exists, so that follow-up (which also closes deferred Q5 of `2026-12-17-drill-lab-linking.md`) is unblocked; the v1 drills hash bug above is a good companion fix.
- `relationships/`, `scenarios/`, `cheatsheets/` remain repo-only; adding them later is a glob-pattern change (plan §2), not a redesign. Service-graph `.svg` files have no references from the indexed groups, so nothing was linked in iteration one.
- Commits are the learner's per repo workflow; the working tree currently holds: modified `app/package.json`, `app/package-lock.json`, `app/src/App.jsx`, `app/src/index.css`, `ROADMAP.md`, the plan file; new `app/src/lib/knowledge.js`, `app/src/pages/KnowledgePage.jsx`.