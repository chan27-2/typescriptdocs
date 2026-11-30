<script setup lang="ts">
import { computed, ref } from "vue";
import { withBase } from "vitepress";
import { data as releases, type Release } from "../releases.data";
import { formatMonthYear } from "../format";

const query = ref("");
const PREVIEW = 5;

const latest = releases.find((r) => r.status === "stable");
const terms = computed(() => query.value.toLowerCase().split(/\s+/).filter(Boolean));

function matches(title: string) {
  const t = title.toLowerCase();
  return terms.value.every((term) => t.includes(term));
}

const groups = computed(() => {
  const out: { major: number; items: { r: Release; shown: Release["highlights"]; more: number }[] }[] = [];
  for (const r of releases) {
    let shown = r.highlights;
    if (terms.value.length) {
      shown = r.highlights.filter((h) => matches(h.title));
      if (!shown.length && !matches(`typescript ${r.version}`)) continue;
    }
    const more = terms.value.length ? 0 : Math.max(0, shown.length - PREVIEW);
    if (!terms.value.length) shown = shown.slice(0, PREVIEW);

    let g = out.find((x) => x.major === r.major);
    if (!g) out.push((g = { major: r.major, items: [] }));
    g.items.push({ r, shown, more });
  }
  return out;
});

const hitCount = computed(() => groups.value.reduce((n, g) => n + g.items.reduce((m, i) => m + i.shown.length, 0), 0));

function highlight(title: string) {
  const escaped = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  if (!terms.value.length) return escaped;
  const re = new RegExp(`(${terms.value.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return escaped.replace(re, "<mark>$1</mark>");
}
</script>

<template>
  <div class="timeline">
    <div class="search">
      <label for="release-q" class="visually-hidden">Find a feature</label>
      <input
        id="release-q"
        v-model="query"
        type="search"
        placeholder="Find when a feature landed: satisfies, decorators, enums…"
        autocomplete="off"
        spellcheck="false"
      />
      <p class="count" aria-live="polite">
        <template v-if="terms.length">{{ hitCount }} matching {{ hitCount === 1 ? "section" : "sections" }}</template>
        <template v-else>{{ releases.length }} releases</template>
      </p>
    </div>

    <p v-if="!groups.length" class="empty">
      No release heading mentions “{{ query }}”. Try a shorter word, or use the site search (⌘K) to search the full text.
    </p>

    <section v-for="g in groups" :key="g.major" class="major">
      <h2 :id="`v${g.major}`">TypeScript {{ g.major }}</h2>
      <ol>
        <li v-for="{ r, shown, more } in g.items" :key="r.slug" class="rel">
          <a class="ver" :href="withBase(`/release-notes/${r.slug}`)">
            <span class="num">{{ r.version }}</span>
            <span v-if="r.status !== 'stable'" class="tag pre">{{ r.status === "beta" ? "Beta" : "RC" }}</span>
            <span v-else-if="r === latest" class="tag latest">Latest</span>
          </a>
          <time class="when" :datetime="r.released">{{ formatMonthYear(r.released) }}</time>
          <ul class="hl">
            <li v-for="h in shown" :key="h.anchor">
              <a :href="withBase(`/release-notes/${r.slug}#${h.anchor}`)" v-html="highlight(h.title)" />
            </li>
            <li v-if="more" class="more">
              <a :href="withBase(`/release-notes/${r.slug}`)">+ {{ more }} more</a>
            </li>
          </ul>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.timeline {
  margin-top: 8px;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.search {
  position: sticky;
  top: calc(var(--vp-nav-height) + 8px);
  z-index: 5;
  padding: 10px 0;
  background: var(--vp-c-bg);
}

input {
  width: 100%;
  height: 50px;
  padding: 0 18px;
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
  font-size: 16px;
  color: var(--vp-c-text-1);
  transition: border-color 0.15s, box-shadow 0.15s;
}

input:focus {
  outline: none;
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 4px var(--vp-c-brand-soft);
}

.count {
  margin: 8px 2px 0 !important;
  font-size: 13px !important;
  color: var(--vp-c-text-3);
}

.empty {
  color: var(--vp-c-text-2);
}

.major h2 {
  margin-top: 40px;
  padding-top: 0;
  border-top: none;
}

.major + .major {
  margin-top: 24px;
}

ol {
  list-style: none;
  padding: 0 !important;
  margin: 0 !important;
}

.rel {
  display: grid;
  grid-template-columns: 92px 76px minmax(0, 1fr);
  gap: 4px 20px;
  align-items: baseline;
  padding: 18px 0;
  margin: 0 !important;
  border-bottom: 1px solid var(--vp-c-divider);
}

.ver {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  text-decoration: none !important;
}

.num {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--vp-c-text-1);
}

.ver:hover .num {
  color: var(--vp-c-brand-1);
}

.tag {
  font-family: var(--font-display);
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 1px 7px;
  border-radius: 999px;
}

.tag.latest {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.tag.pre {
  color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}

.when {
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}

.hl {
  list-style: none;
  padding: 0 !important;
  margin: 0 !important;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 8px;
}

.hl li {
  margin: 0 !important;
}

.hl a {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 7px;
  border: 1px solid var(--vp-c-divider);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.5;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: border-color 0.15s, color 0.15s;
}

.hl a:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.hl .more a {
  border-style: dashed;
  color: var(--vp-c-text-2);
}

.hl :deep(mark) {
  background: rgba(49, 120, 198, 0.22);
  color: inherit;
  border-radius: 3px;
  padding: 0 1px;
}

@media (max-width: 640px) {
  .rel {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .ver {
    flex-direction: row;
    align-items: center;
    gap: 10px;
  }

  .when {
    justify-self: end;
  }

  .hl {
    grid-column: 1 / -1;
    margin-top: 8px !important;
  }
}
</style>
