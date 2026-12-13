import { notFound } from 'next/navigation';
import { FacilityRentalsPage } from '@adwiise/site-features/facility-rentals';
import SiteFeaturesUI from '@/components/site-features/SiteFeaturesUI';
import { getTenantId } from '@/lib/env';
import { getSiteFeatureFlags } from '@/lib/site-features/siteFlags';
import {
  facilityRentalsAdapter,
  facilityRentalsOptions,
  loadFacilityAlbumMedia,
  loadFacilityAmenityCatalog,
  loadFacilityAvailability,
  loadFacilityManualPaymentMethods,
  loadFacilityRentalsHeroImageUrl,
} from '@/lib/site-features/facilityRentalsAdapter';
import '@adwiise/site-features/styles.css';
import '@/styles/site-features-theme.css';
import '@/styles/facility-rentals-theme.css';

export const dynamic = 'force-dynamic';

export default async function FacilitiesPage() {
  const flags = await getSiteFeatureFlags();
  if (!flags.facilityRentalsEnabled) {
    notFound();
  }

  const tenantId = getTenantId();

  async function loadAvailability(spaceId: number, from: string, to: string) {
    'use server';
    return loadFacilityAvailability(spaceId, from, to);
  }

  async function loadManualPaymentMethods(spaceId: number) {
    'use server';
    return loadFacilityManualPaymentMethods(spaceId);
  }

  async function loadAlbumMedia(albumId: number) {
    'use server';
    return loadFacilityAlbumMedia(albumId);
  }

  const [amenityCatalog, facilityRentalsHeroImageUrl] = await Promise.all([
    loadFacilityAmenityCatalog(),
    loadFacilityRentalsHeroImageUrl(),
  ]);

  return (
    <div
      className="hub-facility-rentals min-h-screen w-full max-w-none overflow-x-visible pb-6 sm:pb-10"
      style={{
        background:
          'radial-gradient(ellipse at top left, rgba(37, 99, 235, 0.12), transparent 48%), radial-gradient(ellipse at top right, rgba(249, 115, 22, 0.1), transparent 42%), radial-gradient(ellipse at bottom right, rgba(34, 197, 94, 0.1), transparent 45%), linear-gradient(180deg, #eff6ff 0%, #f8fafc 45%, #ecfdf5 100%)',
      }}
    >
      <SiteFeaturesUI>
        <FacilityRentalsPage
          tenantId={tenantId}
          adapter={facilityRentalsAdapter}
          loadAvailability={loadAvailability}
          options={{
            ...facilityRentalsOptions,
            facilityRentalsHeroImageUrl,
            manualCheckoutPath: '/facilities/manual-checkout',
            loadManualPaymentMethods,
            loadAlbumMedia,
            amenityCatalog,
          }}
        />
      </SiteFeaturesUI>
    </div>
  );
}
