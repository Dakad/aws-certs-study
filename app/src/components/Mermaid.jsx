import { useEffect, useState } from "react";
import mermaid from "mermaid";

// Renders mermaid fenced blocks (```mermaid) as inline SVG inside the
// knowledge center. Dev-only by construction: this module is imported only by
// KnowledgePage, which App.jsx tree-shakes out of production builds, so
// mermaid never ships in the GitHub Pages bundle.
//
// Theming: mermaid 13 paints through CSS custom properties (--mermaid-*),
// not through initialize() theme variables; index.css defines those in terms
// of the app's --color-slate-* variables, so diagrams follow the active
// [data-theme] palette. The SVG is injected inline, so they resolve in the
// page context.

let configured = false;
let renderCount = 0;

function configure() {
  if (configured) return;
  configured = true;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
  });
}

export default function MermaidChart({ code, className }) {
  const [svg, setSvg] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    configure();
    renderCount += 1;
    mermaid
      .render(`mmd-${renderCount}`, code)
      .then((result) => {
        if (!cancelled) {
          setSvg(result.svg);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSvg(null);
          setFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  // A parse error must not lose the source: fall back to the raw fence.
  if (failed) return <pre><code>{code}</code></pre>;
  if (!svg) return <p className="text-sm text-slate-400">Rendering diagram…</p>;
  return <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}