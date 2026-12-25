import { SAMPLE_LISTINGS } from "../sample-data";
import type {
  Listing,
  ListingsResponse,
  PropertyType,
  SearchFilters,
  TenantPreference,
} from "../types";

const FALLBACK_IMAGES = [
  "/images/apt-living-1.jpg",
  "/images/room-single-1.jpg",
  "/images/apt-family-2.jpg",
  "/images/pg-shared-1.jpg",
  "/images/studio-flat-1.jpg",
];

function normalizePropertyType(raw: unknown): PropertyType {
  const s = String(raw || "").toLowerCase();
  if (s.includes("pg") || s.includes("hostel") || s.includes("sharing")) return "PG";
  if (s.includes("studio") || s.includes("1rk")) return "Studio";
  if (s.includes("3bhk") || s.includes("3 bhk") || s.includes("3br")) return "3BHK";
  if (s.includes("2bhk") || s.includes("2 bhk") || s.includes("2br")) return "2BHK";
  if (s.includes("1bhk") || s.includes("1 bhk") || s.includes("1br")) return "1BHK";
  return "Room";
}

function normalizeTenant(raw: unknown): TenantPreference {
  const s = String(raw || "").toLowerCase();
  if (s.includes("sister") || s.includes("female") || s.includes("women") || s.includes("girl")) {
    return "Sisters Only";
  }
  if (s.includes("bachelor") || s.includes("brother") || s.includes("male") || s.includes("boy")) {
    return "Bachelors (Brothers)";
  }
  if (s.includes("professional") || s.includes("couple") || s.includes("any")) {
    return "Family & Professionals";
  }
  return "Family";
}

function normalizeImageUrl(raw: unknown, idx: number): string {
  if (typeof raw === "string" && (raw.startsWith("https://") || raw.startsWith("/images/"))) {
    return raw;
  }
  return FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
}

export function normalizeExternalRecords(
  payload: unknown,
  sourceLabel: string
): Listing[] {
  const arrayCandidate = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object"
    ? ((payload as Record<string, unknown>).listings ??
        (payload as Record<string, unknown>).results ??
        (payload as Record<string, unknown>).data ??
        (payload as Record<string, unknown>).properties ??
        [])
    : [];

  if (!Array.isArray(arrayCandidate)) return [];

  return arrayCandidate
    .slice(0, 100)
    .map((item, idx): Listing | null => {
      if (!item || typeof item !== "object") return null;
      const rec = item as Record<string, unknown>;
      const title = String(rec.title ?? rec.name ?? rec.headline ?? "").trim();
      const city = String(rec.city ?? rec.location ?? "India").trim();
      if (!title) return null;

      const rentRaw = Number(rec.rent ?? rec.price ?? rec.monthlyRent ?? 0);
      const rent = Number.isFinite(rentRaw) && rentRaw > 0 ? Math.round(rentRaw) : 10000;
      const depositRaw = Number(rec.deposit ?? rent * 2);
      const deposit = Number.isFinite(depositRaw) && depositRaw >= 0 ? Math.round(depositRaw) : rent * 2;
      const bedroomsRaw = Number(rec.bedrooms ?? rec.bhk ?? 1);
      const bedrooms = Number.isFinite(bedroomsRaw) && bedroomsRaw > 0 ? Math.round(bedroomsRaw) : 1;
      const bathroomsRaw = Number(rec.bathrooms ?? 1);
      const bathrooms = Number.isFinite(bathroomsRaw) && bathroomsRaw > 0 ? Math.round(bathroomsRaw) : 1;
      const areaRaw = Number(rec.areaSqft ?? rec.area ?? rec.sqft ?? 450);
      const areaSqft = Number.isFinite(areaRaw) && areaRaw > 0 ? Math.round(areaRaw) : 450;

      const extUrl =
        typeof rec.externalUrl === "string" && rec.externalUrl.startsWith("https://")
          ? rec.externalUrl
          : typeof rec.url === "string" && rec.url.startsWith("https://")
          ? rec.url
          : undefined;

      const amenities = Array.isArray(rec.amenities)
        ? rec.amenities.map((a) => String(a)).filter(Boolean).slice(0, 12)
        : ["Contact Source for Amenities"];

      const notes = Array.isArray(rec.muslimFriendlyNotes)
        ? rec.muslimFriendlyNotes.map((n) => String(n)).filter(Boolean).slice(0, 6)
        : ["Fetched from external listing feed — verify details directly with owner."];

      return {
        id: String(rec.id ?? `ext-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, "-"),
        title,
        city,
        locality: String(rec.locality ?? rec.neighborhood ?? rec.areaName ?? city).trim(),
        address: String(rec.address ?? `${rec.locality ?? city}, ${city}`).trim(),
        rent,
        deposit,
        propertyType: normalizePropertyType(rec.propertyType ?? rec.type ?? title),
        tenantPreference: normalizeTenant(rec.tenantPreference ?? rec.tenant ?? rec.preferredTenant),
        furnishing:
          rec.furnishing === "Furnished" ||
          rec.furnishing === "Semi-Furnished" ||
          rec.furnishing === "Unfurnished"
            ? rec.furnishing
            : "Semi-Furnished",
        bedrooms,
        bathrooms,
        areaSqft,
        nearestMasjid: String(rec.nearestMasjid ?? rec.masjid ?? "Check Nearby Masjids tool").trim(),
        masjidDistance: String(rec.masjidDistance ?? "Verify on map").trim(),
        halalFoodNearby: Boolean(rec.halalFoodNearby ?? true),
        availableFrom: String(rec.availableFrom ?? "Available Now").trim(),
        imageUrl: normalizeImageUrl(rec.imageUrl ?? rec.image ?? rec.thumbnail, idx),
        description: String(
          rec.description ??
            `Rental listing fetched from ${sourceLabel}. Please confirm tenant terms, rent, and Masjid proximity directly with the source.`
        ).trim(),
        amenities,
        muslimFriendlyNotes: notes,
        sourceName: String(rec.sourceName ?? sourceLabel).trim(),
        sourceType: "external_api",
        externalUrl: extUrl,
        contactLabel: extUrl ? "Open Original Listing" : "View Source Details",
      };
    })
    .filter((item): item is Listing => item !== null);
}

export async function fetchAllListingsRaw(): Promise<{
  listings: Listing[];
  activeProvider: ListingsResponse["activeProvider"];
}> {
  const apiUrl = process.env.EXTERNAL_LISTINGS_API_URL?.trim();
  const apiKey = process.env.EXTERNAL_LISTINGS_API_KEY?.trim();
  const apiHost = process.env.EXTERNAL_LISTINGS_API_HOST?.trim();
  const sourceLabel = process.env.EXTERNAL_LISTINGS_SOURCE_NAME?.trim() || "External API Feed";
  const fetchedAt = new Date().toISOString();

  if (apiUrl && apiUrl.startsWith("https://")) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const headers: Record<string, string> = {
        Accept: "application/json",
      };
      if (apiKey) {
        if (apiHost) {
          headers["X-RapidAPI-Key"] = apiKey;
          headers["X-RapidAPI-Host"] = apiHost;
        } else {
          headers["Authorization"] = `Bearer ${apiKey}`;
        }
      }

      const res = await fetch(apiUrl, {
        headers,
        signal: controller.signal,
        next: { revalidate: 300 },
      });

      if (!res.ok) {
        throw new Error(`External API responded with HTTP ${res.status}`);
      }

      const json = await res.json();
      const normalized = normalizeExternalRecords(json, sourceLabel);
      if (normalized.length > 0) {
        return {
          listings: normalized,
          activeProvider: {
            mode: "external_api",
            label: `${sourceLabel} (Live)`,
            configuredUrl: true,
            fetchedAt,
          },
        };
      }

      return {
        listings: SAMPLE_LISTINGS,
        activeProvider: {
          mode: "sample_fallback",
          label: "Sample Directory (External feed returned 0 valid items)",
          configuredUrl: true,
          fetchedAt,
          warning: "Your configured API returned no recognizable listings array.",
        },
      };
    } catch (err) {
      return {
        listings: SAMPLE_LISTINGS,
        activeProvider: {
          mode: "sample_fallback",
          label: "Sample Directory (External API unavailable)",
          configuredUrl: true,
          fetchedAt,
          warning:
            err instanceof Error
              ? err.message
              : "Could not reach external API endpoint.",
        },
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    listings: SAMPLE_LISTINGS,
    activeProvider: {
      mode: "sample",
      label: "Sample Directory (Ready to connect external API)",
      configuredUrl: false,
      fetchedAt,
    },
  };
}

export async function getFilteredListings(
  filters: SearchFilters = {}
): Promise<ListingsResponse> {
  const { listings, activeProvider } = await fetchAllListingsRaw();

  const availableCities = Array.from(
    new Set(listings.map((item) => item.city))
  ).sort((a, b) => a.localeCompare(b));

  const q = filters.q?.trim().toLowerCase() || "";
  const city = filters.city?.trim().toLowerCase() || "";
  const type = filters.propertyType?.trim().toLowerCase() || "";
  const tenant = filters.tenantPreference?.trim().toLowerCase() || "";
  const maxRent =
    typeof filters.maxRent === "number" && filters.maxRent > 0
      ? filters.maxRent
      : undefined;

  let filtered = listings.filter((item) => {
    if (city && city !== "all" && item.city.toLowerCase() !== city) {
      return false;
    }
    if (type && type !== "all" && item.propertyType.toLowerCase() !== type) {
      return false;
    }
    if (
      tenant &&
      tenant !== "all" &&
      !item.tenantPreference.toLowerCase().includes(tenant)
    ) {
      return false;
    }
    if (maxRent !== undefined && item.rent > maxRent) {
      return false;
    }
    if (q) {
      const haystack = [
        item.title,
        item.city,
        item.locality,
        item.address,
        item.nearestMasjid,
        item.propertyType,
        item.tenantPreference,
        item.description,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  if (filters.sort === "rent_asc") {
    filtered = [...filtered].sort((a, b) => a.rent - b.rent);
  } else if (filters.sort === "rent_desc") {
    filtered = [...filtered].sort((a, b) => b.rent - a.rent);
  }

  return {
    listings: filtered,
    total: filtered.length,
    activeProvider,
    availableCities,
  };
}

export async function getListingById(id: string): Promise<{
  listing: Listing | null;
  related: Listing[];
  activeProvider: ListingsResponse["activeProvider"];
}> {
  const { listings, activeProvider } = await fetchAllListingsRaw();
  const listing = listings.find((item) => item.id === id) || null;
  const related = listing
    ? listings
        .filter((item) => item.id !== listing.id)
        .sort((a, b) => Number(b.city === listing.city) - Number(a.city === listing.city))
        .slice(0, 3)
    : [];

  return { listing, related, activeProvider };
}
