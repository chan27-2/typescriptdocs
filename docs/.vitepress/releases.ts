import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export interface Release {
  version: string;
  major: number;
  minor: number;
  slug: string;
  /** ISO date (YYYY-MM-DD) of the first stable npm publish, or of the pre-release. */
  released: string;
  status: "stable" | "beta" | "rc";
  /** The release's `##` sections, in order: its headline features. */
  highlights: { title: string; anchor: string }[];
}

const FILE_RE = /^typescript-(\d+)-(\d+)\.md$/;

/** Every release-notes page under docs/release-notes, newest first. */
export function listReleases(docsDir: string): Release[] {
  const dir = path.join(docsDir, "release-notes");
  const releases: Release[] = [];

  for (const file of fs.readdirSync(dir)) {
    const m = file.match(FILE_RE);
    if (!m) continue;
    const { data, content } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
    const highlights = [...stripCode(content).matchAll(/^## (.+)$/gm)]
      .map((h) => h[1].replace(/`/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").trim())
      .filter((h) => !/^(breaking changes|what'?s next|upgrading|notable behavioral changes)/i.test(h))
      .map((title) => ({ title, anchor: slugify(title) }));

    releases.push({
      version: `${m[1]}.${m[2]}`,
      major: Number(m[1]),
      minor: Number(m[2]),
      slug: file.slice(0, -3),
      released: data.released instanceof Date ? data.released.toISOString().slice(0, 10) : String(data.released ?? ""),
      status: data.status ?? "stable",
      highlights,
    });
  }

  return releases.sort((a, b) => b.major - a.major || b.minor - a.minor);
}

// Mirrors the slugify VitePress uses for heading ids (@mdit-vue/shared).
function slugify(str: string): string {
  return str
    .normalize("NFKD")
    .replace(/[\u0300-\u036F]/g, "")
    .replace(/[\u0000-\u001f]/g, "")
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/^(\d)/, "_$1")
    .toLowerCase();
}

/** Drop fenced code and HTML comments, which can contain `## ` lines that never render. */
function stripCode(md: string): string {
  return md.replace(/^(```|~~~)[\s\S]*?^\1/gm, "").replace(/<!--[\s\S]*?-->/g, "");
}
