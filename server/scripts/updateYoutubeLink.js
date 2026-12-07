import "dotenv/config";
import mongoose from "mongoose";
import SiteSettings from "../src/models/SiteSettings.js";

const targetUrl = "https://www.youtube.com/@thedssolution";

async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required.");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const settings = await SiteSettings.findOne({ key: "site" }).lean();
  if (!settings) {
    console.log("No SiteSettings document found for key 'site'. Nothing to update.");
    return;
  }

  const social = settings.data?.social ?? {};
  const mainList = Array.isArray(social.main) ? social.main : [];
  const floatingList = Array.isArray(social.floating) ? social.floating : [];

  let updated = false;

  for (const item of mainList) {
    if (item && item.name && String(item.name).toLowerCase() === "youtube") {
      console.log(`Old main YouTube URL: ${item.link ?? "missing"}`);
      if (item.link !== targetUrl) {
        item.link = targetUrl;
        updated = true;
      }
    }
  }

  for (const item of floatingList) {
    if (item && item.name && String(item.name).toLowerCase() === "youtube") {
      console.log(`Old floating YouTube URL: ${item.link ?? "missing"}`);
      if (item.link !== targetUrl) {
        item.link = targetUrl;
        updated = true;
      }
    }
  }

  if (!updated) {
    console.log(`YouTube link is already set to ${targetUrl}. Nothing to update.`);
    return;
  }

  await SiteSettings.findOneAndUpdate(
    { key: "site" },
    { $set: { data: { ...settings.data, social: { ...social, main: mainList, floating: floatingList } } } },
    { upsert: true },
  );

  console.log(`Updated YouTube URL to ${targetUrl}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  mongoose.disconnect();
});
