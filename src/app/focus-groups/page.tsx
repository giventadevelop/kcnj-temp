import { FocusGroupsList } from '@adwiise/site-features/focus-groups';
import SiteFeaturesUI from '@/components/site-features/SiteFeaturesUI';
import { sfBackend } from '@/lib/site-features/backend';
import '@adwiise/site-features/styles.css';
import '@/styles/site-features-theme.css';
import SubpageHomeDesignBackground from '@/components/SubpageHomeDesignBackground';
import PageHeaderRibbonMedia from '@/components/PageHeaderRibbonMedia';
import subpageStyles from '@/components/SubpageHomeDesign.module.css';

export const dynamic = 'force-dynamic';

export default async function FocusGroupsPage() {
  // Data, search and paging: @adwiise/site-features/focus-groups
  return (
    <>
      <SubpageHomeDesignBackground bodyClass="focus-groups-page-background" />

      <section className="mh-events-hero" aria-label="Focus Groups">
        <PageHeaderRibbonMedia />
        <div className="mh-events-hero-scrim" aria-hidden="true" />
        <div className="mh-events-hero-content">
          <div className="mh-events-hero-kicker">
            <span className="mh-dot" aria-hidden="true" />
            <span>Community circles</span>
          </div>
          <h1>Focus Groups</h1>
          <p className="mh-events-hero-lede">
            Explore our specialized groups and their upcoming activities.
          </p>
        </div>
      </section>

      <div
        className={`${subpageStyles.subpageRoot} home-page-layout relative z-[1] min-h-screen w-full overflow-x-hidden`}
      >
        <div
          className="w-full max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8"
          style={{ paddingTop: '2.5rem', paddingBottom: '2rem' }}
        >
          <div className="homepage-glass-card services-glass-card-face rounded-2xl p-6 lg:p-8 mb-8 w-full max-w-[75%] mx-auto">
            <SiteFeaturesUI><FocusGroupsList backend={sfBackend} /></SiteFeaturesUI>
          </div>
        </div>
      </div>
    </>
  );
}
