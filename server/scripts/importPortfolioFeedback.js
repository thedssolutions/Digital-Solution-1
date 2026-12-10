import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import Testimonial from "../src/models/Testimonial.js";

const feedbackFile = process.argv[2] || process.env.PORTFOLIO_FEEDBACK_FILE;
if (!feedbackFile) {
  throw new Error(
    "Provide a feedback JSON file path or set PORTFOLIO_FEEDBACK_FILE.",
  );
}

const feedback = JSON.parse(
  await fs.readFile(path.resolve(feedbackFile), "utf8"),
);
if (!Array.isArray(feedback) || feedback.length === 0) {
  throw new Error("The feedback file must contain a non-empty array.");
}

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    || "portfolio-feedback";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("MONGODB_URI is required to import portfolio feedback.");
}

try {
  await mongoose.connect(mongoUri);

  const operations = feedback.map((item, index) => {
    if (
      !item.project ||
      !item.feedback ||
      !item.customer_name
    ) {
      throw new Error(
        `Invalid feedback item at index ${index}: project, feedback, and customer_name are required.`,
      );
    }

    const slug = `${slugify(item.project)}-feedback-${index + 1}`;
    return {
      updateOne: {
        filter: { slug },
        update: {
          $set: {
            title: item.project,
            slug,
            quote: item.feedback,
            author: item.customer_name,
            company: item.country || "",
            image: "",
            published: true,
            order: index,
          },
        },
        upsert: true,
      },
    };
  });

  await Testimonial.bulkWrite(operations, { ordered: true });
  console.log(`Imported ${feedback.length} portfolio feedback entries.`);
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
