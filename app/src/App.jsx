import { useEffect, useState } from "react";
import { load, save } from "./lib/store.js";
import TestsPage from "./pages/v2/TestsPage.jsx";
import DailyPage from "./pages/v2/DailyPage.jsx";
import DrillsPage from "./pages/v2/DrillsPage.jsx";
import MissLogPage from "./pages/v2/MissLogPage.jsx";
import KnowledgePage from "./pages/KnowledgePage.jsx";
import HomePage from "./pages/v2/HomePage.jsx";

const THEMES = ["paper", "coffee", "phosphor", "riso"];

// "?theme=phosphor" in the URL sets the theme once, on load; the parameter is
// then stripped and the choice persists like any other app state.
function themeFromUrl() {
  const t = new URLSearchParams(window.location.search).get("theme");
  return THEMES.includes(t) ? t : null;
}

const BASE_ROUTES = [
  { hash: "#home", label: "Home", Component: HomePage },
  { hash: "#daily", label: "Daily 10", Component: DailyPage },
  { hash: "#tests", label: "Tests", Component: TestsPage },
  { hash: "#drills", label: "Drills", Component: DrillsPage },
];

// The knowledge center and the miss log are dev-only (knowledge: plan
// 2026-12-17-app-knowledge-center D4; miss log: same gate on 2026-12-18 —
// the Pages build keeps the phone nav to the four study routes): same gate as
// the mocks content in lib/content.js. In a production build
// import.meta.env.DEV is false, so these nav entries and routes are dropped
// and the knowledge/miss-log content stays out of the bundle.
const DEV_ROUTES = import.meta.env.DEV
  ? [
      { hash: "#knowledge", label: "Knowledge", Component: KnowledgePage },
      { hash: "#misses", label: "Miss log", Component: MissLogPage },
    ]
  : [];

const ROUTES = [...BASE_ROUTES, ...DEV_ROUTES];

const SHORTCUTS = [
  ["?", "show / hide this help"],
  ["Esc", "close help"],
  ["j / ↓", "next question (tests page)"],
  ["k / ↑", "previous question (tests page)"],
  ["a–d or 1–4", "choose option of the focused question (tests page)"],
  ["t", "start / pause the timer of the open drill (drills page)"],
  ["r", "reveal the next hidden Find row (drills page)"],
];

// Hash shapes: "#home", "#daily", "#tests/<id>", "#drills/<file>/<drill>".
// The retired "#v1/…" and "#v2/…" prefixed forms still parse (old bookmarks
// keep working); the app rewrites them to the bare canonical form.
function parseHash(hash) {
  const bare = hash.replace(/^#(v1|v2)\//, "#");
  const found = ROUTES.find((r) => bare === r.hash || bare.startsWith(r.hash + "/"));
  return found ? bare.slice(1) : "daily";
}

export default function App() {
  // Without a hash in the URL, open on Home.
  const [page, setPage] = useState(() =>
    window.location.hash ? parseHash(window.location.hash) : "home"
  );
  const [showHelp, setShowHelp] = useState(false);
  const [theme, setTheme] = useState(() => themeFromUrl() ?? (() => {
    const saved = load("theme", "paper");
    return THEMES.includes(saved) ? saved : "paper";
  })());

  // Themes are palette overrides in index.css keyed by [data-theme]. The
  // choice lives in the URL ("?theme=<name>"), like the page lives in the
  // hash: shareable links, stable across reloads, updated on every cycle.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    save("theme", theme);
    const params = new URLSearchParams(window.location.search);
    if (params.get("theme") !== theme) {
      params.set("theme", theme);
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}?${params.toString()}${window.location.hash}`
      );
    }
  }, [theme]);

  const cycleTheme = () =>
    setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]);

  // Keep the URL canonical: "#daily", "#drills/domain-4/DR12", etc. A hash
  // change is a navigation to a new view, so start that view at the top: the
  // browser only moves the viewport on a hash change when an element matches
  // the fragment, and route hashes like "#knowledge/concepts/…" match none,
  // so without this every page keeps the previous view's scroll offset (the
  // reader lands mid-document after a prev/next jump).
  useEffect(() => {
    const onHash = () => {
      setPage(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const canonical = `#${page}`;
    if (canonical !== window.location.hash) window.location.hash = canonical;
  }, [page]);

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

  const route = ROUTES.find(
    (r) =>
      page === r.hash.slice(1) || page.startsWith(r.hash.slice(1) + "/")
  );
  const Active = route?.Component ?? DailyPage;
  // Pages parse their own sub-state from this hash ("#drills/domain-4/DR12").
  const pageHash = `#${page}`;

  return (
    <div className="min-h-screen px-[5%] py-4">
      <header className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-lg font-semibold">SOA-C03 practice</h1>
        <nav className="flex flex-wrap gap-1">
          {ROUTES.map((r) => (
            <a
              key={r.hash}
              href={r.hash}
              className={
                "rounded px-3 py-1.5 text-sm " +
                (route?.hash === r.hash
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
          onClick={cycleTheme}
          title="Cycle color theme"
        >
          theme: {theme}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => setShowHelp((v) => !v)}
          title="Keyboard shortcuts (?)"
        >
          ?
        </button>
      </header>

      <Active route={pageHash} />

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
