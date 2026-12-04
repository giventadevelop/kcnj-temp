import { ManualCheckoutPage } from '@adwiise/site-features/manual-checkout';
import { getTenantId } from '@/lib/env';
import { manualCheckoutAdapter } from '@/lib/site-features/manualCheckoutAdapter';

/**
 * Manual payment checkout, shared with every satellite through @adwiise/site-features.
 * This site supplies only its tenant, its backend adapter and its theme (see layout.tsx).
 */
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ManualCheckoutPage params={params} tenantId={getTenantId()} adapter={manualCheckoutAdapter} />;
}
