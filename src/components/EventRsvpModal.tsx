import { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, X } from 'lucide-react';
import type { SchoolEvent } from '../types/school';

interface EventRsvpModalProps {
  event: SchoolEvent | null;
  onClose: () => void;
}

export function EventRsvpModal({ event, onClose }: EventRsvpModalProps) {
  const [fullName, setFullName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [guests, setGuests] = useState('2');
  const [role, setRole] = useState('Prospective Parent / Guardian');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!event) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phoneOrEmail.trim()) {
      setError('Please enter your full name and phone number or email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setFullName('');
    setPhoneOrEmail('');
    setGuests('2');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rsvp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/70 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close RSVP dialog"
          className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0B1F3A]"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="py-4">
            <CheckCircle2 className="h-10 w-10 text-[#7A1C24]" aria-hidden="true" />
            <h3
              id="rsvp-modal-title"
              className="mt-4 font-serif text-2xl font-bold text-[#0B1F3A]"
            >
              Attendance Confirmed
            </h3>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Thank you, <span className="font-semibold text-[#0B1F3A]">{fullName}</span>. Your
              registration for <span className="font-semibold text-[#0B1F3A]">{event.title}</span>{' '}
              ({guests} {Number(guests) === 1 ? 'guest' : 'guests'}) has been recorded.
            </p>
            <div className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600">
              <p className="font-medium text-[#0B1F3A]">{event.date}</p>
              <p className="mt-1">
                {event.time} · {event.venue}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132D54]"
            >
              Done
            </button>
          </div>
        ) : (
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              Event Registration
            </p>
            <h3
              id="rsvp-modal-title"
              className="mt-2 pr-8 font-serif text-2xl font-bold text-[#0B1F3A]"
            >
              {event.title}
            </h3>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#7A1C24]" aria-hidden="true" />
                {event.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#7A1C24]" aria-hidden="true" />
                {event.venue}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-sm font-medium text-[#0B1F3A]"
                >
                  Full Name
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Grace Naserian"
                  className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0B1F3A]"
                />
              </div>

              <div>
                <label
                  htmlFor="rsvp-contact"
                  className="block text-sm font-medium text-[#0B1F3A]"
                >
                  Phone Number or Email
                </label>
                <input
                  id="rsvp-contact"
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="+254 7XX XXX XXX or email@example.com"
                  className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0B1F3A]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rsvp-role"
                    className="block text-sm font-medium text-[#0B1F3A]"
                  >
                    Visitor Category
                  </label>
                  <select
                    id="rsvp-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:border-[#0B1F3A]"
                  >
                    <option>Prospective Parent / Guardian</option>
                    <option>Current Parent / Guardian</option>
                    <option>Alumni</option>
                    <option>Community Guest</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rsvp-guests"
                    className="block text-sm font-medium text-[#0B1F3A]"
                  >
                    Number of Attendees
                  </label>
                  <select
                    id="rsvp-guests"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] tabular-nums focus:border-[#0B1F3A]"
                  >
                    <option value="1">1 Guest</option>
                    <option value="2">2 Guests</option>
                    <option value="3">3 Guests</option>
                    <option value="4">4 Guests</option>
                  </select>
                </div>
              </div>

              {error && (
                <p role="alert" className="text-sm font-medium text-[#7A1C24]">
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-slate-300 px-5 py-2.5 text-sm font-medium text-[#0B1F3A] transition-colors hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
                >
                  Confirm RSVP
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
