import { NextRequest, NextResponse } from "next/server";
import { normalizeExternalRecords } from "@/lib/providers/fetchListings";

export const dynamic = "force-dynamic";

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      url?: string;
      sourceName?: string;
    };

    const rawUrl = body.url?.trim() || "";
    const sourceName = body.sourceName?.trim() || "Custom JSON Feed";

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return NextResponse.json(
        { error: "Please enter a valid full HTTPS URL (e.g. https://example.com/listings.json)." },
        { status: 400 }
      );
    }

    if (parsed.protocol !== "https:") {
      return NextResponse.json(
        { error: "Only HTTPS external URLs are permitted for security." },
        { status: 400 }
      );
    }

    if (isBlockedHostname(parsed.hostname)) {
      return NextResponse.json(
        { error: "Private, loopback, or local network hosts are not allowed." },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(parsed.toString(), {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json(
        { error: `External endpoint returned HTTP ${res.status}.` },
        { status: 502 }
      );
    }

    const text = await res.text();
    if (text.length > 1_000_000) {
      return NextResponse.json(
        { error: "Feed response exceeded the 1 MB safety limit." },
        { status: 413 }
      );
    }

    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          error:
            "That URL did not return valid JSON. Most consumer listing pages return HTML and block scraping — use an official JSON/REST API feed URL.",
        },
        { status: 422 }
      );
    }

    const normalized = normalizeExternalRecords(json, sourceName);
    return NextResponse.json({
      sourceName,
      url: parsed.toString(),
      count: normalized.length,
      sample: normalized.slice(0, 6),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to fetch feed: ${err.message}`
            : "Failed to fetch external feed.",
      },
      { status: 502 }
    );
  }
}
