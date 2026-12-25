import { getFilteredListings } from "@/lib/providers/fetchListings";
import ListingExplorer from "@/components/ListingExplorer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await getFilteredListings({ sort: "newest" });
  return <ListingExplorer initialData={initialData} />;
}
