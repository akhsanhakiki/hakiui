#!/usr/bin/env node
// Claude Code PostToolUse hook: checks the UI file that was just edited.
// Exit 2 sends the findings back to Claude. Anything unexpected exits 0 so editing is never blocked.
import { existsSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { checkPaths, isUiFile } from "../scripts/check-slop.mjs";

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const edited = input.tool_input?.file_path;
  const file = edited && resolve(input.cwd ?? ".", edited);
  if (file && existsSync(file) && isUiFile(file) && !file.split(sep).some((p) => p === "node_modules" || p === "dist")) {
    const { findings } = checkPaths([file]);
    if (findings.length) {
      console.error(`Design check on the edited file (each is a question: was this chosen?). Fix what you introduced, or keep it with "slop-ok: <rule> <reason>". Leave older findings in code you were not asked to change, and mention them.\n${findings
        .slice(0, 10).map((f) => `${f.file}:${f.line} ${f.rule} [${f.style}] ${f.why} Fix: ${f.fix}`).join("\n")}${findings.length > 10 ? `\n${findings.length - 10} more.` : ""}`);
      process.exitCode = 2;
    }
  }
} catch {
  // A broken check must not interrupt the work.
}
