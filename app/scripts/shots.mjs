// Screenshot harness for the practice app: captures pages as PNGs named
// "<theme>-<page>.png" into ../screenshots/ (override with --out / SHOTS_OUT).
// Dev tooling only — never imported by the app bundle. Drives the system
// Chromium via the playwright-core devDependency; override the browser with
// CHROME_PATH.
//
// Targets (optional, repeatable):
//   app route   "tests", "#drills", "drills/domain-4/DR12" — captured from
//               the dev server (APP_URL, default http://localhost:5173/)
//               once per theme in --themes. The bare hash is the canonical
//               form; retired "#v1/…"/"#v2/…" prefixed targets still parse
//               and are normalized to the bare form here.
//   full URL    "https://host/#tests" — captured as given; a theme is
//               appended (?theme=…) only when the URL carries none.
// With no targets, the six app pages are captured.
//
// Usage: mise run app:shots -- [targets…] [--themes a,b] [--out DIR] [--url URL]
//   or: node scripts/shots.mjs [same args]   (dev server must run for routes)
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `usage: node scripts/shots.mjs [targets…] [options]

targets:  app route ("tests", "drills/domain-4/DR12") captured from the dev
          server once per theme; or a full URL ("https://host/#tests")
          captured as given
options:
  --themes a,b   themes to capture (default: phosphor,riso; env THEMES)
  --out DIR      output directory (default: app/screenshots; env SHOTS_OUT)
  --url URL      base URL for route targets (env APP_URL, default
                  http://localhost:5173/)
`;

const argv = process.argv.slice(2);
let themes = (process.env.THEMES ?? "phosphor,riso").split(",").map((t) => t.trim()).filter(Boolean);
let base = process.env.APP_URL ?? "http://localhost:5173/";
let out = fileURLToPath(new URL("../screenshots/", import.meta.url));
const targets = [];
for (let i = 0; i < argv.length; i += 1) {
  const a = argv[i];
  if (a === "--themes") themes = (argv[(i += 1)] ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  else if (a === "--out") out = resolve(argv[(i += 1)] ?? out);
  else if (a === "--url") base = argv[(i += 1)] ?? base;
  else if (a === "--help" || a === "-h") {
    console.log(USAGE);
    process.exit(0);
  } else targets.push(a);
}
if (!themes.length) themes = ["phosphor"];
mkdirSync(out, { recursive: true });

// Per-page interaction scripts: each leaves a visible interaction state behind.
// Keyed by the page segment of a "#<page>" route.
const acts = {
  // Home: select a future week (W8 = exam week) so the selection state shows.
  home: async (page) => {
    await page.getByRole("button", { name: /^Week 8,/ }).click();
    await page.waitForTimeout(500);
  },
  // Tests: switch to the focus view, answer Q1 and Q2 with the keyboard
  // shortcuts (a–d), leaving the navigator showing answered cells.
  tests: async (page) => {
    await page.getByRole("button", { name: "focus", exact: true }).click();
    await page.waitForTimeout(400);
    await page.keyboard.press("a"); // answer Q1
    await page.waitForTimeout(200);
    await page.keyboard.press("j"); // focus Q2
    await page.waitForTimeout(500); // smooth scroll
    await page.keyboard.press("b"); // answer Q2
    await page.waitForTimeout(300);
  },
  // Drills: open D4 Security, open DR12, start its clock, reveal one Find row.
  drills: async (page) => {
    await page.locator("button", { hasText: "D4 Security" }).first().click();
    await page.waitForTimeout(400);
    await page.locator("aside button", { hasText: "DR12" }).first().click();
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.waitForTimeout(1200); // let the clock tick past 0:00
    await page.keyboard.press("r"); // reveal the first Find row
    await page.waitForTimeout(300);
  },
  // Daily 10: start a draw and answer the first question.
  daily: async (page) => {
    await page.getByRole("button", { name: "New draw", exact: true }).click();
    await page.waitForTimeout(400);
    await page.locator('main input[type="radio"]').first().click();
    await page.waitForTimeout(300);
  },
  // Knowledge: open the DynamoDB service page from the sidebar.
  knowledge: async (page) => {
    await page.locator("button", { hasText: /dynamo/i }).first().click();
    await page.waitForTimeout(1000); // mermaid render
  },
};

// The six app pages, in gallery order (knowledge and miss log are dev-only;
// the harness captures them from the dev server like the v1-era gallery did).
const PAGES = [
  { key: "home", hash: "#home", fullPage: true },
  { key: "tests", hash: "#tests" },
  { key: "drills", hash: "#drills" },
  { key: "daily", hash: "#daily" },
  { key: "knowledge", hash: "#knowledge" },
  { key: "misses", hash: "#misses" },
];

const sanitize = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "page";

// "#home", "#drills/domain-4/DR12", or a retired "#v1/…"/"#v2/…" form →
// the page segment used as act key.
const pageKeyOf = (hash) => hash.replace(/^#(v1|v2)\//, "#").split("/")[0].slice(1);

// Build the capture list from targets (or the default gallery).
const jobs = [];
if (targets.length) {
  for (const t of targets) {
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) {
      // Full URL: captured as given; themes appended only when the URL has none.
      const u = new URL(t);
      for (const th of u.searchParams.has("theme") ? [null] : themes) {
        if (th) u.searchParams.set("theme", th);
        jobs.push({
          name: th ? `${th}-${sanitize(`${u.hostname}${u.pathname}${u.hash}`)}` : sanitize(`${u.hostname}${u.pathname}${u.hash}`),
          url: u.toString(),
          act: acts[pageKeyOf(u.hash)],
        });
      }
    } else {
      // App route: bare hash is the canonical form; retired "#v1/…"/"#v2/…"
      // prefixed targets are normalized so they still resolve and name well.
      let hash = t.startsWith("#") ? t : `#${t}`;
      hash = hash.replace(/^#(v1|v2)\//, "#");
      const key = pageKeyOf(hash);
      for (const th of themes) {
        jobs.push({ name: `${th}-${acts[key] ? key : sanitize(hash)}`, url: `${base}?theme=${th}${hash}`, act: acts[key] });
      }
    }
  }
} else {
  for (const th of themes) {
    for (const p of PAGES) {
      jobs.push({ name: `${th}-${p.key}`, url: `${base}?theme=${th}${p.hash}`, fullPage: p.fullPage, act: acts[p.key] });
    }
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/Applications/Chromium.app/Contents/MacOS/Chromium", headless: true });

for (const job of jobs) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(String(e));
    console.error(`  PAGE ERROR (${job.name}):`, String(e).split("\n")[0]);
  });
  await page.goto(job.url, { waitUntil: "load" });
  await page.waitForSelector("header h1");
  await page.waitForTimeout(600); // React render + fonts settle
  if (job.act) {
    try {
      await job.act(page);
    } catch (e) {
      const btns = await page
        .locator("button")
        .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") || el.textContent.slice(0, 30)));
      console.error(`ACT FAILED ${job.name}: ${String(e).split("\n")[0]}`);
      console.error("URL:", page.url());
      console.error("BUTTONS:", JSON.stringify(btns));
      throw e;
    }
  }
  await page.screenshot({ path: resolve(out, `${job.name}.png`), fullPage: Boolean(job.fullPage) });
  await ctx.close();
  console.log(`ok  ${job.name}.png${errors.length ? `  PAGE ERRORS: ${errors.join("; ")}` : ""}`);
}

await browser.close();
console.log("done");