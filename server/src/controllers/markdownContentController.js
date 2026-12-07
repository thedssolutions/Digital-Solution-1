import MarkdownContent from "../models/MarkdownContent.js";

const cleanCollection = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "");
const cleanSlug = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();
const titleFrom = (data, slug) =>
  String(
    data?.title ||
      data?.meta_title ||
      slug.replace(/^-/, "").replaceAll("-", " "),
  ).slice(0, 300);

export async function listAdminContent(req, res) {
  const collection = cleanCollection(req.query.collection);
  const filter = collection ? { collection } : {};
  const entries = await MarkdownContent.find(filter)
    .sort({ collection: 1, order: 1, slug: 1 })
    .lean();
  const collections = await MarkdownContent.distinct("collection");
  return res.json({ entries, collections });
}

export async function getPublicContent(req, res) {
  res.set("Cache-Control", "no-store");
  const collection = cleanCollection(req.query.collection);
  if (!collection)
    return res.status(400).json({ error: "A content collection is required." });
  const slug = req.query.slug === undefined ? "" : cleanSlug(req.query.slug);
  const managed = await MarkdownContent.exists({ collection });
  if (slug) {
    const entry = await MarkdownContent.findOne({
      collection,
      slug,
      published: true,
    }).lean();
    return res.json({ managed: Boolean(managed), entry });
  }
  const entries = await MarkdownContent.find({ collection, published: true })
    .sort({ order: 1, slug: 1 })
    .lean();
  return res.json({ managed: Boolean(managed), entries });
}

export async function saveMarkdownContent(req, res) {
  const body = req.body || {};
  const collection = cleanCollection(body.collection);
  const slug = cleanSlug(body.slug);
  if (!collection)
    return res.status(400).json({ error: "Collection is required." });
  if (!/^[a-z0-9][a-z0-9-]*$/.test(collection))
    return res.status(400).json({ error: "Collection name is invalid." });
  if (!/^(?:[a-z0-9][a-z0-9-]*|-index)$/.test(slug) || slug.length > 180)
    return res.status(400).json({ error: "Use a lowercase URL-safe slug." });
  if (!body.data || typeof body.data !== "object" || Array.isArray(body.data))
    return res
      .status(400)
      .json({ error: "Frontmatter data must be an object." });
  if (JSON.stringify(body.data).length > 200000)
    return res.status(400).json({ error: "Frontmatter data is too large." });
  if (String(body.body || "").length > 100000)
    return res.status(400).json({ error: "Markdown body is too large." });
  const values = {
    collection,
    slug,
    title: titleFrom(body.data, slug),
    data: body.data,
    body: String(body.body || ""),
    published: body.published !== false,
    order: Number(body.order) || 0,
  };
  try {
    const entry = await MarkdownContent.findOneAndUpdate(
      { collection, slug },
      { $set: values },
      { new: true, upsert: true, runValidators: true },
    ).lean();
    return res.json({ entry });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
}

export async function deleteMarkdownContent(req, res) {
  const entry = await MarkdownContent.findByIdAndDelete(req.params.id);
  if (!entry)
    return res.status(404).json({ error: "Markdown content was not found." });
  return res.json({ ok: true });
}
