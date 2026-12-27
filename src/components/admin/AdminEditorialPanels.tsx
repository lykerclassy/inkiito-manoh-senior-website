import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Globe,
  Images,
  Pin,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import { HERO_SLIDES, MEDIA_PRESETS, NEWS_CATEGORIES, resolveNewsImage } from '../../data/schoolData';
import type {
  AchievementItem,
  AnnouncementKind,
  CloudinaryConfig,
  EventRsvpRole,
  HeroSlide,
  MediaPresetKey,
  PageRoute,
  PageSEOConfig,
  SchoolAnnouncement,
  SchoolCmsState,
  SchoolEvent,
  SchoolNewsPost,
  SiteAvailabilityConfig,
} from '../../types/school';
import {
  EVENT_RSVP_ROLES,
  generateNewsSlug,
  getAnnouncementRealtimeStatus,
  getEventRsvpEligibility,
  getNewsPostSlug,
} from '../../utils/schoolUtils';
import {
  isCloudinaryConfigured,
  uploadCmsImageAsset,
} from '../../utils/cloudinaryUpload';
import { ImageWithFallback } from '../ImageWithFallback';

const ALL_MEDIA_KEYS = Object.keys(MEDIA_PRESETS) as MediaPresetKey[];

function normalizeOptionalNewsUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  return `https://${trimmed}`;
}

const ROUTE_LABELS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home Page (/)' },
  { route: 'about', label: 'About & Heritage (/about)' },
  { route: 'academics', label: 'Academics & CBE (/academics)' },
  { route: 'events', label: 'Events & Achievements (/events)' },
  { route: 'admissions', label: 'Admissions & Fees (/admissions)' },
  { route: 'news', label: 'School News (/news)' },
  { route: 'campus-life', label: 'Campus Life (/campus-life)' },
  { route: 'gallery', label: 'Photo Gallery (/gallery)' },
  { route: 'announcements', label: 'Notices & Adverts (/announcements)' },
  { route: 'contact', label: 'Contact Office (/contact)' },
  { route: 'privacy', label: 'Privacy Policy (/privacy)' },
  { route: 'cookies', label: 'Cookie Policy (/cookies)' },
  { route: 'terms', label: 'Terms of Use (/terms)' },
];

function formatKenyanDate(isoDate?: string): string {
  const dateObj = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(dateObj.getTime())) {
    return new Intl.DateTimeFormat('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date());
  }
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dateObj);
}

async function handleImageUpload(
  file: File,
  cloudinaryConfig: CloudinaryConfig | undefined,
  setBusy: (busy: boolean) => void,
  onSuccess: (url: string, note: string) => void,
  onError: (msg: string) => void
) {
  setBusy(true);
  try {
    const result = await uploadCmsImageAsset(file, cloudinaryConfig);
    if (result.ok) {
      onSuccess(result.url, result.sizeLabel);
    } else {
      onError(result.error);
    }
  } finally {
    setBusy(false);
  }
}

// ==================== 1. NEWS & SEO ARTICLES ====================
interface AdminNewsPanelProps {
  posts: SchoolNewsPost[];
  cloudinaryConfig?: CloudinaryConfig;
  onAdd: (post: SchoolNewsPost) => Promise<{ ok: boolean; error?: string }> | void;
  onUpdate: (post: SchoolNewsPost) => Promise<{ ok: boolean; error?: string }> | void;
  onDelete: (id: string) => Promise<{ ok: boolean; error?: string }> | void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

export function AdminNewsPanel({
  posts,
  cloudinaryConfig,
  onAdd,
  onUpdate,
  onDelete,
  onNotifySuccess,
  onNotifyError,
}: AdminNewsPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<SchoolNewsPost['category']>('Student Life');
  const [author, setAuthor] = useState('Inkiito Manoh Editorial Desk');
  const [authorRole, setAuthorRole] = useState('School & Education Communications');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [isoDate, setIsoDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [readTime, setReadTime] = useState('4 min read');
  const [excerpt, setExcerpt] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [imageKey, setImageKey] = useState<SchoolNewsPost['imageKey']>('campus');
  const [customImage, setCustomImage] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadNote, setUploadNote] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [featured, setFeatured] = useState(false);
  const [savingPost, setSavingPost] = useState(false);

  const previewSlug = generateNewsSlug(slug || title) || 'your-article-slug';

  const categoryOptions = NEWS_CATEGORIES.includes(category)
    ? NEWS_CATEGORIES
    : [...NEWS_CATEGORIES, category];

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setCategory('Student Life');
    setAuthor('Inkiito Manoh Editorial Desk');
    setAuthorRole('School & Education Communications');
    setSourceName('');
    setSourceUrl('');
    setIsoDate(new Date().toISOString().split('T')[0]);
    setReadTime('4 min read');
    setExcerpt('');
    setBodyText('');
    setImageKey('campus');
    setCustomImage('');
    setUploadNote('');
    setImageAlt('');
    setSeoKeywords('');
    setFeatured(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !excerpt.trim() || !bodyText.trim()) {
      onNotifyError('Please enter a headline, summary excerpt, and full article body.');
      return;
    }
    const paragraphs = bodyText
      .split(/\n\s*\n|\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const normalizedSlug = generateNewsSlug(slug || title);
    const normalizedSourceUrl = normalizeOptionalNewsUrl(sourceUrl);
    const normalizedCustomImage = customImage.trim().startsWith('data:')
      ? customImage.trim()
      : normalizeOptionalNewsUrl(customImage);

    const payload: SchoolNewsPost = {
      id: editingId ?? `news-cms-${Date.now()}`,
      slug: normalizedSlug || undefined,
      title: title.trim(),
      category: category || 'Student Life',
      publishedDate: formatKenyanDate(isoDate),
      isoDate: isoDate || new Date().toISOString().split('T')[0],
      readTime: readTime.trim() || '3 min read',
      author: author.trim() || 'Editorial Desk',
      authorRole: authorRole.trim() || 'Communications',
      sourceName: sourceName.trim() || undefined,
      sourceUrl: normalizedSourceUrl || undefined,
      excerpt: excerpt.trim(),
      body: paragraphs,
      imageKey,
      customImage: normalizedCustomImage || undefined,
      imageAlt: imageAlt.trim() || MEDIA_PRESETS[imageKey]?.defaultAlt || title.trim(),
      seoKeywords: seoKeywords.trim() || undefined,
      featured,
    };

    setSavingPost(true);
    try {
      const result = editingId ? await onUpdate(payload) : await onAdd(payload);
      if (result && !result.ok) {
        onNotifyError(
          result.error ||
            'Article saved locally, but live cloud publishing failed. Please sign in again or check image size.'
        );
        return;
      }

      if (editingId) {
        onNotifySuccess(`Updated & published “${payload.title}”.`, {
          action: 'Updated News',
          section: 'School & Education News',
        });
      } else {
        onNotifySuccess(`Published “${payload.title}” at /news/${getNewsPostSlug(payload)}.`, {
          action: 'Published News',
          section: 'School & Education News',
        });
      }
      resetForm();
    } finally {
      setSavingPost(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        noValidate
        onSubmit={(e) => void handleSubmit(e)}
        className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
      >
        <div>
          <h2 className="font-serif text-xl font-bold text-[#0E233F]">
            {editingId ? 'Edit News & Education Dispatch' : 'Publish School or Education News'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#4A5568]">
            Publish both campus stories and timely Kenya education news (KJSEA results, Senior
            School selection, KNEC &amp; CBE updates) to grow Google Search visibility.
          </p>
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="block text-xs font-semibold text-[#0E233F]">Headline *</label>
            <span className="text-[11px] tabular-nums text-[#4A5568]">
              {title.trim().length}/70 SEO chars
            </span>
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. 2026 KJSEA Results Released: Grade 10 School Selection Guide"
            className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0E233F]">
            SEO Article URL Slug (Optional)
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="Auto-generated from headline if left blank"
            className="mt-1 min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 font-mono text-xs"
          />
          <p className="mt-1 truncate font-mono text-[11px] text-[#4A5568]">
            Live URL: /news/{previewSlug}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SchoolNewsPost['category'])}
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Publish Date</label>
            <input
              type="date"
              value={isoDate}
              onChange={(e) => setIsoDate(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Author / Desk</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Author Role</label>
            <input
              type="text"
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              placeholder="e.g. CBE Transition Advisory"
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">
              Official Source / Body (Optional)
            </label>
            <input
              type="text"
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="e.g. Ministry of Education / KNEC"
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Read Time</label>
            <input
              type="text"
              value={readTime}
              onChange={(e) => setReadTime(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0E233F]">
            Official Circular / Source Link (Optional)
          </label>
          <input
            type="text"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://selection.education.go.ke or https://knec.ac.ke"
            className="mt-1 min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 font-mono text-xs"
          />
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="block text-xs font-semibold text-[#0E233F]">Summary Excerpt *</label>
            <span className="text-[11px] tabular-nums text-[#4A5568]">
              {excerpt.trim().length}/160 Google snippet chars
            </span>
          </div>
          <textarea
            rows={2}
            required
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Concise summary shown on News cards and Google Search meta description..."
            className="mt-1 w-full rounded-md border border-[#D4CEC2] bg-white p-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0E233F]">
            Article Body * (separate paragraphs with a blank line)
          </label>
          <textarea
            rows={6}
            required
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            placeholder="Write clear, helpful paragraphs for parents, learners, and prospective families..."
            className="mt-1 w-full rounded-md border border-[#D4CEC2] bg-white p-2.5 text-sm"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Campus Photo Preset</label>
            <select
              value={imageKey}
              onChange={(e) => setImageKey(e.target.value as SchoolNewsPost['imageKey'])}
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            >
              {ALL_MEDIA_KEYS.map((k) => (
                <option key={k} value={k}>
                  {MEDIA_PRESETS[k].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">
              Custom Photo {isCloudinaryConfigured(cloudinaryConfig) ? '(Cloudinary HD)' : '(Auto-Optimized)'}
            </label>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <label className="relative inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 overflow-hidden rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5]">
                <Upload className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                <span>{uploadingImage ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void handleImageUpload(
                        file,
                        cloudinaryConfig,
                        setUploadingImage,
                        (url, note) => {
                          setCustomImage(url);
                          setUploadNote(note);
                        },
                        onNotifyError
                      );
                    }
                  }}
                  className="sr-only"
                />
              </label>
              {customImage && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomImage('');
                    setUploadNote('');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] bg-white px-2.5 text-xs font-semibold text-[#7D1D25]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
            {(uploadingImage || uploadNote) && (
              <p className="mt-1 text-[11px] font-medium text-[#0F766E]">
                {uploadingImage ? 'Uploading photograph...' : uploadNote}
              </p>
            )}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">
              Or Paste Image URL (Optional)
            </label>
            <input
              type="text"
              value={customImage}
              onChange={(e) => setCustomImage(e.target.value)}
              placeholder="https://..."
              className="mt-1 min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">
              Image Alt Text
            </label>
            <input
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              placeholder="Describe the photograph"
              className="mt-1 min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>
        </div>
        {customImage && (
          <div className="flex min-w-0 items-center gap-3 rounded-md border border-[#D4CEC2] bg-white p-2.5">
            <ImageWithFallback
              src={customImage}
              alt={imageAlt || title || 'News photo preview'}
              className="h-12 w-16 shrink-0 rounded object-cover"
            />
            <span className="min-w-0 truncate text-xs font-medium text-[#0E233F]">
              Custom cover image active
            </span>
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-[#0E233F]">
            SEO Keywords (comma-separated search terms)
          </label>
          <input
            type="text"
            value={seoKeywords}
            onChange={(e) => setSeoKeywords(e.target.value)}
            placeholder="KJSEA results 2026, Senior School selection Kenya, Grade 10 CBE placement"
            className="mt-1 min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
          />
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-[#0E233F]">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-4 w-4 accent-[#7D1D25]"
          />
          <span>Feature at top of School &amp; Education News</span>
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={savingPost}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61141B] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {savingPost ? 'Publishing…' : editingId ? 'Save Changes' : 'Publish Article'}
            </span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[42px] rounded-md border border-[#D4CEC2] bg-white px-4 text-xs font-semibold text-[#0E233F]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="min-w-0 space-y-3 lg:col-span-7">
        {posts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#D4CEC2] bg-white p-10 text-center text-sm text-[#4A5568]">
            No news articles published. Use the form on the left to publish one.
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col justify-between gap-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <div className="flex min-w-0 items-start gap-4">
                <ImageWithFallback
                  src={resolveNewsImage(post)}
                  alt={post.imageAlt}
                  className="h-16 w-20 shrink-0 rounded object-cover"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#7D1D25]">
                    {post.category} · {post.publishedDate} {post.featured ? '· Featured' : ''}
                  </p>
                  <h3 className="font-serif text-base font-bold text-[#0E233F]">{post.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#4A5568]">{post.excerpt}</p>
                  <p className="mt-1 truncate font-mono text-[11px] text-[#4A5568]">
                    /news/{getNewsPostSlug(post)}
                    {post.sourceName ? ` · Source: ${post.sourceName}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(post.id);
                    setTitle(post.title);
                    setSlug(post.slug ?? getNewsPostSlug(post));
                    setCategory(post.category);
                    setAuthor(post.author);
                    setAuthorRole(post.authorRole);
                    setSourceName(post.sourceName ?? '');
                    setSourceUrl(post.sourceUrl ?? '');
                    setIsoDate(post.isoDate);
                    setReadTime(post.readTime);
                    setExcerpt(post.excerpt);
                    setBodyText(post.body.join('\n\n'));
                    setImageKey(post.imageKey);
                    setCustomImage(post.customImage ?? '');
                    setUploadNote('');
                    setImageAlt(post.imageAlt);
                    setSeoKeywords(post.seoKeywords ?? '');
                    setFeatured(Boolean(post.featured));
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#0E233F]"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void Promise.resolve(onDelete(post.id)).then((res) => {
                      if (res && !res.ok) {
                        onNotifyError(res.error || 'Unable to delete article from cloud.');
                        return;
                      }
                      onNotifySuccess(`Deleted news article “${post.title}”.`);
                    });
                  }}
                  aria-label={`Delete ${post.title}`}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ==================== 2. NOTICES & ADVERTS ====================
interface AdminNoticesPanelProps {
  announcements: SchoolAnnouncement[];
  cloudinaryConfig?: CloudinaryConfig;
  onAdd: (item: SchoolAnnouncement) => void;
  onUpdate: (item: SchoolAnnouncement) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

export function AdminNoticesPanel({
  announcements,
  cloudinaryConfig,
  onAdd,
  onUpdate,
  onTogglePin,
  onDelete,
  onNotifySuccess,
  onNotifyError,
}: AdminNoticesPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPosterOnly, setIsPosterOnly] = useState(false);
  const [kind, setKind] = useState<AnnouncementKind>('Announcement');
  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState('All School Community');
  const [effectiveDate, setEffectiveDate] = useState('');
  const [body, setBody] = useState('');
  const [posterImage, setPosterImage] = useState('');
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [posterUploadNote, setPosterUploadNote] = useState('');
  const [posterAlt, setPosterAlt] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [targetRoute, setTargetRoute] = useState<PageRoute>('admissions');
  const [pinned, setPinned] = useState(true);
  const [promoteAsModal, setPromoteAsModal] = useState(false);
  const [tenderRef, setTenderRef] = useState('');
  const [tenderCategory, setTenderCategory] =
    useState<NonNullable<SchoolAnnouncement['tenderCategory']>>('Supply of Goods');
  const [closingIsoDate, setClosingIsoDate] = useState('');
  const [closingTime, setClosingTime] = useState('17:00');
  const [submissionPlace, setSubmissionPlace] = useState(
    'School Tender Box · Principal’s Administration Block'
  );
  const [tenderClosed, setTenderClosed] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setIsPosterOnly(false);
    setKind('Announcement');
    setTitle('');
    setAudience('All School Community');
    setEffectiveDate('');
    setBody('');
    setPosterImage('');
    setPosterUploadNote('');
    setPosterAlt('');
    setCtaLabel('');
    setTargetRoute('admissions');
    setPinned(true);
    setPromoteAsModal(false);
    setTenderRef('');
    setTenderCategory('Supply of Goods');
    setClosingIsoDate('');
    setClosingTime('17:00');
    setSubmissionPlace('School Tender Box · Principal’s Administration Block');
    setTenderClosed(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPoster = posterImage.trim();

    if (isPosterOnly) {
      if (!title.trim() || !cleanPoster) {
        onNotifyError('Please enter a poster title and upload or attach a poster image.');
        return;
      }
    } else if (!title.trim() || !body.trim()) {
      onNotifyError('Please enter the notice title and full notice text.');
      return;
    }

    const isTender = !isPosterOnly && kind === 'Tender / Recruitment';
    const cleanClosingDate = closingIsoDate.trim();
    const computedEffectiveDate = isPosterOnly
      ? cleanClosingDate
        ? `Until ${cleanClosingDate}`
        : ''
      : effectiveDate.trim();

    const payload: SchoolAnnouncement = {
      id: editingId ?? `ann-cms-${Date.now()}`,
      kind,
      title: title.trim(),
      audience: isPosterOnly ? 'All School Community' : audience.trim() || 'All School Community',
      publishedDate: formatKenyanDate(),
      effectiveDate: computedEffectiveDate,
      body: isPosterOnly ? '' : body.trim(),
      posterImage: cleanPoster || undefined,
      posterAlt: cleanPoster ? posterAlt.trim() || title.trim() : undefined,
      ctaLabel: ctaLabel.trim() || undefined,
      targetRoute: ctaLabel.trim() ? targetRoute : undefined,
      pinned,
      isCustom: true,
      isPosterOnly: isPosterOnly ? true : undefined,
      promoteAsModal: cleanPoster && promoteAsModal ? true : undefined,
      tenderRef: isTender ? tenderRef.trim() || undefined : undefined,
      tenderCategory: isTender ? tenderCategory : undefined,
      closingIsoDate: cleanClosingDate || undefined,
      closingTime: cleanClosingDate ? closingTime.trim() || '17:00' : undefined,
      submissionPlace: isTender ? submissionPlace.trim() || undefined : undefined,
      tenderClosed: isTender ? tenderClosed : undefined,
    };

    if (editingId) {
      onUpdate(payload);
      onNotifySuccess(`Updated notice “${payload.title}”.`, {
        action: 'Updated Notice',
        section: 'Notices & Adverts',
      });
    } else {
      onAdd(payload);
      onNotifySuccess(`Published ${isPosterOnly ? 'poster' : 'notice'} “${payload.title}”.`, {
        action: isPosterOnly ? 'Published Poster' : 'Published Notice',
        section: 'Notices & Adverts',
      });
    }
    resetForm();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
      >
        <div className="space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#0E233F]">
            {editingId
              ? isPosterOnly
                ? 'Edit Uploaded Poster'
                : 'Edit Official Notice'
              : isPosterOnly
                ? 'Upload School Poster'
                : 'Publish Notice or Advert'}
          </h2>

          <div
            role="radiogroup"
            aria-label="Notice format"
            className="grid grid-cols-2 rounded-md border border-[#D4CEC2] bg-white p-1"
          >
            <button
              type="button"
              role="radio"
              aria-checked={!isPosterOnly}
              onClick={() => setIsPosterOnly(false)}
              className={`min-h-[38px] rounded px-3 text-xs font-semibold transition-colors ${
                !isPosterOnly
                  ? 'bg-[#0E233F] text-white'
                  : 'text-[#4A5568] hover:text-[#0E233F]'
              }`}
            >
              Text Notice
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={isPosterOnly}
              onClick={() => setIsPosterOnly(true)}
              className={`min-h-[38px] rounded px-3 text-xs font-semibold transition-colors ${
                isPosterOnly
                  ? 'bg-[#7D1D25] text-white'
                  : 'text-[#4A5568] hover:text-[#0E233F]'
              }`}
            >
              Poster Upload
            </button>
          </div>
        </div>

        <div className={`grid gap-3 ${isPosterOnly ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Category</label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as AnnouncementKind)}
              className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            >
              <option value="Announcement">Announcement</option>
              <option value="Admissions Notice">Admissions Notice</option>
              <option value="School Advert">School Advert</option>
              <option value="Tender / Recruitment">Tender / Recruitment</option>
            </select>
          </div>
          {!isPosterOnly && (
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">
                Display Date / Deadline (Optional)
              </label>
              <input
                type="text"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                placeholder="e.g. Jan 12, 2027"
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
              />
            </div>
          )}
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0E233F]">
            {isPosterOnly ? 'Poster Title *' : 'Notice Headline *'}
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={isPosterOnly ? 'e.g. Grade 10 Admissions 2027' : undefined}
            className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
          />
        </div>
        {!isPosterOnly && (
          <>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Target Audience</label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Notice Text *</label>
              <textarea
                rows={4}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D4CEC2] bg-white p-2.5 text-sm"
              />
            </div>
          </>
        )}

        {!isPosterOnly && kind === 'Tender / Recruitment' && (
          <div className="space-y-3 rounded-md border border-[#D4CEC2] bg-white p-4">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Procurement &amp; Tender Details
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">
                  Tender Reference No.
                </label>
                <input
                  type="text"
                  value={tenderRef}
                  onChange={(e) => setTenderRef(e.target.value)}
                  placeholder="IMSS/TEND/2027/03"
                  className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">
                  Procurement Category
                </label>
                <select
                  value={tenderCategory}
                  onChange={(e) =>
                    setTenderCategory(
                      e.target.value as NonNullable<SchoolAnnouncement['tenderCategory']>
                    )
                  }
                  className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-2.5 text-xs"
                >
                  <option value="Supply of Goods">Supply of Goods</option>
                  <option value="Works & Construction">Works &amp; Construction</option>
                  <option value="Services & Consultancy">Services &amp; Consultancy</option>
                  <option value="Staff Recruitment">Staff Recruitment</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#0E233F]">
                  Submission Venue / Desk
                </label>
                <input
                  type="text"
                  value={submissionPlace}
                  onChange={(e) => setSubmissionPlace(e.target.value)}
                  className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] px-3 text-xs"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#0E233F]">
              <input
                type="checkbox"
                checked={tenderClosed}
                onChange={(e) => setTenderClosed(e.target.checked)}
                className="h-4 w-4 accent-[#7D1D25]"
              />
              <span>Mark tender as manually closed immediately</span>
            </label>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#0E233F]">
            {isPosterOnly ? 'Poster Image * ' : 'Optional Poster Image Upload '}
            {isCloudinaryConfigured(cloudinaryConfig) ? '(Cloudinary HD)' : '(Auto-Optimized)'}
          </label>
          <p className="mt-0.5 text-[11px] text-[#4A5568]">
            Upload your finished poster or flyer (JPEG, PNG, or WebP). Visitors view and download
            the exact original image with no automatic framing.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label className="relative inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 overflow-hidden rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5]">
              <Upload className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
              <span>{uploadingPoster ? 'Uploading Poster...' : 'Upload Poster Image'}</span>
              <input
                type="file"
                accept="image/*"
                disabled={uploadingPoster}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) {
                    void handleImageUpload(
                      file,
                      cloudinaryConfig,
                      setUploadingPoster,
                      (url, note) => {
                        setPosterImage(url);
                        setPosterUploadNote(note);
                      },
                      onNotifyError
                    );
                  }
                }}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setPosterImage('/assets/aistudio/grade-10-poster-2027-01_a8a859c1.jpeg');
                if (!posterAlt.trim()) {
                  setPosterAlt(
                    'Inkiito Manoh Senior School — Admissions Open for Grade 10 2027 (C3 Mixed Boarding)'
                  );
                }
                setPosterUploadNote('Attached official Grade 10 2027 Admissions poster.');
              }}
              className="inline-flex min-h-[40px] items-center rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]"
            >
              Use Grade 10 Poster
            </button>
            <input
              type="url"
              value={posterImage}
              onChange={(e) => setPosterImage(e.target.value)}
              placeholder="Or paste https:// poster URL"
              className="min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs sm:min-w-[180px] sm:flex-1"
            />
          </div>
          {(uploadingPoster || posterUploadNote) && (
            <p className="mt-1 text-[11px] font-medium text-[#0F766E]">
              {uploadingPoster ? 'Uploading poster image...' : posterUploadNote}
            </p>
          )}
          {posterImage && (
            <div className="mt-3 space-y-2.5 rounded-md border border-[#D4CEC2] bg-white p-3">
              <div className="flex min-w-0 items-center gap-3">
                <ImageWithFallback
                  src={posterImage}
                  alt={posterAlt || 'Uploaded poster preview'}
                  className="h-20 w-16 shrink-0 rounded border border-[#E4DFD5] bg-white object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#0E233F]">Attached Poster Image</p>
                  <button
                    type="button"
                    onClick={() => {
                      setPosterImage('');
                      setPosterAlt('');
                      setPosterUploadNote('');
                    }}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#7D1D25] hover:underline"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Remove Poster</span>
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#0E233F]">
                  Poster Image Alt Description
                </label>
                <input
                  type="text"
                  value={posterAlt}
                  onChange={(e) => setPosterAlt(e.target.value)}
                  placeholder="Describe poster visual for screen readers"
                  className="mt-1 min-h-[36px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs"
                />
              </div>
            </div>
          )}
        </div>
        <div className="space-y-3 rounded-md border border-[#D4CEC2] bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
              Optional Auto-Stop / Deadline (EAT)
            </p>
            {closingIsoDate && (
              <button
                type="button"
                onClick={() => setClosingIsoDate('')}
                className="text-[11px] font-semibold text-[#7D1D25] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          <p className="text-[11px] leading-relaxed text-[#4A5568]">
            Leave blank to keep this {isPosterOnly ? 'poster' : 'notice'} active until you turn it
            off here.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">
                Stop Date (EAT)
              </label>
              <input
                type="date"
                value={closingIsoDate}
                onChange={(e) => setClosingIsoDate(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] px-3 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">
                Stop Time (24h)
              </label>
              <input
                type="time"
                value={closingTime}
                onChange={(e) => setClosingTime(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] px-3 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Button Label (optional)</label>
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="View Fee Guide"
              className="mt-1 min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Target Page</label>
            <select
              value={targetRoute}
              onChange={(e) => setTargetRoute(e.target.value as PageRoute)}
              className="mt-1 min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
            >
              <option value="admissions">Admissions &amp; Fees</option>
              <option value="academics">Academics &amp; Terms</option>
              <option value="events">Events &amp; Honours</option>
              <option value="news">School News</option>
              <option value="contact">Contact Office</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#0E233F]">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="h-4 w-4 accent-[#7D1D25]"
            />
            <span>Pin as featured homepage notice</span>
          </label>
          {(isPosterOnly || posterImage.trim()) && (
            <label className="flex items-start gap-2 rounded-md border border-[#D4CEC2] bg-white p-3 text-xs font-semibold text-[#0E233F]">
              <input
                type="checkbox"
                checked={promoteAsModal}
                onChange={(e) => setPromoteAsModal(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#7D1D25]"
              />
              <span>
                Promote poster as popup modal on website visit
                <span className="mt-0.5 block text-[11px] font-normal text-[#4A5568]">
                  Visitors can dismiss it with ×. Stops automatically when turned off here or when
                  the optional deadline passes.
                </span>
              </span>
            </label>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61141B]"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {editingId
                ? isPosterOnly
                  ? 'Save Poster'
                  : 'Save Notice'
                : isPosterOnly
                  ? 'Publish Poster'
                  : 'Publish Notice'}
            </span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[42px] rounded-md border border-[#D4CEC2] bg-white px-4 text-xs font-semibold text-[#0E233F]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="min-w-0 space-y-3 lg:col-span-7">
        {announcements.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#D4CEC2] bg-white p-10 text-center text-sm text-[#4A5568]">
            No official notices published.
          </div>
        ) : (
          announcements.map((item) => {
            const realtime = getAnnouncementRealtimeStatus(item);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:flex-row sm:items-start sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  {item.posterImage && (
                    <ImageWithFallback
                      src={item.posterImage}
                      alt={item.posterAlt || item.title}
                      className="h-16 w-12 shrink-0 rounded border border-[#E4DFD5] bg-white object-contain"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#7D1D25]">
                      {item.kind}
                      {item.posterImage ? ' · Poster' : ''}
                      {item.promoteAsModal
                        ? realtime.isClosed
                          ? ' · Popup Expired'
                          : ' · Popup Active'
                        : ''}
                      {realtime.label ? ` · ${realtime.label}` : ''}
                      {realtime.countdownText ? ` (${realtime.countdownText})` : ''}
                      {item.tenderRef ? ` · ${item.tenderRef}` : ''}
                      {item.effectiveDate ? ` · ${item.effectiveDate}` : ''}
                      {item.pinned ? ' · Pinned' : ''}
                    </p>
                    <h3 className="font-serif text-base font-bold text-[#0E233F]">{item.title}</h3>
                    {item.body && <p className="mt-1 text-xs text-[#4A5568]">{item.body}</p>}
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1.5">
                  {item.posterImage && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextPromote = !item.promoteAsModal;
                        onUpdate({ ...item, promoteAsModal: nextPromote || undefined });
                        onNotifySuccess(
                          nextPromote
                            ? `Promoting “${item.title}” as visit popup.`
                            : `Stopped popup promotion for “${item.title}”.`,
                          {
                            action: nextPromote ? 'Promoted Poster Popup' : 'Stopped Poster Popup',
                            section: 'Notices & Adverts',
                          }
                        );
                      }}
                      className={`inline-flex min-h-[36px] items-center rounded border px-2.5 text-xs font-semibold transition-colors ${
                        item.promoteAsModal && !realtime.isClosed
                          ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E] hover:bg-[#CCFBF1]'
                          : 'border-[#D4CEC2] text-[#0E233F] hover:bg-[#FAF8F5]'
                      }`}
                    >
                      {item.promoteAsModal ? 'Stop Popup' : 'Promote Popup'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onTogglePin(item.id)}
                    title="Toggle Pin"
                    aria-label={item.pinned ? `Unpin ${item.title}` : `Pin ${item.title}`}
                    className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border px-2.5 text-xs font-semibold ${
                      item.pinned
                        ? 'border-[#7D1D25] bg-[#FDF5F5] text-[#7D1D25]'
                        : 'border-[#D4CEC2] text-[#0E233F]'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setIsPosterOnly(
                        Boolean(item.isPosterOnly || (item.posterImage && !item.body.trim()))
                      );
                      setKind(item.kind);
                      setTitle(item.title);
                      setAudience(item.audience);
                      setEffectiveDate(item.effectiveDate);
                      setBody(item.body);
                      setPosterImage(item.posterImage ?? '');
                      setPosterUploadNote('');
                      setPosterAlt(item.posterAlt ?? '');
                      setCtaLabel(item.ctaLabel ?? '');
                      setTargetRoute(item.targetRoute ?? 'admissions');
                      setPinned(Boolean(item.pinned));
                      setPromoteAsModal(Boolean(item.promoteAsModal));
                      setTenderRef(item.tenderRef ?? '');
                      setTenderCategory(item.tenderCategory ?? 'Supply of Goods');
                      setClosingIsoDate(item.closingIsoDate ?? '');
                      setClosingTime(item.closingTime ?? '17:00');
                      setSubmissionPlace(
                        item.submissionPlace ?? 'School Tender Box · Principal’s Administration Block'
                      );
                      setTenderClosed(Boolean(item.tenderClosed));
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#0E233F]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(item.id);
                      onNotifySuccess(`Deleted notice “${item.title}”.`);
                    }}
                    aria-label={`Delete ${item.title}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#7D1D25]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ==================== 3. EVENTS & HONOURS (FULL EDIT + ADD + DELETE) ====================
interface AdminEventsHonoursPanelProps {
  events: SchoolEvent[];
  achievements: AchievementItem[];
  cloudinaryConfig?: CloudinaryConfig;
  onAddEvent: (evt: SchoolEvent) => void;
  onUpdateEvent: (evt: SchoolEvent) => void;
  onDeleteEvent: (id: string) => void;
  onAddAchievement: (ach: AchievementItem) => void;
  onUpdateAchievement: (ach: AchievementItem) => void;
  onDeleteAchievement: (id: string) => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

export function AdminEventsHonoursPanel({
  events,
  achievements,
  cloudinaryConfig,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddAchievement,
  onUpdateAchievement,
  onDeleteAchievement,
  onNotifySuccess,
  onNotifyError,
}: AdminEventsHonoursPanelProps) {
  const [editingEvtId, setEditingEvtId] = useState<string | null>(null);
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState<SchoolEvent['category']>('Academic');
  const [evtDate, setEvtDate] = useState('');
  const [evtIsoDate, setEvtIsoDate] = useState('2027-03-14');
  const [evtTime, setEvtTime] = useState('9:00 AM – 3:00 PM');
  const [evtVenue, setEvtVenue] = useState('Main Quadrangle');
  const [evtAudience, setEvtAudience] = useState('Students, Parents & Community');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtRsvp, setEvtRsvp] = useState(true);
  const [evtShowInHeroCountdown, setEvtShowInHeroCountdown] = useState(false);
  const [evtAllowedRoles, setEvtAllowedRoles] = useState<EventRsvpRole[]>([...EVENT_RSVP_ROLES]);
  const [evtEligibilityNote, setEvtEligibilityNote] = useState('');

  const resetEvtForm = () => {
    setEditingEvtId(null);
    setEvtTitle('');
    setEvtCategory('Academic');
    setEvtDate('');
    setEvtIsoDate('2027-03-14');
    setEvtTime('9:00 AM – 3:00 PM');
    setEvtVenue('Main Quadrangle');
    setEvtAudience('Students, Parents & Community');
    setEvtDesc('');
    setEvtRsvp(true);
    setEvtShowInHeroCountdown(false);
    setEvtAllowedRoles([...EVENT_RSVP_ROLES]);
    setEvtEligibilityNote('');
  };

  const handleToggleEvtRole = (role: EventRsvpRole) => {
    setEvtAllowedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleEvtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim() || !evtDate.trim() || !evtDesc.trim()) {
      onNotifyError('Please enter event title, display date, and description.');
      return;
    }
    if (evtRsvp && evtAllowedRoles.length === 0) {
      onNotifyError('Select at least one invited visitor category allowed to RSVP.');
      return;
    }
    const payload: SchoolEvent = {
      id: editingEvtId ?? `evt-cms-${Date.now()}`,
      title: evtTitle.trim(),
      category: evtCategory,
      date: evtDate.trim(),
      isoDate: evtIsoDate || '2027-03-14',
      time: evtTime.trim() || '9:00 AM – 3:00 PM',
      venue: evtVenue.trim() || 'Main Quadrangle',
      audience: evtAudience.trim() || 'School Community',
      description: evtDesc.trim(),
      rsvpAvailable: evtRsvp,
      allowedRsvpRoles:
        evtAllowedRoles.length > 0 ? evtAllowedRoles : ['Parent / Guardian'],
      ...(evtEligibilityNote.trim()
        ? { rsvpEligibilityNote: evtEligibilityNote.trim() }
        : {}),
      ...(evtShowInHeroCountdown ? { showInHeroCountdown: true } : {}),
    };
    if (editingEvtId) {
      onUpdateEvent(payload);
      onNotifySuccess(`Updated event “${payload.title}”.`, {
        action: 'Updated Event',
        section: 'Events & Honours',
      });
    } else {
      onAddEvent(payload);
      onNotifySuccess(`Added event “${payload.title}”.`, {
        action: 'Added Event',
        section: 'Events & Honours',
      });
    }
    resetEvtForm();
  };

  const [editingAchId, setEditingAchId] = useState<string | null>(null);
  const [achTitle, setAchTitle] = useState('');
  const [achCategory, setAchCategory] =
    useState<AchievementItem['category']>('Academics & STEM');
  const [achYear, setAchYear] = useState('2026');
  const [achLevel, setAchLevel] = useState('County / Regional Honours');
  const [achDesc, setAchDesc] = useState('');
  const [achOutcome, setAchOutcome] = useState('');
  const [achMediaKey, setAchMediaKey] = useState<MediaPresetKey>('stem');
  const [achCustomImage, setAchCustomImage] = useState('');
  const [achImageAlt, setAchImageAlt] = useState('');
  const [uploadingAchImg, setUploadingAchImg] = useState(false);
  const [achUploadNote, setAchUploadNote] = useState('');

  const resetAchForm = () => {
    setEditingAchId(null);
    setAchTitle('');
    setAchCategory('Academics & STEM');
    setAchYear('2026');
    setAchLevel('County / Regional Honours');
    setAchDesc('');
    setAchOutcome('');
    setAchCustomImage('');
    setAchImageAlt('');
    setAchUploadNote('');
  };

  const handleAchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!achTitle.trim() || !achDesc.trim() || !achOutcome.trim()) {
      onNotifyError('Please fill in achievement title, outcome, and description.');
      return;
    }
    const payload: AchievementItem = {
      id: editingAchId ?? `ach-cms-${Date.now()}`,
      title: achTitle.trim(),
      category: achCategory,
      year: achYear.trim() || '2026',
      level: achLevel.trim() || 'Regional Honours',
      description: achDesc.trim(),
      outcome: achOutcome.trim(),
      image: achCustomImage.trim() || MEDIA_PRESETS[achMediaKey].image,
      imageAlt: achImageAlt.trim() || `${achTitle.trim()} — Inkiito Manoh Senior School`,
    };
    if (editingAchId) {
      onUpdateAchievement(payload);
      onNotifySuccess(`Updated achievement “${payload.title}”.`, {
        action: 'Updated Achievement',
        section: 'Events & Honours',
      });
    } else {
      onAddAchievement(payload);
      onNotifySuccess(`Added achievement “${payload.title}”.`, {
        action: 'Added Achievement',
        section: 'Events & Honours',
      });
    }
    resetAchForm();
  };

  return (
    <div className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleEvtSubmit}
          className="min-w-0 space-y-3 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
        >
          <h2 className="font-serif text-lg font-bold text-[#0E233F]">
            {editingEvtId ? 'Edit Upcoming Event' : 'Add School Event'}
          </h2>
          <input
            type="text"
            required
            value={evtTitle}
            onChange={(e) => setEvtTitle(e.target.value)}
            placeholder="Event Title *"
            className="min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-sm"
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={evtCategory}
              onChange={(e) => setEvtCategory(e.target.value as SchoolEvent['category'])}
              className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            >
              <option value="Academic">Academic</option>
              <option value="Cultural">Cultural</option>
              <option value="Sports">Sports</option>
              <option value="Admissions">Admissions</option>
            </select>
            <input
              type="text"
              required
              value={evtDate}
              onChange={(e) => setEvtDate(e.target.value)}
              placeholder="Display Date e.g. Dec 5, 2026 *"
              className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            />
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568]">
                Calendar Sort Date (ISO)
              </label>
              <input
                type="date"
                value={evtIsoDate}
                onChange={(e) => setEvtIsoDate(e.target.value)}
                className="mt-0.5 min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568]">
                Time Window
              </label>
              <input
                type="text"
                value={evtTime}
                onChange={(e) => setEvtTime(e.target.value)}
                placeholder="9:00 AM – 3:00 PM"
                className="mt-0.5 min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
              />
            </div>
            <input
              type="text"
              value={evtVenue}
              onChange={(e) => setEvtVenue(e.target.value)}
              placeholder="Venue"
              className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            />
            <input
              type="text"
              value={evtAudience}
              onChange={(e) => setEvtAudience(e.target.value)}
              placeholder="Target Audience (e.g. Parents & Guardians)"
              className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>
          <textarea
            rows={3}
            required
            value={evtDesc}
            onChange={(e) => setEvtDesc(e.target.value)}
            placeholder="Event Description *"
            className="w-full rounded border border-[#D4CEC2] bg-white p-2.5 text-sm"
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-[#0E233F]">
            <input
              type="checkbox"
              checked={evtRsvp}
              onChange={(e) => setEvtRsvp(e.target.checked)}
              className="h-4 w-4 accent-[#7D1D25]"
            />
            <span>Enable public visitor RSVP button</span>
          </label>
          <label className="flex items-start gap-2 text-xs font-semibold text-[#0E233F]">
            <input
              type="checkbox"
              checked={evtShowInHeroCountdown}
              onChange={(e) => setEvtShowInHeroCountdown(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#7D1D25]"
            />
            <span>
              Show live countdown inside Hero section
              <span className="block text-[11px] font-normal text-[#4A5568]">
                Automatically hides once the event ends.
              </span>
            </span>
          </label>

          <div className="space-y-2 rounded border border-[#D4CEC2] bg-white p-3">
            <p className="text-[11px] font-semibold tracking-wider text-[#0E233F] uppercase">
              Invited Visitor Categories Allowed to RSVP
            </p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {EVENT_RSVP_ROLES.map((roleOption) => {
                const checked = evtAllowedRoles.includes(roleOption);
                return (
                  <label
                    key={roleOption}
                    className="flex cursor-pointer items-center gap-2 text-xs text-[#2F3744]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleEvtRole(roleOption)}
                      className="h-3.5 w-3.5 shrink-0 accent-[#7D1D25]"
                    />
                    <span>{roleOption}</span>
                  </label>
                );
              })}
            </div>
            <div>
              <label className="mt-1 block text-[11px] font-semibold text-[#4A5568]">
                Eligibility / Gate Restriction Note (Optional)
              </label>
              <input
                type="text"
                value={evtEligibilityNote}
                onChange={(e) => setEvtEligibilityNote(e.target.value)}
                placeholder="e.g. Restricted to Grade 10 learners and their parents/guardians."
                className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-2.5 text-xs"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded bg-[#7D1D25] px-4 text-xs font-semibold text-white"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingEvtId ? 'Save Event' : 'Add Event'}</span>
            </button>
            {editingEvtId && (
              <button
                type="button"
                onClick={resetEvtForm}
                className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="min-w-0 space-y-3 lg:col-span-7">
          <h3 className="font-serif text-lg font-bold text-[#0E233F]">
            Calendar Events ({events.length})
          </h3>
          {events.map((evt) => {
            const evtEligibility = getEventRsvpEligibility(evt);
            return (
              <div
                key={evt.id}
                className="flex flex-col justify-between gap-2 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#7D1D25]">
                    {evt.category} · {evt.date} · {evt.venue} · {evt.audience}
                    {evt.showInHeroCountdown ? ' · Hero Countdown' : ''}
                  </p>
                  <p className="font-serif font-bold text-[#0E233F]">{evt.title}</p>
                  <p className="mt-1 text-xs text-[#4A5568]">{evt.description}</p>
                  <p className="mt-1 text-[11px] font-medium text-[#0E233F]">
                    RSVP Access:{' '}
                    {evt.rsvpAvailable
                      ? evtEligibility.allowedRoles.join(', ')
                      : `Invitation Only (${evt.audience})`}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEvtId(evt.id);
                      setEvtTitle(evt.title);
                      setEvtCategory(evt.category);
                      setEvtDate(evt.date);
                      setEvtIsoDate(evt.isoDate);
                      setEvtTime(evt.time);
                      setEvtVenue(evt.venue);
                      setEvtAudience(evt.audience);
                      setEvtDesc(evt.description);
                      setEvtRsvp(evt.rsvpAvailable);
                      setEvtShowInHeroCountdown(Boolean(evt.showInHeroCountdown));
                      setEvtAllowedRoles(getEventRsvpEligibility(evt).allowedRoles);
                      setEvtEligibilityNote(evt.rsvpEligibilityNote ?? '');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#0E233F]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteEvent(evt.id);
                      onNotifySuccess(`Removed event “${evt.title}”.`);
                    }}
                    aria-label={`Delete ${evt.title}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-2.5 text-xs text-[#7D1D25]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 border-t border-[#E4DFD5] pt-8 lg:grid-cols-12">
        <form
          onSubmit={handleAchSubmit}
          className="min-w-0 space-y-3 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
        >
          <h2 className="font-serif text-lg font-bold text-[#0E233F]">
            {editingAchId ? 'Edit Honour / Achievement' : 'Add Student Honour'}
          </h2>
          <input
            type="text"
            required
            value={achTitle}
            onChange={(e) => setAchTitle(e.target.value)}
            placeholder="Achievement Title *"
            className="min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-sm"
          />
          <div className="grid gap-2 sm:grid-cols-3">
            <select
              value={achCategory}
              onChange={(e) => setAchCategory(e.target.value as AchievementItem['category'])}
              className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-2.5 text-xs sm:col-span-2"
            >
              <option value="Academics & STEM">Academics &amp; STEM</option>
              <option value="Sports & Athletics">Sports &amp; Athletics</option>
              <option value="Arts & Culture">Arts &amp; Culture</option>
            </select>
            <input
              type="text"
              value={achYear}
              onChange={(e) => setAchYear(e.target.value)}
              placeholder="Year"
              className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 font-mono text-xs"
            />
          </div>
          <input
            type="text"
            value={achLevel}
            onChange={(e) => setAchLevel(e.target.value)}
            placeholder="Competition Level"
            className="min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
          />
          <input
            type="text"
            required
            value={achOutcome}
            onChange={(e) => setAchOutcome(e.target.value)}
            placeholder="Verified Outcome (e.g. National Qualifiers) *"
            className="min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
          />
          <textarea
            rows={3}
            required
            value={achDesc}
            onChange={(e) => setAchDesc(e.target.value)}
            placeholder="Achievement Description *"
            className="w-full rounded border border-[#D4CEC2] bg-white p-2.5 text-sm"
          />
          <select
            value={achMediaKey}
            onChange={(e) => setAchMediaKey(e.target.value as MediaPresetKey)}
            className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
          >
            {ALL_MEDIA_KEYS.map((k) => (
              <option key={k} value={k}>
                Preset Photo: {MEDIA_PRESETS[k].label}
              </option>
            ))}
          </select>
          <div className="space-y-2 rounded-md border border-[#D4CEC2] bg-white p-3">
            <div className="flex flex-wrap items-center gap-2">
              <label className="relative inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 overflow-hidden rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]">
                <Upload className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                <span>{uploadingAchImg ? 'Uploading...' : 'Upload Honour Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingAchImg}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void handleImageUpload(
                        file,
                        cloudinaryConfig,
                        setUploadingAchImg,
                        (url, note) => {
                          setAchCustomImage(url);
                          setAchUploadNote(note);
                        },
                        onNotifyError
                      );
                    }
                  }}
                  className="sr-only"
                />
              </label>
              <input
                type="url"
                value={achCustomImage}
                onChange={(e) => setAchCustomImage(e.target.value)}
                placeholder="Or paste https:// photo URL"
                className="min-h-[38px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs sm:min-w-[180px] sm:flex-1"
              />
              {achCustomImage && (
                <button
                  type="button"
                  onClick={() => {
                    setAchCustomImage('');
                    setAchUploadNote('');
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#7D1D25]"
                >
                  Clear
                </button>
              )}
            </div>
            {(uploadingAchImg || achUploadNote) && (
              <p className="text-[11px] font-medium text-[#0F766E]">
                {uploadingAchImg ? 'Uploading honour photograph...' : achUploadNote}
              </p>
            )}
            <input
              type="text"
              value={achImageAlt}
              onChange={(e) => setAchImageAlt(e.target.value)}
              placeholder="Photo alt text (optional)"
              className="min-h-[36px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={uploadingAchImg}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded bg-[#0E233F] px-4 text-xs font-semibold text-white disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingAchId ? 'Save Honour' : 'Add Honour'}</span>
            </button>
            {editingAchId && (
              <button
                type="button"
                onClick={resetAchForm}
                className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="min-w-0 space-y-3 lg:col-span-7">
          <h3 className="font-serif text-lg font-bold text-[#0E233F]">
            Honour Roll ({achievements.length})
          </h3>
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className="flex flex-col justify-between gap-3 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-3">
                <ImageWithFallback
                  src={ach.image || MEDIA_PRESETS.stem.image}
                  alt={ach.imageAlt || ach.title}
                  className="h-14 w-16 shrink-0 rounded object-cover"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#7D1D25]">
                    {ach.category} · {ach.year} · {ach.outcome}
                  </p>
                  <p className="font-serif font-bold text-[#0E233F]">{ach.title}</p>
                  <p className="mt-1 text-xs text-[#4A5568]">{ach.description}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingAchId(ach.id);
                    setAchTitle(ach.title);
                    setAchCategory(ach.category);
                    setAchYear(ach.year);
                    setAchLevel(ach.level);
                    setAchOutcome(ach.outcome);
                    setAchDesc(ach.description);
                    setAchCustomImage(ach.image ?? '');
                    setAchImageAlt(ach.imageAlt ?? '');
                    setAchUploadNote('');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#0E233F]"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAchievement(ach.id);
                    onNotifySuccess(`Removed honour “${ach.title}”.`);
                  }}
                  aria-label={`Delete ${ach.title}`}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-2.5 text-xs text-[#7D1D25]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== 4. HERO SLIDER & CLOUDINARY CDN ====================
interface AdminMediaPanelProps {
  heroSlides: HeroSlide[];
  galleryCount: number;
  cloudinaryConfig: CloudinaryConfig;
  onUpdateCloudinaryConfig: (config: CloudinaryConfig) => void;
  onAddHeroSlide: (slide: HeroSlide) => void;
  onUpdateHeroSlide: (slide: HeroSlide) => void;
  onDeleteHeroSlide: (id: string) => void;
  onReplaceHeroSlides: (slides: HeroSlide[]) => void;
  onOpenGalleryTab: () => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

export function AdminMediaPanel({
  heroSlides,
  galleryCount,
  cloudinaryConfig,
  onUpdateCloudinaryConfig,
  onAddHeroSlide,
  onUpdateHeroSlide,
  onDeleteHeroSlide,
  onReplaceHeroSlides,
  onOpenGalleryTab,
  onNotifySuccess,
  onNotifyError,
}: AdminMediaPanelProps) {
  const [cloudName, setCloudName] = useState(cloudinaryConfig.cloudName);
  const [uploadPreset, setUploadPreset] = useState(cloudinaryConfig.uploadPreset);
  const [cloudFolder, setCloudFolder] = useState(cloudinaryConfig.folder || 'inkiito-manoh');
  const cloudinaryActive = isCloudinaryConfigured(cloudinaryConfig);

  const [editingHeroId, setEditingHeroId] = useState<string | null>(null);
  const [heroKind, setHeroKind] = useState<HeroSlide['kind']>('achievement');
  const [heroKicker, setHeroKicker] = useState('');
  const [heroDateOrYear, setHeroDateOrYear] = useState('2026 / 2027');
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSummary, setHeroSummary] = useState('');
  const [heroMetric, setHeroMetric] = useState('');
  const [heroCta, setHeroCta] = useState('Learn More');
  const [heroTarget, setHeroTarget] = useState<PageRoute>('admissions');
  const [heroMediaKey, setHeroMediaKey] = useState<MediaPresetKey>('campus');
  const [heroCustomImg, setHeroCustomImg] = useState('');
  const [heroImageAlt, setHeroImageAlt] = useState('');
  const [heroTabLabel, setHeroTabLabel] = useState('');
  const [uploadingHeroImg, setUploadingHeroImg] = useState(false);
  const [heroUploadNote, setHeroUploadNote] = useState('');

  const resetHeroForm = () => {
    setEditingHeroId(null);
    setHeroKind('achievement');
    setHeroKicker('');
    setHeroDateOrYear('2026 / 2027');
    setHeroTitle('');
    setHeroSummary('');
    setHeroMetric('');
    setHeroCta('Learn More');
    setHeroTarget('admissions');
    setHeroMediaKey('campus');
    setHeroCustomImg('');
    setHeroImageAlt('');
    setHeroTabLabel('');
    setHeroUploadNote('');
  };

  const handleSaveCloudinary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloudName.trim() || !uploadPreset.trim()) {
      onNotifyError(
        'Please enter both your Cloudinary Cloud Name and an Unsigned Upload Preset name.'
      );
      return;
    }
    onUpdateCloudinaryConfig({
      cloudName: cloudName.trim(),
      uploadPreset: uploadPreset.trim(),
      folder: cloudFolder.trim() || 'inkiito-manoh',
    });
    onNotifySuccess(
      `Saved Cloudinary CDN settings (${cloudName.trim()} / ${uploadPreset.trim()}). All future uploads will stream via Cloudinary HD.`,
      { action: 'Updated Cloudinary CDN', section: 'Media CDN' }
    );
  };

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroKicker.trim() || !heroTitle.trim() || !heroSummary.trim()) {
      onNotifyError('Please enter kicker, headline, and summary for the hero slide.');
      return;
    }
    const existingIndex = editingHeroId
      ? heroSlides.findIndex((s) => s.id === editingHeroId)
      : -1;
    const slideNumber = existingIndex >= 0 ? existingIndex + 1 : heroSlides.length + 1;
    const existingSlide = existingIndex >= 0 ? heroSlides[existingIndex] : undefined;
    const payload: HeroSlide = {
      id: editingHeroId ?? `slide-cms-${Date.now()}`,
      kind: heroKind,
      kicker: heroKicker.trim(),
      dateOrYear: heroDateOrYear.trim() || '2026',
      title: heroTitle.trim(),
      summary: heroSummary.trim(),
      metricOrVenue: heroMetric.trim() || 'Inkiito Manoh Campus',
      image: heroCustomImg.trim() || MEDIA_PRESETS[heroMediaKey].image,
      imageAlt: heroImageAlt.trim() || MEDIA_PRESETS[heroMediaKey].defaultAlt,
      ctaLabel: heroCta.trim() || 'Explore Details',
      targetRoute: heroTarget,
      tabLabel:
        heroTabLabel.trim() ||
        `${String(slideNumber).padStart(2, '0')} · ${heroTitle.trim().slice(0, 18)}`,
      ...(existingSlide?.layout ? { layout: existingSlide.layout } : {}),
      ...(existingSlide?.cropBox ? { cropBox: existingSlide.cropBox } : {}),
    };
    if (editingHeroId) {
      onUpdateHeroSlide(payload);
      onNotifySuccess(`Updated Hero Slide “${payload.title}”.`, {
        action: 'Updated Hero Slide',
        section: 'Hero Slider',
      });
    } else {
      onAddHeroSlide(payload);
      onNotifySuccess(`Added Hero Slide “${payload.title}”.`, {
        action: 'Added Hero Slide',
        section: 'Hero Slider',
      });
    }
    resetHeroForm();
  };

  return (
    <div className="space-y-8">
      {/* Cloudinary HD Image CDN Configuration Card */}
      <section className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-4 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F]">
              <Cloud className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                High-Resolution Media CDN
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                Cloudinary Automatic Image Optimization
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4A5568]">
                Connect a free Cloudinary unsigned upload preset so school gallery photos, hero banners,
                and notice posters upload directly in HD (<code className="font-mono">f_auto,q_auto</code>)
                without filling up Firestore document quotas.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            {cloudinaryActive ? (
              <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Connected · {cloudinaryConfig.cloudName}</span>
              </span>
            ) : (
              <span className="text-[#4A5568]">Compact Browser Fallback Active</span>
            )}
          </div>
        </div>

        <form onSubmit={handleSaveCloudinary} className="mt-5 grid gap-4 md:grid-cols-2 md:items-end lg:grid-cols-4">
          <div className="min-w-0">
            <label htmlFor="cld-cloud-name" className="block text-xs font-semibold text-[#0E233F]">
              Cloudinary Cloud Name
            </label>
            <input
              id="cld-cloud-name"
              type="text"
              value={cloudName}
              onChange={(e) => setCloudName(e.target.value)}
              placeholder="e.g. dxi8abc12"
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 font-mono text-xs text-[#0E233F]"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="cld-upload-preset" className="block text-xs font-semibold text-[#0E233F]">
              Unsigned Upload Preset
            </label>
            <input
              id="cld-upload-preset"
              type="text"
              value={uploadPreset}
              onChange={(e) => setUploadPreset(e.target.value)}
              placeholder="e.g. inkiito_unsigned"
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 font-mono text-xs text-[#0E233F]"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="cld-folder" className="block text-xs font-semibold text-[#0E233F]">
              Target Folder (Optional)
            </label>
            <input
              id="cld-folder"
              type="text"
              value={cloudFolder}
              onChange={(e) => setCloudFolder(e.target.value)}
              placeholder="inkiito-manoh"
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 font-mono text-xs text-[#0E233F]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded bg-[#0E233F] px-4 text-xs font-semibold text-white hover:bg-[#17365E]"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Cloudinary</span>
            </button>
            {cloudinaryActive && (
              <button
                type="button"
                onClick={() => {
                  setCloudName('');
                  setUploadPreset('');
                  onUpdateCloudinaryConfig({
                    cloudName: '',
                    uploadPreset: '',
                    folder: cloudFolder.trim() || 'inkiito-manoh',
                  });
                  onNotifySuccess('Cleared Cloudinary configuration; using inline optimization.');
                }}
                className="min-h-[40px] rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25]"
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Photo Gallery Quick Redirect Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-4 sm:flex-row sm:items-center sm:px-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#7D1D25] uppercase">
            Looking to upload campus photos to /gallery?
          </p>
          <p className="mt-0.5 text-xs text-[#4A5568]">
            Manage individual and multi-photo bulk uploads ({galleryCount} published photographs) in
            the dedicated Photo Gallery workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenGalleryTab}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md border border-[#D4CEC2] bg-white px-4 text-xs font-semibold whitespace-nowrap text-[#0E233F] hover:bg-[#F2EFE9]"
        >
          <Images className="h-4 w-4 text-[#7D1D25]" aria-hidden="true" />
          <span>Open Photo Gallery Bulk Uploader</span>
        </button>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleHeroSubmit}
          className="min-w-0 space-y-3 self-start rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
        >
          <h2 className="font-serif text-lg font-bold text-[#0E233F]">
            {editingHeroId ? 'Edit Homepage Hero Slide' : 'Add Homepage Hero Banner'}
          </h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={heroKind}
              onChange={(e) => setHeroKind(e.target.value as HeroSlide['kind'])}
              className="min-h-[38px] min-w-0 rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            >
              <option value="achievement">Achievement</option>
              <option value="event">Upcoming Event</option>
            </select>
            <input
              type="text"
              value={heroDateOrYear}
              onChange={(e) => setHeroDateOrYear(e.target.value)}
              placeholder="Year / Date"
              className="min-h-[38px] min-w-0 rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>
          <input
            type="text"
            required
            value={heroKicker}
            onChange={(e) => setHeroKicker(e.target.value)}
            placeholder="Kicker e.g. 2027 Senior School Intake *"
            className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
          />
          <input
            type="text"
            required
            value={heroTitle}
            onChange={(e) => setHeroTitle(e.target.value)}
            placeholder="Slide Headline *"
            className="min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-sm"
          />
          <textarea
            rows={2}
            required
            value={heroSummary}
            onChange={(e) => setHeroSummary(e.target.value)}
            placeholder="Slide Summary *"
            className="w-full rounded border border-[#D4CEC2] bg-white p-2.5 text-sm"
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={heroMetric}
              onChange={(e) => setHeroMetric(e.target.value)}
              placeholder="Metric or Venue (e.g. Main Hall)"
              className="min-h-[38px] min-w-0 rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            />
            <input
              type="text"
              value={heroTabLabel}
              onChange={(e) => setHeroTabLabel(e.target.value)}
              placeholder="Tab Label (optional)"
              className="min-h-[38px] min-w-0 rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            />
            <input
              type="text"
              value={heroCta}
              onChange={(e) => setHeroCta(e.target.value)}
              placeholder="CTA Button Text"
              className="min-h-[38px] min-w-0 rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            />
            <select
              value={heroTarget}
              onChange={(e) => setHeroTarget(e.target.value as PageRoute)}
              className="min-h-[38px] min-w-0 rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            >
              <option value="admissions">Admissions</option>
              <option value="academics">Academics</option>
              <option value="events">Events</option>
              <option value="news">News</option>
              <option value="about">About</option>
              <option value="campus-life">Campus Life</option>
              <option value="gallery">Photo Gallery</option>
              <option value="announcements">Official Notices</option>
            </select>
          </div>
          <select
            value={heroMediaKey}
            onChange={(e) => setHeroMediaKey(e.target.value as MediaPresetKey)}
            className="min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
          >
            {ALL_MEDIA_KEYS.map((k) => (
              <option key={k} value={k}>
                Preset Photo: {MEDIA_PRESETS[k].label}
              </option>
            ))}
          </select>
          <div className="space-y-2 rounded-md border border-[#D4CEC2] bg-white p-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <label className="relative inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 overflow-hidden rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]">
                <Upload className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                <span>{uploadingHeroImg ? 'Uploading...' : 'Upload Banner Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingHeroImg}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void handleImageUpload(
                        file,
                        cloudinaryConfig,
                        setUploadingHeroImg,
                        (url, note) => {
                          setHeroCustomImg(url);
                          setHeroUploadNote(note);
                        },
                        onNotifyError
                      );
                    }
                  }}
                  className="sr-only"
                />
              </label>
              <input
                type="url"
                value={heroCustomImg}
                onChange={(e) => setHeroCustomImg(e.target.value)}
                placeholder="Or paste https:// image URL"
                className="min-h-[38px] min-w-0 flex-1 rounded border border-[#D4CEC2] px-2.5 text-xs"
              />
              {heroCustomImg && (
                <button
                  type="button"
                  onClick={() => {
                    setHeroCustomImg('');
                    setHeroUploadNote('');
                  }}
                  className="inline-flex min-h-[38px] shrink-0 items-center rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#7D1D25]"
                >
                  Clear
                </button>
              )}
            </div>
            {(uploadingHeroImg || heroUploadNote) && (
              <p className="text-[11px] font-medium text-[#0F766E]">
                {uploadingHeroImg ? 'Uploading hero banner...' : heroUploadNote}
              </p>
            )}
            <input
              type="text"
              value={heroImageAlt}
              onChange={(e) => setHeroImageAlt(e.target.value)}
              placeholder="Banner alt text (for accessibility & SEO)"
              className="min-h-[36px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={uploadingHeroImg}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded bg-[#7D1D25] px-4 text-xs font-semibold text-white disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingHeroId ? 'Update Slide' : 'Add Slide'}</span>
            </button>
            {editingHeroId && (
              <button
                type="button"
                onClick={resetHeroForm}
                className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="min-w-0 space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-lg font-bold text-[#0E233F]">
              Active Homepage Hero Slides ({heroSlides.length})
            </h3>
            {heroSlides.map((s) => s.id).join('|') !== HERO_SLIDES.map((s) => s.id).join('|') && (
              <button
                type="button"
                onClick={() => {
                  onReplaceHeroSlides(HERO_SLIDES);
                  onNotifySuccess(
                    'Replaced homepage hero slides with the 5 official studio photos and synced to the database.',
                    { action: 'Replaced Hero Slides', section: 'Hero Slider' }
                  );
                }}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#7D1D25] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Apply 5 Official Studio Photos</span>
              </button>
            )}
          </div>
          {heroSlides.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D4CEC2] bg-white p-8 text-center text-xs text-[#4A5568]">
              Hero slider is currently empty — public homepage displays the static institutional
              banner cleanly.
            </div>
          ) : (
            heroSlides.map((slide) => (
              <div
                key={slide.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <ImageWithFallback
                    src={slide.image}
                    alt={slide.imageAlt}
                    className={`h-14 w-20 shrink-0 rounded border border-[#E4DFD5] ${
                      slide.layout === 'studio' || slide.image.startsWith('/assets/aistudio/')
                        ? 'bg-white object-contain'
                        : 'object-cover'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#7D1D25]">{slide.kicker}</p>
                    <p className="font-serif text-sm font-bold text-[#0E233F]">{slide.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#4A5568]">{slide.summary}</p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHeroId(slide.id);
                      setHeroKind(slide.kind);
                      setHeroKicker(slide.kicker);
                      setHeroDateOrYear(slide.dateOrYear);
                      setHeroTitle(slide.title);
                      setHeroSummary(slide.summary);
                      setHeroMetric(slide.metricOrVenue);
                      setHeroCta(slide.ctaLabel);
                      setHeroTarget(slide.targetRoute);
                      setHeroCustomImg(slide.image);
                      setHeroImageAlt(slide.imageAlt);
                      setHeroTabLabel(slide.tabLabel ?? '');
                      setHeroUploadNote('');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#0E233F]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteHeroSlide(slide.id);
                      onNotifySuccess(`Removed hero slide “${slide.title}”.`);
                    }}
                    aria-label={`Delete ${slide.title}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-2.5 text-xs text-[#7D1D25]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== 5. SITE AVAILABILITY, SEO METADATA, SITEMAP & BACKUP ====================
interface AdminSeoStaticPanelProps {
  cms: SchoolCmsState;
  initialRoute?: PageRoute;
  onUpdatePageSeo: (route: PageRoute, config: PageSEOConfig) => void;
  onUpdateSiteAvailability: (config: SiteAvailabilityConfig) => void;
  onExportStaticBundleJson: () => void;
  onImportStaticJson: (jsonText: string) => { ok: boolean; error?: string };
  onResetAll: () => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

export function AdminSeoStaticPanel({
  cms,
  initialRoute = 'home',
  onUpdatePageSeo,
  onUpdateSiteAvailability,
  onExportStaticBundleJson,
  onImportStaticJson,
  onResetAll,
  onNotifySuccess,
  onNotifyError,
}: AdminSeoStaticPanelProps) {
  const [selectedRoute, setSelectedRoute] = useState<PageRoute>(initialRoute);
  const currentConfig = cms.seoByRoute[selectedRoute];
  const [seoTitle, setSeoTitle] = useState(currentConfig?.title ?? '');
  const [seoDesc, setSeoDesc] = useState(currentConfig?.description ?? '');
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Public Website Maintenance / Availability Draft
  const [maintEnabled, setMaintEnabled] = useState(cms.siteAvailability.maintenanceMode);
  const [maintScope, setMaintScope] = useState<SiteAvailabilityConfig['scope']>(
    cms.siteAvailability.scope
  );
  const [maintHeadline, setMaintHeadline] = useState(cms.siteAvailability.headline);
  const [maintMessage, setMaintMessage] = useState(cms.siteAvailability.message);
  const [maintReturn, setMaintReturn] = useState(cms.siteAvailability.expectedReturn);

  const siteOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://inkiitomanohseniorschool.co.ke';
  const liveSitemapUrl = `${siteOrigin}/sitemap.xml`;
  const liveRobotsUrl = `${siteOrigin}/robots.txt`;

  const selectRoute = (route: PageRoute) => {
    setSelectedRoute(route);
    const cfg = cms.seoByRoute[route];
    setSeoTitle(cfg?.title ?? '');
    setSeoDesc(cfg?.description ?? '');
  };

  const handleSaveAvailability = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintHeadline.trim() || !maintMessage.trim()) {
      onNotifyError('Maintenance notice headline and visitor message cannot be empty.');
      return;
    }
    onUpdateSiteAvailability({
      maintenanceMode: maintEnabled,
      scope: maintScope,
      headline: maintHeadline.trim(),
      message: maintMessage.trim(),
      expectedReturn: maintReturn.trim(),
    });
    onNotifySuccess(
      maintEnabled
        ? `Public website switched OFF (${
            maintScope === 'entire-site' ? 'All public pages' : 'Landing page only'
          } showing maintenance notice).`
        : 'Public website is now LIVE for all visitors.',
      {
        action: maintEnabled ? 'Enabled Maintenance Mode' : 'Restored Live Website',
        section: 'Website Availability',
      }
    );
  };

  const handleSaveSeo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seoTitle.trim() || !seoDesc.trim()) {
      onNotifyError('Meta title and meta description cannot be empty.');
      return;
    }
    onUpdatePageSeo(selectedRoute, {
      ...cms.seoByRoute[selectedRoute],
      title: seoTitle.trim(),
      description: seoDesc.trim(),
    });
    onNotifySuccess(`Updated SEO metadata for route "${selectedRoute}".`, {
      action: 'Updated SEO Metadata',
      section: 'SEO & Sitemap',
    });
  };

  const handleCopySitemapUrl = async () => {
    try {
      await navigator.clipboard.writeText(liveSitemapUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2500);
      onNotifySuccess('Copied live sitemap URL for Google Search Console.');
    } catch {
      onNotifyError('Unable to copy automatically — please highlight and copy the sitemap URL.');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = onImportStaticJson(reader.result);
        if (res.ok) {
          onNotifySuccess('Imported CMS JSON backup successfully.', {
            action: 'Imported Backup JSON',
            section: 'SEO & Backup',
          });
        } else {
          onNotifyError(res.error ?? 'Failed to import JSON backup.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      {/* Public Website Availability & Maintenance Switch */}
      <form
        onSubmit={handleSaveAvailability}
        className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F]">
              <Wrench className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Public Site Visibility Control
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                Maintenance &amp; Website Updating Switch
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4A5568]">
                Temporarily switch off the public landing page (or the whole website) while uploading
                term updates or photos. Staff signed in at <code className="font-mono">/admin</code>{' '}
                keep full dashboard and preview access.
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 self-start rounded-md bg-[#7D1D25] px-4 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#5F1319] sm:self-auto"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save Visibility Settings</span>
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-3.5">
            <input
              type="checkbox"
              checked={maintEnabled}
              onChange={(e) => setMaintEnabled(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#7D1D25]"
            />
            <div>
              <p className="text-xs font-semibold text-[#0E233F]">
                Enable Maintenance Mode (Take Public Website Offline)
              </p>
              <p className="mt-0.5 text-[11px] text-[#4A5568]">
                {maintEnabled
                  ? 'Visitors currently see the official school maintenance notice.'
                  : 'Public website is currently live for visitors.'}
              </p>
            </div>
          </label>

          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#0E233F]">
              Maintenance Scope
            </label>
            <select
              value={maintScope}
              onChange={(e) => setMaintScope(e.target.value as SiteAvailabilityConfig['scope'])}
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs text-[#0E233F]"
            >
              <option value="home-only">Landing Page Only (Keep other subpages open)</option>
              <option value="entire-site">Entire Public Website (All public routes)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#0E233F]">
              Notice Headline
            </label>
            <input
              type="text"
              value={maintHeadline}
              onChange={(e) => setMaintHeadline(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] px-3 text-sm"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#0E233F]">
              Expected Restoration Note
            </label>
            <input
              type="text"
              value={maintReturn}
              onChange={(e) => setMaintReturn(e.target.value)}
              placeholder="e.g. Today at 4:00 PM EAT"
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] px-3 text-sm"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-semibold text-[#0E233F]">
            Visitor Maintenance Message
          </label>
          <textarea
            rows={2}
            value={maintMessage}
            onChange={(e) => setMaintMessage(e.target.value)}
            className="mt-1 w-full rounded border border-[#D4CEC2] p-3 text-sm"
          />
        </div>
      </form>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-2 lg:col-span-4">
          {ROUTE_LABELS.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => selectRoute(item.route)}
              className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-md border px-4 py-2.5 text-left text-xs font-semibold ${
                selectedRoute === item.route
                  ? 'border-[#7D1D25] bg-[#FDF5F5] text-[#7D1D25]'
                  : 'border-[#E4DFD5] bg-white text-[#0E233F] hover:bg-[#FAF8F5]'
              }`}
            >
              <span className="truncate">{item.label}</span>
              <span className="shrink-0 font-mono text-[#64748B]">
                {cms.seoByRoute[item.route]?.title.length ?? 0}c
              </span>
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSaveSeo}
          className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6 lg:col-span-8"
        >
          <div className="flex flex-col gap-3 border-b border-[#E4DFD5] pb-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-serif text-xl font-bold text-[#0E233F]">
              Page SEO Metadata ({selectedRoute})
            </h2>
            <button
              type="submit"
              className="inline-flex min-h-[40px] self-start items-center gap-1.5 rounded-md bg-[#7D1D25] px-4 text-xs font-semibold whitespace-nowrap text-white sm:self-auto"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save SEO</span>
            </button>
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
              <label className="font-semibold text-[#0E233F]">Document Title Tag</label>
              <span className="font-mono text-[#64748B]">{seoTitle.length} chars (target 50–65)</span>
            </div>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded border border-[#D4CEC2] px-3 text-sm"
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
              <label className="font-semibold text-[#0E233F]">Meta Description</label>
              <span className="font-mono text-[#64748B]">{seoDesc.length} chars (target 120–160)</span>
            </div>
            <textarea
              rows={3}
              value={seoDesc}
              onChange={(e) => setSeoDesc(e.target.value)}
              className="mt-1.5 w-full rounded border border-[#D4CEC2] p-3 text-sm"
            />
          </div>
        </form>
      </div>

      {/* Automatic Dynamic Sitemap for Google Search Console */}
      <div className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-[#0F766E] uppercase">
              Automated Cloud Indexing
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-[#0E233F]">
              Dynamic Sitemap &amp; Google Search Console URLs
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#4A5568]">
              Every public school page uses clean URLs and is indexed automatically at{' '}
              <code className="font-mono text-xs">/sitemap.xml</code> without manual XML downloads.
              Submit the live sitemap URL below once in Google Search Console or Bing Webmaster Tools.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 self-start text-xs font-semibold text-[#0F766E]">
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span>Auto-Synced Live</span>
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-[#4A5568] uppercase">
              Submit This URL in Google Search Console
            </p>
            <p className="mt-1 break-all font-mono text-xs font-semibold text-[#0E233F]">
              {liveSitemapUrl}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleCopySitemapUrl()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]"
              >
                {copiedUrl ? (
                  <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedUrl ? 'Copied' : 'Copy Sitemap URL'}</span>
              </button>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                <span>Open /sitemap.xml</span>
              </a>
            </div>
          </div>

          <div className="rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-[#4A5568] uppercase">
              Search Crawler Directives
            </p>
            <p className="mt-1 break-all font-mono text-xs font-semibold text-[#0E233F]">
              {liveRobotsUrl}
            </p>
            <p className="mt-2 text-xs text-[#4A5568]">
              Allows all public academic, admissions, and notice routes while blocking{' '}
              <code className="font-mono">/admin</code> from search engine results.
            </p>
          </div>
        </div>
      </div>

      {/* Full CMS + Inbox Backup & Reset */}
      <div className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
        <h2 className="font-serif text-xl font-bold text-[#0E233F]">
          Portable Full Backup &amp; Recovery
        </h2>
        <p className="mt-1 max-w-3xl text-sm text-[#4A5568]">
          Changes saved here publish directly to Firebase Firestore for live visitors. Download a
          full JSON backup for safekeeping or restore from an exported backup file.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
          <button
            type="button"
            onClick={onExportStaticBundleJson}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#0E233F] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#17365E] sm:w-auto"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Download Full Backup (.json)</span>
          </button>
          <label className="relative inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-md border border-[#D4CEC2] bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#0E233F] hover:bg-[#FAF8F5] sm:w-auto">
            <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Import JSON Backup</span>
            <input type="file" accept=".json,application/json" onChange={handleImportFile} className="sr-only" />
          </label>
        </div>

        <div className="mt-6 border-t border-[#E4DFD5] pt-5">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#7D1D25]/40 px-4 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Browser Edits to Official School Defaults</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-md border border-[#7D1D25]/30 bg-[#FDF5F5] p-4">
              <p className="text-xs font-semibold text-[#7D1D25]">
                Confirm restoring all browser CMS records to official built-in defaults?
              </p>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  onNotifySuccess('Restored all CMS records to official defaults.', {
                    action: 'Reset CMS Defaults',
                    section: 'System',
                  });
                }}
                className="min-h-[36px] rounded bg-[#7D1D25] px-4 text-xs font-semibold text-white"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] rounded border border-[#D4CEC2] bg-white px-4 text-xs font-semibold text-[#0E233F]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
