import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme-without-fonts";
import TwoslashFloatingVue from "@shikijs/vitepress-twoslash/client";

import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/schibsted-grotesk";
import "@shikijs/vitepress-twoslash/style.css";
import "./style.css";

import HomePage from "./components/HomePage.vue";
import ReleaseTimeline from "./components/ReleaseTimeline.vue";
import ReleaseMeta from "./components/ReleaseMeta.vue";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(TwoslashFloatingVue);
    app.component("HomePage", HomePage);
    app.component("ReleaseTimeline", ReleaseTimeline);
    app.component("ReleaseMeta", ReleaseMeta);
  },
} satisfies Theme;
