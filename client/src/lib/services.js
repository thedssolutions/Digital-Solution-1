import { cache } from "react";
import { getCmsApiUrl } from "@/lib/cmsApiUrl";

function getServiceList(payload) {
  return Array.isArray(payload?.items) ? payload.items : null;
}

export const getServices = cache(async function getServices() {
  const apiUrl = getCmsApiUrl();
  if (!apiUrl) {
    throw new Error("CMS_API_URL is required to load services.");
  }

  const response = await fetch(`${apiUrl}/services`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Services API returned ${response.status}`);
  const services = getServiceList(await response.json());
  if (
    !services ||
    services.some(
      (service) =>
        !service ||
        typeof service.slug !== "string" ||
        !service.slug.trim() ||
        typeof service.title !== "string" ||
        !service.title.trim() ||
        (service.summary != null && typeof service.summary !== "string"),
    )
  ) {
    throw new Error(
      "Services API response must contain items with valid slug, title, and summary fields.",
    );
  }
  return services;
});
