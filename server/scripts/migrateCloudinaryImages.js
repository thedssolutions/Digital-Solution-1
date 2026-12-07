import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import BlogPost from "../src/models/BlogPost.js";
import FooterSettings from "../src/models/FooterSettings.js";
import Industry from "../src/models/Industry.js";
import MarkdownContent from "../src/models/MarkdownContent.js";
import Page from "../src/models/Page.js";
import PageSection from "../src/models/PageSection.js";
import PageSeo from "../src/models/PageSeo.js";
import PortfolioProject from "../src/models/PortfolioProject.js";
import SeoSettings from "../src/models/SeoSettings.js";
import Service from "../src/models/Service.js";
import SiteSettings from "../src/models/SiteSettings.js";
import Testimonial from "../src/models/Testimonial.js";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const serverDirectory = path.resolve(scriptDirectory, "..");
const repositoryDirectory = path.resolve(serverDirectory, "..");
const publicDirectories = [
  {
    name: "client",
    path: path.join(repositoryDirectory, "client", "public"),
  },
  {
    name: "admin",
    path: path.join(repositoryDirectory, "admin", "public"),
  },
].filter(({ path: directory }) => fs.existsSync(directory));

const {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} = process.env;

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.error(
    "Missing Cloudinary credentials. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
  );
  process.exit(1);
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

const imageExtensions = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
  ".avif",
  ".svg",
]);
const replaceableExtensions = new Set([
  ".js",
  ".jsx",
  ".mjs",
  ".ts",
  ".tsx",
  ".json",
  ".html",
  ".htm",
  ".css",
  ".md",
  ".yml",
  ".yaml",
  ".xml",
  ".txt",
  ".svg",
]);
const ignoredDirectories = new Set([
  ".git",
  ".next",
  ".next-dev",
  ".output",
  "node_modules",
  "out",
]);
const localImageOrigins = [
  "https://thedssolution.com",
  "https://www.thedssolution.com",
  "http://thedssolution.com",
  "http://www.thedssolution.com",
];
const contentModels = [
  BlogPost,
  FooterSettings,
  Industry,
  MarkdownContent,
  Page,
  PageSection,
  PageSeo,
  PortfolioProject,
  SeoSettings,
  Service,
  SiteSettings,
  Testimonial,
];

function listFiles(directory, files = []) {
  if (!fs.existsSync(directory)) return files;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) listFiles(fullPath, files);
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

function listImageFiles() {
  return publicDirectories.flatMap(({ path: directory, name }) =>
    listFiles(directory)
      .filter((filePath) =>
        imageExtensions.has(path.extname(filePath).toLowerCase()),
      )
      .map((filePath) => ({ appName: name, filePath, publicDirectory: directory })),
  );
}

function getCloudinaryPublicId(name, relativePath) {
  const sanitized = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (sanitized === name) return name;
  const suffix = crypto
    .createHash("sha256")
    .update(relativePath)
    .digest("hex")
    .slice(0, 8);
  return `${sanitized || "image"}-${suffix}`;
}

function uploadFile({ appName, filePath, publicDirectory }) {
  const relativePath = path
    .relative(publicDirectory, filePath)
    .split(path.sep)
    .join("/");
  const webPath = `/${relativePath}`;
  const parsed = path.posix.parse(relativePath);
  const folder = `digital-solution/assets/${appName}/${parsed.dir}`
    .replace(/\/+/g, "/")
    .replace(/\/+$/, "");
  const publicId = getCloudinaryPublicId(parsed.name, relativePath);

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      filePath,
      {
        folder,
        public_id: publicId,
        resource_type: "image",
        overwrite: true,
      },
      (error, result) => {
        if (error) reject(error);
        else if (!result?.secure_url)
          reject(new Error("Cloudinary returned no secure image URL."));
        else {
          const extension = path.extname(filePath).toLowerCase();
          const url =
            extension === ".svg"
              ? result.secure_url
              : result.secure_url.replace(
                  "/image/upload/",
                  "/image/upload/f_auto,q_auto/",
                );
          resolve({ appName, filePath, webPath, url });
        }
      },
    );
  });
}

function getCloudinaryAssetId({ appName, filePath, publicDirectory }) {
  const relativePath = path
    .relative(publicDirectory, filePath)
    .split(path.sep)
    .join("/");
  const parsed = path.posix.parse(relativePath);
  const folder = `digital-solution/assets/${appName}/${parsed.dir}`
    .replace(/\/+/g, "/")
    .replace(/\/+$/, "");
  return `${folder}/${getCloudinaryPublicId(parsed.name, relativePath)}`;
}

async function mapWithConcurrency(items, limit, callback) {
  const results = new Array(items.length);
  const errors = [];
  let nextIndex = 0;
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (nextIndex < items.length) {
        const index = nextIndex;
        nextIndex += 1;
        try {
          results[index] = await callback(items[index]);
        } catch (error) {
          errors.push({
            item: items[index],
            error:
              error?.message ||
              error?.error?.message ||
              (typeof error === "string" ? error : JSON.stringify(error)),
          });
        }
      }
    },
  );
  await Promise.all(workers);
  return { results, errors };
}

function replaceString(value, mapping) {
  const protectedUrls = [];
  let result = value.replace(
    /https:\/\/res\.cloudinary\.com\/[^\s"'<>]+/g,
    (url) => {
      const index = protectedUrls.push(url) - 1;
      return `\u0000CLOUDINARY_${index}\u0000`;
    },
  );
  for (const [webPath, cloudinaryUrl] of mapping) {
    const variants = [...new Set([webPath, encodeURI(webPath)])];
    for (const variant of variants) {
      for (const origin of localImageOrigins) {
        result = result.split(`${origin}${variant}`).join(cloudinaryUrl);
      }
      result = result.split(variant).join(cloudinaryUrl);
    }
  }
  return result.replace(/\u0000CLOUDINARY_(\d+)\u0000/g, (_match, index) =>
    protectedUrls[Number(index)],
  );
}

function hasLocalImageReference(value, mapping) {
  const content = value.replace(
    /https:\/\/res\.cloudinary\.com\/[^\s"'<>]+/g,
    "",
  );
  for (const webPath of mapping.keys()) {
    if (content.includes(webPath) || content.includes(encodeURI(webPath)))
      return true;
    for (const origin of localImageOrigins) {
      if (
        content.includes(`${origin}${webPath}`) ||
        content.includes(`${origin}${encodeURI(webPath)}`)
      )
        return true;
    }
  }
  return false;
}

function replaceImagePaths(value, mapping) {
  if (typeof value === "string") {
    const updated = replaceString(value, mapping);
    return { value: updated, changed: updated !== value };
  }
  if (
    value === null ||
    typeof value !== "object" ||
    value instanceof Date ||
    Buffer.isBuffer(value) ||
    value._bsontype
  )
    return { value, changed: false };

  if (Array.isArray(value)) {
    let changed = false;
    const updated = value.map((entry) => {
      const result = replaceImagePaths(entry, mapping);
      changed ||= result.changed;
      return result.value;
    });
    return { value: updated, changed };
  }

  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null)
    return { value, changed: false };

  let changed = false;
  const updated = {};
  for (const [key, entry] of Object.entries(value)) {
    const result = replaceImagePaths(entry, mapping);
    updated[key] = result.value;
    changed ||= result.changed;
  }
  return { value: updated, changed };
}

function rewriteSourceFiles(directory, mapping) {
  let updatedFiles = 0;
  for (const filePath of listFiles(directory)) {
    if (!replaceableExtensions.has(path.extname(filePath).toLowerCase()))
      continue;

    const original = fs.readFileSync(filePath, "utf8");
    const updated = replaceString(original, mapping);
    if (updated !== original) {
      fs.writeFileSync(filePath, updated, "utf8");
      updatedFiles += 1;
    }
  }
  return updatedFiles;
}

function rewriteDynamicPortfolioAssets(mapping) {
  const imageEntries = [...mapping].filter(([webPath]) =>
    webPath.startsWith("/portfolio/ads/"),
  );
  if (!imageEntries.length) return 0;

  const imagesByName = Object.fromEntries(
    imageEntries.map(([webPath, url]) => [
      path.posix.basename(webPath, path.posix.extname(webPath)),
      url,
    ]),
  );
  const filePath = path.join(
    repositoryDirectory,
    "client",
    "src",
    "lib",
    "adsCampaigns.js",
  );
  const original = fs.readFileSync(filePath, "utf8");
  const imageMap = `const AD_CAMPAIGN_IMAGES = ${JSON.stringify(imagesByName, null, 2)};\n\n`;
  const withMap = original.replace(
    "const AD_CAMPAIGN_NAMES = [",
    `${imageMap}const AD_CAMPAIGN_NAMES = [`,
  );
  const updated = withMap.replace(
    "image: `/portfolio/ads/${encodeURIComponent(`${name}.png`)}`,",
    "image: AD_CAMPAIGN_IMAGES[name],",
  );
  if (updated === original)
    throw new Error(
      "Could not replace the dynamic portfolio campaign image paths.",
    );
  fs.writeFileSync(filePath, updated, "utf8");
  return 1;
}

function verifySourceFiles(directory, mapping) {
  const remaining = [];
  for (const filePath of listFiles(directory)) {
    if (!replaceableExtensions.has(path.extname(filePath).toLowerCase()))
      continue;
    const content = fs.readFileSync(filePath, "utf8");
    if (hasLocalImageReference(content, mapping)) remaining.push(filePath);
  }
  return remaining;
}

async function migrateCmsReferences(mapping) {
  let updatedDocuments = 0;
  for (const model of contentModels) {
    const cursor = model.collection.find({});
    for await (const document of cursor) {
      const result = replaceImagePaths(document, mapping);
      if (!result.changed) continue;
      await model.collection.replaceOne({ _id: document._id }, result.value);
      updatedDocuments += 1;
    }
  }
  return updatedDocuments;
}

async function verifyCmsReferences(mapping) {
  const remaining = [];
  for (const model of contentModels) {
    const cursor = model.collection.find({});
    for await (const document of cursor) {
      const serialized = JSON.stringify(document);
      if (hasLocalImageReference(serialized, mapping))
        remaining.push(model.modelName);
    }
  }
  return [...new Set(remaining)];
}

async function verifyCloudinaryAssets(imageFiles) {
  const expected = new Set(imageFiles.map(getCloudinaryAssetId));
  const found = new Set();
  for (const { name } of publicDirectories) {
    let nextCursor;
    do {
      const result = await cloudinary.api.resources({
        type: "upload",
        resource_type: "image",
        prefix: `digital-solution/assets/${name}/`,
        max_results: 500,
        ...(nextCursor ? { next_cursor: nextCursor } : {}),
      });
      for (const resource of result.resources ?? [])
        found.add(resource.public_id);
      nextCursor = result.next_cursor;
    } while (nextCursor);
  }
  const missing = [...expected].filter((publicId) => !found.has(publicId));
  if (missing.length)
    throw new Error(
      `${missing.length} Cloudinary image(s) are missing; local files were kept.`,
    );
}

function verifyReferences(mappings) {
  const clientMapping = mappings.get("client");
  const adminMapping = mappings.get("admin");
  const unconvertedFiles = [
    ...(clientMapping.size
      ? verifySourceFiles(
          path.join(repositoryDirectory, "client"),
          clientMapping,
        )
      : []),
    ...(adminMapping.size
      ? verifySourceFiles(
          path.join(repositoryDirectory, "admin"),
          adminMapping,
        )
      : []),
    ...(clientMapping.size
      ? verifySourceFiles(
          path.join(repositoryDirectory, "server"),
          clientMapping,
        )
      : []),
  ];
  return { unconvertedFiles };
}

function deleteLocalImages(imageFiles) {
  for (const { filePath } of imageFiles) fs.unlinkSync(filePath);
  for (const { path: directory } of publicDirectories)
    removeEmptyDirectories(directory);
}

function removeEmptyDirectories(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const childDirectory = path.join(directory, entry.name);
    removeEmptyDirectories(childDirectory);
    if (fs.readdirSync(childDirectory).length === 0)
      fs.rmdirSync(childDirectory);
  }
}

async function main() {
  if (!process.env.MONGODB_URI)
    throw new Error("MONGODB_URI is required to migrate CMS image references.");

  const imageFiles = listImageFiles();
  if (!imageFiles.length) {
    console.log("No local public images found.");
    return;
  }

  if (process.argv.includes("--dry-run")) {
    const totalBytes = imageFiles.reduce(
      (total, { filePath }) => total + fs.statSync(filePath).size,
      0,
    );
    for (const { name, path: directory } of publicDirectories) {
      const appImages = imageFiles.filter(
        ({ appName }) => appName === name,
      );
      const appBytes = appImages.reduce(
        (total, { filePath }) => total + fs.statSync(filePath).size,
        0,
      );
      console.log(
        `${name}: ${appImages.length} images, ${(appBytes / 1024 / 1024).toFixed(2)} MB (${directory})`,
      );
    }
    console.log(
      `Dry run only: ${imageFiles.length} images, ${(totalBytes / 1024 / 1024).toFixed(2)} MB total; no upload or deletion performed.`,
    );
    return;
  }

  await mongoose.connect(process.env.MONGODB_URI);
  try {
    const verificationMappings = new Map([
      ["client", new Map()],
      ["admin", new Map()],
    ]);
    for (const imageFile of imageFiles) {
      const relativePath = path
        .relative(imageFile.publicDirectory, imageFile.filePath)
        .split(path.sep)
        .join("/");
      verificationMappings
        .get(imageFile.appName)
        .set(`/${relativePath}`, "");
    }

    if (process.argv.includes("--verify-only")) {
      await verifyCloudinaryAssets(imageFiles);
      const { unconvertedFiles } = verifyReferences(verificationMappings);
      const unconvertedDocuments =
        verificationMappings.get("client").size
          ? await verifyCmsReferences(verificationMappings.get("client"))
          : [];
      if (unconvertedFiles.length || unconvertedDocuments.length) {
        console.error(
          `Unconverted references remain in ${unconvertedFiles.length} source file(s) and ${unconvertedDocuments.length} CMS model(s).`,
        );
        for (const filePath of unconvertedFiles)
          console.error(`Source: ${path.relative(repositoryDirectory, filePath)}`);
        for (const modelName of unconvertedDocuments)
          console.error(`CMS model: ${modelName}`);
        throw new Error("Local images were kept because references remain.");
      }
      console.log(
        `Verified ${imageFiles.length} Cloudinary assets and all source/CMS references.`,
      );
      if (process.argv.includes("--delete-local")) {
        deleteLocalImages(imageFiles);
        console.log(`Removed ${imageFiles.length} local image files.`);
      }
      return;
    }

    const { results, errors } = await mapWithConcurrency(
      imageFiles,
      4,
      uploadFile,
    );
    if (errors.length) {
      for (const { item, error } of errors) {
        console.error(
          `Upload failed: ${path.relative(item.publicDirectory, item.filePath)}: ${error}`,
        );
      }
      throw new Error(
        `${errors.length} image upload(s) failed; local files were kept.`,
      );
    }

    const mappings = new Map([
      ["client", new Map()],
      ["admin", new Map()],
    ]);
    for (const result of results) {
      mappings.get(result.appName).set(result.webPath, result.url);
    }
    console.log(
      `Uploaded ${results.length} images from ${publicDirectories.length} app(s).`,
    );
    await verifyCloudinaryAssets(imageFiles);

    let updatedSourceFiles = 0;
    const clientMapping = mappings.get("client");
    const adminMapping = mappings.get("admin");
    if (clientMapping.size) {
      updatedSourceFiles += rewriteSourceFiles(
        path.join(repositoryDirectory, "client"),
        clientMapping,
      );
      updatedSourceFiles += rewriteDynamicPortfolioAssets(clientMapping);
      updatedSourceFiles += rewriteSourceFiles(
        path.join(repositoryDirectory, "server"),
        clientMapping,
      );
    }
    if (adminMapping.size) {
      updatedSourceFiles += rewriteSourceFiles(
        path.join(repositoryDirectory, "admin"),
        adminMapping,
      );
    }
    const updatedDocuments = clientMapping.size
      ? await migrateCmsReferences(clientMapping)
      : 0;
    console.log(
      `Updated ${updatedSourceFiles} source files and ${updatedDocuments} CMS documents.`,
    );

    const { unconvertedFiles } = verifyReferences(mappings);
    const unconvertedDocuments = clientMapping.size
      ? await verifyCmsReferences(clientMapping)
      : [];
    if (unconvertedFiles.length || unconvertedDocuments.length) {
      throw new Error(
        `Unconverted image references remain in ${unconvertedFiles.length} source file(s) and ${unconvertedDocuments.length} CMS model(s); local files were kept.`,
      );
    }

    deleteLocalImages(imageFiles);
    console.log(
      `Removed ${imageFiles.length} local image files after reference verification.`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
