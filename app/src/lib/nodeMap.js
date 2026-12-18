// Question → knowledge-node mapping (plan 2026-12-18-quiz-node-links D1).
// Source of truth: the "Question → knowledge node" table in
// aws-cloudops/practice/coverage.md. Dev-only like the knowledge globs: a
// production build ships no knowledge content, so it ships no mapping either.
// The table is validated by scripts/parse-check.mjs (node ids exist, question
// numbers exist), so this module trusts its shape.

const coverageModules = import.meta.env.DEV
  ? import.meta.glob("../../../aws-cloudops/practice/coverage.md", {
      query: "?raw",
      import: "default",
      eager: true,
    })
  : {};

const coverageRaw = Object.values(coverageModules).join("\n");

// "SOA-C03-domain-1" -> "D1"; "SOA-C03-practice-2" -> "S2"; mocks -> null.
export function setOfFileId(fileId) {
  const m = String(fileId ?? "").match(/^SOA-C03-(domain|practice)-(\d+)$/);
  if (!m) return null;
  return (m[1] === "domain" ? "D" : "S") + m[2];
}

function parseMap(raw) {
  const map = new Map();
  const re = /^\|\s*([SD]\d+:\d+)\s*\|\s*([^|]*?)\s*\|\s*$/gm;
  let m;
  while ((m = re.exec(raw))) {
    const nodes = m[2]
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "" && s !== "—");
    if (nodes.length) map.set(m[1], nodes);
  }
  return map;
}

const nodeMap = parseMap(coverageRaw);

// Node ids linked from one question, in table order; empty when unmapped or
// when the mapping cell is a recorded gap ("—").
export function nodesForQuestion(fileId, n) {
  const set = setOfFileId(fileId);
  if (!set) return [];
  return nodeMap.get(`${set}:${n}`) ?? [];
}
