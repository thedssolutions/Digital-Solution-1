import "dotenv/config";
import mongoose from "mongoose";
import Page from "../src/models/Page.js";
import PageSeo from "../src/models/PageSeo.js";
import SeoSettings from "../src/models/SeoSettings.js";
import SiteSettings from "../src/models/SiteSettings.js";

const samplePages = [
  { path: "/", label: "Home" },
  { path: "/about", label: "About" },
  { path: "/services", label: "Services" },
  { path: "/blog", label: "Blog" },
  { path: "/contact", label: "Contact" },
];

if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
await mongoose.connect(process.env.MONGODB_URI);

try {
  const site = await SiteSettings.findOne({ key: "site" })
    .select("data.config.site")
    .lean();
  const siteUrl =
    process.env.SEO_SITE_URL ||
    site?.data?.config?.site?.base_url ||
    "https://www.thedssolution.com";
  const parsedSiteUrl = new URL(siteUrl);
  if (
    parsedSiteUrl.hostname === "thedssolution.com" ||
    parsedSiteUrl.hostname === "www.thedssolution.com"
  ) {
    parsedSiteUrl.protocol = "https:";
    parsedSiteUrl.hostname = "www.thedssolution.com";
  }
  const normalizedSiteUrl = parsedSiteUrl.origin;
  const globalSchemaJson = JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Digital Solution",
      url: normalizedSiteUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Digital Solution",
      url: normalizedSiteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: `${normalizedSiteUrl}/blog?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ]);
  await SeoSettings.updateOne(
    { key: "global" },
    {
      $setOnInsert: {
        siteUrl: normalizedSiteUrl,
        siteName: "Digital Solution",
        globalSchemaJson,
      },
    },
    { upsert: true },
  );

  const legacyPages = await Page.find()
    .select("path label title description canonicalUrl ogTitle ogDescription updatedAt")
    .lean();
  const entries = [
    ...samplePages,
    ...legacyPages.map((page) => ({
      path: page.path,
      label: page.label,
      metaTitle: page.title,
      metaDescription: page.description,
      canonicalUrl: page.canonicalUrl,
      ogTitle: page.ogTitle,
      ogDescription: page.ogDescription,
      lastmod: page.updatedAt,
    })),
  ];
  for (const entry of entries) {
    await PageSeo.updateOne(
      { path: entry.path },
      { $setOnInsert: { ...entry, schemaJson: "[]" } },
      { upsert: true },
    );
  }
  console.log(`SEO defaults ready; checked ${entries.length} page entries.`);
} finally {
  await mongoose.disconnect();
}
