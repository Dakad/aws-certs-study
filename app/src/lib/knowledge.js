// Knowledge center content loading (plan 2026-12-17-app-knowledge-center).
// Read-only rendering surface for the repo's knowledge graph: concepts,
// services, and labs are indexed at build time and searched client-side.
// The repo Markdown stays the only source of truth (D7); the app never
// writes to it, and nothing here executes lab content.
//
// Dev-only gate (D4): the globs sit behind import.meta.env.DEV, the same
// precedent as the mocks content in content.js. In the GitHub Pages build
// (import.meta.env.DEV === false) the index is empty and App.jsx drops the
// Knowledge nav entry and route, so no knowledge content ships.

import { firstTitle } from "./parse.js";

// Front matter shapes used by this repo (scanned 2026-12-17): quoted or bare
// scalars (id, kind, last_verified), inline arrays (domains, services), and
// block sequences of single-level maps (related: - relation/target, sources:
// - title/url). Files without front matter (labs READMEs, the imported
// upstream collections) parse to an empty object.
function unquote(value) {
  const s = String(value).trim();
  if (
    s.length >= 2 &&
    ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")))
  ) {
    return s.slice(1, -1);
  }
  return s;
}

function parseInlineArray(value) {
  const inner = String(value).trim().replace(/^\[/, "").replace(/\]$/, "").trim();
  if (!inner) return [];
  return inner
    .split(",")
    .map((v) => unquote(v))
    .filter((v) => v !== "");
}

// One indented block under a top-level key: either a "- " sequence (of
// scalars, or of maps whose continuation lines add sibling keys) or, as a
// fallback for shapes outside the scanned set, the raw text.
function parseBlock(block) {
  const isSequence = block.some((line) => /^\s*-\s/.test(line));
  if (!isSequence) return block.map((line) => line.trim()).join("\n");
  const out = [];
  let currentMap = null;
  for (const line of block) {
    const item = line.match(/^\s*-\s?(.*)$/);
    if (item) {
      const rest = item[1].trim();
      const kv = rest.match(/^([A-Za-z_][\w-]*):[ \t]*(.*)$/);
      if (kv) {
        currentMap = { [kv[1]]: unquote(kv[2]) };
        out.push(currentMap);
      } else {
        currentMap = null;
        out.push(unquote(rest));
      }
      continue;
    }
    const kv = line.trim().match(/^([A-Za-z_][\w-]*):[ \t]*(.*)$/);
    if (kv && currentMap) currentMap[kv[1]] = unquote(kv[2]);
  }
  return out;
}

export function parseFrontmatter(raw) {
  const text = String(raw ?? "");
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);
  if (!m) return { fm: {}, body: text };
  const lines = m[1].split(/\r?\n/);
  const fm = {};
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "" || /^\s*#/.test(line)) {
      i += 1;
      continue;
    }
    const km = line.match(/^([A-Za-z_][\w-]*):[ \t]*(.*)$/);
    if (!km) {
      i += 1; // Defensive: skip unexpected top-level lines rather than fail.
      continue;
    }
    const key = km[1];
    const inline = km[2].trim();
    if (inline.startsWith("[")) {
      fm[key] = parseInlineArray(inline);
      i += 1;
      continue;
    }
    if (inline !== "") {
      fm[key] = unquote(inline);
      i += 1;
      continue;
    }
    // Block value: collect the indented lines that follow the key.
    const block = [];
    i += 1;
    while (i < lines.length && /^\s+\S/.test(lines[i])) {
      block.push(lines[i]);
      i += 1;
    }
    fm[key] = parseBlock(block);
  }
  return { fm, body: text.slice(m[0].length) };
}

// The three indexed groups (Q3: first iteration is concepts + services +
// labs; relationships/scenarios/cheatsheets stay repo-only and would be a
// glob-pattern change to add).
const GROUP_KIND = { concepts: "concept", services: "service", labs: "lab" };

// Three literal globs: Vite only inlines patterns that are static strings,
// and its glob transform requires the options to be an object literal (the
// same shape content.js uses for mocks). The DEV gate mirrors the mocks
// gate; in a production build these stay {} and no knowledge Markdown is
// bundled.
const conceptModules = import.meta.env.DEV
  ? import.meta.glob("../../../aws-cloudops/knowledge/concepts/**/*.md", {
      query: "?raw",
      import: "default",
      eager: true,
    })
  : {};
const serviceModules = import.meta.env.DEV
  ? import.meta.glob("../../../aws-cloudops/knowledge/services/**/*.md", {
      query: "?raw",
      import: "default",
      eager: true,
    })
  : {};
const labModules = import.meta.env.DEV
  ? import.meta.glob("../../../aws-cloudops/knowledge/labs/**/*.md", {
      query: "?raw",
      import: "default",
      eager: true,
    })
  : {};

// Glob keys keep the pattern's relative prefix; normalize to the path under
// aws-cloudops/knowledge/ so entry ids are stable either way.
function relId(key) {
  const marker = "aws-cloudops/knowledge/";
  const i = key.indexOf(marker);
  const rel = i >= 0 ? key.slice(i + marker.length) : key.replace(/^(\.\.\/)+/, "");
  return rel.replace(/\.md$/, "");
}

function objectList(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((v) => v && typeof v === "object");
}

const entries = Object.entries({ ...conceptModules, ...serviceModules, ...labModules })
  .map(([key, raw]) => {
    const id = relId(key);
    const group = id.split("/")[0];
    const { fm, body } = parseFrontmatter(raw);
    return {
      id,
      group,
      kind: typeof fm.kind === "string" && fm.kind ? fm.kind : GROUP_KIND[group] ?? group,
      nodeId: typeof fm.id === "string" ? fm.id : "",
      title: firstTitle(raw) || id,
      domains: Array.isArray(fm.domains) ? fm.domains.map(String) : [],
      sources: objectList(fm.sources)
        .map((s) => ({ title: String(s.title ?? s.url ?? ""), url: String(s.url ?? "") }))
        .filter((s) => s.url),
      related: objectList(fm.related)
        .map((r) => ({ relation: String(r.relation ?? ""), target: String(r.target ?? "") }))
        .filter((r) => r.target),
      lastVerified: typeof fm.last_verified === "string" ? fm.last_verified : "",
      body,
      path: `aws-cloudops/knowledge/${id}.md`,
    };
  })
  .sort((a, b) => a.id.localeCompare(b.id));

const byId = new Map(entries.map((e) => [e.id, e]));

// Front-matter node ids (e.g. "cloudwatch") are what `related` targets
// reference; used to render related edges as in-app links where the target
// is itself indexed. Files without front matter contribute no node id.
const byNodeId = new Map();
for (const e of entries) {
  if (e.nodeId && !byNodeId.has(e.nodeId)) byNodeId.set(e.nodeId, e);
}

export function loadKnowledge() {
  return entries;
}

export function getEntry(id) {
  return byId.get(id) ?? null;
}

export function resolveNodeId(nodeId) {
  return byNodeId.get(String(nodeId)) ?? null;
}

// Client-side search: every whitespace-separated token must appear (case
// insensitive) in a page's title or body. No index library at this corpus
// size (plan §2); ~60 files is a linear scan.
export function searchKnowledge(query) {
  const q = String(query ?? "").trim().toLowerCase();
  if (!q) return entries;
  const tokens = q.split(/\s+/);
  return entries.filter((e) => {
    const hay = `${e.title}\n${e.body}`.toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });
}

// Resolve a relative Markdown href from one entry against the indexed set.
// Returns the target entry id, or null when the link points outside the
// indexed groups (e.g. domains/, relationships/) or is an in-page anchor —
// the page then renders it as plain text instead of a dead in-app link.
export function resolveLinkTarget(fromId, href) {
  const pathPart = String(href ?? "").split("#")[0];
  if (!pathPart) return null;
  const stack = fromId.split("/").slice(0, -1); // the source file's directory
  for (const seg of pathPart.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") stack.pop();
    else stack.push(seg);
  }
  const resolved = stack.join("/");
  if (byId.has(resolved)) return resolved;
  if (resolved.endsWith(".md") && byId.has(resolved.slice(0, -3))) {
    return resolved.slice(0, -3);
  }
  return null;
}