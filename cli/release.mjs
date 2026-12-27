import { readFileSync } from "node:fs";

export { SITE } from "./public.mjs";

export const { name, version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
export const CLI_ARGS = ["--yes", `--package=${name}@${version}`, "hakiui"];
export const CLI = `npx ${CLI_ARGS.join(" ")}`;
