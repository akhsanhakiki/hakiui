export const SITE = "https://hakiui.akhsanhakiki.com";

export const tarballName = (version) => `hakistudio-hakiui-${version}.tgz`;
export const tarballUrl = (version) => `${SITE}/pkg/${tarballName(version)}`;
export const cliArgs = (version) => ["--yes", `--package=${tarballUrl(version)}`, "hakiui"];
