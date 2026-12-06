'use server';

import {
  submitFacilityBookingRequest,
  type SfFacilityBookingRequest,
  type SfFacilityBookingResult,
} from '@adwiise/site-features/facility-rentals';
import { getTenantId } from '@/lib/env';
import { getSiteFeatureFlags } from './siteFlags';
import { facilityRentalsBackend, facilityRentalsOptions } from './facilityRentalsBackend';

/** Booking request from the public Facility Rentals form. The tenant always comes from this site's env. */
export async function submitFacilityBookingRequestAction(input: SfFacilityBookingRequest): Promise<SfFacilityBookingResult> {
  if (!(await getSiteFeatureFlags()).facilityRentalsEnabled) {
    return { ok: false, error: 'Facility booking is not available right now.' };
  }
  return submitFacilityBookingRequest(facilityRentalsBackend, getTenantId(), input, facilityRentalsOptions);
}
