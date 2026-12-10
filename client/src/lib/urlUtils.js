export function normalizePathname(value) {
  if (typeof value !== "string") return "/";
  const trimmed = value.trim();
  if (!trimmed) return "/";

  try {
    const url = new URL(trimmed, "https://www.thedssolution.com");
    const pathname = url.pathname
      .replace(/\/+/g, "/")
      .replace(/\/$/, "") || "/";
    return `${pathname.toLowerCase()}${url.search || ""}${url.hash || ""}`;
  } catch {
    return `/${trimmed.replace(/^\/+/, "").toLowerCase()}`;
  }
}

export function normalizeCanonicalUrl(value, fallbackPath = "/") {
  try {
    const trimmed = typeof value === "string" ? value.trim() : "";
    const url = new URL(trimmed || fallbackPath, "https://www.thedssolution.com");
    if (
      url.hostname === "thedssolution.com" ||
      url.hostname === "www.thedssolution.com"
    ) {
      url.protocol = "https:";
      url.hostname = "www.thedssolution.com";
    }
    url.pathname =
      (url.pathname.replace(/\/+/g, "/").replace(/\/$/, "") || "/").toLowerCase();
    url.hash = "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}
