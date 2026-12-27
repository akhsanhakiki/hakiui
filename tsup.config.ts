import { defineConfig, type Options } from "tsup";

const ui = [
  "button",
  "button-group",
  "input",
  "textarea",
  "search-field",
  "pagination",
  "switch",
  "tooltip",
  "table",
  "tabs",
  "accordion",
  "checkbox",
  "radio",
  "calendar",
  "modal",
  "drawer",
  "dropdown",
  "divider",
  "popover",
  "tag-group",
  "autocomplete",
  "bar-chart",
  "line-chart",
  "gauge",
  "combo-chart",
  "pie-chart",
  "donut-chart",
  "agent-thinking",
  "date-picker",
  "toast",
  "alert",
  "badge",
  "avatar",
  "progress",
  "skeleton",
  "spinner",
  "slider",
  "stepper",
  "workflow-stepper",
  "breadcrumbs",
  "chip",
  "code-block",
  "kbd",
  "menu",
  "otp-input",
  "sidebar",
  "model-selector",
  "prompt-input",
  "chat-message",
  "thinking-steps",
  "tool-calls",
  "prompt-suggestions",
  "tree",
  "document-editor"
] as const;

const shared = {
  format: ["esm", "cjs"],
  dts: true,
  // Only the few interface icons in use are bundled, so an install brings no other package along.
  noExternal: ["lucide-react"],
  external: ["react", "react-dom", "react/jsx-runtime"],
} satisfies Options;

// React-free modules. Node imports tokens.js while generating theme.css, and
// server components may import these without crossing a client boundary.
const serverEntry = {
  "hex-to-rgb": "src/lib/hex-to-rgb.ts",
  radius: "src/lib/radius.ts",
  tokens: "src/lib/tokens.ts",
  themes: "src/lib/themes.ts",
  icons: "src/lib/icons.ts",
};

const clientEntry: Record<string, string> = {
  index: "src/index.ts",
  "theme-provider": "src/components/theme-provider.tsx",
  chart: "src/lib/chart.ts",
};

for (const name of ui) {
  clientEntry[name] = `src/components/ui/${name}.tsx`;
}

export default defineConfig([
  {
    // The MCP server as one file, with the SDK inside.
    entry: { mcp: "mcp/server.mjs" },
    format: ["esm"],
    platform: "node",
    target: "node20",
    noExternal: [/.*/],
    minify: true,
    outExtension: () => ({ js: ".mjs" }),
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
    clean: false,
  },
  {
    entry: { "standalone-runtime": "src/lib/standalone.ts" },
    format: ["iife"],
    globalName: "hakiStandalone",
    outExtension: () => ({ js: ".js" }),
    clean: false,
  },
  {
    ...shared,
    entry: serverEntry,
    clean: false,
  },
  {
    ...shared,
    entry: clientEntry,
    clean: false,
    // Next.js App Router refuses to import these entries unless the directive
    // is the first line of the published module.
    banner: { js: '"use client";' },
  },
]);
