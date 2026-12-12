import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Security headers for every dynamic response (pages + API).
 * Static assets get their own headers via public/_headers (Workers
 * static assets natively supports that file).
 *
 * Content-Security-Policy: only the directives that cannot break page
 * rendering are enforced (no script-src/style-src — Next.js inline bootstrap
 * scripts and the Cloudflare Web Analytics beacon would need a nonce
 * setup first). What it does enforce: no framing, no <base> hijacking, forms
 * may only post to this site, no plugins, and any http:// sub-resource is
 * upgraded to https://.
 *
 * Strict-Transport-Security matches the zone-level HSTS setting in
 * Cloudflare (1 year, includeSubDomains, no preload) so both layers agree.
 */
const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Content-Security-Policy":
    "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
};

/** Private areas: never indexed or cached by search engines. */
function isPrivatePath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/");
}

/** Scheme the visitor actually used, as reported by Cloudflare's edge. */
function visitorScheme(request: NextRequest): string | null {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim().toLowerCase();
  const visitor = request.headers.get("cf-visitor");
  if (visitor) {
    try {
      return String(JSON.parse(visitor).scheme || "").toLowerCase() || null;
    } catch {
      return null;
    }
  }
  return null;
}

export function middleware(request: NextRequest) {
  // Plain-HTTP visits to the production domain go to HTTPS. Only the public
  // hostnames are matched, so local development and internal requests are
  // unaffected.
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  if (visitorScheme(request) === "http" && (host === "zuronix.com" || host.endsWith(".zuronix.com"))) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.host = host;
    url.port = "";
    const status = request.method === "GET" || request.method === "HEAD" ? 301 : 308;
    return NextResponse.redirect(url, status);
  }

  const response = NextResponse.next();
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value);
  }
  if (isPrivatePath(request.nextUrl.pathname)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return response;
}

export const config = {
  // Skip the immutable build assets and public images — the asset layer
  // serves them without the Worker, and public/_headers covers them.
  matcher: ["/((?!_next/static|_next/image|images|favicon.ico).*)"],
};
