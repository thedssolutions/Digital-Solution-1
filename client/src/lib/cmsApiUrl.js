import "server-only";

export function getCmsApiUrl() {
  const apiUrl =
    process.env.CMS_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_CMS_API_URL?.trim();
  return apiUrl?.replace(/\/+$/, "") || null;
}
