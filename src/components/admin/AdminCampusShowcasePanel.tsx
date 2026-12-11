import { useState } from 'react';
import { Camera, Cloud, Edit3, ExternalLink, Save, Trash2, Upload } from 'lucide-react';
import { MEDIA_PRESETS } from '../../data/schoolData';
import type {
  CampusShowcaseItem,
  CloudinaryConfig,
  MediaPresetKey,
  PageRoute,
} from '../../types/school';
import { isCloudinaryConfigured, uploadCmsImageAsset } from '../../utils/cloudinaryUpload';
import { ImageWithFallback } from '../ImageWithFallback';

interface AdminCampusShowcasePanelProps {
  items: CampusShowcaseItem[];
  cloudinaryConfig: CloudinaryConfig;
  onAddItem: (item: CampusShowcaseItem) => void;
  onUpdateItem: (item: CampusShowcaseItem) => void;
  onDeleteItem: (id: string) => void;
  onOpenCdnSettings: () => void;
  onNavigate: (route: PageRoute) => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

const ALL_MEDIA_KEYS = Object.keys(MEDIA_PRESETS) as MediaPresetKey[];
const SHOWCASE_AREAS = [
  'School Facilities',
  'Student Labs',
  'Sports & Activities',
  'Boarding & Student Life',
];

export function AdminCampusShowcasePanel({
  items,
  cloudinaryConfig,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onOpenCdnSettings,
  onNavigate,
  onNotifySuccess,
  onNotifyError,
}: AdminCampusShowcasePanelProps) {
  const cloudinaryActive = isCloudinaryConfigured(cloudinaryConfig);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('School Facilities');
  const [location, setLocation] = useState('Main Campus');
  const [caption, setCaption] = useState('');
  const [description, setDescription] = useState('');
  const [mediaKey, setMediaKey] = useState<MediaPresetKey>('campus');
  const [customImg, setCustomImg] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadNote, setUploadNote] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('School Facilities');
    setLocation('Main Campus');
    setCaption('');
    setDescription('');
    setCustomImg('');
    setImageAlt('');
    setUploadNote('');
  };

  const handleUpload = async (file: File) => {
    setUploadingImg(true);
    try {
      const result = await uploadCmsImageAsset(file, cloudinaryConfig);
      if (result.ok) {
        setCustomImg(result.url);
        setUploadNote(result.sizeLabel);
      } else {
        onNotifyError(result.error);
      }
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !caption.trim()) {
      onNotifyError('Please enter a showcase title and short caption.');
      return;
    }

    const payload: CampusShowcaseItem = {
      id: editingId ?? `campus-cms-${Date.now()}`,
      title: title.trim(),
      category: category.trim() || 'School Facilities',
      location: location.trim() || 'Main Campus',
      caption: caption.trim(),
      description: description.trim() || caption.trim(),
      image: customImg.trim() || MEDIA_PRESETS[mediaKey].image,
      imageAlt: imageAlt.trim() || `${title.trim()} — Inkiito Manoh Senior School`,
    };

    if (editingId) {
      onUpdateItem(payload);
      onNotifySuccess(`Updated campus life showcase “${payload.title}”.`, {
        action: 'Updated Campus Showcase',
        section: 'Campus Life',
      });
    } else {
      onAddItem(payload);
      onNotifySuccess(`Added campus life showcase “${payload.title}”.`, {
        action: 'Added Campus Showcase',
        section: 'Campus Life',
      });
    }
    resetForm();
  };

  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F]">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Campus Life Page (/campus-life) &amp; Homepage Showcase
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                Student Life Showcase (Photos, Captions &amp; Descriptions)
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4A5568]">
                Manage campus facility and student life story cards featuring titles, locations,
                captions, and rich descriptions. This is kept separate from the category-only Photo
                Gallery (<code className="font-mono">/gallery</code>).
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenCdnSettings}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 text-xs font-semibold whitespace-nowrap ${
                cloudinaryActive
                  ? 'border-[#0F766E]/40 bg-[#F0FDFA] text-[#0F766E]'
                  : 'border-[#D4CEC2] bg-[#FAF8F5] text-[#0E233F] hover:bg-[#F2EFE9]'
              }`}
            >
              <Cloud className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {cloudinaryActive
                  ? `Cloudinary HD · ${cloudinaryConfig.cloudName}`
                  : 'Configure Cloudinary CDN'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('campus-life')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0E233F] px-3.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#17365E]"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Open /campus-life Page</span>
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="min-w-0 space-y-3 self-start rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
        >
          <h3 className="font-serif text-lg font-bold text-[#0E233F]">
            {editingId ? 'Edit Campus Showcase Card' : 'Add Campus Life Showcase Card'}
          </h3>

          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">
              Showcase Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Chemistry & Titration Lab"
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-sm"
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Campus Area</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
              >
                {SHOWCASE_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Science Complex · Lab 02"
                className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">
              Short Photo Caption *
            </label>
            <textarea
              rows={2}
              required
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Concise summary line shown beneath the headline"
              className="mt-1 w-full rounded border border-[#D4CEC2] bg-white p-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">
              Full Student Life Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed story about how students use this space, daily activities, and mentorship..."
              className="mt-1 w-full rounded border border-[#D4CEC2] bg-white p-2.5 text-sm"
            />
          </div>

          <select
            value={mediaKey}
            onChange={(e) => setMediaKey(e.target.value as MediaPresetKey)}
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
                <Upload className="h-3.5 w-3.5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                <span>{uploadingImg ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImg}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void handleUpload(file);
                    }
                  }}
                  className="sr-only"
                />
              </label>

              <input
                type="url"
                value={customImg}
                onChange={(e) => setCustomImg(e.target.value)}
                placeholder="Or paste https:// photo URL"
                className="min-h-[38px] min-w-0 flex-1 rounded border border-[#D4CEC2] px-2.5 text-xs"
              />

              {customImg && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomImg('');
                    setUploadNote('');
                  }}
                  className="inline-flex min-h-[38px] shrink-0 items-center rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#7D1D25]"
                >
                  Clear
                </button>
              )}
            </div>

            {customImg && (
              <div className="flex min-w-0 items-center gap-2.5 rounded border border-[#E4DFD5] bg-[#FAF8F5] p-2">
                <ImageWithFallback
                  src={customImg}
                  alt={imageAlt || title || 'Campus showcase preview'}
                  className="h-12 w-16 shrink-0 rounded object-cover"
                />
                <span className="min-w-0 truncate text-[11px] font-medium text-[#0E233F]">
                  {uploadNote || 'Custom image active'}
                </span>
              </div>
            )}

            <input
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              placeholder="Photo alt text (for accessibility & SEO)"
              className="min-h-[36px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={uploadingImg}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded bg-[#7D1D25] px-4 text-xs font-semibold text-white disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingId ? 'Save Showcase Card' : 'Add to Campus Showcase'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="min-w-0 space-y-4 lg:col-span-7">
          <h3 className="font-serif text-lg font-bold text-[#0E233F]">
            Published Campus Life Cards ({items.length})
          </h3>

          {items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D4CEC2] bg-white p-10 text-center text-xs text-[#4A5568]">
              No Campus Showcase cards yet. Use the form on the left to add student life photos with
              captions and descriptions.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex min-w-0 flex-col justify-between overflow-hidden rounded-lg border border-[#E4DFD5] bg-white"
                >
                  <ImageWithFallback
                    src={item.image}
                    alt={item.imageAlt}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="truncate text-xs font-semibold text-[#7D1D25]">
                        {item.category} · {item.location}
                      </p>
                      <p className="mt-1 font-serif text-sm font-bold text-[#0E233F]">
                        {item.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs font-medium text-[#17202E]">
                        {item.caption}
                      </p>
                      {item.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-[#4A5568]">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="mt-3 flex gap-2 border-t border-[#E4DFD5] pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setTitle(item.title);
                          setCategory(item.category);
                          setLocation(item.location);
                          setCaption(item.caption);
                          setDescription(item.description ?? '');
                          setCustomImg(item.image);
                          setImageAlt(item.imageAlt);
                          setUploadNote('');
                        }}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded border border-[#D4CEC2] text-xs font-semibold text-[#0E233F]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteItem(item.id);
                          onNotifySuccess(`Removed showcase card “${item.title}”.`);
                        }}
                        aria-label={`Delete ${item.title}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-3 text-xs text-[#7D1D25]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
