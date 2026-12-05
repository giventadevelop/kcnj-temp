'use client';

import { CalendarClient as SharedCalendarClient, type CalendarClientProps } from '@adwiise/site-features/calendar';
import { fetchEventsForMonthServer } from './ApiServerActions';

/** The shared calendar (@adwiise/site-features/calendar), loading months through this site's backend. */
export default function CalendarClient(props: Omit<CalendarClientProps, 'loadMonth'>) {
  return <SharedCalendarClient {...props} loadMonth={fetchEventsForMonthServer} />;
}
