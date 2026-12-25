"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, Database, RefreshCw, Heart, SlidersHorizontal, ArrowRight } from "lucide-react";
import type { ListingsResponse } from "@/lib/types";
import { POPULAR_CITIES } from "@/lib/sample-data";
import ListingCard from "./ListingCard";
import ExternalPortals from "./ExternalPortals";
import NearbyMasjids from "./NearbyMasjids";

interface ListingExplorerProps {
  initialData: ListingsResponse;
}

const PROPERTY_TYPES = ["All", "Room", "PG", "Studio", "1BHK", "2BHK", "3BHK"];
const SAVED_STORAGE_KEY = "sakinah_saved_listings_v1";

export default function ListingExplorer({ initialData }: ListingExplorerProps) {
  const [data, setData] = useState<ListingsResponse>(initialData);
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All");
  const [propertyType, setPropertyType] = useState("All");
  const [tenantPreference, setTenantPreference] = useState("All");
  const [maxRent, setMaxRent] = useState("");
  const [sort, setSort] = useState<"newest" | "rent_asc" | "rent_desc">("newest");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedIds(parsed.map(String));
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const fetchListings = useCallback(
    async (overrides?: {
      q?: string;
      city?: string;
      propertyType?: string;
      tenantPreference?: string;
      maxRent?: string;
      sort?: "newest" | "rent_asc" | "rent_desc";
    }) => {
      const activeQ = overrides?.q ?? query;
      const activeCity = overrides?.city ?? city;
      const activeType = overrides?.propertyType ?? propertyType;
      const activeTenant = overrides?.tenantPreference ?? tenantPreference;
      const activeMaxRent = overrides?.maxRent ?? maxRent;
      const activeSort = overrides?.sort ?? sort;

      const params = new URLSearchParams();
      if (activeQ.trim()) params.set("q", activeQ.trim());
      if (activeCity && activeCity !== "All") params.set("city", activeCity);
      if (activeType && activeType !== "All") params.set("propertyType", activeType);
      if (activeTenant && activeTenant !== "All")
        params.set("tenantPreference", activeTenant);
      if (activeMaxRent) params.set("maxRent", activeMaxRent);
      if (activeSort) params.set("sort", activeSort);

      setLoading(true);
      try {
        const res = await fetch(`/api/listings?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to fetch listings");
        const json = (await res.json()) as ListingsResponse;
        setData(json);
      } catch {
        // Keep current visible data on transient error
      } finally {
        setLoading(false);
      }
    },
    [query, city, propertyType, tenantPreference, maxRent, sort]
  );

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowSavedOnly(false);
    fetchListings();
    const el = document.getElementById("listings-section");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleCitySelect(selectedCity: string) {
    const nextCity = city === selectedCity ? "All" : selectedCity;
    setCity(nextCity);
    setShowSavedOnly(false);
    fetchListings({ city: nextCity });
  }

  function handleTypeSelect(type: string) {
    setPropertyType(type);
    setShowSavedOnly(false);
    fetchListings({ propertyType: type });
  }

  function handleSortChange(nextSort: "newest" | "rent_asc" | "rent_desc") {
    setSort(nextSort);
    fetchListings({ sort: nextSort });
  }

  function resetAllFilters() {
    setQuery("");
    setCity("All");
    setPropertyType("All");
    setTenantPreference("All");
    setMaxRent("");
    setSort("newest");
    setShowSavedOnly(false);
    fetchListings({
      q: "",
      city: "All",
      propertyType: "All",
      tenantPreference: "All",
      maxRent: "",
      sort: "newest",
    });
  }

  const displayedListings = showSavedOnly
    ? data.listings.filter((item) => savedIds.includes(item.id))
    : data.listings;

  const citiesForDropdown = Array.from(
    new Set([...POPULAR_CITIES, ...data.availableCities])
  ).sort((a, b) => a.localeCompare(b));

  const nearbyDefault =
    city && city !== "All" ? `${query ? query + " " : ""}${city}` : query || "Okhla Delhi";

  return (
    <>
      {/* Editorial Hero & Search */}
      <section className="hero">
        <div className="container">
          <div className="hero-frame">
            <img
              src="/images/hero-home.jpg"
              alt="Sunlit modern Indian apartment living room opening onto a green balcony"
              className="hero-image"
            />
            <div className="hero-scrim" aria-hidden="true" />
            <div className="hero-content">
              <h1 className="hero-title">
                Find Muslim-friendly rooms &amp; homes near a Masjid.
              </h1>
              <p className="hero-subtitle">
                Search rentals fetched from connected external API feeds, check
                live nearby Masjids &amp; halal food, and jump straight to live
                Indian property portals from one place.
              </p>

              <form
                onSubmit={handleSearchSubmit}
                className="search-panel"
                role="search"
                aria-label="Search Muslim-friendly rentals"
              >
                <div className="search-field">
                  <label htmlFor="hero-query" className="search-label">
                    Locality or Keyword
                  </label>
                  <input
                    id="hero-query"
                    type="text"
                    className="search-input"
                    placeholder="Okhla, Kurla, Tolichowki, Masjid..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>

                <div className="search-field">
                  <label htmlFor="hero-city" className="search-label">
                    City
                  </label>
                  <select
                    id="hero-city"
                    className="search-select"
                    value={city}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCity(val);
                      fetchListings({ city: val });
                    }}
                  >
                    <option value="All">All Cities</option>
                    {citiesForDropdown.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="search-field">
                  <label htmlFor="hero-tenant" className="search-label">
                    Preferred For
                  </label>
                  <select
                    id="hero-tenant"
                    className="search-select"
                    value={tenantPreference}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTenantPreference(val);
                      fetchListings({ tenantPreference: val });
                    }}
                  >
                    <option value="All">Everyone</option>
                    <option value="family">Family</option>
                    <option value="brothers">Brothers / Bachelors</option>
                    <option value="sisters">Sisters Only</option>
                  </select>
                </div>

                <div className="search-field">
                  <label htmlFor="hero-budget" className="search-label">
                    Max Rent
                  </label>
                  <select
                    id="hero-budget"
                    className="search-select"
                    value={maxRent}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMaxRent(val);
                      fetchListings({ maxRent: val });
                    }}
                  >
                    <option value="">Any Budget</option>
                    <option value="10000">Up to ₹10,000</option>
                    <option value="15000">Up to ₹15,000</option>
                    <option value="20000">Up to ₹20,000</option>
                    <option value="30000">Up to ₹30,000</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary search-submit"
                  id="hero-search-submit"
                >
                  <Search size={17} />
                  Search
                </button>
              </form>

              <div className="city-chips" aria-label="Popular cities">
                <span className="city-chips-label">Popular:</span>
                {POPULAR_CITIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`city-chip ${city === c ? "active" : ""}`}
                    onClick={() => handleCitySelect(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Listings Explorer */}
      <section className="section" id="listings-section">
        <div className="container">
          <div className="source-banner">
            <div className="source-banner-left">
              <div className="source-banner-icon" aria-hidden="true">
                <Database size={18} />
              </div>
              <div>
                <div className="source-banner-title">
                  Active Feed: {data.activeProvider.label}
                </div>
                <div className="source-banner-text">
                  {data.activeProvider.mode === "external_api"
                    ? "Fetching listings live from your configured external API endpoint."
                    : data.activeProvider.warning
                    ? `${data.activeProvider.warning} Showing sample listings as fallback.`
                    : "Showing sample Muslim-friendly Indian listings until you connect an authorized external JSON/REST API feed."}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fetchListings()}
                disabled={loading}
                id="refresh-listings-btn"
              >
                <RefreshCw size={14} />
                {loading ? "Refreshing..." : "Refresh Feed"}
              </button>
              <Link href="/sources" className="btn btn-primary btn-sm">
                Configure API
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="section-header">
            <div>
              <h2 className="section-title">
                {showSavedOnly
                  ? "Saved Homes & Rooms"
                  : city !== "All"
                  ? `Rentals in ${city}`
                  : "Featured Muslim-Friendly Homes"}
              </h2>
              <p className="section-desc">
                Filter by room type, budget, or household preference. Save
                favorites locally while you compare localities.
              </p>
            </div>
          </div>

          <div className="filter-bar">
            <div className="filter-pills" role="tablist" aria-label="Property types">
              {PROPERTY_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={propertyType === type}
                  className={`filter-pill ${propertyType === type ? "active" : ""}`}
                  onClick={() => handleTypeSelect(type)}
                  id={`filter-type-${type.toLowerCase()}`}
                >
                  {type}
                </button>
              ))}
              <button
                type="button"
                className={`filter-pill ${showSavedOnly ? "active" : ""}`}
                onClick={() => setShowSavedOnly((prev) => !prev)}
                id="filter-saved-toggle"
              >
                <Heart
                  size={13}
                  style={{ display: "inline", marginRight: 5, verticalAlign: "-2px" }}
                  fill={showSavedOnly ? "currentColor" : "none"}
                />
                Saved ({savedIds.length})
              </button>
            </div>

            <div className="filter-controls">
              <span className="count-label">
                {displayedListings.length}{" "}
                {displayedListings.length === 1 ? "listing" : "listings"}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <SlidersHorizontal size={14} style={{ color: "var(--ink-muted)" }} />
                <select
                  aria-label="Sort listings"
                  className="select-control"
                  value={sort}
                  onChange={(e) =>
                    handleSortChange(
                      e.target.value as "newest" | "rent_asc" | "rent_desc"
                    )
                  }
                  id="sort-listings-select"
                >
                  <option value="newest">Recommended</option>
                  <option value="rent_asc">Rent: Low to High</option>
                  <option value="rent_desc">Rent: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="listings-grid">
              {[1, 2, 3].map((i) => (
                <div className="skeleton-card" key={i}>
                  <div className="skeleton-block" style={{ aspectRatio: "4 / 3" }} />
                  <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                    <div className="skeleton-block" style={{ height: 22, width: "55%", borderRadius: 6 }} />
                    <div className="skeleton-block" style={{ height: 18, width: "90%", borderRadius: 6 }} />
                    <div className="skeleton-block" style={{ height: 14, width: "65%", borderRadius: 6 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : displayedListings.length === 0 ? (
            <div className="empty-state">
              <h3>
                {showSavedOnly
                  ? "No saved homes yet"
                  : "No matching rentals in this feed"}
              </h3>
              <p>
                {showSavedOnly
                  ? "Click the heart icon on any room or flat to keep it here."
                  : "Try widening your budget or city filter, or search live listings directly on external portals below."}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={resetAllFilters}
                id="reset-filters-btn"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="listings-grid">
              {displayedListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isSaved={savedIds.includes(listing.id)}
                  onToggleSave={toggleSave}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* External Portals Deep Links */}
      <ExternalPortals
        city={city}
        query={query}
        propertyType={propertyType}
      />

      {/* Real Live OpenStreetMap Nearby Masjid Fetch */}
      <NearbyMasjids defaultQuery={nearbyDefault} />

      {/* How External Fetching Works */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">How Data Fetching Works</h2>
              <p className="section-desc">
                Built cleanly so you never have to manually maintain a listing
                database — plug in any authorized feed whenever you&rsquo;re ready.
              </p>
            </div>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-num">01</div>
              <h3 className="step-title">Authorized API &amp; JSON Feeds</h3>
              <p className="step-desc">
                Add any external HTTPS REST API (RapidAPI property provider,
                partner broker JSON feed, or Google Sheet API) inside{" "}
                <code>.env.local</code> and our Next.js server normalizes every
                listing automatically.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">02</div>
              <h3 className="step-title">Live Masjid Proximity Lookup</h3>
              <p className="step-desc">
                Every city or locality search can query public OpenStreetMap
                data via <code>/api/nearby-amenities</code> to show real nearby
                Masjids and halal eateries with calculated distances.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">03</div>
              <h3 className="step-title">Respectful External Links</h3>
              <p className="step-desc">
                Portals like NoBroker, 99acres, MagicBricks, Housing.com &amp;
                OLX block scraping via anti-bot protection, so we generate exact
                filtered search links to open them directly.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
