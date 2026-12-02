import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const buildIdPath = resolve(".next", "BUILD_ID");

if (!existsSync(buildIdPath)) {
  console.info(
    "Production build is missing; running the configured build before startup.",
  );
  const build = spawnSync("npm", ["run", "build"], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  if (build.error) {
    throw build.error;
  }
  if (build.status !== 0) {
    process.exit(build.status ?? 1);
  }
}

const nextCli = resolve("node_modules", "next", "dist", "bin", "next");
const server = spawn(process.execPath, [nextCli, "start"], {
  stdio: "inherit",
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.kill(signal));
}

server.on("error", (error) => {
  console.error("Failed to start the Next.js production server:", error);
  process.exitCode = 1;
});

server.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
