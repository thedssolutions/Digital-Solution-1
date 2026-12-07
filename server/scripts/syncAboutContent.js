import "dotenv/config";
import mongoose from "mongoose";
import MarkdownContent from "../src/models/MarkdownContent.js";

const aboutUpdates = {
  "data.title": "About Us",
  "data.meta_title": "About Digital Solution | Digital Agency in Mohali",
  "data.description":
    "Meet Digital Solution, a globally connected media agency with roots in India. We bring strategy, storytelling, digital marketing, design, and technology together to grow brands.",
  "data.page_header.title": "We grow brands by growing with them.",
  "data.page_header.subtitle":
    "We’re proactive partners who ask the right questions, challenge assumptions, and move at the speed of business. From startups to scale-ups, we work with brands that want to lead—not follow.",
  "data.agency_profile.label": "About Digital Solution",
  "data.agency_profile.title":
    "A globally connected media agency with local roots in India",
  "data.agency_profile.content":
    "We deliver digital-first marketing solutions that are intelligent, creative, and growth-focused. We blend creative thinking with data and automation to make campaigns that are not just seen—but remembered and acted on. By bringing brand strategy, storytelling, and performance marketing together, we help businesses show up consistently across channels. We believe in real growth, not vanity metrics.",
  "data.agency_profile.image": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359222/digital-solution/assets/client/images/about/about-office.webp",
  "data.agency_profile.image_alt":
    "Digital professional working on a laptop in a bright studio",
  "data.agency_profile.values": [
    "Brand strategy and performance under one roof",
    "Creative thinking supported by data and technology",
    "Consistent experiences across digital channels",
    "Partnerships focused on meaningful business growth",
  ],
  "data.stats.items": [
    { value: "Mohali", label: "Local roots in India" },
    { value: "Global", label: "Connected media agency" },
    { value: "360°", label: "Strategy through performance" },
    { value: "Together", label: "A proactive growth partner" },
  ],
  "data.mission": {
    eyebrow: "Our mission",
    title: "Technology that helps businesses reach their full potential",
    content:
      "Our mission is to be a trusted technology partner that enables businesses to reach their full potential through smart and scalable IT solutions.",
    supporting_content:
      "We believe in using innovation to simplify complexity, enhance performance, and drive real business outcomes.",
    image: "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359222/digital-solution/assets/client/images/about/about-marketing.webp",
    image_alt: "Digital marketing analytics and growth strategy visual",
  },
  "data.core_values.badge": "How We Partner",
  "data.core_values.title":
    "More than an IT vendor—we’re your <strong>strategic partner</strong>",
  "data.core_values.subtitle":
    "With expert support, thoughtful technology, and solutions tailored to your needs, we help your business stay ready for what comes next.",
  "data.core_values.items": [
    { logo: "https://res.cloudinary.com/tzzws40h/image/upload/v1796359238/digital-solution/assets/client/images/icons/innovation.svg", title: "Strategic analysis" },
    { logo: "https://res.cloudinary.com/tzzws40h/image/upload/v1796359237/digital-solution/assets/client/images/icons/collaboration.svg", title: "Enterprise solutions" },
    { logo: "https://res.cloudinary.com/tzzws40h/image/upload/v1796359240/digital-solution/assets/client/images/icons/result-driven.svg", title: "Development expertise" },
    { logo: "https://res.cloudinary.com/tzzws40h/image/upload/v1796359237/digital-solution/assets/client/images/icons/creativity.svg", title: "Creative thinking" },
    { logo: "https://res.cloudinary.com/tzzws40h/image/upload/v1796359240/digital-solution/assets/client/images/icons/security.svg", title: "Dependable technology" },
    { logo: "https://res.cloudinary.com/tzzws40h/image/upload/v1796359237/digital-solution/assets/client/images/features-menu-icon.svg", title: "Growth-focused delivery" },
  ],
};

async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required to sync About page content.");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  try {
    const result = await MarkdownContent.updateOne(
      { collection: "about", slug: "-index" },
      { $set: aboutUpdates },
    );
    if (result.matchedCount !== 1) {
      throw new Error("CMS content entry not found: about/-index");
    }
    console.log("Updated About page copy, imagery, and mission in MongoDB.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error("About page content sync failed:", error);
  process.exitCode = 1;
});
