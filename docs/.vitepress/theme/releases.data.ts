import path from "node:path";
import { listReleases, type Release } from "../releases.ts";

declare const data: Release[];
export { data, type Release };

export default {
  watch: ["../../release-notes/*.md"],
  load(): Release[] {
    return listReleases(path.resolve(import.meta.dirname, "../.."));
  },
};
