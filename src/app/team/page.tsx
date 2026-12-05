import { ExecutiveTeam } from '@adwiise/site-features/team';
import EventFlowShell from '@/components/EventFlowShell';
import SiteFeaturesUI from '@/components/site-features/SiteFeaturesUI';
import { sfBackend } from '@/lib/site-features/backend';
import '@adwiise/site-features/styles.css';
import '@/styles/site-features-theme.css';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Our Team' };

export default function TeamPage() {
  return (
    <EventFlowShell title="Our Team" kicker="Leadership">
      <SiteFeaturesUI>
        <ExecutiveTeam
          backend={sfBackend}
          intro="Meet the dedicated people working together to make a positive impact in our community."
          placeholderImage="/images/user_profile_loading.webp"
        />
      </SiteFeaturesUI>
    </EventFlowShell>
  );
}
