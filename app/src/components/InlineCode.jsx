// Renders inline `code` spans from Markdown source as <code> chips, the way a
// Markdown preview shows them; text outside backticks passes through untouched.
export default function InlineCode({ text }) {
  const parts = String(text ?? "").split(/`([^`]+)`/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className="mono rounded bg-slate-800 px-1 py-0.5">
            {part}
          </code>
        ) : (
          part
        )
      )}
    </>
  );
}