import { useState } from 'react';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { ACHIEVEMENTS, UPCOMING_EVENTS } from '../data/schoolData';
import type { AchievementItem, PageRoute, SchoolEvent } from '../types/school';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';

interface EventsPageProps {
  events?: SchoolEvent[];
  achievements?: AchievementItem[];
  onNavigate: (route: PageRoute) => void;
  onOpenRsvp: (event: SchoolEvent) => void;
}

type EventFilter = 'All' | SchoolEvent['category'];
type AchievementFilter = 'All' | AchievementItem['category'];

export function EventsPage({
  events = UPCOMING_EVENTS,
  achievements = ACHIEVEMENTS,
  onNavigate,
  onOpenRsvp,
}: EventsPageProps) {
  const [eventFilter, setEventFilter] = useState<EventFilter>('All');
  const [achievementFilter, setAchievementFilter] = useState<AchievementFilter>('All');

  const filteredEvents =
    eventFilter === 'All' ? events : events.filter((e) => e.category === eventFilter);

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
        currentPageLabel="Events & Achievements"
        onNavigate={onNavigate}
      />

      {/* Upcoming Events Section */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                01. Termly Calendar
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
                Upcoming School Events
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter upcoming events by category"
              className="flex flex-wrap gap-1.5 rounded-lg bg-[#F1F5F9] p-1"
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
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-[#F8FAFC]">
            {filteredEvents.map((evt) => (
              <article
                key={evt.id}
                className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center"
              >
                <div className="max-w-3xl">
                  <p className="text-xs font-semibold text-[#7A1C24]">
                    {evt.category} · <span className="tabular-nums">{evt.date}</span>
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-bold text-[#0B1F3A]">
                    {evt.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {evt.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
                      {evt.time}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
                      {evt.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
                      {evt.audience}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {evt.rsvpAvailable ? (
                    <button
                      type="button"
                      onClick={() => onOpenRsvp(evt)}
                      className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-[#7A1C24] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
                    >
                      RSVP to Attend
                    </button>
                  ) : (
                    <span className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600">
                      <Calendar className="h-4 w-4 text-[#0B1F3A]" aria-hidden="true" />
                      Enrolled Parents Only
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Student Achievements Honor Roll */}
      <section className="border-t border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                02. Student Honour Roll
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
                Academic, Sporting &amp; Cultural Milestones
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter student achievements by discipline"
              className="flex flex-wrap gap-1.5 rounded-lg bg-white p-1 border border-slate-200"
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
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredAchievements.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                {item.image && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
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
                    <p className="text-xs font-medium text-slate-500">
                      {item.category} · <span className="tabular-nums">{item.year}</span> ·{' '}
                      {item.level}
                    </p>
                    <h3 className="mt-2 font-serif text-xl font-bold leading-snug text-[#0B1F3A]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <p className="mt-5 border-t border-slate-100 pt-3.5 text-xs font-semibold text-[#7A1C24]">
                    {item.outcome}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
