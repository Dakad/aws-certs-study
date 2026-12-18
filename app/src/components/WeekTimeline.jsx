import { useLayoutEffect, useRef, useState } from "react";
import { MILESTONES } from "../lib/schedule.js";
import { statusOf } from "../lib/dates.js";

// Boustrophedon week selector ("snake line"): week-number dots laid out in
// rows whose reading direction alternates (left→right, then right→left), with
// dashed SVG curves connecting consecutive dots. The curves are measured from
// the rendered dot positions (ResizeObserver), so the snake follows whatever
// column count the width produces: 1 col on phones (plain vertical dashed
// line), 2, 3, or 5 columns as the page gets wider.
//
// The dot *is* the week number and the click target; clicking a dot calls
// onSelect and the parent renders that week's detail below. Milestone weeks
// carry an amber ring; the current week carries a sky outline.

function colsForWidth(width) {
  if (width < 480) return 1;
  if (width < 900) return 2;
  if (width < 1400) return 3;
  return 5;
}

// Dashed connector between two dot centres. Same-row neighbours get an arch,
// row-to-row transitions (same column, boustrophedon order) get a lateral
// S-curve; the bow/lateral offsets alternate and vary per segment so the line
// reads hand-drawn rather than gridded.
function pathFor(p0, p1, sameRow, i) {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const sign = i % 2 === 0 ? 1 : -1;
  if (sameRow) {
    const bow = sign * (10 + ((i * 5) % 12));
    return `M ${p0.x} ${p0.y} C ${p0.x + dx * 0.25} ${p0.y - bow}, ${p0.x + dx * 0.75} ${p1.y - bow}, ${p1.x} ${p1.y}`;
  }
  const lat = sign * (8 + ((i * 7) % 10));
  return `M ${p0.x} ${p0.y} C ${p0.x + lat} ${p0.y + dy * 0.45}, ${p1.x - lat} ${p1.y - dy * 0.45}, ${p1.x} ${p1.y}`;
}

// Vertical stagger per week index (cycles): breaks the perfectly gridded look
// so dots sit at varying heights like a hand-drawn snake. Amplitude stays
// inside the row gap so neighbouring rows never collide.
const JITTER = [0, -14, 10, -8, 14, -10, 6, -14, 8];
const JITTER_X = [0, 10, -8, 14, -14, 6, -6, 10, -10];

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
              className={
                "flex w-full cursor-pointer flex-wrap items-center justify-center gap-2 rounded px-1 py-1 hover:bg-slate-800/30"
              }
              style={{
                gridRow: row + 1,
                gridColumn: visualCol,
                transform: `translate(${JITTER_X[i % JITTER_X.length]}px, ${JITTER[i % JITTER.length]}px)`,
              }}
            >
              <span
                data-dot
                className={
                  "flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 text-lg font-semibold " +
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
                {w.week}
              </span>
              <span
                className={
                  "text-xs " + (isSelected ? "font-medium text-slate-100" : "text-slate-400")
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