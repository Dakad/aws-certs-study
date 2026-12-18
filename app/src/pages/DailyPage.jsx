// DEPRECATED — v1 design. Superseded by ../v2/DailyPage.jsx; scheduled for
// removal (TODO in AGENTS.md). Do not extend; new app work goes in the v2 page.
import { useEffect, useMemo, useState } from "react";
import { loadTests } from "../lib/content.js";
import { load, save, copyText } from "../lib/store.js";
import { DOMAIN_LABEL } from "../lib/domains.js";
import SourceLine from "../components/SourceLine.jsx";
import NodeLinks from "../components/NodeLinks.jsx";

// Daily 10 (restart plan Part 7.3): 10 multiple-choice questions drawn from
// tests/ only — never from mocks/. Previously missed questions are weighted 3x,
// questions answered right twice in a row are weighted 0.5x. The history lives
// in localStorage.

const HISTORY_KEY = "daily-history";
const SESSION_KEY = "daily-session";
// Persisted domain-filter choice, shared with the v2 variant via the same key.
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

export default function DailyPage() {
  const tests = useMemo(loadTests, []);

  // Flat pool of multiple-choice questions across all test files.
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
    for (const p of drawn) {
      const key = p.key;
      const right = key?.letter && answers[p.id] === key.letter;
      const prev = nextHistory[p.id];
      nextHistory[p.id] = right
        ? { lastCorrect: true, streak: (prev?.streak ?? 0) + 1 }
        : { lastCorrect: false, streak: 0 };
    }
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

  // Persist the filter choice across reloads (shared with the other variant).
  useEffect(() => {
    save(DOMAINS_KEY, [...domainFilter].sort((a, b) => a - b));
  }, [domainFilter]);

  return (
    <div className="space-y-4">
      <div className="card space-y-2">
        <h2 className="font-semibold">Daily 10</h2>
        <p className="text-sm text-slate-400">
          10 multiple-choice questions from the practice sets. Missed questions come back 3× more
          often; two right in a row drops a question to 0.5×. History is stored in this browser.
        </p>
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
          <button type="button" className="btn btn-primary" onClick={newDraw} disabled={!filteredPool.length}>
            New draw
          </button>
          {drawn.length > 0 && !finished && (
            <span className="text-sm text-slate-400">
              question {idx + 1} of {drawn.length}
            </span>
          )}
        </div>
      </div>

      {!finished && current && (
        <div className="card space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold">Q{current.q.n}.</span>
            <span className="text-xs text-slate-400">
              {current.fileTitle}
              {current.domain ? ` · Domain ${current.domain}` : ""}
            </span>
          </div>
          <StemBlock lines={current.q.stem} />
          <fieldset className="space-y-1">
            <legend className="sr-only">Options</legend>
            {current.q.options.map((opt) => {
              const picked = chosen === opt.key;
              const revealed = chosen !== undefined;
              const isKey = revealed && current.key?.letter === opt.key;
              const wrongPick = revealed && picked && current.key?.letter !== opt.key;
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
                    name="daily-q"
                    className="mt-1"
                    checked={picked}
                    disabled={revealed}
                    onChange={() => choose(opt.key)}
                  />
                  <span>
                    <span className="font-medium">{opt.key}.</span> {opt.text}
                  </span>
                </label>
              );
            })}
          </fieldset>
          {chosen !== undefined && (
            <div className="space-y-2 rounded bg-slate-800/60 p-2 text-sm">
              {current.key?.letter === chosen ? (
                <p className="font-medium text-emerald-400">Right.</p>
              ) : (
                <p className="font-medium text-rose-400">
                  Wrong — the key is {current.key?.letter ?? "?"}.
                </p>
              )}
              {current.key && <p>{current.key.explanation}</p>}
              {current.key?.source && <SourceLine source={current.key.source} />}
              <button type="button" className="btn btn-primary" onClick={next}>
                {idx + 1 < drawn.length ? "Next question" : "Finish"}
              </button>
            </div>
          )}
        </div>
      )}

      {!finished && drawn.length === 0 && (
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

// Same stem renderer as the tests page, kept local to avoid a cross-page import.
function StemBlock({ lines }) {
  return (
    <div className="space-y-2">
      {lines.map((line, i) => (
        <p key={i} className="whitespace-pre-wrap">
          {line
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
      ))}
    </div>
  );
}