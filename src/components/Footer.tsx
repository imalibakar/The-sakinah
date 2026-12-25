import Link from "next/link";
import { Home } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand-link">
              <span className="brand-mark" aria-hidden="true">
                <Home size={18} strokeWidth={2.2} />
              </span>
              <span className="brand-name">SakinahHomes</span>
            </Link>
            <p className="footer-desc">
              A Muslim-friendly rental &amp; room discovery aggregator built with
              Next.js. Combine live external JSON/API feeds, nearby Masjid
              lookups via OpenStreetMap, and filtered links to Indian property
              portals in one calm interface.
            </p>
          </div>

          <div>
            <div className="footer-heading">Explore</div>
            <div className="footer-links">
              <Link href="/">Browse Listings</Link>
              <Link href="/#nearby-masjids">Nearby Masjids Lookup</Link>
              <Link href="/#external-portals">Search External Portals</Link>
              <Link href="/sources">Connect External API</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading">Data Transparency</div>
            <div className="footer-links">
              <span>No unauthorized scraping of third-party sites.</span>
              <span>Listings labeled &ldquo;Sample&rdquo; are demo entries until an authorized API feed is connected.</span>
              <span>Mosque proximity uses public OpenStreetMap data.</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 SakinahHomes. Built with Next.js, TypeScript &amp; Vanilla CSS.</span>
          <span>Always verify rental terms, owner identity, and locality safety in person.</span>
        </div>
      </div>
    </footer>
  );
}
