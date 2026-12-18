import { useEffect, useState } from "react";
import { load, save } from "./lib/store.js";
import TestsPage from "./pages/TestsPage.jsx";
import DailyPage from "./pages/DailyPage.jsx";
import DrillsPage from "./pages/DrillsPage.jsx";
import KnowledgePage from "./pages/KnowledgePage.jsx";
import DailyPageV2 from "./pages/v2/DailyPage.jsx";
import TestsPageV2 from "./pages/v2/TestsPage.jsx";
import DrillsPageV2 from "./pages/v2/DrillsPage.jsx";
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

// The knowledge center is dev-only (plan 2026-12-17-app-knowledge-center D4):
// same gate as the mocks content in lib/content.js. In a production build
// import.meta.env.DEV is false, so the nav entry and route are dropped and
// the knowledge globs stay empty — no knowledge content ships.
const ROUTES = import.meta.env.DEV
  ? [...BASE_ROUTES, { hash: "#knowledge", label: "Knowledge", Component: KnowledgePage }]
  : BASE_ROUTES;

// v2 redesigns live under "#v2/<page>"; legacy hashes ("#daily") mean v1.
const V2_PAGES = {
  "#daily": DailyPageV2,
  "#tests": TestsPageV2,
  "#drills": DrillsPageV2,
};

const SHORTCUTS = [
  ["?", "show / hide this help"],
  ["Esc", "close help"],
  ["j / ↓", "next question (tests page)"],
  ["k / ↑", "previous question (tests page)"],
  ["a–d or 1–4", "choose option of the focused question (tests page)"],
  ["t", "start / pause the timer of the open drill (drills page)"],
  ["r", "reveal the next hidden Find row (drills page)"],
];

// Hash shapes: "#v1/daily", "#v2/drills/domain-4/DR12", and legacy
// "#daily"/"#tests/x" (mapped to v1). Returns { variant, page } where page
// is the hash without its leading "#" ("daily", "drills/domain-4/DR12").
function parseHash(hash) {
  const m = hash.match(/^#(v1|v2)(?:\/([a-z]+))?(?:\/(.*))?$/);
  if (m) {
    const variant = m[1];
    const page = m[2] && ROUTES.some((r) => r.hash === `#${m[2]}`) ? m[2] : "daily";
    const rest = (m[3] ?? "").replace(/^\/+|\/+$/g, "");
    return { variant, page: rest ? `${page}/${rest}` : page };
  }
  const found = ROUTES.find((r) => hash === r.hash || hash.startsWith(r.hash + "/"));
  return { variant: "v1", page: found ? hash.slice(1) : "daily" };
}

export default function App() {
  // Without a hash in the URL, restore the last-used variant from storage.
  const [loc, setLoc] = useState(() => {
    if (!window.location.hash) {
      // v2 is the current design; v1 is deprecated (TODO in AGENTS.md) but
      // stays routable until removed. The stored choice still wins. Home is
      // the entry page for both variants: it is schedule-only and renders the
      // same component either way.
      return { variant: load("variant", "v2") === "v2" ? "v2" : "v1", page: "home" };
    }
    return parseHash(window.location.hash);
  });
  const [showHelp, setShowHelp] = useState(false);
  const [theme, setTheme] = useState(() => themeFromUrl() ?? (() => {
    const saved = load("theme", "paper");
    return THEMES.includes(saved) ? saved : "paper";
  })());

  // Themes are palette overrides in index.css keyed by [data-theme]. The
  // choice lives in the URL ("?theme=<name>"), like variant/page live in the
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

  // Keep the URL canonical: "#v1/daily", "#v2/drills/domain-4/DR12", etc.
  useEffect(() => {
    const onHash = () => setLoc(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const canonical = `#${loc.variant}/${loc.page}`;
    if (canonical !== window.location.hash) window.location.hash = canonical;
    save("variant", loc.variant); // remember the current version across visits
  }, [loc]);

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
      loc.page === r.hash.slice(1) || loc.page.startsWith(r.hash.slice(1) + "/")
  );
  const V2Component = loc.variant === "v2" ? V2_PAGES[route?.hash] : undefined;
  const Active = V2Component ?? route?.Component ?? DailyPage;
  // Pages parse their own sub-state from this hash ("#drills/domain-4/DR12");
  // the variant lives in the App-level URL, pages add it back when writing.
  const pageHash = `#${loc.page}`;

  const switchVariant = (variant) => {
    window.location.hash = `#${variant}/${route?.hash.slice(1) ?? "daily"}`;
  };

  return (
    <div className="min-h-screen px-[5%] py-4">
      <header className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-lg font-semibold">SOA-C03 practice</h1>
        <nav className="flex flex-wrap gap-1">
          {ROUTES.map((r) => (
            <a
              key={r.hash}
              href={`#${loc.variant}/${r.hash.slice(1)}`}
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
          className={"btn " + (loc.variant === "v2" ? "btn-primary" : "")}
          onClick={() => switchVariant(loc.variant === "v1" ? "v2" : "v1")}
          title="Switch design variant, keeping the current page"
        >
          {loc.variant}
        </button>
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

      <Active route={pageHash} variant={loc.variant} />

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
