import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Cloud,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Handshake,
  ImageOff,
  Loader2,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CloudinaryConfig, PageRoute, SchoolPartner } from '../../types/school';
import { isCloudinaryConfigured, uploadCmsImageAsset } from '../../utils/cloudinaryUpload';
import { ImageWithFallback } from '../ImageWithFallback';

interface AdminPartnersPanelProps {
  partners: SchoolPartner[];
  cloudinaryConfig: CloudinaryConfig;
  onUpdatePartners: (
    items: SchoolPartner[]
  ) => Promise<{ ok: boolean; error?: string }> | void;
  onOpenCdnSettings: () => void;
  onNavigate: (route: PageRoute) => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

function getPartnerInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !/^(and|of|the|for|&|·)$/i.test(w));
  if (words.length === 0) return 'PT';
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return `${words[0][0] ?? ''}${words[1][0] ?? ''}`.toUpperCase();
}

function normalizeOptionalUrl(raw: string): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: '' };
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname.includes('.')) {
      return { ok: false, error: 'Please enter a valid partner website URL (e.g. https://camfed.org).' };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return { ok: false, error: 'Please enter a valid partner website URL (e.g. https://camfed.org).' };
  }
}

export function AdminPartnersPanel({
  partners,
  cloudinaryConfig,
  onUpdatePartners,
  onOpenCdnSettings,
  onNavigate,
  onNotifySuccess,
  onNotifyError,
}: AdminPartnersPanelProps) {
  const cloudinaryActive = isCloudinaryConfigured(cloudinaryConfig);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [partnershipRole, setPartnershipRole] = useState('');
  const [description, setDescription] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoAlt, setLogoAlt] = useState('');
  const [featuredOnHome, setFeaturedOnHome] = useState(true);
  const [uploadingFormLogo, setUploadingFormLogo] = useState(false);
  const [formUploadNote, setFormUploadNote] = useState('');
  const [uploadingCardId, setUploadingCardId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const withLogoCount = partners.filter((p) => Boolean(p.logoUrl?.trim())).length;
  const featuredCount = partners.filter((p) => p.featuredOnHome !== false).length;

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPartnershipRole('');
    setDescription('');
    setWebsiteUrl('');
    setLogoUrl('');
    setLogoAlt('');
    setFeaturedOnHome(true);
    setFormUploadNote('');
  };

  const commitPartners = async (
    nextPartners: SchoolPartner[],
    successMsg: string,
    auditAction: string
  ) => {
    setIsSaving(true);
    try {
      const res = await onUpdatePartners(nextPartners);
      if (res && res.ok === false) {
        onNotifyError(res.error || 'Could not sync partner update to Firestore.');
        return false;
      }
      onNotifySuccess(successMsg, { action: auditAction, section: 'Our Partners' });
      return true;
    } catch (error) {
      onNotifyError(
        error instanceof Error ? error.message : 'Could not save partner changes to Firestore.'
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleFormLogoUpload = async (file: File) => {
    setUploadingFormLogo(true);
    try {
      const result = await uploadCmsImageAsset(file, cloudinaryConfig, {
        preserveTransparency: true,
        maxDimension: 900,
      });
      if (result.ok) {
        setLogoUrl(result.url);
        setFormUploadNote(result.sizeLabel);
        if (!logoAlt.trim() && name.trim()) {
          setLogoAlt(`${name.trim()} official partner logo`);
        }
      } else {
        onNotifyError(result.error);
      }
    } finally {
      setUploadingFormLogo(false);
    }
  };

  const handleDirectCardLogoUpload = async (partner: SchoolPartner, file: File) => {
    setUploadingCardId(partner.id);
    try {
      const result = await uploadCmsImageAsset(file, cloudinaryConfig, {
        preserveTransparency: true,
        maxDimension: 900,
      });
      if (!result.ok) {
        onNotifyError(result.error);
        return;
      }
      const nextPartners = partners.map((p) =>
        p.id === partner.id
          ? {
              ...p,
              logoUrl: result.url,
              logoAlt: p.logoAlt?.trim() || `${partner.name} official logo`,
            }
          : p
      );
      const saved = await commitPartners(
        nextPartners,
        `Uploaded official logo for ${partner.name} (${result.sizeLabel}).`,
        'Uploaded Partner Logo'
      );
      if (saved && editingId === partner.id) {
        setLogoUrl(result.url);
        setFormUploadNote(result.sizeLabel);
      }
    } finally {
      setUploadingCardId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedRole = partnershipRole.trim();
    const trimmedDesc = description.trim();

    if (!trimmedName || !trimmedRole || !trimmedDesc) {
      onNotifyError('Please enter the partner name, partnership role, and short description.');
      return;
    }

    const urlCheck = normalizeOptionalUrl(websiteUrl);
    if (!urlCheck.ok) {
      onNotifyError(urlCheck.error);
      return;
    }

    const payload: SchoolPartner = {
      id: editingId ?? `partner-${Date.now()}`,
      name: trimmedName,
      partnershipRole: trimmedRole,
      description: trimmedDesc,
      logoUrl: logoUrl.trim(),
      logoAlt: logoAlt.trim() || `${trimmedName} official partner logo`,
      websiteUrl: urlCheck.value,
      featuredOnHome,
    };

    const nextPartners = editingId
      ? partners.map((p) => (p.id === editingId ? payload : p))
      : [...partners, payload];

    const saved = await commitPartners(
      nextPartners,
      editingId
        ? `Updated partner “${payload.name}” on the Homepage Our Partners section.`
        : `Added “${payload.name}” to Our Partners.`,
      editingId ? 'Updated Partner' : 'Added Partner'
    );
    if (saved) {
      resetForm();
    }
  };

  const handleStartEdit = (partner: SchoolPartner) => {
    setEditingId(partner.id);
    setName(partner.name);
    setPartnershipRole(partner.partnershipRole);
    setDescription(partner.description);
    setWebsiteUrl(partner.websiteUrl ?? '');
    setLogoUrl(partner.logoUrl ?? '');
    setLogoAlt(partner.logoAlt ?? '');
    setFeaturedOnHome(partner.featuredOnHome !== false);
    setFormUploadNote('');
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= partners.length) return;
    const reordered = [...partners];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    await commitPartners(
      reordered,
      `Reordered partner display sequence (${moved.name}).`,
      'Reordered Partners'
    );
  };

  const handleToggleFeatured = async (partner: SchoolPartner) => {
    const nextFeatured = partner.featuredOnHome === false;
    const nextPartners = partners.map((p) =>
      p.id === partner.id ? { ...p, featuredOnHome: nextFeatured } : p
    );
    await commitPartners(
      nextPartners,
      nextFeatured
        ? `Enabled ${partner.name} in the Homepage “Our Partners” section.`
        : `Hid ${partner.name} from the Homepage “Our Partners” section.`,
      'Toggled Partner Visibility'
    );
  };

  const handleClearPartnerLogo = async (partner: SchoolPartner) => {
    const nextPartners = partners.map((p) =>
      p.id === partner.id ? { ...p, logoUrl: '' } : p
    );
    const saved = await commitPartners(
      nextPartners,
      `Removed logo image for ${partner.name}.`,
      'Removed Partner Logo'
    );
    if (saved && editingId === partner.id) {
      setLogoUrl('');
      setFormUploadNote('');
    }
  };

  const handleDeletePartner = async (partner: SchoolPartner) => {
    const nextPartners = partners.filter((p) => p.id !== partner.id);
    const saved = await commitPartners(
      nextPartners,
      `Deleted partner “${partner.name}”.`,
      'Deleted Partner'
    );
    if (saved && editingId === partner.id) {
      resetForm();
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & CDN Strip */}
      <section className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F]">
              <Handshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Homepage Section · #our-partners
              </p>
              <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                Our Partners &amp; Official Logo Uploader
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4A5568]">
                Manage institutional, bursary, and education partners (such as CAMFED, Ministry of
                Education, and scholarship foundations) displayed on the homepage. Transparent PNG,
                SVG, and WebP logos keep crisp white or transparent backgrounds automatically.
              </p>
              <p className="mt-2 font-mono text-[11px] font-semibold text-[#0E233F] tabular-nums">
                {partners.length} Total Partner{partners.length === 1 ? '' : 's'} · {featuredCount}{' '}
                Shown on Home · {withLogoCount} With Uploaded Logo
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
              onClick={() => onNavigate('home')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0E233F] px-3.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#17365E]"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>View Landing Page</span>
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Add / Edit Partner Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="min-w-0 space-y-3.5 self-start rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
        >
          <div className="border-b border-[#D6CFC2] pb-3">
            <h3 className="font-serif text-lg font-bold text-[#0E233F]">
              {editingId ? 'Edit Partner & Logo' : 'Add New School Partner'}
            </h3>
            <p className="mt-0.5 text-xs text-[#4A5568]">
              Upload a partner logo file directly or paste an approved HTTPS logo URL.
            </p>
          </div>

          <div>
            <label htmlFor="partner-name" className="block text-xs font-semibold text-[#0E233F]">
              Partner Organisation Name *
            </label>
            <input
              id="partner-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. CAMFED Kenya"
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs text-[#0E233F]"
            />
          </div>

          <div>
            <label htmlFor="partner-role" className="block text-xs font-semibold text-[#0E233F]">
              Partnership Role / Programme Area *
            </label>
            <input
              id="partner-role"
              type="text"
              required
              value={partnershipRole}
              onChange={(e) => setPartnershipRole(e.target.value)}
              placeholder="e.g. Girls' Education & Bursary Partner"
              className="mt-1 min-h-[40px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs text-[#0E233F]"
            />
          </div>

          <div>
            <label htmlFor="partner-desc" className="block text-xs font-semibold text-[#0E233F]">
              How This Partnership Supports Learners *
            </label>
            <textarea
              id="partner-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief 1–2 sentence overview of scholarships, mentorship, or infrastructure support."
              className="mt-1 w-full rounded border border-[#D4CEC2] bg-white px-3 py-2 text-xs text-[#0E233F]"
            />
          </div>

          <div>
            <label htmlFor="partner-url" className="block text-xs font-semibold text-[#0E233F]">
              Partner Website URL (optional)
            </label>
            <input
              id="partner-url"
              type="text"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://camfed.org"
              className="mt-1 min-h-[38px] w-full rounded border border-[#D4CEC2] bg-white px-3 text-xs text-[#0E233F]"
            />
          </div>

          {/* Partner Logo Upload Box */}
          <div className="space-y-2.5 rounded-md border border-[#D4CEC2] bg-white p-3.5">
            <p className="text-xs font-semibold text-[#0E233F]">
              Partner Logo (Transparent PNG, SVG, or WebP recommended)
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <label className="relative inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 overflow-hidden rounded bg-[#7D1D25] px-3.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5F1319]">
                {uploadingFormLogo ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{uploadingFormLogo ? 'Uploading Logo…' : 'Upload Logo File'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingFormLogo}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void handleFormLogoUpload(file);
                    }
                  }}
                  className="sr-only"
                />
              </label>

              {logoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setLogoUrl('');
                    setFormUploadNote('');
                  }}
                  className="inline-flex min-h-[38px] items-center rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5]"
                >
                  Clear Logo
                </button>
              )}
            </div>

            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="Or paste https:// partner logo URL"
              className="min-h-[36px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs text-[#0E233F]"
            />

            {logoUrl && (
              <div className="flex min-w-0 items-center gap-3 rounded border border-[#E4DFD5] bg-[#FAF8F5] p-2.5">
                <div className="flex h-12 w-24 shrink-0 items-center justify-center rounded border border-[#E4DFD5] bg-white p-1.5">
                  <ImageWithFallback
                    src={logoUrl}
                    alt={logoAlt || `${name || 'Partner'} logo preview`}
                    className="max-h-full w-auto max-w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold text-[#0E233F]">
                    Logo Ready for Homepage
                  </p>
                  <p className="truncate text-[11px] text-[#4A5568]">
                    {formUploadNote || 'Transparency preserved'}
                  </p>
                </div>
              </div>
            )}

            <input
              type="text"
              value={logoAlt}
              onChange={(e) => setLogoAlt(e.target.value)}
              placeholder="Logo alt text (optional, e.g. CAMFED official logo)"
              className="min-h-[36px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs text-[#0E233F]"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded border border-[#D4CEC2] bg-white px-3 py-2.5 text-xs font-medium text-[#0E233F]">
            <input
              type="checkbox"
              checked={featuredOnHome}
              onChange={(e) => setFeaturedOnHome(e.target.checked)}
              className="h-4 w-4 rounded border-[#D4CEC2] text-[#7D1D25]"
            />
            <span>Feature in Homepage “Our Partners” section</span>
          </label>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={uploadingFormLogo || isSaving}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded bg-[#0E233F] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#17365E] disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{editingId ? 'Save Partner Changes' : 'Add Partner'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[42px] rounded border border-[#D4CEC2] bg-white px-3.5 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Right Column: Existing Partners List with 1-Click Logo Upload */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-lg font-bold text-[#0E233F]">
              Registered Partners ({partners.length})
            </h3>
            <p className="text-xs text-[#4A5568]">
              Use <strong>Upload Logo</strong> on any card below to attach or replace its logo in
              one click.
            </p>
          </div>

          {partners.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D4CEC2] bg-white p-10 text-center text-xs text-[#4A5568]">
              No partners are listed yet. Use the form on the left to add CAMFED or another
              partner organisation.
            </div>
          ) : (
            <div className="space-y-3">
              {partners.map((partner, index) => {
                const hasLogo = Boolean(partner.logoUrl?.trim());
                const isUploadingThis = uploadingCardId === partner.id;
                const isFeatured = partner.featuredOnHome !== false;

                return (
                  <article
                    key={partner.id}
                    className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      {/* Logo Preview Frame */}
                      <div className="flex h-20 w-full shrink-0 items-center justify-center rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-3 sm:w-36">
                        {hasLogo ? (
                          <ImageWithFallback
                            src={partner.logoUrl!}
                            alt={partner.logoAlt || `${partner.name} logo`}
                            fallbackTitle={partner.name}
                            className="max-h-full w-auto max-w-full object-contain"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-center">
                            <span className="font-serif text-base font-bold tracking-wider text-[#0E233F]">
                              {getPartnerInitials(partner.name)}
                            </span>
                            <span className="mt-0.5 text-[10px] font-medium text-[#64748B]">
                              No logo uploaded
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold">
                          <span className="text-[#7D1D25] uppercase">
                            {partner.partnershipRole}
                          </span>
                          <span className="text-[#94A3B8]">·</span>
                          <span className={isFeatured ? 'text-[#0F766E]' : 'text-[#64748B]'}>
                            {isFeatured ? 'Visible on Home' : 'Hidden from Home'}
                          </span>
                        </div>
                        <h4 className="mt-1 font-serif text-base font-bold text-[#0E233F]">
                          {partner.name}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#4A5568]">
                          {partner.description}
                        </p>
                        {partner.websiteUrl?.trim() && (
                          <p className="mt-1.5 truncate font-mono text-[11px] text-[#0E233F]">
                            {partner.websiteUrl}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DFD5] pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="relative inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 overflow-hidden rounded bg-[#0E233F] px-3 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#17365E]">
                          {isUploadingThis ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {isUploadingThis
                              ? 'Uploading…'
                              : hasLogo
                              ? 'Replace Logo'
                              : 'Upload Logo'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={isUploadingThis || isSaving}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (file) {
                                void handleDirectCardLogoUpload(partner, file);
                              }
                            }}
                            className="sr-only"
                          />
                        </label>

                        {hasLogo && (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => void handleClearPartnerLogo(partner)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] bg-[#FAF8F5] px-2.5 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5]"
                          >
                            <ImageOff className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove Logo</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => void handleToggleFeatured(partner)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] bg-white px-2.5 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5]"
                        >
                          {isFeatured ? (
                            <EyeOff className="h-3.5 w-3.5 text-[#4A5568]" aria-hidden="true" />
                          ) : (
                            <Eye className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                          )}
                          <span>{isFeatured ? 'Hide' : 'Show'}</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={index === 0 || isSaving}
                          onClick={() => void handleMove(index, -1)}
                          aria-label={`Move ${partner.name} up`}
                          title="Move up"
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] bg-white text-[#0E233F] disabled:opacity-40"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={index === partners.length - 1 || isSaving}
                          onClick={() => void handleMove(index, 1)}
                          aria-label={`Move ${partner.name} down`}
                          title="Move down"
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] bg-white text-[#0E233F] disabled:opacity-40"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(partner)}
                          aria-label={`Edit ${partner.name}`}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] bg-white px-2.5 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => void handleDeletePartner(partner)}
                          aria-label={`Delete ${partner.name}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] bg-white text-[#7D1D25] hover:bg-[#FDF5F5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
