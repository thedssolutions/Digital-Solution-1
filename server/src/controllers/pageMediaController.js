import multer from "multer";
import { v2 as cloudinary } from "cloudinary";

const maximumImageSize = 8 * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maximumImageSize,
    files: 1,
    fields: 0,
    parts: 1,
  },
  fileFilter(_req, file, callback) {
    if (
      !["image/jpeg", "image/png", "image/gif", "image/webp"].includes(
        file.mimetype,
      )
    ) {
      callback(new Error("Choose a JPG, PNG, GIF, or WebP image."));
      return;
    }
    callback(null, true);
  },
});

export function parsePageImageUpload(req, res, next) {
  upload.single("image")(req, res, (error) => {
    if (!error) return next();
    const tooLarge =
      error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE";
    return res.status(tooLarge ? 413 : 400).json({
      error: tooLarge ? "Image must be 8 MB or smaller." : error.message,
    });
  });
}

function getImageType(buffer) {
  if (
    buffer.length >= 8 &&
    buffer
      .subarray(0, 8)
      .equals(
        Buffer.from([
          0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
        ]),
      )
  )
    return { extension: "png", contentType: "image/png" };
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  )
    return { extension: "jpg", contentType: "image/jpeg" };
  if (
    buffer.length >= 6 &&
    ["GIF87a", "GIF89a"].includes(buffer.toString("ascii", 0, 6))
  )
    return { extension: "gif", contentType: "image/gif" };
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  )
    return { extension: "webp", contentType: "image/webp" };
  return null;
}

function requireCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw Object.assign(
      new Error(
        "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      ),
      { statusCode: 503 },
    );
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function uploadPageImage(req, res) {
  if (!req.file)
    return res.status(400).json({ error: "Select an image to upload." });
  const imageType = getImageType(req.file.buffer);
  if (!imageType)
    return res
      .status(400)
      .json({
        error:
          "The selected file is not a supported JPG, PNG, GIF, or WebP image.",
      });

  requireCloudinary();
  const uploaded = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "digital-solution/page-images",
        resource_type: "image",
        format: imageType.extension === "jpg" ? "jpg" : imageType.extension,
        overwrite: false,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );
    stream.end(req.file.buffer);
  });
  return res.status(201).json({ url: uploaded.secure_url });
}
