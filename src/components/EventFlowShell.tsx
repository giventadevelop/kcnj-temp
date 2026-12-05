import type { ReactNode } from 'react';
import PageHeaderRibbonMedia from '@/components/PageHeaderRibbonMedia';
import '@/styles/modernist-homepage.css';

/**
 * Wraps the ticket, checkout, registration and donation pages under /events/[id]/*
 * in the same shared ribbon as the other public pages. `.mh-flow-page` re-skins the
 * page body with the home-page design tokens (see src/styles/public-flow.css).
 */
export default function EventFlowShell({ title, kicker, children }: { title: string; kicker?: string; children: ReactNode }) {
  return (
    <div className="mh-flow-page">
      <section className="mh-events-hero" aria-label={title}>
        <PageHeaderRibbonMedia />
        <div className="mh-events-hero-scrim" aria-hidden="true" />
        <div className="mh-events-hero-content">
          <div className="mh-events-hero-kicker">
            <span className="mh-dot" aria-hidden="true" />
            <span>{kicker ?? 'KCNJ events'}</span>
          </div>
          <h1>{title}</h1>
        </div>
      </section>
      {children}
    </div>
  );
}
