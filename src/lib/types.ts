export type PropertyType = "Room" | "PG" | "1BHK" | "2BHK" | "3BHK" | "Studio";

export type TenantPreference =
  | "Family"
  | "Bachelors (Brothers)"
  | "Sisters Only"
  | "Family & Professionals";

export type ListingSourceType = "external_api" | "sample";

export interface Listing {
  id: string;
  title: string;
  city: string;
  locality: string;
  address: string;
  rent: number;
  deposit: number;
  propertyType: PropertyType;
  tenantPreference: TenantPreference;
  furnishing: "Furnished" | "Semi-Furnished" | "Unfurnished";
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  nearestMasjid: string;
  masjidDistance: string;
  halalFoodNearby: boolean;
  availableFrom: string;
  imageUrl: string;
  description: string;
  amenities: string[];
  muslimFriendlyNotes: string[];
  sourceName: string;
  sourceType: ListingSourceType;
  externalUrl?: string;
  contactLabel: string;
}

export interface SearchFilters {
  q?: string;
  city?: string;
  propertyType?: string;
  tenantPreference?: string;
  maxRent?: number;
  sort?: "newest" | "rent_asc" | "rent_desc";
}

export interface ListingsResponse {
  listings: Listing[];
  total: number;
  activeProvider: {
    mode: "external_api" | "sample_fallback" | "sample";
    label: string;
    configuredUrl: boolean;
    fetchedAt: string;
    warning?: string;
  };
  availableCities: string[];
}

export interface NearbyPlace {
  id: string;
  name: string;
  category: "Masjid" | "Halal Dining" | "Islamic School";
  distanceMeters: number;
  address?: string;
  lat: number;
  lon: number;
}

export interface NearbyResponse {
  query: string;
  locationLabel: string;
  mode: "live_osm" | "reference_fallback";
  places: NearbyPlace[];
  note?: string;
}

export interface ExternalPortalLink {
  id: string;
  name: string;
  description: string;
  url: string;
}
