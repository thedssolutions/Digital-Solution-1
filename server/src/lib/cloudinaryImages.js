import { v2 as cloudinary } from "cloudinary";

export async function uploadImageBuffer(
  buffer,
  { folder, publicId, format, overwrite = false },
) {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, public_id: publicId, format, resource_type: "image", overwrite },
      (error, result) => {
        if (error) reject(error);
        else if (!result?.secure_url)
          reject(new Error("Cloudinary returned no secure image URL."));
        else resolve(result.secure_url);
      },
    );
    stream.end(buffer);
  });
}
