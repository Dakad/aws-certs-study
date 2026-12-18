// Shared stem renderer: fenced code blocks become <pre>, everything else
// becomes paragraphs with inline `code` support. Copied verbatim from the
// v1 TestsPage so v1 and v2 render stems identically.
export default function Stem({ lines }) {
  const blocks = [];
  let buf = [];
  let inFence = false;
  let fence = "";
  const flush = () => {
    if (buf.length) {
      blocks.push({ code: false, text: buf.join("\n") });
      buf = [];
    }
  };
  for (const line of lines) {
    const m = line.match(/^\s*(```|~~~)(.*)$/);
    if (m) {
      if (!inFence) {
        flush();
        inFence = true;
        fence = m[1];
      } else if (line.trim().startsWith(fence)) {
        blocks.push({ code: true, text: "" });
        inFence = false;
        fence = "";
      }
      continue;
    }
    if (inFence) continue; // language tag line and body kept simple
    buf.push(line);
  }
  flush();
  return (
    <div className="space-y-2">
      {blocks.map((b, i) =>
        b.code ? (
          <pre key={i} className="mono overflow-x-auto rounded bg-slate-800 p-2">
            {b.text}
          </pre>
        ) : (
          <p key={i} className="whitespace-pre-wrap">
            {b.text
              .split(/(`[^`]+`)/g)
              .map((part, j) =>
                part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
                  <code key={j} className="mono rounded bg-slate-800 px-1">
                    {part.slice(1, -1)}
                  </code>
                ) : (
                  part
                )
              )}
          </p>
        )
      )}
    </div>
  );
}
