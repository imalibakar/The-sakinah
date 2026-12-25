"use client";

import Link from "next/link";
import { Heart, MapPin, BedDouble, Maximize2, Compass, Globe } from "lucide-react";
import type { Listing } from "@/lib/types";
import { formatINR } from "@/lib/format";

interface ListingCardProps {
  listing: Listing;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
}

export default function ListingCard({
  listing,
  isSaved,
  onToggleSave,
}: ListingCardProps) {
  return (
    <article className="listing-card" id={`listing-card-${listing.id}`}>
      <div className="listing-media">
        <Link href={`/listings/${listing.id}`} aria-label={listing.title}>
          <img
            src={listing.imageUrl}
            alt={listing.title}
            className="listing-img"
            loading="lazy"
          />
        </Link>

        <div className="listing-badges">
          <span className="badge badge-light">{listing.propertyType}</span>
          {listing.sourceType === "external_api" ? (
            <span className="badge badge-brand">Live API</span>
          ) : (
            <span className="badge badge-warm">Sample</span>
          )}
        </div>

        <button
          type="button"
          className={`save-btn ${isSaved ? "saved" : ""}`}
          aria-label={isSaved ? "Remove from saved" : "Save listing"}
          aria-pressed={isSaved}
          onClick={() => onToggleSave(listing.id)}
          id={`save-listing-${listing.id}`}
        >
          <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="listing-body">
        <div className="listing-price-row">
          <div className="listing-price">
            {formatINR(listing.rent)} <span>/ month</span>
          </div>
          <span className="listing-type-label">{listing.furnishing}</span>
        </div>

        <Link href={`/listings/${listing.id}`}>
          <h3 className="listing-title">{listing.title}</h3>
        </Link>

        <div className="listing-location">
          <MapPin size={14} style={{ flexShrink: 0, color: "var(--brand)" }} />
          <span>
            {listing.locality}, {listing.city}
          </span>
        </div>

        <div className="listing-meta">
          <span className="meta-item">
            <BedDouble size={14} />
            {listing.bedrooms} {listing.bedrooms === 1 ? "Bed" : "Beds"}
          </span>
          <span className="meta-item">
            <Maximize2 size={13} />
            {listing.areaSqft} sq.ft
          </span>
          <span className="meta-item" title={`Nearest Masjid: ${listing.nearestMasjid}`}>
            <Compass size={13} style={{ color: "var(--accent)" }} />
            {listing.masjidDistance}
          </span>
        </div>

        <div className="listing-footer">
          <span className="tenant-tag">{listing.tenantPreference}</span>
          <span className="source-tag" title={listing.sourceName}>
            <Globe size={12} />
            {listing.sourceType === "external_api" ? "External" : "Demo"}
          </span>
        </div>
      </div>
    </article>
  );
}
