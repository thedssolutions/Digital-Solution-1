import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const standaloneServer = resolve(".next", "standalone", "server.js");

if (!existsSync(standaloneServer)) {
  console.info(
    "Standalone production server is missing; running the configured build before startup.",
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

if (!existsSync(standaloneServer)) {
  throw new Error("Next.js standalone server was not generated.");
}

const prepare = spawnSync(
  process.execPath,
  [resolve("scripts", "prepareCpanel.mjs")],
  { stdio: "inherit" },
);
if (prepare.error) {
  throw prepare.error;
}
if (prepare.status !== 0) {
  process.exit(prepare.status ?? 1);
}

const server = spawn(process.execPath, [standaloneServer], {
  stdio: "inherit",
  env: {
    ...process.env,
    HOSTNAME: process.env.HOSTNAME || "0.0.0.0",
    PORT: process.env.PORT,
  },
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
