import { NextResponse } from "next/server";
import { getServices } from "@/lib/services";

export const revalidate = 300;

export async function GET() {
  const services = await getServices();
  return NextResponse.json(
    { services },
    {
      headers: {
        "Cache-Control":
          "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
