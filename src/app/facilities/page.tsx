import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FacilityRentalsPage } from '@adwiise/site-features/facility-rentals';
import { getTenantId } from '@/lib/env';
import { getSiteFeatureFlags } from '@/lib/site-features/siteFlags';
import { facilityRentalsAdapter, facilityRentalsOptions } from '@/lib/site-features/facilityRentalsAdapter';

export const metadata: Metadata = {
  title: 'Facility Rentals',
  description: 'Browse our halls and spaces and send a booking request.',
};

export const dynamic = 'force-dynamic';

export default async function Page() {
  // Super admin switch tenant_settings.facility_rentals_enabled.
  if (!(await getSiteFeatureFlags()).facilityRentalsEnabled) notFound();
  return (
    <FacilityRentalsPage
      tenantId={getTenantId()}
      adapter={facilityRentalsAdapter}
      options={{ ...facilityRentalsOptions, hideHero: true }}
    />
  );
}
