'use client';

import { CopyFieldButton } from '@/components/CopyFieldButton';

type ContactOrgFactsProps = {
  orgName: string;
  address: string | null;
  phone: string;
  email: string;
};

export function ContactOrgFacts({ orgName, address, phone, email }: ContactOrgFactsProps) {
  const addressDisplay = address || 'New Jersey, USA';

  return (
    <div className="mb-8 p-4 bg-muted/50 rounded-xl border border-border/30 space-y-2">
      <p className="font-caption text-xs uppercase tracking-wide text-primary mb-1">Organization</p>
      <p className="font-body text-foreground">{orgName}</p>
      <p className="font-body text-foreground inline-flex items-center gap-2 flex-wrap">
        {addressDisplay}
        <CopyFieldButton value={addressDisplay} label="address" />
      </p>
      {phone ? (
        <p className="font-body text-foreground">
          <span className="inline-flex items-center gap-2 flex-wrap">
            <a href={`tel:${phone.replace(/\s+/g, '')}`} className="text-primary font-semibold hover:underline">
              {phone}
            </a>
            <CopyFieldButton value={phone} label="phone number" />
          </span>
        </p>
      ) : null}
      <p className="font-body text-foreground">
        <span className="inline-flex items-center gap-2 flex-wrap">
          <a href={`mailto:${email}`} className="text-primary font-semibold hover:underline break-all">
            {email}
          </a>
          <CopyFieldButton value={email} label="email address" />
        </span>
      </p>
    </div>
  );
}