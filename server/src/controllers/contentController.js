import sanitizeRichText from "../utils/sanitizeRichText.js";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function contentController(
  Model,
  fields,
  {
    publicListFields,
    sort = { order: 1, updatedAt: -1 },
    defaultValues = {},
    htmlFields = [],
  } = {},
) {
  const select = fields.join(" ");
  return {
    list: async (req, res) => {
      const filter = req.admin ? {} : { published: true };
      if (req.query.slug) filter.slug = String(req.query.slug).slice(0, 180);
      const selectedFields =
        !req.admin && !req.query.slug && publicListFields
          ? publicListFields.join(" ")
          : select;
      const items = await Model.find(filter)
        .sort(sort)
        .select(selectedFields)
        .lean();
      return res.json({ items });
    },
    save: async (req, res) => {
      const body = req.body ?? {};
      const title = String(body.title ?? "").trim();
      const slug = String(body.slug ?? "")
        .trim()
        .toLowerCase();
      if (!title || title.length > 180)
        return res
          .status(400)
          .json({ error: "Title is required (max 180 characters)." });
      if (!slugPattern.test(slug) || slug.length > 180)
        return res.status(400).json({
          error:
            "Use a URL slug containing lowercase letters, numbers and hyphens.",
        });
      const data = { ...defaultValues };
      for (const field of fields)
        if (field in body && !["_id", "updatedAt"].includes(field))
          data[field] = htmlFields.includes(field)
            ? sanitizeRichText(body[field])
            : body[field];
      for (const [field, value] of Object.entries(defaultValues))
        if (data[field] == null || data[field] === "") data[field] = value;
      data.title = title;
      data.slug = slug;
      try {
        const item = req.params.id
          ? await Model.findByIdAndUpdate(
              req.params.id,
              { $set: data },
              { new: true, runValidators: true },
            )
              .select(select)
              .lean()
          : await Model.create(data);
        if (!item)
          return res.status(404).json({ error: "Content item not found." });
        return res.json({ item });
      } catch (error) {
        if (error.code === 11000)
          return res
            .status(409)
            .json({ error: "That slug is already in use." });
        return res.status(400).json({ error: error.message });
      }
    },
    remove: async (req, res) => {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item)
        return res.status(404).json({ error: "Content item not found." });
      return res.json({ ok: true });
    },
  };
}
