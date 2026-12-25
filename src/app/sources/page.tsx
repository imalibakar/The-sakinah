import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { fetchAllListingsRaw } from "@/lib/providers/fetchListings";
import SourcesClient from "@/components/SourcesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Data Sources & Live API Tester — SakinahHomes",
  description:
    "Connect any authorized external REST or JSON rental listings feed to SakinahHomes and test live fetching safely.",
};

export default async function SourcesPage() {
  const { activeProvider } = await fetchAllListingsRaw();

  return (
    <div className="sources-page">
      <div className="container">
        <Link href="/" className="back-link">
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <h1 className="section-title" style={{ fontSize: 32 }}>
          Data Sources &amp; External API Connection
        </h1>
        <p className="section-desc" style={{ maxWidth: 720 }}>
          Connect SakinahHomes to any authorized third-party real estate API,
          partner broker JSON feed, or RapidAPI listing provider. We never
          scrape protected sites directly — instead, our pluggable provider
          layer fetches structured JSON securely on the server.
        </p>

        <SourcesClient activeProvider={activeProvider} />
      </div>
    </div>
  );
}
