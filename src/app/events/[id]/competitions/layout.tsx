import type { ReactNode } from 'react';
import EventFlowShell from '@/components/EventFlowShell';

export default function Layout({ children }: { children: ReactNode }) {
  return <EventFlowShell title="Competitions">{children}</EventFlowShell>;
}
