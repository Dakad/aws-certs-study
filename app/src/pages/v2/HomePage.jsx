import { useMemo } from "react";
import { EXAM_DATE, EXAM_FACTS, WEEKS, WINDOW_START } from "../../lib/schedule.js";
import { DOMAIN_LABEL } from "../../lib/domains.js";
import { formatDay, parseISO, startOfToday, statusOf, WEEKDAYS } from "../../lib/dates.js";
import WeekTimeline from "../../components/WeekTimeline.jsx";

// v2 Home: the resume-study entry point. Everything derives from
// lib/schedule.js (kept in sync with ROADMAP.md and the restart plan's Part 4
// table by scripts/schedule-sync-check.mjs) and the current date.
//
// Layout matches the Knowledge page: no width cap, content flows across the
// whole app shell. The week selector is the WeekTimeline snake (dots are the
// week numbers; clicking one loads that week's plan into the detail block
// below). The current week is selected by default.

// The plan tables carry **bold** and *italic* spans; render them without
// pulling in a Markdown parser for two inline patterns.
function RichText({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export default function HomePage({ variant, route = "" }) {
  const today = useMemo(startOfToday, []);
  const examDate = useMemo(() => parseISO(EXAM_DATE), []);
  const windowStart = useMemo(() => parseISO(WINDOW_START), []);

  const currentWeek = WEEKS.find((w) => statusOf(w, today) === "now");
  // The selected week lives in the URL ("#home/<n>"), like the Tests and
  // Drills pages hold their sub-state in the hash; absent or unknown falls
  // back to the current week. Clicking a dot or "Jump to current week"
  // rewrites the hash and App's hashchange listener feeds it back as `route`.
  const urlWeek = WEEKS.find((w) => route === `#home/${w.week}`);
  const week = urlWeek ?? currentWeek ?? WEEKS[0];
  const weekStatus = statusOf(week, today);
  const selectWeek = (n) => {
    window.location.hash = `#${variant}/home${n === null ? "" : `/${n}`}`;
  };

  const daysToExam = Math.round((examDate - today) / 86400000);
  const totalDays = Math.round((examDate - windowStart) / 86400000);
  const elapsedDays = Math.min(Math.max(Math.round((today - windowStart) / 86400000), 0), totalDays);
  const progressPct = totalDays > 0 ? Math.round((elapsedDays / totalDays) * 100) : 100;

  const isWeekend = today.getDay() === 0 || today.getDay() === 6;
  const dayHint = isWeekend
    ? "Weekend method: new material, one drill block, one timed set."
    : "Weekday method: 20–30 min recall — Daily 10 plus miss review.";

  return (
    <div className="flex flex-col gap-4">
      {/* Countdown + window progress */}
      <section className="card">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-4xl font-semibold text-sky-300">
            {daysToExam > 0 ? daysToExam : daysToExam === 0 ? "0" : "—"}
          </span>
          <span className="text-slate-300">
            {daysToExam === 0
              ? "exam day today"
              : daysToExam > 0
                ? "days to the SOA-C03 exam"
                : "exam date has passed"}
          </span>
          <span className="mono ml-auto text-slate-400">
            {formatDay(EXAM_DATE)} · Pearson VUE
          </span>
        </div>
        <div
          className="mt-3 h-2 w-full overflow-hidden rounded bg-slate-800"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
          aria-label="Study window elapsed"
        >
          <div className="h-full bg-sky-600" style={{ width: `${progressPct}%` }} />
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Study window {formatDay(WINDOW_START)} → {formatDay(EXAM_DATE)}: {elapsedDays} of{" "}
          {totalDays} days elapsed ({progressPct}%).
        </p>
      </section>

      {/* Week snake + selected week detail */}
      <section className="card">
        <WeekTimeline
          weeks={WEEKS}
          today={today}
          selected={week.week}
          onSelect={selectWeek}
        />

        <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-slate-700 pt-3">
          <h2 className="text-lg font-semibold">
            Week {week.week} · {week.dates}
          </h2>
          {weekStatus !== "now" && (
            <button
              type="button"
              className="btn px-2 py-0.5 text-xs"
              onClick={() => selectWeek(null)}
            >
              Jump to current week
            </button>
          )}
          <span className="ml-auto text-xs text-slate-400">today is {WEEKDAYS[today.getDay()]}</span>
        </div>

        <p className="mt-2 text-sm text-slate-300">
          <RichText text={week.focus} />
        </p>

        <div className="mt-3 flex flex-col gap-3">
          <div className="rounded border border-slate-700 bg-slate-950/40 p-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Weekdays (recall)
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              <RichText text={week.weekdays} />
            </p>
          </div>
          <div className="rounded border border-slate-700 bg-slate-950/40 p-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Weekend / PTO days
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              <RichText text={week.weekend} />
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          {week.domains.map((d) => (
            <span key={d} className="contents">
              <a
                className="btn px-2 py-0.5 text-xs"
                href={`#${variant}/drills/domain-${d}`}
                title={`Drills for ${DOMAIN_LABEL[d]}`}
              >
                Drills {DOMAIN_LABEL[d].split(" ")[0]}
              </a>
              <a
                className="btn px-2 py-0.5 text-xs"
                href={`#${variant}/tests/SOA-C03-domain-${d}`}
                title={`Question set for ${DOMAIN_LABEL[d]}`}
              >
                Set {DOMAIN_LABEL[d].split(" ")[0]}
              </a>
            </span>
          ))}
          {week.drills && (
            <span className="mono rounded border border-slate-700 px-2 py-0.5 text-slate-400">
              {week.drills}
            </span>
          )}
          {week.labs !== "—" && (
            <span className="mono rounded border border-slate-700 px-2 py-0.5 text-slate-400">
              {week.labs}
            </span>
          )}
          <span className="text-slate-500">{dayHint}</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <a href={`#${variant}/daily`} className="btn btn-primary">
            Resume: Daily 10
          </a>
          <a href={`#${variant}/drills`} className="btn">
            Drills
          </a>
          <a href={`#${variant}/tests`} className="btn">
            Tests
          </a>
        </div>
      </section>

      {/* Exam format */}
      <section className="card">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Exam format
        </h2>
        <ul className="flex flex-col gap-1 text-sm text-slate-300">
          {EXAM_FACTS.map((fact, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-sky-400">·</span>
              <span>{fact}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}