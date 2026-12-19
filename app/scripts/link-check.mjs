#!/usr/bin/env node
// Weekly link-rot check for the SOA-C03 content tree.
//
// Scans aws-cloudops/**/*.md for docs.aws.amazon.com URLs (the `Source:` lines
// in practice tests, plus every other docs reference in the content tree),
// fetches each unique URL, and fails on HTTP 4xx/5xx or on a URL that stays
// unreachable after one retry. Redirects are reported but not failures: the
// docs site routinely re-points versioned paths.
//
// Usage: node scripts/link-check.mjs [--concurrency N] [--timeout SECONDS]
// Exit code: 0 when every URL resolved, 1 otherwise.

import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const contentRoot = join(repoRoot, "aws-cloudops");
// Stop the match at characters that can never be part of a docs URL in this
// repo's Markdown: whitespace, link/quote/punctuation delimiters.
const URL_PATTERN = /https:\/\/docs\.aws\.amazon\.com[^\s)>\]"'`,;\\]+/g;
// Template placeholders like "<https://docs.aws.amazon.com/...>" normalize to
// the bare site root; they are not links to check.
const BARE_ROOT = /^https:\/\/docs\.aws\.amazon\.com\/?$/;

function parseArgs(argv) {
  const opts = { concurrency: 8, timeoutSeconds: 20 };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--concurrency") {
      opts.concurrency = Number(argv[++i]);
    } else if (arg === "--timeout") {
      opts.timeoutSeconds = Number(argv[++i]);
    } else {
      console.error(`unknown argument: ${arg}`);
      process.exit(2);
    }
  }
  if (!Number.isInteger(opts.concurrency) || opts.concurrency < 1) {
    console.error("--concurrency must be a positive integer");
    process.exit(2);
  }
  if (!Number.isFinite(opts.timeoutSeconds) || opts.timeoutSeconds <= 0) {
    console.error("--timeout must be a positive number of seconds");
    process.exit(2);
  }
  return opts;
}

// Collect every docs.aws.amazon.com occurrence as url -> Set("file:line").
function collectUrls() {
  const found = new Map();
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        // Skip hidden dirs (e.g. .terraform/.terragrunt-cache provider caches:
        // gitignored tool output, not study content; CI never sees them).
        if (entry.name.startsWith(".")) continue;
        walk(full);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        const lines = readFileSync(full, "utf8").split("\n");
        lines.forEach((line, index) => {
          for (const match of line.matchAll(URL_PATTERN)) {
            const url = match[0].replace(/[.,;:]+$/, "");
            if (BARE_ROOT.test(url)) continue;
            if (!found.has(url)) found.set(url, new Set());
            found.get(url).add(
              `${relative(repoRoot, full)}:${index + 1}`,
            );
          }
        });
      }
    }
  };
  walk(contentRoot);
  return found;
}

async function checkUrl(url, timeoutMs) {
  // One retry: a single network blip should not report a dead link.
  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs),
        headers: { "user-agent": "aws-certs-study-link-check/1.0" },
      });
      // The response body is never needed; cancel it to free the connection.
      await res.body?.cancel().catch(() => {});
      return { status: res.status, redirected: res.redirected, finalUrl: res.url };
    } catch (err) {
      lastError = err;
    }
  }
  return { error: lastError };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const found = collectUrls();
  const urls = [...found.keys()].sort();
  console.log(
    `link-check: ${urls.length} unique docs.aws.amazon.com URLs under aws-cloudops/`,
  );
  if (urls.length === 0) {
    console.error("link-check: no URLs found; is the content tree present?");
    process.exit(1);
  }

  const timeoutMs = opts.timeoutSeconds * 1000;
  const results = new Array(urls.length);
  let next = 0;
  let done = 0;
  const workers = Array.from(
    { length: Math.min(opts.concurrency, urls.length) },
    async () => {
      while (next < urls.length) {
        const index = next;
        next += 1;
        results[index] = await checkUrl(urls[index], timeoutMs);
        done += 1;
        if (done % 100 === 0 || done === urls.length) {
          console.log(`link-check: ${done}/${urls.length} checked`);
        }
      }
    },
  );
  await Promise.all(workers);

  const dead = [];
  const errors = [];
  const redirects = [];
  urls.forEach((url, index) => {
    const result = results[index];
    const refs = [...found.get(url)].sort().join(", ");
    if (result.error) {
      errors.push({ url, refs, message: String(result.error.message || result.error) });
    } else if (result.status >= 400) {
      dead.push({ url, refs, status: result.status });
    } else if (result.redirected) {
      redirects.push({ url, refs, finalUrl: result.finalUrl });
    }
  });

  for (const item of dead) {
    console.log(`DEAD ${item.status} ${item.url}`);
    console.log(`  referenced at: ${item.refs}`);
  }
  for (const item of errors) {
    console.log(`UNREACHABLE ${item.url}`);
    console.log(`  ${item.message}`);
    console.log(`  referenced at: ${item.refs}`);
  }
  for (const item of redirects) {
    console.log(`redirected ${item.url} -> ${item.finalUrl}`);
  }

  console.log(
    `link-check: ${urls.length} checked, ${dead.length} dead, ${errors.length} unreachable, ${redirects.length} redirected`,
  );
  if (dead.length > 0 || errors.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});