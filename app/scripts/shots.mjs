// Screenshot harness for the practice app: captures the v2 pages in each theme
// against a running dev server (mise run app:dev) into ../screenshots/. Dev
// tooling only — never imported by the app bundle. Drives the system Chromium
// via the playwright-core devDependency; override the browser with CHROME_PATH,
// the themes with THEMES (comma-separated), the server URL with APP_URL.
// Usage: from app/, with the dev server running: node scripts/shots.mjs
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const BASE = process.env.APP_URL ?? "http://localhost:5173/";
const EXE = process.env.CHROME_PATH ?? "/Applications/Chromium.app/Contents/MacOS/Chromium";
const THEMES = (process.env.THEMES ?? "phosphor,riso")
  .split(",")
  .map((t) => t.trim())
  .filter(Boolean);
const OUT = fileURLToPath(new URL("../screenshots/", import.meta.url));
const VIEW = { width: 1440, height: 900 };

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: EXE, headless: true });

async function shot({ theme, name, hash, fullPage = false, act }) {
  const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(String(e));
    console.error(`  PAGE ERROR (${theme}-${name}):`, String(e).split("\n")[0]);
  });
  await page.goto(`${BASE}?theme=${theme}${hash}`, { waitUntil: "load" });
  await page.waitForSelector("header h1");
  await page.waitForTimeout(600); // React render + fonts settle
  if (act) {
    try {
      await act(page);
    } catch (e) {
      const btns = await page
        .locator("button")
        .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") || el.textContent.slice(0, 30)));
      console.error(`ACT FAILED ${theme}-${name}: ${String(e).split("\n")[0]}`);
      console.error("URL:", page.url());
      console.error("BUTTONS:", JSON.stringify(btns));
      throw e;
    }
  }
  await page.screenshot({ path: `${OUT}/${theme}-${name}.png`, fullPage });
  await ctx.close();
  console.log(`ok  ${theme}-${name}.png${errors.length ? `  PAGE ERRORS: ${errors.join("; ")}` : ""}`);
}

// Per-page interaction scripts: each leaves a visible interaction state behind.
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

for (const theme of THEMES) {
  await shot({ theme, name: "home", hash: "#v2/home", fullPage: true, act: acts.home });
  await shot({ theme, name: "tests", hash: "#v2/tests", act: acts.tests });
  await shot({ theme, name: "drills", hash: "#v2/drills", act: acts.drills });
  await shot({ theme, name: "daily", hash: "#v2/daily", act: acts.daily });
  await shot({ theme, name: "knowledge", hash: "#v2/knowledge", act: acts.knowledge });
}

await browser.close();
console.log("done");