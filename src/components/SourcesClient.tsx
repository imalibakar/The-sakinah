"use client";

import { useState } from "react";
import { Plug, CheckCircle2, AlertCircle, Globe, ArrowUpRight } from "lucide-react";
import type { Listing, ListingsResponse } from "@/lib/types";
import { formatINR } from "@/lib/format";

interface SourcesClientProps {
  activeProvider: ListingsResponse["activeProvider"];
}

interface FeedTestResult {
  sourceName: string;
  url: string;
  count: number;
  sample: Listing[];
}

export default function SourcesClient({ activeProvider }: SourcesClientProps) {
  const [url, setUrl] = useState("");
  const [sourceName, setSourceName] = useState("My Partner Feed");
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FeedTestResult | null>(null);

  async function handleTestFeed(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setTesting(true);
    try {
      const res = await fetch("/api/fetch-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, sourceName }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to fetch external feed.");
      } else {
        setResult(json as FeedTestResult);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error testing feed."
      );
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="sources-layout">
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="panel">
          <h2>Test an External JSON / REST Feed</h2>
          <p>
            Paste any public <strong>HTTPS JSON API endpoint</strong> that returns
            an array of property listings (or an object with <code>listings</code>,{" "}
            <code>results</code>, <code>data</code>, or <code>properties</code>).
            Our server-side proxy validates HTTPS, fetches safely, and previews
            how it maps into SakinahHomes cards.
          </p>

          <form onSubmit={handleTestFeed} className="form-stack">
            <div className="form-group">
              <label htmlFor="feed-source-name">Source Label</label>
              <input
                id="feed-source-name"
                type="text"
                className="text-input"
                style={{ width: "100%" }}
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                placeholder="e.g. Partner Brokers API"
              />
            </div>

            <div className="form-group">
              <label htmlFor="feed-url-input">External HTTPS JSON API URL</label>
              <input
                id="feed-url-input"
                type="url"
                className="text-input"
                style={{ width: "100%" }}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://api.example.com/v1/rentals"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={testing}
              style={{ width: "fit-content" }}
              id="test-feed-submit"
            >
              <Plug size={16} />
              {testing ? "Fetching & Validating..." : "Test Live Fetch"}
            </button>
          </form>

          {error && (
            <div className="alert alert-error">
              <AlertCircle
                size={15}
                style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }}
              />
              {error}
            </div>
          )}

          {result && (
            <div style={{ marginTop: 18 }}>
              <div className="alert alert-success">
                <CheckCircle2
                  size={15}
                  style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }}
                />
                Successfully fetched and normalized{" "}
                <strong>{result.count}</strong>{" "}
                {result.count === 1 ? "listing" : "listings"} from{" "}
                <strong>{result.sourceName}</strong>.
              </div>

              {result.sample.length > 0 && (
                <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                  {result.sample.map((item) => (
                    <div
                      key={item.id}
                      className="nearby-item"
                      style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
                    >
                      <div>
                        <div className="nearby-item-name">{item.title}</div>
                        <div className="nearby-item-meta">
                          {item.locality}, {item.city} · {item.propertyType} ·{" "}
                          {item.tenantPreference}
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>
                          {formatINR(item.rent)}
                        </div>
                        {item.externalUrl && (
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: 12, color: "var(--brand)", display: "inline-flex", alignItems: "center", gap: 3 }}
                          >
                            Source <ArrowUpRight size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="panel">
          <h2>Active Provider Status</h2>
          <p>Current server-side source configuration for this app instance.</p>

          <div className="status-row">
            <span>Mode</span>
            <span
              className={`badge ${
                activeProvider.mode === "external_api"
                  ? "badge-brand"
                  : "badge-warm"
              }`}
            >
              {activeProvider.mode === "external_api"
                ? "Live External API"
                : activeProvider.mode === "sample_fallback"
                ? "Fallback to Sample"
                : "Sample Directory"}
            </span>
          </div>
          <div className="status-row">
            <span>Source Label</span>
            <strong>{activeProvider.label}</strong>
          </div>
          <div className="status-row">
            <span>API URL Env Configured</span>
            <strong>{activeProvider.configuredUrl ? "Yes" : "No"}</strong>
          </div>
          <div className="status-row">
            <span>Masjid Lookup Provider</span>
            <span className="badge badge-brand">
              <Globe size={11} />
              OpenStreetMap
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="panel">
          <h2>Connect Permanently via <code>.env.local</code></h2>
          <p>
            To make SakinahHomes fetch live listings on every visit, create{" "}
            <code>.env.local</code> in the project root and restart the server:
          </p>
          <pre className="code-block">{`EXTERNAL_LISTINGS_API_URL=https://your-api.com/listings
EXTERNAL_LISTINGS_SOURCE_NAME=Partner Homes Feed
# Optional Bearer token or RapidAPI key:
EXTERNAL_LISTINGS_API_KEY=your_api_key_here
# Only required for RapidAPI endpoints:
EXTERNAL_LISTINGS_API_HOST=your-host.p.rapidapi.com`}</pre>
          <p style={{ marginTop: 14, marginBottom: 6 }}>
            Expected minimal JSON item fields:
          </p>
          <pre className="code-block">{`{
  "listings": [
    {
      "id": "ext-101",
      "title": "2BHK Flat near Jamia Masjid",
      "city": "Delhi",
      "locality": "Okhla",
      "rent": 18000,
      "propertyType": "2BHK",
      "tenantPreference": "Family",
      "nearestMasjid": "Masjid Khalilullah",
      "url": "https://source-site.com/listing/101"
    }
  ]
}`}</pre>
        </div>
      </div>
    </div>
  );
}
