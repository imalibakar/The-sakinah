import type { ExternalPortalLink } from "./types";

function slugifyCity(city: string): string {
  return city
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export function buildExternalPortalLinks(
  city?: string,
  query?: string,
  propertyType?: string
): ExternalPortalLink[] {
  const cleanCity = (city || "Delhi").trim();
  const citySlug = slugifyCity(cleanCity) || "delhi";
  const keywordParts = [query?.trim(), propertyType && propertyType !== "All" ? propertyType : ""]
    .filter(Boolean)
    .join(" ");
  const encodedQuery = encodeURIComponent(
    `${keywordParts ? keywordParts + " " : ""}Muslim friendly rent ${cleanCity}`.trim()
  );
  const simpleQuery = encodeURIComponent(
    `${keywordParts ? keywordParts + " " : ""}${cleanCity}`.trim()
  );

  return [
    {
      id: "nobroker",
      name: "NoBroker",
      description: `Broker-free flats & rooms in ${cleanCity}`,
      url: `https://www.nobroker.in/property/rent/${citySlug}/${encodeURIComponent(
        query?.trim() || cleanCity
      )}`,
    },
    {
      id: "99acres",
      name: "99acres",
      description: `Verified apartments & family homes`,
      url: `https://www.99acres.com/property-for-rent-in-${citySlug}-ffid`,
    },
    {
      id: "magicbricks",
      name: "MagicBricks",
      description: `Direct rental listings in ${cleanCity}`,
      url: `https://www.magicbricks.com/property-for-rent/residential-real-estate?cityName=${encodeURIComponent(
        cleanCity
      )}`,
    },
    {
      id: "housing",
      name: "Housing.com",
      description: `Modern PGs, 1BHK & 2BHK rentals`,
      url: `https://housing.com/rent/search-${citySlug}?q=${simpleQuery}`,
    },
    {
      id: "olx",
      name: "OLX India",
      description: `Search rooms posted by local owners`,
      url: `https://www.olx.in/items/q-${encodeURIComponent(
        `${query?.trim() || "room rent"} ${cleanCity}`
      )}`,
    },
    {
      id: "google",
      name: "Web Search",
      description: `Find community posts & Masjid-area flats`,
      url: `https://www.google.com/search?q=${encodedQuery}`,
    },
  ].slice(0, 5);
}
