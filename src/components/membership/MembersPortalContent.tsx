import Link from 'next/link';
import MembersOnly from '@/components/membership/MembersOnly';

/**
 * Members area content on the site's own sign-in (Clerk): no second login.
 * Replaces the old Memberstack member portal widget.
 */
export default function MembersPortalContent({ hidePageHeader = false }: { homepageDesign?: boolean; hidePageHeader?: boolean }) {
  return (
    <div>
      {!hidePageHeader && (
        <h1 className="mb-6 text-center font-heading text-2xl font-semibold text-foreground">Members</h1>
      )}
      <MembersOnly returnPath="/member-portal">
        {(status) => (
          <div className="space-y-4 rounded-xl border border-green-200 bg-green-50 p-6">
            <p className="text-gray-800">
              Welcome back. Your <strong>{status.planName || 'membership'}</strong> is{' '}
              {status.status === 'PAST_DUE' ? 'waiting for a payment update' : 'active'}
              {status.currentPeriodEnd
                ? status.cancelAtPeriodEnd
                  ? ` until ${status.currentPeriodEnd}.`
                  : ` and renews on ${status.currentPeriodEnd}.`
                : '.'}
            </p>
            <Link
              href="/membership/manage"
              className="inline-flex h-12 items-center rounded-xl bg-green-100 px-6 font-semibold text-green-800 hover:bg-green-200"
            >
              Manage membership
            </Link>
          </div>
        )}
      </MembersOnly>
    </div>
  );
}
