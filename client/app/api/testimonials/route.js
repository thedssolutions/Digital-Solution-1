import { NextResponse } from "next/server";
import { getCmsApiUrl } from "@/lib/cmsApiUrl";

export const dynamic = "force-dynamic";

export async function GET() {
  const apiUrl = getCmsApiUrl();
  if (!apiUrl) {
    return NextResponse.json(
      { error: "CMS API URL is not configured." },
      { status: 503 },
    );
  }

  let response;
  try {
    response = await fetch(`${apiUrl}/testimonials`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    console.error("Testimonials API request failed:", error);
    return NextResponse.json(
      { error: "Testimonials service is unavailable." },
      { status: 502 },
    );
  }

  if (!response.ok) {
    console.error(`Testimonials API returned HTTP ${response.status}.`);
    return NextResponse.json(
      { error: "Testimonials service request failed." },
      { status: 502 },
    );
  }

  const payload = await response.json();
  if (!Array.isArray(payload?.items)) {
    return NextResponse.json(
      { error: "Testimonials API returned an invalid response." },
      { status: 502 },
    );
  }

  const items = payload.items
    .filter((item) => item?.quote)
    .map((item) => ({
      author: item.author || "Client",
      company: item.company || "",
      quote: item.quote,
    }));

  return NextResponse.json({ items });
}
