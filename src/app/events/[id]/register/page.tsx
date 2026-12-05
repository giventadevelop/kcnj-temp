import { EventRegistrationPage } from '@adwiise/site-features/event-registration';
import { eventRegistrationAdapter } from '@/lib/site-features/eventRegistrationAdapter';

export const dynamic = 'force-dynamic';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <EventRegistrationPage params={params} adapter={eventRegistrationAdapter} />;
}
