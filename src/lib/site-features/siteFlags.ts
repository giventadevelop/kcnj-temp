import 'server-only';
import { auth } from '@clerk/nextjs/server';
import {
  loadSiteFeatureFlags,
  siteFeatureFlagFallback,
  type SiteFeatureFlags,
} from '@adwiise/site-features/site-flags';
import { sfBackend } from './backend';

/**
 * This site's per-tenant feature switches (tenant_settings.facility_rentals_enabled and
 * guest_checkout_enabled), set only by platform super admins in the hub admin. Read fresh on every
 * call (never cached). The old env vars are only a fallback while the backend does not return the
 * fields yet or the lookup fails.
 */
export function getSiteFeatureFlags(): Promise<SiteFeatureFlags> {
  return loadSiteFeatureFlags(
    sfBackend,
    siteFeatureFlagFallback({
      facilityRentals: process.env.NEXT_PUBLIC_FACILITY_RENTALS_ENABLED,
      guestCheckout: process.env.GUEST_CHECKOUT_ENABLED,
    }),
  );
}

/**
 * True when a visitor who is not signed in must sign in first because guest ticket checkout is off
 * for this tenant. Middleware leaves the checkout routes open; they call this instead.
 */
export async function guestCheckoutBlocked(): Promise<boolean> {
  let userId: string | null = null;
  try {
    userId = (await auth())?.userId ?? null;
  } catch {
    userId = null;
  }
  if (userId) return false;
  return !(await getSiteFeatureFlags()).guestCheckoutEnabled;
}
