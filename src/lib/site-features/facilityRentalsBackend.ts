import 'server-only';
import type {
  FacilityRentalsOptions,
  SfFacilityAlbumMedia,
  SfFacilityAmenityCatalog,
  SfFacilityAvailabilityInterval,
  SfFacilityBooking,
  SfFacilityBookingCreate,
  SfFacilityManualPaymentMethodOption,
  SfFacilityRatePlan,
  SfFacilitySpace,
} from '@adwiise/site-features/facility-rentals';
import { fetchWithJwtRetry } from '@/lib/proxyHandler';
import { getApiBaseUrl, getTenantId } from '@/lib/env';

/**
 * Options for the public Facility Rentals page on this satellite.
 * Package brand hero is shown (hideHero omitted) so the page matches the hub preview.
 */
export const facilityRentalsOptions: FacilityRentalsOptions = {
  showPhoneField: true,
  requirePhoneField: true,
  showOrganizationField: true,
  requireRatePlan: false,
  title: 'Facility Rentals',
  intro: 'Browse halls and spaces and send a booking request.',
};

function apiBase(): string {
  const base = getApiBaseUrl();
  if (!base) throw new Error('API_BASE_URL not configured');
  return base;
}

function siteTenant(tenantId?: string | null): string {
  const id = (tenantId || getTenantId() || '').trim();
  if (!id) throw new Error('Facility rentals: tenantId is required');
  return id;
}

function asList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object' && Array.isArray((data as { content?: unknown }).content)) {
    return (data as { content: T[] }).content;
  }
  return [];
}

async function getList<T extends { tenantId?: string }>(
  path: string,
  params: Record<string, string>,
  tenantId: string,
): Promise<T[]> {
  const id = siteTenant(tenantId);
  const qs = new URLSearchParams({ ...params, 'tenantId.equals': id });
  const res = await fetchWithJwtRetry(`${apiBase()}${path}?${qs.toString()}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return asList<T>(await res.json()).filter((row) => !row.tenantId || row.tenantId === id);
}

export const facilityRentalsBackend = {
  listPublicSpaces: (tenantId: string) =>
    getList<SfFacilitySpace>(
      '/api/facility-spaces',
      { 'isPublic.equals': 'true', 'isActive.equals': 'true', sort: 'sortOrder,asc', size: '100' },
      tenantId,
    ),

  listActiveRatePlans: (tenantId: string) =>
    getList<SfFacilityRatePlan>(
      '/api/facility-rate-plans',
      { 'isActive.equals': 'true', size: '200' },
      tenantId,
    ),

  async createBookingRequest(tenantId: string, payload: SfFacilityBookingCreate): Promise<SfFacilityBooking> {
    const id = siteTenant(tenantId);
    const now = new Date().toISOString();
    const body = {
      ...payload,
      id: null,
      tenantId: id,
      status: 'REQUESTED',
      createdAt: now,
      updatedAt: now,
    };
    const res = await fetchWithJwtRetry(`${apiBase()}/api/facility-bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error((await res.text()) || `Failed to create booking: ${res.status}`);
    return (await res.json()) as SfFacilityBooking;
  },

  /** Busy windows (bookings + blackouts) for the public availability calendar. */
  async listSpaceAvailability(
    tenantId: string,
    spaceId: number,
    from: string,
    to: string,
  ): Promise<SfFacilityAvailabilityInterval[]> {
    const id = siteTenant(tenantId);
    if (!Number.isFinite(spaceId) || spaceId <= 0) return [];
    const params = new URLSearchParams({ from, to });
    const res = await fetchWithJwtRetry(
      `${apiBase()}/api/facility-spaces/${spaceId}/availability?${params.toString()}`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
        cache: 'no-store',
      },
    );
    if (!res.ok) throw new Error((await res.text()) || `Failed to load availability: ${res.status}`);
    return asList<SfFacilityAvailabilityInterval>(await res.json());
  },

  async listAmenityCatalog(tenantId: string): Promise<SfFacilityAmenityCatalog[]> {
    const id = siteTenant(tenantId);
    try {
      const qs = new URLSearchParams({ tenantId: id });
      const res = await fetchWithJwtRetry(`${apiBase()}/api/facility-amenity-catalogs?${qs.toString()}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
        cache: 'no-store',
      });
      if (!res.ok) return [];
      return asList<SfFacilityAmenityCatalog>(await res.json());
    } catch (error) {
      console.error('[facilityRentals] amenity catalog failed', id, error);
      return [];
    }
  },

  async listAlbumMedia(tenantId: string, albumId: number): Promise<SfFacilityAlbumMedia[]> {
    const id = siteTenant(tenantId);
    if (!Number.isFinite(albumId) || albumId <= 0) return [];
    try {
      const params = new URLSearchParams({
        'albumId.equals': String(albumId),
        'isPublic.equals': 'true',
        sort: 'displayOrder,asc',
        size: '50',
        'tenantId.equals': id,
      });
      const res = await fetchWithJwtRetry(`${apiBase()}/api/event-medias?${params.toString()}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
        cache: 'no-store',
      });
      if (!res.ok) return [];
      return asList<{ id?: number; fileUrl?: string | null; title?: string | null; altText?: string | null }>(
        await res.json(),
      )
        .filter((m) => !!m.fileUrl)
        .map((m) => ({
          id: m.id,
          fileUrl: m.fileUrl!,
          title: m.title,
          altText: m.altText,
        }));
    } catch (error) {
      console.error('[facilityRentals] album media failed', id, albumId, error);
      return [];
    }
  },

  async listManualPaymentMethodsCheckout(
    tenantId: string,
    spaceId: number,
  ): Promise<SfFacilityManualPaymentMethodOption[]> {
    const id = siteTenant(tenantId);
    if (!Number.isFinite(spaceId) || spaceId <= 0) return [];
    try {
      const res = await fetchWithJwtRetry(
        `${apiBase()}/api/facility-manual-payment-methods/space/${spaceId}/checkout`,
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
          cache: 'no-store',
        },
      );
      if (res.status === 404) return [];
      if (!res.ok) return [];
      return asList<{
        paymentMethodType?: string;
        payeeName?: string | null;
        paymentHandle?: string | null;
        instructions?: string | null;
        isEnabled?: boolean | null;
      }>(await res.json())
        .filter((m) => m.isEnabled !== false && !!m.paymentMethodType)
        .map((m) => ({
          paymentMethodType: m.paymentMethodType!,
          payeeName: m.payeeName,
          paymentHandle: m.paymentHandle,
          instructions: m.instructions,
          isEnabled: m.isEnabled,
        }));
    } catch (error) {
      console.error('[facilityRentals] MP methods failed', id, spaceId, error);
      return [];
    }
  },

  async getSpaceById(tenantId: string, spaceId: number): Promise<SfFacilitySpace | null> {
    const id = siteTenant(tenantId);
    if (!Number.isFinite(spaceId) || spaceId <= 0) return null;
    const res = await fetchWithJwtRetry(`${apiBase()}/api/facility-spaces/${spaceId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as SfFacilitySpace;
  },

  async getBookingById(tenantId: string, bookingId: number): Promise<SfFacilityBooking | null> {
    const id = siteTenant(tenantId);
    if (!Number.isFinite(bookingId) || bookingId <= 0) return null;
    const res = await fetchWithJwtRetry(`${apiBase()}/api/facility-bookings/${bookingId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as SfFacilityBooking;
  },

  async createManualPaymentRequest(
    tenantId: string,
    payload: {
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
    },
  ): Promise<{ id?: number } | null> {
    const id = siteTenant(tenantId);
    const now = new Date().toISOString();
    const body = {
      id: null,
      tenantId: id,
      facilitySpaceId: payload.facilitySpaceId,
      facilityBookingId: payload.facilityBookingId ?? null,
      amountDue: payload.amountDue,
      paymentMethodType: payload.paymentMethodType,
      manualPaymentMethodType: payload.paymentMethodType,
      paymentHandle: payload.paymentHandle,
      paymentInstructions: payload.paymentInstructions,
      buyerNotes: payload.buyerNotes,
      requesterEmail: payload.requesterEmail,
      requesterName: payload.requesterName,
      requesterPhone: payload.requesterPhone,
      status: 'REQUESTED',
      createdAt: now,
      updatedAt: now,
    };
    const res = await fetchWithJwtRetry(`${apiBase()}/api/facility-manual-payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error((await res.text()) || `Failed to create manual payment: ${res.status}`);
    return (await res.json()) as { id?: number };
  },

  /** Campus banner URL from tenant_settings (same field the hub uses). */
  async getFacilityRentalsHeroImageUrl(tenantId?: string | null): Promise<string | null> {
    const id = siteTenant(tenantId);
    try {
      const qs = new URLSearchParams({ 'tenantId.equals': id, size: '1' });
      const res = await fetchWithJwtRetry(`${apiBase()}/api/tenant-settings?${qs.toString()}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'X-Tenant-ID': id },
        cache: 'no-store',
      });
      if (!res.ok) return null;
      const rows = asList<{ tenantId?: string; facilityRentalsHeroImageUrl?: string | null }>(
        await res.json(),
      );
      const row = rows.find((r) => (r.tenantId ?? '').trim() === id) ?? rows[0];
      return row?.facilityRentalsHeroImageUrl?.trim() || null;
    } catch (error) {
      console.error('[facilityRentals] hero image lookup failed', id, error);
      return null;
    }
  },
};
