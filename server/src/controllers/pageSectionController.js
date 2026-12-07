import PageSection from "../models/PageSection.js";

const allowedPages = new Set([
  "home",
  "about",
  "pricing",
  "smm",
  "founder",
  "legal",
]);
const cleanPage = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();
const validData = (value) => value !== null && typeof value === "object";

export async function listPageSections(req, res) {
  const page = cleanPage(req.params.page || req.query.page);
  if (!allowedPages.has(page))
    return res
      .status(400)
      .json({ error: "Choose Home, About, Pricing, SMM, Founder, or Legal." });
  const filter = { page };
  if (!req.path.endsWith("/admin")) filter.published = true;
  const sections = await PageSection.find(filter)
    .sort({ order: 1, createdAt: 1 })
    .lean();
  return res.json({ page, sections });
}

export async function createPageSection(req, res) {
  const body = req.body || {};
  const page = cleanPage(body.page);
  const sectionKey = String(body.sectionKey || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 100);
  if (!allowedPages.has(page))
    return res
      .status(400)
      .json({ error: "Choose Home, About, Pricing, SMM, Founder, or Legal." });
  if (!sectionKey)
    return res.status(400).json({ error: "A section key is required." });
  if (!String(body.title || "").trim())
    return res.status(400).json({ error: "A section title is required." });
  if (!validData(body.data))
    return res
      .status(400)
      .json({ error: "Section content must be an object or array." });
  if (JSON.stringify(body.data).length > 200000)
    return res.status(400).json({ error: "Section content is too large." });
  try {
    const section = await PageSection.create({
      page,
      sectionKey,
      title: String(body.title).trim(),
      data: body.data,
      published: body.published !== false,
      order: Number(body.order) || 0,
    });
    return res.status(201).json({ section });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 400).json({
      error:
        error.code === 11000
          ? "That section key already exists on this page."
          : error.message,
    });
  }
}

export async function updatePageSection(req, res) {
  const body = req.body || {};
  if (body.data !== undefined && !validData(body.data))
    return res
      .status(400)
      .json({ error: "Section content must be an object or array." });
  if (body.data !== undefined && JSON.stringify(body.data).length > 200000)
    return res.status(400).json({ error: "Section content is too large." });
  const values = {};
  for (const field of ["title", "data", "published", "order"])
    if (body[field] !== undefined) values[field] = body[field];
  if (body.sectionKey !== undefined)
    values.sectionKey = String(body.sectionKey)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 100);
  if (values.title !== undefined)
    values.title = String(values.title).trim().slice(0, 240);
  if (!Object.keys(values).length)
    return res.status(400).json({ error: "No section fields were provided." });
  try {
    const section = await PageSection.findByIdAndUpdate(
      req.params.id,
      { $set: values },
      { new: true, runValidators: true },
    ).lean();
    if (!section) return res.status(404).json({ error: "Section not found." });
    return res.json({ section });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 400).json({
      error:
        error.code === 11000
          ? "That section key already exists on this page."
          : error.message,
    });
  }
}

export async function deletePageSection(req, res) {
  const section = await PageSection.findByIdAndDelete(req.params.id);
  if (!section) return res.status(404).json({ error: "Section not found." });
  return res.json({ ok: true });
}
