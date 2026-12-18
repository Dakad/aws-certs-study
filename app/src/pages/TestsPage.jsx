// DEPRECATED — v1 design. Superseded by ../v2/TestsPage.jsx; scheduled for
// removal (TODO in AGENTS.md). Do not extend; new app work goes in the v2 page.
import { useEffect, useMemo, useRef, useState } from "react";
import { loadTests, loadMocks } from "../lib/content.js";
import { load, save, remove, copyText } from "../lib/store.js";
import { migrateAttempt, elapsedOf, bankClock, resumeClock } from "../lib/attemptClock.js";
import SourceLine from "../components/SourceLine.jsx";
import NodeLinks from "../components/NodeLinks.jsx";

// Renders the raw stem lines of a question: fenced code blocks become <pre>,
// everything else becomes paragraphs with inline `code` support.
function Stem({ lines }) {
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

function emptyAttempt() {
  return {
    answers: {},
    typedGrades: {},
    startedAt: null,
    submittedAt: null,
    timeUsedSec: null,
    timed: false,
    accumulatedSec: 0,
    runningSince: null,
  };
}

function fmtMin(sec) {
  if (sec === null || sec === undefined) return "–";
  return `${Math.max(1, Math.round(sec / 60))} min`;
}

// Same clock format as the drills page: m:ss.
function fmtClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function TestsPage({ route = "" }) {
  const tests = useMemo(loadTests, []);
  const mocks = useMemo(loadMocks, []);
  const all = useMemo(() => [...tests, ...mocks], [tests, mocks]);

  // The selected test lives in the URL ("#tests/<file id>"), so reloading and
  // shared links return to the same set. Falls back to the first test.
  const urlId = route.startsWith("#tests/") ? route.slice("#tests/".length) : null;
  const selectedId = all.some((t) => t.id === urlId) ? urlId : all[0]?.id ?? null;
  const selectTest = (id) => {
    window.location.hash = id ? `#tests/${id}` : "#tests";
  };

  const [attempt, setAttempt] = useState(emptyAttempt);
  const [confirmUnanswered, setConfirmUnanswered] = useState(false);
  const [missesOnly, setMissesOnly] = useState(false);
  const [copied, setCopied] = useState(false);
  const [focusN, setFocusN] = useState(null);
  const qRefs = useRef(new Map());

  const test = all.find((t) => t.id === selectedId) ?? null;
  const storageKey = test ? `test:${test.id}` : null;

  // Load the stored attempt whenever a different test is selected. Legacy
  // attempts are migrated to the accumulation clock, and a started, unsubmitted
  // attempt resumes while the page is open (see lib/attemptClock.js).
  useEffect(() => {
    if (!storageKey) return;
    const loaded = resumeClock(migrateAttempt(load(storageKey, emptyAttempt())));
    setAttempt(loaded);
    save(storageKey, loaded);
    setConfirmUnanswered(false);
    setMissesOnly(false);
    setCopied(false);
    setFocusN(null);
  }, [storageKey]);

  const persist = (next) => {
    setAttempt(next);
    if (storageKey) save(storageKey, next);
  };

  // Elapsed time: banked seconds plus the live segment, frozen at submit.
  // Computed per render — the ticking state below re-renders once a second
  // while a test is open; a memo keyed on `attempt` alone would freeze it.
  const elapsedSec = elapsedOf(attempt);

  // Ticking clock while an unsubmitted test is open.
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!test || attempt.submittedAt) return undefined;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [test, attempt.submittedAt]);

  // The clock runs only while this page is open and visible: leaving (navigating
  // away, closing/refreshing the tab, switching tabs) banks the elapsed seconds;
  // the load effect resumes when the page is open again.
  const attemptRef = useRef(attempt);
  useEffect(() => {
    attemptRef.current = attempt;
  }, [attempt]);

  useEffect(() => {
    if (!storageKey) return undefined;
    const apply = (fn) => {
      const next = fn(attemptRef.current);
      if (next === attemptRef.current) return;
      attemptRef.current = next;
      setAttempt(next);
      save(storageKey, next);
    };
    const onVisibility = () =>
      document.visibilityState === "hidden" ? apply(bankClock) : apply(resumeClock);
    const onPageHide = () => apply(bankClock);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      apply(bankClock); // navigating away from the page stops the clock
    };
  }, [storageKey]);

  const submitted = attempt.submittedAt !== null;
  const locked = submitted && test?.isMock;

  const unanswered = test
    ? test.questions.filter(
        (q) => !q.typed && (attempt.answers[q.n] === undefined || attempt.answers[q.n] === "")
      ).length
    : 0;

  const startTiming = (next) => {
    if (!next.startedAt) {
      const now = Date.now();
      persist({ ...next, startedAt: now, runningSince: now });
    }
  };

  const setAnswer = (n, value) => {
    if (locked) return;
    startTiming(attempt);
    persist({ ...attempt, answers: { ...attempt.answers, [n]: value } });
  };

  const setTypedGrade = (n, grade) => {
    if (!submitted) return;
    persist({ ...attempt, typedGrades: { ...attempt.typedGrades, [n]: grade } });
  };

  const doSubmit = () => {
    const elapsed = elapsedOf(attempt);
    persist({
      ...attempt,
      submittedAt: new Date().toISOString(),
      timeUsedSec: elapsed,
      runningSince: null,
    });
    setConfirmUnanswered(false);
  };

  const onSubmitClick = () => {
    if (unanswered > 0) setConfirmUnanswered(true);
    else doSubmit();
  };

  const startAgain = () => {
    if (storageKey) remove(storageKey);
    persist(emptyAttempt());
  };

  // Keyboard: j/↓ next question, k/↑ previous, a–d or 1–4 choose option.
  useEffect(() => {
    const onKey = (e) => {
      if (!test || submitted) return;
      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      const qs = test.questions;
      if (!qs.length) return;
      const idx = Math.max(0, qs.findIndex((q) => q.n === focusN));
      if (e.key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        focusQuestion(qs[Math.min(qs.length - 1, idx + 1)]?.n ?? null);
      } else if (e.key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        focusQuestion(qs[Math.max(0, idx - 1)]?.n ?? null);
      } else if (["a", "b", "c", "d"].includes(e.key.toLowerCase())) {
        const q = qs[idx];
        if (q && !q.typed) {
          e.preventDefault();
          setAnswer(q.n, e.key.toUpperCase());
        }
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        const q = qs[idx];
        if (q && !q.typed) {
          e.preventDefault();
          setAnswer(q.n, String.fromCharCode(64 + Number(e.key)));
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const focusQuestion = (n) => {
    setFocusN(n);
    const el = n !== null ? qRefs.current.get(n) : null;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Scoring helpers.
  const scoring = useMemo(() => {
    if (!test || !submitted) return null;
    let mcCorrect = 0;
    let typedPoints = 0;
    const byLevel = new Map();
    const byDomain = new Map();
    const misses = [];
    for (const q of test.questions) {
      const key = test.keyByN.get(q.n);
      const level = q.level || "unknown";
      const lv = byLevel.get(level) ?? { correct: 0, total: 0 };
      lv.total += 1;
      let points = 0;
      let fullyRight = false;
      if (q.typed) {
        points = attempt.typedGrades[q.n] ?? 0;
        fullyRight = points === 1;
      } else {
        const chosen = attempt.answers[q.n];
        const right = key?.letter && chosen === key.letter;
        points = right ? 1 : 0;
        fullyRight = Boolean(right);
        if (right) mcCorrect += 1;
      }
      typedPoints += points;
      if (fullyRight) lv.correct += 1;
      byLevel.set(level, lv);
      const dom = key?.domain;
      if (dom) {
        const d = byDomain.get(dom) ?? { correct: 0, total: 0 };
        d.total += 1;
        if (fullyRight) d.correct += 1;
        byDomain.set(dom, d);
      }
      if (!fullyRight) misses.push(q.n);
    }
    const totalPoints = mcCorrect + typedPoints;
    const totalQ = test.questions.length;
    return {
      mcCorrect,
      typedPoints,
      totalPoints,
      totalQ,
      pct: totalQ ? Math.round((totalPoints / totalQ) * 100) : 0,
      byLevel: [...byLevel.entries()].sort((a, b) => a[0].localeCompare(b[0])),
      byDomain: [...byDomain.entries()].sort((a, b) => a[0] - b[0]),
      misses: new Set(misses),
    };
  }, [test, submitted, attempt]);

  const summaryRow = () => {
    if (!test || !scoring) return "";
    const date = new Date().toISOString().slice(0, 10);
    const timed = attempt.timed ? `timed ${fmtMin(attempt.timeUsedSec)}` : "untimed";
    const doms = scoring.byDomain
      .map(([d, v]) => `D${d} ${v.correct}/${v.total}`)
      .join(" · ");
    return `| ${date} | ${test.title} | ${timed} | ${scoring.totalPoints}/${scoring.totalQ} (${scoring.pct}%) | ${doms} |`;
  };

  const onCopySummary = async () => {
    const ok = await copyText(summaryRow());
    setCopied(ok);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const allowedSec = test ? test.questions.length * 120 : 0;

  return (
    <div className="space-y-4">
      <div className="card">
        <label className="mr-2 text-sm text-slate-300" htmlFor="test-select">
          Test file
        </label>
        <select
          id="test-select"
          className="input"
          value={selectedId ?? ""}
          onChange={(e) => selectTest(e.target.value || null)}
        >
          <optgroup label="Practice sets">
            {tests.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </optgroup>
          {mocks.length > 0 && (
            <optgroup label="Mock exams (dev only, one attempt)">
              {mocks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        {test && (
          <span className="ml-3 text-xs text-slate-400">
            {test.questions.length} questions
            {test.isMock ? " · mock exam" : ""}
          </span>
        )}
      </div>

      {!test && <p className="card">No test files found.</p>}

      {test && (
        <>
          <div className="card flex flex-wrap items-center gap-3">
            {!submitted && (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={attempt.timed}
                  onChange={(e) => {
                    const next = { ...attempt, timed: e.target.checked };
                    if (e.target.checked && !next.startedAt) {
                      next.startedAt = Date.now();
                      next.runningSince = next.startedAt;
                    }
                    persist(next);
                  }}
                />
                Timed mode ({test.questions.length * 2} min, no hard stop)
              </label>
            )}
            {attempt.timed && !submitted && (
              <span className={"mono " + (elapsedSec > allowedSec ? "text-rose-400" : "text-slate-300")}>
                {fmtClock(elapsedSec)} / {Math.round(allowedSec / 60)} min
                {elapsedSec > allowedSec ? ` (+${fmtClock(elapsedSec - allowedSec)} over)` : ""}
              </span>
            )}
            {!submitted ? (
              <button type="button" className="btn btn-primary" onClick={onSubmitClick}>
                Submit once
              </button>
            ) : (
              <span className="text-sm text-emerald-400">
                Submitted {new Date(attempt.submittedAt).toLocaleString()} · time used{" "}
                {fmtMin(attempt.timeUsedSec)}
              </span>
            )}
            {confirmUnanswered && (
              <span className="flex items-center gap-2 text-sm text-amber-300">
                {unanswered} unanswered question{unanswered === 1 ? "" : "s"} will count as wrong.
                <button type="button" className="btn btn-danger" onClick={doSubmit}>
                  Submit anyway
                </button>
                <button type="button" className="btn" onClick={() => setConfirmUnanswered(false)}>
                  Cancel
                </button>
              </span>
            )}
            {submitted && !test.isMock && (
              <button type="button" className="btn" onClick={startAgain}>
                Start again
              </button>
            )}
            {submitted && (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={missesOnly}
                  onChange={(e) => setMissesOnly(e.target.checked)}
                />
                Show only misses
              </label>
            )}
          </div>

          {scoring && (
            <div className="card space-y-1">
              <h2 className="font-semibold">
                Results: {scoring.totalPoints}/{scoring.totalQ} ({scoring.pct}%) · time used{" "}
                {fmtMin(attempt.timeUsedSec)}
              </h2>
              <p className="text-sm text-slate-300">
                By level:{" "}
                {scoring.byLevel
                  .map(([level, v]) => `${level} ${v.correct}/${v.total}`)
                  .join(" · ")}
              </p>
              <p className="text-sm text-slate-300">
                By domain:{" "}
                {scoring.byDomain.length
                  ? scoring.byDomain.map(([d, v]) => `D${d} ${v.correct}/${v.total}`).join(" · ")
                  : "no domain tags found"}
              </p>
              <button type="button" className="btn" onClick={onCopySummary}>
                {copied ? "Copied" : "Copy result summary"}
              </button>
            </div>
          )}

          {test.questions.map((q) => {
            const key = test.keyByN.get(q.n);
            const isMiss = scoring ? scoring.misses.has(q.n) : false;
            if (missesOnly && submitted && !isMiss) return null;
            const chosen = attempt.answers[q.n];
            return (
              <div
                key={q.n}
                ref={(el) => {
                  if (el) qRefs.current.set(q.n, el);
                  else qRefs.current.delete(q.n);
                }}
                className={
                  "card space-y-3 " +
                  (focusN === q.n ? "border-sky-500" : "") +
                  (submitted && isMiss ? " border-rose-800" : "")
                }
                onMouseDown={() => setFocusN(q.n)}
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold">Q{q.n}.</span>
                  {q.level && <span className="text-xs uppercase text-slate-400">{q.level}</span>}
                  {q.typed && <span className="text-xs uppercase text-amber-400">typed</span>}
                </div>
                <Stem lines={q.stem} />
                {!q.typed && (
                  <fieldset className="space-y-1">
                    <legend className="sr-only">Options for question {q.n}</legend>
                    {q.options.map((opt) => {
                      const picked = chosen === opt.key;
                      const isKey = submitted && key?.letter === opt.key;
                      const wrongPick = submitted && picked && key?.letter !== opt.key;
                      return (
                        <label
                          key={opt.key}
                          className={
                            "flex cursor-pointer items-start gap-2 rounded p-1 " +
                            (isKey ? "bg-emerald-900/40" : wrongPick ? "bg-rose-900/40" : "hover:bg-slate-800")
                          }
                        >
                          <input
                            type="radio"
                            name={`q-${test.id}-${q.n}`}
                            className="mt-1"
                            checked={picked}
                            disabled={locked || submitted}
                            onChange={() => setAnswer(q.n, opt.key)}
                          />
                          <span>
                            <span className="font-medium">{opt.key}.</span> {opt.text}
                          </span>
                        </label>
                      );
                    })}
                  </fieldset>
                )}
                {q.typed && submitted && (
                  <div className="space-y-2">
                    <p className="text-sm text-slate-300">
                      Model answer: <span className="text-slate-100">{key?.explanation ?? "—"}</span>
                    </p>
                    <p className="text-sm text-slate-400">Grade yourself:</p>
                    <div className="flex gap-2">
                      {[1, 0.5, 0].map((g) => (
                        <button
                          key={g}
                          type="button"
                          className={"btn " + ((attempt.typedGrades[q.n] ?? -1) === g ? "btn-primary" : "")}
                          onClick={() => setTypedGrade(q.n, g)}
                        >
                          {g === 1 ? "1 (right)" : g === 0.5 ? "½ (partly)" : "0 (wrong)"}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {submitted && key && (
                  <div className="rounded bg-slate-800/60 p-2 text-sm">
                    <p>{key.explanation}</p>
                    {key.source && <SourceLine source={key.source} className="mt-1" />}
                    <NodeLinks fileId={test.id} n={q.n} />
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}