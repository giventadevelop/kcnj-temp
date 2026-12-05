import 'server-only';
import type { FacilityRentalsAdapter } from '@adwiise/site-features/facility-rentals';
import { facilityRentalsBackend } from './facilityRentalsBackend';
import { submitFacilityBookingRequestAction } from './facilityRentalsActions';

/** Connects the shared Facility Rentals page (@adwiise/site-features) to this site's backend. */
export const facilityRentalsAdapter: FacilityRentalsAdapter = {
  ...facilityRentalsBackend,
  submitBookingRequest: submitFacilityBookingRequestAction,
};

export { facilityRentalsOptions } from './facilityRentalsBackend';
