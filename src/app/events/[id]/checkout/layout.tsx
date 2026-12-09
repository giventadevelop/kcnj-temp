import type { ReactNode } from 'react';
import EventFlowShell from '@/components/EventFlowShell';
import '@adwiise/site-features/styles.css';
import '@/styles/site-features-theme.css';

export default function Layout({ children }: { children: ReactNode }) {
  return <EventFlowShell title="Checkout">{children}</EventFlowShell>;
}
