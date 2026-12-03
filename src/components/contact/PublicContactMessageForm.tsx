'use client';

import { useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { CopyFieldButton } from '@/components/CopyFieldButton';
import { buildContactFormPayload } from '@/lib/contactForm';

const FRIENDLY_SEND_FAILED =
  "We couldn't deliver your message just now. Please try again in a few minutes, or email us using the address on this page.";

function parseContactApiFailure(data: unknown): { failed: boolean; technicalDetail: string } {
  if (!data || typeof data !== 'object') return { failed: false, technicalDetail: '' };
  const d = data as { success?: boolean; error?: string; message?: string };
  if (d.success === false) {
    const raw =
      typeof d.error === 'string' && d.error.trim()
        ? d.error.trim()
        : typeof d.message === 'string' && d.message.trim()
          ? d.message.trim()
          : '';
    return { failed: true, technicalDetail: raw || '(success=false, no error string)' };
  }
  if (d.success !== true && typeof d.error === 'string' && d.error.trim()) {
    return { failed: true, technicalDetail: d.error.trim() };
  }
  return { failed: false, technicalDetail: '' };
}

type PublicContactMessageFormProps = {
  orgName: string;
  address: string | null;
  phone: string;
  email: string;
};

/**
 * KCNJ contact details plus a message form.
 * Posts to /api/proxy/contact-form-email (tenantId injected) with the CONTACT
 * email type, so the backend routes it to the tenant's contact inbox and sends
 * a confirmation to the address entered on the form.
 */
export function PublicContactMessageForm({ orgName, address, phone, email }: PublicContactMessageFormProps) {
  const addressDisplay = address || 'New Jersey, USA';

  const [fullName, setFullName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const fail = (text: string) => {
    setSubmitStatus('error');
    setSubmitMessage(text);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const name = fullName.trim();
    const from = senderEmail.trim();
    const note = message.trim();

    if (!name || name.length < 2) return fail('Please enter your name (at least 2 characters).');
    if (!from || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) return fail('Please enter a valid email address.');
    if (!note || note.length < 10) return fail('Please enter a message (at least 10 characters).');
    if (!consent) return fail('Please agree to data collection to submit.');

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setSubmitMessage('');

    const [firstName, ...restNameParts] = name.split(/\s+/);
    const lastName = restNameParts.join(' ').trim() || 'N/A';
    const messageBody = phoneNumber.trim() ? `${note}\n\nPhone: ${phoneNumber.trim()}` : note;

    try {
      const response = await fetch('/api/proxy/contact-form-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          buildContactFormPayload({ firstName, lastName, messageBody, senderEmail: from })
        ),
      });

      const data = await response.json().catch(() => ({}));
      const { failed: bodyFailed, technicalDetail } = parseContactApiFailure(data);

      if (response.ok && !bodyFailed) {
        setSubmitStatus('success');
        setSubmitMessage(
          'Thank you. Your message was sent, and a copy is on its way to the email you entered.'
        );
        setFullName('');
        setSenderEmail('');
        setPhoneNumber('');
        setMessage('');
        setConsent(false);
      } else {
        console.error('[PublicContactMessageForm] Contact send failed', {
          technicalDetail,
          httpStatus: response.status,
          responseBody: data,
        });
        fail(FRIENDLY_SEND_FAILED);
      }
    } catch (err) {
      console.error('[PublicContactMessageForm] Contact send exception', err);
      fail(FRIENDLY_SEND_FAILED);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mh-contact-layout">
      <div className="mh-contact-details">
        <p className="mh-eyebrow">Contact</p>
        <h2>Get in touch</h2>
        <p>
          Questions about events, sponsorship, membership, or KCNJ programs — send a note and we will
          reply to the email you enter.
        </p>
        <ul className="mh-contact-facts">
          <li>
            <span className="mh-contact-fact-label">
              <Building2 aria-hidden="true" />
              Organization
            </span>
            <strong>{orgName}</strong>
          </li>
          <li>
            <span className="mh-contact-fact-label">
              <MapPin aria-hidden="true" />
              Address
            </span>
            <strong className="inline-flex items-center gap-2 flex-wrap">
              {addressDisplay}
              <CopyFieldButton value={addressDisplay} label="address" />
            </strong>
          </li>
          {phone ? (
            <li>
              <span className="mh-contact-fact-label">
                <Phone aria-hidden="true" />
                Phone
              </span>
              <span className="inline-flex items-center gap-2 flex-wrap">
                <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
                <CopyFieldButton value={phone} label="phone number" />
              </span>
            </li>
          ) : null}
          <li>
            <span className="mh-contact-fact-label">
              <Mail aria-hidden="true" />
              Email
            </span>
            <span className="inline-flex items-center gap-2 flex-wrap">
              <a href={`mailto:${email}`} className="break-all">{email}</a>
              <CopyFieldButton value={email} label="email address" />
            </span>
          </li>
        </ul>
      </div>

      <form className="mh-contact-form" onSubmit={handleSubmit} noValidate>
        <h2>Send a message</h2>
        <p>We send this to the KCNJ team and a confirmation to the address you enter below.</p>
        <div className="mh-contact-fields">
          <label>
            Name *
            <input
              type="text"
              name="full_name"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </label>
          <label>
            Email *
            <span className="mh-contact-input-icon">
              <Mail aria-hidden="true" />
              <input
                type="email"
                name="email_address"
                autoComplete="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                required
              />
            </span>
          </label>
          <label className="mh-contact-span">
            Phone
            <span className="mh-contact-input-icon">
              <Phone aria-hidden="true" />
              <input
                type="tel"
                name="phone_number"
                autoComplete="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </span>
          </label>
          <label className="mh-contact-span">
            Message *
            <textarea
              name="feedback"
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </label>
        </div>
        <label className="mh-contact-consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>I agree that my submitted data is being collected and stored.</span>
        </label>
        {submitMessage ? (
          <div
            className={`mh-contact-status ${submitStatus === 'success' ? 'mh-contact-status--ok' : 'mh-contact-status--err'}`}
            role={submitStatus === 'success' ? 'status' : 'alert'}
          >
            {submitStatus === 'success' ? (
              <CheckCircle2 className="mh-contact-status-icon" aria-hidden="true" />
            ) : (
              <AlertCircle className="mh-contact-status-icon" aria-hidden="true" />
            )}
            <div>
              <strong className="mh-contact-status-title">
                {submitStatus === 'success' ? 'Message sent' : 'Please check the form'}
              </strong>
              <p>{submitMessage}</p>
            </div>
          </div>
        ) : null}
        <button type="submit" className="mh-btn mh-btn-primary" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="mh-contact-spin" aria-hidden="true" />
          ) : (
            <Send aria-hidden="true" />
          )}
          {isSubmitting ? 'Sending…' : 'Send your message'}
        </button>
      </form>
    </div>
  );
}
