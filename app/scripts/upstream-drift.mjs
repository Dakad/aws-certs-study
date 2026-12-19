#!/usr/bin/env node
// Monthly upstream-drift check for third-party imported notes.
//
// Reads aws-cloudops/knowledge/upstream-sources.yml (the pinned-revision
// record for imported upstream content), then asks GitHub:
//   1. Does the pinned revision still resolve? (a force-push/rewrite fails this)
//   2. How far ahead is the upstream default branch? (commits since the pin)
//
// Exit code: 0 only when the pin resolves and the upstream default branch has
// no commits beyond it. Any drift is a failure on purpose: issues are disabled
// on this repo, so a red scheduled run is the review signal.

import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { load as loadYaml } from "js-yaml";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const sourcesPath = `${repoRoot}aws-cloudops/knowledge/upstream-sources.yml`;
const MAX_LISTED_COMMITS = 30;

function fail(message) {
  console.error(`upstream-drift: ${message}`);
  process.exit(1);
}

function ghApi(endpoint) {
  // gh picks up the user's auth locally and GH_TOKEN/GITHUB_TOKEN in Actions.
  try {
    return execFileSync("gh", ["api", endpoint], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 10 * 1024 * 1024,
    });
  } catch (err) {
    const stderr = (err.stderr || "").toString().trim();
    throw new Error(`gh api ${endpoint} failed: ${stderr || err.message}`);
  }
}

function main() {
  let record;
  try {
    record = loadYaml(readFileSync(sourcesPath, "utf8"));
  } catch (err) {
    fail(`cannot read/parse ${sourcesPath}: ${err.message}`);
  }
  if (!record || record.schema_version !== 1) {
    fail(
      `unsupported schema_version in ${sourcesPath} (got ${record?.schema_version ?? "missing"}); update this script`,
    );
  }

  const repository = record.repository;
  const pinned = record.copied_revision;
  if (typeof repository !== "string" || typeof pinned !== "string") {
    fail(`${sourcesPath} is missing repository or copied_revision`);
  }
  if (!/^[0-9a-f]{40}$/.test(pinned)) {
    fail(`copied_revision is not a full 40-char SHA: ${pinned}`);
  }

  let ownerRepo;
  try {
    const url = new URL(repository);
    if (url.hostname !== "github.com") {
      throw new Error("not a github.com URL");
    }
    const parts = url.pathname.replace(/^\//, "").split("/").filter(Boolean);
    if (parts.length < 2) throw new Error("path is not owner/repo");
    ownerRepo = `${parts[0]}/${parts[1]}`;
  } catch {
    fail(`repository is not a GitHub owner/repo URL: ${repository}`);
  }

  console.log(`upstream-drift: checking ${ownerRepo}`);
  console.log(`  pinned revision: ${pinned}`);
  console.log(`  last sync completed: ${record.last_sync_completed ?? "unknown"}`);

  // 1. The pinned revision must still resolve.
  let pinnedCommit;
  try {
    pinnedCommit = JSON.parse(ghApi(`repos/${ownerRepo}/commits/${pinned}`));
  } catch (err) {
    fail(
      `pinned revision no longer resolves upstream (force-push or rewrite?):\n  ${err.message}`,
    );
  }
  console.log(
    `  pin resolves upstream: ${pinnedCommit.sha.slice(0, 7)} (${pinnedCommit.commit.committer.date})`,
  );

  // 2. Measure drift between the pin and the upstream default branch.
  let repoInfo;
  try {
    repoInfo = JSON.parse(ghApi(`repos/${ownerRepo}`));
  } catch (err) {
    fail(`cannot read upstream repository: ${err.message}`);
  }
  const defaultBranch = repoInfo.default_branch;
  let comparison;
  try {
    comparison = JSON.parse(
      ghApi(`repos/${ownerRepo}/compare/${pinned}...${defaultBranch}`),
    );
  } catch (err) {
    fail(`cannot compare pin against default branch: ${err.message}`);
  }

  const ahead = comparison.ahead_by ?? 0;
  const behind = comparison.behind_by ?? 0;
  // compare lists commits oldest-first; the last one is the default-branch head
  // (equal to the pin when there is no drift).
  const headSha = comparison.commits?.length
    ? comparison.commits.at(-1).sha
    : pinned;
  console.log(`  upstream default branch: ${defaultBranch}, head ${headSha.slice(0, 7)}`);
  console.log(`  ahead of pin: ${ahead} commit(s); behind: ${behind}`);

  if (ahead === 0 && behind === 0) {
    console.log("upstream-drift: no drift; the pin matches the upstream default branch");
    return;
  }

  if (comparison.commits?.length) {
    console.log(`  commits on ${defaultBranch} since the pin:`);
    for (const commit of comparison.commits.slice(0, MAX_LISTED_COMMITS)) {
      const subject = (commit.commit?.message || "").split("\n")[0];
      console.log(`    ${commit.sha.slice(0, 7)} ${commit.commit?.author?.name ?? "?"} ${subject}`);
    }
    if (comparison.commits.length > MAX_LISTED_COMMITS) {
      console.log(`    ... and ${comparison.commits.length - MAX_LISTED_COMMITS} more`);
    }
  }
  console.log(
    `upstream-drift: DRIFT DETECTED (${ahead} commit(s) ahead); review and decide whether to sync per the upstream sync workflow`,
  );
  process.exit(1);
}

main();