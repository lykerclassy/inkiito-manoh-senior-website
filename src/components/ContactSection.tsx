import { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolData';
import { ScrollReveal } from './ScrollReveal';

interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateFields(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Please enter your full name.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  }

  if (!values.subject.trim()) {
    errors.subject = 'Please enter a subject for your message.';
  } else if (values.subject.trim().length < 3) {
    errors.subject = 'Subject must be at least 3 characters.';
  }

  if (!values.message.trim()) {
    errors.message = 'Please enter your message.';
  } else if (values.message.trim().length < 10) {
    errors.message = 'Please write at least 10 characters so our team can assist you.';
  }

  return errors;
}

interface ContactSectionProps {
  kickerLabel?: string;
  onExploreMore?: () => void;
}

export function ContactSection({
  kickerLabel = '07. Get in Touch',
  onExploreMore,
}: ContactSectionProps) {
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [submittedDetails, setSubmittedDetails] = useState<{
    name: string;
    email: string;
    subject: string;
    referenceId: string;
  } | null>(null);

  const handleFieldChange = (field: keyof ContactFormValues, nextValue: string) => {
    const updated = { ...values, [field]: nextValue };
    setValues(updated);
    if (hasAttemptedSubmit) {
      setErrors(validateFields(updated));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    const validationErrors = validateFields(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const referenceId = `IMSS-MSG-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setSubmittedDetails({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      referenceId,
    });
  };

  const handleReset = () => {
    setValues({ name: '', email: '', subject: '', message: '' });
    setErrors({});
    setHasAttemptedSubmit(false);
    setSubmittedDetails(null);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-section-heading"
      className="border-t border-slate-200 bg-[#F8FAFC] py-16 sm:py-20 lg:py-24"
    >
      <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Contact Information Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              {kickerLabel}
            </p>
            <h2
              id="contact-section-heading"
              className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0B1F3A]"
            >
              Contact the School Office
            </h2>
            <p className="mt-4 max-w-[54ch] text-base leading-[1.7] text-slate-600">
              Have a question about academic pathways, term dates, boarding welfare, or community
              partnerships? Send us a direct message and our administration desk will respond
              promptly.
            </p>

            <dl className="mt-8 space-y-5 border-t border-slate-200 pt-8 text-sm">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#7A1C24]" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#0B1F3A]">Campus Address</dt>
                  <dd className="mt-0.5 text-slate-600">
                    {SCHOOL_INFO.postalAddress} ({SCHOOL_INFO.location})
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#7A1C24]" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#0B1F3A]">Telephone</dt>
                  <dd className="mt-0.5 text-slate-600 tabular-nums">
                    <a
                      href={`tel:${SCHOOL_INFO.phone.replace(/\s+/g, '')}`}
                      className="hover:text-[#0B1F3A] hover:underline"
                    >
                      {SCHOOL_INFO.phone}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#7A1C24]" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#0B1F3A]">Official Email</dt>
                  <dd className="mt-0.5 text-slate-600">
                    <a
                      href={`mailto:${SCHOOL_INFO.generalEmail}`}
                      className="hover:text-[#0B1F3A] hover:underline"
                    >
                      {SCHOOL_INFO.generalEmail}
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
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7A1C24] transition-colors hover:text-[#5E131A]"
                >
                  <span>View Department Directory &amp; Visiting Hours</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 lg:p-10">
              {submittedDetails ? (
                <div role="status" aria-live="polite" className="py-4">
                  <CheckCircle2 className="h-10 w-10 text-[#7A1C24]" aria-hidden="true" />
                  <h3 className="mt-4 font-serif text-2xl font-bold text-[#0B1F3A]">
                    Message Sent Successfully
                  </h3>
                  <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-slate-600">
                    Thank you,{' '}
                    <span className="font-semibold text-[#0B1F3A]">{submittedDetails.name}</span>.
                    Your inquiry regarding{' '}
                    <span className="font-semibold text-[#0B1F3A]">
                      “{submittedDetails.subject}”
                    </span>{' '}
                    has been received. A confirmation copy will be sent to{' '}
                    <span className="font-semibold text-[#0B1F3A]">{submittedDetails.email}</span>{' '}
                    within one working day.
                  </p>
                  <p className="mt-4 text-sm text-slate-600">
                    Reference ID:{' '}
                    <span className="font-mono font-semibold text-[#7A1C24] tabular-nums">
                      {submittedDetails.referenceId}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0B1F3A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132D54]"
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
                        className="block text-sm font-medium text-[#0B1F3A]"
                      >
                        Full Name <span className="text-[#7A1C24]">*</span>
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
                        className={`mt-1.5 block min-h-[44px] w-full rounded-md border bg-white px-3.5 py-2 text-sm text-[#0B1F3A] placeholder:text-slate-400 ${
                          errors.name ? 'border-[#7A1C24]' : 'border-slate-300'
                        }`}
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#7A1C24]"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-[#0B1F3A]"
                      >
                        Email Address <span className="text-[#7A1C24]">*</span>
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
                        className={`mt-1.5 block min-h-[44px] w-full rounded-md border bg-white px-3.5 py-2 text-sm text-[#0B1F3A] placeholder:text-slate-400 ${
                          errors.email ? 'border-[#7A1C24]' : 'border-slate-300'
                        }`}
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#7A1C24]"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-sm font-medium text-[#0B1F3A]"
                    >
                      Subject <span className="text-[#7A1C24]">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      value={values.subject}
                      onChange={(e) => handleFieldChange('subject', e.target.value)}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                      placeholder="e.g. Grade 10 STEM Pathway Inquiry or Campus Visit"
                      className={`mt-1.5 block min-h-[44px] w-full rounded-md border bg-white px-3.5 py-2 text-sm text-[#0B1F3A] placeholder:text-slate-400 ${
                        errors.subject ? 'border-[#7A1C24]' : 'border-slate-300'
                      }`}
                    />
                    {errors.subject && (
                      <p
                        id="contact-subject-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#7A1C24]"
                      >
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-[#0B1F3A]"
                    >
                      Message <span className="text-[#7A1C24]">*</span>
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
                      className={`mt-1.5 block w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder:text-slate-400 ${
                        errors.message ? 'border-[#7A1C24]' : 'border-slate-300'
                      }`}
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#7A1C24]"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">
                      Fields marked with <span className="text-[#7A1C24]">*</span> are required.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#7A1C24] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Message</span>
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
