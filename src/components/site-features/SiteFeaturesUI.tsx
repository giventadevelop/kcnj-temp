'use client';

import type { ReactNode } from 'react';
import { SiteFeaturesProvider, type SiteFeaturesUI as SiteFeaturesUIValue } from '@adwiise/site-features/ui';
import LocationDisplay from '@/components/LocationDisplay';

/**
 * This site's components inside the shared features (theming level 4).
 * Here: the event location uses KCNJ's own LocationDisplay (copy + map link).
 */
const ui: SiteFeaturesUIValue = {
  components: {
    LocationDisplay: ({ location }) => <LocationDisplay location={location} />,
  },
};

export default function SiteFeaturesUI({ children }: { children: ReactNode }) {
  return <SiteFeaturesProvider value={ui}>{children}</SiteFeaturesProvider>;
}
