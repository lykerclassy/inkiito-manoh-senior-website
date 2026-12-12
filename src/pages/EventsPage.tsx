import { useState } from 'react';
import { Calendar, CalendarPlus, Clock, MapPin, Users } from 'lucide-react';
import { useLiveClock } from '../hooks/useLiveClock';
import type { AchievementItem, PageRoute, SchoolEvent } from '../types/school';
import {
  downloadEventIcs,
  getEventRealtimeStatus,
  getEventRsvpEligibility,
  sortEventsChronologically,
} from '../utils/schoolUtils';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';

interface EventsPageProps {
  schoolName?: string;
  events: SchoolEvent[];
  achievements: AchievementItem[];
  onNavigate: (route: PageRoute) => void;
  onOpenRsvp: (event: SchoolEvent) => void;
}

type EventFilter = 'All' | SchoolEvent['category'];
type AchievementFilter = 'All' | AchievementItem['category'];

export function EventsPage({
  schoolName = 'Inkiito Manoh Senior School',
  events,
  achievements,
  onNavigate,
  onOpenRsvp,
}: EventsPageProps) {
  const [eventFilter, setEventFilter] = useState<EventFilter>('All');
  const [achievementFilter, setAchievementFilter] = useState<AchievementFilter>('All');
  const nowMs = useLiveClock(30_000);

  const filteredEvents = sortEventsChronologically(
    eventFilter === 'All' ? events : events.filter((e) => e.category === eventFilter),
    nowMs
  );

  const filteredAchievements =
    achievementFilter === 'All'
      ? achievements
      : achievements.filter((a) => a.category === achievementFilter);

  return (
    <div>
      <PageHeader
        kicker="Achievements & School Calendar"
        title="Celebrating Student Excellence & Community Gatherings"
        description="Follow our national KSEF STEM finalists, KSSSA regional champions, and upcoming campus events open to parents, alumni, and prospective families."
        currentPageLabel="Events & Honours"
        onNavigate={onNavigate}
      />

      {/* Upcoming Events Section */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Real-Time Term Calendar
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                Upcoming &amp; Recent School Events
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter upcoming events by category"
              className="flex flex-wrap gap-1.5 rounded-lg bg-[#F2EFE9] p-1"
            >
              {(['All', 'Cultural', 'Admissions', 'Academic', 'Sports'] as const).map((cat) => {
                const active = eventFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setEventFilter(cat)}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0E233F] text-white'
                        : 'text-[#4E5968] hover:text-[#0E233F]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <p className="mt-10 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 text-sm text-[#4E5968]">
              No scheduled events found in this category.
            </p>
          ) : (
            <div className="mt-10 divide-y divide-[#E4DFD5] rounded-lg border border-[#E4DFD5] bg-[#FAF8F5]">
              {filteredEvents.map((evt) => {
                const evtStatus = getEventRealtimeStatus(evt, nowMs);
                const eligibility = getEventRsvpEligibility(evt);
                return (
                  <article
                    key={evt.id}
                    className={`flex flex-col justify-between gap-6 p-5 sm:p-8 lg:flex-row lg:items-center ${
                      evtStatus.isUpcoming ? '' : 'opacity-80'
                    }`}
                  >
                    <div className="min-w-0 max-w-3xl">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#7D1D25]">
                        <span>{evt.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{evt.date}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            evtStatus.phase === 'ongoing'
                              ? 'text-[#7D1D25]'
                              : evtStatus.isUpcoming
                              ? 'text-[#0F766E]'
                              : 'text-[#64748B]'
                          }
                        >
                          {evtStatus.label}
                        </span>
                        {evtStatus.isUpcoming && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[11px] font-medium text-[#0E233F] tabular-nums">
                              {evtStatus.countdownText}
                            </span>
                          </>
                        )}
                      </p>
                      <h3 className="mt-2 break-words font-serif text-xl font-bold text-[#0E233F] sm:text-2xl">
                        {evt.title}
                      </h3>
                      <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-[#4E5968] sm:text-base">
                        {evt.description}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#4E5968]">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Clock className="h-4 w-4 shrink-0 text-[#0E233F]" aria-hidden="true" />
                          {evt.time}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 shrink-0 text-[#0E233F]" aria-hidden="true" />
                          {evt.venue}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#0E233F]">
                          <Users className="h-4 w-4 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                          Invited: {evt.audience}
                        </span>
                      </div>
                      {(eligibility.isRestricted || !evt.rsvpAvailable) && (
                        <p className="mt-3 text-xs leading-relaxed font-medium text-[#7D1D25]">
                          Eligibility: {eligibility.eligibilityNote}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      {evtStatus.isUpcoming ? (
                        evt.rsvpAvailable ? (
                          <button
                            type="button"
                            onClick={() => onOpenRsvp(evt)}
                            className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-[#7D1D25] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5F1319]"
                          >
                            {eligibility.buttonLabel}
                          </button>
                        ) : (
                          <span className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#D6CFC2] bg-white px-4 py-2.5 text-xs font-semibold text-[#4E5968]">
                            <Calendar className="h-4 w-4 shrink-0 text-[#0E233F]" aria-hidden="true" />
                            <span>Invitation Only · {evt.audience}</span>
                          </span>
                        )
                      ) : (
                        <span className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#D6CFC2] bg-white px-4 py-2.5 text-xs font-semibold text-[#64748B]">
                          Event Concluded
                        </span>
                      )}

                      {evtStatus.isUpcoming && (
                        <button
                          type="button"
                          onClick={() => downloadEventIcs(evt, schoolName)}
                          title="Add event to calendar (.ics)"
                          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-[#D6CFC2] bg-white px-4 py-2.5 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
                        >
                          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                          <span>Save Date (.ics)</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Student Achievements Honor Roll */}
      <section className="border-t border-[#E4DFD5] bg-[#F2EFE9] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Student Honour Roll
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                Academic, Sporting &amp; Cultural Milestones
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter student achievements by discipline"
              className="flex flex-wrap gap-1.5 rounded-lg border border-[#E4DFD5] bg-white p-1"
            >
              {(
                ['All', 'Academics & STEM', 'Sports & Athletics', 'Arts & Culture'] as const
              ).map((cat) => {
                const active = achievementFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAchievementFilter(cat)}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0E233F] text-white'
                        : 'text-[#4E5968] hover:text-[#0E233F]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredAchievements.length === 0 ? (
            <p className="mt-10 rounded-lg border border-[#E4DFD5] bg-white p-6 text-sm text-[#4E5968]">
              No achievements found in this discipline.
            </p>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredAchievements.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-white"
                >
                  {item.image && (
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#F2EFE9]">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.imageAlt ?? item.title}
                        fallbackTitle={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-medium text-[#4E5968]">
                        {item.category} · <span className="tabular-nums">{item.year}</span> ·{' '}
                        {item.level}
                      </p>
                      <h3 className="mt-2 font-serif text-xl font-bold leading-snug text-[#0E233F]">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#4E5968]">
                        {item.description}
                      </p>
                    </div>
                    <p className="mt-5 border-t border-[#E4DFD5] pt-3.5 text-xs font-semibold text-[#7D1D25]">
                      {item.outcome}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
