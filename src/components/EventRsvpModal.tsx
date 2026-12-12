import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, ShieldAlert, Users, X } from 'lucide-react';
import { PRIVACY_POLICY_VERSION } from '../data/schoolData';
import type { EventRsvpRecord, EventRsvpRole, PageRoute, SchoolEvent } from '../types/school';
import { getEventRsvpEligibility } from '../utils/schoolUtils';
import { ConsentCheckbox } from './ConsentCheckbox';

interface EventRsvpModalProps {
  event: SchoolEvent | null;
  onSubmitRsvp: (payload: Omit<EventRsvpRecord, 'id' | 'submittedAt'>) => Promise<EventRsvpRecord>;
  onClose: () => void;
  onNavigate?: (route: PageRoute) => void;
}

export function EventRsvpModal({
  event,
  onSubmitRsvp,
  onClose,
  onNavigate,
}: EventRsvpModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState('2');
  const [role, setRole] = useState<EventRsvpRole>('Parent / Guardian');
  const [eligibilityDetail, setEligibilityDetail] = useState('');
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [inlineNotice, setInlineNotice] = useState<'privacy' | 'cookies' | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<EventRsvpRecord | null>(null);

  const eligibility = event ? getEventRsvpEligibility(event) : null;

  const handleResetAndClose = () => {
    setSubmitted(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setGuests('2');
    setRole(eligibility?.allowedRoles[0] ?? 'Parent / Guardian');
    setEligibilityDetail('');
    setEligibilityConfirmed(false);
    setConsentAccepted(false);
    setInlineNotice(null);
    setError('');
    onClose();
  };

  useEffect(() => {
    if (!event) return;
    const nextEligibility = getEventRsvpEligibility(event);
    setSubmitted(null);
    setRole(nextEligibility.allowedRoles[0] ?? 'Parent / Guardian');
    setEligibilityDetail('');
    setEligibilityConfirmed(!nextEligibility.isRestricted);
    setConsentAccepted(false);
    setInlineNotice(null);
    setError('');
  }, [event]);

  useEffect(() => {
    if (!event) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleResetAndClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  });

  if (!event || !eligibility) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event.rsvpAvailable) {
      setError(`Online RSVP is closed for this event. Attendance is strictly by invitation (${event.audience}).`);
      return;
    }
    if (!eligibility.allowedRoles.includes(role)) {
      setError(
        `Only ${eligibility.allowedRoles.join(', ')} may register for this event (${event.audience}).`
      );
      return;
    }
    if (!fullName.trim() || (!phone.trim() && !email.trim())) {
      setError('Please enter your full name and a phone number or email address.');
      return;
    }
    if (eligibility.detailRequired && eligibilityDetail.trim().length < 3) {
      setError(`Please provide: ${eligibility.detailLabel.replace(/\s*\*$/, '')}.`);
      return;
    }
    if (eligibility.isRestricted && !eligibilityConfirmed) {
      setError(
        `Please confirm that you belong to the invited target group (${eligibility.audienceSummary}).`
      );
      return;
    }
    if (!consentAccepted) {
      setError('Please accept the Privacy Policy and data processing consent before confirming RSVP.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const saved = await onSubmitRsvp({
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        guestCount: Number(guests) || 1,
        role,
        targetAudience: eligibility.audienceSummary,
        eligibilityDetail: eligibilityDetail.trim() || `${role} — ${eligibility.audienceSummary}`,
        eligibilityConfirmed: true,
        consentAccepted: true,
        consentPolicyVersion: PRIVACY_POLICY_VERSION,
      });
      setSubmitted(saved);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to save your RSVP right now. Please try again in a moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rsvp-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleResetAndClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#08162B]/70 p-2.5 backdrop-blur-xs sm:items-center sm:p-6"
    >
      <div className="relative flex max-h-[calc(100dvh-1.25rem)] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]">
        {/* Sticky Modal Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E4DFD5] bg-[#FAF8F5] px-5 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              {submitted
                ? 'Registration Confirmed'
                : eligibility.isRestricted
                ? 'Targeted Event Registration'
                : 'Event Registration'}
            </p>
            <h3
              id="rsvp-modal-title"
              className="mt-1 font-serif text-xl leading-snug font-bold text-[#0E233F] sm:text-2xl"
            >
              {submitted ? 'Attendance Recorded' : event.title}
            </h3>
            {!submitted && (
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4E5968]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                  <span className="tabular-nums">{event.date}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                  <span>{event.venue}</span>
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close RSVP dialog"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[#4E5968] transition-colors hover:bg-[#E4DFD5]/60 hover:text-[#0E233F]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
          {submitted ? (
            <div role="status" aria-live="polite" className="py-2">
              <CheckCircle2 className="h-10 w-10 text-[#7D1D25]" aria-hidden="true" />
              <p className="mt-4 text-base leading-relaxed text-[#4E5968]">
                Thank you,{' '}
                <span className="font-semibold text-[#0E233F]">{submitted.fullName}</span>. Your
                registration as <span className="font-semibold text-[#0E233F]">{submitted.role}</span>{' '}
                for <span className="font-semibold text-[#0E233F]">{submitted.eventTitle}</span> (
                <span className="tabular-nums">{submitted.guestCount}</span>{' '}
                {submitted.guestCount === 1 ? 'guest' : 'guests'}) has been saved to the events
                roster.
              </p>
              <div className="mt-5 border-t border-[#E4DFD5] pt-4 text-sm text-[#4E5968]">
                <p className="font-medium text-[#0E233F] tabular-nums">{event.date}</p>
                <p className="mt-1">
                  {event.time} · {event.venue}
                </p>
                {submitted.eligibilityDetail && (
                  <p className="mt-1 text-xs text-[#64748B]">
                    Recorded Affiliation: {submitted.eligibilityDetail}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0E233F] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#16355E]"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Target Group Eligibility Notice */}
              <div className="rounded-md border border-[#D6CFC2] bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#2F3744]">
                <div className="flex items-start gap-2.5">
                  {eligibility.isRestricted ? (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                  ) : (
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0E233F]" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0E233F]">
                      Invited Target Group: {eligibility.audienceSummary}
                    </p>
                    <p className="mt-0.5 text-[#4E5968]">{eligibility.eligibilityNote}</p>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-sm font-medium text-[#0E233F]"
                >
                  Full Name *
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Grace Naserian"
                  className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-base text-[#0E233F] placeholder:text-slate-400 focus:border-[#0E233F] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rsvp-phone"
                    className="block text-sm font-medium text-[#0E233F]"
                  >
                    Phone Number
                  </label>
                  <input
                    id="rsvp-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+254 7XX XXX XXX"
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-base text-[#0E233F] placeholder:text-slate-400 tabular-nums focus:border-[#0E233F] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rsvp-email"
                    className="block text-sm font-medium text-[#0E233F]"
                  >
                    Email Address
                  </label>
                  <input
                    id="rsvp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-base text-[#0E233F] placeholder:text-slate-400 focus:border-[#0E233F] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rsvp-role"
                    className="block text-sm font-medium text-[#0E233F]"
                  >
                    Eligible Visitor Category *
                  </label>
                  <select
                    id="rsvp-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as EventRsvpRole)}
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3 py-2 text-base text-[#0E233F] focus:border-[#0E233F] focus:outline-none sm:text-sm"
                  >
                    {eligibility.allowedRoles.map((allowedRole) => (
                      <option key={allowedRole} value={allowedRole}>
                        {allowedRole}
                      </option>
                    ))}
                  </select>
                  {eligibility.isRestricted && (
                    <p className="mt-1 text-[11px] font-medium text-[#7D1D25]">
                      Only categories invited to this event are selectable.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="rsvp-guests"
                    className="block text-sm font-medium text-[#0E233F]"
                  >
                    Number of Attendees
                  </label>
                  <select
                    id="rsvp-guests"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3 py-2 text-base text-[#0E233F] tabular-nums focus:border-[#0E233F] focus:outline-none sm:text-sm"
                  >
                    <option value="1">1 Guest</option>
                    <option value="2">2 Guests</option>
                    <option value="3">3 Guests</option>
                    <option value="4">4 Guests</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rsvp-eligibility-detail"
                  className="block text-sm font-medium text-[#0E233F]"
                >
                  {eligibility.detailLabel}
                </label>
                <input
                  id="rsvp-eligibility-detail"
                  type="text"
                  required={eligibility.detailRequired}
                  value={eligibilityDetail}
                  onChange={(e) => {
                    setEligibilityDetail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={eligibility.detailPlaceholder}
                  className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-base text-[#0E233F] placeholder:text-slate-400 focus:border-[#0E233F] focus:outline-none sm:text-sm"
                />
              </div>

              {eligibility.isRestricted && (
                <label className="flex cursor-pointer items-start gap-3 rounded-md border border-[#D6CFC2] bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#2F3744]">
                  <input
                    id="rsvp-eligibility-confirm"
                    type="checkbox"
                    checked={eligibilityConfirmed}
                    onChange={(e) => {
                      setEligibilityConfirmed(e.target.checked);
                      if (e.target.checked && error) setError('');
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#7D1D25]"
                  />
                  <span>
                    I confirm that I am part of the invited target group (
                    <strong>{eligibility.audienceSummary}</strong>) and understand that visitors
                    outside this group cannot RSVP or be admitted to this session.
                  </span>
                </label>
              )}

              <ConsentCheckbox
                id="rsvp-consent"
                checked={consentAccepted}
                onChange={(checked) => {
                  setConsentAccepted(checked);
                  if (checked && error) setError('');
                }}
                purposeText="Inkiito Manoh Senior School recording your registration details for event planning and campus gate clearance."
                onOpenPrivacy={() =>
                  setInlineNotice((prev) => (prev === 'privacy' ? null : 'privacy'))
                }
                onOpenCookies={() =>
                  setInlineNotice((prev) => (prev === 'cookies' ? null : 'cookies'))
                }
              />

              {inlineNotice && (
                <div className="rounded-md border border-[#D6CFC2] bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#4E5968]">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-[#0E233F]">
                      {inlineNotice === 'privacy'
                        ? 'Privacy Summary (Kenya Data Protection Act, 2019)'
                        : 'Cookie & Browser Storage Summary'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setInlineNotice(null)}
                      className="text-xs font-semibold text-[#7D1D25] hover:underline"
                    >
                      Hide
                    </button>
                  </div>
                  <p className="mt-1.5">
                    {inlineNotice === 'privacy'
                      ? 'Your name, contact info, and guest count are stored securely for authorized school staff to manage event seating and gate clearance. We never sell personal data or allow other visitors to view your RSVP.'
                      : 'We use strictly necessary browser storage to remember your consent preferences and load school schedules securely without advertising trackers.'}
                  </p>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = inlineNotice;
                        handleResetAndClose();
                        onNavigate(target);
                      }}
                      className="mt-2 font-semibold text-[#7D1D25] underline underline-offset-4"
                    >
                      Open Full {inlineNotice === 'privacy' ? 'Privacy Policy' : 'Cookie Notice'} →
                    </button>
                  )}
                </div>
              )}

              {error && (
                <p role="alert" className="text-sm font-medium text-[#7D1D25]">
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#E4DFD5] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#D6CFC2] px-5 py-2.5 text-sm font-medium text-[#0E233F] whitespace-nowrap transition-colors hover:bg-[#F2EFE9] sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#7D1D25] px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#5F1319] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? 'Confirming RSVP...' : 'Confirm RSVP'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
