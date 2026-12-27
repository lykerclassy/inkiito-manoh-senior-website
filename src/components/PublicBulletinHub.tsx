import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Download,
  FileText,
  MapPin,
  Megaphone,
} from 'lucide-react';
import { SCHOOL_PROFILE } from '../data/schoolData';
import { useLiveClock } from '../hooks/useLiveClock';
import type {
  AnnouncementKind,
  PageRoute,
  SchoolAnnouncement,
  SchoolEvent,
  SchoolProfile,
} from '../types/school';
import {
  downloadEventIcs,
  downloadNoticePoster,
  getAnnouncementRealtimeStatus,
  getEventRealtimeStatus,
  getEventRsvpEligibility,
  isEventUpcoming,
  sortAnnouncementsByRealtime,
  sortEventsChronologically,
} from '../utils/schoolUtils';

interface PublicBulletinHubProps {
  schoolProfile?: SchoolProfile;
  schoolName: string;
  announcements: SchoolAnnouncement[];
  events: SchoolEvent[];
  onOpenAnnouncement: (item: SchoolAnnouncement) => void;
  onOpenRsvp: (event: SchoolEvent) => void;
  onNavigate: (
    route: PageRoute,
    options?: { announcementFilter?: 'All' | AnnouncementKind }
  ) => void;
}

type BulletinTab = 'all' | 'notices' | 'tenders';

export function PublicBulletinHub({
  schoolProfile = SCHOOL_PROFILE,
  schoolName,
  announcements,
  events,
  onOpenAnnouncement,
  onOpenRsvp,
  onNavigate,
}: PublicBulletinHubProps) {
  const [bulletinTab, setBulletinTab] = useState<BulletinTab>('all');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const nowMs = useLiveClock(30_000);

  const openTendersCount = announcements.filter(
    (a) =>
      a.kind === 'Tender / Recruitment' &&
      !getAnnouncementRealtimeStatus(a, nowMs).isClosed
  ).length;
  const totalTendersCount = announcements.filter(
    (a) => a.kind === 'Tender / Recruitment'
  ).length;

  const filteredAnnouncements = announcements.filter((item) => {
    if (bulletinTab === 'tenders') return item.kind === 'Tender / Recruitment';
    if (bulletinTab === 'notices') return item.kind !== 'Tender / Recruitment';
    return true;
  });

  const orderedAnnouncements = sortAnnouncementsByRealtime(filteredAnnouncements, nowMs);
  const visibleAnnouncements = orderedAnnouncements.slice(0, 3);
  const orderedEvents = sortEventsChronologically(events, nowMs)
    .filter((evt) => isEventUpcoming(evt, nowMs))
    .slice(0, 3);

  const hasAnnouncements = announcements.length > 0;
  const hasUpcomingEvents = orderedEvents.length > 0;

  const handleDownloadPoster = async (item: SchoolAnnouncement) => {
    if (downloadingId) return;
    setDownloadingId(item.id);
    const res = await downloadNoticePoster(item, schoolProfile);
    setDownloadingId(null);
    if (res.ok) {
      setSavedId(item.id);
      window.setTimeout(() => setSavedId((curr) => (curr === item.id ? null : curr)), 2200);
    }
  };

  if (!hasAnnouncements && !hasUpcomingEvents) {
    return null;
  }

  return (
    <section
      aria-label={
        hasUpcomingEvents
          ? 'Official noticeboard, procurement tenders, and upcoming school events'
          : 'Official noticeboard and procurement tenders'
      }
      className="border-b border-[#E4DFD5] bg-white py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Official Noticeboard & Procurement Tenders */}
          {hasAnnouncements && (
            <div
              className={`flex min-w-0 flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-5 sm:p-7 ${
                hasUpcomingEvents ? 'lg:col-span-7' : 'lg:col-span-12'
              }`}
            >
            <div>
              <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Official Bulletin &amp; Procurement
                  </p>
                  <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#0E233F]">
                    Noticeboard &amp; Active Tenders
                  </h2>
                </div>

                <div
                  role="group"
                  aria-label="Filter homepage bulletin by notices or tenders"
                  className="inline-flex max-w-full flex-wrap gap-1 self-start rounded-md border border-[#E4DFD5] bg-white p-1"
                >
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'notices', label: 'Circulars' },
                      {
                        id: 'tenders',
                        label:
                          openTendersCount > 0
                            ? `Open Tenders (${openTendersCount})`
                            : totalTendersCount > 0
                            ? `Tenders (${totalTendersCount})`
                            : 'Tenders',
                      },
                    ] as const
                  ).map((tab) => {
                    const active = bulletinTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setBulletinTab(tab.id)}
                        className={`min-h-[36px] whitespace-nowrap rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#0E233F] text-white'
                            : 'text-[#4E5968] hover:text-[#0E233F]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {visibleAnnouncements.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#4E5968]">
                  No notices or tenders are currently listed in this category.
                </div>
              ) : (
                <div className="mt-2 divide-y divide-[#E4DFD5]">
                  {visibleAnnouncements.map((item) => {
                    const realtime = getAnnouncementRealtimeStatus(item, nowMs);
                    const isDownloading = downloadingId === item.id;
                    const isSaved = savedId === item.id;
                    return (
                      <article
                        key={item.id}
                        className={`flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-start ${
                          realtime.isClosed ? 'opacity-75' : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#4E5968]">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#7D1D25]">
                              {realtime.isTender ? (
                                <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              ) : (
                                <Megaphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              )}
                              <span>{item.kind}</span>
                            </span>
                            {realtime.label && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={`font-semibold ${
                                    realtime.isClosed ? 'text-[#64748B]' : 'text-[#0F766E]'
                                  }`}
                                >
                                  {realtime.label}
                                </span>
                              </>
                            )}
                            {realtime.countdownText && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono text-[11px] font-medium text-[#0E233F] tabular-nums">
                                  {realtime.countdownText}
                                </span>
                              </>
                            )}
                            {item.tenderRef && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono text-[#0E233F]">{item.tenderRef}</span>
                              </>
                            )}
                            {item.effectiveDate && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{item.effectiveDate}</span>
                              </>
                            )}
                          </p>

                          <button
                            type="button"
                            onClick={() => onOpenAnnouncement(item)}
                            className="mt-1.5 block text-left font-serif text-base font-bold leading-snug text-[#0E233F] transition-colors hover:text-[#7D1D25] sm:text-lg"
                          >
                            {item.title}
                          </button>

                          {item.body && (
                            <p className="mt-1 line-clamp-2 max-w-[65ch] text-xs leading-relaxed text-[#4E5968] sm:text-sm">
                              {item.body}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenAnnouncement(item)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E233F] transition-colors hover:border-[#0E233F] hover:bg-[#0E233F] hover:text-white"
                          >
                            <span>
                              {item.posterImage && !item.body.trim()
                                ? 'View Poster'
                                : realtime.isTender
                                  ? 'Tender Brief'
                                  : 'Read Notice'}
                            </span>
                          </button>

                          {item.posterImage && (
                            <button
                              type="button"
                              onClick={() => handleDownloadPoster(item)}
                              disabled={isDownloading}
                              title={`Download poster for ${item.title}`}
                              aria-label={`Download poster for ${item.title}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D6CFC2] bg-white text-[#0E233F] transition-colors hover:bg-[#F2EFE9] disabled:opacity-60"
                            >
                              {isSaved ? (
                                <Check className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                              ) : (
                                <Download className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DFD5] pt-4">
              <button
                type="button"
                onClick={() =>
                  onNavigate('announcements', {
                    announcementFilter:
                      bulletinTab === 'tenders' ? 'Tender / Recruitment' : 'All',
                  })
                }
                className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-[#7D1D25] transition-colors hover:text-[#5F1319]"
              >
                <span>
                  {bulletinTab === 'tenders'
                    ? 'Open All Procurement Tenders'
                    : `View All Official Notices & Tenders (${announcements.length})`}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {bulletinTab !== 'tenders' && totalTendersCount > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('announcements', {
                      announcementFilter: 'Tender / Recruitment',
                    })
                  }
                  className="text-xs font-semibold text-[#0E233F] hover:text-[#7D1D25] hover:underline"
                >
                  Open Tenders ({openTendersCount}/{totalTendersCount}) →
                </button>
              )}
            </div>
          </div>
          )}

          {/* Right Column: Upcoming School Events Calendar (hidden when no upcoming events exist) */}
          {hasUpcomingEvents && (
          <div
            className={`flex min-w-0 flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-5 sm:p-7 ${
              hasAnnouncements ? 'lg:col-span-5' : 'lg:col-span-12'
            }`}
          >
            <div>
              <div className="flex items-end justify-between gap-3 border-b border-[#E4DFD5] pb-5">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Real-Time Term Calendar
                  </p>
                  <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#0E233F]">
                    Upcoming School Events
                  </h2>
                </div>
                <Calendar className="h-5 w-5 shrink-0 text-[#0E233F]" aria-hidden="true" />
              </div>

              {orderedEvents.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#4E5968]">
                  No scheduled events are currently posted.
                </div>
              ) : (
                <div className="mt-2 divide-y divide-[#E4DFD5]">
                  {orderedEvents.map((evt) => {
                    const evtStatus = getEventRealtimeStatus(evt, nowMs);
                    const eligibility = getEventRsvpEligibility(evt);
                    return (
                      <article
                        key={evt.id}
                        className={`py-4 ${evtStatus.isUpcoming ? '' : 'opacity-75'}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-semibold text-[#7D1D25]">
                              <span>{evt.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{evt.date}</span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  evtStatus.isUpcoming ? 'text-[#0F766E]' : 'text-[#64748B]'
                                }
                              >
                                {evtStatus.countdownText}
                              </span>
                            </p>
                            <h3 className="mt-1 font-serif text-base font-bold leading-snug text-[#0E233F]">
                              {evt.title}
                            </h3>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4E5968]">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock className="h-3.5 w-3.5 text-[#0E233F]" aria-hidden="true" />
                                {evt.time}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-[#0E233F]" aria-hidden="true" />
                                {evt.venue}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs font-medium text-[#0E233F]">
                              Target Group: <span className="font-normal text-[#4E5968]">{evt.audience}</span>
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {evt.rsvpAvailable && evtStatus.isUpcoming ? (
                            <button
                              type="button"
                              onClick={() => onOpenRsvp(evt)}
                              className="inline-flex min-h-[38px] items-center justify-center rounded-md bg-[#7D1D25] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319]"
                            >
                              {eligibility.buttonLabel}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onNavigate('events')}
                              className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-[#D6CFC2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]"
                            >
                              {evtStatus.isUpcoming ? 'Invitation Only · View Details' : 'Event Concluded'}
                            </button>
                          )}

                          {evtStatus.isUpcoming && (
                            <button
                              type="button"
                              onClick={() => downloadEventIcs(evt, schoolName)}
                              title="Add event to calendar (.ics)"
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D6CFC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
                            >
                              <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Save Date</span>
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E4DFD5] pt-4">
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-[#7D1D25] transition-colors hover:text-[#5F1319]"
              >
                <span>Full Events &amp; Honours Calendar</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="text-xs font-semibold text-[#0E233F] hover:text-[#7D1D25] hover:underline"
              >
                Term Dates →
              </button>
            </div>
          </div>
          )}
        </div>
      </div>
    </section>
  );
}
