import PageHeaderRibbonMedia from '@/components/PageHeaderRibbonMedia';

type PublicPageRibbonHeroProps = {
  title: string;
  lede?: string;
  kicker?: string;
  ariaLabel?: string;
};

/**
 * Shared header ribbon band for public inner pages (About, Contact, News, …).
 * Uses the one sitewide ribbon from `HEADER_RIBBON` via PageHeaderRibbonMedia,
 * so every page shows the same banner. See
 * `.cursor/rules/public_page_header_ribbon_banner.mdc`.
 */
export default function PublicPageRibbonHero({
  title,
  lede,
  kicker = 'KCNJ',
  ariaLabel,
}: PublicPageRibbonHeroProps) {
  return (
    <section className="mh-events-hero" aria-label={ariaLabel || title}>
      <PageHeaderRibbonMedia />
      <div className="mh-events-hero-scrim" aria-hidden="true" />
      <div className="mh-events-hero-content">
        <div className="mh-events-hero-kicker">
          <span className="mh-dot" aria-hidden="true" />
          <span>{kicker}</span>
        </div>
        <h1>{title}</h1>
        {lede ? <p className="mh-events-hero-lede">{lede}</p> : null}
      </div>
    </section>
  );
}
