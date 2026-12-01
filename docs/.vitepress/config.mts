import { transformerTwoslash } from "@shikijs/vitepress-twoslash";
import { defineConfig, type DefaultTheme, type SiteConfig } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import lzString from "lz-string";
import { ModuleKind, ModuleResolutionKind, ScriptTarget } from "typescript";
import { listReleases } from "./releases.ts";

type SidebarItem = DefaultTheme.SidebarItem;

const SITE = "https://typescriptdocs.com";
const REPO = "https://github.com/chan27-2/typescriptdocs";
const DOCS_DIR = path.resolve(import.meta.dirname, "..");

// ---------------------------------------------------------------------------
// Sidebar
// ---------------------------------------------------------------------------

function readTitle(file: string, fallback: string): string {
  try {
    const { data } = matter(fs.readFileSync(file, "utf8"));
    if (typeof data?.title === "string") return data.title;
  } catch {}
  return fallback;
}

function titleCase(slug: string): string {
  return slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " ");
}

/**
 * Turn a docs folder into a sidebar tree. `order` pins the reading order of
 * a section (the Handbook is meant to be read front to back); anything not
 * listed falls back to alphabetical, after the pinned items.
 */
function folderSidebar(dir: string, base: string, order: string[] = []): SidebarItem[] {
  const full = path.join(DOCS_DIR, dir);
  if (!fs.existsSync(full)) return [];
  const items: (SidebarItem & { slug: string })[] = [];

  for (const e of fs.readdirSync(full, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "diagrams") continue;
    if (e.isDirectory()) {
      const index = path.join(full, e.name, "index.md");
      const sibling = path.join(full, `${e.name}.md`);
      items.push({
        slug: e.name,
        text: readTitle(fs.existsSync(index) ? index : sibling, titleCase(e.name)),
        collapsed: true,
        link: fs.existsSync(index) || fs.existsSync(sibling) ? `${base}${e.name}` : undefined,
        items: folderSidebar(path.join(dir, e.name), `${base}${e.name}/`),
      });
    } else if (e.name.endsWith(".md") && e.name !== "index.md") {
      const slug = e.name.slice(0, -3);
      // A page with a same-named folder is that folder's landing page.
      if (fs.existsSync(path.join(full, slug))) continue;
      items.push({ slug, text: readTitle(path.join(full, e.name), titleCase(slug)), link: `${base}${slug}` });
    }
  }

  const rank = (s: string) => (order.includes(s) ? order.indexOf(s) : order.length);
  items.sort((a, b) => rank(a.slug) - rank(b.slug) || a.text!.localeCompare(b.text!));
  return items.map(({ slug, ...rest }) => rest);
}

function releaseSidebar(): SidebarItem[] {
  const releases = listReleases(DOCS_DIR);
  const majors = [...new Set(releases.map((r) => r.major))];
  return majors.map((major, i) => ({
    text: `TypeScript ${major}`,
    collapsed: i > 1,
    items: releases
      .filter((r) => r.major === major)
      .map((r) => ({
        text: r.status === "beta" ? `${r.version} Beta` : r.version,
        link: `/release-notes/${r.slug}`,
      })),
  }));
}

const sections = [
  {
    dir: "get-started",
    title: "Get Started",
    order: ["ts-for-new-programmers", "ts-for-js-programmers", "ts-for-java-csharp-programmers", "ts-for-functional-programmers", "typescript-tooling"],
  },
  {
    dir: "handbook",
    title: "Handbook",
    order: ["the-handbook", "basics", "everyday-types", "narrowing", "more-on-functions", "object-types", "type-manipulation", "classes", "modules", "type-declarations", "understanding-errors"],
  },
  { dir: "reference", title: "Reference" },
  { dir: "modules-reference", title: "Modules Reference", order: ["introduction", "theory", "reference", "guides", "appendices"] },
  { dir: "tutorials", title: "Tutorials", order: ["migrating-from-javascript"] },
  {
    dir: "declaration-files",
    title: "Declaration Files",
    order: ["introduction", "by-example", "library-structures", "templates", "dos-and-donts", "deep-dive", "publishing", "consumption"],
  },
  { dir: "javascript", title: "JavaScript", order: ["intro-to-js-with-ts", "type-checking-javascript-files", "jsdoc-reference", "creating-dts-files-from-js"] },
  { dir: "project-config", title: "Project Configuration", order: ["tsconfig-json", "compiler-options"] },
];

// The Handbook's type-manipulation chapters have their own reading order.
const typeManipulationOrder = [
  "creating-types-from-types", "generics", "keyof-type-operator", "typeof-type-operator",
  "indexed-access-types", "conditional-types", "mapped-types", "template-literal-types",
];

function sidebars(): DefaultTheme.SidebarMulti {
  const out: DefaultTheme.SidebarMulti = {};
  for (const s of sections) {
    const items = folderSidebar(s.dir, `/${s.dir}/`, s.order);
    if (s.dir === "handbook") {
      const tm = items.find((i) => i.text === "Type manipulation");
      if (tm) {
        tm.text = "Type Manipulation";
        tm.collapsed = false;
        tm.items = folderSidebar("handbook/type-manipulation", "/handbook/type-manipulation/", typeManipulationOrder);
      }
    }
    out[`/${s.dir}/`] = [{ text: s.title, items }];
  }
  out["/release-notes/"] = [{ text: "Release Notes", link: "/release-notes/", items: releaseSidebar() }];
  return out;
}

// ---------------------------------------------------------------------------
// Markdown: "Open in Playground" on every TypeScript/JavaScript block
// ---------------------------------------------------------------------------

const PLAYGROUND_LANGS = new Set(["ts", "tsx", "typescript", "js", "jsx", "javascript"]);

function playgroundUrl(code: string, lang: string): string {
  const isJs = lang.startsWith("j");
  const query = isJs ? "?filetype=js" : "";
  return `https://www.typescriptlang.org/play/${query}#code/${lzString.compressToEncodedURIComponent(code)}`;
}

// ---------------------------------------------------------------------------
// Build output extras: redirects for old URLs and llms.txt
// ---------------------------------------------------------------------------

function redirectHtml(to: string): string {
  return `<!doctype html><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"><script>location.replace(${JSON.stringify(to)}+location.hash)</script><a href="${to}">${to}</a>`;
}

function writeExtras(siteConfig: SiteConfig) {
  const out = siteConfig.outDir;

  // Release notes used to live at /release-notes/TypeScript%20X.Y; keep those
  // links working. Same for the two other renamed pages.
  const moved: [string, string][] = [
    ...listReleases(DOCS_DIR).map((r) => [`release-notes/TypeScript ${r.version}.html`, `/release-notes/${r.slug}`] as [string, string]),
    ["declaration-files/do's-and-don'ts.html", "/declaration-files/dos-and-donts"],
    ["project-config/tsconfig.json.html", "/project-config/tsconfig-json"],
  ];
  for (const [file, to] of moved) {
    const target = path.join(out, file);
    if (!fs.existsSync(target)) fs.writeFileSync(target, redirectHtml(to));
  }

  // llms.txt: an index of every page, for people pasting the docs into an AI.
  const lines = [
    "# TypeScript Docs",
    "",
    "> Community-maintained TypeScript documentation: handbook, reference, modules, declaration files, tsconfig and every release note.",
    "",
  ];
  for (const s of [...sections, { dir: "release-notes", title: "Release Notes" }]) {
    lines.push(`## ${s.title}`, "");
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(path.join(DOCS_DIR, dir), { withFileTypes: true })) {
        const rel = path.join(dir, e.name);
        if (e.isDirectory() && e.name !== "diagrams") walk(rel);
        else if (e.name.endsWith(".md")) {
          const { data } = matter(fs.readFileSync(path.join(DOCS_DIR, rel), "utf8"));
          const url = `${SITE}/${rel.replace(/(index)?\.md$/, "")}`;
          lines.push(`- [${data.title ?? e.name}](${url})${data.oneline ? `: ${data.oneline}` : ""}`);
        }
      }
    };
    walk(s.dir);
    lines.push("");
  }
  fs.writeFileSync(path.join(out, "llms.txt"), lines.join("\n"));
}

// ---------------------------------------------------------------------------
// Site config
// ---------------------------------------------------------------------------

const latest = listReleases(DOCS_DIR).find((r) => r.status === "stable")!;

export default withMermaid(
  defineConfig({
    lang: "en-US",
    title: "TypeScript Docs",
    titleTemplate: ":title · TypeScript Docs",
    description:
      "Readable, up-to-date TypeScript documentation: the handbook, language reference, modules, tsconfig, and every release from 1.1 to " +
      latest.version +
      ".",
    cleanUrls: true,
    lastUpdated: true,
    srcExclude: ["**/diagrams/*.md", "README.md"],
    sitemap: { hostname: SITE },

    head: [
      ["link", { rel: "icon", type: "image/svg+xml", href: "/logo.svg" }],
      ["link", { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" }],
      ["link", { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }],
      ["meta", { name: "author", content: "Sai Chandan Kadarla" }],
      ["meta", { name: "theme-color", content: "#3178c6" }],
      ["meta", { property: "og:type", content: "website" }],
      ["meta", { property: "og:site_name", content: "TypeScript Docs" }],
      ["meta", { property: "og:image", content: `${SITE}/og.png` }],
      ["meta", { name: "twitter:card", content: "summary_large_image" }],
      // kadarla platform analytics: first-party, cookieless (kadarla.com/apps/typescriptdocs).
      ["script", { defer: "", src: "https://kadarla.com/k.js" }],
      [
        "script",
        { async: "", defer: "", "data-website-id": "2b6ca2bd-39fc-4ae6-bed7-e8a94b2c3f70", src: "https://cloud.umami.is/script.js" },
      ],
    ],

    transformPageData(page) {
      const canonical = `${SITE}/${page.relativePath.replace(/(index)?\.md$/, "")}`;
      page.frontmatter.head ??= [];
      page.frontmatter.head.push(
        ["link", { rel: "canonical", href: canonical }],
        ["meta", { property: "og:url", content: canonical }],
        ["meta", { property: "og:title", content: page.title ? `${page.title} · TypeScript Docs` : "TypeScript Docs" }],
      );
      const description = page.frontmatter.description ?? page.frontmatter.oneline;
      if (description) {
        page.description = description;
        page.frontmatter.head.push(["meta", { property: "og:description", content: description }]);
      }
    },

    buildEnd: writeExtras,

    markdown: {
      theme: { light: "github-light", dark: "github-dark-dimmed" },
      codeTransformers: [
        transformerTwoslash({
          explicitTrigger: true,
          twoslashOptions: {
            compilerOptions: {
              target: ScriptTarget.ES2017,
              module: ModuleKind.CommonJS,
              moduleResolution: ModuleResolutionKind.Node10,
              types: ["express"],
              // TS 6.0 deprecates options twoslash still uses (Node10
              // resolution, baseUrl). Silence them at the renderer only.
              ignoreDeprecations: "6.0",
            },
          },
        }) as any,
      ],
      languages: ["js", "jsx", "ts", "tsx"] as any,
      config(md) {
        // Most pages carry their title only in frontmatter (a leftover of the
        // typescriptlang.org source), so they rendered with no heading at all.
        // Give every such page an <h1>, and its one-line summary as a lead.
        md.core.ruler.push("page_title", (state) => {
          const fm = state.env?.frontmatter;
          if (!fm?.title || fm.layout === "home" || fm.layout === "page") return;
          const first = state.tokens[0];
          if (first?.type === "heading_open" && first.tag === "h1") return;

          const open = new state.Token("heading_open", "h1", 1);
          open.block = true;
          open.markup = "#";
          const inline = new state.Token("inline", "", 0);
          inline.content = fm.title;
          const text = new state.Token("text", "", 0);
          text.content = fm.title;
          inline.children = [text];
          const close = new state.Token("heading_close", "h1", -1);
          close.block = true;
          close.markup = "#";

          const injected = [open, inline, close];
          const lead = typeof fm.oneline === "string" ? fm.oneline.trim() : "";
          if (fm.version) {
            const meta = new state.Token("html_block", "", 0);
            meta.content = "<ReleaseMeta />\n";
            injected.push(meta);
          } else if (lead) {
            const p = new state.Token("html_block", "", 0);
            p.content = `<p class="lead">${md.utils.escapeHtml(lead.replace(/\.$/, ""))}.</p>\n`;
            injected.push(p);
          }
          state.tokens.unshift(...injected);
        });

        const fence = md.renderer.rules.fence!;
        md.renderer.rules.fence = (tokens, idx, options, env, self) => {
          const html = fence(tokens, idx, options, env, self);
          const token = tokens[idx];
          const lang = token.info.trim().split(/\s+/)[0].toLowerCase();
          if (!PLAYGROUND_LANGS.has(lang) || token.content.length > 6000) return html;
          const href = playgroundUrl(token.content, lang);
          const link = `<a class="play" href="${href}" target="_blank" rel="noopener" title="Open in TypeScript Playground"><span>Playground</span></a>`;
          return html.replace(/(<span class="lang">[^<]*<\/span>)/, `$1${link}`);
        };
      },
    },

    themeConfig: {
      logo: { src: "/logo.svg", alt: "" },
      siteTitle: "TypeScript Docs",

      nav: [
        {
          text: "Learn",
          activeMatch: "^/(get-started|handbook|tutorials)/",
          items: [
            { text: "Get Started", link: "/get-started/" },
            { text: "The Handbook", link: "/handbook/the-handbook" },
            { text: "Tutorials", link: "/tutorials/migrating-from-javascript" },
          ],
        },
        {
          text: "Reference",
          activeMatch: "^/(reference|modules-reference|declaration-files|javascript|project-config)/",
          items: [
            { text: "Language Reference", link: "/reference/utility-types" },
            { text: "Modules Reference", link: "/modules-reference/introduction" },
            { text: "tsconfig.json", link: "/project-config/tsconfig-json" },
            { text: "Compiler Options", link: "/project-config/compiler-options" },
            { text: "Declaration Files", link: "/declaration-files/introduction" },
            { text: "JavaScript & JSDoc", link: "/javascript/intro-to-js-with-ts" },
          ],
        },
        { text: "Releases", link: "/release-notes/", activeMatch: "^/release-notes/" },
        { text: "Playground", link: "https://www.typescriptlang.org/play" },
      ],

      sidebar: sidebars(),
      outline: { level: [2, 3], label: "On this page" },
      externalLinkIcon: true,

      search: {
        provider: "local",
        options: {
          detailedView: true,
          miniSearch: { searchOptions: { fuzzy: 0.15, prefix: true, boost: { title: 4, text: 1, titles: 2 } } },
        },
      },

      socialLinks: [{ icon: "github", link: REPO }],

      footer: {
        message: `Made by <a href="https://kadarla.com">Sai Chandan Kadarla</a> · <a href="${REPO}">Open source</a> · Not affiliated with Microsoft`,
        copyright: "MIT Licensed",
      },

      editLink: { pattern: `${REPO}/edit/main/docs/:path`, text: "Suggest an edit" },
      lastUpdated: { text: "Updated", formatOptions: { dateStyle: "medium" } },
      docFooter: { prev: "Previous", next: "Next" },
    },

    vite: {
      optimizeDeps: { include: ["mermaid"] },
      build: { chunkSizeWarningLimit: 4000 },
    },

    ignoreDeadLinks: [/^https?:\/\/localhost/],
  }),
);
