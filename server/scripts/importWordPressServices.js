import "dotenv/config";
import crypto from "node:crypto";
import path from "node:path";
import mongoose from "mongoose";
import { uploadImageBuffer } from "../src/lib/cloudinaryImages.js";
import Service from "../src/models/Service.js";

const sourceUrl = "https://www.thedssolution.com";
const allowedImageHosts = new Set([
  "www.thedssolution.com",
  "thedssolution.com",
]);
const servicePages = new Map([
  ["seo", ["seo-services"]],
  ["local-seo", ["local-seo"]],
  ["technical-seo", ["technical-seo"]],
  ["enterprise-seo", ["enterprise-seo"]],
  ["seo-migration", ["seo-migration"]],
  ["conversion-rate-optimization", ["conversion-rate-optimization"]],
  ["social-media-marketing", ["social-media-management"]],
  ["google-ads", ["ppc-services", "google-search-ads"]],
  ["meta-ads", ["paid-social-ads", "meta-ads"]],
  [
    "web-development",
    [
      "website-and-ui-ux-design",
      "website-designing-services",
      "ui-ux-design",
      "app-development",
    ],
  ],
  ["graphic-design", ["creatives", "graphic-design-services"]],
  ["ugc-reels-creator-marketing", ["influencer-marketing"]],
  ["influencer-marketing", ["influencer-marketing"]],
  ["cro", ["conversion-rate-optimization"]],
  ["brand-identity-design", ["creatives", "branding-services"]],
  ["ai-automation-systems", ["services-two"]],
]);
const sourcePathTargets = new Map([
  ["/seo-services", "/services/seo"],
  ["/social-media-management", "/services/social-media-marketing"],
  ["/ppc-services", "/services/google-ads"],
  ["/ppc-services/google-search-ads", "/services/google-ads"],
  ["/paid-social-ads", "/services/meta-ads"],
  ["/paid-social-ads/meta-ads", "/services/meta-ads"],
  ["/creatives", "/services/graphic-design"],
  ["/creatives/graphic-design-services", "/services/graphic-design"],
  ["/creatives/graphic-design-servies", "/services/graphic-design"],
  ["/creatives/branding-services", "/services/brand-identity-design"],
  ["/website-and-ui-ux-design", "/services/web-development"],
  [
    "/website-and-ui-ux-design/website-designing-services",
    "/services/web-development",
  ],
  ["/website-and-ui-ux-design/ui-ux-design", "/services/web-development"],
  ["/influencer-marketing", "/services/influencer-marketing"],
  ["/seo-services/local-seo", "/services/local-seo"],
  ["/seo-services/technical-seo", "/services/technical-seo"],
  ["/seo-services/enterprise-seo", "/services/enterprise-seo"],
  ["/seo-services/seo-migration", "/services/seo-migration"],
  [
    "/seo-services/conversion-rate-optimization",
    "/services/conversion-rate-optimization",
  ],
]);
const allSourcePageSlugs = [...new Set([...servicePages.values()].flat())];
const allowedTags = new Set([
  "a",
  "b",
  "blockquote",
  "br",
  "em",
  "figcaption",
  "figure",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "i",
  "li",
  "ol",
  "p",
  "strong",
  "span",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "ul",
]);
const removableTags =
  /<(script|style|svg|iframe|object|embed|video|audio|canvas|form|button|input|select|option|textarea|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const imageExtensions = new Set([
  ".avif",
  ".gif",
  ".jpeg",
  ".jpg",
  ".png",
  ".webp",
]);
const mimeExtensions = new Map([
  ["image/avif", ".avif"],
  ["image/gif", ".gif"],
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

function decodeHtml(value = "") {
  const namedEntities = {
    amp: "&",
    apos: "'",
    copy: "©",
    hellip: "…",
    ldquo: "“",
    lsquo: "‘",
    mdash: "—",
    nbsp: " ",
    ndash: "–",
    quot: '"',
    rdquo: "”",
    rsquo: "’",
    trade: "™",
  };
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, code) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replace(/&#(\d+);?/g, (_, code) =>
      String.fromCodePoint(Number.parseInt(code, 10)),
    )
    .replace(
      /&([a-z]+);/gi,
      (match, entity) => namedEntities[entity.toLowerCase()] ?? match,
    );
}

function escapeAttribute(value = "") {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getAttribute(tag, attribute) {
  const escaped = attribute.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return tag.match(
    new RegExp(`\\b${escaped}\\s*=\\s*(["'])(.*?)\\1`, "i"),
  )?.[2];
}

function normalizeImageUrl(value) {
  const decoded = decodeHtml(value.trim());
  if (!decoded || decoded.startsWith("data:")) return null;
  const url = new URL(decoded, sourceUrl);
  if (!allowedImageHosts.has(url.hostname)) return null;
  if (path.extname(url.pathname).toLowerCase() === ".svg") return null;
  return url.href;
}

function getImageUrls(html) {
  const urls = new Set();
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    for (const attribute of [
      "src",
      "data-src",
      "data-lazy-src",
      "data-original",
    ]) {
      const value = getAttribute(tag, attribute);
      const url = value ? normalizeImageUrl(value) : null;
      if (url) urls.add(url);
    }
    const srcSet = getAttribute(tag, "srcset");
    if (srcSet) {
      for (const candidate of srcSet.split(",")) {
        const url = normalizeImageUrl(candidate.trim().split(/\s+/, 1)[0]);
        if (url) urls.add(url);
      }
    }
  }
  return urls;
}

function getImageExtension(url, contentType) {
  const pathnameExtension = path.extname(new URL(url).pathname).toLowerCase();
  if (imageExtensions.has(pathnameExtension)) return pathnameExtension;
  const mimeType = contentType.split(";")[0].trim().toLowerCase();
  const extension = mimeExtensions.get(mimeType);
  if (!extension)
    throw new Error(`Unsupported service image content type: ${mimeType}`);
  return extension;
}

async function downloadImage(url, slug) {
  const response = await fetch(url, {
    headers: { "User-Agent": "DS-Solution-CMS-Content-Migration/1.0" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok)
    throw new Error(
      `Service image request returned ${response.status}: ${url}`,
    );

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("image/"))
    throw new Error(
      `Service image URL returned ${contentType || "no content type"}: ${url}`,
    );

  const image = Buffer.from(await response.arrayBuffer());
  if (image.length > 20 * 1024 * 1024)
    throw new Error(`Service image is larger than 20 MB: ${url}`);

  const extension = getImageExtension(url, contentType);
  const digest = crypto
    .createHash("sha256")
    .update(url)
    .digest("hex")
    .slice(0, 12);
  const filename = `${slug}-${digest}${extension}`;
  return uploadImageBuffer(image, {
    folder: "digital-solution/services",
    publicId: path.basename(filename, extension),
    format: extension.slice(1),
  });
}

async function mapWithConcurrency(items, limit, callback) {
  const results = new Map();
  let nextIndex = 0;
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (nextIndex < items.length) {
        const index = nextIndex;
        nextIndex += 1;
        const item = items[index];
        results.set(item.url, await callback(item));
      }
    },
  );
  await Promise.all(workers);
  return results;
}

function rewriteLink(value) {
  const decoded = decodeHtml(value.trim());
  if (!decoded || decoded.startsWith("#")) return decoded;
  let url;
  try {
    url = new URL(decoded, sourceUrl);
  } catch {
    return null;
  }
  if (!["http:", "https:", "mailto:", "tel:"].includes(url.protocol))
    return null;
  if (allowedImageHosts.has(url.hostname)) {
    const target = sourcePathTargets.get(url.pathname.replace(/\/+$/, ""));
    if (target) return `${target}${url.search}${url.hash}`;
  }
  return url.href;
}

function sanitizePageContent(html, imagePaths) {
  const stripped = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(removableTags, " ")
    .replace(/<(picture|source)\b[^>]*>/gi, "");

  const withLocalImages = stripped.replace(/<img\b[^>]*>/gi, (tag) => {
    const candidates = ["src", "data-src", "data-lazy-src", "data-original"]
      .map((attribute) => getAttribute(tag, attribute))
      .filter(Boolean)
      .map(normalizeImageUrl)
      .filter(Boolean);
    const srcSet = getAttribute(tag, "srcset");
    if (srcSet) {
      candidates.push(
        ...srcSet
          .split(",")
          .map((candidate) =>
            normalizeImageUrl(candidate.trim().split(/\s+/, 1)[0]),
          )
          .filter(Boolean),
      );
    }
    const localImage = candidates
      .map((url) => imagePaths.get(url))
      .find(Boolean);
    if (!localImage) return "";
    const alt = escapeAttribute(decodeHtml(getAttribute(tag, "alt") ?? ""));
    return `<img src="${localImage}" alt="${alt}" loading="lazy">`;
  });

  return withLocalImages
    .replace(
      /<p\b[^>]*>\s*<strong\b[^>]*>\s*Error:\s*<\/strong>\s*Contact form not found\.?\s*<\/p>/gi,
      "",
    )
    .replace(/<\/?([a-z][a-z0-9:-]*)\b[^>]*>/gi, (tag, rawName) => {
      const name = rawName.toLowerCase();
      const closing = /^<\//.test(tag);
      if (name === "div") return "";
      if (name === "img") {
        if (closing) return "";
        const src = getAttribute(tag, "src");
        const alt = getAttribute(tag, "alt") ?? "";
        const cloudinaryPrefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`;
        const isCloudinaryImage = src?.startsWith(cloudinaryPrefix);
        if (!isCloudinaryImage) return "";
        return `<img src="${escapeAttribute(src)}" alt="${escapeAttribute(alt)}" loading="lazy">`;
      }
      if (!allowedTags.has(name)) return "";
      if (closing) return `</${name}>`;
      if (name === "a") {
        const href = getAttribute(tag, "href");
        const safeHref = href ? rewriteLink(href) : null;
        if (!safeHref) return "<a>";
        const target = getAttribute(tag, "target");
        const safeTarget =
          target === "_blank"
            ? ' target="_blank" rel="noopener noreferrer"'
            : "";
        return `<a href="${escapeAttribute(safeHref)}"${safeTarget}>`;
      }
      return `<${name}>`;
    });
}

async function fetchPage(slug) {
  const url = `${sourceUrl}/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}&_fields=slug,title,link,content,excerpt`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok)
    throw new Error(`WordPress API returned ${response.status}: ${url}`);
  const pages = await response.json();
  const page = pages.find((item) => item.slug === slug);
  if (!page?.content?.rendered)
    throw new Error(`WordPress service page is missing: ${slug}`);
  return page;
}

async function main() {
  const sourcePages = await mapWithConcurrency(
    allSourcePageSlugs.map((slug) => ({ url: slug })),
    4,
    ({ url: slug }) => fetchPage(slug),
  );
  const pages = [...sourcePages.values()];
  const imageUrls = new Set(
    pages.flatMap((page) => [...getImageUrls(page.content.rendered)]),
  );
  const imageEntries = [...imageUrls].map((url) => ({
    url,
    slug:
      pages.find((page) => getImageUrls(page.content.rendered).has(url))
        ?.slug ?? "service",
  }));
  const imagePaths = await mapWithConcurrency(
    imageEntries,
    3,
    ({ url, slug }) => downloadImage(url, slug),
  );

  const imported = [...servicePages].map(([slug, sourceSlugs]) => {
    const serviceSourcePages = sourceSlugs.map((sourceSlug) =>
      sourcePages.get(sourceSlug),
    );
    const content = serviceSourcePages
      .map((page) => sanitizePageContent(page.content.rendered, imagePaths))
      .filter(Boolean)
      .join("\n<hr>\n");
    const imageUrls = serviceSourcePages.flatMap((page) => [
      ...getImageUrls(page.content.rendered),
    ]);
    const selectedImageUrl =
      imageUrls.find((url) => !/avatar|testi/i.test(new URL(url).pathname)) ??
      imageUrls[0];
    const image = selectedImageUrl ? imagePaths.get(selectedImageUrl) : null;
    const importedLinkCount = [...content.matchAll(/<a\b[^>]*\bhref=/gi)]
      .length;
    return { slug, sourceSlugs, content, image, importedLinkCount };
  });

  if (process.argv.includes("--dry-run")) {
    console.log(
      JSON.stringify(
        {
          mode: "dry-run",
          services: imported.map(
            ({ slug, sourceSlugs, content, image, importedLinkCount }) => ({
              slug,
              sourcePages: sourceSlugs,
              htmlCharacters: content.length,
              links: importedLinkCount,
              localImages: [
                ...content.matchAll(
                  /<img\b[^>]*src="https:\/\/res\.cloudinary\.com\//gi,
                ),
              ].length,
            }),
          ),
          servicesWithoutSourcePages: [
            "dashboard-kpi-systems",
            "whatsapp-marketing",
            "email-marketing",
            "b2b-lead-generation",
            "ecommerce-scaling",
          ],
          imageCount: imagePaths.size,
        },
        null,
        2,
      ),
    );
    return;
  }

  if (!process.env.MONGODB_URI)
    throw new Error("MONGODB_URI is required to import service pages.");

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const availableSlugs = new Set(
      (
        await Service.find({ slug: { $in: imported.map((item) => item.slug) } })
          .select("slug")
          .lean()
      ).map(({ slug }) => slug),
    );
    const missingServiceRecords = imported
      .map(({ slug }) => slug)
      .filter((slug) => !availableSlugs.has(slug));
    if (missingServiceRecords.length)
      throw new Error(
        `CMS service records must exist before import: ${missingServiceRecords.join(", ")}`,
      );

    await Service.bulkWrite(
      imported.map((item) => ({
        updateOne: {
          filter: { slug: item.slug },
          update: {
            $set: {
              content: item.content,
              ...(item.image ? { image: item.image } : {}),
            },
          },
        },
      })),
      { ordered: true },
    );
    const sourceBacked = imported.filter((item) => item.content).length;
    console.log(
      `Imported source page content for ${sourceBacked} of ${imported.length} CMS services.`,
    );
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error("Service page import failed:", error);
  process.exitCode = 1;
});
