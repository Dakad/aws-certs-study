// Pure helpers for the WeekTimeline snake layout. Kept in .js (not .jsx) so
// node --test can import them from app/test/timeline.test.js.

// Column count for the boustrophedon grid at a given container width:
// phones get a plain vertical stack, wider screens snake in 2, 3 or 5 columns.
export function colsForWidth(width) {
  if (width < 480) return 1;
  if (width < 900) return 2;
  if (width < 1400) return 3;
  return 5;
}

// Dashed connector between two dot centres. Same-row neighbours get an arch,
// row-to-row transitions (same column, boustrophedon order) get a lateral
// S-curve; the bow/lateral offsets alternate and vary per segment so the line
// reads hand-drawn rather than gridded.
export function pathFor(p0, p1, sameRow, i) {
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

// Vertical and horizontal stagger per week index (cycles): breaks the perfectly
// gridded look so dots sit at varying heights and offsets. Amplitudes stay
// inside the row/column gaps so neighbours never collide.
export const JITTER = [0, -14, 10, -8, 14, -10, 6, -14, 8];
export const JITTER_X = [0, 10, -8, 14, -14, 6, -6, 10, -10];