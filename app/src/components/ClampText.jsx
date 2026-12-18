import { useLayoutEffect, useRef } from "react";

// Truncates `text` to at most `lines` rendered lines, appending a literal
// "..." only when the text actually overflows. Engine-neutral on purpose:
// -webkit-line-clamp (what Tailwind's line-clamp-* emits) is ignored by
// Gecko, so the line count is measured with standard DOM instead —
// Range line boxes plus a ResizeObserver for width changes. When it
// truncates, the full text goes on the element's native title attribute,
// so hovering reveals it in both engines without shifting layout.
export default function ClampText({ text, lines = 2 }) {
  const ref = useRef(null);
  const textRef = useRef(text);
  textRef.current = text;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const lineCount = () => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const tops = new Set();
      for (const r of range.getClientRects()) tops.add(Math.round(r.top));
      return tops.size;
    };

    const compute = () => {
      const full = textRef.current;
      el.textContent = full;
      let next = full;
      if (lineCount() > lines) {
        // Binary-search the longest word prefix that fits, with "..." appended.
        const words = full.split(/\s+/);
        let lo = 0;
        let hi = words.length;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          el.textContent = words.slice(0, mid).join(" ") + "...";
          if (lineCount() <= lines) lo = mid;
          else hi = mid - 1;
        }
        next = words.slice(0, lo).join(" ") + "...";
      }
      if (el.textContent !== next) el.textContent = next;
      // Native tooltip only when truncated; empty title hides it otherwise.
      el.title = next === full ? "" : full;
    };

    compute();
    // Observe the block parent, not the inline span: the parent's width is
    // what changes when the layout reflows, and it re-fires on truncation
    // changes without looping (compute is idempotent).
    const ro = new ResizeObserver(compute);
    ro.observe(el.parentElement ?? el);
    return () => ro.disconnect();
  }, [text, lines]);

  return <span ref={ref} />;
}