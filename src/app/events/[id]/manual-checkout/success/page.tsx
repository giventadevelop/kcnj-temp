import { ManualPaymentSuccessPage } from '@adwiise/site-features/manual-checkout';
import { manualPaymentSuccessAdapter } from '@/lib/site-features/manualCheckoutAdapter';

/** Manual payment confirmation page, shared through @adwiise/site-features. */
export default function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ requestId?: string }>;
}) {
  return <ManualPaymentSuccessPage params={params} searchParams={searchParams} adapter={manualPaymentSuccessAdapter} />;
}
