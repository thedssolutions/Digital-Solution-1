import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import BlogPost from "../models/BlogPost.js";
import Industry from "../models/Industry.js";
import MarkdownContent from "../models/MarkdownContent.js";
import Page from "../models/Page.js";
import PageSeo from "../models/PageSeo.js";
import Service from "../models/Service.js";
import SeoSettings from "../models/SeoSettings.js";
import SiteSettings from "../models/SiteSettings.js";
import { normalizeVerificationValue } from "../lib/seoVerification.js";
import { getLivePageCatalog } from "./pagesController.js";

const schemaLimit = 50000;
const pathSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (path) =>
      path.startsWith("/") &&
      !path.startsWith("//") &&
      !/[?#\\\u0000-\u001f]/.test(path) &&
      !path.split("/").includes("..") &&
      !/^\/(?:admin|api|_next|private|internal)(?:\/|$)/i.test(path),
    "Use a public site path beginning with /; admin, API, and private paths are not allowed.",
  )
  .transform((path) => (path.replace(/\/+$/, "") || "/").toLowerCase());

function isValidSchemaJson(value) {
  try {
    const parsed = JSON.parse(value);
    const schemas = Array.isArray(parsed) ? parsed : [parsed];
    return schemas.every(
      (schema) =>
        schema &&
        typeof schema === "object" &&
        !Array.isArray(schema) &&
        schema["@context"] &&
        schema["@type"],
    );
  } catch {
    return false;
  }
}

const schemaJson = z
  .preprocess(
    (value) => (typeof value === "string" ? value : JSON.stringify(value ?? [])),
    z.string().max(schemaLimit),
  )
  .superRefine((value, context) => {
    if (!isValidSchemaJson(value)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'Schema must be valid JSON with "@context" and "@type" on every object.',
      });
    }
  });

const urlField = (max = 2000) =>
  z
    .string()
    .trim()
    .max(max)
    .refine(
      (value) => !value || isHttpUrl(value),
      "Enter a valid absolute HTTP or HTTPS URL.",
    );

const verificationField = (metaName) =>
  z
    .string()
    .trim()
    .max(300)
    .transform((value) => normalizeVerificationValue(value, metaName))
    .refine(
      (value) => !/[<>]/.test(value),
      "Paste the verification token or its matching meta tag.",
    );

function isHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const pageInputSchema = z
  .object({
    path: pathSchema,
    label: z.string().trim().max(160).optional().default(""),
    metaTitle: z.string().trim().max(300).optional().default(""),
    metaDescription: z.string().trim().max(1000).optional().default(""),
    canonicalUrl: urlField().optional().default(""),
    ogTitle: z.string().trim().max(300).optional().default(""),
    ogDescription: z.string().trim().max(1000).optional().default(""),
    ogImage: urlField().optional().default(""),
    noindex: z.boolean().optional().default(false),
    includeInSitemap: z.boolean().optional().default(true),
    lastmod: z
      .string()
      .max(40)
      .refine((value) => !value || !Number.isNaN(Date.parse(value)), "Enter a valid last-modified date.")
      .optional()
      .default(""),
    changefreq: z
      .enum(["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"])
      .optional()
      .default("monthly"),
    priority: z.number().min(0).max(1).optional().default(0.5),
    schemaJson: schemaJson.optional().default("[]"),
  })
  .strict();

const scriptField = z
  .string()
  .max(20000)
  .refine(
    (value) => !/<\/?script\b/i.test(value),
    "Paste inline JavaScript only; do not include script tags.",
  );
const robotsRules = z
  .string()
  .max(10000)
  .refine((value) => {
    const lines = value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    return lines.every(
      (line) =>
        /^(user-agent|allow|disallow|crawl-delay):\s*[^\r\n]*$/i.test(line),
    );
  }, "Use one User-agent, Allow, Disallow, or Crawl-delay directive per line.");

const settingsInputSchema = z
  .object({
    siteUrl: urlField().optional(),
    siteName: z.string().trim().max(160).optional(),
    defaultOgImage: urlField().optional(),
    ga4MeasurementId: z
      .string()
      .trim()
      .max(32)
      .refine((value) => !value || /^G-[A-Z0-9]{4,20}$/i.test(value), "Enter a valid GA4 measurement ID.")
      .optional(),
    gtmContainerId: z
      .string()
      .trim()
      .max(32)
      .refine((value) => !value || /^GTM-[A-Z0-9]{4,20}$/i.test(value), "Enter a valid GTM container ID.")
      .optional(),
    metaPixelId: z
      .string()
      .trim()
      .max(32)
      .refine((value) => !value || /^\d{5,20}$/.test(value), "Enter a valid Meta Pixel ID.")
      .optional(),
    googleSiteVerification: verificationField("google-site-verification").optional(),
    bingSiteVerification: verificationField("msvalidate.01").optional(),
    customHeadScripts: scriptField.optional(),
    customBodyStartScripts: scriptField.optional(),
    customFooterScripts: scriptField.optional(),
    robotsExtraRules: robotsRules.optional(),
    globalSchemaJson: schemaJson.optional(),
  })
  .strict();

const defaults = {
  siteUrl: "",
  siteName: "",
  defaultOgImage: "",
  ga4MeasurementId: "",
  gtmContainerId: "",
  metaPixelId: "",
  googleSiteVerification: "",
  bingSiteVerification: "",
  customHeadScripts: "",
  customBodyStartScripts: "",
  customFooterScripts: "",
  robotsExtraRules: "",
  globalSchemaJson: "[]",
};

function normalizeSiteUrl(value) {
  if (!value) return "";
  const parsed = new URL(value);
  if (
    parsed.hostname === "thedssolution.com" ||
    parsed.hostname === "www.thedssolution.com"
  ) {
    parsed.protocol = "https:";
    parsed.hostname = "www.thedssolution.com";
  }
  return parsed.origin;
}

function normalizePublicUrl(value) {
  if (!value) return "";
  const parsed = new URL(value.trim());
  if (
    parsed.hostname === "thedssolution.com" ||
    parsed.hostname === "www.thedssolution.com"
  ) {
    parsed.protocol = "https:";
    parsed.hostname = "www.thedssolution.com";
  }
  parsed.pathname =
    (parsed.pathname.replace(/\/+/g, "/").replace(/\/$/, "") || "/").toLowerCase();
  parsed.hash = "";
  return parsed.toString().replace(/\/$/, "");
}

function normalizePublicPath(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return "";
  return (trimmed.replace(/\/+/g, "/").replace(/\/$/, "") || "/").toLowerCase();
}

async function getCurrentSettings() {
  const [settings, site] = await Promise.all([
    SeoSettings.findOne({ key: "global" }).lean(),
    SiteSettings.findOne({ key: "site" })
      .select("data.config.site updatedAt")
      .lean(),
  ]);
  const siteUrl =
    settings?.siteUrl ||
    site?.data?.config?.site?.base_url ||
    process.env.SEO_SITE_URL ||
    "";
  return {
    ...defaults,
    ...(settings ?? {}),
    siteUrl: normalizeSiteUrl(siteUrl),
    fallbackLastmod: site?.updatedAt ?? null,
  };
}

function safeSettings(settings) {
  return {
    siteUrl: settings.siteUrl,
    siteName: settings.siteName,
    defaultOgImage: settings.defaultOgImage,
    ga4MeasurementId: settings.ga4MeasurementId,
    gtmContainerId: settings.gtmContainerId,
    metaPixelId: settings.metaPixelId,
    googleSiteVerification: normalizeVerificationValue(
      settings.googleSiteVerification ?? "",
      "google-site-verification",
    ),
    bingSiteVerification: normalizeVerificationValue(
      settings.bingSiteVerification ?? "",
      "msvalidate.01",
    ),
    robotsExtraRules: settings.robotsExtraRules,
    globalSchemaJson: settings.globalSchemaJson,
  };
}

function toPublicPage(page) {
  if (!page) return null;
  return {
    path: normalizePublicPath(page.path),
    label: page.label || "",
    metaTitle: page.metaTitle ?? page.title ?? "",
    metaDescription: page.metaDescription ?? page.description ?? "",
    canonicalUrl: normalizePublicUrl(page.canonicalUrl) || "",
    ogTitle: page.ogTitle ?? "",
    ogDescription: page.ogDescription ?? "",
    ogImage: page.ogImage ?? "",
    noindex: page.noindex ?? false,
    includeInSitemap: page.includeInSitemap ?? true,
    changefreq: page.changefreq ?? "monthly",
    priority: page.priority ?? 0.5,
    schemaJson: page.schemaJson ?? "[]",
    updatedAt: page.updatedAt ?? null,
  };
}

function publicPageDefaults(entry) {
  return {
    path: entry.path,
    label: entry.label || entry.path,
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    noindex: false,
    includeInSitemap: true,
    lastmod: null,
    changefreq: "monthly",
    priority: 0.5,
    schemaJson: "[]",
  };
}

function cleanPath(path) {
  const result = pathSchema.safeParse(path);
  return result.success ? result.data : "";
}

function pagePathForContent(entry) {
  return entry.collection === "pages" ? `/${entry.slug}` : "";
}

function blockedPath(path) {
  return /^\/(?:admin|api|_next|private|internal)(?:\/|$)/i.test(path);
}

async function revalidateNext() {
  const baseUrl = process.env.NEXT_REVALIDATE_URL?.replace(/\/+$/, "");
  const secret =
    process.env.NEXT_REVALIDATE_SECRET || process.env.SEO_REVALIDATE_SECRET;
  if (!baseUrl || !secret) {
    return {
      ok: false,
      error:
        "Next.js revalidation is not configured. Set NEXT_REVALIDATE_URL and NEXT_REVALIDATE_SECRET.",
    };
  }
  try {
    const response = await fetch(`${baseUrl}/api/seo/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-seo-revalidate-secret": secret,
      },
      body: JSON.stringify({}),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return {
        ok: false,
        error: `Next.js revalidation returned ${response.status}.`,
      };
    }
    return { ok: true };
  } catch (error) {
    console.error("Could not revalidate the Next.js SEO cache.", error);
    return { ok: false, error: "Could not reach the Next.js revalidation endpoint." };
  }
}

function rendererSecretMatches(candidate) {
  const expected = process.env.SEO_RENDERER_SECRET;
  if (!candidate || !expected) return false;
  const candidateBuffer = Buffer.from(candidate);
  const expectedBuffer = Buffer.from(expected);
  return (
    candidateBuffer.length === expectedBuffer.length &&
    timingSafeEqual(candidateBuffer, expectedBuffer)
  );
}

export async function getPublicSeoSettings(_req, res) {
  const settings = await getCurrentSettings();
  return res.json({
    ...safeSettings(settings),
    globalSchemaConfigured: Boolean(settings._id),
  });
}

export async function getRendererSettings(req, res) {
  if (!process.env.SEO_RENDERER_SECRET)
    return res.status(503).json({ error: "SEO renderer access is not configured." });
  if (!rendererSecretMatches(req.get("x-seo-renderer-secret")))
    return res.status(401).json({ error: "Unauthorized." });
  const settings = await getCurrentSettings();
  return res.json({
    customHeadScripts: settings.customHeadScripts,
    customBodyStartScripts: settings.customBodyStartScripts,
    customFooterScripts: settings.customFooterScripts,
  });
}

export async function getPublicPageSeo(req, res) {
  const path = cleanPath(req.query.path);
  if (!path)
    return res.status(400).json({ error: "A valid public path is required." });
  const [seo, legacy] = await Promise.all([
    PageSeo.findOne({ path }).lean(),
    Page.findOne({ path, published: true })
      .select("path label title description canonicalUrl ogTitle ogDescription updatedAt")
      .lean(),
  ]);
  const page = seo ?? legacy;
  return res.json({ seo: toPublicPage(page) });
}

export async function getSitemapData(_req, res) {
  const [
    catalog,
    seoRecords,
    legacyPages,
    blogPosts,
    services,
    industries,
    contentEntries,
    settings,
  ] = await Promise.all([
    getLivePageCatalog(),
    PageSeo.find().select("path label noindex includeInSitemap lastmod changefreq priority updatedAt").lean(),
    Page.find().select("path updatedAt").lean(),
    BlogPost.find({ published: true }).select("slug updatedAt").lean(),
    Service.find({ published: true }).select("slug updatedAt").lean(),
    Industry.find({ published: true }).select("slug updatedAt").lean(),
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
    }).select("collection slug updatedAt").lean(),
    getCurrentSettings(),
  ]);

  const seoByPath = new Map(seoRecords.map((record) => [record.path, record]));
  const legacyByPath = new Map(legacyPages.map((page) => [page.path, page]));
  const sourceLastmod = new Map();
  blogPosts.forEach(({ slug, updatedAt }) =>
    sourceLastmod.set(`/blog/${slug}`, updatedAt),
  );
  services.forEach(({ slug, updatedAt }) =>
    sourceLastmod.set(`/services/${slug}`, updatedAt),
  );
  industries.forEach(({ slug, updatedAt }) =>
    sourceLastmod.set(`/industries/${slug}`, updatedAt),
  );
  contentEntries.forEach((entry) => {
    const path = pagePathForContent(entry);
    if (path) sourceLastmod.set(path, entry.updatedAt);
  });

  const pages = new Map(catalog.map((entry) => [entry.path, entry]));
  const urls = [...pages.values()]
    .filter(({ path }) => !blockedPath(path))
    .flatMap((page) => {
      const normalizedPath = normalizePublicPath(page.path);
      if (!normalizedPath) return [];
      const seo = seoByPath.get(normalizedPath) || seoByPath.get(page.path);
      if (seo?.noindex || seo?.includeInSitemap === false) return [];
      const lastmod =
        seo?.lastmod ||
        sourceLastmod.get(normalizedPath) ||
        legacyByPath.get(normalizedPath)?.updatedAt ||
        legacyByPath.get(page.path)?.updatedAt ||
        seo?.updatedAt ||
        settings.fallbackLastmod ||
        null;
      return [
        {
          path: normalizedPath,
          lastmod: lastmod ? new Date(lastmod).toISOString() : null,
          changefreq: seo?.changefreq || "monthly",
          priority:
            typeof seo?.priority === "number" ? seo.priority : 0.5,
        },
      ];
    })
    .sort((left, right) => left.path.localeCompare(right.path));

  let siteUrl = settings.siteUrl || process.env.SEO_SITE_URL;
  if (!siteUrl || !isHttpUrl(siteUrl))
    return res.status(503).json({ error: "Configure a valid SEO site URL." });
  siteUrl = normalizeSiteUrl(siteUrl);
  return res.json({ siteUrl, urls });
}

export async function listAdminSeoPages(req, res) {
  const pageNumber = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
  const search = String(req.query.search ?? "").trim().slice(0, 120).toLowerCase();
  const [catalog, records, legacyPages] = await Promise.all([
    getLivePageCatalog(),
    PageSeo.find().sort({ path: 1 }).lean(),
    Page.find().select("path label title description canonicalUrl ogTitle ogDescription updatedAt").lean(),
  ]);
  const items = new Map(
    catalog.map((entry) => [entry.path, publicPageDefaults(entry)]),
  );
  legacyPages.forEach((legacy) => {
    const previous = items.get(legacy.path);
    if (!previous) return;
    items.set(legacy.path, {
      ...previous,
      metaTitle: legacy.title || "",
      metaDescription: legacy.description || "",
      canonicalUrl: legacy.canonicalUrl || "",
      ogTitle: legacy.ogTitle || "",
      ogDescription: legacy.ogDescription || "",
      updatedAt: legacy.updatedAt,
    });
  });
  records.forEach((record) => {
    if (items.has(record.path))
      items.set(record.path, { ...items.get(record.path), ...record });
  });
  let results = [...items.values()].sort((left, right) =>
    left.path.localeCompare(right.path),
  );
  if (search)
    results = results.filter((item) =>
      `${item.path} ${item.label} ${item.metaTitle}`
        .toLowerCase()
        .includes(search),
    );
  const total = results.length;
  return res.json({
    items: results.slice((pageNumber - 1) * limit, pageNumber * limit),
    page: pageNumber,
    limit,
    total,
  });
}

export async function getAdminSeoSettings(_req, res) {
  const settings = await getCurrentSettings();
  return res.json({
    settings: {
      ...safeSettings(settings),
      customHeadScripts: settings.customHeadScripts,
      customBodyStartScripts: settings.customBodyStartScripts,
      customFooterScripts: settings.customFooterScripts,
    },
  });
}

export async function saveAdminSeoSettings(req, res) {
  const parsed = settingsInputSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || "SEO settings are invalid.",
    });
  const values = { ...parsed.data };
  if (values.siteUrl) values.siteUrl = normalizeSiteUrl(values.siteUrl);
  if (values.defaultOgImage)
    values.defaultOgImage = normalizePublicUrl(values.defaultOgImage);
  const settings = await SeoSettings.findOneAndUpdate(
    { key: "global" },
    { $set: { ...values, updatedBy: req.admin._id } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  const revalidation = await revalidateNext();
  return res.json({
    settings: {
      ...safeSettings(settings),
      customHeadScripts: settings.customHeadScripts,
      customBodyStartScripts: settings.customBodyStartScripts,
      customFooterScripts: settings.customFooterScripts,
    },
    revalidation,
  });
}

export async function createAdminSeoPage(req, res) {
  const parsed = pageInputSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || "Page SEO is invalid.",
    });
  const catalog = await getLivePageCatalog();
  if (!catalog.some((page) => page.path === parsed.data.path))
    return res.status(400).json({
      error: "SEO settings can only be saved for a live website route.",
    });
  const values = {
    ...parsed.data,
    canonicalUrl: normalizePublicUrl(parsed.data.canonicalUrl) || "",
    ogImage: normalizePublicUrl(parsed.data.ogImage) || "",
    lastmod: parsed.data.lastmod ? new Date(parsed.data.lastmod) : null,
    updatedBy: req.admin._id,
  };
  try {
    const page = await PageSeo.create(values);
    const revalidation = await revalidateNext();
    return res.status(201).json({ page, revalidation });
  } catch (error) {
    if (error.code === 11000)
      return res.status(409).json({ error: "SEO settings already exist for this path." });
    throw error;
  }
}

export async function updateAdminSeoPage(req, res) {
  const parsed = pageInputSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || "Page SEO is invalid.",
    });
  const catalog = await getLivePageCatalog();
  if (!catalog.some((page) => page.path === parsed.data.path))
    return res.status(400).json({
      error: "SEO settings can only be saved for a live website route.",
    });
  const values = {
    ...parsed.data,
    canonicalUrl: normalizePublicUrl(parsed.data.canonicalUrl) || "",
    ogImage: normalizePublicUrl(parsed.data.ogImage) || "",
    lastmod: parsed.data.lastmod ? new Date(parsed.data.lastmod) : null,
    updatedBy: req.admin._id,
  };
  const filter = /^[a-f\d]{24}$/i.test(req.params.id)
    ? { _id: req.params.id }
    : { path: cleanPath(req.params.id) };
  if (!filter._id && !filter.path)
    return res.status(400).json({ error: "A valid page SEO ID is required." });
  const page = await PageSeo.findOneAndUpdate(
    filter,
    { $set: values },
    { new: true, runValidators: true },
  ).lean();
  if (!page) return res.status(404).json({ error: "Page SEO entry not found." });
  const revalidation = await revalidateNext();
  return res.json({ page, revalidation });
}

export async function deleteAdminSeoPage(req, res) {
  const page = await PageSeo.findByIdAndDelete(req.params.id);
  if (!page) return res.status(404).json({ error: "Page SEO entry not found." });
  const revalidation = await revalidateNext();
  return res.json({ ok: true, revalidation });
}

export async function revalidateAdminSeo(_req, res) {
  const revalidation = await revalidateNext();
  return res.status(revalidation.ok ? 200 : 503).json(revalidation);
}
