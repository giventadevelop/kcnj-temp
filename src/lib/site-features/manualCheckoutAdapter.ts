import 'server-only';
import type { ManualCheckoutAdapter, ManualPaymentSuccessAdapter } from '@adwiise/site-features/manual-checkout';
import { fetchWithJwtRetry } from '@/lib/proxyHandler';
import { getApiBaseUrl } from '@/lib/env';
import { getCheckoutData } from '@/app/events/[id]/checkout/CheckoutServerData';
import { fetchManualPaymentRequestServer } from '@/app/events/[id]/manual-checkout/success/ApiServerActions';
import {
  createManualPaymentRequestAction,
  fetchManualPaymentMethodsAction,
  sendManualPaymentConfirmationEmailAction,
} from './manualCheckoutActions';

/** Connects the shared manual checkout (@adwiise/site-features) to this site's backend. */
export const manualCheckoutAdapter: ManualCheckoutAdapter = {
  async loadEvent(eventId) {
    const apiBase = getApiBaseUrl();
    if (!apiBase) throw new Error('API_BASE_URL not configured');
    const res = await fetchWithJwtRetry(`${apiBase}/api/event-details/${eventId}`, { cache: 'no-store' });
    if (!res.ok) return { status: res.status };
    return { status: res.status, event: await res.json() };
  },
  loadCheckoutData: (eventId) => getCheckoutData(eventId),
  fetchPaymentMethods: fetchManualPaymentMethodsAction,
  // Methods this event accepts, with pay-to details. Empty when the event and tenant configure none.
  async loadEventPaymentMethods(eventId) {
    const apiBase = getApiBaseUrl();
    if (!apiBase) throw new Error('API_BASE_URL not configured');
    const res = await fetchWithJwtRetry(`${apiBase}/api/event-manual-payment-methods/event/${eventId}/checkout`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Failed to load event payment methods: ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  },
  createPaymentRequest: createManualPaymentRequestAction,
};

export const manualPaymentSuccessAdapter: ManualPaymentSuccessAdapter = {
  fetchPaymentRequest: fetchManualPaymentRequestServer,
  sendConfirmationEmail: sendManualPaymentConfirmationEmailAction,
};
