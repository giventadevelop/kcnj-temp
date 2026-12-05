import type { ReactNode } from 'react';
import EventFlowShell from '@/components/EventFlowShell';
import SiteFeaturesUI from '@/components/site-features/SiteFeaturesUI';
import '@adwiise/site-features/styles.css';
import '@/styles/site-features-theme.css';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <EventFlowShell title="Facility Rentals" kicker="Book a space">
      <SiteFeaturesUI>{children}</SiteFeaturesUI>
    </EventFlowShell>
  );
}
