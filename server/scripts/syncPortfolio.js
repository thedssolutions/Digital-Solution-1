import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import PortfolioProject from "../src/models/PortfolioProject.js";
import { createPortfolioArtwork } from "./portfolioArtwork.js";

const serverDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const workspaceDirectory = path.resolve(serverDirectory, "..");
const clientImageDirectory = path.join(
  workspaceDirectory,
  "client",
  "public",
  "images",
  "portfolio",
);
const projects = JSON.parse(
  await fs.readFile(
    path.join(serverDirectory, "src", "seeds", "portfolio.json"),
    "utf8",
  ),
);

if (projects.length !== 47) {
  throw new Error(`Expected 47 portfolio projects; found ${projects.length}.`);
}

const slugs = new Set(projects.map(({ slug }) => slug));
if (slugs.size !== projects.length) {
  throw new Error("Portfolio seed contains duplicate slugs.");
}

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("MONGODB_URI is required to sync portfolio content.");
}

try {
  await mongoose.connect(mongoUri);
  await fs.mkdir(clientImageDirectory, { recursive: true });

  for (const [index, project] of projects.entries()) {
    const filePath = path.join(clientImageDirectory, `${project.slug}.svg`);
    await fs.writeFile(
      filePath,
      createPortfolioArtwork(project, index),
      "utf8",
    );
  }

  const operations = projects.map((project, index) => ({
    updateOne: {
      filter: { slug: project.slug },
      update: {
        $set: {
          ...project,
          published: true,
          order: index,
        },
        $setOnInsert: { content: "", client: "" },
      },
      upsert: true,
    },
  }));
  await PortfolioProject.bulkWrite(operations, { ordered: true });
  console.log(`Synced ${projects.length} portfolio projects and original artworks.`);
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
