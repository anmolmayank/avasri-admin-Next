import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "..");
const generatedTypeDirectories = [
  path.join(projectRoot, ".next", "types"),
  path.join(projectRoot, ".next", "dev", "types"),
];

function runNodeScript(scriptPath, args, label) {
  const absoluteScriptPath = path.join(projectRoot, "node_modules", scriptPath);
  if (!fs.existsSync(absoluteScriptPath)) {
    console.error(`Cannot find ${label} at ${absoluteScriptPath}. Run npm ci first.`);
    process.exit(1);
  }

  const result = spawnSync(process.execPath, [absoluteScriptPath, ...args], {
    cwd: projectRoot,
    stdio: "inherit",
    env: process.env,
  });

  if (result.error) {
    console.error(`Unable to start ${label}:`, result.error);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

// Next 16 keeps separate production and development route type trees. When
// routes are removed, old validator files can survive in either tree and make
// tsc report imports for pages that no longer exist. Remove only these generated
// type folders, then have Next regenerate the current route definitions.
for (const directory of generatedTypeDirectories) {
  fs.rmSync(directory, { recursive: true, force: true });
}

runNodeScript(path.join("next", "dist", "bin", "next"), ["typegen"], "Next.js route type generator");
runNodeScript(path.join("typescript", "bin", "tsc"), ["--noEmit", "--incremental", "false"], "TypeScript compiler");
