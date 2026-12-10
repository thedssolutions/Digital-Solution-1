import Page from "../models/Page.js";
import BlogPost from "../models/BlogPost.js";
import Industry from "../models/Industry.js";
import MarkdownContent from "../models/MarkdownContent.js";
import Service from "../models/Service.js";
import SiteSettings from "../models/SiteSettings.js";
import pageCatalog from "../pageCatalog.json" with { type: "json" };

const publicFields =
  "path label published title description keywords focusKeyword canonicalUrl ogTitle ogDescription blocks contentEdits imageAlts updatedAt";
const pageDefaults = (page) => ({
  ...page,
  published: true,
  title: "",
  description: "",
  keywords: "",
  focusKeyword: "",
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  blocks: [],
  contentEdits: [],
  imageAlts: [],
});
const cleanPath = (value) => {
  const path = String(value ?? "/").trim();
  if (!path.startsWith("/") || path.includes("..") || path.length > 500)
    throw new Error("Path must be a site path such as /about-us.");
  return path.replace(/\/+$/, "") || "/";
};
const slugifyLocation = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
const contentPagePath = ({ slug }) => `/${slug}`;
const staticPagePaths = new Set([
  "/",
  "/about",
  "/blog",
  "/blogs",
  "/contact",
  "/contact-us",
  "/digital-marketing",
  "/graphic-design",
  "/industries",
  "/legal",
  "/locations",
  "/portfolio",
  "/pricing",
  "/services",
  "/smm",
]);
const serviceAliasPaths = new Set([
  "/blogs",
  "/contact-us",
  "/seo-services",
  "/social-media-management",
  "/ppc-services",
  "/ppc-services/google-search-ads",
  "/paid-social-ads",
  "/paid-social-ads/meta-ads",
  "/creatives",
  "/creatives/graphic-design-services",
  "/creatives/graphic-design-servies",
  "/creatives/branding-services",
  "/website-and-ui-ux-design",
  "/website-and-ui-ux-design/website-designing-services",
  "/website-and-ui-ux-design/ui-ux-design",
  "/app-development",
  "/influencer-marketing",
  "/graphic-design",
]);
const isServiceAlias = (path) =>
  serviceAliasPaths.has(path) || path.startsWith("/seo-services/");

function cleanHref(value) {
  const href = String(value ?? "").trim();
  if (!href) return "";
  if (
    href.length <= 2000 &&
    /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#|\.\/|[a-z0-9][a-z0-9._/-]*(?:[?#]|$))/i.test(
      href,
    )
  )
    return href;
  throw new Error("Links must use a web URL, mailto, tel, or a site-relative path.");
}

function cleanContentEdits(value) {
  if (!Array.isArray(value) || value.length > 1000)
    throw new Error("Content edits must be an array with at most 1,000 items.");
  const keys = new Set();
  return value.map((edit) => {
    const key = String(edit?.key ?? "");
    if (!/^[a-z0-9:-]{1,100}$/i.test(key) || keys.has(key))
      throw new Error("Content edit keys must be valid and unique.");
    if (!["text", "link"].includes(edit?.type))
      throw new Error("Content edits must target text or links.");
    keys.add(key);
    return {
      key,
      type: edit.type,
      text: String(edit.text ?? "").slice(0, 20000),
      href: cleanHref(edit.href),
      linkText: String(edit.linkText ?? "").slice(0, 1000),
    };
  });
}

function cleanImageAlts(value) {
  if (!Array.isArray(value) || value.length > 2000)
    throw new Error("Image alt text must be an array with at most 2,000 items.");
  const keys = new Set();
  return value.map((image) => {
    const key = String(image?.key ?? "");
    const src = String(image?.src ?? "").trim();
    if (!/^[a-z0-9:-]{1,100}$/i.test(key) || keys.has(key))
      throw new Error("Image keys must be valid and unique.");
    if (
      !src ||
      src.length > 2000 ||
      /^(?:javascript|data|blob|vbscript):/i.test(src)
    )
      throw new Error("Image source is invalid.");
    keys.add(key);
    return {
      key,
      src,
      alt: String(image.alt ?? "").slice(0, 500),
      title: String(image.title ?? "").slice(0, 300),
    };
  });
}

async function revalidatePageContent() {
  const baseUrl = process.env.NEXT_REVALIDATE_URL?.replace(/\/+$/, "");
  const secret =
    process.env.NEXT_REVALIDATE_SECRET || process.env.SEO_REVALIDATE_SECRET;
  if (!baseUrl || !secret)
    return {
      ok: false,
      error:
        "Next.js revalidation is not configured. Set NEXT_REVALIDATE_URL and NEXT_REVALIDATE_SECRET.",
    };
  try {
    const response = await fetch(`${baseUrl}/api/seo/revalidate`, {
      method: "POST",
      headers: { "x-seo-revalidate-secret": secret },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok)
      return {
        ok: false,
        error: `Next.js revalidation returned ${response.status}.`,
      };
    return { ok: true };
  } catch (error) {
    console.error("Could not revalidate page content.", error);
    return { ok: false, error: "Could not reach the Next.js revalidation endpoint." };
  }
}

export async function getPublishedPage(req, res) {
  try {
    const path = cleanPath(req.query.path);
    const page = await Page.findOne({ path, published: true })
      .select(publicFields)
      .lean();
    return res.json({ page: page ?? null });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
}

export async function listAdminPages(_req, res) {
  const [pages, catalog] = await Promise.all([
    Page.find().sort({ path: 1 }).select(publicFields).lean(),
    getLivePageCatalog(),
  ]);
  const pagesByPath = new Map(catalog.map((page) => [page.path, page]));
  pages
    .filter((page) => pagesByPath.has(page.path))
    .forEach((page) => pagesByPath.set(page.path, page));
  return res.json({
    pages: [...pagesByPath.values()].sort((a, b) =>
      a.path.localeCompare(b.path),
    ),
  });
}

export async function getLivePageCatalog() {
  const [blogPosts, industries, services, contentEntries, settings] =
    await Promise.all([
      BlogPost.find({ published: true }).select("slug title").lean(),
      Industry.find({ published: true }).select("slug title").lean(),
      Service.find({ published: true }).select("slug title").lean(),
      MarkdownContent.find({
        collection: "pages",
        slug: {
          $nin: [
            "-index",
            "careers",
            "case-study",
            "elements",
            "features",
            "integrations",
            "payment",
            "term-and-condition",
          ],
        },
        published: true,
      })
        .select("collection slug title data")
        .lean(),
      SiteSettings.findOne({ key: "site" }).select("data.locations").lean(),
    ]);
  const dynamicPages = [
    ...blogPosts.map(({ slug, title }) => ({
      path: `/blog/${slug}`,
      label: title,
    })),
    ...industries.map(({ slug, title }) => ({
      path: `/industries/${slug}`,
      label: title,
    })),
    ...services.map(({ slug, title }) => ({
      path: `/services/${slug}`,
      label: title,
    })),
    ...contentEntries.map((entry) => ({
      path: contentPagePath(entry),
      label: entry.title || entry.data?.title || entry.slug,
    })),
    ...(settings?.data?.locations?.domestic || [])
      .concat(settings?.data?.locations?.international || [])
      .filter((name) => typeof name === "string")
      .map((name) => ({
        path: `/digital-marketing/${slugifyLocation(name)}`,
        label: `Digital marketing in ${name}`,
      })),
  ];
  const staticPages = pageCatalog.filter(
    (page) => staticPagePaths.has(page.path) && !isServiceAlias(page.path),
  );
  if (!staticPages.some((page) => page.path === "/locations")) {
    staticPages.push({ path: "/locations", label: "Locations" });
  }
  const catalog = [...staticPages, ...dynamicPages]
    .filter((page) => !isServiceAlias(page.path))
    .map(pageDefaults);
  return [...new Map(catalog.map((page) => [page.path, page])).values()];
}

export async function savePage(req, res) {
  try {
    const body = req.body ?? {};
    const path = cleanPath(body.path);
    const livePages = await getLivePageCatalog();
    if (!livePages.some((page) => page.path === path))
      return res.status(400).json({
        error: "Page content can only be saved for a live website route.",
      });
    if (!body.label || String(body.label).length > 160)
      return res
        .status(400)
        .json({ error: "Page label is required (max 160 characters)." });
    if (!Array.isArray(body.blocks) || body.blocks.length > 100)
      return res
        .status(400)
        .json({ error: "Blocks must be an array with at most 100 items." });
    const contentEdits = cleanContentEdits(body.contentEdits ?? []);
    const imageAlts = cleanImageAlts(body.imageAlts ?? []);
    const page = await Page.findOneAndUpdate(
      { path },
      {
        $set: {
          label: String(body.label).slice(0, 160),
          published: body.published !== false,
          title: String(body.title ?? "").slice(0, 300),
          description: String(body.description ?? "").slice(0, 1000),
          keywords: String(body.keywords ?? "").slice(0, 1000),
          focusKeyword: String(body.focusKeyword ?? "").slice(0, 200),
          canonicalUrl: String(body.canonicalUrl ?? "").trim().slice(0, 1000),
          ogTitle: String(body.ogTitle ?? "").slice(0, 300),
          ogDescription: String(body.ogDescription ?? "").slice(0, 1000),
          blocks: body.blocks.map((block) => ({
            type: block.type,
            text: String(block.text ?? "").slice(0, 20000),
            level: Number(block.level) || 2,
            url: String(block.url ?? "").slice(0, 2000),
            alt: String(block.alt ?? "").slice(0, 500),
            title: String(block.title ?? "").slice(0, 300),
          })),
          contentEdits,
          imageAlts,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    )
      .select(publicFields)
      .lean();
    const revalidation = await revalidatePageContent();
    return res.json({ page, revalidation });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
}

export async function deletePage(req, res) {
  const page = await Page.findByIdAndDelete(req.params.id);
  if (!page) return res.status(404).json({ error: "Page not found." });
  const revalidation = await revalidatePageContent();
  return res.json({ ok: true, revalidation });
}
