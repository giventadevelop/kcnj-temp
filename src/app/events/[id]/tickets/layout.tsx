import type { ReactNode } from 'react';
import { redirectIfManualOnly } from '@adwiise/site-features/manual-checkout';
import EventFlowShell from '@/components/EventFlowShell';
import { manualCheckoutAdapter } from '@/lib/site-features/manualCheckoutAdapter';

export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  // Manual-only events never show the card/wallet ticket page: send buyers to the
  // shared manual payment request page instead.
  const { id } = await params;
  await redirectIfManualOnly(id, manualCheckoutAdapter.loadEvent);

  return <EventFlowShell title="Tickets">{children}</EventFlowShell>;
}
