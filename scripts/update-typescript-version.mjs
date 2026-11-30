#!/usr/bin/env node
// Checks npm for the latest stable TypeScript release and, if newer than
// anything in docs/release-notes/, scaffolds a release-notes file (or promotes
// an existing beta/RC page to stable), and bumps the typescript
// devDependency in package.json (same-major bumps only — see
// bumpPackageJson). Designed to run on a cron from CI — see
// .github/workflows/update-typescript.yaml. The resulting branch should be
// reviewed by a human (the release-notes file is a best-effort scaffold;
// the canonical Microsoft post may have more detail).

import {
  readFileSync,
  writeFileSync,
  readdirSync,
  existsSync,
  appendFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RELEASE_NOTES_DIR = join(REPO_ROOT, "docs", "release-notes");
const PACKAGE_JSON = join(REPO_ROOT, "package.json");

const VERSION_FILE_RE = /^typescript-(\d+)-(\d+)\.md$/;
const today = () => new Date().toISOString().slice(0, 10);
const releaseFile = (major, minor) => join(RELEASE_NOTES_DIR, `typescript-${major}-${minor}.md`);

function parseSemver(v) {
  // strips suffixes like -rc, -beta, -dev
  const m = v.match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!m) return null;
  return { major: +m[1], minor: +m[2], patch: +m[3], raw: v };
}

function isStable(v) {
  return /^\d+\.\d+\.\d+$/.test(v);
}

function cmpVersions(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.patch - b.patch;
}

async function fetchLatestStableFromNpm() {
  const res = await fetch("https://registry.npmjs.org/typescript", {
    headers: { Accept: "application/vnd.npm.install-v1+json" },
  });
  if (!res.ok) throw new Error(`npm registry returned ${res.status}`);
  const data = await res.json();

  const latest = data["dist-tags"]?.latest;
  if (!latest || !isStable(latest)) {
    // fall back: scan all version keys, take the highest stable
    const stables = Object.keys(data.versions || {})
      .filter(isStable)
      .map(parseSemver)
      .sort(cmpVersions);
    if (stables.length === 0) throw new Error("no stable versions on npm");
    return stables[stables.length - 1];
  }
  return parseSemver(latest);
}

function readExistingMajorMinors() {
  if (!existsSync(RELEASE_NOTES_DIR)) return [];
  return readdirSync(RELEASE_NOTES_DIR)
    .map(f => f.match(VERSION_FILE_RE))
    .filter(Boolean)
    .map(m => ({ major: +m[1], minor: +m[2] }));
}

function buildScaffoldedReleaseNotes(major, minor) {
  const version = `${major}.${minor}`;
  const handbookUrl = `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-${major}-${minor}.html`;
  const blogUrl = `https://devblogs.microsoft.com/typescript/announcing-typescript-${major}-${minor}/`;

  return `---
version: "${version}"
released: ${today()}
title: TypeScript ${version}

oneline: TypeScript ${version} Release Notes
---

> **This page is auto-scaffolded.** TypeScript ${version} was detected by our
> release watcher, but the full notes have not been written yet. In the meantime,
> please consult:
>
> - [Official release notes](${handbookUrl})
> - [Announcement blog post](${blogUrl})
>
> Contributions to flesh out this page are very welcome — see
> [CONTRIBUTING.md](https://github.com/chan27-2/typescriptdocs/blob/main/CONTRIBUTING.md).
`;
}

// A page written during the beta/RC carries `status: beta` (or `rc`). Once the
// stable version ships, drop the status and move the date to the stable
// release (approximated by today: the watcher runs weekly).
function promoteToStable(major, minor) {
  const file = releaseFile(major, minor);
  const src = readFileSync(file, "utf8");
  if (!/^status: (beta|rc)$/m.test(src)) return false;
  const next = src
    .replace(/^status: (beta|rc)\n/m, "")
    .replace(/^released: .*$/m, `released: ${today()}`)
    .replace(/^title: (TypeScript \d+\.\d+) (Beta|RC)$/m, "title: $1");
  writeFileSync(file, next);
  return true;
}

// Bumps the `typescript` devDependency, but ONLY within the current major.
//
// The devDependency is not what builds the docs — it is what `docs/.vitepress/
// config.mts` imports (ScriptTarget/ModuleKind/ModuleResolutionKind) and what
// twoslash uses to type-check `\`\`\`ts twoslash` blocks. Both need the classic
// compiler API. TypeScript 7.0 removed that API from the package's main entry
// point (`typescript` now exports only `version` plus `typescript/unstable/*`),
// so auto-bumping across a major boundary produces a PR that cannot build.
//
// Returns "bumped" | "skipped-major" | false. A skipped major bump is surfaced
// in the PR body so a human can do the migration deliberately.
function bumpPackageJson(rawVersion, major) {
  const src = readFileSync(PACKAGE_JSON, "utf8");
  const pkg = JSON.parse(src);
  const current = pkg.devDependencies?.typescript;
  if (!current) return false;

  const next = `^${rawVersion}`;
  if (current === next) return false;

  const currentMajor = parseSemver(current.replace(/^[^\d]*/, ""))?.major;
  if (currentMajor !== undefined && currentMajor !== major) {
    console.warn(
      `[update-ts] NOT bumping devDependency ${current} -> ${next}: ` +
        `crossing a major boundary (${currentMajor} -> ${major}) can break the ` +
        `VitePress config and twoslash, which need the classic compiler API. ` +
        `Migrate the toolchain by hand.`
    );
    return "skipped-major";
  }

  pkg.devDependencies.typescript = next;
  // preserve trailing newline + 2-space indent (matches existing file)
  writeFileSync(PACKAGE_JSON, JSON.stringify(pkg, null, 2) + "\n");
  return "bumped";
}

async function main() {
  const latest = await fetchLatestStableFromNpm();
  if (!latest) {
    console.error("[update-ts] could not determine latest version");
    process.exit(1);
  }
  console.log(`[update-ts] latest stable on npm: ${latest.raw}`);

  const existing = readExistingMajorMinors();
  const hasMajorMinor = existing.some(
    e => e.major === latest.major && e.minor === latest.minor
  );

  const changes = [];

  if (!hasMajorMinor) {
    writeFileSync(releaseFile(latest.major, latest.minor), buildScaffoldedReleaseNotes(latest.major, latest.minor));
    changes.push(`scaffold release notes for ${latest.major}.${latest.minor}`);
  } else if (promoteToStable(latest.major, latest.minor)) {
    changes.push(`mark ${latest.major}.${latest.minor} release notes as stable`);
  }

  const pkgResult = bumpPackageJson(latest.raw, latest.major);
  if (pkgResult === "bumped") {
    changes.push(`bump typescript devDependency to ^${latest.raw}`);
  }

  for (const c of changes) console.log(`[update-ts] ${c}`);
  if (changes.length === 0) console.log("[update-ts] already up to date");

  // Emit a machine-readable summary so the CI workflow can use it. Written
  // unconditionally — later steps reference these outputs even on a no-op run,
  // and an unset output silently reads as the empty string.
  writeOutputs({
    summary: JSON.stringify({
      latest: latest.raw,
      majorMinor: `${latest.major}.${latest.minor}`,
      changes,
    }),
    latest: latest.raw,
    major_minor: `${latest.major}.${latest.minor}`,
    has_changes: String(changes.length > 0),
    toolchain_skipped: String(pkgResult === "skipped-major"),
  });
}

function writeOutputs(outputs) {
  if (!process.env.GITHUB_OUTPUT) return;
  const lines = Object.entries(outputs)
    .map(([k, v]) => `${k}=${v}\n`)
    .join("");
  appendFileSync(process.env.GITHUB_OUTPUT, lines);
}

main().catch(err => {
  console.error("[update-ts]", err);
  process.exit(1);
});
