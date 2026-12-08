import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SCHOOL_INFO, SCHOOL_LOGO_PATH, SOCIAL_LINKS } from '../data/schoolData';
import type { NewsletterSubscriberRole, PageRoute } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onSubscribeNewsletter: (
    email: string,
    role: NewsletterSubscriberRole
  ) => { ok: boolean; alreadySubscribed?: boolean; error?: string };
}

const SUBSCRIBER_ROLES: NewsletterSubscriberRole[] = [
  'Parent / Guardian',
  'Prospective Student',
  'Current Student',
  'Alumni / Community',
];

export function Footer({ onNavigate, onSubscribeNewsletter }: FooterProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<NewsletterSubscriberRole>('Parent / Guardian');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, route: PageRoute) => {
    e.preventDefault();
    onNavigate(route);
  };

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = onSubscribeNewsletter(email, role);
    if (!result.ok) {
      setSuccessMessage(null);
      setErrorMessage(result.error ?? 'Please enter a valid email address.');
      return;
    }

    setErrorMessage(null);
    if (result.alreadySubscribed) {
      setSuccessMessage(
        `${email.trim().toLowerCase()} is already subscribed to Inkiito Manoh Senior School updates.`
      );
    } else {
      setSuccessMessage(
        `Subscribed! ${email.trim().toLowerCase()} has been saved for term circulars, admissions alerts, and school news.`
      );
    }
    setEmail('');
  };

  return (
    <footer className="border-t border-slate-200 bg-[#0B1F3A] text-slate-200">
      <div className="h-1 w-full bg-[#7A1C24]" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Newsletter Subscription Band */}
        <section
          aria-labelledby="footer-newsletter-heading"
          className="mb-12 rounded-lg border border-white/15 bg-[#112A4E] p-6 sm:p-8"
        >
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                School Newsletter &amp; Term Alerts
              </p>
              <h2
                id="footer-newsletter-heading"
                className="mt-2 font-serif text-xl font-bold text-white sm:text-2xl"
              >
                Receive Admissions &amp; Campus Updates
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Stay informed on Grade 10 admissions dates, academic clinics, KSEF STEM highlights,
                and official circulars from Inkiito Manoh Senior School.
              </p>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubscribe}
                noValidate
                className="grid gap-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-4">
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
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-white/20 bg-[#0B1F3A] px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                  >
                    {SUBSCRIBER_ROLES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-5">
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
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-white/20 bg-white px-3.5 py-2 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#7A1C24] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-md bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
                  >
                    Subscribe
                  </button>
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
                  className="mt-3 flex items-start gap-2 rounded-md border border-emerald-400/30 bg-[#0B1F3A]/80 px-3.5 py-2.5 text-xs text-emerald-100"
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
          <div className="lg:col-span-4">
            <div className="flex items-center gap-4">
              <ImageWithFallback
                src={SCHOOL_LOGO_PATH}
                alt="Inkiito Manoh Senior School official crest"
                className="h-16 w-16 shrink-0 rounded-full border border-white/20 bg-white object-contain p-1"
              />
              <div>
                <h2 className="font-serif text-xl font-bold text-white">
                  {SCHOOL_INFO.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-slate-300">
                  “{SCHOOL_INFO.mottoDisplay}”
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300">
              {SCHOOL_INFO.mission} {SCHOOL_INFO.vision}
            </p>

            {/* Social Media Links */}
            <div className="mt-6">
              <p className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                Connect With Us
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.platform}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    title={item.platform}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-slate-200 transition-colors hover:border-[#7A1C24] hover:bg-[#7A1C24] hover:text-white"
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
                  href={SCHOOL_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Message Inkiito Manoh Senior School on WhatsApp"
                  title="WhatsApp"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-slate-200 transition-colors hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Primary Portal Links */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white uppercase">
              School Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="#/"
                  onClick={(e) => handleLink(e, 'home')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Home Overview
                </a>
              </li>
              <li>
                <a
                  href="#/about"
                  onClick={(e) => handleLink(e, 'about')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  About &amp; Crest Heritage
                </a>
              </li>
              <li>
                <a
                  href="#/academics"
                  onClick={(e) => handleLink(e, 'academics')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  CBE Academic Pathways
                </a>
              </li>
              <li>
                <a
                  href="#/events"
                  onClick={(e) => handleLink(e, 'events')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Achievements &amp; Events
                </a>
              </li>
              <li>
                <a
                  href="#/admissions"
                  onClick={(e) => handleLink(e, 'admissions')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Admissions &amp; Fee Schedule
                </a>
              </li>
            </ul>
          </div>

          {/* Community & Notices Links */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white uppercase">
              Campus &amp; Notices
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="#/news"
                  onClick={(e) => handleLink(e, 'news')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  School News
                </a>
              </li>
              <li>
                <a
                  href="#/campus-life"
                  onClick={(e) => handleLink(e, 'campus-life')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Campus Life &amp; Houses
                </a>
              </li>
              <li>
                <a
                  href="#/gallery"
                  onClick={(e) => handleLink(e, 'gallery')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Photo Gallery
                </a>
              </li>
              <li>
                <a
                  href="#/announcements"
                  onClick={(e) => handleLink(e, 'announcements')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Notices &amp; Adverts
                </a>
              </li>
              <li>
                <a
                  href="#/contact"
                  onClick={(e) => handleLink(e, 'contact')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Contact Office
                </a>
              </li>
              <li>
                <a
                  href="#/admin"
                  onClick={(e) => handleLink(e, 'admin')}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  Admin Content CMS
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white uppercase">
              Contact &amp; Visits
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span>{SCHOOL_INFO.postalAddress}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <a href={`tel:${SCHOOL_INFO.phone.replace(/\s+/g, '')}`} className="tabular-nums hover:text-white">
                  {SCHOOL_INFO.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <a href={`mailto:${SCHOOL_INFO.admissionsEmail}`} className="hover:text-white">
                  {SCHOOL_INFO.admissionsEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <a
                  href={SCHOOL_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp Admissions Desk
                </a>
              </li>
              <li className="pt-1 text-xs text-slate-400">
                Office Hours: {SCHOOL_INFO.officeHours}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SCHOOL_INFO.name}. All rights reserved.
          </p>
          <p>
            {SCHOOL_INFO.category} · Kajiado West · Ministry of Education, Republic of Kenya
          </p>
        </div>
      </div>
    </footer>
  );
}
