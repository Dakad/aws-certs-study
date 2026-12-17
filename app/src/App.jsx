import { useEffect, useState } from "react";
import TestsPage from "./pages/TestsPage.jsx";
import DailyPage from "./pages/DailyPage.jsx";
import DrillsPage from "./pages/DrillsPage.jsx";

const ROUTES = [
  { hash: "#daily", label: "Daily 10", Component: DailyPage },
  { hash: "#tests", label: "Practice tests", Component: TestsPage },
  { hash: "#drills", label: "Drills", Component: DrillsPage },
];

const SHORTCUTS = [
  ["?", "show / hide this help"],
  ["Esc", "close help"],
  ["j / ↓", "next question (tests page)"],
  ["k / ↑", "previous question (tests page)"],
  ["a–d or 1–4", "choose option of the focused question (tests page)"],
  ["t", "start / pause the timer of the open drill (drills page)"],
  ["r", "reveal the next hidden Find row (drills page)"],
];

function normalizeHash(hash) {
  const found = ROUTES.find(
    (r) => hash === r.hash || hash.startsWith(r.hash + "/")
  );
  return found ? hash : "#daily";
}

export default function App() {
  const [route, setRoute] = useState(() => normalizeHash(window.location.hash));
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const onHash = () => {
      const next = normalizeHash(window.location.hash);
      if (next !== window.location.hash) window.location.hash = next;
      setRoute(next);
    };
    window.addEventListener("hashchange", onHash);
    if (!window.location.hash) window.location.hash = "#daily";
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target.tagName || "").toLowerCase();
      const typing = tag === "input" || tag === "textarea" || tag === "select";
      if (e.key === "?" && !typing) {
        e.preventDefault();
        setShowHelp((v) => !v);
      } else if (e.key === "Escape") {
        setShowHelp(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const Active =
    ROUTES.find((r) => route === r.hash || route.startsWith(r.hash + "/"))
      ?.Component ?? DailyPage;

  return (
    <div className="min-h-screen px-[15%] py-4">
      <header className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-lg font-semibold">SOA-C03 practice</h1>
        <nav className="flex gap-1">
          {ROUTES.map((r) => (
            <a
              key={r.hash}
              href={r.hash}
              className={
                "rounded px-3 py-1.5 text-sm " +
                (route === r.hash
                  ? "bg-sky-700/50 font-medium"
                  : "text-slate-300 hover:bg-slate-800")
              }
            >
              {r.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="btn"
          onClick={() => setShowHelp((v) => !v)}
          title="Keyboard shortcuts (?)"
        >
          ?
        </button>
      </header>

      <Active route={route} />

      {showHelp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setShowHelp(false)}
        >
          <div
            className="card max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-2 font-semibold">Keyboard shortcuts</h2>
            <table className="text-sm">
              <tbody>
                {SHORTCUTS.map(([key, what]) => (
                  <tr key={key}>
                    <td className="mono pr-4 align-top text-sky-300">{key}</td>
                    <td className="text-slate-300">{what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-slate-400">
              Press ? or Esc to close. Progress lives in this browser only.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}