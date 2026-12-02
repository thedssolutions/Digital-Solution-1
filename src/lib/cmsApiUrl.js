const cmsApiUrlKey = "NEXT_PUBLIC_CMS_API_URL";

export function getCmsApiUrl() {
  const apiUrl = process.env[cmsApiUrlKey]?.trim().replace(/\/+$/, "");
  return apiUrl || null;
}
