import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Edit3,
  ExternalLink,
  FolderUp,
  Images,
  Loader2,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { MEDIA_PRESETS } from '../../data/schoolData';
import type {
  CampusGalleryItem,
  CloudinaryConfig,
  MediaPresetKey,
  PageRoute,
} from '../../types/school';
import { isCloudinaryConfigured, uploadCmsImageAsset } from '../../utils/cloudinaryUpload';
import { ImageWithFallback } from '../ImageWithFallback';

interface AdminGalleryPanelProps {
  galleryItems: CampusGalleryItem[];
  cloudinaryConfig: CloudinaryConfig;
  onAddGalleryItem: (item: CampusGalleryItem) => void;
  onAddGalleryItemsBatch: (items: CampusGalleryItem[]) => void;
  onUpdateGalleryItem: (item: CampusGalleryItem) => void;
  onDeleteGalleryItem: (id: string) => void;
  onOpenCdnSettings: () => void;
  onNavigate: (route: PageRoute) => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

const ALL_MEDIA_KEYS = Object.keys(MEDIA_PRESETS) as MediaPresetKey[];
const GALLERY_CATEGORIES: CampusGalleryItem['category'][] = [
  'School Facilities',
  'Student Labs',
  'Sports & Activities',
];

interface BulkQueueItem {
  id: string;
  fileName: string;
  title: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  detail: string;
}

function formatFileNameToTitle(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'School Campus Photograph';
  return cleaned
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
    .slice(0, 80);
}

export function AdminGalleryPanel({
  galleryItems,
  cloudinaryConfig,
  onAddGalleryItem,
  onAddGalleryItemsBatch,
  onUpdateGalleryItem,
  onDeleteGalleryItem,
  onOpenCdnSettings,
  onNavigate,
  onNotifySuccess,
  onNotifyError,
}: AdminGalleryPanelProps) {
  const cloudinaryActive = isCloudinaryConfigured(cloudinaryConfig);

  // Bulk Upload State
  const [bulkCategory, setBulkCategory] =
    useState<CampusGalleryItem['category']>('School Facilities');
  const [bulkLocation, setBulkLocation] = useState('Main Campus');
  const [bulkCaption, setBulkCaption] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [bulkQueue, setBulkQueue] = useState<BulkQueueItem[]>([]);

  // Single Photo Add / Edit State
  const [editingGalId, setEditingGalId] = useState<string | null>(null);
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] =
    useState<CampusGalleryItem['category']>('School Facilities');
  const [galLocation, setGalLocation] = useState('Main Campus');
  const [galCaption, setGalCaption] = useState('');
  const [galMediaKey, setGalMediaKey] = useState<MediaPresetKey>('library');
  const [galCustomImg, setGalCustomImg] = useState('');
  const [galImageAlt, setGalImageAlt] = useState('');
  const [uploadingGalImg, setUploadingGalImg] = useState(false);
  const [galUploadNote, setGalUploadNote] = useState('');

  // Gallery Filter State
  const [filterCategory, setFilterCategory] = useState<'All' | CampusGalleryItem['category']>('All');

  const resetGalForm = () => {
    setEditingGalId(null);
    setGalTitle('');
    setGalLocation('Main Campus');
    setGalCaption('');
    setGalCustomImg('');
    setGalImageAlt('');
    setGalUploadNote('');
  };

  const handleBulkFiles = async (fileList: FileList | File[]) => {
    const imageFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      onNotifyError('Please select one or more valid image files (JPG, PNG, or WebP).');
      return;
    }

    const initialQueue: BulkQueueItem[] = imageFiles.map((file, index) => ({
      id: `bulk-${Date.now()}-${index}`,
      fileName: file.name,
      title: formatFileNameToTitle(file.name),
      status: 'queued',
      detail: `${Math.max(1, Math.round(file.size / 1024))} KB waiting`,
    }));

    setIsBulkUploading(true);
    setBulkQueue(initialQueue);

    const createdItems: CampusGalleryItem[] = [];
    let failCount = 0;

    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const qItem = initialQueue[i];

      setBulkQueue((prev) =>
        prev.map((row) =>
          row.id === qItem.id ? { ...row, status: 'uploading', detail: 'Uploading photo…' } : row
        )
      );

      const res = await uploadCmsImageAsset(file, cloudinaryConfig);
      if (res.ok) {
        const cleanTitle = qItem.title;
        createdItems.push({
          id: `gal-bulk-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          title: cleanTitle,
          category: bulkCategory,
          location: bulkLocation.trim() || 'Main Campus',
          caption: bulkCaption.trim(),
          image: res.url,
          imageAlt: `${cleanTitle} — Inkiito Manoh Senior School`,
        });

        setBulkQueue((prev) =>
          prev.map((row) =>
            row.id === qItem.id ? { ...row, status: 'done', detail: res.sizeLabel } : row
          )
        );
      } else {
        failCount += 1;
        setBulkQueue((prev) =>
          prev.map((row) =>
            row.id === qItem.id ? { ...row, status: 'error', detail: res.error } : row
          )
        );
      }
    }

    if (createdItems.length > 0) {
      onAddGalleryItemsBatch(createdItems);
      onNotifySuccess(
        `Added ${createdItems.length} photograph${createdItems.length === 1 ? '' : 's'} to the Photo Gallery (/gallery)${
          failCount > 0 ? ` (${failCount} failed)` : '.'
        }`,
        { action: 'Bulk Upload Gallery Photos', section: 'Photo Gallery' }
      );
    } else if (failCount > 0) {
      onNotifyError(
        `All ${failCount} selected image(s) failed to upload. Check Cloudinary CDN settings or image size.`
      );
    }

    setIsBulkUploading(false);
  };

  const handleSingleUpload = async (file: File) => {
    setUploadingGalImg(true);
    try {
      const result = await uploadCmsImageAsset(file, cloudinaryConfig);
      if (result.ok) {
        setGalCustomImg(result.url);
        setGalUploadNote(result.sizeLabel);
        if (!galTitle.trim()) {
          setGalTitle(formatFileNameToTitle(file.name));
        }
      } else {
        onNotifyError(result.error);
      }
    } finally {
      setUploadingGalImg(false);
    }
  };

  const handleGalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedTitle = galTitle.trim() || MEDIA_PRESETS[galMediaKey].label;
    const resolvedImage = galCustomImg.trim() || MEDIA_PRESETS[galMediaKey].image;
    const payload: CampusGalleryItem = {
      id: editingGalId ?? `gal-cms-${Date.now()}`,
      title: resolvedTitle,
      category: galCategory,
      location: galLocation.trim() || 'Main Campus',
      caption: galCaption.trim(),
      image: resolvedImage,
      imageAlt: galImageAlt.trim() || `${resolvedTitle} — Inkiito Manoh Senior School`,
    };
    if (editingGalId) {
      onUpdateGalleryItem(payload);
      onNotifySuccess(`Updated gallery photo “${payload.title}”.`, {
        action: 'Updated Gallery Photo',
        section: 'Photo Gallery',
      });
    } else {
      onAddGalleryItem(payload);
      onNotifySuccess(`Added gallery photo “${payload.title}” to /gallery.`, {
        action: 'Added Gallery Photo',
        section: 'Photo Gallery',
      });
    }
    resetGalForm();
  };

  const visibleItems =
    filterCategory === 'All'
      ? galleryItems
      : galleryItems.filter((item) => item.category === filterCategory);

  return (
    <div className="space-y-8">
      {/* Header & Cloudinary CDN Status Strip */}
      <section className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F]">
              <Images className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Standalone Public Page · /gallery
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                Official School Photo Gallery &amp; Bulk Uploader
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4A5568]">
                Every photograph uploaded here publishes directly to the standalone{' '}
                <code className="font-mono">/gallery</code> page and the homepage campus preview.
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
              onClick={() => onNavigate('gallery')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0E233F] px-3.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#17365E]"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Open /gallery Page</span>
            </button>
          </div>
        </div>
      </section>

      {/* Multi-File Bulk Uploader */}
      <section className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
        <div className="border-b border-[#E4DFD5] pb-4">
          <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
            Batch Media Upload
          </p>
          <h3 className="mt-0.5 font-serif text-lg font-bold text-[#0E233F]">
            Bulk Upload Multiple Photographs to Photo Gallery
          </h3>
          <p className="mt-1 text-xs text-[#4A5568]">
            Set the default category and location below, then select or drop multiple images at once.
            Filenames automatically become editable photo titles.
            {!cloudinaryActive &&
              ' Tip: Connect Cloudinary under Hero Banners & CDN before bulk uploading large batches of HD photos.'}
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#0E233F]">
              Default Category for Batch
            </label>
            <select
              value={bulkCategory}
              onChange={(e) => setBulkCategory(e.target.value as CampusGalleryItem['category'])}
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs text-[#0E233F]"
            >
              {GALLERY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#0E233F]">
              Campus Location (Optional)
            </label>
            <input
              type="text"
              value={bulkLocation}
              onChange={(e) => setBulkLocation(e.target.value)}
              placeholder="e.g. Science Block / Main Field"
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs text-[#0E233F]"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#0E233F]">
              Shared Caption Note (Optional)
            </label>
            <input
              type="text"
              value={bulkCaption}
              onChange={(e) => setBulkCaption(e.target.value)}
              placeholder="e.g. Term 1 2027 Campus Highlight"
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs text-[#0E233F]"
            />
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isBulkUploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (!isBulkUploading && e.dataTransfer.files?.length) {
              void handleBulkFiles(e.dataTransfer.files);
            }
          }}
          className={`mt-4 flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
            isDragging
              ? 'border-[#7D1D25] bg-[#FDF5F5]'
              : 'border-[#D4CEC2] bg-[#FAF8F5] hover:border-[#0E233F]/50'
          }`}
        >
          <FolderUp className="h-8 w-8 text-[#7D1D25]" aria-hidden="true" />
          <p className="mt-2 font-serif text-base font-bold text-[#0E233F]">
            {isBulkUploading
              ? 'Uploading Selected Photographs…'
              : 'Drag & drop multiple school photos here'}
          </p>
          <p className="mt-1 text-xs text-[#4A5568]">
            Supports JPG, PNG, or WebP (up to 10 MB per photo). You can select 2, 5, 10+ photos together.
          </p>

          <label className="relative mt-4 inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-md bg-[#7D1D25] px-5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5F1319]">
            {isBulkUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isBulkUploading ? 'Uploading Batch…' : 'Select Multiple Photos'}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={isBulkUploading}
              onChange={(e) => {
                const files = e.target.files;
                if (files && files.length > 0) {
                  void handleBulkFiles(files);
                }
                e.target.value = '';
              }}
              className="sr-only"
            />
          </label>
        </div>

        {bulkQueue.length > 0 && (
          <div className="mt-4 divide-y divide-[#E4DFD5] rounded-md border border-[#E4DFD5] bg-[#FAF8F5]">
            {bulkQueue.map((row) => (
              <div
                key={row.id}
                className="flex min-w-0 items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {row.status === 'uploading' && (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0E233F]" aria-hidden="true" />
                  )}
                  {row.status === 'done' && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                  )}
                  {row.status === 'error' && (
                    <AlertCircle className="h-4 w-4 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                  )}
                  {row.status === 'queued' && (
                    <Images className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#0E233F]">{row.title}</p>
                    <p className="truncate text-[11px] text-[#4A5568]">{row.fileName}</p>
                  </div>
                </div>
                <span
                  className={`shrink-0 font-mono text-[11px] ${
                    row.status === 'error'
                      ? 'text-[#7D1D25]'
                      : row.status === 'done'
                      ? 'text-[#0F766E]'
                      : 'text-[#4A5568]'
                  }`}
                >
                  {row.detail}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Single Add / Edit Photo Form + Published Gallery Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleGalSubmit}
          className="min-w-0 space-y-3 self-start rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
        >
          <h3 className="font-serif text-lg font-bold text-[#0E233F]">
            {editingGalId ? 'Edit Gallery Photograph' : 'Add Single Gallery Photo'}
          </h3>

          <input
            type="text"
            value={galTitle}
            onChange={(e) => setGalTitle(e.target.value)}
            placeholder="Photo Title / Label"
            className="min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-sm"
          />

          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={galCategory}
              onChange={(e) => setGalCategory(e.target.value as CampusGalleryItem['category'])}
              className="min-h-[38px] min-w-0 rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            >
              {GALLERY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={galLocation}
              onChange={(e) => setGalLocation(e.target.value)}
              placeholder="Campus Location (e.g. Science Wing)"
              className="min-h-[38px] min-w-0 rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            />
          </div>

          <textarea
            rows={2}
            value={galCaption}
            onChange={(e) => setGalCaption(e.target.value)}
            placeholder="Caption displayed on Photo Gallery cards & lightbox (optional)"
            className="w-full rounded border border-[#D4CEC2] bg-white p-2.5 text-sm"
          />

          <select
            value={galMediaKey}
            onChange={(e) => setGalMediaKey(e.target.value as MediaPresetKey)}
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
                <span>{uploadingGalImg ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingGalImg}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void handleSingleUpload(file);
                    }
                  }}
                  className="sr-only"
                />
              </label>

              <input
                type="url"
                value={galCustomImg}
                onChange={(e) => setGalCustomImg(e.target.value)}
                placeholder="Or paste https:// photo URL"
                className="min-h-[38px] min-w-0 flex-1 rounded border border-[#D4CEC2] px-2.5 text-xs"
              />

              {galCustomImg && (
                <button
                  type="button"
                  onClick={() => {
                    setGalCustomImg('');
                    setGalUploadNote('');
                  }}
                  className="inline-flex min-h-[38px] shrink-0 items-center rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#7D1D25]"
                >
                  Clear
                </button>
              )}
            </div>

            {galCustomImg && (
              <div className="flex min-w-0 items-center gap-2.5 rounded border border-[#E4DFD5] bg-[#FAF8F5] p-2">
                <ImageWithFallback
                  src={galCustomImg}
                  alt={galImageAlt || galTitle || 'Gallery photo preview'}
                  className="h-12 w-16 shrink-0 rounded object-cover"
                />
                <span className="min-w-0 truncate text-[11px] font-medium text-[#0E233F]">
                  {galUploadNote || 'Custom image selected'}
                </span>
              </div>
            )}

            {uploadingGalImg && (
              <p className="text-[11px] font-medium text-[#0F766E]">Uploading gallery photograph...</p>
            )}

            <input
              type="text"
              value={galImageAlt}
              onChange={(e) => setGalImageAlt(e.target.value)}
              placeholder="Photo alt text (for accessibility & SEO)"
              className="min-h-[36px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={uploadingGalImg}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded bg-[#0E233F] px-4 text-xs font-semibold text-white disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editingGalId ? 'Update Photo' : 'Add to Gallery'}</span>
            </button>
            {editingGalId && (
              <button
                type="button"
                onClick={resetGalForm}
                className="min-h-[40px] rounded border border-[#D4CEC2] bg-white px-3 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h3 className="font-serif text-lg font-bold text-[#0E233F]">
              Published Gallery ({visibleItems.length})
            </h3>
            <div className="flex flex-wrap gap-1 rounded-lg border border-[#E4DFD5] bg-white p-1">
              {(['All', ...GALLERY_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`min-h-[32px] whitespace-nowrap rounded px-2.5 text-[11px] font-semibold transition-colors ${
                    filterCategory === cat
                      ? 'bg-[#0E233F] text-white'
                      : 'text-[#4A5568] hover:text-[#0E233F]'
                  }`}
                >
                  {cat === 'All' ? 'All' : cat}
                </button>
              ))}
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D4CEC2] bg-white p-10 text-center text-xs text-[#4A5568]">
              No photographs in this category yet. Use the Bulk Uploader above or Single Photo form
              to add campus photographs.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {visibleItems.map((item) => (
                <div
                  key={item.id}
                  className="flex min-w-0 flex-col justify-between overflow-hidden rounded-lg border border-[#E4DFD5] bg-white"
                >
                  <ImageWithFallback
                    src={item.image}
                    alt={item.imageAlt}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-4">
                    <p className="truncate text-xs font-semibold text-[#7D1D25]">
                      {item.category} · {item.location}
                    </p>
                    <p className="mt-1 truncate font-serif text-sm font-bold text-[#0E233F]">
                      {item.title}
                    </p>
                    {item.caption && (
                      <p className="mt-1 line-clamp-2 text-xs text-[#4A5568]">{item.caption}</p>
                    )}
                    <div className="mt-3 flex gap-2 border-t border-[#E4DFD5] pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGalId(item.id);
                          setGalTitle(item.title);
                          setGalCategory(item.category);
                          setGalLocation(item.location);
                          setGalCaption(item.caption);
                          setGalCustomImg(item.image);
                          setGalImageAlt(item.imageAlt);
                          setGalUploadNote('');
                        }}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded border border-[#D4CEC2] text-xs font-semibold text-[#0E233F]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteGalleryItem(item.id);
                          onNotifySuccess(`Removed photo “${item.title}”.`);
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
