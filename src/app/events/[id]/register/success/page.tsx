import { EventRegistrationSuccessPage } from '@adwiise/site-features/event-registration';
import { eventRegistrationSuccessAdapter } from '@/lib/site-features/eventRegistrationAdapter';

export const dynamic = 'force-dynamic';

export default function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ attendeeId?: string }>;
}) {
  return <EventRegistrationSuccessPage params={params} searchParams={searchParams} adapter={eventRegistrationSuccessAdapter} />;
}
