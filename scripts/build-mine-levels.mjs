import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
for (const level of ["L1", "L2", "L3"]) {
  console.log(`\n=== Building ${level} mine geometry ===`);
  const result = spawnSync(process.execPath, ["--experimental-strip-types", "tools/mine-gen/build.ts"], {
    cwd: root, stdio: "inherit", env: { ...process.env, MINE_LEVEL: level },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
