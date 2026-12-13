'use server';

import {
  submitFacilityBookingRequest,
  type SfFacilityBookingRequest,
  type SfFacilityBookingResult,
  type SfFacilityManualPaymentMethodOption,
  type SfFacilitySpace,
  type SfFacilityBooking,
} from '@adwiise/site-features/facility-rentals';
import { getTenantId } from '@/lib/env';
import { getSiteFeatureFlags } from './siteFlags';
import { facilityRentalsBackend, facilityRentalsOptions } from './facilityRentalsBackend';

/**
 * Public booking request. Tenant comes from this site's environment, not the browser.
 * When the visitor chose an offline method, also creates the facility MP (service emails on create).
 */
/** @deprecated Prefer submitFacilityBookingAction — kept for any older imports. */
export async function submitFacilityBookingRequestAction(
  input: SfFacilityBookingRequest,
): Promise<SfFacilityBookingResult> {
  return submitFacilityBookingAction(input);
}

export async function submitFacilityBookingAction(
  input: SfFacilityBookingRequest,
): Promise<SfFacilityBookingResult> {
  if (!(await getSiteFeatureFlags()).facilityRentalsEnabled) {
    return { ok: false, error: 'Facility booking is not available right now.' };
  }
  const tenantId = getTenantId();
  const result = await submitFacilityBookingRequest(
    facilityRentalsBackend,
    tenantId,
    input,
    facilityRentalsOptions,
  );
  if (!result.ok || result.bookingId == null) return result;

  const methodType = (input.manualPaymentMethodType || '').trim();
  if (!methodType) return result;

  try {
    const [booking, methods] = await Promise.all([
      facilityRentalsBackend.getBookingById(tenantId, result.bookingId),
      facilityRentalsBackend.listManualPaymentMethodsCheckout(tenantId, Number(input.facilitySpaceId)),
    ]);
    const selected = methods.find((m) => m.paymentMethodType === methodType);
    if (!selected) {
      console.warn('[facilityRentals] MP method not found after booking', methodType, result.bookingId);
      return result;
    }
    const amountDue =
      booking?.depositAmount != null && Number.isFinite(Number(booking.depositAmount))
        ? Number(booking.depositAmount)
        : 0;
    const created = await facilityRentalsBackend.createManualPaymentRequest(tenantId, {
      facilitySpaceId: Number(input.facilitySpaceId),
      facilityBookingId: result.bookingId,
      amountDue,
      paymentMethodType: selected.paymentMethodType,
      paymentHandle: selected.paymentHandle || undefined,
      paymentInstructions: selected.instructions || undefined,
      requesterEmail: booking?.requesterEmail || input.requesterEmail || undefined,
      requesterName: booking?.requesterName || input.requesterName || undefined,
      requesterPhone: booking?.requesterPhone || input.requesterPhone || undefined,
    });
    if (created?.id != null) {
      return { ...result, manualPaymentCreated: true };
    }
  } catch (mpErr) {
    console.warn('[facilityRentals] MP create after booking failed', result.bookingId, mpErr);
  }
  return result;
}

/** Load space for the facility manual-checkout page. */
export async function fetchFacilitySpaceForCheckoutAction(
  spaceId: number,
): Promise<SfFacilitySpace | null> {
  try {
    return await facilityRentalsBackend.getSpaceById(getTenantId(), spaceId);
  } catch (error) {
    console.error('[facilityRentals] space for checkout failed', spaceId, error);
    return null;
  }
}

/** Load booking for the facility manual-checkout page. */
export async function fetchFacilityBookingForCheckoutAction(
  bookingId: number,
): Promise<SfFacilityBooking | null> {
  try {
    return await facilityRentalsBackend.getBookingById(getTenantId(), bookingId);
  } catch (error) {
    console.error('[facilityRentals] booking for checkout failed', bookingId, error);
    return null;
  }
}

/** Enabled offline methods for manual checkout. */
export async function fetchFacilityManualMethodsForCheckoutAction(
  spaceId: number,
): Promise<SfFacilityManualPaymentMethodOption[]> {
  try {
    return await facilityRentalsBackend.listManualPaymentMethodsCheckout(getTenantId(), spaceId);
  } catch (error) {
    console.error('[facilityRentals] methods for checkout failed', spaceId, error);
    return [];
  }
}

/** Create a facility manual payment request from the checkout form. */
export async function createFacilityManualPaymentCheckoutAction(input: {
  facilitySpaceId: number;
  facilityBookingId?: number | null;
  amountDue: number;
  paymentMethodType: string;
  paymentHandle?: string;
  paymentInstructions?: string;
  buyerNotes?: string;
  requesterEmail?: string;
  requesterName?: string;
  requesterPhone?: string;
}): Promise<{ ok: true; id?: number } | { ok: false; error: string }> {
  try {
    const created = await facilityRentalsBackend.createManualPaymentRequest(getTenantId(), input);
    return { ok: true, id: created?.id };
  } catch (error) {
    console.error('[facilityRentals] create MP checkout failed', error);
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
