import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import FacilityManualCheckoutClient from './FacilityManualCheckoutClient';
import { getSiteFeatureFlags } from '@/lib/site-features/siteFlags';
import '@adwiise/site-features/styles.css';
import '@/styles/facility-rentals-theme.css';

export const dynamic = 'force-dynamic';

export default async function FacilityManualCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ spaceId?: string; bookingId?: string }> | { spaceId?: string; bookingId?: string };
}) {
  const flags = await getSiteFeatureFlags();
  if (!flags.facilityRentalsEnabled) {
    notFound();
  }

  const sp = await searchParams;
  const spaceId = Number(sp.spaceId);
  const bookingId = sp.bookingId ? Number(sp.bookingId) : null;

  if (!Number.isFinite(spaceId) || spaceId <= 0) {
    return (
      <div className="hub-facility-rentals min-h-screen bg-gray-50 py-10">
        <div className="max-w-3xl mx-auto px-4">
          <p className="text-gray-700">
            Missing space. Open this page from a booking confirmation link that includes{' '}
            <code>spaceId</code>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="hub-facility-rentals min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4">
        <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
          <FacilityManualCheckoutClient
            spaceId={spaceId}
            bookingId={bookingId && Number.isFinite(bookingId) ? bookingId : null}
            backHref="/facilities"
          />
        </Suspense>
      </div>
    </div>
  );
}
