import mongoose from "mongoose";

const contentMigrationSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export default mongoose.model("ContentMigration", contentMigrationSchema);
