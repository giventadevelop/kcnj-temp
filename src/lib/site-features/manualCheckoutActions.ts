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
export async function createManualPaymentRequestAction(payload: SfManualPaymentRequestInput): Promise<{ id: number | null }> {
  const dto = { ...payload, tenantId: getTenantId() } as unknown as Omit<ManualPaymentRequestDTO, 'id' | 'createdAt' | 'updatedAt'>;
  const created = await createManualPaymentRequestServer(dto);
  return { id: created?.id ?? null };
}

export async function fetchManualPaymentMethodsAction(): Promise<Array<{ providerName: string; enabled: boolean }>> {
  const methods = await fetchManualPaymentMethodsServer();
  return (methods || []).map(({ providerName, enabled }) => ({ providerName, enabled }));
}

export async function sendManualPaymentConfirmationEmailAction(requestId: number): Promise<{ success: boolean; error?: string }> {
  return sendManualPaymentConfirmationEmailServer(requestId);
}
