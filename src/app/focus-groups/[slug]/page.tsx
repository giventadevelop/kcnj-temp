import { auth } from '@clerk/nextjs/server';
import type { Metadata } from 'next';
import { FocusGroupDetailPage, focusGroupMetadata } from '@adwiise/site-features/focus-groups';
import EventFlowShell from '@/components/EventFlowShell';
import SiteFeaturesUI from '@/components/site-features/SiteFeaturesUI';
import { sfBackend } from '@/lib/site-features/backend';
import { focusGroupsAdapter } from '@/lib/site-features/focusGroupsAdapter';
import '@adwiise/site-features/styles.css';
import '@/styles/site-features-theme.css';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return focusGroupMetadata(sfBackend, params);
}

export default function Page({ params }: { params: Params }) {
  return (
    <EventFlowShell title="Focus Groups" kicker="Community circles">
      <SiteFeaturesUI>
        <FocusGroupDetailPage params={params} adapter={focusGroupsAdapter} />
      </SiteFeaturesUI>
    </EventFlowShell>
  );
}
