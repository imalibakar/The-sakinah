import { NextRequest, NextResponse } from "next/server";
import { getFilteredListings } from "@/lib/providers/fetchListings";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const maxRentRaw = searchParams.get("maxRent");
  const maxRent = maxRentRaw ? Number(maxRentRaw) : undefined;
  const sortRaw = searchParams.get("sort");
  const sort =
    sortRaw === "rent_asc" || sortRaw === "rent_desc" || sortRaw === "newest"
      ? sortRaw
      : "newest";

  const data = await getFilteredListings({
    q: searchParams.get("q") || undefined,
    city: searchParams.get("city") || undefined,
    propertyType: searchParams.get("propertyType") || undefined,
    tenantPreference: searchParams.get("tenantPreference") || undefined,
    maxRent: maxRent && Number.isFinite(maxRent) ? maxRent : undefined,
    sort,
  });

  return NextResponse.json(data);
}
