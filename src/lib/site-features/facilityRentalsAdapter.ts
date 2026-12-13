import 'server-only';
import type {
  FacilityRentalsAdapter,
  SfFacilityAlbumMedia,
  SfFacilityAmenityCatalog,
  SfFacilityAvailabilityInterval,
  SfFacilityManualPaymentMethodOption,
} from '@adwiise/site-features/facility-rentals';
import { getTenantId } from '@/lib/env';
import { submitFacilityBookingAction } from './facilityRentalsActions';
import { facilityRentalsBackend, facilityRentalsOptions } from './facilityRentalsBackend';

export { facilityRentalsOptions };

export const facilityRentalsAdapter: FacilityRentalsAdapter = {
  listPublicSpaces: facilityRentalsBackend.listPublicSpaces,
  listActiveRatePlans: facilityRentalsBackend.listActiveRatePlans,
  createBookingRequest: facilityRentalsBackend.createBookingRequest,
  submitBookingRequest: submitFacilityBookingAction,
};

/** Month availability for the public calendar. Never throws to the client. */
export async function loadFacilityAvailability(
  spaceId: number,
  from: string,
  to: string,
): Promise<SfFacilityAvailabilityInterval[]> {
  const tenantId = getTenantId();
  try {
    return await facilityRentalsBackend.listSpaceAvailability(tenantId, spaceId, from, to);
  } catch (error) {
    console.error('[facilityRentals] availability failed', tenantId, spaceId, error);
    return [];
  }
}

/** Public album strip for a selected space. Never throws. */
export async function loadFacilityAlbumMedia(albumId: number): Promise<SfFacilityAlbumMedia[]> {
  const tenantId = getTenantId();
  try {
    return await facilityRentalsBackend.listAlbumMedia(tenantId, albumId);
  } catch (error) {
    console.error('[facilityRentals] album media failed', tenantId, albumId, error);
    return [];
  }
}

/** Amenity labels for space chips. Never throws. */
export async function loadFacilityAmenityCatalog(): Promise<SfFacilityAmenityCatalog[]> {
  const tenantId = getTenantId();
  try {
    return await facilityRentalsBackend.listAmenityCatalog(tenantId);
  } catch (error) {
    console.error('[facilityRentals] amenity catalog failed', tenantId, error);
    return [];
  }
}

/** Enabled offline payment methods for the booking form. Never throws. */
export async function loadFacilityManualPaymentMethods(
  spaceId: number,
): Promise<SfFacilityManualPaymentMethodOption[]> {
  const tenantId = getTenantId();
  try {
    return await facilityRentalsBackend.listManualPaymentMethodsCheckout(tenantId, spaceId);
  } catch (error) {
    console.error('[facilityRentals] MP methods failed', tenantId, spaceId, error);
    return [];
  }
}

/** Campus banner from tenant_settings.facilityRentalsHeroImageUrl. */
export async function loadFacilityRentalsHeroImageUrl(): Promise<string | null> {
  return facilityRentalsBackend.getFacilityRentalsHeroImageUrl(getTenantId());
}
