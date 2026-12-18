import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadDrills } from "../../lib/content.js";
import { load, save, copyText } from "../../lib/store.js";
import InlineCode from "../../components/InlineCode.jsx";
import ClampText from "../../components/ClampText.jsx";
import { DOMAIN_LABEL } from "../../lib/domains.js";

// v2 Drills page: a domain-chip strip on top (the only domain switcher), a
// sidebar drill list (the only drill switcher), and the open drill workspace
// on the right. The attempt rating must be chosen explicitly (no positive
// default). Same parsing, storage keys, timer, and t/r shortcuts as v1; the
// duplication goes away when v1 is retired.

const LOG_KEY = "drill-log";
const RATINGS = ["passed", "shaky", "failed"];

const RATING_CLASS = {
  passed: "text-emerald-400",
  shaky: "text-amber-400",
  failed: "text-rose-400",
};

function fmtClock(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function fileLabel(id) {
  // "domain-1" -> "Domain 1"
  return id.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function domainSubtitle(title) {
  // "Domain 1 drills: monitoring, logging, ..." -> "monitoring, logging, ..."
  return (title ?? "").replace(/^Domain \d+ drills?:\s*/i, "").trim();
}

function DrillCard({ drill, setActiveControls, addLogEntry, onTimerState }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [revealedRows, setRevealedRows] = useState(() => new Set());
  const [showGoodAnswer, setShowGoodAnswer] = useState(false);
  const [rating, setRating] = useState("");
  const [note, setNote] = useState("");
  const startedRef = useRef(null);
  const elapsedRef = useRef(0);

  // Timer state for the sidebar nav: running / paused / idle (idle = never
  // started or reset). Reported on every transition and cleared on unmount so
  // closing or switching a drill drops its label.
  const timerState = running ? "running" : elapsed > 0 ? "paused" : "idle";
  useEffect(() => {
    onTimerState(drill.id, timerState);
    return () => onTimerState(drill.id, "idle");
  }, [drill.id, timerState, onTimerState]);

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
    <div className="card space-y-3">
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
          <button type="button" className="btn btn-primary" onClick={running ? pause : start}>
            {running ? "Pause" : elapsed > 0 ? "Resume" : "Start"}
          </button>
          <button type="button" className="btn" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      {/* Setup facts: one box per field, side by side on wide screens. */}
      {drill.costSetup && (
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["Cost", drill.costSetup.cost],
            ["Setup", drill.costSetup.setup],
            ["Teardown", drill.costSetup.teardown],
          ].map(
            ([label, text]) =>
              text && (
                <div key={label} className="rounded-lg border border-slate-700 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                  </p>
                  {label === "Setup" ? (
                    // Setup clauses are ";"-separated in the source; show them
                    // as bullets instead of one joined paragraph.
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-sm leading-relaxed text-slate-300">
                      {text
                        .split(";")
                        .map((part) => part.trim())
                        .filter(Boolean)
                        .map((part, i) => (
                          <li key={i}>
                            <InlineCode text={part} />
                          </li>
                        ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">
                      <InlineCode text={text} />
                    </p>
                  )}
                </div>
              )
          )}
        </div>
      )}

      {drill.steps.length > 0 && (
        <section className="border-t border-slate-800 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Steps</p>
          <ol className="mt-2 space-y-2.5 pl-1 text-[15px] leading-relaxed">
            {drill.steps.map((step) => (
              <li key={step.n} className="flex gap-3">
                <span className="mono shrink-0 pt-0.5 text-sm text-slate-500">{step.n}.</span>
                <span className="min-w-0 flex-1">
                  <InlineCode text={step.text} />
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="space-y-3 border-t border-slate-800 pt-3">
        {!showGoodAnswer ? (
          <button type="button" className="btn" onClick={() => setShowGoodAnswer(true)}>
            Reveal good answer
          </button>
        ) : (
          <div className="rounded border border-emerald-900/60 bg-emerald-950/30 p-3 text-[15px] leading-relaxed">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-500">
              Good answer
            </p>
            <p className="mt-1 whitespace-pre-wrap">
              <InlineCode text={drill.goodAnswer} />
            </p>
          </div>
        )}

        {drill.findRows.length > 0 && (
          <section className="border-t border-slate-800 pt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Find table — try each item before revealing
            </p>
            <div className="mt-1 divide-y divide-slate-800/60">
              {drill.findRows.map((row, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-1.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-relaxed">
                      <InlineCode text={row.find} />
                    </p>
                    {revealedRows.has(i) && (
                      <p className="mt-0.5 text-sm leading-relaxed text-emerald-300">
                        <InlineCode text={row.answer} />
                      </p>
                    )}
                  </div>
                  {!revealedRows.has(i) && (
                    <button
                      type="button"
                      className="btn shrink-0"
                      onClick={() => setRevealedRows((prev) => new Set(prev).add(i))}
                    >
                      Reveal
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
          <span className="text-sm text-slate-400">Log attempt:</span>
          <select className="input" value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="">rate…</option>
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
          <button
            type="button"
            className="btn btn-primary"
            disabled={!rating}
            onClick={logAttempt}
          >
            Log attempt
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DrillsPageV2({ route = "" }) {
  const files = useMemo(loadDrills, []);
  const [log, setLog] = useState(() => load(LOG_KEY, []));
  const [copied, setCopied] = useState(false);
  const activeControlsRef = useRef(null);

  // Position lives in the URL ("#v2/drills/<file>/<drill>"), so reloading and
  // shared links restore the same domain and open drill. No local persistence.
  const [, fileSeg, drillSeg] = route.split("/");

  const current = files.find((f) => f.id === fileSeg) ?? files[0];
  const openDrill = current?.drills?.find((d) => d.id === drillSeg) ?? null;

  const selectFile = (id) => {
    if (id === current?.id) return;
    window.location.hash = `#v2/drills/${id}`;
  };

  const toggleDrill = (id) => {
    window.location.hash =
      openDrill?.id === id
        ? `#v2/drills/${current.id}`
        : `#v2/drills/${current.id}/${id}`;
  };

  const setActiveControls = (controls) => {
    activeControlsRef.current = controls;
  };

  // Live timer state per drill id, fed by DrillCard; absent = idle.
  const [timerState, setTimerState] = useState({});
  const onTimerState = useCallback((id, state) => {
    setTimerState((prev) => {
      const next = state === "idle" ? undefined : state;
      if (prev[id] === next) return prev;
      const copy = { ...prev };
      if (next === undefined) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  }, []);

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

  // Latest logged rating per drill, for the sidebar badges.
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
    <div className="space-y-4">
      {/* Domain strip: the only domain switcher; lab facts live only here.
          Same chip pattern as the Knowledge and Daily selectors. */}
      <div className="card flex flex-wrap items-center gap-1.5 text-xs">
        <span className="mr-1 font-semibold uppercase tracking-wide text-slate-500">
          Exam domain
        </span>
        {files.map((file) => {
          const active = file.id === current?.id;
          const d = Number(String(file.id).match(/^domain-(\d+)$/)?.[1] ?? NaN);
          const subtitle = domainSubtitle(file.title);
          return (
            <button
              key={file.id}
              type="button"
              title={subtitle || undefined}
              className={"btn text-xs " + (active ? "btn-primary" : "")}
              onClick={() => selectFile(file.id)}
            >
              {DOMAIN_LABEL[d]
                ? `${DOMAIN_LABEL[d]} (${file.drills?.length ?? 0})`
                : fileLabel(file.id)}
            </button>
          );
        })}
      </div>

      <div className="md:flex md:items-start md:gap-4">
        {/* Sidebar: the only drill switcher. */}
        <aside className="mb-4 shrink-0 md:sticky md:top-4 md:mb-0 md:w-56">
          {current?.drills?.length ? (
            <div className="card divide-y divide-slate-800 p-0">
              {current.drills.map((drill) => {
                const open = drill.id === openDrillId;
                const rating = lastRatingByDrill[drill.id];
                return (
                  <button
                    key={drill.id}
                    type="button"
                    className={
                      "block w-full rounded px-3 py-2 text-left hover:bg-slate-800/60 " +
                      (open ? "bg-rose-900/25" : "")
                    }
                    onClick={() => toggleDrill(drill.id)}
                  >
                    <span className="block text-sm font-medium">
                      <span className="mono text-xs text-slate-400">{drill.id}</span>
                      {" · "}
                      <ClampText text={drill.title} lines={2} />
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      {drill.task} · {drill.minutes} min
                      {timerState[drill.id] === "running" && (
                        <span className="text-rose-400">● Active</span>
                      )}
                      {timerState[drill.id] === "paused" && (
                        <span className="text-amber-400">● Paused</span>
                      )}
                      {rating && <span className={RATING_CLASS[rating]}>last: {rating}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="card text-sm text-slate-400">No drills parsed from this file.</p>
          )}
        </aside>

        <main className="min-w-0 flex-1 space-y-4">
          {openDrill ? (
            <DrillCard
              drill={openDrill}
              setActiveControls={setActiveControls}
              onTimerState={onTimerState}
              addLogEntry={addLogEntry}
            />
          ) : (
            <p className="card text-sm text-slate-400">
              Pick a drill from the list to open it.
            </p>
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
    </div>
  );
}