import type { Metadata } from 'next';
import {
  fetchPublishedPublicProfileForPagesServer,
  fetchTenantOrganizationForProfilePagesServer,
} from '@/lib/profileSiteServer';
import { ProfileContactPageClient } from '@/components/profile/ProfileContactPageClient';
import { PublicContactMessageForm } from '@/components/contact/PublicContactMessageForm';
import PublicPageRibbonHero from '@/components/PublicPageRibbonHero';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Send a message to Kerala Center of New Jersey (KCNJ). We reply to the email address you enter.',
};

const KCNJ_EMAIL = 'keralacenternj@gmail.com';

function formatOrgAddress(org: {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  stateProvince?: string | null;
  zipCode?: string | null;
  country?: string | null;
}): string | null {
  const line1 = [org.addressLine1, org.addressLine2].filter(Boolean).join(', ');
  const line2 = [org.city, org.stateProvince, org.zipCode].filter(Boolean).join(', ');
  const parts = [line1, line2, org.country].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}

export default async function ProfileContactPage() {
  const [profile, org] = await Promise.all([
    fetchPublishedPublicProfileForPagesServer(),
    fetchTenantOrganizationForProfilePagesServer(),
  ]);

  const orgName = org?.organizationName?.trim() || 'Kerala Center of New Jersey (KCNJ)';
  const address = org ? formatOrgAddress(org) : null;
  const phone = org?.contactPhone?.trim() || '';
  const email = org?.contactEmail?.trim() || KCNJ_EMAIL;

  return (
      <main className="mh-events-page modernist-home">
        <PublicPageRibbonHero
          ariaLabel="Contact"
          kicker="Contact"
          title="Contact us"
          lede="Send a message to the KCNJ team. A confirmation goes to the email you enter."
        />
        <div className="mh-events-body">
          <PublicContactMessageForm orgName={orgName} address={address} phone={phone} email={email} />
          {profile ? (
            <div className="mt-12">
              <ProfileContactPageClient profile={profile} />
            </div>
          ) : null}
        </div>
      </main>
  );
}
