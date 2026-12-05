import 'server-only';
import { auth, currentUser } from '@clerk/nextjs/server';
import type {
  EventRegistrationAdapter,
  EventRegistrationSuccessAdapter,
  SfRegistrationRecord,
} from '@adwiise/site-features/event-registration';
import { fetchWithJwtRetry } from '@/lib/proxyHandler';
import { getApiBaseUrl, getTenantId } from '@/lib/env';
import { registerForEventAction, uploadRegistrationAttachmentAction } from './eventRegistrationActions';

function apiBase(): string {
  const base = getApiBaseUrl();
  if (!base) throw new Error('API_BASE_URL not configured');
  return base;
}

async function getJson(path: string): Promise<any> {
  const res = await fetchWithJwtRetry(`${apiBase()}${path}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

async function loadEvent(eventId: string) {
  const res = await fetchWithJwtRetry(`${apiBase()}/api/event-details/${eventId}`, { cache: 'no-store' });
  if (!res.ok) return { status: res.status };
  return { status: res.status, event: await res.json() };
}

/** Flyer first, else the newest public image of the event. */
async function loadFlyerUrl(eventId: string): Promise<string | null> {
  const data = await getJson(
    `/api/event-medias?eventId.equals=${eventId}&isEventManagementOfficialDocument.equals=false&sort=updatedAt,desc`,
  );
  const media: any[] = Array.isArray(data) ? data : data ? [data] : [];
  const flyer = media.find((m) => m?.eventFlyer && m?.fileUrl) ?? media.find((m) => m?.fileUrl);
  return flyer?.fileUrl ?? null;
}

/** The signed-in visitor's profile (or Clerk details), used to pre-fill the form. */
async function loadPrefill() {
  const { userId } = await auth();
  if (!userId) return null;
  const [profile, user] = await Promise.all([
    getJson(`/api/user-profiles/by-user/${userId}?tenantId.equals=${encodeURIComponent(getTenantId())}`).catch(() => null),
    currentUser().catch(() => null),
  ]);
  return {
    firstName: profile?.firstName || user?.firstName || '',
    lastName: profile?.lastName || user?.lastName || '',
    email: profile?.email || user?.primaryEmailAddress?.emailAddress || '',
    phone: profile?.phone || user?.phoneNumbers?.[0]?.phoneNumber || '',
    attendeeId: profile?.id ?? null,
  };
}

async function loadRegistration(attendeeId: string): Promise<SfRegistrationRecord | null> {
  if (!/^\d+$/.test(attendeeId)) return null;
  const attendee = await getJson(`/api/event-attendees/${attendeeId}`);
  if (!attendee || (attendee.tenantId && attendee.tenantId !== getTenantId())) return null;
  const tenant = encodeURIComponent(getTenantId());
  const [guests, attachments] = await Promise.all([
    getJson(`/api/event-attendee-guests?primaryAttendeeId.equals=${attendeeId}&tenantId.equals=${tenant}`).catch(() => null),
    getJson(`/api/event-attendee-attachments?attendeeId.equals=${attendeeId}&tenantId.equals=${tenant}&sort=createdAt,desc`).catch(() => null),
  ]);
  return {
    attendee,
    guests: Array.isArray(guests) ? guests : [],
    attachments: Array.isArray(attachments) ? attachments : [],
  };
}

/** Connects the shared event registration (@adwiise/site-features) to this site's backend. */
export const eventRegistrationAdapter: EventRegistrationAdapter = {
  loadEvent,
  loadFlyerUrl,
  loadPrefill,
  register: registerForEventAction,
  uploadAttachment: uploadRegistrationAttachmentAction,
};

export const eventRegistrationSuccessAdapter: EventRegistrationSuccessAdapter = {
  loadEvent,
  loadFlyerUrl,
  loadRegistration,
};
