// Content loading: Markdown question sets, drills, and (dev only) mocks.
// Content is read at build time with import.meta.glob (restart plan Part 7.1).
import { parseTest, parseDrills, firstTitle } from "./parse.js";

const testModules = import.meta.glob("../../../aws-cloudops/practice/tests/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

// Mocks are dev-only: the GitHub Pages build (import.meta.env.DEV === false)
// must never include them (restart plan Parts 5.4 and 7.1).
const mockModules = import.meta.env.DEV
  ? import.meta.glob("../../../aws-cloudops/practice/mocks/*.md", {
      query: "?raw",
      import: "default",
      eager: true,
    })
  : {};

const drillModules = import.meta.glob("../../../aws-cloudops/practice/drills/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function fileBase(path) {
  return path.split("/").pop().replace(/\.md$/, "");
}

export function loadTests() {
  return Object.entries(testModules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, raw]) => ({
      path,
      id: fileBase(path),
      isMock: false,
      ...parseTest(raw),
    }));
}

export function loadMocks() {
  return Object.entries(mockModules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, raw]) => ({
      path,
      id: fileBase(path),
      isMock: true,
      ...parseTest(raw),
    }));
}

export function loadDrills() {
  return Object.entries(drillModules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, raw]) => ({
      path,
      id: fileBase(path),
      title: firstTitle(raw),
      drills: parseDrills(raw),
    }));
}