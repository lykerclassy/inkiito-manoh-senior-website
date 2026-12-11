import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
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
import { GALLERY_CATEGORIES, MEDIA_PRESETS } from '../../data/schoolData';
import type {
  CampusGalleryItem,
  CloudinaryConfig,
  GalleryCategory,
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
const CUSTOM_CATEGORY_SENTINEL = '__custom__';

interface BulkQueueItem {
  id: string;
  fileName: string;
  status: 'queued' | 'uploading' | 'done' | 'error';
  detail: string;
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

  const allCategoryOptions = useMemo(() => {
    const seen = new Set<string>(GALLERY_CATEGORIES);
    const extras: string[] = [];
    for (const item of galleryItems) {
      const cat = item.category?.trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        extras.push(cat);
      }
    }
    return [...GALLERY_CATEGORIES, ...extras];
  }, [galleryItems]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of galleryItems) {
      const cat = item.category?.trim();
      if (!cat) continue;
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return counts;
  }, [galleryItems]);

  // Bulk Upload State
  const [bulkCategoryChoice, setBulkCategoryChoice] = useState<string>(GALLERY_CATEGORIES[0]);
  const [bulkCustomCategory, setBulkCustomCategory] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [bulkQueue, setBulkQueue] = useState<BulkQueueItem[]>([]);

  // Single Photo Add / Edit State (category + photo only — no titles or descriptions)
  const [editingGalId, setEditingGalId] = useState<string | null>(null);
  const [galCategoryChoice, setGalCategoryChoice] = useState<string>(GALLERY_CATEGORIES[0]);
  const [galCustomCategory, setGalCustomCategory] = useState('');
  const [galMediaKey, setGalMediaKey] = useState<MediaPresetKey>('library');
  const [galCustomImg, setGalCustomImg] = useState('');
  const [galImageAlt, setGalImageAlt] = useState('');
  const [uploadingGalImg, setUploadingGalImg] = useState(false);
  const [galUploadNote, setGalUploadNote] = useState('');

  // Gallery Filter State
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const mobileFilterRailRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mobileFilterRailRef.current;
    if (!container) return;
    const activeButton = container.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (activeButton) {
      activeButton.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [filterCategory]);

  const resolvedBulkCategory: GalleryCategory =
    bulkCategoryChoice === CUSTOM_CATEGORY_SENTINEL
      ? bulkCustomCategory.trim() || GALLERY_CATEGORIES[0]
      : bulkCategoryChoice;

  const resolvedSingleCategory: GalleryCategory =
    galCategoryChoice === CUSTOM_CATEGORY_SENTINEL
      ? galCustomCategory.trim() || GALLERY_CATEGORIES[0]
      : galCategoryChoice;

  const resetGalForm = () => {
    setEditingGalId(null);
    setGalCategoryChoice(GALLERY_CATEGORIES[0]);
    setGalCustomCategory('');
    setGalCustomImg('');
    setGalImageAlt('');
    setGalUploadNote('');
  };

  const handleBulkFiles = async (fileList: FileList | File[]) => {
    if (
      bulkCategoryChoice === CUSTOM_CATEGORY_SENTINEL &&
      !bulkCustomCategory.trim()
    ) {
      onNotifyError('Please type your custom category name before starting the bulk upload.');
      return;
    }

    const imageFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      onNotifyError('Please select one or more valid image files (JPG, PNG, or WebP).');
      return;
    }

    const targetCategory = resolvedBulkCategory;
    const initialQueue: BulkQueueItem[] = imageFiles.map((file, index) => ({
      id: `bulk-${Date.now()}-${index}`,
      fileName: file.name,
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
        createdItems.push({
          id: `gal-bulk-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          category: targetCategory,
          image: res.url,
          imageAlt: `${targetCategory} — Inkiito Manoh Senior School`,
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
        `Added ${createdItems.length} photograph${
          createdItems.length === 1 ? '' : 's'
        } under “${targetCategory}” on /gallery${failCount > 0 ? ` (${failCount} failed)` : '.'}`,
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
      } else {
        onNotifyError(result.error);
      }
    } finally {
      setUploadingGalImg(false);
    }
  };

  const handleGalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      galCategoryChoice === CUSTOM_CATEGORY_SENTINEL &&
      !galCustomCategory.trim()
    ) {
      onNotifyError('Please enter a custom category name.');
      return;
    }

    const resolvedCategory = resolvedSingleCategory;
    const resolvedImage = galCustomImg.trim() || MEDIA_PRESETS[galMediaKey].image;
    const payload: CampusGalleryItem = {
      id: editingGalId ?? `gal-cms-${Date.now()}`,
      category: resolvedCategory,
      image: resolvedImage,
      imageAlt: galImageAlt.trim() || `${resolvedCategory} — Inkiito Manoh Senior School`,
    };
    if (editingGalId) {
      onUpdateGalleryItem(payload);
      onNotifySuccess(`Updated gallery photo under “${payload.category}”.`, {
        action: 'Updated Gallery Photo',
        section: 'Photo Gallery',
      });
    } else {
      onAddGalleryItem(payload);
      onNotifySuccess(`Added photograph to “${payload.category}” on /gallery.`, {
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
                Categorised School Photo Gallery &amp; Bulk Uploader
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4A5568]">
                Photos uploaded here publish to the standalone{' '}
                <code className="font-mono">/gallery</code> archive organised purely by category (no
                titles or descriptions). For captioned student life showcases, use the Campus Life
                Showcase tab.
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
            Bulk Upload Multiple Photographs by Category
          </h3>
          <p className="mt-1 text-xs text-[#4A5568]">
            Choose a gallery category below (or add a custom category), then drop or select multiple
            images at once.
            {!cloudinaryActive &&
              ' Tip: Connect Cloudinary under Hero Banners & CDN before bulk uploading large batches of HD photos.'}
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-[#0E233F]">
              Gallery Category for Batch ({allCategoryOptions.length} options)
            </label>
            <select
              value={bulkCategoryChoice}
              onChange={(e) => setBulkCategoryChoice(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs font-medium text-[#0E233F]"
            >
              {allCategoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value={CUSTOM_CATEGORY_SENTINEL}>+ Type Custom Category…</option>
            </select>
          </div>

          {bulkCategoryChoice === CUSTOM_CATEGORY_SENTINEL && (
            <div className="min-w-0">
              <label className="block text-xs font-semibold text-[#0E233F]">
                Custom Category Name *
              </label>
              <input
                type="text"
                value={bulkCustomCategory}
                onChange={(e) => setBulkCustomCategory(e.target.value)}
                placeholder="e.g. Form 4 / Grade 12 Farewell"
                className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs text-[#0E233F]"
              />
            </div>
          )}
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
              : `Drag & drop photos for “${resolvedBulkCategory}”`}
          </p>
          <p className="mt-1 text-xs text-[#4A5568]">
            Supports JPG, PNG, or WebP (up to 10 MB per photo). Select 2, 5, 10+ photos together.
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
                  <p className="truncate font-medium text-[#0E233F]">{row.fileName}</p>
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

      {/* Single Add / Category Update Form + Published Gallery Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleGalSubmit}
          className="min-w-0 space-y-3 self-start rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
        >
          <h3 className="font-serif text-lg font-bold text-[#0E233F]">
            {editingGalId ? 'Update Photo Category or Image' : 'Add Single Gallery Photo'}
          </h3>
          <p className="text-xs text-[#4A5568]">
            Gallery photos appear without titles or descriptions — just pick the category and
            upload or link the photograph.
          </p>

          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">
              Photo Category *
            </label>
            <select
              value={galCategoryChoice}
              onChange={(e) => setGalCategoryChoice(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs font-medium text-[#0E233F]"
            >
              {allCategoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value={CUSTOM_CATEGORY_SENTINEL}>+ Type Custom Category…</option>
            </select>
          </div>

          {galCategoryChoice === CUSTOM_CATEGORY_SENTINEL && (
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">
                Custom Category Name *
              </label>
              <input
                type="text"
                required
                value={galCustomCategory}
                onChange={(e) => setGalCustomCategory(e.target.value)}
                placeholder="e.g. Science Week 2027"
                className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">
              Built-in Campus Preset (if not uploading custom file)
            </label>
            <select
              value={galMediaKey}
              onChange={(e) => setGalMediaKey(e.target.value as MediaPresetKey)}
              className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs"
            >
              {ALL_MEDIA_KEYS.map((k) => (
                <option key={k} value={k}>
                  Preset Photo: {MEDIA_PRESETS[k].label}
                </option>
              ))}
            </select>
          </div>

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
                  alt={galImageAlt || resolvedSingleCategory}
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
              placeholder="Screen-reader alt description (optional, hidden on page)"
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
              <span>{editingGalId ? 'Save Category / Photo' : 'Add to Gallery'}</span>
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
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-bold text-[#0E233F]">
                Published Gallery Photos ({visibleItems.length})
              </h3>
              {filterCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => setFilterCategory('All')}
                  className="text-xs font-semibold text-[#7D1D25] hover:underline"
                >
                  Reset Filter
                </button>
              )}
            </div>

            {/* Small screens (< md): Compact dropdown + single-row swipeable strip */}
            <div className="space-y-2 md:hidden">
              <div className="relative">
                <label htmlFor="admin-gallery-mobile-filter" className="sr-only">
                  Filter published gallery photos by category
                </label>
                <select
                  id="admin-gallery-mobile-filter"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="min-h-[44px] w-full appearance-none rounded-md border border-[#D4CEC2] bg-white py-2 pr-10 pl-3 text-xs font-semibold text-[#0E233F]"
                >
                  <option value="All">All Categories ({galleryItems.length})</option>
                  {allCategoryOptions.map((cat) => {
                    const count = categoryCounts.get(cat) ?? 0;
                    return (
                      <option key={cat} value={cat}>
                        {cat} ({count})
                      </option>
                    );
                  })}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#4A5568]"
                  aria-hidden="true"
                />
              </div>

              <div
                ref={mobileFilterRailRef}
                role="group"
                aria-label="Swipeable gallery category filters"
                className="scrollbar-none flex snap-x flex-nowrap gap-1.5 overflow-x-auto rounded-lg border border-[#E4DFD5] bg-white p-1.5"
              >
                <button
                  type="button"
                  aria-pressed={filterCategory === 'All'}
                  onClick={() => setFilterCategory('All')}
                  className={`min-h-[38px] shrink-0 snap-start rounded px-3 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    filterCategory === 'All'
                      ? 'bg-[#0E233F] text-white'
                      : 'text-[#4A5568] hover:text-[#0E233F]'
                  }`}
                >
                  All ({galleryItems.length})
                </button>
                {allCategoryOptions.map((cat) => {
                  const count = categoryCounts.get(cat) ?? 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={filterCategory === cat}
                      onClick={() => setFilterCategory(cat)}
                      className={`min-h-[38px] shrink-0 snap-start rounded px-3 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        filterCategory === cat
                          ? 'bg-[#0E233F] text-white'
                          : count > 0
                          ? 'text-[#0E233F] hover:bg-[#FAF8F5]'
                          : 'text-[#94A3B8] hover:text-[#4A5568]'
                      }`}
                    >
                      {cat}
                      {count > 0 ? ` (${count})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Medium+ screens (>= md): Wrapped category filter buttons */}
            <div className="hidden flex-wrap gap-1.5 rounded-lg border border-[#E4DFD5] bg-white p-1.5 md:flex">
              <button
                type="button"
                onClick={() => setFilterCategory('All')}
                className={`min-h-[32px] whitespace-nowrap rounded px-2.5 text-[11px] font-semibold transition-colors ${
                  filterCategory === 'All'
                    ? 'bg-[#0E233F] text-white'
                    : 'text-[#4A5568] hover:text-[#0E233F]'
                }`}
              >
                All ({galleryItems.length})
              </button>
              {allCategoryOptions.map((cat) => {
                const count = categoryCounts.get(cat) ?? 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCategory(cat)}
                    className={`min-h-[32px] whitespace-nowrap rounded px-2.5 text-[11px] font-semibold transition-colors ${
                      filterCategory === cat
                        ? 'bg-[#0E233F] text-white'
                        : count > 0
                        ? 'text-[#0E233F] hover:bg-[#FAF8F5]'
                        : 'text-[#94A3B8] hover:text-[#4A5568]'
                    }`}
                  >
                    {cat}
                    {count > 0 ? ` (${count})` : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D4CEC2] bg-white p-10 text-center text-xs text-[#4A5568]">
              No photographs under “{filterCategory}” yet. Select “{filterCategory}” in the Bulk
              Uploader above to upload photos directly here.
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
                  <div className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-[#7D1D25]">
                        {item.category}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center gap-2 border-t border-[#E4DFD5] pt-2.5">
                      <select
                        aria-label={`Change category for photo ${item.id}`}
                        value={allCategoryOptions.includes(item.category) ? item.category : ''}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          onUpdateGalleryItem({
                            ...item,
                            category: e.target.value,
                            imageAlt:
                              item.imageAlt ||
                              `${e.target.value} — Inkiito Manoh Senior School`,
                          });
                          onNotifySuccess(`Moved photo to “${e.target.value}”.`, {
                            action: 'Reassigned Gallery Category',
                            section: 'Photo Gallery',
                          });
                        }}
                        className="min-h-[34px] min-w-0 flex-1 rounded border border-[#D4CEC2] bg-[#FAF8F5] px-2 text-[11px] font-medium text-[#0E233F]"
                      >
                        {allCategoryOptions.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingGalId(item.id);
                          if (allCategoryOptions.includes(item.category)) {
                            setGalCategoryChoice(item.category);
                            setGalCustomCategory('');
                          } else {
                            setGalCategoryChoice(CUSTOM_CATEGORY_SENTINEL);
                            setGalCustomCategory(item.category);
                          }
                          setGalCustomImg(item.image);
                          setGalImageAlt(item.imageAlt);
                          setGalUploadNote('');
                        }}
                        aria-label="Edit photo"
                        className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#0E233F]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onDeleteGalleryItem(item.id);
                          onNotifySuccess(`Removed photograph from “${item.category}”.`);
                        }}
                        aria-label={`Delete ${item.category} photo`}
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded border border-[#D4CEC2] px-2 text-xs text-[#7D1D25]"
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
