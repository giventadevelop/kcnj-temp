'use server';

import { loadCalendarEvents, loadCalendarMonth } from '@adwiise/site-features/calendar';
import { sfBackend } from '@/lib/site-features/backend';

export type { CalendarEventDTO } from '@adwiise/site-features/calendar';

/** One month of events for the shared calendar (@adwiise/site-features/calendar). */
export async function fetchEventsForMonthServer(year: number, month: number, focusGroupSlug?: string) {
  return loadCalendarMonth(sfBackend, Number(year), Number(month), focusGroupSlug || undefined);
}

/** Events that overlap [startDate, endDate] (YYYY-MM-DD). */
export async function fetchEventsForRangeServer(startDate: string, endDate: string) {
  return loadCalendarEvents(sfBackend, startDate, endDate);
}
