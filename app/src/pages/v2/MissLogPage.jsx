import { useMemo, useState } from "react";
import { loadMisses, clearMisses, formatMissesMarkdown } from "../../lib/missLog.js";
import { copyText } from "../../lib/store.js";
import { DOMAIN_LABEL } from "../../lib/domains.js";

// Miss log: durable record of every miss from Daily 10 and submitted tests,
// kept in browser storage only. The app records which questions were missed;
// the misconception/follow-up half is written by the learner in
// LEARNING_NOTES.md (repo rule: track mistakes from observed answers).
export default function MissLogPage() {
  const [misses, setMisses] = useState(loadMisses);
  const [copied, setCopied] = useState(false);

  // Newest date first; within a date, keep log order.
  const groups = useMemo(() => {
    const byDate = new Map();
    for (const m of misses) {
      const list = byDate.get(m.date) ?? [];
      list.push(m);
      byDate.set(m.date, list);
    }
    return [...byDate.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [misses]);

  const onCopy = async () => {
    const ok = await copyText(formatMissesMarkdown(misses));
    setCopied(ok);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const onClear = () => {
    if (
      !window.confirm(
        "Clear the miss log for this browser? Recorded misses are removed here; notes already pasted into LEARNING_NOTES.md are untouched."
      )
    )
      return;
    clearMisses();
    setMisses([]);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-base font-semibold">
          Miss log{misses.length ? ` (${misses.length})` : ""}
        </h2>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onCopy}
          disabled={!misses.length}
        >
          {copied ? "Copied" : "Copy as notes"}
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onClear}
          disabled={!misses.length}
        >
          Clear
        </button>
      </div>
      <p className="mb-4 text-sm text-slate-400">
        Every miss from Daily 10 and submitted tests is recorded here, in this
        browser only. “Copy as notes” produces LEARNING_NOTES.md bullets — paste
        them under the matching date and fill in the misconception/follow-up
        half; the app records what was missed, not why.
      </p>
      {!misses.length && (
        <div className="card p-4 text-sm text-slate-300">
          No misses logged yet. Finish a Daily 10 or submit a test and the misses
          land here automatically.
        </div>
      )}
      {groups.map(([date, list]) => (
        <section key={date} className="card mb-3 p-4">
          <h3 className="mono mb-2 text-sm font-semibold text-sky-300">{date}</h3>
          <ul className="space-y-1 text-sm">
            {list.map((m, i) => (
              <li key={`${m.source}:${m.fileId}:${m.n}:${i}`} className="text-slate-300">
                <span className="mono text-slate-400">{m.source}</span>
                {" · "}
                <span className="mono">
                  {m.fileId} Q{m.n}
                </span>
                {m.domain ? ` · ${DOMAIN_LABEL[m.domain] ?? `D${m.domain}`}` : ""}
                {m.stem ? <div className="mt-0.5 text-slate-400">{m.stem}</div> : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
