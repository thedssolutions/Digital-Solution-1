const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

export function getCloudinaryUrl(publicId, transformations = "q_auto,f_auto") {
  if (!publicId) return "";
  if (/^https?:\/\//i.test(publicId)) return publicId;

  if (!cloudName) {
    throw new Error("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is not configured.");
  }

  const cleanPath = publicId
    .replace(/^\/+/, "")
    .replace(/\.[^/.]+$/, "");
  const cleanPublicId = cleanPath.startsWith("digital-solution/assets/")
    ? cleanPath
    : cleanPath.startsWith("images/") || cleanPath.startsWith("portfolio/")
      ? `digital-solution/assets/${cleanPath}`
      : cleanPath;

  return `https://res.cloudinary.com/${cloudName}/image/upload/${transformations}/${cleanPublicId}`;
}
