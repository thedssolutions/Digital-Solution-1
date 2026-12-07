const cmsApiUrlKey = "NEXT_PUBLIC_CMS_API_URL";

export function getCmsApiUrl() {
  const apiUrl = (
    process.env[cmsApiUrlKey] ||
    process.env.NEXT_PUBLIC_CMS_API_URL
  )
    ?.trim()
    .replace(/\/+$/, "");
  return apiUrl || null;
}
