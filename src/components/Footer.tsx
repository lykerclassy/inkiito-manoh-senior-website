import { useState } from 'react';
import { CheckCircle2, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EXTERNAL_PORTALS, SCHOOL_LOGO_PATH, SCHOOL_PROFILE } from '../data/schoolData';
import type {
  AcademicsSubpage,
  ExternalPortalLink,
  NewsletterSubscriberRole,
  PageRoute,
  SchoolProfile,
} from '../types/school';
import { ConsentCheckbox } from './ConsentCheckbox';
import { ImageWithFallback } from './ImageWithFallback';

interface FooterProps {
  schoolProfile?: SchoolProfile;
  externalPortals?: ExternalPortalLink[];
  onNavigate: (
    route: PageRoute,
    options?: { academicsSubpage?: AcademicsSubpage }
  ) => void;
  onOpenCookiePreferences: () => void;
  onSubscribeNewsletter: (
    email: string,
    role: NewsletterSubscriberRole,
    consentAccepted: boolean
  ) => Promise<{ ok: boolean; alreadySubscribed?: boolean; error?: string }>;
}

const SUBSCRIBER_ROLES: NewsletterSubscriberRole[] = [
  'Parent / Guardian',
  'Prospective Student',
  'Current Student',
  'Alumni / Community',
];

export function Footer({
  schoolProfile = SCHOOL_PROFILE,
  externalPortals = EXTERNAL_PORTALS,
  onNavigate,
  onOpenCookiePreferences,
  onSubscribeNewsletter,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<NewsletterSubscriberRole>('Parent / Guardian');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const safePortals = externalPortals.filter((p) => /^https?:\/\//i.test(p.url.trim()));
  const socialConfig = schoolProfile.socialLinks ?? SCHOOL_PROFILE.socialLinks;
  const activeSocialLinks = (
    [
      {
        platform: 'Facebook' as const,
        href: socialConfig?.facebook?.trim() ?? '',
        label: `Follow ${schoolProfile.name} on Facebook`,
      },
      {
        platform: 'Instagram' as const,
        href: socialConfig?.instagram?.trim() ?? '',
        label: `Follow ${schoolProfile.name} on Instagram`,
      },
      {
        platform: 'X' as const,
        href: socialConfig?.x?.trim() ?? '',
        label: `Follow ${schoolProfile.name} on X`,
      },
      {
        platform: 'YouTube' as const,
        href: socialConfig?.youtube?.trim() ?? '',
        label: `Watch ${schoolProfile.name} on YouTube`,
      },
    ] as const
  ).filter((item) => /^https?:\/\//i.test(item.href));

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, route: PageRoute) => {
    e.preventDefault();
    onNavigate(route);
  };

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!consentAccepted) {
      setSuccessMessage(null);
      setErrorMessage(
        'Please tick the consent box confirming you accept our Privacy Policy before subscribing.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubscribeNewsletter(email, role, consentAccepted);
      if (!result.ok) {
        setSuccessMessage(null);
        setErrorMessage(result.error ?? 'Please enter a valid email address.');
        return;
      }

      setErrorMessage(null);
      if (result.alreadySubscribed) {
        setSuccessMessage(
          `${email.trim().toLowerCase()} is already subscribed to ${schoolProfile.name} updates.`
        );
      } else {
        setSuccessMessage(
          `Subscribed. ${email.trim().toLowerCase()} has been recorded for term circulars, admissions alerts, and school news.`
        );
      }
      setEmail('');
      setConsentAccepted(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="no-print border-t border-[#E4DFD5] bg-[#0E233F] text-slate-200">
      <div className="h-1 w-full bg-[#7D1D25]" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Newsletter Band */}
        <section
          aria-labelledby="footer-newsletter-heading"
          className="mb-12 rounded-lg border border-white/15 bg-[#16355E] p-6 sm:p-8"
        >
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                School Newsletter &amp; Term Circulars
              </p>
              <h2
                id="footer-newsletter-heading"
                className="mt-2 font-serif text-xl font-bold text-white sm:text-2xl"
              >
                Receive Admissions &amp; Term Updates
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Stay informed on Grade 10 admissions dates, term calendars, KSEF STEM highlights,
                and official circulars from {schoolProfile.name}.
              </p>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <form
                onSubmit={handleSubscribe}
                noValidate
                className="grid gap-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="min-w-0 sm:col-span-4">
                  <label
                    htmlFor="footer-newsletter-role"
                    className="block text-xs font-medium text-slate-300"
                  >
                    I am a
                  </label>
                  <select
                    id="footer-newsletter-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as NewsletterSubscriberRole)}
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-white/20 bg-[#0E233F] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                  >
                    {SUBSCRIBER_ROLES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0 sm:col-span-5">
                  <label
                    htmlFor="footer-newsletter-email"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="parent@example.com"
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-white/20 bg-white px-3.5 py-2 text-sm text-[#0E233F] placeholder:text-slate-400 focus:border-[#7D1D25] focus:outline-none"
                  />
                </div>

                <div className="min-w-0 sm:col-span-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5F1319] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? 'Saving...' : 'Subscribe'}
                  </button>
                </div>

                <div className="min-w-0 sm:col-span-12">
                  <ConsentCheckbox
                    id="footer-newsletter-consent"
                    variant="dark"
                    checked={consentAccepted}
                    onChange={(checked) => {
                      setConsentAccepted(checked);
                      if (checked && errorMessage) setErrorMessage(null);
                    }}
                    purposeText={`receiving official school circulars, term dates, and admissions alerts from ${schoolProfile.name}.`}
                    onOpenPrivacy={() => onNavigate('privacy')}
                    onOpenCookies={() => onNavigate('cookies')}
                  />
                </div>
              </form>

              {errorMessage && (
                <p role="alert" className="mt-2.5 text-xs font-medium text-rose-200">
                  {errorMessage}
                </p>
              )}

              {successMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-3 flex items-start gap-2 rounded-md border border-emerald-400/30 bg-[#0E233F]/80 px-3.5 py-2.5 text-xs text-emerald-100"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{successMessage}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* School Identity */}
          <div className="min-w-0 lg:col-span-4">
            <div className="flex items-center gap-4">
              <ImageWithFallback
                src={SCHOOL_LOGO_PATH}
                alt={`${schoolProfile.name} official crest`}
                className="h-16 w-16 shrink-0 rounded-full border border-white/20 bg-white object-contain p-1"
              />
              <div>
                <h2 className="font-serif text-xl font-bold text-white">
                  {schoolProfile.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-slate-300">
                  “{schoolProfile.mottoDisplay}”
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300">
              {schoolProfile.mission} {schoolProfile.vision}
            </p>

            {/* Social Media Links */}
            <div className="mt-6">
              <p className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                Connect With Us
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {activeSocialLinks.map((item) => (
                  <a
                    key={item.platform}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    title={item.platform}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-slate-200 transition-colors hover:border-[#7D1D25] hover:bg-[#7D1D25] hover:text-white"
                  >
                    {item.platform === 'Facebook' && (
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
                        <path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.54-1.5h1.65V4.6A22 22 0 0 0 14.3 4.5c-2.37 0-4 1.45-4 4.1v2.3H7.6V14h2.7v8h3.2Z" />
                      </svg>
                    )}
                    {item.platform === 'Instagram' && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                      </svg>
                    )}
                    {item.platform === 'X' && (
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    )}
                    {item.platform === 'YouTube' && (
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
                        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                      </svg>
                    )}
                  </a>
                ))}
                <a
                  href={schoolProfile.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Message ${schoolProfile.name} on WhatsApp`}
                  title="WhatsApp"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-slate-200 transition-colors hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Academics & Admissions */}
          <div className="min-w-0 lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white uppercase">
              School Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="/" onClick={(e) => handleLink(e, 'home')} className="text-slate-300 transition-colors hover:text-white">
                  Home Overview
                </a>
              </li>
              <li>
                <a href="/about" onClick={(e) => handleLink(e, 'about')} className="text-slate-300 transition-colors hover:text-white">
                  About, History &amp; Leadership
                </a>
              </li>
              <li>
                <a href="/academics" onClick={(e) => handleLink(e, 'academics')} className="text-slate-300 transition-colors hover:text-white">
                  CBE Pathways &amp; Curriculum
                </a>
              </li>
              <li>
                <a
                  href="/academics/departments"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('academics', { academicsSubpage: 'departments' });
                  }}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Departments &amp; Subject Teachers
                </a>
              </li>
              <li>
                <a href="/admissions" onClick={(e) => handleLink(e, 'admissions')} className="text-slate-300 transition-colors hover:text-white">
                  Placement, Admissions &amp; Fees
                </a>
              </li>
              <li>
                <a href="/events" onClick={(e) => handleLink(e, 'events')} className="text-slate-300 transition-colors hover:text-white">
                  Honour Roll &amp; Calendar
                </a>
              </li>
            </ul>
          </div>

          {/* Campus & Bulletins */}
          <div className="min-w-0 lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white uppercase">
              Campus &amp; Staff
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="/news" onClick={(e) => handleLink(e, 'news')} className="text-slate-300 transition-colors hover:text-white">
                  School News
                </a>
              </li>
              <li>
                <a href="/announcements" onClick={(e) => handleLink(e, 'announcements')} className="text-slate-300 transition-colors hover:text-white">
                  Official Notices
                </a>
              </li>
              <li>
                <a href="/campus-life" onClick={(e) => handleLink(e, 'campus-life')} className="text-slate-300 transition-colors hover:text-white">
                  Boarding &amp; Houses
                </a>
              </li>
              <li>
                <a href="/gallery" onClick={(e) => handleLink(e, 'gallery')} className="text-slate-300 transition-colors hover:text-white">
                  Photo Gallery
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => handleLink(e, 'contact')} className="text-slate-300 transition-colors hover:text-white">
                  Contact &amp; Directions
                </a>
              </li>
              <li>
                <a href="/admin" onClick={(e) => handleLink(e, 'admin')} className="font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white">
                  Admin Dashboard
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="min-w-0 lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white uppercase">
              Contact &amp; Visits
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span>{schoolProfile.postalAddress}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <a href={`tel:${schoolProfile.phone.replace(/\s+/g, '')}`} className="tabular-nums hover:text-white">
                  {schoolProfile.phone}
                </a>
              </li>
              <li className="flex min-w-0 items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <a
                  href={`mailto:${schoolProfile.admissionsEmail?.trim() || schoolProfile.generalEmail}`}
                  className="min-w-0 break-all hover:text-white"
                >
                  {schoolProfile.admissionsEmail?.trim() || schoolProfile.generalEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <a
                  href={schoolProfile.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp Admissions Desk
                </a>
              </li>
              <li className="pt-1 text-xs text-slate-400">
                Office Hours: {schoolProfile.officeHours}
              </li>
            </ul>
          </div>
        </div>

        {safePortals.length > 0 && (
          <div className="mt-10 border-t border-white/15 pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                External Portals &amp; Digital Systems
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {safePortals.map((portal) => (
                  <a
                    key={portal.id}
                    href={portal.url.trim()}
                    target={portal.openInNewTab ? '_blank' : undefined}
                    rel={portal.openInNewTab ? 'noopener noreferrer' : undefined}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-slate-200 transition-colors hover:text-white"
                  >
                    <span>{portal.label}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#E5C17B]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-slate-400 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>
              © {new Date().getFullYear()} {schoolProfile.name}. All rights reserved.
            </p>
            <span className="hidden text-slate-600 sm:inline" aria-hidden="true">
              ·
            </span>
            <a
              href="/privacy"
              onClick={(e) => handleLink(e, 'privacy')}
              className="text-slate-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
            >
              Privacy Policy
            </a>
            <a
              href="/cookies"
              onClick={(e) => handleLink(e, 'cookies')}
              className="text-slate-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
            >
              Cookie Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => handleLink(e, 'terms')}
              className="text-slate-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
            >
              Terms of Use
            </a>
            <button
              type="button"
              onClick={onOpenCookiePreferences}
              className="text-slate-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
            >
              Cookie Preferences
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>
              {schoolProfile.category} · {schoolProfile.location} · Ministry of Education
            </span>
            <a
              href="/admin"
              onClick={(e) => handleLink(e, 'admin')}
              className="font-semibold text-slate-200 transition-colors hover:text-white"
            >
              Staff Admin Portal →
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
