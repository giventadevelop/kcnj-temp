'use server';

import type { SfManualPaymentRequestInput } from '@adwiise/site-features/manual-checkout';
import { createManualPaymentRequestServer, fetchManualPaymentMethodsServer } from '@/app/admin/manual-payments/ApiServerActions';
import { sendManualPaymentConfirmationEmailServer } from '@/app/events/[id]/manual-checkout/success/ApiServerActions';
import { getTenantId } from '@/lib/env';
import type { ManualPaymentRequestDTO } from '@/types';

/**
 * Server actions the shared manual checkout calls from the browser. They wrap this site's
 * existing backend calls; the tenant always comes from this site's env, never the browser.
 */
export async function createManualPaymentRequestAction(
  payload: SfManualPaymentRequestInput
): Promise<{ id: number | null; error?: string }> {
  // Return the reason instead of throwing: a thrown server action reaches the browser in
  // production as a generic framework error, so the buyer would never see why it failed.
  try {
    const dto = { ...payload, tenantId: getTenantId() } as unknown as Omit<ManualPaymentRequestDTO, 'id' | 'createdAt' | 'updatedAt'>;
    const created = await createManualPaymentRequestServer(dto);
    return { id: created?.id ?? null };
  } catch (err) {
    console.error('[manual-checkout] Could not create the payment request:', err);
    return { id: null, error: buyerMessage(err) };
  }
}

/** Backend errors carry a key like "error.insufficientInventory" in message and the readable text in title/detail. */
function buyerMessage(err: unknown): string {
  const e = err as { message?: unknown; errorData?: { title?: unknown; detail?: unknown } } | null;
  const message = typeof e?.message === 'string' ? e.message : '';
  if (message && !message.startsWith('error.')) return message;
  const detail = e?.errorData?.detail;
  const title = e?.errorData?.title;
  if (typeof detail === 'string' && detail) return detail;
  if (typeof title === 'string' && title) return title;
  return 'We could not submit your payment request. Please try again, or contact the organizer if it keeps failing.';
}

export async function fetchManualPaymentMethodsAction(): Promise<Array<{ providerName: string; enabled: boolean }>> {
  const methods = await fetchManualPaymentMethodsServer();
  return (methods || []).map(({ providerName, enabled }) => ({ providerName, enabled }));
}

export async function sendManualPaymentConfirmationEmailAction(requestId: number): Promise<{ success: boolean; error?: string }> {
  return sendManualPaymentConfirmationEmailServer(requestId);
}
