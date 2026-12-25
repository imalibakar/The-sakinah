"use client";

import { useState, useEffect, useCallback } from "react";
import { Compass, MapPin, Search, Utensils } from "lucide-react";
import type { NearbyResponse } from "@/lib/types";

interface NearbyMasjidsProps {
  defaultQuery?: string;
}

export default function NearbyMasjids({
  defaultQuery = "Okhla Delhi",
}: NearbyMasjidsProps) {
  const [query, setQuery] = useState(defaultQuery);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<NearbyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runLookup = useCallback(async (searchTerm: string) => {
    const clean = searchTerm.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/nearby-amenities?q=${encodeURIComponent(clean)}`
      );
      if (!res.ok) {
        throw new Error("Could not fetch nearby places right now.");
      }
      const json = (await res.json()) as NearbyResponse;
      setData(json);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch nearby Masjids."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setQuery(defaultQuery);
    runLookup(defaultQuery);
  }, [defaultQuery, runLookup]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runLookup(query);
  }

  return (
    <section className="section" id="nearby-masjids">
      <div className="container">
        <div className="nearby-surface">
          <div className="section-header" style={{ marginBottom: 4 }}>
            <div>
              <h2 className="section-title">
                Live Nearby Masjids &amp; Halal Spots
              </h2>
              <p className="section-desc">
                Fetched directly from OpenStreetMap (Nominatim &amp; Overpass
                API) — enter any Indian locality or city to check mosque
                proximity and halal dining before choosing a room.
              </p>
            </div>
            {data && (
              <span
                className={`badge ${
                  data.mode === "live_osm" ? "badge-brand" : "badge-warm"
                }`}
              >
                {data.mode === "live_osm"
                  ? "Live OpenStreetMap Data"
                  : "Reference Landmarks"}
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="nearby-form">
            <input
              type="text"
              className="text-input"
              placeholder="e.g. Okhla Delhi, Tolichowki Hyderabad, Kurla Mumbai..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search locality for nearby Masjids"
              id="nearby-masjid-input"
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              id="nearby-masjid-submit"
            >
              <Search size={16} />
              {loading ? "Searching..." : "Fetch Nearby"}
            </button>
          </form>

          {error && <div className="alert alert-error">{error}</div>}

          {data && (
            <>
              <div className="nearby-status">
                Showing results near <strong>{data.locationLabel}</strong>
                {data.note ? ` — ${data.note}` : ""}
              </div>

              <div className="nearby-grid">
                {data.places.map((place) => (
                  <div className="nearby-item" key={place.id}>
                    <div className="nearby-item-head">
                      <span className="nearby-item-name">{place.name}</span>
                      <span
                        className={`badge ${
                          place.category === "Masjid"
                            ? "badge-brand"
                            : "badge-warm"
                        }`}
                      >
                        {place.category === "Masjid" ? (
                          <Compass size={11} />
                        ) : (
                          <Utensils size={11} />
                        )}
                        {place.category}
                      </span>
                    </div>
                    <div className="nearby-item-meta">
                      <MapPin
                        size={12}
                        style={{
                          display: "inline",
                          marginRight: 4,
                          verticalAlign: "-2px",
                        }}
                      />
                      {place.distanceMeters < 1000
                        ? `${place.distanceMeters} m away`
                        : `${(place.distanceMeters / 1000).toFixed(1)} km away`}
                      {place.address ? ` · ${place.address}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
