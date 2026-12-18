import { nodesForQuestion } from "../lib/nodeMap.js";
import { resolveNodeId } from "../lib/knowledge.js";

// Review links from a practice question to its knowledge nodes (plan
// 2026-12-18-quiz-node-links). Dev-only: the knowledge routes and content do
// not exist in production builds, so the links render nothing there.
export default function NodeLinks({ fileId, n, className = "" }) {
  if (!import.meta.env.DEV) return null;
  const nodes = nodesForQuestion(fileId, n);
  if (!nodes.length) return null;
  const prefix = window.location.hash.startsWith("#v2") ? "#v2" : "#v1";
  return (
    <p className={"mt-1 text-xs text-slate-400 " + className}>
      Review:{" "}
      {nodes.map((id, i) => {
        const entry = resolveNodeId(id);
        return (
          <span key={id}>
            {i > 0 ? ", " : ""}
            {entry ? (
              <a
                href={`${prefix}/knowledge/${entry.id}`}
                className="text-sky-400 hover:underline"
              >
                {entry.title}
              </a>
            ) : (
              <span className="mono">{id}</span>
            )}
          </span>
        );
      })}
    </p>
  );
}
