import { cache } from "react";
import { getCmsApiUrl } from "@/lib/cmsApiUrl";

const apiUrl = getCmsApiUrl();

export const getPageSections = cache(async function getPageSections(page) {
  if (!apiUrl) {
    throw new Error(
      "CMS_API_URL is required to load page sections.",
    );
  }

  const response = await fetch(
    `${apiUrl}/page-sections/${encodeURIComponent(page)}`,
    {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(30000),
    },
  );
  if (!response.ok)
    throw new Error(`Page sections API returned ${response.status}`);
  const payload = await response.json();
  if (!Array.isArray(payload?.sections)) {
    throw new Error("Page sections API returned an invalid response.");
  }
  return payload.sections;
});
