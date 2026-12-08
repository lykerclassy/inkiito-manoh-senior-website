import { useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, Pin, Plus, Trash2 } from 'lucide-react';
import { MEDIA_PRESETS } from '../data/schoolData';
import type {
  AnnouncementKind,
  MediaPresetKey,
  PageRoute,
  SchoolAnnouncement,
} from '../types/school';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';

interface AnnouncementsPageProps {
  announcements: SchoolAnnouncement[];
  onAddAnnouncement: (item: SchoolAnnouncement) => void;
  onTogglePin: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
  onOpenModal: (item: SchoolAnnouncement) => void;
  onNavigate: (route: PageRoute) => void;
}

type KindFilter = 'All' | AnnouncementKind;
const MEDIA_KEYS = Object.keys(MEDIA_PRESETS) as MediaPresetKey[];

export function AnnouncementsPage({
  announcements,
  onAddAnnouncement,
  onTogglePin,
  onDeleteAnnouncement,
  onOpenModal,
  onNavigate,
}: AnnouncementsPageProps) {
  const [filter, setFilter] = useState<KindFilter>('All');
  const [composerOpen, setComposerOpen] = useState(false);

  const [kind, setKind] = useState<AnnouncementKind>('Announcement');
  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState('All School Community');
  const [effectiveDate, setEffectiveDate] = useState('');
  const [body, setBody] = useState('');
  const [posterPreset, setPosterPreset] = useState<'' | MediaPresetKey>('');
  const [uploadedPoster, setUploadedPoster] = useState('');
  const [posterAlt, setPosterAlt] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [targetRoute, setTargetRoute] = useState<PageRoute>('admissions');
  const [pinned, setPinned] = useState(true);
  const [error, setError] = useState('');
  const [justPublishedTitle, setJustPublishedTitle] = useState<string | null>(null);

  const filtered =
    filter === 'All'
      ? announcements
      : announcements.filter((item) => item.kind === filter);

  const activePosterPreview =
    uploadedPoster || (posterPreset ? MEDIA_PRESETS[posterPreset].image : '');

  const handlePosterFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid poster image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 1_200_000) {
      setError('Please select a poster image smaller than 1.2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPoster(reader.result);
        setError('');
      }
    };
    reader.onerror = () => {
      setError('Could not read the selected poster file.');
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !effectiveDate.trim() || !body.trim()) {
      setError('Please enter a headline, effective date/deadline, and notice details.');
      return;
    }
    if (body.trim().length < 15) {
      setError('Please provide at least 15 characters in the notice description.');
      return;
    }

    const todayFormatted = new Intl.DateTimeFormat('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    const resolvedPoster =
      uploadedPoster.trim() || (posterPreset ? MEDIA_PRESETS[posterPreset].image : '');

    const newItem: SchoolAnnouncement = {
      id: `ann-custom-${Date.now()}`,
      kind,
      title: title.trim(),
      audience: audience.trim() || 'All School Community',
      publishedDate: todayFormatted,
      effectiveDate: effectiveDate.trim(),
      body: body.trim(),
      posterImage: resolvedPoster || undefined,
      posterAlt:
        resolvedPoster
          ? posterAlt.trim() || `${title.trim()} — Inkiito Manoh Senior School poster`
          : undefined,
      ctaLabel: ctaLabel.trim() || undefined,
      targetRoute: ctaLabel.trim() ? targetRoute : undefined,
      pinned,
      isCustom: true,
    };

    onAddAnnouncement(newItem);
    setJustPublishedTitle(newItem.title);
    setTitle('');
    setEffectiveDate('');
    setBody('');
    setPosterPreset('');
    setUploadedPoster('');
    setPosterAlt('');
    setCtaLabel('');
    setError('');
    setComposerOpen(false);
  };

  return (
    <div>
      <PageHeader
        kicker="Official Bulletins, Adverts & Notices"
        title="School Announcements, Adverts & Public Tenders"
        description="Stay informed on admissions openings, termly schedules, procurement tenders, and community notices—or publish a new school announcement or advert with an optional poster."
        currentPageLabel="Notices & Adverts"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Toolbar: Filters + Publish CTA */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center">
            <div
              role="group"
              aria-label="Filter notices and adverts by type"
              className="flex flex-wrap gap-1.5 self-start rounded-lg bg-[#F1F5F9] p-1"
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
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {tab === 'All' ? 'All Notices' : tab}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white"
              >
                Open Full Admin CMS
              </button>

              <button
                type="button"
                onClick={() => {
                  setComposerOpen((prev) => !prev);
                  setJustPublishedTitle(null);
                }}
                aria-expanded={composerOpen}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start whitespace-nowrap rounded-md bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A] lg:self-auto"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{composerOpen ? 'Hide Notice Composer' : 'Post Announcement / Advert'}</span>
              </button>
            </div>
          </div>

          {/* Published Confirmation Banner */}
          {justPublishedTitle && (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 flex items-center gap-3 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 text-sm text-[#0B1F3A]"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#7A1C24]" aria-hidden="true" />
              <p>
                Published <span className="font-semibold">“{justPublishedTitle}”</span> to the
                Inkiito Manoh notice board.
              </p>
            </div>
          )}

          {/* Create Announcement / Advert Composer */}
          {composerOpen && (
            <div className="mt-8 rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                Notice &amp; Advert Composer
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0B1F3A]">
                Publish a New School Announcement or Advert
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Posted items appear immediately on this board, in the Homepage slider, and in the
                responsive popup modal—with optional poster or photo attachments.
              </p>

              <form onSubmit={handlePublish} className="mt-6 space-y-5" noValidate>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label
                      htmlFor="ann-kind"
                      className="block text-sm font-medium text-[#0B1F3A]"
                    >
                      Notice Type *
                    </label>
                    <select
                      id="ann-kind"
                      value={kind}
                      onChange={(e) => setKind(e.target.value as AnnouncementKind)}
                      className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                    >
                      <option value="Announcement">Announcement</option>
                      <option value="School Advert">School Advert</option>
                      <option value="Admissions Notice">Admissions Notice</option>
                      <option value="Tender / Recruitment">Tender / Recruitment</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ann-audience"
                      className="block text-sm font-medium text-[#0B1F3A]"
                    >
                      Target Audience
                    </label>
                    <select
                      id="ann-audience"
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                    >
                      <option>All School Community</option>
                      <option>Prospective Grade 10 Families</option>
                      <option>Enrolled Parents &amp; Guardians</option>
                      <option>Students &amp; Prefects</option>
                      <option>Suppliers &amp; Teaching Applicants</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ann-date"
                      className="block text-sm font-medium text-[#0B1F3A]"
                    >
                      Effective Date / Deadline *
                    </label>
                    <input
                      id="ann-date"
                      type="text"
                      required
                      value={effectiveDate}
                      onChange={(e) => setEffectiveDate(e.target.value)}
                      placeholder="e.g. Deadline: 15 Jan 2027"
                      className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ann-title"
                    className="block text-sm font-medium text-[#0B1F3A]"
                  >
                    Headline / Advert Title *
                  </label>
                  <input
                    id="ann-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Vacancy: Senior Physics & Computer Science Teacher (TSC Registered)"
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ann-body"
                    className="block text-sm font-medium text-[#0B1F3A]"
                  >
                    Announcement / Advert Details *
                  </label>
                  <textarea
                    id="ann-body"
                    rows={4}
                    required
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Include key dates, eligibility, instructions, or venue details..."
                    className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A]"
                  />
                </div>

                {/* Optional Poster / Image Attachment */}
                <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    Attach Poster or Flyer Image (Optional)
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Upload a JPG/PNG school poster (max 1.2 MB) or select a campus photo preset.
                  </p>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="ann-poster-upload"
                        className="block text-xs font-medium text-[#0B1F3A]"
                      >
                        Upload Poster File
                      </label>
                      <input
                        id="ann-poster-upload"
                        type="file"
                        accept="image/*"
                        onChange={handlePosterFileChange}
                        className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-[#F8FAFC] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0B1F3A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ann-poster-preset"
                        className="block text-xs font-medium text-[#0B1F3A]"
                      >
                        Or Select School Photo Preset
                      </label>
                      <select
                        id="ann-poster-preset"
                        value={posterPreset}
                        onChange={(e) => {
                          setPosterPreset(e.target.value as '' | MediaPresetKey);
                          if (e.target.value) setUploadedPoster('');
                        }}
                        className="mt-1.5 block min-h-[42px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F3A]"
                      >
                        <option value="">No poster attached</option>
                        {MEDIA_KEYS.map((key) => (
                          <option key={key} value={key}>
                            {MEDIA_PRESETS[key].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {activePosterPreview && (
                    <div className="mt-4 flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                      <div className="h-24 w-36 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-[#F8FAFC]">
                        <ImageWithFallback
                          src={activePosterPreview}
                          alt="Attached poster preview"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-2">
                        <input
                          type="text"
                          value={posterAlt}
                          onChange={(e) => setPosterAlt(e.target.value)}
                          aria-label="Poster description alt text"
                          placeholder="Optional poster description (for accessibility & SEO)"
                          className="block min-h-[40px] w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-[#0B1F3A]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedPoster('');
                            setPosterPreset('');
                            setPosterAlt('');
                          }}
                          className="text-xs font-semibold text-[#7A1C24] underline"
                        >
                          Remove Poster Attachment
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="ann-cta"
                      className="block text-sm font-medium text-[#0B1F3A]"
                    >
                      Optional Action Button Label
                    </label>
                    <input
                      id="ann-cta"
                      type="text"
                      value={ctaLabel}
                      onChange={(e) => setCtaLabel(e.target.value)}
                      placeholder="e.g. Apply Now or Contact Office"
                      className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ann-route"
                      className="block text-sm font-medium text-[#0B1F3A]"
                    >
                      Action Destination Page
                    </label>
                    <select
                      id="ann-route"
                      value={targetRoute}
                      onChange={(e) => setTargetRoute(e.target.value as PageRoute)}
                      className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                    >
                      <option value="admissions">Admissions &amp; Fees Page</option>
                      <option value="contact">Contact Office Page</option>
                      <option value="events">Events &amp; RSVP Page</option>
                      <option value="academics">Academics &amp; CBE Pathways</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <input
                    id="ann-pin"
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#7A1C24]"
                  />
                  <label htmlFor="ann-pin" className="text-sm font-medium text-[#0B1F3A]">
                    Pin as featured notice on Homepage and Secondary Navbar
                  </label>
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-[#7A1C24]">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setComposerOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#0B1F3A] hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5E131A]"
                  >
                    Publish Notice
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Notices & Adverts List */}
          <div className="mt-10 space-y-6">
            {filtered.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-8 text-center">
                <p className="font-serif text-lg font-bold text-[#0B1F3A]">
                  No notices in this category
                </p>
              </div>
            ) : (
              filtered.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-lg border p-6 sm:p-8 ${
                    item.pinned
                      ? 'border-[#0B1F3A] bg-[#F8FAFC]'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                    <div className="flex flex-1 flex-col gap-5 sm:flex-row sm:items-start">
                      {item.posterImage && (
                        <button
                          type="button"
                          onClick={() => onOpenModal(item)}
                          aria-label={`View full poster for ${item.title}`}
                          className="h-44 w-full shrink-0 overflow-hidden rounded-md border border-slate-200 bg-[#F1F5F9] transition-opacity hover:opacity-90 sm:h-32 sm:w-44"
                        >
                          <ImageWithFallback
                            src={item.posterImage}
                            alt={item.posterAlt || `${item.title} poster`}
                            className="h-full w-full object-contain"
                          />
                        </button>
                      )}

                      <div className="max-w-3xl min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500">
                          <span className="font-semibold text-[#7A1C24]">{item.kind}</span>
                          {item.pinned && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="font-semibold text-[#0B1F3A]">Pinned Notice</span>
                            </>
                          )}
                          <span aria-hidden="true"> · </span>
                          <span>{item.audience}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">Posted {item.publishedDate}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-medium text-[#0B1F3A] tabular-nums">
                            {item.effectiveDate}
                          </span>
                        </p>

                        <h2 className="mt-2.5 font-serif text-2xl font-bold text-[#0B1F3A]">
                          {item.title}
                        </h2>

                        <p className="mt-3 text-base leading-relaxed text-slate-600">
                          {item.body}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenModal(item)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.posterImage ? 'View Poster' : 'Popup View'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onTogglePin(item.id)}
                        aria-label={item.pinned ? 'Unpin notice' : 'Pin notice to homepage'}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                          item.pinned
                            ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                            : 'border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-50'
                        }`}
                      >
                        <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.pinned ? 'Pinned' : 'Pin'}</span>
                      </button>

                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteAnnouncement(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#7A1C24] hover:bg-slate-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {item.ctaLabel && item.targetRoute && (
                    <div className="mt-5 border-t border-slate-200 pt-4">
                      <button
                        type="button"
                        onClick={() => onNavigate(item.targetRoute!)}
                        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7A1C24] hover:text-[#5E131A]"
                      >
                        <span>{item.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
