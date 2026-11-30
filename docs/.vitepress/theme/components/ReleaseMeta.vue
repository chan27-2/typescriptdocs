<script setup lang="ts">
import { computed, ref } from "vue";
import { useData } from "vitepress";
import { data as releases } from "../releases.data";
import { formatDate } from "../format";

const { page } = useData();

const release = computed(() => {
  const m = page.value.relativePath.match(/^release-notes\/(typescript-\d+-\d+)\.md$/);
  return m ? releases.find((r) => r.slug === m[1]) : undefined;
});

const latestStable = computed(() => releases.find((r) => r.status === "stable"));

const install = computed(() =>
  release.value?.status === "stable"
    ? `npm install -D typescript@${release.value.version}`
    : `npm install -D typescript@${release.value?.status}`,
);

const copied = ref(false);
async function copy() {
  await navigator.clipboard.writeText(install.value);
  copied.value = true;
  setTimeout(() => (copied.value = false), 1600);
}
</script>

<template>
  <div v-if="release" class="release-meta">
    <span v-if="release.status !== 'stable'" class="badge pre">{{ release.status === "beta" ? "Beta" : "RC" }}</span>
    <span v-else-if="release === latestStable" class="badge latest">Latest</span>
    <span class="date">
      {{ release.status === "stable" ? "Released" : "Published" }}
      <time :datetime="release.released">{{ formatDate(release.released) }}</time>
    </span>
    <button class="install" type="button" :aria-label="`Copy: ${install}`" @click="copy">
      <code>{{ install }}</code>
      <span class="hint" aria-live="polite">{{ copied ? "Copied" : "Copy" }}</span>
    </button>
  </div>
</template>

<style scoped>
.release-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  margin-bottom: 20px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.badge {
  font-family: var(--font-display);
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 3px 9px;
  border-radius: 999px;
}

.badge.latest {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.badge.pre {
  color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}

.install {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 4px 6px 4px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-alt);
  cursor: pointer;
  transition: border-color 0.15s;
}

.install:hover {
  border-color: var(--vp-c-border);
}

.install code {
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  color: var(--vp-c-text-1);
}

.hint {
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-2);
  min-width: 52px;
  text-align: center;
}
</style>
