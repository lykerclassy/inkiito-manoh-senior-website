import { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { PRIVACY_POLICY_VERSION } from '../data/schoolData';
import type { ContactMessage, PageRoute, SchoolProfile } from '../types/school';
import { ConsentCheckbox } from './ConsentCheckbox';
import { ScrollReveal } from './ScrollReveal';

interface ContactFormValues {
  name: string;
  phone: string;
  email: string;
  department: string;
  message: string;
  consentAccepted: boolean;
}

interface ContactFormErrors {
  name?: string;
  email?: string;
  message?: string;
  consent?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateFields(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  if (!values.email.trim() || !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please write at least 10 characters so our team can assist you.';
  }
  if (!values.consentAccepted) {
    errors.consent = 'Please accept the Privacy Policy and data processing consent before sending.';
  }

  return errors;
}

interface ContactSectionProps {
  schoolProfile: SchoolProfile;
  onSubmitMessage: (
    payload: Omit<ContactMessage, 'id' | 'reference' | 'submittedAt'>
  ) => Promise<ContactMessage>;
  onNavigate?: (route: PageRoute) => void;
  kickerLabel?: string;
  onExploreMore?: () => void;
}

export function ContactSection({
  schoolProfile,
  onSubmitMessage,
  onNavigate,
  kickerLabel = 'Get in Touch',
  onExploreMore,
}: ContactSectionProps) {
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    phone: '',
    email: '',
    department: 'General Administration & Reception',
    message: '',
    consentAccepted: false,
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [savedRecord, setSavedRecord] = useState<ContactMessage | null>(null);

  const handleFieldChange = (
    field: keyof ContactFormValues,
    nextValue: string | boolean
  ) => {
    const updated = { ...values, [field]: nextValue } as ContactFormValues;
    setValues(updated);
    if (submitError) setSubmitError('');
    if (hasAttemptedSubmit) {
      setErrors(validateFields(updated));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);
    setSubmitError('');

    const validationErrors = validateFields(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const record = await onSubmitMessage({
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        department: values.department,
        message: values.message.trim(),
        consentAccepted: true,
        consentPolicyVersion: PRIVACY_POLICY_VERSION,
      });
      setSavedRecord(record);
    } catch {
      setSubmitError(
        'Unable to send your message right now. Please check your connection or call the school office.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setValues({
      name: '',
      phone: '',
      email: '',
      department: 'General Administration & Reception',
      message: '',
      consentAccepted: false,
    });
    setErrors({});
    setHasAttemptedSubmit(false);
    setSavedRecord(null);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-section-heading"
      className="border-t border-[#E4DFD5] bg-[#FAF8F5] py-16 sm:py-20 lg:py-24"
    >
      <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              {kickerLabel}
            </p>
            <h2
              id="contact-section-heading"
              className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0E233F]"
            >
              Contact the School Office
            </h2>
            <p className="mt-4 max-w-[54ch] text-base leading-[1.7] text-[#4E5968]">
              Have a question about academic pathways, term dates, boarding welfare, or community
              partnerships? Send a direct message to our administration inbox.
            </p>

            <dl className="mt-8 space-y-5 border-t border-[#E4DFD5] pt-8 text-sm">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#0E233F]">Campus Address</dt>
                  <dd className="mt-0.5 text-[#4E5968]">
                    {schoolProfile.postalAddress} ({schoolProfile.location})
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#0E233F]">Telephone</dt>
                  <dd className="mt-0.5 text-[#4E5968] tabular-nums">
                    <a
                      href={`tel:${schoolProfile.phone.replace(/\s+/g, '')}`}
                      className="hover:text-[#0E233F] hover:underline"
                    >
                      {schoolProfile.phone}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#0E233F]">Official Email</dt>
                  <dd className="mt-0.5 text-[#4E5968]">
                    <a
                      href={`mailto:${schoolProfile.generalEmail}`}
                      className="hover:text-[#0E233F] hover:underline"
                    >
                      {schoolProfile.generalEmail}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>

            {onExploreMore && (
              <div className="mt-8">
                <button
                  type="button"
                  onClick={onExploreMore}
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7D1D25] transition-colors hover:text-[#5F1319]"
                >
                  <span>View Department Directory &amp; Visiting Hours</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-lg border border-[#E4DFD5] bg-white p-6 sm:p-8 lg:p-10">
              {savedRecord ? (
                <div role="status" aria-live="polite" className="py-4">
                  <CheckCircle2 className="h-10 w-10 text-[#7D1D25]" aria-hidden="true" />
                  <h3 className="mt-4 font-serif text-2xl font-bold text-[#0E233F]">
                    Message Recorded
                  </h3>
                  <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-[#4E5968]">
                    Thank you,{' '}
                    <span className="font-semibold text-[#0E233F]">{savedRecord.name}</span>. Your
                    message for{' '}
                    <span className="font-semibold text-[#0E233F]">{savedRecord.department}</span>{' '}
                    has been saved to the School Office inbox.
                  </p>
                  <p className="mt-4 text-sm text-[#4E5968]">
                    Reference ID:{' '}
                    <span className="font-mono font-semibold text-[#7D1D25] tabular-nums">
                      {savedRecord.reference}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0E233F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16355E]"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-[#0E233F]"
                      >
                        Full Name <span className="text-[#7D1D25]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        placeholder="e.g. Daniel ole Saitoti"
                        className={`mt-1.5 block min-h-[44px] w-full rounded-md border bg-white px-3.5 py-2 text-sm text-[#0E233F] placeholder:text-slate-400 ${
                          errors.name ? 'border-[#7D1D25]' : 'border-[#D6CFC2]'
                        }`}
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#7D1D25]"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-[#0E233F]"
                      >
                        Email Address <span className="text-[#7D1D25]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        placeholder="you@example.co.ke"
                        className={`mt-1.5 block min-h-[44px] w-full rounded-md border bg-white px-3.5 py-2 text-sm text-[#0E233F] placeholder:text-slate-400 ${
                          errors.email ? 'border-[#7D1D25]' : 'border-[#D6CFC2]'
                        }`}
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#7D1D25]"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-medium text-[#0E233F]"
                      >
                        Telephone (Optional)
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        placeholder="+254 7XX XXX XXX"
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-sm text-[#0E233F] placeholder:text-slate-400 tabular-nums"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-department"
                        className="block text-sm font-medium text-[#0E233F]"
                      >
                        Office / Department
                      </label>
                      <select
                        id="contact-department"
                        value={values.department}
                        onChange={(e) => handleFieldChange('department', e.target.value)}
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3 py-2 text-sm text-[#0E233F]"
                      >
                        <option>General Administration &amp; Reception</option>
                        <option>Admissions &amp; Placement Registrar</option>
                        <option>Accounts, Fees &amp; Procurement Bursar</option>
                        <option>Boarding, Welfare &amp; Infirmary Desk</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-[#0E233F]"
                    >
                      Message <span className="text-[#7D1D25]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      placeholder="Write your question or inquiry for the school administration..."
                      className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#0E233F] placeholder:text-slate-400 ${
                        errors.message ? 'border-[#7D1D25]' : 'border-[#D6CFC2]'
                      }`}
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#7D1D25]"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <ConsentCheckbox
                    id="contact-consent"
                    checked={values.consentAccepted}
                    onChange={(checked) => handleFieldChange('consentAccepted', checked)}
                    purposeText={`${schoolProfile.name} storing and using your contact details and message strictly to respond to this inquiry.`}
                    error={errors.consent}
                    onOpenPrivacy={() => onNavigate?.('privacy')}
                    onOpenCookies={() => onNavigate?.('cookies')}
                  />

                  {submitError && (
                    <p role="alert" className="text-sm font-medium text-[#7D1D25]">
                      {submitError}
                    </p>
                  )}

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-[#4E5968]">
                      Fields marked with <span className="text-[#7D1D25]">*</span> are required.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5F1319] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
