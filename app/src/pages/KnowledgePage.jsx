import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MermaidChart from "../components/Mermaid.jsx";
import {
  loadKnowledge,
  searchKnowledge,
  getEntry,
  resolveLinkTarget,
  resolveNodeId,
} from "../lib/knowledge.js";

// Knowledge center (plan 2026-12-17-app-knowledge-center): a read-only
// reference surface over the repo's knowledge graph — tree by group plus
// client-side search (D1, D3). Dev-only: lib/knowledge.js keeps the Markdown
// globs behind import.meta.env.DEV and App.jsx drops the route in production
// builds, so the GitHub Pages bundle never contains knowledge content (D4).
// The repo Markdown stays the source of truth; the app never writes to it (D7).

const GROUPS = [
  { name: "concepts", label: "Concepts", blurb: "cross-service principles and distinctions", accent: "bg-sky-500" },
  { name: "services", label: "Services", blurb: "one canonical page per AWS service", accent: "bg-emerald-500" },
  { name: "labs", label: "Labs", blurb: "hands-on work against real AWS resources", accent: "bg-amber-400" },
];

// GitHub-style alerts ("> [!NOTE]", "> [!TIP]", …). remark-gfm does not
// handle them, so the markers render as literal text. This tiny remark plugin
// finds a blockquote whose first paragraph starts with a marker, strips the
// marker, and tags the blockquote via hProperties so the component override
// below can render a styled alert box. Marker matching is case-insensitive,
// like GitHub's.
const ALERT_MARKER = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*/i;
const ALERT_LABEL = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
};

function remarkGithubAlerts() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === "blockquote") {
        const first = node.children[0];
        if (first?.type === "paragraph") {
          const text = first.children.find((child) => child.type === "text");
          const m = text ? ALERT_MARKER.exec(text.value) : null;
          if (m) {
            text.value = text.value.slice(m[0].length);
            if (!text.value.trim()) first.children = first.children.filter((c) => c !== text);
            node.data = node.data || {};
            node.data.hProperties = {
              ...(node.data.hProperties || {}),
              className: ["gh-alert", `gh-alert-${m[1].toLowerCase()}`],
            };
          }
        }
      }
      for (const child of node.children ?? []) walk(child);
    };
    walk(tree);
  };
}

// Short labels for the five SOA-C03 domains, for front-matter chips.
const DOMAIN_LABEL = {
  1: "1 Monitoring",
  2: "2 Reliability",
  3: "3 Deployment",
  4: "4 Security",
  5: "5 Networking",
};

// Stable folder ordering used by both the sidebar and the prev/next footer:
// a folder's README leads, then the docs in id order.
const isReadmeId = (e) => e.id.endsWith("/README");

// Sidebar/overview entry list: entries are grouped by their containing folder
// so a concept's sibling docs (01-concepts, 02-aws-addressing, …) sit under a
// collapsible folder header instead of one flat run. Folders with a single
// document render as a plain entry, so single-doc concepts are unchanged.
function EntryList({ list, activeId, onSelect, groupRoot }) {
  const [collapsed, setCollapsed] = useState(() => new Set());
  const toggle = (dir) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(dir)) next.delete(dir);
      else next.add(dir);
      return next;
    });
  const dirs = new Map();
  for (const e of list) {
    const dir = e.id.split("/").slice(0, -1).join("/");
    if (!dirs.has(dir)) dirs.set(dir, []);
    dirs.get(dir).push(e);
  }
  // README first within each folder: the folder's overview/lab page leads the
  // group and satellites (EVIDENCE.md) follow. Stable sort keeps the rest of
  // the id order.
  for (const docs of dirs.values()) {
    docs.sort((a, b) => (isReadmeId(b) ? 1 : 0) - (isReadmeId(a) ? 1 : 0));
  }
  const entryButton = (e, label) => (
    <button
      key={e.id}
      type="button"
      data-active={activeId === e.id ? "true" : undefined}
      className={
        "block w-full truncate rounded px-2 py-1 text-left text-sm hover:bg-slate-800/70 " +
        (activeId === e.id ? "bg-slate-800 font-medium text-sky-400" : "")
      }
      title={e.path}
      onClick={() => onSelect(e.id)}
    >
      {label ?? e.title}
    </button>
  );
  // The group's own README (concepts/README, …) is the section index, not a
  // peer page: pin it as the first row, relabeled "<group> overview" so it
  // does not read as a duplicate of the group header. Styled like every other
  // row so it reads as clickable.
  const overviewLabel = groupRoot.charAt(0).toUpperCase() + groupRoot.slice(1);
  const overviewRows = (dirs.get(groupRoot) ?? []).map((e) =>
    entryButton(e, `${overviewLabel} overview`)
  );
  return (
    <div className="flex flex-col gap-0.5">
      {overviewRows}
      {[...dirs.entries()]
        .filter(([dir]) => dir !== groupRoot)
        .map(([dir, docs]) => {
        if (docs.length < 2) return entryButton(docs[0]);
        const open = !collapsed.has(dir);
        const rel = dir.startsWith(`${groupRoot}/`) ? dir.slice(groupRoot.length + 1) : dir;
        // "01-networking/01-ip-addressing" -> "NETWORKING / IP ADDRESSING":
        // drop ordering prefixes and hyphens; CSS uppercases the rest.
        const label = rel
          .split("/")
          .map((seg) => seg.replace(/^\d+-/, "").replace(/-/g, " "))
          .join(" / ");
        return (
          <div key={dir}>
            <button
              type="button"
              className="flex w-full items-baseline gap-2 px-2 py-0.5 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-slate-300"
              aria-expanded={open}
              onClick={() => toggle(dir)}
            >
              <span className="w-3 shrink-0">{open ? "▾" : "▸"}</span>
              <span className="truncate">{label}</span>
            </button>
            {open && (
              <div className="ml-2 flex flex-col gap-0.5 border-l border-slate-700/60 pl-2">
                {docs.map((e) => entryButton(e))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function KnowledgePage({ route = "", variant = "v1" }) {
  const entries = useMemo(loadKnowledge, []);
  const [query, setQuery] = useState("");
  // Empty string = no domain filter. Set from the coverage chips above the
  // page body; filters every list on the page, sidebar included.
  const [domainFilter, setDomainFilter] = useState("");
  // The overview sections in the main column start expanded; collapsing is
  // the reader's per-view choice, not state worth persisting.
  const [openGroups, setOpenGroups] = useState(() => new Set(GROUPS.map((g) => g.name)));
  const toggleGroup = (name) =>
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  // Selection lives in the hash ("#v1|v2/knowledge/<path>"), like every other
  // page: reloading and shared links restore the same page. Both variants use
  // their canonical form ("#v1/knowledge/…" / "#v2/knowledge/…"); the v1
  // legacy bare "#knowledge/…" also parses, but writing the canonical form
  // keeps one shape for every hash the app produces.
  const idPath = route.replace(/^#knowledge\/?/, "");
  const current = idPath ? getEntry(idPath) : null;
  const variantPrefix = variant === "v2" ? "#v2" : "#v1";

  const matches = useMemo(() => {
    const base = searchKnowledge(query);
    return domainFilter ? base.filter((e) => e.domains.includes(domainFilter)) : base;
  }, [query, domainFilter]);
  // Per-domain page counts over the whole index (not query-filtered), so the
  // chips double as a coverage summary.
  const domainCounts = useMemo(() => {
    const counts = new Map();
    for (const e of entries) {
      for (const d of e.domains) counts.set(d, (counts.get(d) ?? 0) + 1);
    }
    return counts;
  }, [entries]);

  // Sibling docs: entries sharing the current page's folder. Shown as an
  // "In this section" row so the numbered docs of a concept (01-concepts,
  // 02-aws-addressing, …) are one click away without backtracking.
  const siblings = useMemo(() => {
    if (!current) return [];
    const dir = current.id.split("/").slice(0, -1).join("/");
    return entries.filter(
      (e) => e.id !== current.id && e.id.split("/").slice(0, -1).join("/") === dir
    );
  }, [entries, current]);

  // Docs of the current page's folder in sidebar order (README first), used
  // for the prev/next footer.
  const sectionDocs = useMemo(() => {
    if (!current) return [];
    const dir = current.id.split("/").slice(0, -1).join("/");
    return entries
      .filter((e) => e.id.split("/").slice(0, -1).join("/") === dir)
      .sort((a, b) => (isReadmeId(b) ? 1 : 0) - (isReadmeId(a) ? 1 : 0));
  }, [entries, current]);
  const sectionIdx = current ? sectionDocs.findIndex((e) => e.id === current.id) : -1;
  const prevDoc = sectionIdx > 0 ? sectionDocs[sectionIdx - 1] : null;
  const nextDoc = sectionIdx >= 0 && sectionIdx < sectionDocs.length - 1 ? sectionDocs[sectionIdx + 1] : null;

  // Keep the active sidebar row visible when the selection changes (shared
  // hash links, prev/next jumps): scroll the sidebar's own scroll box only,
  // never the page.
  const navRef = useRef(null);
  useEffect(() => {
    const box = navRef.current;
    const el = box?.querySelector('[data-active="true"]');
    if (!box || !el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < box.scrollTop) box.scrollTop = Math.max(0, top - 8);
    else if (bottom > box.scrollTop + box.clientHeight)
      box.scrollTop = bottom - box.clientHeight + 8;
  }, [current?.id]);
  const byGroup = useMemo(() => {
    const grouped = new Map(GROUPS.map((g) => [g.name, []]));
    for (const e of matches) {
      if (grouped.has(e.group)) grouped.get(e.group).push(e);
    }
    return grouped;
  }, [matches]);

  const goTo = (id) => {
    window.location.hash = `${variantPrefix}/knowledge/${id}`;
  };

  // Markdown link rewriting (D6): links between indexed knowledge files
  // become in-app hash routes; external links open in a new tab; links into
  // repo areas outside the indexed groups (domains/, relationships/, …) are
  // not dead in-app links, they render as plain text with the raw target.
  const mdComponents = useMemo(() => {
    const entryId = current?.id ?? "";
    return {
      a: (props) => {
        const href = props.href;
        if (!href) return <span>{props.children}</span>;
        if (/^https?:\/\//i.test(href)) {
          return (
            <a href={href} target="_blank" rel="noreferrer">
              {props.children}
            </a>
          );
        }
        if (href.startsWith("#")) {
          // In-page anchor: heading ids are not generated in this view.
          return <span title="in-page anchor (not resolved here)">{props.children}</span>;
        }
        const target = resolveLinkTarget(entryId, href);
        if (target) {
          return (
            <a href={`${variantPrefix}/knowledge/${target}`}>{props.children}</a>
          );
        }
        return <span title={href}>{props.children}</span>;
      },
      // ```mermaid fences render as diagrams; every other code block keeps
      // the default styling. The pre override unwraps the diagram so the SVG
      // is not boxed by pre's background/border.
      code: (props) => {
        const cls = String(props.className ?? "").toLowerCase();
        if (cls.includes("language-mermaid")) {
          return <MermaidChart className="mermaid-chart" code={String(props.children ?? "")} />;
        }
        return <code className={props.className}>{props.children}</code>;
      },
      pre: (props) => {
        const child = Array.isArray(props.children) ? props.children[0] : props.children;
        if (child?.props?.className === "mermaid-chart") return child;
        return <pre>{props.children}</pre>;
      },
      // Blockquotes tagged by remarkGithubAlerts render as GitHub-style alert
      // boxes; every other blockquote keeps the default styling.
      blockquote: (props) => {
        const cls = String(props.className ?? "");
        const m = /gh-alert-(note|tip|important|warning|caution)\b/.exec(cls);
        if (!m) return <blockquote>{props.children}</blockquote>;
        return (
          <div className={`knowledge-alert knowledge-alert-${m[1]}`} role="aside">
            <p className="knowledge-alert-title">{ALERT_LABEL[m[1]]}</p>
            {props.children}
          </div>
        );
      },
    };
  }, [current?.id, variantPrefix]);

  // The file's H1 is shown as the page title; strip it from the body so it
  // is not rendered twice. The body can start with blank lines after the
  // front matter, so allow leading whitespace before the heading.
  const bodyMarkdown = useMemo(
    () => (current ? current.body.replace(/^\s*#\s+.+\r?\n?/, "") : ""),
    [current]
  );

  return (
    <div className="md:flex md:items-start md:gap-4">
      <aside className="mb-4 shrink-0 md:sticky md:top-4 md:mb-0 md:w-72 lg:w-80">
        <input
          className="input mb-2 w-full"
          type="search"
          placeholder="Search titles and bodies…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search knowledge pages"
        />
        <p className="mb-2 text-xs text-slate-400">
          {matches.length} of {entries.length} pages
          {query && (
            <button type="button" className="ml-2 text-sky-400" onClick={() => setQuery("")}>
              clear
            </button>
          )}
        </p>
        <div ref={navRef} className="relative max-h-[calc(100vh-8rem)] space-y-3 overflow-y-auto pr-1">
          {GROUPS.map((g) => {
            const list = byGroup.get(g.name) ?? [];
            if (!list.length) return null;
            return (
              <section key={g.name}>
                <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <span className={"h-3 w-1 shrink-0 rounded-sm " + g.accent} />
                  {g.label} ({list.length})
                </p>
                <EntryList
                  list={list}
                  activeId={current?.id}
                  onSelect={goTo}
                  groupRoot={g.name}
                />
              </section>
            );
          })}
          {matches.length === 0 && (
            <p className="text-sm text-slate-400">No pages match “{query}”.</p>
          )}
        </div>
      </aside>

      <main className="min-w-0 flex-1 space-y-4">
        <div className="card flex flex-wrap items-center gap-1.5 text-xs">
          <span className="mr-1 font-semibold uppercase tracking-wide text-slate-500">
            Exam domain
          </span>
          {Object.keys(DOMAIN_LABEL).map((d) => {
            const active = domainFilter === d;
            return (
              <button
                key={d}
                type="button"
                className={"btn text-xs " + (active ? "btn-primary" : "")}
                onClick={() => setDomainFilter(active ? "" : d)}
              >
                {DOMAIN_LABEL[d]} ({domainCounts.get(d) ?? 0})
              </button>
            );
          })}
          {domainFilter && (
            <button
              type="button"
              className="ml-1 text-sky-400 hover:underline"
              onClick={() => setDomainFilter("")}
            >
              clear
            </button>
          )}
        </div>
        {!current && (
          <>
            <div className="card space-y-2">
              <h2 className="font-semibold">Knowledge center</h2>
              <p className="text-sm text-slate-400">
                Read-only view of <span className="mono">aws-cloudops/knowledge/</span>. The
                repo Markdown is the source of truth; the app never edits it and nothing here
                executes. Open a section below to pick a page, or search in the sidebar.
                Dev-only: the GitHub Pages build contains none of this content.
              </p>
            </div>
            {GROUPS.map((g) => {
              const list = byGroup.get(g.name) ?? [];
              const open = openGroups.has(g.name);
              return (
                <section key={g.name} className="card space-y-2">
                  <button
                    type="button"
                    className="flex w-full items-baseline gap-2 text-left"
                    aria-expanded={open}
                    onClick={() => toggleGroup(g.name)}
                  >
                    <span className={"h-3 w-1 shrink-0 self-center rounded-sm " + g.accent} />
                    <span className="w-3 shrink-0 text-slate-400">{open ? "▾" : "▸"}</span>
                    <span className="font-semibold">{g.label}</span>
                    <span className="text-xs text-slate-400">({list.length})</span>
                    <span className="ml-auto truncate text-xs text-slate-500">
                      {g.blurb}
                    </span>
                  </button>
                  {open && (
                    <div className="border-t border-slate-800 pt-2">
                      {list.length === 0 ? (
                        <p className="text-sm text-slate-400">No pages match the search.</p>
                      ) : (
                        <EntryList
                          list={list}
                          activeId={current?.id}
                          onSelect={goTo}
                          groupRoot={g.name}
                        />
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </>
        )}

        {current && (
          <>
            <div className="card space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mono rounded bg-slate-800 px-1.5 py-0.5 text-xs text-slate-300">
                  {current.kind}
                </span>
                <h2 className="font-semibold">{current.title}</h2>
              </div>
              <p className="mono text-xs text-slate-500">{current.path}</p>
              {(current.domains.length > 0 || current.lastVerified) && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {current.domains.map((d) => (
                    <span key={d} className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">
                      {DOMAIN_LABEL[d] ?? `D${d}`}
                    </span>
                  ))}
                  {current.lastVerified && (
                    <span className="text-slate-400">last verified {current.lastVerified}</span>
                  )}
                </div>
              )}
              {current.related.length > 0 && (
                <div className="text-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Related
                  </p>
                  <ul className="mt-1 space-y-0.5">
                    {current.related.map((r, i) => {
                      const target = resolveNodeId(r.target);
                      return (
                        <li key={`${r.relation}-${r.target}-${i}`}>
                          <span className="text-slate-400">{r.relation} → </span>
                          {target ? (
                            <a
                              href={`${variantPrefix}/knowledge/${target.id}`}
                              className="text-sky-400 hover:underline"
                            >
                              {target.title}
                            </a>
                          ) : (
                            <span className="mono">{r.target}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {current.sources.length > 0 && (
                <div className="text-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Sources
                  </p>
                  <ul className="mt-1 space-y-0.5">
                    {current.sources.map((s, i) => (
                      <li key={`${s.url}-${i}`}>
                        <a href={s.url} target="_blank" rel="noreferrer" className="text-sky-400 hover:underline">
                          {s.title || s.url}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {siblings.length > 0 && (
                <div className="text-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    In this section
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {siblings.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className="btn"
                        title={s.path}
                        onClick={() => goTo(s.id)}
                      >
                        {s.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="card knowledge-body">
              <ReactMarkdown remarkPlugins={[remarkGfm, remarkGithubAlerts]} components={mdComponents}>
                {bodyMarkdown}
              </ReactMarkdown>
            </div>

            {(prevDoc || nextDoc) && (
              <div className="flex items-stretch justify-between gap-2">
                {prevDoc ? (
                  <button
                    type="button"
                    className="btn max-w-[45%] justify-start"
                    title={prevDoc.path}
                    onClick={() => goTo(prevDoc.id)}
                  >
                    <span className="truncate">← {prevDoc.title}</span>
                  </button>
                ) : (
                  <span />
                )}
                {nextDoc ? (
                  <button
                    type="button"
                    className="btn max-w-[45%] justify-end"
                    title={nextDoc.path}
                    onClick={() => goTo(nextDoc.id)}
                  >
                    <span className="truncate">{nextDoc.title} →</span>
                  </button>
                ) : (
                  <span />
                )}
              </div>
            )}
          </>
        )}

        {idPath && !current && (
          <div className="card space-y-2">
            <h2 className="font-semibold">No such knowledge page</h2>
            <p className="mono text-sm text-slate-400">aws-cloudops/knowledge/{idPath}.md</p>
            <button type="button" className="btn" onClick={() => goTo("")}>
              Back to the index
            </button>
          </div>
        )}
      </main>
    </div>
  );
}