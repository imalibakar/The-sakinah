"use client";

import { ArrowUpRight } from "lucide-react";
import { buildExternalPortalLinks } from "@/lib/portals";

interface ExternalPortalsProps {
  city: string;
  query: string;
  propertyType: string;
}

export default function ExternalPortals({
  city,
  query,
  propertyType,
}: ExternalPortalsProps) {
  const activeCity = city && city !== "All" ? city : "Delhi";
  const portals = buildExternalPortalLinks(activeCity, query, propertyType);

  return (
    <section className="section" id="external-portals">
      <div className="container">
        <div className="portals-surface">
          <div className="section-header" style={{ marginBottom: 4 }}>
            <div>
              <h2 className="section-title">
                Search Live Listings on Other Websites
              </h2>
              <p className="section-desc">
                Major Indian rental platforms block automated scraping, so we
                generate direct filtered search links for{" "}
                <strong>{activeCity}</strong>
                {query ? ` — "${query}"` : ""} so you can jump straight to live
                owner &amp; broker listings in one click.
              </p>
            </div>
          </div>

          <div className="portals-grid">
            {portals.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="portal-card"
                id={`portal-link-${portal.id}`}
              >
                <div className="portal-name">
                  <span>{portal.name}</span>
                  <ArrowUpRight size={16} style={{ color: "var(--brand)" }} />
                </div>
                <span className="portal-note">{portal.description}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
