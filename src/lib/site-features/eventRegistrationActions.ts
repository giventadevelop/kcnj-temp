'use server';

import type { SfRegisterResult, SfRegistrationInput } from '@adwiise/site-features/event-registration';
import { fetchWithJwtRetry } from '@/lib/proxyHandler';
import { getApiBaseUrl, getTenantId } from '@/lib/env';

const DUPLICATE = 'ux_event_attendee__event_attendee';

function apiBase(): string {
  const base = getApiBaseUrl();
  if (!base) throw new Error('API_BASE_URL not configured');
  return base;
}

const clean = (value?: string | null) => (value ?? '').trim();

/** Saves the attendee and guests for the shared registration page. The tenant always comes from this site's env. */
export async function registerForEventAction(input: SfRegistrationInput): Promise<SfRegisterResult> {
  const tenantId = getTenantId();
  const now = new Date().toISOString();
  const firstName = clean(input.firstName);
  const lastName = clean(input.lastName);
  const email = clean(input.email);
  if (!firstName || !lastName || !email) return { ok: false, error: 'First name, last name and email are required.' };

  try {
    const res = await fetchWithJwtRetry(`${apiBase()}/api/event-attendees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenantId,
        eventId: input.eventId,
        firstName,
        lastName,
        email,
        phone: clean(input.phone) || undefined,
        notes: clean(input.notes) || undefined,
        attendeeId: input.attendeeId ?? undefined,
        registrationStatus: input.registrationStatus || 'REGISTERED',
        registrationDate: now,
        createdAt: now,
        updatedAt: now,
      }),
      cache: 'no-store',
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      if (text.includes(DUPLICATE) || (text.includes('duplicate key') && text.includes('event_attendee'))) {
        return { ok: false, error: 'You have already registered for this event.' };
      }
      console.error('[eventRegistration] attendee save failed', res.status, text.slice(0, 500));
      return { ok: false, error: 'Failed to register attendee. Please try again.' };
    }
    const saved = await res.json();

    for (const guest of input.guests ?? []) {
      if (!clean(guest.firstName) && !clean(guest.lastName)) continue;
      const guestRes = await fetchWithJwtRetry(`${apiBase()}/api/event-attendee-guests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId,
          firstName: clean(guest.firstName),
          lastName: clean(guest.lastName),
          ageGroup: guest.ageGroup || undefined,
          email: clean(guest.email) || undefined,
          phone: clean(guest.phone) || undefined,
          createdAt: now,
          updatedAt: now,
          primaryAttendee: {
            id: saved.id,
            registrationStatus: saved.registrationStatus,
            registrationDate: saved.registrationDate,
            createdAt: saved.createdAt,
            updatedAt: saved.updatedAt,
          },
        }),
        cache: 'no-store',
      });
      if (!guestRes.ok) {
        console.error('[eventRegistration] guest save failed', guestRes.status, (await guestRes.text().catch(() => '')).slice(0, 500));
        return { ok: false, error: 'Your registration was saved, but a guest could not be added. Please contact the organizer.' };
      }
    }
    return { ok: true, attendeeId: saved.id };
  } catch (error) {
    console.error('[eventRegistration] register failed', error);
    return { ok: false, error: 'Failed to register attendee. Please try again.' };
  }
}

/** Uploads one registration attachment (fields: file, attendeeId, eventId). */
export async function uploadRegistrationAttachmentAction(form: FormData): Promise<{ ok: boolean; error?: string }> {
  const file = form.get('file');
  const attendeeId = String(form.get('attendeeId') ?? '');
  const eventId = String(form.get('eventId') ?? '');
  if (!(file instanceof Blob) || !attendeeId || !eventId) return { ok: false, error: 'Missing file' };
  const name = (file as File).name || 'attachment';

  const body = new FormData();
  body.append('file', file, name);
  body.append('attendeeId', attendeeId);
  body.append('eventId', eventId);
  body.append('tenantId', getTenantId());
  body.append('title', name);
  body.append('description', 'Event registration attachment');
  body.append('eventMediaType', 'ATTENDEE_ATTACHMENT');
  body.append('storageType', 'S3');
  body.append('isPublic', 'false');

  try {
    const res = await fetchWithJwtRetry(`${apiBase()}/api/event-attendee-attachments/upload`, {
      method: 'POST',
      body,
      cache: 'no-store',
      timeout: 120000,
    });
    if (!res.ok) {
      console.error('[eventRegistration] upload failed', res.status, (await res.text().catch(() => '')).slice(0, 500));
      return { ok: false, error: `Failed to upload attachment: ${name}` };
    }
    return { ok: true };
  } catch (error) {
    console.error('[eventRegistration] upload failed', error);
    return { ok: false, error: `Failed to upload attachment: ${name}` };
  }
}
