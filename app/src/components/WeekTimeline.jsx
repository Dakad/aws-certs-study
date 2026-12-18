import { useLayoutEffect, useRef, useState } from "react";
import { MILESTONES } from "../lib/schedule.js";
import { statusOf } from "../lib/dates.js";
import { colsForWidth, pathFor, JITTER, JITTER_X } from "../lib/timeline.js";

// Boustrophedon week selector ("snake line"): week-number dots laid out in
// rows whose reading direction alternates (left→right, then right→left), with
// dashed SVG curves connecting consecutive dots. The curves are measured from
// the rendered dot positions (ResizeObserver), so the snake follows whatever
// column count the width produces: 1 col on phones (plain vertical dashed
// line), 2, 3, or 5 columns as the page gets wider. Layout geometry lives in
// lib/timeline.js so node --test can cover it.
//
// The dot *is* the week number and the click target; clicking a dot calls
// onSelect and the parent renders that week's detail below. Milestone weeks
// carry an amber ring; the current week carries a sky outline.

export default function WeekTimeline({ weeks, today, selected, onSelect }) {
  const containerRef = useRef(null);
  const dotRefs = useRef([]);
  const [cols, setCols] = useState(3);
  const [centers, setCenters] = useState([]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const measure = () => {
      setCols(colsForWidth(el.clientWidth));
      const box = el.getBoundingClientRect();
      setCenters(
        dotRefs.current.map((btn) => {
          const dot = btn?.querySelector("[data-dot]");
          if (!dot) return null;
          const r = dot.getBoundingClientRect();
          return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
        })
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cols]);

  const milestoneWeeks = new Set(MILESTONES.map((m) => m.week));

  return (
    <div ref={containerRef} className="relative">
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full text-slate-600"
        aria-hidden
      >
        {centers.map((p, i) => {
          const q = centers[i + 1];
          if (!p || !q) return null;
          const sameRow = Math.floor(i / cols) === Math.floor((i + 1) / cols);
          return (
            <path
              key={i}
              d={pathFor(p, q, sameRow, i)}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeDasharray="3 6"
            />
          );
        })}
      </svg>
      <div
        className="grid gap-x-2 gap-y-10"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {weeks.map((w, i) => {
          const row = Math.floor(i / cols);
          const pos = i % cols;
          // Boustrophedon: even rows place left→right, odd rows right→left.
          const visualCol = row % 2 === 0 ? pos + 1 : cols - pos;
          const st = statusOf(w, today);
          const isSelected = w.week === selected;
          const hasMilestone = milestoneWeeks.has(w.week);
          return (
            <button
              key={w.week}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              type="button"
              onClick={() => onSelect(w.week)}
              aria-pressed={isSelected}
              aria-label={`Week ${w.week}, ${w.dates}`}
              title={w.dates}
              className={"group flex w-full cursor-pointer flex-wrap items-center justify-center gap-2 rounded px-1 py-1"}
              style={{
                gridRow: row + 1,
                gridColumn: visualCol,
                transform: `translate(${JITTER_X[i % JITTER_X.length]}px, ${JITTER[i % JITTER.length]}px)`,
              }}
            >
              <span
                data-dot
                className={
                  "flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 text-lg font-semibold group-hover:border-sky-400 " +
                  // Text colors use the theme-overridden slate ramp (slate-100/300/400)
                  // so dots stay readable on every theme; slate-200 is not themed.
                  (isSelected
                    ? "border-sky-300 bg-sky-600/50 text-slate-100"
                    : st === "past"
                      ? "border-slate-600 bg-slate-800 text-slate-400 opacity-75"
                      : "border-slate-500 bg-slate-900 text-slate-300") +
                  (hasMilestone ? " ring-2 ring-amber-400" : "") +
                  (st === "now" ? " outline outline-2 outline-offset-2 outline-sky-300" : "")
                }
              >
                W{w.week}
              </span>
              <span
                className={
                  // The chip background matches the card, so the dashed
                  // connector passes behind the label instead of through it.
                  "rounded bg-slate-900 px-1 text-xs " +
                  (isSelected ? "font-medium text-slate-100" : "text-slate-400")
                }
              >
                {w.dates}
                {st === "now" && <span className="ml-1 uppercase text-sky-300">now</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}