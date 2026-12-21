import { cache } from "react";
import { getContent, getContentCollection } from "@/lib/nextContent";
import { getCmsApiUrl } from "@/lib/cmsApiUrl";

const apiUrl = getCmsApiUrl();

function normalizeFirstPartyUrl(value) {
  try {
    const url = new URL(value);
    if (
      url.hostname !== "thedssolution.com" &&
      url.hostname !== "www.thedssolution.com"
    ) {
      return value;
    }

    url.protocol = "https:";
    url.hostname = "www.thedssolution.com";
    if (
      url.pathname.toLowerCase() === "/seo-services" ||
      url.pathname.toLowerCase() === "/seo-services/"
    ) {
      url.pathname = "/services/seo";
    } else if (url.pathname.toLowerCase().startsWith("/seo-services/")) {
      url.pathname = `/services${url.pathname.slice("/seo-services".length)}`;
    }
    return url.toString();
  } catch {
    return value;
  }
}

function normalizeBlogContent(content) {
  const withValidAnchorHrefs = content.replace(
    /(<a\b[^>]*\bhref\s*=\s*)(["'])(.*?)\2/gi,
    (_match, prefix, quote, href) => {
      const markdownLink = href.match(
        /^\[(https?:\/\/[^\]]+)\]\((https?:\/\/[^)]+)\)$/i,
      );
      return `${prefix}${quote}${normalizeFirstPartyUrl(
        markdownLink ? markdownLink[2] : href,
      )}${quote}`;
    },
  );
  return withValidAnchorHrefs.replace(
    /http:\/\/(?:www\.)?thedssolution\.com/gi,
    "https://www.thedssolution.com",
  );
}

function normalizePostBody(post) {
  return { ...post, body: normalizeBlogContent(post.body || "") };
}

async function getLocalPosts(slug) {
  const posts = slug
    ? [await getContent("blog", slug)]
    : await getContentCollection("blog");
  return posts.map(normalizePostBody);
}

function toPost(item, { includeContent = false } = {}) {
  if (
    !item ||
    typeof item.slug !== "string" ||
    typeof item.title !== "string" ||
    (includeContent && typeof item.content !== "string")
  ) {
    throw new Error("Blog API returned an invalid post.");
  }

  const data = item.data && typeof item.data === "object" ? item.data : {};
  return {
    id: item.slug,
    data: {
      ...data,
      title: item.title,
      description: item.summary || data.description || "",
      image: item.image || data.image || "",
      date: data.date ?? item.createdAt ?? item.updatedAt,
      author: "Admin",
    },
    body: item.content ?? "",
    createdAt: item.createdAt ?? null,
    updatedAt: item.updatedAt ?? null,
  };
}

async function requestBlog(slug) {
  if (!apiUrl) {
    console.warn("Blog API URL is not configured; using local blog content.");
    return getLocalPosts(slug);
  }

  const url = new URL(`${apiUrl}/blog`);
  if (slug) url.searchParams.set("slug", slug);
  let response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300, tags: ["blog"] },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    console.warn("Blog API is unavailable; using local blog content.");
    return getLocalPosts(slug);
  }
  if (!response.ok) throw new Error(`Blog API returned ${response.status}`);
  const payload = await response.json();
  if (!Array.isArray(payload?.items)) {
    throw new Error("Blog API returned an invalid posts collection.");
  }
  return payload.items.map((item) =>
    normalizePostBody(toPost(item, { includeContent: Boolean(slug) })),
  );
}

export const getBlogPosts = cache(async function getBlogPosts() {
  return requestBlog();
});

export const getBlogPost = cache(async function getBlogPost(slug) {
  const posts = await requestBlog(slug);
  const post = posts.find((entry) => entry.id === slug);
  if (!post) {
    const error = new Error(`Blog post not found: ${slug}`);
    error.code = "ENOENT";
    throw error;
  }
  return post;
});
