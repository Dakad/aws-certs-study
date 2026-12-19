import { useEffect, useMemo, useState } from "react";
import { loadTests } from "../../lib/content.js";
import { load, save, copyText } from "../../lib/store.js";
import { logMisses } from "../../lib/missLog.js";
import { DOMAIN_LABEL } from "../../lib/domains.js";
import SourceLine from "../../components/SourceLine.jsx";
import NodeLinks from "../../components/NodeLinks.jsx";
import Stem from "../../components/Stem.jsx";
import OptionList from "../../components/OptionList.jsx";

// Daily 10: a slim session strip on top, a context rail on the left
// (question meta, weighting status, progress dots, session stats) and the
// question workspace on the right.

const HISTORY_KEY = "daily-history";
const SESSION_KEY = "daily-session";
// Persisted domain-filter choice.
const DOMAINS_KEY = "daily-domains";

function questionId(fileId, n) {
  return `${fileId}:${n}`;
}

function weightOf(histEntry) {
  if (!histEntry) return 1;
  if (histEntry.lastCorrect === false) return 3;
  if ((histEntry.streak ?? 0) >= 2) return 0.5;
  return 1;
}

function weightLabel(weight) {
  if (weight === 3) return "missed before — drawn 3× more often";
  if (weight === 0.5) return "mastered — drawn 0.5× as often";
  return "new to your history";
}

function weightedSample(items, weightFn, k) {
  const pool = items.map((item) => ({ item, weight: Math.max(0.01, weightFn(item)) }));
  const out = [];
  while (pool.length && out.length < k) {
    const total = pool.reduce((s, p) => s + p.weight, 0);
    let r = Math.random() * total;
    let idx = 0;
    for (let i = 0; i < pool.length; i += 1) {
      r -= pool[i].weight;
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    out.push(pool[idx].item);
    pool.splice(idx, 1);
  }
  return out;
}

export default function DailyPageV2() {
  const tests = useMemo(loadTests, []);

  const pool = useMemo(() => {
    const out = [];
    for (const t of tests) {
      for (const q of t.questions) {
        if (q.typed) continue; // Daily 10 draws multiple-choice only
        const key = t.keyByN.get(q.n);
        out.push({
          id: questionId(t.id, q.n),
          fileId: t.id,
          fileTitle: t.title,
          q,
          key,
          domain: key?.domain ?? null,
        });
      }
    }
    return out;
  }, [tests]);

  const [history, setHistory] = useState(() => load(HISTORY_KEY, {}));
  const [domainFilter, setDomainFilter] = useState(() => {
    const v = load(DOMAINS_KEY, []);
    return new Set(Array.isArray(v) ? v : []);
  });
  const [drawn, setDrawn] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [copied, setCopied] = useState(false);

  const domains = useMemo(() => {
    const s = new Set();
    for (const p of pool) if (p.domain) s.add(p.domain);
    return [...s].sort((a, b) => a - b);
  }, [pool]);

  // Questions per domain in the full pool, so the chips carry counts like the
  // Knowledge and Drills selectors.
  const domainCounts = useMemo(() => {
    const counts = new Map();
    for (const p of pool) if (p.domain) counts.set(p.domain, (counts.get(p.domain) ?? 0) + 1);
    return counts;
  }, [pool]);

  const filteredPool = useMemo(
    () =>
      domainFilter.size === 0
        ? pool
        : pool.filter((p) => domainFilter.has(p.domain)),
    [pool, domainFilter]
  );

  const newDraw = () => {
    const picked = weightedSample(filteredPool, (p) => weightOf(history[p.id]), 10);
    setDrawn(picked);
    setIdx(0);
    setAnswers({});
    setFinished(false);
  };

  // Keep the in-progress draw (drawn set, answers, position) in storage so a
  // reload does not lose it; finish() clears the session.
  useEffect(() => {
    if (!drawn.length || finished) return;
    save(SESSION_KEY, {
      ids: drawn.map((p) => p.id),
      answers,
      idx,
      at: Date.now(),
    });
  }, [drawn, answers, idx, finished]);

  // Offer to resume an in-progress draw from an earlier visit.
  useEffect(() => {
    const session = load(SESSION_KEY, null);
    if (!session || !Array.isArray(session.ids) || session.ids.length === 0) return;
    const restored = session.ids
      .map((id) => pool.find((p) => p.id === id))
      .filter(Boolean);
    if (!restored.length) return;
    setDrawn(restored);
    setAnswers(session.answers && typeof session.answers === "object" ? session.answers : {});
    setIdx(
      Number.isInteger(session.idx) ? Math.min(Math.max(0, session.idx), restored.length - 1) : 0
    );
  }, [pool]);

  const current = drawn[idx] ?? null;
  const chosen = current ? answers[current.id] : undefined;

  const choose = (letter) => {
    if (!current || answers[current.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [current.id]: letter }));
  };

  const next = () => {
    if (idx + 1 < drawn.length) {
      setIdx(idx + 1);
    } else {
      finish();
    }
  };

  const finish = () => {
    const nextHistory = { ...history };
    const missed = [];
    for (const p of drawn) {
      const key = p.key;
      const right = key?.letter && answers[p.id] === key.letter;
      const prev = nextHistory[p.id];
      nextHistory[p.id] = right
        ? { lastCorrect: true, streak: (prev?.streak ?? 0) + 1 }
        : { lastCorrect: false, streak: 0 };
      if (!right) missed.push({ fileId: p.fileId, n: p.q.n, domain: p.domain ?? null, stem: p.q.stem });
    }
    if (missed.length) logMisses(missed, "Daily 10");
    setHistory(nextHistory);
    save(HISTORY_KEY, nextHistory);
    save(SESSION_KEY, null);
    setFinished(true);
  };

  const score = useMemo(() => {
    if (!finished) return null;
    let correct = 0;
    const misses = [];
    const byDomain = new Map();
    for (const p of drawn) {
      const key = p.key;
      const right = Boolean(key?.letter && answers[p.id] === key.letter);
      if (right) correct += 1;
      else misses.push(p);
      if (p.domain) {
        const d = byDomain.get(p.domain) ?? { correct: 0, total: 0 };
        d.total += 1;
        if (right) d.correct += 1;
        byDomain.set(p.domain, d);
      }
    }
    return { correct, total: drawn.length, misses, byDomain: [...byDomain.entries()].sort((a, b) => a[0] - b[0]) };
  }, [finished, drawn, answers]);

  // Live session stats while the draw is in progress.
  const session = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let streak = 0;
    for (const p of drawn) {
      const a = answers[p.id];
      if (a === undefined) continue;
      answered += 1;
      const right = p.key?.letter && a === p.key.letter;
      if (right) {
        correct += 1;
        streak += 1;
      } else {
        streak = 0;
      }
    }
    return { answered, correct, streak };
  }, [drawn, answers]);

  const summaryRow = () => {
    if (!score) return "";
    const date = new Date().toISOString().slice(0, 10);
    const scope = domainFilter.size ? [...domainFilter].sort((a, b) => a - b).map((d) => `D${d}`).join(",") : "all domains";
    const doms = score.byDomain.map(([d, v]) => `D${d} ${v.correct}/${v.total}`).join(" · ");
    return `| ${date} | Daily 10 (${scope}) | untimed | ${score.correct}/${score.total} (${Math.round((score.correct / score.total) * 100)}%) | ${doms} |`;
  };

  const onCopySummary = async () => {
    const ok = await copyText(summaryRow());
    setCopied(ok);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const toggleDomain = (d) => {
    setDomainFilter((prev) => {
      const nextSet = new Set(prev);
      if (nextSet.has(d)) nextSet.delete(d);
      else nextSet.add(d);
      return nextSet;
    });
  };

  // Persist the filter choice across reloads.
  useEffect(() => {
    save(DOMAINS_KEY, [...domainFilter].sort((a, b) => a - b));
  }, [domainFilter]);

  const inProgress = drawn.length > 0 && !finished;

  return (
    <div className="space-y-4">
      {/* Session strip: draw controls + live progress. */}
      <div className="card flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Exam domain
          </span>
          {domains.map((d) => (
            <button
              key={d}
              type="button"
              className={"btn text-xs " + (domainFilter.has(d) ? "btn-primary" : "")}
              onClick={() => toggleDomain(d)}
            >
              {DOMAIN_LABEL[d]} ({domainCounts.get(d) ?? 0})
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-primary" onClick={newDraw} disabled={!filteredPool.length}>
          New draw
        </button>
        {inProgress && (
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <span className="text-sm text-slate-400">
              {session.correct}/{session.answered} correct · streak {session.streak}
            </span>
            <div className="flex items-center gap-1">
              {drawn.map((p, i) => {
                const a = answers[p.id];
                const answered = a !== undefined;
                const right = answered && p.key?.letter === a;
                return (
                  <button
                    key={p.id}
                    type="button"
                    title={`Question ${i + 1}`}
                    aria-label={`Go to question ${i + 1}`}
                    onClick={() => setIdx(i)}
                    className={
                      "h-2.5 w-2.5 rounded-full " +
                      (i === idx
                        ? "bg-sky-400"
                        : answered
                          ? right
                            ? "bg-emerald-500"
                            : "bg-rose-500"
                          : "bg-slate-600")
                    }
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {inProgress && current && (
        <div className="md:flex md:items-start md:gap-4">
          {/* Context rail: what this question is and how it relates to your history.
              Hidden below lg: at phone/foldable widths the question card header
              already carries the same meta, so the rail only costs space. */}
          <aside className="max-lg:hidden mb-4 shrink-0 space-y-3 md:sticky md:top-4 md:mb-0 md:w-56">
            <div className="card space-y-2 text-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Question {idx + 1} of {drawn.length}
              </p>
              <p className="font-semibold">Q{current.q.n}.</p>
              <p className="text-slate-400">{current.fileTitle}</p>
              {current.domain && (
                <p>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-xs">Domain {current.domain}</span>
                </p>
              )}
              <p className="text-xs text-slate-400">
                {weightLabel(weightOf(history[current.id]))}
              </p>
            </div>
          </aside>

          {/* Question workspace. */}
          <main className="card min-w-0 flex-1 space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold">Q{current.q.n}.</span>
              <span className="text-xs text-slate-400">
                {current.fileTitle}
                {current.domain ? ` · Domain ${current.domain}` : ""}
              </span>
            </div>
            <Stem lines={current.q.stem} />
            <OptionList
              name="daily-q"
              options={current.q.options}
              chosen={chosen}
              revealed={chosen !== undefined}
              keyLetter={current.key?.letter}
              disabled={chosen !== undefined}
              onChoose={choose}
            />
            {chosen !== undefined && current.key && (
              <div className="space-y-2 border-t border-slate-800 pt-3 text-sm">
                <p
                  className={
                    "font-medium " +
                    (current.key.letter === chosen ? "text-emerald-400" : "text-rose-400")
                  }
                >
                  {current.key.letter === chosen
                    ? "Right."
                    : `Wrong — the key is ${current.key.letter ?? "?"}.`}
                </p>
                <p className="whitespace-pre-line text-slate-300">{current.key.explanation}</p>
                {current.key.source && <SourceLine source={current.key.source} />}
              </div>
            )}
            <div className="flex items-center gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                className="btn"
                onClick={() => setIdx(Math.max(0, idx - 1))}
                disabled={idx === 0}
              >
                ← Previous
              </button>
              <button type="button" className="btn btn-primary" onClick={next} disabled={chosen === undefined}>
                {idx + 1 < drawn.length ? "Next question →" : "Finish"}
              </button>
            </div>
          </main>
        </div>
      )}

      {!inProgress && drawn.length === 0 && (
        <p className="card text-sm text-slate-400">
          Press “New draw” to start. {filteredPool.length === 0 ? "No questions match the domain filter." : ""}
        </p>
      )}

      {finished && score && (
        <div className="card space-y-3">
          <h2 className="font-semibold">
            Score: {score.correct}/{score.total} ({Math.round((score.correct / score.total) * 100)}%)
          </h2>
          <p className="text-sm text-slate-300">
            By domain:{" "}
            {score.byDomain.length
              ? score.byDomain.map(([d, v]) => `D${d} ${v.correct}/${v.total}`).join(" · ")
              : "no domain tags"}
          </p>
          {score.misses.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-medium text-rose-300">Misses:</p>
              <ul className="list-inside list-disc text-sm text-slate-300">
                {score.misses.map((p) => (
                  <li key={p.id}>
                    {p.fileTitle} Q{p.q.n}
                    {p.domain ? ` (Domain ${p.domain})` : ""}
                    <NodeLinks fileId={p.fileId} n={p.q.n} />
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-slate-400">
                Record each miss's misconception and follow-up in LEARNING_NOTES.md.
              </p>
            </div>
          )}
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={newDraw}>
              New draw
            </button>
            <button type="button" className="btn" onClick={onCopySummary}>
              {copied ? "Copied" : "Copy result summary"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
