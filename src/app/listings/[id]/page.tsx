import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Compass,
  MapPin,
  Utensils,
} from "lucide-react";
import { getListingById } from "@/lib/providers/fetchListings";
import { buildExternalPortalLinks } from "@/lib/portals";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { listing } = await getListingById(id);
  if (!listing) {
    return { title: "Listing Not Found — SakinahHomes" };
  }
  return {
    title: `${listing.title} — ${listing.city} | SakinahHomes`,
    description: `${listing.propertyType} for ${formatINR(listing.rent)}/month in ${listing.locality}, ${listing.city}. Nearest Masjid: ${listing.nearestMasjid} (${listing.masjidDistance}).`,
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { listing, related } = await getListingById(id);

  if (!listing) {
    notFound();
  }

  const portals = buildExternalPortalLinks(
    listing.city,
    listing.locality,
    listing.propertyType
  );

  return (
    <div className="detail-page">
      <div className="container">
        <Link href="/" className="back-link" id="detail-back-link">
          <ArrowLeft size={16} />
          Back to all listings
        </Link>

        <div className="detail-layout">
          <div>
            <div className="detail-image-wrap">
              <img
                src={listing.imageUrl}
                alt={listing.title}
                className="detail-image"
              />
            </div>

            <div className="detail-content">
              <div className="detail-badges">
                <span className="badge badge-brand">{listing.propertyType}</span>
                <span className="badge badge-light">{listing.furnishing}</span>
                <span className="badge badge-warm">
                  {listing.tenantPreference}
                </span>
                <span className="badge badge-light">
                  {listing.sourceType === "external_api"
                    ? "Live External API"
                    : "Sample Directory"}
                </span>
              </div>

              <h1 className="detail-title">{listing.title}</h1>
              <div className="detail-address">
                <MapPin size={16} style={{ color: "var(--brand)" }} />
                <span>{listing.address}</span>
              </div>

              <div className="specs-row">
                <div className="spec-box">
                  <span className="spec-label">Bedrooms</span>
                  <span className="spec-value">{listing.bedrooms}</span>
                </div>
                <div className="spec-box">
                  <span className="spec-label">Bathrooms</span>
                  <span className="spec-value">{listing.bathrooms}</span>
                </div>
                <div className="spec-box">
                  <span className="spec-label">Area</span>
                  <span className="spec-value">{listing.areaSqft} sq.ft</span>
                </div>
                <div className="spec-box">
                  <span className="spec-label">Availability</span>
                  <span className="spec-value">{listing.availableFrom}</span>
                </div>
              </div>

              <div className="detail-section">
                <h2>About This Home</h2>
                <p>{listing.description}</p>
              </div>

              <div className="detail-section">
                <h2>Muslim-Friendly Highlights</h2>
                <div className="amenity-list">
                  <span className="amenity-chip">
                    <Compass size={15} style={{ color: "var(--brand)" }} />
                    {listing.nearestMasjid} ({listing.masjidDistance})
                  </span>
                  {listing.halalFoodNearby && (
                    <span className="amenity-chip">
                      <Utensils size={15} style={{ color: "var(--accent)" }} />
                      Halal Food &amp; Groceries Nearby
                    </span>
                  )}
                  {listing.muslimFriendlyNotes.map((note) => (
                    <span className="amenity-chip" key={note}>
                      <Check size={14} style={{ color: "var(--brand)" }} />
                      {note}
                    </span>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <h2>Amenities</h2>
                <div className="amenity-list">
                  {listing.amenities.map((item) => (
                    <span className="amenity-chip" key={item}>
                      <Check size={14} style={{ color: "var(--brand)" }} />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <aside className="detail-sidebar">
            <div>
              <div className="sidebar-price">
                {formatINR(listing.rent)} <span>/ month</span>
              </div>
              <div className="sidebar-deposit">
                Security Deposit: {formatINR(listing.deposit)}
              </div>
            </div>

            <hr className="sidebar-divider" />

            <div className="sidebar-meta-row">
              <span>Preferred Tenants</span>
              <span>{listing.tenantPreference}</span>
            </div>
            <div className="sidebar-meta-row">
              <span>Nearest Masjid</span>
              <span>{listing.nearestMasjid}</span>
            </div>
            <div className="sidebar-meta-row">
              <span>Masjid Distance</span>
              <span>{listing.masjidDistance}</span>
            </div>
            <div className="sidebar-meta-row">
              <span>Data Source</span>
              <span>{listing.sourceName}</span>
            </div>

            <hr className="sidebar-divider" />

            <div className="sidebar-actions">
              {listing.externalUrl ? (
                <a
                  href={listing.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Open Original Listing
                  <ArrowUpRight size={16} />
                </a>
              ) : (
                <a
                  href={portals[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Search {listing.locality} on {portals[0].name}
                  <ArrowUpRight size={16} />
                </a>
              )}

              <Link href="/#nearby-masjids" className="btn btn-secondary">
                <Compass size={15} />
                Check Nearby Masjids Live
              </Link>
              <Link href="/sources" className="btn btn-ghost">
                Connect Live External API
              </Link>
            </div>

            <div className="sidebar-note">
              {listing.sourceType === "external_api"
                ? "This listing was fetched from your configured external API feed. Always verify ownership, agreement terms, and society rules directly."
                : "This is a sample demonstration entry showing how fetched listings appear once you connect an authorized external JSON/REST API feed in /sources."}
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section style={{ marginTop: 52 }}>
            <h2 className="section-title" style={{ marginBottom: 18 }}>
              More Homes to Explore
            </h2>
            <div className="listings-grid">
              {related.map((item) => (
                <Link
                  href={`/listings/${item.id}`}
                  key={item.id}
                  className="listing-card"
                >
                  <div className="listing-media">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="listing-img"
                    />
                    <div className="listing-badges">
                      <span className="badge badge-light">
                        {item.propertyType}
                      </span>
                    </div>
                  </div>
                  <div className="listing-body">
                    <div className="listing-price">
                      {formatINR(item.rent)} <span>/ month</span>
                    </div>
                    <h3 className="listing-title">{item.title}</h3>
                    <div className="listing-location">
                      <MapPin size={14} style={{ color: "var(--brand)" }} />
                      <span>
                        {item.locality}, {item.city}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
