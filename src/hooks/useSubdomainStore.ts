import { useMemo } from "react";

interface SubdomainResult {
  slug: string | null;
  isSubdomain: boolean;
  baseDomain: string;
}

// Configure your parent domain here
// NOTE: We intentionally ignore Lovable preview domains so local previews don't get
// treated as "store subdomains" (which can break routing and cause render loops).
const PARENT_DOMAINS = [
  "growglobal.cloud",
  "localhost", // for local development
];

const PREVIEW_DOMAINS = ["lovable.app", "lovableproject.com"];

export function useSubdomainStore(): SubdomainResult {
  return useMemo(() => {
    const hostname = window.location.hostname;

    // Check if we're on localhost (development)
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return { slug: null, isSubdomain: false, baseDomain: "localhost" };
    }

    // Never treat Lovable preview domains as store subdomains.
    if (PREVIEW_DOMAINS.some((d) => hostname === d || hostname.endsWith(`.${d}`))) {
      return { slug: null, isSubdomain: false, baseDomain: hostname };
    }

    // Check against each parent domain
    for (const parentDomain of PARENT_DOMAINS) {
      if (hostname === parentDomain) {
        // We're on the root domain, no subdomain
        return { slug: null, isSubdomain: false, baseDomain: parentDomain };
      }

      if (hostname.endsWith(`.${parentDomain}`)) {
        // Extract subdomain (store slug)
        const subdomain = hostname.replace(`.${parentDomain}`, "");
        // Ignore www subdomain
        if (subdomain === "www") {
          return { slug: null, isSubdomain: false, baseDomain: parentDomain };
        }
        return { slug: subdomain, isSubdomain: true, baseDomain: parentDomain };
      }
    }

    // Unknown domain - could be custom domain, handle separately
    return { slug: null, isSubdomain: false, baseDomain: hostname };
  }, []);
}

export function getStoreUrl(storeSlug: string, customDomain?: string | null): string {
  // If there's a verified custom domain, use it
  if (customDomain) {
    return `https://${customDomain}`;
  }
  
  // Default to growglobal.cloud subdomain
  return `https://${storeSlug}.growglobal.cloud`;
}

export function getStoreDisplayUrl(storeSlug: string, customDomain?: string | null): string {
  if (customDomain) {
    return customDomain;
  }
  return `${storeSlug}.growglobal.cloud`;
}
