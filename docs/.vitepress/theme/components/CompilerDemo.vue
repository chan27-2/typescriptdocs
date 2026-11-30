<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

/*
 * A tiny, scripted editor: the compiler flags a typo, the typo gets fixed,
 * and hovering the property shows its type. The server render (and the
 * reduced-motion version) is the error frame: it's the whole point in one
 * still image.
 */

type Phase = "clean" | "error" | "typing" | "fixed" | "hover";

const prop = ref("nmae");
const phase = ref<Phase>("error");
const root = ref<HTMLElement>();

let timers: number[] = [];
let running = false;
let observer: IntersectionObserver | undefined;

const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

function clear() {
  timers.forEach(clearTimeout);
  timers = [];
}

function cycle() {
  clear();
  prop.value = "nmae";
  phase.value = "clean";
  let t = 700;
  at(t, () => (phase.value = "error"));
  t += 3200;
  at(t, () => (phase.value = "typing"));
  for (const s of ["nma", "nm", "n"]) at((t += 85), () => (prop.value = s));
  t += 160;
  for (const s of ["na", "nam", "name"]) at((t += 120), () => (prop.value = s));
  at((t += 260), () => (phase.value = "fixed"));
  at((t += 650), () => (phase.value = "hover"));
  at((t += 2800), () => (phase.value = "fixed"));
  at((t += 900), () => running && cycle());
}

function start() {
  if (running) return;
  running = true;
  cycle();
}

function stop() {
  running = false;
  clear();
  prop.value = "nmae";
  phase.value = "error";
}

onMounted(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.4 });
  observer.observe(root.value!);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  stop();
});
</script>

<template>
  <figure
    ref="root"
    class="editor"
    :data-phase="phase"
    role="img"
    aria-label="An editor where TypeScript underlines user.nmae and reports: Property 'nmae' does not exist on type 'User'. Did you mean 'name'?"
  >
    <div class="chrome" aria-hidden="true">
      <span class="dots"><i /><i /><i /></span>
      <span class="tab">greet.ts</span>
    </div>

    <pre class="code" aria-hidden="true"><span class="ln">1</span><span class="k">interface</span> <span class="t">User</span> <span class="p">{</span>
<span class="ln">2</span>  <span class="pr">name</span><span class="p">:</span> <span class="t">string</span><span class="p">;</span>
<span class="ln">3</span>  <span class="pr">email</span><span class="p">:</span> <span class="t">string</span><span class="p">;</span>
<span class="ln">4</span><span class="p">}</span>
<span class="ln">5</span>
<span class="ln">6</span><span class="k">function</span> <span class="f">greet</span><span class="p">(</span><span class="v">user</span><span class="p">:</span> <span class="t">User</span><span class="p">) {</span>
<span class="ln">7</span>  <span class="k">return</span> <span class="s">`Hello, </span><span class="p">${</span><span class="v">user</span><span class="p">.</span><span class="target"><span class="pr word">{{ prop }}</span><span class="caret" /><span class="card hover"><span class="k">(property)</span> <span class="t">User</span><span class="p">.</span><span class="pr">name</span><span class="p">:</span> <span class="t">string</span></span></span><span class="p">}</span><span class="s">!`</span><span class="p">;</span>
<span class="ln">8</span><span class="p">}</span><span class="card err"><span class="msg">Property <b>'nmae'</b> does not exist on type <b>'User'</b>. Did you mean <b>'name'</b>?</span><span class="code-no">ts(2551)</span></span></pre>

    <div class="status" aria-hidden="true">
      <span class="problems">
        <span class="bad">✕ 1 problem</span>
        <span class="good">✓ No problems</span>
      </span>
      <span class="lang">TypeScript</span>
    </div>
  </figure>
</template>

<style scoped>
.editor {
  --e-bg: #0e1726;
  --e-chrome: #0a111d;
  --e-line: #1c2738;
  --e-text: #dfe6f0;
  --e-dim: #5b6a80;
  --e-k: #7fb2ff;
  --e-t: #6ee7d8;
  --e-s: #f2c48d;
  --e-f: #c8b6ff;
  --e-pr: #b9d4ff;
  --e-p: #8b98ad;

  position: relative;
  margin: 0;
  border-radius: 16px;
  background: var(--e-bg);
  color: var(--e-text);
  border: 1px solid #1f2b3e;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.04) inset,
    0 30px 80px -20px rgba(14, 23, 38, 0.55),
    0 12px 24px -12px rgba(14, 23, 38, 0.4);
  font-family: var(--vp-font-family-mono);
  overflow: visible;
}

.chrome {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 40px;
  padding: 0 14px;
  background: var(--e-chrome);
  border-bottom: 1px solid var(--e-line);
  border-radius: 16px 16px 0 0;
}

.dots {
  display: flex;
  gap: 6px;
}

.dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #223047;
}

.tab {
  font-size: 12px;
  color: var(--e-text);
  padding: 4px 10px;
  border-radius: 6px;
  background: var(--e-bg);
  border: 1px solid var(--e-line);
}

.tab::before {
  content: "TS";
  font-size: 9px;
  font-weight: 700;
  color: #fff;
  background: var(--ts);
  border-radius: 2px;
  padding: 1px 3px;
  margin-right: 7px;
  vertical-align: 1px;
}

.code {
  --fs: 14px;
  position: relative;
  margin: 0;
  padding: 18px 20px 26px 0;
  font-size: var(--fs);
  line-height: 1.9;
  white-space: pre;
  overflow: visible;
}

.ln {
  display: inline-block;
  width: 44px;
  padding-right: 18px;
  text-align: right;
  color: var(--e-dim);
  user-select: none;
}

.k { color: var(--e-k); }
.t { color: var(--e-t); }
.s { color: var(--e-s); }
.f { color: var(--e-f); }
.pr { color: var(--e-pr); }
.p { color: var(--e-p); }
.v { color: var(--e-text); }

.target {
  position: relative;
  display: inline-block;
}

/* The compiler's red squiggle, drawn left to right. */
.word {
  text-decoration: underline wavy transparent;
  text-decoration-thickness: 1.5px;
  text-underline-offset: 4px;
  transition: text-decoration-color 0.25s;
}

[data-phase="error"] .word {
  text-decoration-color: var(--squiggle);
}

.caret {
  display: inline-block;
  width: 2px;
  height: 1.15em;
  margin-left: 1px;
  vertical-align: -0.2em;
  background: var(--e-k);
  opacity: 0;
}

[data-phase="typing"] .caret {
  opacity: 1;
}

.card {
  position: absolute;
  left: -8px;
  top: calc(100% + 10px);
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: max-content;
  max-width: min(360px, 78vw);
  padding: 10px 12px;
  border-radius: 10px;
  background: #162135;
  border: 1px solid #2a3953;
  box-shadow: 0 18px 40px -12px rgba(0, 0, 0, 0.6);
  font-size: 12.5px;
  line-height: 1.55;
  white-space: normal;
  opacity: 0;
  transform: translateY(-4px);
  transition: opacity 0.22s ease-out, transform 0.22s ease-out;
  pointer-events: none;
}

/* Anchored to the code column (not the token) so it never leaves the panel. */
.card.err {
  left: 40px;
  top: calc(18px + 7 * 1.9 * var(--fs) + 8px);
  border-left: 3px solid var(--squiggle);
  font-family: var(--vp-font-family-base);
  font-size: 13px;
}

.card.err b {
  font-family: var(--vp-font-family-mono);
  font-weight: 500;
  font-size: 12px;
  color: var(--e-pr);
}

.code-no {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: var(--e-dim);
}

/* Hangs left from the end of the token, so it stays inside narrow panels. */
.card.hover {
  left: auto;
  right: -10px;
  display: block;
  white-space: pre;
}

[data-phase="error"] .card.err,
[data-phase="hover"] .card.hover {
  opacity: 1;
  transform: none;
}

.status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 30px;
  padding: 0 14px;
  border-top: 1px solid var(--e-line);
  border-radius: 0 0 16px 16px;
  background: var(--e-chrome);
  font-size: 11.5px;
  color: var(--e-dim);
}

.problems {
  display: grid;
}

.problems > span {
  grid-area: 1 / 1;
  transition: opacity 0.2s;
}

.bad {
  color: #ff8a8e;
  opacity: 0;
}

.good {
  color: #6ee7a8;
}

[data-phase="error"] .bad,
[data-phase="clean"] .bad,
[data-phase="typing"] .bad {
  opacity: 1;
}

[data-phase="error"] .good,
[data-phase="clean"] .good,
[data-phase="typing"] .good {
  opacity: 0;
}

@media (max-width: 520px) {
  .code {
    --fs: 12px;
    padding-right: 12px;
  }

  .ln {
    width: 32px;
    padding-right: 12px;
  }
}
</style>
