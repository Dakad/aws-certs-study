// DEPRECATED — v1 design. Superseded by ../v2/DrillsPage.jsx; scheduled for
// removal (TODO in AGENTS.md). Do not extend; new app work goes in the v2 page.
import { useEffect, useMemo, useRef, useState } from "react";
import { loadDrills } from "../lib/content.js";
import { load, save, copyText } from "../lib/store.js";

// Drills page (restart plan Part 7.4): master–detail layout. The sidebar picks
// a domain; the main column lists that domain's drills compactly and opens one
// drill at a time with its timer, per-row Find reveal, hidden "Good answer",
// and a rehearsal log in localStorage exportable as Markdown rows for
// PROGRESS.md.

const LOG_KEY = "drill-log";
const RATINGS = ["passed", "shaky", "failed"];

function fmtClock(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function fileLabel(id) {
  // "domain-1" -> "Domain 1"
  return id.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const RATING_CLASS = {
  passed: "text-emerald-400",
  shaky: "text-amber-400",
  failed: "text-rose-400",
};

function DrillCard({ drill, setActiveControls, addLogEntry }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [revealedRows, setRevealedRows] = useState(() => new Set());
  const [showGoodAnswer, setShowGoodAnswer] = useState(false);
  const [rating, setRating] = useState("passed");
  const [note, setNote] = useState("");
  const startedRef = useRef(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => {
      if (startedRef.current !== null) {
        elapsedRef.current = (Date.now() - startedRef.current) / 1000;
        setElapsed(elapsedRef.current);
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [running]);

  const start = () => {
    if (running) return;
    startedRef.current = Date.now() - elapsedRef.current * 1000;
    setRunning(true);
  };
  const pause = () => {
    if (!running) return;
    if (startedRef.current !== null) {
      elapsedRef.current = (Date.now() - startedRef.current) / 1000;
      setElapsed(elapsedRef.current);
    }
    startedRef.current = null;
    setRunning(false);
  };
  const reset = () => {
    startedRef.current = null;
    elapsedRef.current = 0;
    setRunning(false);
    setElapsed(0);
  };

  const revealNextRow = () => {
    setRevealedRows((prev) => {
      const next = new Set(prev);
      for (let i = 0; i < drill.findRows.length; i += 1) {
        if (!next.has(i)) {
          next.add(i);
          return next;
        }
      }
      return next;
    });
  };

  // This is the only open drill, so it owns the t/r keyboard shortcuts while
  // mounted. Refreshed after every render so closures stay current.
  useEffect(() => {
    setActiveControls({
      toggleTimer: () => (running ? pause() : start()),
      revealNextRow,
      getElapsed: () => elapsedRef.current,
    });
    return () => setActiveControls(null);
  });

  const logAttempt = () => {
    addLogEntry({
      date: new Date().toISOString().slice(0, 10),
      drillId: drill.id,
      seconds: Math.round(elapsedRef.current),
      rating,
      note,
    });
  };

  const overrun = elapsed > drill.minutes * 60;

  return (
    <div className="card">
      {/* Header strip: identity on the left, clock + controls on the right. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-slate-800 pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="mono rounded bg-slate-800 px-1.5 py-0.5 text-xs text-slate-300">
              {drill.id}
            </span>
            <h3 className="font-semibold">{drill.title}</h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            {drill.task} · {drill.minutes} min
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className={"mono " + (overrun ? "text-rose-400" : "text-slate-300")}>
            {fmtClock(elapsed)} / {drill.minutes} min
            {overrun ? ` (+${fmtClock(elapsed - drill.minutes * 60)} over)` : ""}
          </span>
          <button type="button" className="btn" onClick={running ? pause : start}>
            {running ? "Pause" : elapsed > 0 ? "Resume" : "Start"}
          </button>
          <button type="button" className="btn" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      {/* Setup facts: each field gets its own labeled line. */}
      {drill.costSetup && (
        <dl className="space-y-1.5 border-b border-slate-800 py-3 text-sm leading-relaxed">
          {[
            ["Cost", drill.costSetup.cost],
            ["Setup", drill.costSetup.setup],
            ["Teardown", drill.costSetup.teardown],
          ].map(
            ([label, text]) =>
              text && (
                <div key={label} className="flex gap-3">
                  <dt className="w-20 shrink-0 pt-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                  </dt>
                  <dd className="min-w-0 flex-1 text-slate-300">{text}</dd>
                </div>
              )
          )}
        </dl>
      )}

      {drill.findRows.length > 0 && (
        <section className="border-b border-slate-800 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Find table — try each item before revealing
          </p>
          <table className="mt-2 w-full text-sm leading-relaxed">
            <tbody>
              {drill.findRows.map((row, i) => (
                <tr key={i} className="border-t border-slate-800/60 align-top first:border-t-0">
                  <td className="py-1.5 pr-3">{row.find}</td>
                  <td className="py-1.5">
                    {revealedRows.has(i) ? (
                      <span className="text-emerald-300">{row.answer}</span>
                    ) : (
                      <button type="button" className="btn" onClick={() => setRevealedRows((prev) => new Set(prev).add(i))}>
                        reveal
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {drill.steps.length > 0 && (
        <section className="border-b border-slate-800 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Steps</p>
          <ol className="mt-2 space-y-2.5 pl-1 text-[15px] leading-relaxed">
            {drill.steps.map((step) => (
              <li key={step.n} className="flex gap-3">
                <span className="mono shrink-0 pt-0.5 text-sm text-slate-500">{step.n}.</span>
                <span className="min-w-0 flex-1">{step.text}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="space-y-3 pt-3">
        {!showGoodAnswer ? (
          <button type="button" className="btn" onClick={() => setShowGoodAnswer(true)}>
            Reveal good answer
          </button>
        ) : (
          <div className="rounded border border-emerald-900/60 bg-emerald-950/30 p-3 text-[15px] leading-relaxed">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-500">
              Good answer
            </p>
            <p className="mt-1 whitespace-pre-wrap">{drill.goodAnswer}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
          <span className="text-sm text-slate-400">Log attempt:</span>
          <select className="input" value={rating} onChange={(e) => setRating(e.target.value)}>
            {RATINGS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <input
            className="input min-w-0 flex-1"
            placeholder="optional note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button type="button" className="btn btn-primary" onClick={logAttempt}>
            Log attempt
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DrillsPage({ route = "", variant = "v1" }) {
  const files = loadDrills();
  const [log, setLog] = useState(() => load(LOG_KEY, []));
  const [copied, setCopied] = useState(false);
  const activeControlsRef = useRef(null);

  // Position lives in the URL ("#drills/<file>/<drill>", or "#v2/drills/..."
  // in the v2 variant), so reloading and shared links restore the same domain
  // and open drill. No local persistence.
  const [, fileSeg, drillSeg] = route.split("/");

  // Fall back to the first file when nothing is selected or the segment is gone.
  const current = files.find((f) => f.id === fileSeg) ?? files[0];
  const openDrill = current?.drills?.find((d) => d.id === drillSeg) ?? null;

  const variantPrefix = variant === "v2" ? "#v2" : "";

  const selectFile = (id) => {
    if (id === current?.id) return;
    window.location.hash = `${variantPrefix}/drills/${id}`;
  };

  const toggleDrill = (id) => {
    window.location.hash =
      openDrill?.id === id
        ? `${variantPrefix}/drills/${current.id}`
        : `${variantPrefix}/drills/${current.id}/${id}`;
  };

  const setActiveControls = (controls) => {
    activeControlsRef.current = controls;
  };

  const addLogEntry = (entry) => {
    setLog((prev) => {
      const next = [...prev, entry];
      save(LOG_KEY, next);
      return next;
    });
  };

  // Keyboard: t starts/pauses the open drill's timer, r reveals its next Find
  // row. Only the open drill receives shortcuts (see DrillCard).
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      const controls = activeControlsRef.current;
      if (!controls) return;
      if (e.key === "t") {
        e.preventDefault();
        controls.toggleTimer();
      } else if (e.key === "r") {
        e.preventDefault();
        controls.revealNextRow();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Latest logged rating per drill, for the sidebar/list badges.
  const lastRatingByDrill = useMemo(() => {
    const m = {};
    for (const e of log) m[e.drillId] = e.rating;
    return m;
  }, [log]);

  const exportLog = async () => {
    const rows = log
      .map(
        (e) =>
          `| ${e.date} | ${e.drillId} | ${fmtClock(e.seconds ?? 0)} | ${e.rating} | ${e.note ?? ""} |`
      )
      .join("\n");
    const ok = await copyText(rows || "| – | – | – | – | no attempts logged |");
    setCopied(ok);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const openDrillId = openDrill?.id ?? null;

  return (
    <div className="md:flex md:items-start md:gap-4">
      <aside className="mb-4 shrink-0 md:sticky md:top-4 md:mb-0 md:w-48">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Domains
        </p>
        <div className="flex flex-wrap gap-1 md:flex-col">
          {files.map((file) => {
            const active = file.id === current?.id;
            return (
              <button
                key={file.id}
                type="button"
                className={
                  "btn w-full justify-between " + (active ? "btn-primary" : "")
                }
                onClick={() => selectFile(file.id)}
              >
                <span>{fileLabel(file.id)}</span>
                <span className="text-xs opacity-70">{file.drills?.length ?? 0}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <main className="min-w-0 flex-1 space-y-4">
        <div className="card space-y-1">
          <h2 className="font-semibold">Practical drills — {current ? fileLabel(current.id) : ""}</h2>
          <p className="text-sm text-slate-400">
            Run these in the personal lab account only (profile{" "}
            <span className="mono">personal-cloudops-lab</span>, region{" "}
            <span className="mono">eu-north-1</span>). Confirm identity with{" "}
            <span className="mono">aws sts get-caller-identity</span> before mutating, tag everything{" "}
            <span className="mono">study=soa-c03</span> and <span className="mono">drill=&lt;id&gt;</span>,
            and always finish with the teardown-plus-verification step. With a drill open, t toggles its
            timer and r reveals its next Find row.
          </p>
        </div>

        {current?.drills?.length ? (
          <section className="card divide-y divide-slate-800">
            {current.drills.map((drill) => {
              const open = drill.id === openDrillId;
              const rating = lastRatingByDrill[drill.id];
              return (
                <div key={drill.id} className="flex flex-wrap items-baseline gap-2 py-1.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    className={"btn " + (open ? "btn-primary" : "")}
                    onClick={() => toggleDrill(drill.id)}
                  >
                    {open ? "Close" : drill.id}
                  </button>
                  <span className="text-sm font-medium">{drill.title}</span>
                  <span className="text-xs text-slate-400">
                    {drill.task} · {drill.minutes} min
                  </span>
                  {rating && (
                    <span className={"text-xs " + RATING_CLASS[rating]}>last: {rating}</span>
                  )}
                </div>
              );
            })}
          </section>
        ) : (
          <p className="card text-sm text-slate-400">No drills parsed from this file.</p>
        )}

        {openDrill && (
          <DrillCard
            drill={openDrill}
            setActiveControls={setActiveControls}
            addLogEntry={addLogEntry}
          />
        )}

        <div className="card space-y-2">
          <h2 className="font-semibold">Rehearsal log ({log.length})</h2>
          {log.length === 0 ? (
            <p className="text-sm text-slate-400">No attempts logged yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400">
                  <th className="py-1 pr-3">Date</th>
                  <th className="py-1 pr-3">Drill</th>
                  <th className="py-1 pr-3">Time</th>
                  <th className="py-1 pr-3">Rating</th>
                  <th className="py-1">Note</th>
                </tr>
              </thead>
              <tbody>
                {log.map((e, i) => (
                  <tr key={i} className="border-t border-slate-800">
                    <td className="py-1 pr-3">{e.date}</td>
                    <td className="py-1 pr-3">{e.drillId}</td>
                    <td className="py-1 pr-3">{fmtClock(e.seconds ?? 0)}</td>
                    <td className="py-1 pr-3">{e.rating}</td>
                    <td className="py-1">{e.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <button type="button" className="btn" onClick={exportLog}>
            {copied ? "Copied" : "Copy log as Markdown rows"}
          </button>
        </div>
      </main>
    </div>
  );
}
