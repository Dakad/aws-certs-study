import { sourceUrls } from "../lib/parse.js";

// "Source:" line for an answer key: every URL extracted from the raw source
// string renders as its own link that opens in a new tab. Multiple URLs keep
// the source text's "and" separator.
export default function SourceLine({ source, className = "" }) {
  const urls = sourceUrls(source);
  if (urls.length === 0) return null;
  return (
    <p className={"break-all text-xs text-slate-400 " + className}>
      Source:{" "}
      {urls.map((u, i) => (
        <span key={u}>
          {i > 0 ? " and " : null}
          <a
            href={u}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-400 underline hover:text-sky-300"
          >
            {u}
          </a>
        </span>
      ))}
    </p>
  );
}
