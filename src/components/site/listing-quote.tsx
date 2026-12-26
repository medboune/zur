"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, type ComponentProps } from "react";

/**
 * While a listing page is open it publishes its own quote link (built from
 * the listing's data by listingQuoteHref) so that the site-wide quote buttons
 * in the header and footer request pricing for that listing. The link is
 * keyed to the listing's path and cleared when the page unmounts, so it never
 * carries over to another page.
 */
type Target = { path: string; href: string } | null;

let target: Target = null;
const listeners = new Set<() => void>();

function setTarget(next: Target) {
  target = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Rendered by the listing page; outputs nothing. */
export function ListingQuoteTarget({ path, href }: { path: string; href: string }) {
  useEffect(() => {
    setTarget({ path, href });
    return () => {
      if (target?.path === path) setTarget(null);
    };
  }, [path, href]);
  return null;
}

/** The current listing's quote link, or `fallback` on any other page. */
export function useListingQuoteHref(fallback: string): string {
  const pathname = usePathname();
  const current = useSyncExternalStore(
    subscribe,
    () => target,
    () => null
  );
  return current && current.path === pathname ? current.href : fallback;
}

/** A quote link that points at the open listing when there is one. */
export function ListingQuoteLink({
  fallback = "/request-equipment",
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { fallback?: string }) {
  const href = useListingQuoteHref(fallback);
  return <Link {...props} href={href} />;
}
