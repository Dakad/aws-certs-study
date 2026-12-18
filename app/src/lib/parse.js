// Shared parser for practice test files and drill files.
// Used by the app (src/) and by scripts/parse-check.mjs (plain node).
// Formats are defined in the restart plan, Parts 5.1 and 6.2; the app and the
// parse check both depend on them, so keep the two in sync.

const FENCE_RE = /^\s*(```|~~~)/;

// Split markdown into `## ` sections, ignoring headings inside fenced code.
export function splitSections(markdown) {
  const lines = String(markdown).split(/\r?\n/);
  const sections = [];
  let current = null;
  let inFence = false;
  let fenceMarker = "";
  for (const line of lines) {
    const fence = line.match(FENCE_RE);
    if (fence) {
      if (!inFence) {
        inFence = true;
        fenceMarker = fence[1];
      } else if (line.trim().startsWith(fenceMarker)) {
        inFence = false;
        fenceMarker = "";
      }
    }
    if (!inFence && /^## /.test(line)) {
      current = { title: line.slice(3).trim(), body: [] };
      sections.push(current);
    } else if (current) {
      current.body.push(line);
    }
  }
  return sections;
}

export function firstTitle(markdown) {
  const m = String(markdown).match(/^# (.+)$/m);
  return m ? m[1].trim() : "";
}

const OPTION_RE = /^- ([A-D])\.\s*(.*)$/;
const LEVEL_RE = /`([a-zA-Z]+)`/;
const KEY_ENTRY_RE = /^\*\*(\d+)\.\s*(?:([A-D])\.)?\*\*\s*(.*)$/;
const SOURCE_RE = /^Source:\s*(.*)$/;

// Source lines end with sentence punctuation and some carry two URLs
// ("url1 and url2"). Pull the bare URLs out so hrefs are never polluted.
export function sourceUrls(source) {
  return String(source ?? "")
    .match(/https?:\/\/\S+/g)
    ?.map((u) => u.replace(/[.,;:]+$/, "")) ?? [];
}

// Parse a practice test file into { title, questions, keys }.
// A question: { n, level, typed, stem (raw lines), options: [{key, text}] }.
// A key: { n, letter, explanation, domain, source }.
export function parseTest(markdown) {
  const title = firstTitle(markdown);
  const sections = splitSections(markdown);
  const qSection = sections.find((s) => s.title === "Questions");
  const kSection = sections.find((s) => s.title.startsWith("Answer key"));

  const questions = [];
  if (qSection) {
    let current = null;
    let state = "before-level"; // before-level -> level -> stem -> options
    for (const line of qSection.body) {
      const qHead = line.match(/^### (\d+)\.?/);
      if (qHead) {
        current = {
          n: Number(qHead[1]),
          level: "",
          typed: false,
          stem: [],
          options: [],
        };
        questions.push(current);
        state = "before-level";
        continue;
      }
      if (!current) continue;
      const opt = line.match(OPTION_RE);
      if (opt) {
        current.options.push({ key: opt[1], text: opt[2] });
        state = "options";
        continue;
      }
      if (state === "before-level" && line.trim() !== "") {
        const lvl = line.match(LEVEL_RE);
        current.level = lvl ? lvl[1] : "";
        current.typed = /typed/i.test(line);
        state = "stem";
        continue;
      }
      if (state === "stem" || state === "before-level") {
        // Blank source lines become visible gaps under whitespace-pre-wrap;
        // drop them so stems start and flow tight.
        if (line.trim() !== "") current.stem.push(line);
      }
    }
  }

  const keys = [];
  const keyByN = new Map();
  if (kSection) {
    let current = null;
    for (const line of kSection.body) {
      const entry = line.match(KEY_ENTRY_RE);
      if (entry) {
        current = {
          n: Number(entry[1]),
          letter: entry[2] || null,
          explanation: entry[3].trim(),
          domain: null,
          source: null,
        };
        const dom = current.explanation.match(/Domain (\d)\./);
        if (dom) current.domain = Number(dom[1]);
        keys.push(current);
        keyByN.set(current.n, current);
        continue;
      }
      const src = line.match(SOURCE_RE);
      if (src && current && !current.source) {
        current.source = src[1].trim();
        continue;
      }
      if (current && line.trim() !== "" && !src) {
        // Continuation lines keep their newline: renderers show explanations
        // with whitespace-pre-line, so authors control the layout (one statement
        // per line for enumerated explanations).
        current.explanation += "\n" + line.trim();
        const dom = line.match(/Domain (\d)\./);
        if (dom && current.domain === null) current.domain = Number(dom[1]);
      }
    }
  }

  // The trailing "Domain N." tag on an explanation is machine-readable
  // metadata for the key's domain field (extracted above), not prose: strip it
  // from what the app displays. The domain itself stays on the key.
  for (const k of keys) {
    k.explanation = k.explanation.replace(/\s*Domain \d\.\s*$/, "").trim();
  }

  return { title, questions, keys, keyByN };
}

const DRILL_HEAD_RE =
  /^DR(\d+) \(([^)]+)\): (.+?) \((\d+) min(.*)\)$/;

// Parse one drill file into { drills: [{ id, task, title, minutes, ... }] }.
export function parseDrills(markdown) {
  const sections = splitSections(markdown);
  const drills = [];
  for (const section of sections) {
    const head = section.title.match(DRILL_HEAD_RE);
    if (!head) continue;
    const body = section.body.join("\n");

    const costMatch = body.match(/\*\*Cost:\*\*([\s\S]*?)\*\*Setup:\*\*([\s\S]*?)\*\*Teardown:\*\*([\s\S]*?)(?:\n\s*\n|\n\|)/);
    const costSetup = costMatch
      ? {
          cost: costMatch[1].trim(),
          setup: costMatch[2].trim(),
          teardown: costMatch[3].trim(),
        }
      : null;

    // Find table: consecutive table rows after the header row.
    const tableLines = section.body.filter((l) => /^\s*\|/.test(l));
    const findRows = [];
    for (const row of tableLines) {
      const cells = row
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim());
      if (cells.length < 2) continue;
      if (/^[-: ]+$/.test(cells[0])) continue; // separator row
      if (/^find$/i.test(cells[0])) continue; // header row
      findRows.push({ find: cells[0], answer: cells.slice(1).join(" | ") });
    }

    // Numbered steps (single-line entries in the current format).
    const steps = [];
    for (const line of section.body) {
      const step = line.match(/^\s*(\d+)\.\s+(.*)$/);
      if (step) steps.push({ n: Number(step[1]), text: step[2] });
    }

    // Good answer: from its label to the end of the section.
    const gaIndex = section.body.findIndex((l) =>
      /^\s*\*\*Good answer:/.test(l)
    );
    const goodAnswer =
      gaIndex >= 0
        ? section.body
            .slice(gaIndex)
            .join("\n")
            .replace(/^\s*\*\*Good answer:\*\*\s*/, "")
            .trim()
        : "";

    drills.push({
      id: `DR${head[1]}`,
      num: Number(head[1]),
      task: head[2],
      title: head[3],
      minutes: Number(head[4]),
      note: head[5].trim(),
      costSetup,
      findRows,
      steps,
      goodAnswer,
    });
  }
  return drills;
}