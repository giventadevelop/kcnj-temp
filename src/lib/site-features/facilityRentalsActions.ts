'use server';

import {
  submitFacilityBookingRequest,
  type SfFacilityBookingRequest,
  type SfFacilityBookingResult,
} from '@adwiise/site-features/facility-rentals';
import { getTenantId } from '@/lib/env';
import { facilityRentalsBackend, facilityRentalsOptions } from './facilityRentalsBackend';

/** Booking request from the public Facility Rentals form. The tenant always comes from this site's env. */
export async function submitFacilityBookingRequestAction(input: SfFacilityBookingRequest): Promise<SfFacilityBookingResult> {
  return submitFacilityBookingRequest(facilityRentalsBackend, getTenantId(), input, facilityRentalsOptions);
}
