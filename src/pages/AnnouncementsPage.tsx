import { useEffect, useState } from 'react';
import { ArrowRight, Check, Download, Eye, Search } from 'lucide-react';
import { SCHOOL_PROFILE } from '../data/schoolData';
import { useLiveClock } from '../hooks/useLiveClock';
import type {
  AnnouncementKind,
  PageRoute,
  SchoolAnnouncement,
  SchoolProfile,
} from '../types/school';
import {
  downloadNoticePoster,
  getAnnouncementRealtimeStatus,
  sortAnnouncementsByRealtime,
} from '../utils/schoolUtils';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';

interface AnnouncementsPageProps {
  schoolProfile?: SchoolProfile;
  announcements: SchoolAnnouncement[];
  initialFilter?: 'All' | AnnouncementKind;
  onOpenModal: (item: SchoolAnnouncement) => void;
  onNavigate: (route: PageRoute) => void;
}

type KindFilter = 'All' | AnnouncementKind;

export function AnnouncementsPage({
  schoolProfile = SCHOOL_PROFILE,
  announcements,
  initialFilter = 'All',
  onOpenModal,
  onNavigate,
}: AnnouncementsPageProps) {
  const [filter, setFilter] = useState<KindFilter>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const nowMs = useLiveClock(30_000);

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = sortAnnouncementsByRealtime(
    announcements
      .filter((item) => (filter === 'All' ? true : item.kind === filter))
      .filter((item) => {
        if (!normalizedQuery) return true;
        const haystack = [
          item.title,
          item.body,
          item.audience,
          item.effectiveDate,
          item.tenderRef ?? '',
          item.tenderCategory ?? '',
          item.submissionPlace ?? '',
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }),
    nowMs
  );

  const handleDownloadPoster = async (item: SchoolAnnouncement) => {
    if (downloadingId) return;
    setDownloadingId(item.id);
    const res = await downloadNoticePoster(item, schoolProfile);
    setDownloadingId(null);
    if (res.ok) {
      setSavedId(item.id);
      window.setTimeout(() => setSavedId((curr) => (curr === item.id ? null : curr)), 2400);
    }
  };

  return (
    <div>
      <PageHeader
        kicker="Official Bulletins & Public Tenders"
        title="School Notices, Circulars & Procurement Tenders"
        description="View official school announcements, Grade 10 admissions bulletins, procurement tenders, and parent circulars published by the administration."
        currentPageLabel="Notices & Tenders"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-6 xl:flex-row xl:items-center">
            <div
              role="group"
              aria-label="Filter notices and circulars by type"
              className="flex flex-wrap gap-1.5 self-start rounded-lg bg-[#F2EFE9] p-1"
            >
              {(
                [
                  'All',
                  'School Advert',
                  'Announcement',
                  'Admissions Notice',
                  'Tender / Recruitment',
                ] as const
              ).map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0E233F] text-white'
                        : 'text-[#4E5968] hover:text-[#0E233F]'
                    }`}
                  >
                    {tab === 'All' ? 'All Notices' : tab}
                  </button>
                );
              })}
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center xl:w-auto">
              <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-initial">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notices or tender ref..."
                  aria-label="Search notices, circulars, or tender reference"
                  className="min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] pr-3 pl-9 text-xs text-[#0E233F] placeholder:text-[#64748B] focus:border-[#0E233F] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319]"
              >
                <span>Events Calendar</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-10">
            {filtered.length === 0 ? (
              <div className="mx-auto max-w-2xl rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-8 text-center">
                <p className="font-serif text-lg font-bold text-[#0E233F]">
                  No notices match your current filter
                </p>
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mt-3 text-xs font-semibold text-[#7D1D25] hover:underline"
                  >
                    Clear search filter
                  </button>
                )}
              </div>
            ) : (
              <div
                className={
                  filtered.length === 1
                    ? 'mx-auto max-w-3xl'
                    : 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8'
                }
              >
                {filtered.map((item) => {
                  const realtime = getAnnouncementRealtimeStatus(item, nowMs);
                  const isDownloading = downloadingId === item.id;
                  const isSaved = savedId === item.id;
                  return (
                    <article
                      key={item.id}
                      className={`flex h-full flex-col justify-between rounded-lg border p-6 sm:p-7 ${
                        realtime.isClosed
                          ? 'border-[#E4DFD5] bg-[#FAF8F5]/70 opacity-85'
                          : item.pinned
                          ? 'border-[#0E233F] bg-[#FAF8F5]'
                          : 'border-[#E4DFD5] bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#4E5968]">
                          <span className="font-semibold text-[#7D1D25]">{item.kind}</span>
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
                              <span className="font-mono font-semibold text-[#0E233F]">
                                {item.tenderRef}
                              </span>
                            </>
                          )}
                          {item.pinned && !realtime.isClosed && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#0E233F]">Pinned Notice</span>
                            </>
                          )}
                        </p>

                        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4E5968]">
                          <span>{item.audience}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">Posted {item.publishedDate}</span>
                          {item.effectiveDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#0E233F] tabular-nums">
                                {item.effectiveDate}
                              </span>
                            </>
                          )}
                        </p>

                        <h2 className="mt-3 font-serif text-xl leading-snug font-bold text-[#0E233F] sm:text-2xl">
                          {item.title}
                        </h2>

                        {item.posterImage && (
                          <button
                            type="button"
                            onClick={() => onOpenModal(item)}
                            aria-label={`View full poster for ${item.title}`}
                            className="mt-4 block h-64 w-full overflow-hidden rounded-md border border-[#E4DFD5] bg-[#FAF8F5] transition-opacity hover:opacity-90 sm:h-72"
                          >
                            <ImageWithFallback
                              src={item.posterImage}
                              alt={item.posterAlt || `${item.title} poster`}
                              className="h-full w-full object-contain"
                            />
                          </button>
                        )}

                        {item.body && (
                          <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-[#4E5968] sm:text-base">
                            {item.body}
                          </p>
                        )}

                        {realtime.isTender && (item.tenderCategory || item.submissionPlace) && (
                          <dl className="mt-4 grid gap-3 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-3.5 text-xs sm:grid-cols-2">
                            {item.tenderCategory && (
                              <div>
                                <dt className="font-semibold text-[#4E5968]">
                                  Procurement Category
                                </dt>
                                <dd className="mt-0.5 font-medium text-[#0E233F]">
                                  {item.tenderCategory}
                                </dd>
                              </div>
                            )}
                            {item.submissionPlace && (
                              <div>
                                <dt className="font-semibold text-[#4E5968]">
                                  Tender Submission Desk
                                </dt>
                                <dd className="mt-0.5 font-medium text-[#0E233F]">
                                  {item.submissionPlace}
                                </dd>
                              </div>
                            )}
                          </dl>
                        )}
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E4DFD5] pt-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenModal(item)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{item.posterImage ? 'View Poster' : 'Open Notice'}</span>
                          </button>

                          {item.posterImage && (
                            <button
                              type="button"
                              onClick={() => handleDownloadPoster(item)}
                              disabled={isDownloading}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#0E233F] bg-[#0E233F] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#17365E] disabled:opacity-60"
                            >
                              {isSaved ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#E5C17B]" aria-hidden="true" />
                                  <span>Saved</span>
                                </>
                              ) : (
                                <>
                                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{isDownloading ? 'Saving...' : 'Download Poster'}</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {item.ctaLabel && item.targetRoute && !realtime.isClosed && (
                          <button
                            type="button"
                            onClick={() => onNavigate(item.targetRoute!)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#7D1D25] hover:text-[#5F1319] sm:text-sm"
                          >
                            <span>{item.ctaLabel}</span>
                            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
