<script setup lang="ts">
import { computed } from "vue";
import { withBase } from "vitepress";
import CompilerDemo from "./CompilerDemo.vue";
import { data as releases } from "../releases.data";
import { formatMonthYear } from "../format";

const latest = releases.find((r) => r.status === "stable")!;
const preview = releases.find((r) => r.status !== "stable" && (r.major > latest.major || (r.major === latest.major && r.minor > latest.minor)));
const oldest = releases[releases.length - 1];

const majors = computed(() => {
  const byMajor = new Map<number, typeof releases>();
  for (const r of [...releases].reverse()) {
    if (!byMajor.has(r.major)) byMajor.set(r.major, []);
    byMajor.get(r.major)!.push(r);
  }
  return [...byMajor.entries()].map(([major, list]) => ({
    major,
    list,
    from: list[0].released.slice(0, 4),
    to: list[list.length - 1].released.slice(0, 4),
  }));
});

const paths = [
  { who: "New to programming", what: "Learn TypeScript from the ground up. No JavaScript required.", link: "/get-started/ts-for-new-programmers" },
  { who: "JavaScript developers", what: "What TypeScript adds to the language you already write.", link: "/get-started/ts-for-js-programmers" },
  { who: "Java and C# developers", what: "Classes and generics you know, and where structural typing differs.", link: "/get-started/ts-for-java-csharp-programmers" },
  { who: "Functional programmers", what: "Unions, inference, and type-level programming from an FP angle.", link: "/get-started/ts-for-functional-programmers" },
];

const chapters = [
  { title: "The Basics", what: "What a static type-checker does for you", link: "/handbook/basics" },
  { title: "Everyday Types", what: "Primitives, arrays, unions, aliases, interfaces", link: "/handbook/everyday-types" },
  { title: "Narrowing", what: "How types follow your control flow", link: "/handbook/narrowing" },
  { title: "More on Functions", what: "Signatures, generics, overloads, this", link: "/handbook/more-on-functions" },
  { title: "Object Types", what: "Optional, readonly, index signatures, extending", link: "/handbook/object-types" },
  { title: "Type Manipulation", what: "keyof, conditional, mapped, template literal types", link: "/handbook/type-manipulation/creating-types-from-types" },
  { title: "Classes", what: "Members, inheritance, visibility, abstract", link: "/handbook/classes" },
  { title: "Modules", what: "How code is shared between files", link: "/handbook/modules" },
];

const reference = [
  { title: "Utility Types", sig: "Partial<T>", what: "Built-in types that transform other types", link: "/reference/utility-types" },
  { title: "tsconfig.json", sig: '"strict": true', what: "How a project is set up and checked", link: "/project-config/tsconfig-json" },
  { title: "Compiler Options", sig: "tsc --noEmit", what: "Every flag, what it does, its default", link: "/project-config/compiler-options" },
  { title: "Modules Reference", sig: '"module": "nodenext"', what: "How imports are resolved and emitted", link: "/modules-reference/introduction" },
  { title: "Declaration Files", sig: "index.d.ts", what: "Write and publish types for JavaScript", link: "/declaration-files/introduction" },
  { title: "JSDoc Reference", sig: "@param {string} id", what: "Type-check JavaScript with comments", link: "/javascript/jsdoc-reference" },
];
</script>

<template>
  <div class="home">
    <!-- Hero -------------------------------------------------------------->
    <section class="hero wrap">
      <div class="hero-copy">
        <a class="pill" :href="withBase(`/release-notes/${latest.slug}`)">
          <span class="pill-dot" />
          TypeScript {{ latest.version }} is out
          <span v-if="preview" class="pill-sub">· {{ preview.version }} {{ preview.status === "beta" ? "Beta" : "RC" }} available</span>
          <span class="arrow" aria-hidden="true">→</span>
        </a>
        <h1>Know what <span class="accent">the compiler</span> knows.</h1>
        <p class="sub">
          The TypeScript handbook, language reference, and every release note from {{ oldest.version }} to
          {{ (preview ?? latest).version }}, laid out for reading. Every code sample opens in the Playground in one click.
        </p>
        <div class="actions">
          <a class="btn primary" :href="withBase('/handbook/the-handbook')">Read the Handbook</a>
          <a class="btn" :href="withBase('/get-started/')">Get started</a>
          <span class="kbd-hint">or press <kbd>⌘</kbd><kbd>K</kbd> to search</span>
        </div>
      </div>
      <div class="hero-demo">
        <CompilerDemo />
      </div>
    </section>

    <!-- Paths ------------------------------------------------------------->
    <section class="wrap block">
      <header class="block-head">
        <h2>Start from what you already know</h2>
      </header>
      <div class="paths">
        <a v-for="p in paths" :key="p.link" class="path" :href="withBase(p.link)">
          <span class="path-who">{{ p.who }}</span>
          <span class="path-what">{{ p.what }}</span>
          <span class="arrow" aria-hidden="true">→</span>
        </a>
      </div>
    </section>

    <!-- Handbook ---------------------------------------------------------->
    <section class="wrap block split">
      <header class="block-head">
        <h2>The Handbook</h2>
        <p>The core guide to the language. Eight chapters, meant to be read in order, each one building on the last.</p>
        <a class="more" :href="withBase('/handbook/the-handbook')">Start at the beginning →</a>
      </header>
      <ol class="chapters">
        <li v-for="(c, i) in chapters" :key="c.link">
          <a :href="withBase(c.link)">
            <span class="num">{{ String(i + 1).padStart(2, "0") }}</span>
            <span class="ch-title">{{ c.title }}</span>
            <span class="ch-what">{{ c.what }}</span>
          </a>
        </li>
      </ol>
    </section>

    <!-- Reference --------------------------------------------------------->
    <section class="wrap block">
      <header class="block-head">
        <h2>Look up the exact rules</h2>
      </header>
      <div class="refs">
        <a v-for="r in reference" :key="r.link" class="ref" :href="withBase(r.link)">
          <code class="sig">{{ r.sig }}</code>
          <span class="ref-title">{{ r.title }}</span>
          <span class="ref-what">{{ r.what }}</span>
        </a>
      </div>
    </section>

    <!-- Releases ---------------------------------------------------------->
    <section class="wrap block">
      <header class="block-head row">
        <div>
          <h2>Every release since {{ oldest.version }}</h2>
          <p>
            {{ releases.length }} releases, {{ oldest.released.slice(0, 4) }} to today. Search them to find when a feature
            landed.
          </p>
        </div>
        <a class="more" :href="withBase('/release-notes/')">Browse all releases →</a>
      </header>

      <div class="eras" role="list" :style="{ '--n': majors.length }">
        <div v-for="m in majors" :key="m.major" class="era" role="listitem">
          <div class="era-dots">
            <a
              v-for="r in m.list"
              :key="r.slug"
              :href="withBase(`/release-notes/${r.slug}`)"
              class="dot"
              :class="{ latest: r === latest, pre: r.status !== 'stable' }"
              :title="`TypeScript ${r.version}${r.status !== 'stable' ? ' ' + r.status : ''} · ${formatMonthYear(r.released)}`"
              :aria-label="`TypeScript ${r.version}`"
            />
          </div>
          <div class="era-label">
            <strong>{{ m.major }}.x</strong>
            <span>{{ m.from === m.to ? m.from : `${m.from}–${m.to.slice(2)}` }}</span>
          </div>
        </div>
      </div>

      <div class="now">
        <a class="now-card" :href="withBase(`/release-notes/${latest.slug}`)">
          <span class="now-tag">Latest · {{ formatMonthYear(latest.released) }}</span>
          <span class="now-title">TypeScript {{ latest.version }}</span>
          <ul>
            <li v-for="h in latest.highlights.slice(0, 4)" :key="h.anchor">{{ h.title }}</li>
          </ul>
        </a>
        <a v-if="preview" class="now-card pre" :href="withBase(`/release-notes/${preview.slug}`)">
          <span class="now-tag">{{ preview.status === "beta" ? "Beta" : "Release candidate" }} · {{ formatMonthYear(preview.released) }}</span>
          <span class="now-title">TypeScript {{ preview.version }}</span>
          <ul>
            <li v-for="h in preview.highlights.slice(0, 4)" :key="h.anchor">{{ h.title }}</li>
          </ul>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  --gutter: clamp(16px, 4vw, 48px);
  overflow-x: clip;
  padding-bottom: 40px;
}

.wrap {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 var(--gutter);
}

a {
  color: inherit;
  text-decoration: none;
}

/* Hero ------------------------------------------------------------------ */

.hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: clamp(32px, 5vw, 72px);
  align-items: center;
  padding-top: clamp(40px, 8vw, 96px);
  padding-bottom: clamp(56px, 8vw, 112px);
}

.hero::before {
  content: "";
  position: absolute;
  z-index: -1;
  right: -10%;
  top: 0;
  width: 70%;
  height: 100%;
  background: radial-gradient(closest-side, rgba(49, 120, 198, 0.16), transparent);
  pointer-events: none;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px 6px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-elv);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  transition: border-color 0.15s;
}

.pill:hover {
  border-color: var(--vp-c-brand-1);
}

.pill-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ts);
  box-shadow: 0 0 0 3px rgba(49, 120, 198, 0.2);
}

.pill-sub {
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.arrow {
  display: inline-block;
  transition: transform 0.15s;
}

a:hover > .arrow {
  transform: translateX(3px);
}

h1 {
  margin: 28px 0 0;
  font-family: var(--font-display);
  font-size: clamp(46px, 6.4vw, 86px);
  line-height: 0.98;
  font-weight: 800;
  letter-spacing: -0.048em;
  color: var(--vp-c-text-1);
  text-wrap: balance;
}

.accent {
  color: var(--ts);
}

.dark .accent {
  color: var(--ts-bright);
}

.sub {
  margin: 26px 0 0;
  max-width: 34em;
  font-size: clamp(17px, 1.5vw, 19px);
  line-height: 1.6;
  color: var(--vp-c-text-2);
  text-wrap: pretty;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 12px;
  margin-top: 34px;
}

.btn {
  display: inline-flex;
  align-items: center;
  height: 46px;
  padding: 0 22px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-elv);
  font-weight: 600;
  font-size: 15px;
  transition: background-color 0.15s, border-color 0.15s, transform 0.1s;
}

.btn:hover {
  border-color: var(--vp-c-text-3);
}

.btn:active {
  transform: translateY(1px);
}

.btn.primary {
  background: var(--ts);
  border-color: var(--ts);
  color: #fff;
}

.btn.primary:hover {
  background: #2a6bb3;
}

.kbd-hint {
  font-size: 13.5px;
  color: var(--vp-c-text-3);
  margin-left: 6px;
}

kbd {
  display: inline-block;
  min-width: 22px;
  margin: 0 1px;
  padding: 1px 5px;
  border: 1px solid var(--vp-c-divider);
  border-bottom-width: 2px;
  border-radius: 5px;
  font-family: var(--vp-font-family-base);
  font-size: 12px;
  text-align: center;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-elv);
}

.hero-demo {
  min-width: 0;
}

/* Blocks ---------------------------------------------------------------- */

.block {
  padding-top: clamp(48px, 7vw, 88px);
}

.block-head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(28px, 3.2vw, 40px);
  line-height: 1.08;
  font-weight: 800;
  letter-spacing: -0.035em;
  text-wrap: balance;
}

.block-head p {
  margin: 12px 0 0;
  max-width: 40em;
  font-size: 16.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.block-head.row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px 32px;
  flex-wrap: wrap;
}

.more {
  display: inline-block;
  margin-top: 16px;
  font-weight: 600;
  font-size: 15px;
  color: var(--vp-c-brand-1);
}

.more:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Paths */

.paths {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-top: 28px;
}

.path {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 22px 22px 46px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-elv);
  transition: border-color 0.15s, transform 0.15s;
}

.path:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
}

.path-who {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 18px;
  letter-spacing: -0.015em;
}

.path-what {
  font-size: 14.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.path .arrow {
  position: absolute;
  left: 22px;
  bottom: 16px;
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

/* Handbook chapters: a real sequence, so they're numbered. */

.split {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.6fr);
  gap: 24px 64px;
  align-items: start;
}

.split .block-head {
  position: sticky;
  top: calc(var(--vp-nav-height) + 24px);
}

.chapters {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--vp-c-divider);
}

.chapters li {
  border-bottom: 1px solid var(--vp-c-divider);
}

.chapters a {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) minmax(0, 1.3fr);
  align-items: baseline;
  gap: 16px;
  padding: 18px 8px;
  transition: background-color 0.15s;
}

.chapters a:hover {
  background: var(--vp-c-bg-alt);
}

.num {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-text-3);
}

.ch-title {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 19px;
  letter-spacing: -0.015em;
}

.chapters a:hover .ch-title {
  color: var(--vp-c-brand-1);
}

.ch-what {
  font-size: 14.5px;
  color: var(--vp-c-text-2);
}

/* Reference */

.refs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 28px;
}

.ref {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 20px 22px 22px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-elv);
  transition: border-color 0.15s;
}

.ref:hover {
  border-color: var(--vp-c-brand-1);
}

.sig {
  align-self: flex-start;
  margin-bottom: 10px;
  padding: 4px 9px;
  border-radius: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-code-color);
  background: var(--vp-code-bg);
}

.ref-title {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 18px;
  letter-spacing: -0.015em;
}

.ref-what {
  font-size: 14.5px;
  color: var(--vp-c-text-2);
}

/* Release eras: one column per major, one dot per minor release. */

.eras {
  display: grid;
  grid-template-columns: repeat(var(--n, 7), minmax(0, 1fr));
  grid-auto-flow: column;
  gap: 10px;
  margin-top: 36px;
  padding: 28px 24px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-alt);
}

.era {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 14px;
  min-width: 0;
}

.era-dots {
  display: flex;
  flex-wrap: wrap-reverse;
  align-content: flex-start;
  gap: 6px;
}

.dot {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--ts) 55%, var(--vp-c-bg-alt));
  transition: transform 0.12s, background-color 0.12s;
}

.dot:hover,
.dot:focus-visible {
  transform: scale(1.35);
  background: var(--ts);
}

.dot.latest {
  background: var(--ts);
  box-shadow: 0 0 0 3px rgba(49, 120, 198, 0.25);
}

.dot.pre {
  background: transparent;
  border: 2px dashed var(--ts);
}

.era-label {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 10px;
  border-top: 1px solid var(--vp-c-divider);
}

.era-label strong {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.era-label span {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.now {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 14px;
}

.now-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 22px 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-elv);
  transition: border-color 0.15s;
}

.now-card:hover {
  border-color: var(--vp-c-brand-1);
}

.now-tag {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-brand-1);
}

.now-card.pre .now-tag {
  color: var(--vp-c-warning-1);
}

.now-title {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.now-card ul {
  margin: 8px 0 0;
  padding-left: 18px;
  font-size: 14.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

/* Responsive ------------------------------------------------------------ */

@media (max-width: 1080px) {
  .paths {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .refs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
  }

  .split {
    grid-template-columns: minmax(0, 1fr);
  }

  .split .block-head {
    position: static;
  }
}

@media (max-width: 640px) {
  .paths,
  .refs,
  .now {
    grid-template-columns: minmax(0, 1fr);
  }

  .chapters a {
    grid-template-columns: 32px minmax(0, 1fr);
  }

  .ch-what {
    grid-column: 2;
  }

  .eras {
    gap: 6px;
    padding: 20px 14px 16px;
  }

  .dot {
    width: 10px;
    height: 10px;
    border-radius: 3px;
  }

  .era-label strong {
    font-size: 15px;
  }

  .era-label span {
    display: none;
  }

  .kbd-hint {
    display: none;
  }
}
</style>
