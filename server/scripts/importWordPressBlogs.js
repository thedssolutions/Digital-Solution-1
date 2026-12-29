import "dotenv/config";
import crypto from "node:crypto";
import path from "node:path";
import mongoose from "mongoose";
import { uploadImageBuffer } from "../src/lib/cloudinaryImages.js";
import BlogPost from "../src/models/BlogPost.js";

const sourceUrl = "https://www.thedssolution.com";
const allowedImageHosts = new Set([
  "www.thedssolution.com",
  "thedssolution.com",
]);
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
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, code) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replace(/&#(\d+);?/g, (_, code) =>
      String.fromCodePoint(Number.parseInt(code, 10)),
    )
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function plainText(html = "") {
  return decodeHtml(
    html
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]*>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeImageUrl(value) {
  const decoded = decodeHtml(value.trim());
  if (!decoded || decoded.startsWith("data:")) return null;
  const url = new URL(decoded, sourceUrl);
  if (!allowedImageHosts.has(url.hostname)) return null;
  return url.href;
}

function getImageSources(html) {
  const sources = new Set();
  for (const [tag] of html.matchAll(/<(?:img|source)\b[^>]*>/gi)) {
    for (const match of tag.matchAll(
      /\b(?:src|data-src|data-lazy-src|data-original)\s*=\s*["']([^"']+)["']/gi,
    )) {
      const url = normalizeImageUrl(match[1]);
      if (url) sources.add(url);
    }
    for (const match of tag.matchAll(/\bsrcset\s*=\s*["']([^"']+)["']/gi)) {
      for (const candidate of match[1].split(",")) {
        const url = normalizeImageUrl(candidate.trim().split(/\s+/, 1)[0]);
        if (url) sources.add(url);
      }
    }
  }
  return sources;
}

function getImageExtension(url, contentType) {
  const pathnameExtension = path.extname(new URL(url).pathname).toLowerCase();
  if (imageExtensions.has(pathnameExtension)) return pathnameExtension;
  const mimeType = contentType.split(";")[0].trim().toLowerCase();
  const extension = mimeExtensions.get(mimeType);
  if (!extension)
    throw new Error(`Unsupported image content type: ${mimeType}`);
  return extension;
}

async function downloadImage(url, slug) {
  const response = await fetch(url, {
    headers: { "User-Agent": "DS-Solution-CMS-Content-Migration/1.0" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok)
    throw new Error(`Image request returned ${response.status}: ${url}`);

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("image/"))
    throw new Error(
      `Image URL returned ${contentType || "no content type"}: ${url}`,
    );

  const image = Buffer.from(await response.arrayBuffer());
  if (image.length > 20 * 1024 * 1024)
    throw new Error(`Image is larger than 20 MB: ${url}`);

  const extension = getImageExtension(url, contentType);
  const digest = crypto
    .createHash("sha256")
    .update(url)
    .digest("hex")
    .slice(0, 12);
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, "-");
  const filename = `${safeSlug}-${digest}${extension}`;
  return uploadImageBuffer(image, {
    folder: "digital-solution/blog",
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
        results.set(items[index], await callback(items[index]));
      }
    },
  );
  await Promise.all(workers);
  return results;
}

function getAttribute(tag, attribute) {
  const escaped = attribute.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return tag.match(
    new RegExp(`\\b${escaped}\\s*=\\s*(["'])(.*?)\\1`, "i"),
  )?.[2];
}

function rewriteSrcSet(value, imagePaths) {
  return value
    .split(",")
    .map((candidate) => {
      const [source, ...descriptor] = candidate.trim().split(/\s+/);
      const url = normalizeImageUrl(source);
      const localSource = url ? imagePaths.get(url) : null;
      return `${localSource ?? source}${descriptor.length ? ` ${descriptor.join(" ")}` : ""}`;
    })
    .join(", ");
}

function rewriteImageTag(tag, imagePaths) {
  const isSource = /^<source\b/i.test(tag);
  const sourceSet = getAttribute(tag, "srcset");
  const sourceSetImage = sourceSet
    ?.split(",")
    .map((candidate) => candidate.trim().split(/\s+/, 1)[0])
    .map(normalizeImageUrl)
    .map((url) => (url ? imagePaths.get(url) : null))
    .find(Boolean);
  const candidateAttributes = [
    "data-src",
    "data-lazy-src",
    "data-original",
    "src",
  ];
  const attributeImage = candidateAttributes
    .map((attribute) => getAttribute(tag, attribute))
    .filter(Boolean)
    .map(normalizeImageUrl)
    .map((url) => (url ? imagePaths.get(url) : null))
    .find(Boolean);
  const localSource = isSource
    ? sourceSetImage
    : attributeImage || sourceSetImage;
  if (!localSource) return tag;

  const withoutLazySources = tag.replace(
    /\s(?:data-src|data-lazy-src|data-original)\s*=\s*(["'])[\s\S]*?\1/gi,
    "",
  );
  const rewrittenSourceSet = sourceSet
    ? rewriteSrcSet(sourceSet, imagePaths)
    : null;
  const withResponsiveSources = rewrittenSourceSet
    ? withoutLazySources.replace(
        /\bsrcset\s*=\s*(["'])[\s\S]*?\1/i,
        `srcset="${rewrittenSourceSet}"`,
      )
    : withoutLazySources;
  if (isSource) {
    return rewrittenSourceSet
      ? withResponsiveSources
      : withResponsiveSources.replace(
          /<source\b/i,
          `<source srcset="${localSource}"`,
        );
  }
  if (/\bsrc\s*=\s*(["']).*?\1/i.test(withResponsiveSources)) {
    return withResponsiveSources.replace(
      /\bsrc\s*=\s*(["']).*?\1/i,
      `src="${localSource}"`,
    );
  }
  return withResponsiveSources.replace(/<img\b/i, `<img src="${localSource}"`);
}

function getPostPath(value) {
  try {
    return new URL(value, sourceUrl).pathname.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

function rewriteBlogLinks(html, blogSlugsByPath) {
  return html.replace(
    /(<a\b[^>]*?\bhref\s*=\s*)(["'])(.*?)\2/gi,
    (match, prefix, quote, href) => {
      const slug = blogSlugsByPath.get(getPostPath(decodeHtml(href)));
      return slug ? `${prefix}${quote}/blog/${slug}${quote}` : match;
    },
  );
}

async function fetchAllPosts() {
  const posts = [];
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages) {
    const url = new URL("/wp-json/wp/v2/posts", sourceUrl);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));
    url.searchParams.set("_embed", "author,wp:featuredmedia,wp:term");
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok)
      throw new Error(
        `WordPress API returned ${response.status} for page ${page}.`,
      );
    const pagePosts = await response.json();
    if (!Array.isArray(pagePosts))
      throw new Error(`WordPress API returned invalid data for page ${page}.`);
    totalPages = Number(response.headers.get("X-WP-TotalPages") || 1);
    posts.push(...pagePosts);
    page += 1;
  }
  if (!posts.length)
    throw new Error("WordPress returned no published blog posts.");
  return posts;
}

async function importPosts() {
  if (!process.env.MONGODB_URI)
    throw new Error("MONGODB_URI is required to import blog posts.");

  const posts = await fetchAllPosts();
  const blogSlugsByPath = new Map(
    posts.map((post) => [getPostPath(post.link), post.slug]),
  );
  const sourcesBySlug = new Map();
  for (const post of posts) {
    const featuredUrl = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
    if (!featuredUrl)
      throw new Error(`Featured image is missing for blog post ${post.slug}.`);
    const sources = getImageSources(post.content?.rendered ?? "");
    const featuredImage = normalizeImageUrl(featuredUrl);
    if (!featuredImage)
      throw new Error(
        `Featured image URL is invalid for blog post ${post.slug}.`,
      );
    sources.add(featuredImage);
    sourcesBySlug.set(post.slug, { featuredImage, sources });
  }

  const allImageUrls = [
    ...new Set(
      [...sourcesBySlug.values()].flatMap(({ sources }) => [...sources]),
    ),
  ];
  const imagePaths = await mapWithConcurrency(allImageUrls, 5, (url) => {
    const owner = [...sourcesBySlug].find(([, value]) =>
      value.sources.has(url),
    )?.[0];
    if (!owner) throw new Error(`No blog post owns image URL ${url}.`);
    return downloadImage(url, owner);
  });

  const operations = posts.map((post, order) => {
    const title = plainText(post.title?.rendered ?? "");
    if (!title || title.length > 180)
      throw new Error(`Invalid title length for blog post ${post.slug}.`);
    const excerpt = plainText(post.excerpt?.rendered ?? "");
    const content = rewriteBlogLinks(
      (post.content?.rendered ?? "").replace(
        /<(?:img|source)\b[^>]*>/gi,
        (tag) => rewriteImageTag(tag, imagePaths),
      ),
      blogSlugsByPath,
    );
    if (content.length > 100000)
      throw new Error(
        `Blog post ${post.slug} is over the 100,000 character CMS limit.`,
      );

    const featuredMedia = post._embedded?.["wp:featuredmedia"]?.[0];
    const terms = (post._embedded?.["wp:term"] ?? []).flat();
    const categories = terms
      .filter((term) => term.taxonomy === "category")
      .map((term) => plainText(term.name))
      .filter(Boolean);
    const tags = terms
      .filter((term) => term.taxonomy === "post_tag")
      .map((term) => plainText(term.name))
      .filter(Boolean);
    const author = plainText(post._embedded?.author?.[0]?.name ?? "");
    const image = imagePaths.get(sourcesBySlug.get(post.slug).featuredImage);
    if (!image)
      throw new Error(
        `Featured image was not imported for blog post ${post.slug}.`,
      );

    const date = post.date_gmt
      ? new Date(`${post.date_gmt}Z`).toISOString()
      : new Date(post.date).toISOString();
    const description = (excerpt || plainText(content)).slice(0, 1000);
    const wordCount = plainText(content).split(/\s+/).filter(Boolean).length;
    const metadata = {
      meta_title: title,
      description,
      date,
      author,
      image,
      image_alt: plainText(featuredMedia?.alt_text ?? title),
      image_caption: plainText(featuredMedia?.caption?.rendered ?? ""),
      read_time: `${Math.max(1, Math.ceil(wordCount / 200))} min read`,
      categories,
      tags,
      source_url: post.link,
      wordpress_id: post.id,
    };

    return {
      updateOne: {
        filter: { slug: post.slug },
        update: {
          $set: {
            slug: post.slug,
            title,
            summary: description,
            content,
            image,
            author: author || "Digital Solution",
            data: metadata,
            published: post.status === "publish",
            order,
          },
        },
        upsert: true,
      },
    };
  });

  await mongoose.connect(process.env.MONGODB_URI);
  try {
    const result = await BlogPost.bulkWrite(operations, { ordered: false });
    console.log(
      `Imported ${posts.length} WordPress blog posts and ${imagePaths.size} Cloudinary images. ` +
        `Inserted ${result.upsertedCount}; updated ${result.modifiedCount}.`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

importPosts().catch(async (error) => {
  console.error(`WordPress blog import failed: ${error.message}`);
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  process.exitCode = 1;
});
