import { NextRequest, NextResponse } from "next/server";
import type { NearbyPlace, NearbyResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const FALLBACK_LANDMARKS: Record<string, NearbyPlace[]> = {
  delhi: [
    { id: "fb-d1", name: "Masjid Khalilullah (Batla House)", category: "Masjid", distanceMeters: 250, address: "Okhla, New Delhi", lat: 28.5672, lon: 77.2839 },
    { id: "fb-d2", name: "Jamia Masjid (Jamia Millia Islamia)", category: "Masjid", distanceMeters: 650, address: "Jamia Nagar, New Delhi", lat: 28.5618, lon: 77.2804 },
    { id: "fb-d3", name: "Al-Noor Family Dining", category: "Halal Dining", distanceMeters: 380, address: "Main Road, Okhla", lat: 28.565, lon: 77.282 },
  ],
  mumbai: [
    { id: "fb-m1", name: "Qadri Masjid", category: "Masjid", distanceMeters: 180, address: "Kurla West, Mumbai", lat: 19.0728, lon: 72.8781 },
    { id: "fb-m2", name: "Markaz Masjid Kausa", category: "Masjid", distanceMeters: 220, address: "Mumbra, Thane", lat: 19.1755, lon: 73.0235 },
    { id: "fb-m3", name: "Noorani Halal Kitchen", category: "Halal Dining", distanceMeters: 420, address: "Kurla West, Mumbai", lat: 19.071, lon: 72.879 },
  ],
  hyderabad: [
    { id: "fb-h1", name: "Masjid-e-Azeemia", category: "Masjid", distanceMeters: 320, address: "Tolichowki, Hyderabad", lat: 17.3982, lon: 78.4146 },
    { id: "fb-h2", name: "Masjid-e-Qutb Shahi", category: "Masjid", distanceMeters: 850, address: "Tolichowki, Hyderabad", lat: 17.395, lon: 78.41 },
    { id: "fb-h3", name: "Shah Ghouse Cafe & Halal Dining", category: "Halal Dining", distanceMeters: 520, address: "Tolichowki, Hyderabad", lat: 17.399, lon: 78.416 },
  ],
  bengaluru: [
    { id: "fb-b1", name: "Masjid-e-Khadria", category: "Masjid", distanceMeters: 400, address: "Millers Road / Shivajinagar", lat: 12.9918, lon: 77.5993 },
    { id: "fb-b2", name: "Jumma Masjid (Oph / Russell Market)", category: "Masjid", distanceMeters: 600, address: "Shivajinagar, Bengaluru", lat: 12.9854, lon: 77.6052 },
    { id: "fb-b3", name: "Empire / Local Halal Eateries", category: "Halal Dining", distanceMeters: 350, address: "Shivajinagar, Bengaluru", lat: 12.986, lon: 77.604 },
  ],
};

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function getFallbackForQuery(query: string): NearbyResponse {
  const qLower = query.toLowerCase();
  const key =
    Object.keys(FALLBACK_LANDMARKS).find((city) => qLower.includes(city)) || "delhi";
  return {
    query,
    locationLabel: query,
    mode: "reference_fallback",
    places: FALLBACK_LANDMARKS[key],
    note: "Live OpenStreetMap lookup was unavailable or rate-limited right now, so sample neighborhood landmarks are shown.",
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawQuery = (searchParams.get("q") || "Okhla Delhi").trim().slice(0, 100);

  if (!rawQuery) {
    return NextResponse.json({ error: "Missing search query" }, { status: 400 });
  }

  try {
    const geoController = new AbortController();
    const geoTimer = setTimeout(() => geoController.abort(), 5000);
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(
      `${rawQuery}, India`
    )}`;

    const geoRes = await fetch(nominatimUrl, {
      headers: {
        "User-Agent": "SakinahHomesDemo/1.0 (Muslim-friendly rental finder)",
      },
      signal: geoController.signal,
    });
    clearTimeout(geoTimer);

    if (!geoRes.ok) {
      return NextResponse.json(getFallbackForQuery(rawQuery));
    }

    const geoData = (await geoRes.json()) as Array<{
      lat: string;
      lon: string;
      display_name: string;
    }>;

    if (!Array.isArray(geoData) || geoData.length === 0) {
      return NextResponse.json(getFallbackForQuery(rawQuery));
    }

    const lat = Number(geoData[0].lat);
    const lon = Number(geoData[0].lon);
    const locationLabel = geoData[0].display_name.split(",").slice(0, 3).join(",").trim();

    const overpassQuery = `
      [out:json][timeout:8];
      (
        node["amenity"="place_of_worship"]["religion"="muslim"](around:2500,${lat},${lon});
        way["amenity"="place_of_worship"]["religion"="muslim"](around:2500,${lat},${lon});
        node["diet:halal"="yes"](around:2500,${lat},${lon});
      );
      out center 18;
    `;

    const osmController = new AbortController();
    const osmTimer = setTimeout(() => osmController.abort(), 7000);
    const osmRes = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "SakinahHomesDemo/1.0",
      },
      body: `data=${encodeURIComponent(overpassQuery)}`,
      signal: osmController.signal,
    });
    clearTimeout(osmTimer);

    if (!osmRes.ok) {
      return NextResponse.json(getFallbackForQuery(rawQuery));
    }

    const osmJson = (await osmRes.json()) as {
      elements?: Array<{
        id: number;
        type: string;
        lat?: number;
        lon?: number;
        center?: { lat: number; lon: number };
        tags?: Record<string, string>;
      }>;
    };

    const places: NearbyPlace[] = (osmJson.elements || [])
      .map((el): NearbyPlace | null => {
        const pLat = el.lat ?? el.center?.lat;
        const pLon = el.lon ?? el.center?.lon;
        if (typeof pLat !== "number" || typeof pLon !== "number") return null;

        const tags = el.tags || {};
        const isHalal = tags["diet:halal"] === "yes";
        const name =
          tags.name ||
          tags["name:en"] ||
          (isHalal ? "Halal Restaurant" : "Local Masjid");
        const addrParts = [tags["addr:street"], tags["addr:suburb"], tags["addr:city"]]
          .filter(Boolean)
          .join(", ");

        return {
          id: `${el.type}-${el.id}`,
          name,
          category: isHalal ? "Halal Dining" : "Masjid",
          distanceMeters: haversineMeters(lat, lon, pLat, pLon),
          address: addrParts || locationLabel,
          lat: pLat,
          lon: pLon,
        };
      })
      .filter((p): p is NearbyPlace => p !== null)
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .slice(0, 9);

    if (places.length === 0) {
      return NextResponse.json(getFallbackForQuery(rawQuery));
    }

    return NextResponse.json({
      query: rawQuery,
      locationLabel,
      mode: "live_osm",
      places,
    } satisfies NearbyResponse);
  } catch {
    return NextResponse.json(getFallbackForQuery(rawQuery));
  }
}
