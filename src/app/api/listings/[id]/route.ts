import { NextResponse } from "next/server";
import { getListingById } from "@/lib/providers/fetchListings";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const data = await getListingById(id);
  if (!data.listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}
