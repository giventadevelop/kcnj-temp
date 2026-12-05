import type { Metadata } from 'next';
import { FacilityRentalsPage } from '@adwiise/site-features/facility-rentals';
import { getTenantId } from '@/lib/env';
import { facilityRentalsAdapter, facilityRentalsOptions } from '@/lib/site-features/facilityRentalsAdapter';

export const metadata: Metadata = {
  title: 'Facility Rentals',
  description: 'Browse our halls and spaces and send a booking request.',
};

export const dynamic = 'force-dynamic';

export default function Page() {
  return (
    <FacilityRentalsPage
      tenantId={getTenantId()}
      adapter={facilityRentalsAdapter}
      options={{ ...facilityRentalsOptions, hideHero: true }}
    />
  );
}
