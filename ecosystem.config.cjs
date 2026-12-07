const path = require("node:path");

const root = __dirname;

module.exports = {
  apps: [
    {
      name: "digital-solution-api",
      cwd: path.join(root, "server"),
      script: "src/index.js",
      env: {
        NODE_ENV: "production",
        HOST: "127.0.0.1",
        PORT: "4000",
      },
    },
    {
      name: "digital-solution-web",
      cwd: path.join(root, "client"),
      script: "scripts/startProduction.mjs",
      interpreter: "node",
      env: {
        NODE_ENV: "production",
        HOSTNAME: "127.0.0.1",
        PORT: "3000",
      },
    },
    {
      name: "digital-solution-admin",
      cwd: path.join(root, "admin"),
      script: "node_modules/next/dist/bin/next",
      args: "start --hostname 127.0.0.1 --port 3001",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
