import { useEffect, useMemo, useRef, useState } from "react";
import { loadDrills } from "../../lib/content.js";
import { load, save, remove, copyText } from "../../lib/store.js";
import InlineCode from "../../components/InlineCode.jsx";
import ClampText from "../../components/ClampText.jsx";
import { DOMAIN_LABEL } from "../../lib/domains.js";

// v2 Drills page: a domain-chip strip on top (the only domain switcher), a
// sidebar drill list (the only drill switcher), and the open drill workspace
// on the right. The attempt rating must be chosen explicitly (no positive
// default). Same parsing, storage keys, timer, and t/r shortcuts as v1; the
// duplication goes away when v1 is retired.

const LOG_KEY = "drill-log";
// Persisted clock state per drill id, so a reload does not lose live timers.
const TIMERS_KEY = "drill-timers";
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

// Timer-map helpers for the leave/return semantics: bankRunning freezes every
// running clock and marks it leftRunning; resumeLeft restarts the clocks marked
// leftRunning from their banked elapsed. A user Pause never sets leftRunning,
// so a deliberate pause stays paused across reloads.
function bankRunning(map) {
  let changed = false;
  const next = { ...map };
  for (const id of Object.keys(next)) {
    const t = next[id];
    if (t?.running) {
      next[id] = {
        elapsed: (Date.now() - t.startedAt) / 1000,
        running: false,
        startedAt: null,
        leftRunning: true,
      };
      changed = true;
    }
  }
  return changed ? next : map;
}

function resumeLeft(map) {
  let changed = false;
  const next = { ...map };
  for (const id of Object.keys(next)) {
    const t = next[id];
    if (t?.leftRunning) {
      next[id] = {
        ...t,
        running: true,
        startedAt: Date.now() - (t.elapsed ?? 0) * 1000,
        leftRunning: false,
      };
      changed = true;
    }
  }
  return changed ? next : map;
}

function fileLabel(id) {
  // "domain-1" -> "Domain 1"
  return id.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function domainSubtitle(title) {
  // "Domain 1 drills: monitoring, logging, ..." -> "monitoring, logging, ..."
  return (title ?? "").replace(/^Domain \d+ drills?:\s*/i, "").trim();
}

// The clock is owned by the page (one timer per drill id, surviving drill
// switches), so the card receives its elapsed/running state and the control
// callbacks as props.
function DrillCard({
  drill,
  setActiveControls,
  addLogEntry,
  elapsed,
  running,
  onToggle,
  onReset,
}) {
  const [revealedRows, setRevealedRows] = useState(() => new Set());
  const [showGoodAnswer, setShowGoodAnswer] = useState(false);
  // Unlogged attempt rating/note is a per-drill draft: it survives reloads and
  // is consumed (cleared) when the attempt is logged.
  const draftKey = `drill-draft:${drill.id}`;
  const [rating, setRating] = useState(() => load(draftKey, {}).rating ?? "");
  const [note, setNote] = useState(() => load(draftKey, {}).note ?? "");
  useEffect(() => {
    if (rating || note) save(draftKey, { rating, note });
    else remove(draftKey);
  }, [draftKey, rating, note]);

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
      toggleTimer: onToggle,
      revealNextRow,
      getElapsed: () => elapsed,
    });
    return () => setActiveControls(null);
  });

  const logAttempt = () => {
    addLogEntry({
      date: new Date().toISOString().slice(0, 10),
      drillId: drill.id,
      seconds: Math.round(elapsed),
      rating,
      note,
    });
    // The draft is consumed by logging; start the next attempt clean.
    setRating("");
    setNote("");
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
          <button type="button" className="btn btn-primary" onClick={onToggle}>
            {running ? "Pause" : elapsed > 0 ? "Resume" : "Start"}
          </button>
          <button type="button" className="btn" onClick={onReset}>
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

  // Position lives in the URL ("#drills/<file>/<drill>"), so reloading and
  // shared links restore the same domain and open drill. No local persistence.
  const [, fileSeg, drillSeg] = route.split("/");

  const current = files.find((f) => f.id === fileSeg) ?? files[0];
  const openDrill = current?.drills?.find((d) => d.id === drillSeg) ?? null;

  const selectFile = (id) => {
    if (id === current?.id) return;
    window.location.hash = `#drills/${id}`;
  };

  const toggleDrill = (id) => {
    window.location.hash =
      openDrill?.id === id
        ? `#drills/${current.id}`
        : `#drills/${current.id}/${id}`;
  };

  const setActiveControls = (controls) => {
    activeControlsRef.current = controls;
  };

  // One timer per drill id, owned here: a running clock survives selecting
  // another drill, and the sidebar marks exactly the drills whose clock is
  // live (running) or held (paused with elapsed > 0). Persisted, and — like
  // the test timer — the clock only counts while this page is open and
  // visible: leaving banks the running segment, returning resumes it.
  // Invariant: only one clock runs at a time — starting a drill holds any
  // other running clock, so two drills are never "Active" together.
  const [timers, setTimers] = useState(() => {
    // Older sessions could store a running clock: bank it and remember that it
    // was live when the page was left. Enforce the one-clock invariant among
    // anything marked live: keep the most recently started one.
    const storedRaw = load(TIMERS_KEY, {});
    const liveIds = Object.keys(storedRaw).filter((id) => storedRaw[id]?.running);
    const keep =
      liveIds.length > 1
        ? liveIds.reduce((a, b) =>
            (storedRaw[a].startedAt ?? 0) >= (storedRaw[b].startedAt ?? 0) ? a : b
          )
        : liveIds[0] ?? null;
    let stored = bankRunning(storedRaw);
    if (keep) {
      for (const id of liveIds) {
        if (id !== keep) stored[id] = { ...stored[id], leftRunning: false };
      }
    }
    return stored;
  });
  useEffect(() => {
    save(TIMERS_KEY, timers);
  }, [timers]);
  // A clock that was live when the page was last left resumes on return.
  useEffect(() => {
    setTimers((prev) => resumeLeft(prev));
  }, []);
  // Leaving the page (navigation, tab close, tab switch) stops the clock; the
  // visibility handler banks on hide and resumes on show.
  useEffect(() => {
    const onVisibility = () =>
      document.visibilityState === "hidden"
        ? setTimers((prev) => bankRunning(prev))
        : setTimers((prev) => resumeLeft(prev));
    const onPageHide = () => setTimers((prev) => bankRunning(prev));
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      setTimers((prev) => bankRunning(prev)); // navigating away stops the clock
    };
  }, []);
  const [, setTimerTick] = useState(0);
  const anyRunning = Object.values(timers).some((t) => t.running);
  useEffect(() => {
    if (!anyRunning) return undefined;
    const id = window.setInterval(() => setTimerTick((n) => n + 1), 500);
    return () => window.clearInterval(id);
  }, [anyRunning]);
  const liveElapsed = (id) => {
    const t = timers[id];
    if (!t) return 0;
    return t.running ? Math.max(0, (Date.now() - t.startedAt) / 1000) : t.elapsed;
  };
  const startTimer = (id) =>
    setTimers((prev) => {
      const cur = prev[id];
      if (cur?.running) return prev;
      // Only one clock runs at a time: starting this drill holds any other
      // running clock (its elapsed freezes, its label flips to Paused).
      const next = { ...prev };
      for (const otherId of Object.keys(next)) {
        const t = next[otherId];
        if (otherId !== id && t?.running) {
          next[otherId] = {
            elapsed: (Date.now() - t.startedAt) / 1000,
            running: false,
            startedAt: null,
            leftRunning: false,
          };
        }
      }
      next[id] = {
        elapsed: 0,
        running: true,
        startedAt: Date.now() - (cur?.elapsed ?? 0) * 1000,
        leftRunning: false,
      };
      return next;
    });
  const pauseTimer = (id) =>
    setTimers((prev) => {
      const cur = prev[id];
      if (!cur?.running) return prev;
      return {
        ...prev,
        [id]: {
          elapsed: (Date.now() - cur.startedAt) / 1000,
          running: false,
          startedAt: null,
          leftRunning: false,
        },
      };
    });
  const toggleTimer = (id) => (timers[id]?.running ? pauseTimer(id) : startTimer(id));
  const resetTimer = (id) =>
    setTimers((prev) => ({
      ...prev,
      [id]: { elapsed: 0, running: false, startedAt: null, leftRunning: false },
    }));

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
                      {timers[drill.id]?.running && (
                        <span className="text-rose-400">● Active</span>
                      )}
                      {!timers[drill.id]?.running && (timers[drill.id]?.elapsed ?? 0) > 0 && (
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
              key={openDrill.id}
              drill={openDrill}
              setActiveControls={setActiveControls}
              elapsed={liveElapsed(openDrill.id)}
              running={Boolean(timers[openDrill.id]?.running)}
              onToggle={() => toggleTimer(openDrill.id)}
              onReset={() => resetTimer(openDrill.id)}
              addLogEntry={addLogEntry}
            />
          ) : (
            <div className="card space-y-3 text-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  What these drills are for
                </p>
                <p className="mt-1 leading-relaxed text-slate-300">
                  Each drill is a timed, hands-on AWS exercise mapped to an exam-guide
                  task (shown in its header). Drills build the operational recall the
                  exam tests: create the resources, observe the real signals, tear down,
                  and rate the attempt. They are disposable and scoped to your personal
                  lab account only.
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  How to run one
                </p>
                <ol className="mt-1 list-decimal space-y-1 pl-4 leading-relaxed text-slate-300">
                  <li>Pick a domain chip, then a drill — the header shows its task and minute budget.</li>
                  <li>Read the Cost, Setup, and Teardown boxes before touching anything.</li>
                  <li>
                    Start the clock (<InlineCode text="t" />) and work the numbered steps
                    in the CLI or Console.
                  </li>
                  <li>
                    Try each Find-table item yourself before revealing it (
                    <InlineCode text="r" /> reveals the next).
                  </li>
                  <li>
                    Compare against the good answer, then rate the attempt (passed /
                    shaky / failed) and log it — the rehearsal log below builds your
                    attempt history.
                  </li>
                  <li>Tear down what you created and verify it is gone, the same day.</li>
                </ol>
              </div>
              <p className="text-slate-400">Pick a drill from the list to open it.</p>
            </div>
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