import { useEffect, useRef, useState } from "react";
import { loadDrills } from "../lib/content.js";
import { load, save, copyText } from "../lib/store.js";

// Drills page (restart plan Part 7.4): list drills grouped by file, a timer per
// drill, per-row reveal for the Find table, hidden "Good answer", and a
// rehearsal log in localStorage exportable as Markdown rows for PROGRESS.md.

const LOG_KEY = "drill-log";
const RATINGS = ["passed", "shaky", "failed"];

function fmtClock(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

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

  const activate = () => {
    setActiveControls({
      toggleTimer: () => (running ? pause() : start()),
      revealNextRow,
      getElapsed: () => elapsedRef.current,
    });
  };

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
    <div className="card space-y-3" onMouseEnter={activate} onMouseDown={activate}>
      <div className="flex flex-wrap items-baseline gap-2">
        <h3 className="font-semibold">
          {drill.id} <span className="text-slate-400">({drill.task})</span>: {drill.title}
        </h3>
        <span className="text-xs text-slate-400">{drill.minutes} min</span>
      </div>

      {drill.costSetup && (
        <p className="text-sm text-slate-300">
          <span className="font-medium text-slate-100">Cost:</span> {drill.costSetup.cost}{" "}
          <span className="font-medium text-slate-100">Setup:</span> {drill.costSetup.setup}{" "}
          <span className="font-medium text-slate-100">Teardown:</span> {drill.costSetup.teardown}
        </p>
      )}

      <div className="flex items-center gap-2">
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

      {drill.findRows.length > 0 && (
        <div>
          <p className="mb-1 text-sm font-medium">Find table — try each item before revealing:</p>
          <table className="w-full text-sm">
            <tbody>
              {drill.findRows.map((row, i) => (
                <tr key={i} className="border-t border-slate-800 align-top">
                  <td className="py-1 pr-3">{row.find}</td>
                  <td className="py-1">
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
        </div>
      )}

      {drill.steps.length > 0 && (
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {drill.steps.map((step) => (
            <li key={step.n}>{step.text}</li>
          ))}
        </ol>
      )}

      {!showGoodAnswer ? (
        <button type="button" className="btn" onClick={() => setShowGoodAnswer(true)}>
          Reveal good answer
        </button>
      ) : (
        <div className="rounded bg-slate-800/60 p-2 text-sm">
          <p className="font-medium text-emerald-300">Good answer:</p>
          <p className="whitespace-pre-wrap">{drill.goodAnswer}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-2">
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
  );
}

export default function DrillsPage() {
  const files = loadDrills();
  const [log, setLog] = useState(() => load(LOG_KEY, []));
  const [copied, setCopied] = useState(false);
  const activeControlsRef = useRef(null);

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

  // Keyboard: t starts/pauses the active drill's timer, r reveals its next Find
  // row. The active drill is the one last hovered or clicked.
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

  return (
    <div className="space-y-4">
      <div className="card space-y-1">
        <h2 className="font-semibold">Practical drills</h2>
        <p className="text-sm text-slate-400">
          Run these in the personal lab account only (profile{" "}
          <span className="mono">personal-cloudops-lab</span>, region{" "}
          <span className="mono">eu-north-1</span>). Confirm identity with{" "}
          <span className="mono">aws sts get-caller-identity</span> before mutating, tag everything{" "}
          <span className="mono">study=soa-c03</span> and <span className="mono">drill=&lt;id&gt;</span>,
          and always finish with the teardown-plus-verification step. Press ? for shortcuts.
        </p>
      </div>

      {files.map((file) => (
        <section key={file.id} className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            {file.id}
          </h2>
          {file.drills?.length ? (
            file.drills.map((drill) => (
              <DrillCard
                key={drill.id}
                drill={drill}
                setActiveControls={setActiveControls}
                addLogEntry={addLogEntry}
              />
            ))
          ) : (
            <p className="card text-sm text-slate-400">No drills parsed from this file.</p>
          )}
        </section>
      ))}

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
    </div>
  );
}