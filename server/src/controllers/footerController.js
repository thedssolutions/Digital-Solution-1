import FooterSettings from "../models/FooterSettings.js";
import footerDefaults from "../seeds/footer.json" with { type: "json" };

const fields = [
  "brandName",
  "tagline",
  "description",
  "email",
  "phone",
  "secondaryEmail",
  "secondaryPhone",
  "tertiaryPhone",
  "address",
  "city",
  "region",
  "country",
  "hours",
  "ctaTitle",
  "ctaText",
  "ctaButtonLabel",
  "ctaButtonUrl",
  "exploreLinks",
  "serviceLinks",
  "legalLinks",
  "socialLinks",
  "socialLinksConfigured",
];
const links = (value) =>
  Array.isArray(value)
    ? value
        .slice(0, 40)
        .map((item) => ({
          name: String(item?.name || "").slice(0, 120),
          url: String(item?.url || "").slice(0, 1000),
        }))
        .filter((item) => item.name && item.url)
    : [];

export async function getFooter(_req, res) {
  res.set("Cache-Control", "no-store");
  const footer = await FooterSettings.findOne({ key: "site-footer" }).lean();
  return res.json({ footer: footer || footerDefaults });
}

export async function saveFooter(req, res) {
  const body = req.body || {};
  const data = {};
  for (const field of fields) {
    if (!(field in body)) continue;
    if (field === "socialLinksConfigured")
      data[field] = body[field] === true;
    else if (field.endsWith("Links")) data[field] = links(body[field]);
    else
      data[field] = String(body[field] || "").slice(
        0,
        field === "description" || field === "ctaText" ? 2000 : 1000,
      );
  }
  data.key = "site-footer";
  const footer = await FooterSettings.findOneAndUpdate(
    { key: "site-footer" },
    { $set: data },
    { new: true, upsert: true, runValidators: true },
  ).lean();
  return res.json({ footer });
}

export async function resetFooter(_req, res) {
  await FooterSettings.deleteOne({ key: "site-footer" });
  return res.json({ ok: true, footer: footerDefaults });
}
