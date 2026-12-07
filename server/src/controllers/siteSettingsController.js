import SiteSettings from "../models/SiteSettings.js";

const settingKeys = ["config", "theme", "menu", "social", "locations"];

export async function getSiteSettings(_req, res) {
  const settings = await SiteSettings.findOne({ key: "site" }).lean();
  if (!settings)
    return res
      .status(503)
      .json({ error: "Site settings are not initialized." });
  return res.json(settings.data);
}

export async function saveSiteSettings(req, res) {
  const body = req.body;
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    settingKeys.some(
      (key) =>
        !body[key] || typeof body[key] !== "object" || Array.isArray(body[key]),
    ) ||
    JSON.stringify(body).length > 100000
  ) {
    return res.status(400).json({
      error:
        "Site settings must include valid config, theme, menu, social and locations objects.",
    });
  }

  const data = Object.fromEntries(settingKeys.map((key) => [key, body[key]]));
  const settings = await SiteSettings.findOneAndUpdate(
    { key: "site" },
    { $set: { data } },
    { new: true, upsert: true, runValidators: true },
  ).lean();
  return res.json(settings.data);
}
