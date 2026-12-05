import 'server-only';
import type {
  FacilityRentalsOptions,
  SfFacilityBooking,
  SfFacilityBookingCreate,
  SfFacilityRatePlan,
  SfFacilitySpace,
} from '@adwiise/site-features/facility-rentals';
import { fetchWithJwtRetry } from '@/lib/proxyHandler';
import { getApiBaseUrl } from '@/lib/env';

/** This site's Facility Rentals options (the page and the server action use the same ones). */
export const facilityRentalsOptions: FacilityRentalsOptions = {
  showPhoneField: true,
  showOrganizationField: true,
  requireRatePlan: false,
};

function apiBase(): string {
  const base = getApiBaseUrl();
  if (!base) throw new Error('API_BASE_URL not configured');
  return base;
}

function asList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object' && Array.isArray((data as { content?: unknown }).content)) {
    return (data as { content: T[] }).content;
  }
  return [];
}

async function getList<T>(path: string, params: Record<string, string>, tenantId: string): Promise<T[]> {
  const qs = new URLSearchParams({ ...params, 'tenantId.equals': tenantId });
  const res = await fetchWithJwtRetry(`${apiBase()}${path}?${qs.toString()}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': tenantId },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return asList<T>(await res.json());
}

/**
 * Backend I/O for @adwiise/site-features/facility-rentals. The tenant passed in is always this
 * site's own (getTenantId()); lists are filtered by it and the booking is created under it.
 */
export const facilityRentalsBackend = {
  listPublicSpaces: (tenantId: string) =>
    getList<SfFacilitySpace>(
      '/api/facility-spaces',
      { 'isPublic.equals': 'true', 'isActive.equals': 'true', sort: 'sortOrder,asc', size: '100' },
      tenantId,
    ),

  listActiveRatePlans: (tenantId: string) =>
    getList<SfFacilityRatePlan>('/api/facility-rate-plans', { 'isActive.equals': 'true', size: '200' }, tenantId),

  async createBookingRequest(tenantId: string, payload: SfFacilityBookingCreate): Promise<SfFacilityBooking> {
    const res = await fetchWithJwtRetry(`${apiBase()}/api/facility-bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': tenantId },
      body: JSON.stringify({ ...payload, tenantId, status: 'REQUESTED' }),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error((await res.text()) || `Failed to create booking: ${res.status}`);
    return (await res.json()) as SfFacilityBooking;
  },
};
