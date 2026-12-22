import { useEffect, useRef, useState } from 'react';
import { Edit3, ExternalLink, Plus, Save, Trash2, Upload } from 'lucide-react';
import type {
  CloudinaryConfig,
  CoreValueItem,
  ExternalPortalCategory,
  ExternalPortalLink,
  LeadershipMember,
  SchoolHistory,
  SchoolProfile,
  TestimonialItem,
} from '../../types/school';
import { uploadCmsImageAsset } from '../../utils/cloudinaryUpload';
import { ImageWithFallback } from '../ImageWithFallback';

type CloudUpdateResult = Promise<{ ok: boolean; error?: string }> | void;

function normalizeOptionalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

interface AdminSchoolProfilePanelProps {
  schoolProfile: SchoolProfile;
  history: SchoolHistory;
  coreValues: CoreValueItem[];
  leadershipTeam: LeadershipMember[];
  testimonials: TestimonialItem[];
  externalPortals: ExternalPortalLink[];
  cloudinaryConfig?: CloudinaryConfig;
  onUpdateSchoolProfile: (profile: SchoolProfile) => CloudUpdateResult;
  onUpdateHistory: (history: SchoolHistory) => CloudUpdateResult;
  onUpdateCoreValues: (values: CoreValueItem[]) => CloudUpdateResult;
  onUpdateLeadershipTeam: (team: LeadershipMember[]) => void;
  onUpdateTestimonials: (items: TestimonialItem[]) => void;
  onUpdateExternalPortals: (items: ExternalPortalLink[]) => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError: (msg: string) => void;
}

const PORTAL_CATEGORIES: ExternalPortalCategory[] = [
  'Student & Parent Portal',
  'Library & Resources',
  'E-Learning & LMS',
  'Staff & Administration',
];

type ProfileSubTab = 'identity' | 'portals' | 'history' | 'leadership' | 'voices';

export function AdminSchoolProfilePanel({
  schoolProfile,
  history,
  coreValues,
  leadershipTeam,
  testimonials,
  externalPortals,
  cloudinaryConfig,
  onUpdateSchoolProfile,
  onUpdateHistory,
  onUpdateCoreValues,
  onUpdateLeadershipTeam,
  onUpdateTestimonials,
  onUpdateExternalPortals,
  onNotifySuccess,
  onNotifyError,
}: AdminSchoolProfilePanelProps) {
  const [subTab, setSubTab] = useState<ProfileSubTab>('identity');

  // 1. Identity & Principal State
  const [profileForm, setProfileForm] = useState<SchoolProfile>(schoolProfile);
  const [welcomeText, setWelcomeText] = useState(() =>
    schoolProfile.welcomeParagraphs.join('\n\n')
  );
  const [checklistText, setChecklistText] = useState(() =>
    schoolProfile.joiningChecklist.join('\n')
  );
  const [isProfileDirty, setIsProfileDirty] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [principalPhotoUploading, setPrincipalPhotoUploading] = useState(false);
  const [principalPhotoNote, setPrincipalPhotoNote] = useState<string | null>(null);
  const lastSyncedProfileJsonRef = useRef<string>(JSON.stringify(schoolProfile));

  const updateProfileDraft = (updater: (prev: SchoolProfile) => SchoolProfile) => {
    setIsProfileDirty(true);
    setProfileForm(updater);
  };

  useEffect(() => {
    const incomingJson = JSON.stringify(schoolProfile);
    if (!isProfileDirty && incomingJson !== lastSyncedProfileJsonRef.current) {
      lastSyncedProfileJsonRef.current = incomingJson;
      setProfileForm(schoolProfile);
      setWelcomeText(schoolProfile.welcomeParagraphs.join('\n\n'));
      setChecklistText(schoolProfile.joiningChecklist.join('\n'));
    }
  }, [schoolProfile, isProfileDirty]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.phone.trim()) {
      onNotifyError('School name and primary telephone line are required.');
      return;
    }
    const nextParagraphs = welcomeText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const nextChecklist = checklistText
      .split(/\n/)
      .map((item) => item.trim())
      .filter(Boolean);

    const currentSocial = schoolProfile.socialLinks;
    const draftSocial = profileForm.socialLinks;
    const nextSocial = {
      facebook: normalizeOptionalUrl(draftSocial?.facebook ?? currentSocial?.facebook ?? ''),
      instagram: normalizeOptionalUrl(draftSocial?.instagram ?? currentSocial?.instagram ?? ''),
      x: normalizeOptionalUrl(draftSocial?.x ?? currentSocial?.x ?? ''),
      youtube: normalizeOptionalUrl(draftSocial?.youtube ?? currentSocial?.youtube ?? ''),
    };

    const payload: SchoolProfile = {
      ...profileForm,
      name: profileForm.name.trim(),
      shortName: profileForm.shortName.trim() || profileForm.name.trim(),
      phone: profileForm.phone.trim(),
      whatsappUrl: normalizeOptionalUrl(profileForm.whatsappUrl),
      mapsUrl: normalizeOptionalUrl(profileForm.mapsUrl),
      principalPhoto: profileForm.principalPhoto?.trim() || undefined,
      principalPhotoAlt: profileForm.principalPhotoAlt?.trim() || undefined,
      socialLinks: nextSocial,
      welcomeParagraphs: nextParagraphs.length > 0 ? nextParagraphs : schoolProfile.welcomeParagraphs,
      joiningChecklist: nextChecklist,
    };

    setSavingProfile(true);
    try {
      const result = await onUpdateSchoolProfile(payload);
      lastSyncedProfileJsonRef.current = JSON.stringify(payload);
      setProfileForm(payload);
      setIsProfileDirty(false);
      if (result && !result.ok) {
        onNotifyError(
          `Saved locally in this browser, but could not publish to Firestore: ${result.error ?? 'Unknown error'}`
        );
        return;
      }
      onNotifySuccess('Saved & published School Profile, Contacts, Principal Welcome & Social Links.', {
        action: 'Updated School Profile',
        section: 'School Identity',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePrincipalPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPrincipalPhotoUploading(true);
    const result = await uploadCmsImageAsset(file, cloudinaryConfig);
    setPrincipalPhotoUploading(false);
    if (!result.ok) {
      onNotifyError(result.error);
      return;
    }
    updateProfileDraft((prev) => ({ ...prev, principalPhoto: result.url }));
    setPrincipalPhotoNote(`Photo ready (${result.sizeLabel}) — click Save Profile Changes`);
  };

  // 2. History & Core Values State
  const [historyForm, setHistoryForm] = useState<SchoolHistory>(history);
  const [historyBodyText, setHistoryBodyText] = useState(() => history.paragraphs.join('\n\n'));
  const [isHistoryDirty, setIsHistoryDirty] = useState(false);
  const [savingHistory, setSavingHistory] = useState(false);
  const lastSyncedHistoryJsonRef = useRef<string>(JSON.stringify(history));
  const [historyPhotoUploading, setHistoryPhotoUploading] = useState(false);
  const [historyPhotoNote, setHistoryPhotoNote] = useState<string | null>(null);
  const [coreValuesDraft, setCoreValuesDraft] = useState<CoreValueItem[]>(coreValues);
  const [isValuesDirty, setIsValuesDirty] = useState(false);
  const lastSyncedValuesJsonRef = useRef<string>(JSON.stringify(coreValues));
  const [newCoreValueName, setNewCoreValueName] = useState('');

  useEffect(() => {
    const incomingJson = JSON.stringify(history);
    if (!isHistoryDirty && incomingJson !== lastSyncedHistoryJsonRef.current) {
      lastSyncedHistoryJsonRef.current = incomingJson;
      setHistoryForm(history);
      setHistoryBodyText(history.paragraphs.join('\n\n'));
    }
  }, [history, isHistoryDirty]);

  useEffect(() => {
    const incomingJson = JSON.stringify(coreValues);
    if (!isValuesDirty && incomingJson !== lastSyncedValuesJsonRef.current) {
      lastSyncedValuesJsonRef.current = incomingJson;
      setCoreValuesDraft(coreValues);
    }
  }, [coreValues, isValuesDirty]);

  const handleHistoryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setHistoryPhotoUploading(true);
    const result = await uploadCmsImageAsset(file, cloudinaryConfig);
    setHistoryPhotoUploading(false);
    if (!result.ok) {
      onNotifyError(result.error);
      return;
    }
    setIsHistoryDirty(true);
    setHistoryForm((prev) => ({ ...prev, image: result.url }));
    setHistoryPhotoNote(`Photo ready (${result.sizeLabel}) — click Save History`);
  };

  const handleSaveHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    const paragraphs = historyBodyText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const payload: SchoolHistory = {
      ...historyForm,
      image: historyForm.image?.trim() || undefined,
      imageAlt: historyForm.imageAlt?.trim() || undefined,
      imageCaption: historyForm.imageCaption?.trim() || undefined,
      paragraphs,
    };
    setSavingHistory(true);
    try {
      const result = await onUpdateHistory(payload);
      lastSyncedHistoryJsonRef.current = JSON.stringify(payload);
      setIsHistoryDirty(false);
      if (result && !result.ok) {
        onNotifyError(
          `Saved History locally, but failed to publish to Firestore: ${result.error ?? 'Unknown error'}`
        );
        return;
      }
      onNotifySuccess('Updated School History & Institutional Heritage.', {
        action: 'Updated School History',
        section: 'School Identity',
      });
    } finally {
      setSavingHistory(false);
    }
  };

  const handleSaveCoreValues = async () => {
    const cleaned = coreValuesDraft
      .map((item, idx) => ({
        index: String(idx + 1).padStart(2, '0'),
        name: item.name.trim(),
      }))
      .filter((item) => item.name.length > 0);
    const result = await onUpdateCoreValues(cleaned);
    lastSyncedValuesJsonRef.current = JSON.stringify(cleaned);
    setCoreValuesDraft(cleaned);
    setIsValuesDirty(false);
    if (result && !result.ok) {
      onNotifyError(
        `Saved Core Values locally, but failed to publish to Firestore: ${result.error ?? 'Unknown error'}`
      );
      return;
    }
    onNotifySuccess(`Saved ${cleaned.length} institutional core values.`, {
      action: 'Updated Core Values',
      section: 'School Identity',
    });
  };

  // 3. Leadership Team State
  const [editingLeaderId, setEditingLeaderId] = useState<string | null>(null);
  const [leaderName, setLeaderName] = useState('');
  const [leaderRole, setLeaderRole] = useState('');
  const [leaderDepartment, setLeaderDepartment] = useState('');
  const [leaderCredentials, setLeaderCredentials] = useState('');
  const [leaderBio, setLeaderBio] = useState('');
  const [leaderPhoto, setLeaderPhoto] = useState('');
  const [leaderPhotoAlt, setLeaderPhotoAlt] = useState('');
  const [leaderPhotoUploading, setLeaderPhotoUploading] = useState(false);
  const [leaderPhotoNote, setLeaderPhotoNote] = useState<string | null>(null);

  const resetLeaderForm = () => {
    setEditingLeaderId(null);
    setLeaderName('');
    setLeaderRole('');
    setLeaderDepartment('');
    setLeaderCredentials('');
    setLeaderBio('');
    setLeaderPhoto('');
    setLeaderPhotoAlt('');
    setLeaderPhotoNote(null);
  };

  const handleLeaderPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLeaderPhotoUploading(true);
    const result = await uploadCmsImageAsset(file, cloudinaryConfig);
    setLeaderPhotoUploading(false);
    if (!result.ok) {
      onNotifyError(result.error);
      return;
    }
    setLeaderPhoto(result.url);
    setLeaderPhotoNote(`Photo ready (${result.sizeLabel})`);
  };

  const handleLeaderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaderName.trim() || !leaderRole.trim()) {
      onNotifyError('Please enter both name and leadership role.');
      return;
    }
    const payload: LeadershipMember = {
      id: editingLeaderId ?? `leader-${Date.now()}`,
      name: leaderName.trim(),
      role: leaderRole.trim(),
      department: leaderDepartment.trim() || 'Administration',
      credentials: leaderCredentials.trim(),
      bio: leaderBio.trim(),
      photo: leaderPhoto.trim() || undefined,
      photoAlt: leaderPhotoAlt.trim() || undefined,
    };
    const nextList = editingLeaderId
      ? leadershipTeam.map((m) => (m.id === editingLeaderId ? payload : m))
      : [...leadershipTeam, payload];
    onUpdateLeadershipTeam(nextList);
    onNotifySuccess(
      editingLeaderId
        ? `Updated leadership profile for ${payload.name}.`
        : `Added ${payload.name} to the leadership directory.`,
      { action: editingLeaderId ? 'Updated Leader' : 'Added Leader', section: 'Leadership' }
    );
    resetLeaderForm();
  };

  // 4. Community Voices / Testimonials State
  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null);
  const [quoteText, setQuoteText] = useState('');
  const [quoteAuthor, setQuoteAuthor] = useState('');
  const [quoteRole, setQuoteRole] = useState('');
  const [quoteContext, setQuoteContext] = useState('');

  const resetQuoteForm = () => {
    setEditingQuoteId(null);
    setQuoteText('');
    setQuoteAuthor('');
    setQuoteRole('');
    setQuoteContext('');
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteText.trim() || !quoteAuthor.trim()) {
      onNotifyError('Please provide the quote text and author name.');
      return;
    }
    const payload: TestimonialItem = {
      id: editingQuoteId ?? `quote-${Date.now()}`,
      quote: quoteText.trim(),
      author: quoteAuthor.trim(),
      role: quoteRole.trim() || 'School Community',
      context: quoteContext.trim() || 'Inkiito Manoh Senior School',
    };
    const nextList = editingQuoteId
      ? testimonials.map((t) => (t.id === editingQuoteId ? payload : t))
      : [payload, ...testimonials];
    onUpdateTestimonials(nextList);
    onNotifySuccess(
      editingQuoteId
        ? `Updated community voice from ${payload.author}.`
        : `Added community voice from ${payload.author}.`,
      { action: 'Updated Testimonials', section: 'School Identity' }
    );
    resetQuoteForm();
  };

  // 5. External Portals & Links State
  const [editingPortalId, setEditingPortalId] = useState<string | null>(null);
  const [portalLabel, setPortalLabel] = useState('');
  const [portalCategory, setPortalCategory] =
    useState<ExternalPortalCategory>('Student & Parent Portal');
  const [portalUrl, setPortalUrl] = useState('');
  const [portalDescription, setPortalDescription] = useState('');
  const [portalOpenInNewTab, setPortalOpenInNewTab] = useState(true);
  const [portalFeaturedOnHome, setPortalFeaturedOnHome] = useState(true);

  const resetPortalForm = () => {
    setEditingPortalId(null);
    setPortalLabel('');
    setPortalCategory('Student & Parent Portal');
    setPortalUrl('');
    setPortalDescription('');
    setPortalOpenInNewTab(true);
    setPortalFeaturedOnHome(true);
  };

  const handlePortalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = portalLabel.trim();
    const cleanUrl = portalUrl.trim();
    if (!cleanLabel || !cleanUrl) {
      onNotifyError('Please provide both the portal title and full external URL.');
      return;
    }
    if (!/^https?:\/\/.+/i.test(cleanUrl)) {
      onNotifyError('Portal URL must start with https:// or http:// (e.g. https://learn.inkiitomanohseniorschool.co.ke).');
      return;
    }
    try {
      new URL(cleanUrl);
    } catch {
      onNotifyError('Enter a valid URL such as https://learn.inkiitomanohseniorschool.co.ke.');
      return;
    }

    const payload: ExternalPortalLink = {
      id: editingPortalId ?? `portal-${Date.now()}`,
      label: cleanLabel,
      category: portalCategory,
      url: cleanUrl,
      description:
        portalDescription.trim() ||
        `External portal access for ${cleanLabel}.`,
      openInNewTab: portalOpenInNewTab,
      featuredOnHome: portalFeaturedOnHome,
    };

    const nextList = editingPortalId
      ? externalPortals.map((item) => (item.id === editingPortalId ? payload : item))
      : [...externalPortals, payload];

    onUpdateExternalPortals(nextList);
    onNotifySuccess(
      editingPortalId
        ? `Updated external portal "${payload.label}".`
        : `Added external portal "${payload.label}" to Landing Page & Footer.`,
      { action: editingPortalId ? 'Updated External Portal' : 'Added External Portal', section: 'School Profile' }
    );
    resetPortalForm();
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto border-b border-[#E4DFD5] pb-3 sm:flex-wrap sm:overflow-visible sm:pb-4">
        {[
          { id: 'identity' as ProfileSubTab, label: 'School Profile, Principal & Contacts' },
          { id: 'portals' as ProfileSubTab, label: `External Portals (${externalPortals.length})` },
          { id: 'history' as ProfileSubTab, label: 'History & Core Values' },
          { id: 'leadership' as ProfileSubTab, label: `Leadership Team (${leadershipTeam.length})` },
          { id: 'voices' as ProfileSubTab, label: `Community Voices (${testimonials.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === tab.id
                ? 'bg-[#0E233F] text-white'
                : 'border border-[#D4CEC2] bg-white text-[#0E233F] hover:bg-[#F2EFE9]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'identity' && (
        <form
          onSubmit={(e) => void handleSaveProfile(e)}
          noValidate
          className="space-y-6 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6"
        >
          <div className="flex flex-col justify-between gap-3 border-b border-[#E4DFD5] pb-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                  Institutional Identity, Contacts &amp; Principal&apos;s Welcome
                </h2>
                {isProfileDirty && (
                  <span className="font-mono text-[11px] font-semibold text-[#7D1D25]">
                    · Unsaved changes
                  </span>
                )}
              </div>
              <p className="text-xs text-[#4A5568]">
                Changes sync live to Firestore across Header, Home, About, Admissions, Footer, and Contact pages.
              </p>
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-md bg-[#7D1D25] px-5 py-2 text-xs font-semibold text-white hover:bg-[#61141B] disabled:opacity-60 sm:self-auto"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{savingProfile ? 'Saving to Cloud…' : 'Save Profile Changes'}</span>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Official School Name *</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => updateProfileDraft((prev) => ({ ...prev, name: e.target.value }))}
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Short Name / Wordmark</label>
              <input
                type="text"
                value={profileForm.shortName}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, shortName: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Current Intake Label</label>
              <input
                type="text"
                value={profileForm.intakeLabel}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, intakeLabel: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">School Motto Display</label>
              <input
                type="text"
                value={profileForm.mottoDisplay}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, mottoDisplay: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Category &amp; Classification</label>
              <input
                type="text"
                value={profileForm.category}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, category: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Curriculum Framework</label>
              <input
                type="text"
                value={profileForm.curriculum}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, curriculum: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Location</label>
              <input
                type="text"
                value={profileForm.location}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, location: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Main Telephone *</label>
              <input
                type="text"
                required
                value={profileForm.phone}
                onChange={(e) => updateProfileDraft((prev) => ({ ...prev, phone: e.target.value }))}
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">WhatsApp Display Number</label>
              <input
                type="text"
                value={profileForm.whatsappNumber}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">WhatsApp Direct URL</label>
              <input
                type="text"
                value={profileForm.whatsappUrl}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, whatsappUrl: e.target.value }))
                }
                placeholder="https://wa.me/254..."
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">General Email</label>
              <input
                type="email"
                value={profileForm.generalEmail}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, generalEmail: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Admissions Email</label>
              <input
                type="email"
                value={profileForm.admissionsEmail}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, admissionsEmail: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Postal Address</label>
              <input
                type="text"
                value={profileForm.postalAddress}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, postalAddress: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Office Hours</label>
              <input
                type="text"
                value={profileForm.officeHours}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, officeHours: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Year Established</label>
              <input
                type="text"
                value={profileForm.established}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, established: e.target.value }))
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-semibold text-[#0E233F]">Google Maps / Directions URL</label>
              <input
                type="text"
                value={profileForm.mapsUrl}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, mapsUrl: e.target.value }))
                }
                placeholder="https://www.google.com/maps/search/?api=1&query=7QWH%2BQH%2C+Olooloitikosh%2C+Kenya"
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Mission Statement</label>
              <textarea
                rows={3}
                value={profileForm.mission}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, mission: e.target.value }))
                }
                className="mt-1.5 w-full rounded-md border border-[#D4CEC2] p-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Vision Statement</label>
              <textarea
                rows={3}
                value={profileForm.vision}
                onChange={(e) =>
                  updateProfileDraft((prev) => ({ ...prev, vision: e.target.value }))
                }
                className="mt-1.5 w-full rounded-md border border-[#D4CEC2] p-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0E233F]">Campus Travel Directions Summary</label>
            <textarea
              rows={2}
              value={profileForm.directionsSummary}
              onChange={(e) =>
                updateProfileDraft((prev) => ({ ...prev, directionsSummary: e.target.value }))
              }
              className="mt-1.5 w-full rounded-md border border-[#D4CEC2] p-3 text-sm"
            />
          </div>

          <div className="border-t border-[#E4DFD5] pt-5">
            <h3 className="font-serif text-base font-bold text-[#0E233F]">Principal&apos;s Welcome Address</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Heading</label>
                <input
                  type="text"
                  value={profileForm.welcomeTitle}
                  onChange={(e) =>
                    updateProfileDraft((prev) => ({ ...prev, welcomeTitle: e.target.value }))
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Principal / Sign-off Name</label>
                <input
                  type="text"
                  value={profileForm.welcomeAuthor}
                  onChange={(e) =>
                    updateProfileDraft((prev) => ({ ...prev, welcomeAuthor: e.target.value }))
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Role &amp; Campus</label>
                <input
                  type="text"
                  value={profileForm.welcomeRole}
                  onChange={(e) =>
                    updateProfileDraft((prev) => ({ ...prev, welcomeRole: e.target.value }))
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D4CEC2] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">
                  Welcome Paragraphs (separate paragraphs with a blank line)
                </label>
                <textarea
                  rows={5}
                  value={welcomeText}
                  onChange={(e) => {
                    setIsProfileDirty(true);
                    setWelcomeText(e.target.value);
                  }}
                  className="mt-1.5 w-full rounded-md border border-[#D4CEC2] p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">
                  Grade 10 Joining Checklist (one item per line)
                </label>
                <textarea
                  rows={5}
                  value={checklistText}
                  onChange={(e) => {
                    setIsProfileDirty(true);
                    setChecklistText(e.target.value);
                  }}
                  className="mt-1.5 w-full rounded-md border border-[#D4CEC2] p-3 text-sm"
                />
              </div>
            </div>

            <div className="mt-5 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {profileForm.principalPhoto && (
                  <div className="aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-md border border-[#D4CEC2] bg-white">
                    <ImageWithFallback
                      src={profileForm.principalPhoto}
                      alt={profileForm.principalPhotoAlt || profileForm.welcomeAuthor}
                      fallbackTitle={profileForm.welcomeAuthor}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#0E233F]">
                        Principal Portrait Photograph (Optional)
                      </p>
                      <p className="text-[11px] text-[#4A5568]">
                        Displayed beside the Principal&apos;s Welcome on the Landing Page. Leave empty to display the school crest.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="relative inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 overflow-hidden rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{principalPhotoUploading ? 'Uploading…' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={principalPhotoUploading}
                          onChange={(e) => void handlePrincipalPhotoUpload(e)}
                          className="sr-only"
                        />
                      </label>
                      {profileForm.principalPhoto && (
                        <button
                          type="button"
                          onClick={() => {
                            updateProfileDraft((prev) => ({
                              ...prev,
                              principalPhoto: '',
                              principalPhotoAlt: '',
                            }));
                            setPrincipalPhotoNote(null);
                          }}
                          className="inline-flex min-h-[38px] items-center rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={profileForm.principalPhoto ?? ''}
                      onChange={(e) =>
                        updateProfileDraft((prev) => ({ ...prev, principalPhoto: e.target.value }))
                      }
                      placeholder="https://... or upload portrait photo"
                      className="min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
                    />
                    <input
                      type="text"
                      value={profileForm.principalPhotoAlt ?? ''}
                      onChange={(e) =>
                        updateProfileDraft((prev) => ({
                          ...prev,
                          principalPhotoAlt: e.target.value,
                        }))
                      }
                      placeholder="Portrait alt text (e.g. Chief Principal in office)"
                      className="min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
                    />
                  </div>
                  {principalPhotoNote && (
                    <p className="text-[11px] font-medium text-[#0F766E]">{principalPhotoNote}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#E4DFD5] pt-5">
            <h3 className="font-serif text-base font-bold text-[#0E233F]">
              Official Social Media Links (Footer)
            </h3>
            <p className="mt-0.5 text-xs text-[#4A5568]">
              Leave a field blank to hide that social icon from the public footer.
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Facebook URL</label>
                <input
                  type="text"
                  value={profileForm.socialLinks?.facebook ?? ''}
                  onChange={(e) =>
                    updateProfileDraft((prev) => ({
                      ...prev,
                      socialLinks: { ...(prev.socialLinks ?? {}), facebook: e.target.value },
                    }))
                  }
                  placeholder="https://facebook.com/..."
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Instagram URL</label>
                <input
                  type="text"
                  value={profileForm.socialLinks?.instagram ?? ''}
                  onChange={(e) =>
                    updateProfileDraft((prev) => ({
                      ...prev,
                      socialLinks: { ...(prev.socialLinks ?? {}), instagram: e.target.value },
                    }))
                  }
                  placeholder="https://instagram.com/..."
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">X (Twitter) URL</label>
                <input
                  type="text"
                  value={profileForm.socialLinks?.x ?? ''}
                  onChange={(e) =>
                    updateProfileDraft((prev) => ({
                      ...prev,
                      socialLinks: { ...(prev.socialLinks ?? {}), x: e.target.value },
                    }))
                  }
                  placeholder="https://x.com/..."
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">YouTube URL</label>
                <input
                  type="text"
                  value={profileForm.socialLinks?.youtube ?? ''}
                  onChange={(e) =>
                    updateProfileDraft((prev) => ({
                      ...prev,
                      socialLinks: { ...(prev.socialLinks ?? {}), youtube: e.target.value },
                    }))
                  }
                  placeholder="https://youtube.com/@..."
                  className="mt-1.5 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-[#E4DFD5] pt-5">
            <h3 className="font-serif text-base font-bold text-[#0E233F]">Key School Metrics (Home Banner)</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {profileForm.metrics.map((metric, idx) => (
                <div key={idx} className="space-y-2 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-3.5">
                  <input
                    type="text"
                    value={metric.value}
                    onChange={(e) => {
                      const next = [...profileForm.metrics];
                      next[idx] = { ...metric, value: e.target.value };
                      updateProfileDraft((prev) => ({ ...prev, metrics: next }));
                    }}
                    placeholder="Metric value"
                    className="w-full rounded border border-[#D4CEC2] bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-[#0E233F]"
                  />
                  <input
                    type="text"
                    value={metric.label}
                    onChange={(e) => {
                      const next = [...profileForm.metrics];
                      next[idx] = { ...metric, label: e.target.value };
                      updateProfileDraft((prev) => ({ ...prev, metrics: next }));
                    }}
                    placeholder="Metric label"
                    className="w-full rounded border border-[#D4CEC2] bg-white px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={metric.detail}
                    onChange={(e) => {
                      const next = [...profileForm.metrics];
                      next[idx] = { ...metric, detail: e.target.value };
                      updateProfileDraft((prev) => ({ ...prev, metrics: next }));
                    }}
                    placeholder="Sub-detail"
                    className="w-full rounded border border-[#D4CEC2] bg-white px-2.5 py-1.5 text-xs text-[#4A5568]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-[#E4DFD5] pt-4 sm:flex-row sm:items-center">
            <p className="text-xs text-[#4A5568]">
              {isProfileDirty
                ? 'You have unsaved edits in School Profile.'
                : 'All School Profile fields match your saved state.'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {isProfileDirty && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileForm(schoolProfile);
                    setWelcomeText(schoolProfile.welcomeParagraphs.join('\n\n'));
                    setChecklistText(schoolProfile.joiningChecklist.join('\n'));
                    setIsProfileDirty(false);
                  }}
                  className="inline-flex min-h-[42px] items-center rounded-md border border-[#D4CEC2] bg-white px-4 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5]"
                >
                  Discard Unsaved Edits
                </button>
              )}
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-5 py-2 text-xs font-semibold text-white hover:bg-[#61141B] disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{savingProfile ? 'Saving to Cloud…' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {subTab === 'history' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSaveHistory(e)}
            className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DFD5] pb-3">
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">School History &amp; Heritage</h2>
              <button
                type="submit"
                disabled={savingHistory}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#7D1D25] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#61141B] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{savingHistory ? 'Saving…' : 'Save History'}</span>
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Milestone Date</label>
                <input
                  type="text"
                  value={historyForm.milestoneDate}
                  onChange={(e) => {
                    setIsHistoryDirty(true);
                    setHistoryForm({ ...historyForm, milestoneDate: e.target.value });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Subcounty</label>
                <input
                  type="text"
                  value={historyForm.subcounty}
                  onChange={(e) => {
                    setIsHistoryDirty(true);
                    setHistoryForm({ ...historyForm, subcounty: e.target.value });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">School Category</label>
                <input
                  type="text"
                  value={historyForm.category}
                  onChange={(e) => {
                    setIsHistoryDirty(true);
                    setHistoryForm({ ...historyForm, category: e.target.value });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Key Leader / Founder</label>
                <input
                  type="text"
                  value={historyForm.keyLeader}
                  onChange={(e) => {
                    setIsHistoryDirty(true);
                    setHistoryForm({ ...historyForm, keyLeader: e.target.value });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">
                History Narrative (separate paragraphs with a blank line)
              </label>
              <textarea
                rows={6}
                value={historyBodyText}
                onChange={(e) => {
                  setIsHistoryDirty(true);
                  setHistoryBodyText(e.target.value);
                }}
                className="mt-1 w-full rounded-md border border-[#D4CEC2] p-3 text-sm"
              />
            </div>

            <div className="space-y-3 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#0E233F]">
                    About Page Heritage Photo &amp; Caption (Optional)
                  </p>
                  <p className="text-[11px] text-[#4A5568]">
                    Replaces the campus courtyard photograph on the About page when provided.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="relative inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 overflow-hidden rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{historyPhotoUploading ? 'Uploading…' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={historyPhotoUploading}
                      onChange={(e) => void handleHistoryPhotoUpload(e)}
                      className="sr-only"
                    />
                  </label>
                  {historyForm.image && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsHistoryDirty(true);
                        setHistoryForm((prev) => ({ ...prev, image: '' }));
                        setHistoryPhotoNote(null);
                      }}
                      className="inline-flex min-h-[36px] items-center rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5]"
                    >
                      Reset Default
                    </button>
                  )}
                </div>
              </div>
              {historyForm.image && (
                <div className="aspect-[16/9] w-36 overflow-hidden rounded border border-[#D4CEC2] bg-white">
                  <ImageWithFallback
                    src={historyForm.image}
                    alt={historyForm.imageAlt || 'Campus heritage preview'}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={historyForm.image ?? ''}
                  onChange={(e) => {
                    setIsHistoryDirty(true);
                    setHistoryForm({ ...historyForm, image: e.target.value });
                  }}
                  placeholder="Custom photo HTTPS URL"
                  className="min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  value={historyForm.imageAlt ?? ''}
                  onChange={(e) => {
                    setIsHistoryDirty(true);
                    setHistoryForm({ ...historyForm, imageAlt: e.target.value });
                  }}
                  placeholder="Photo alt text for accessibility"
                  className="min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
                />
              </div>
              <input
                type="text"
                value={historyForm.imageCaption ?? ''}
                onChange={(e) => {
                  setIsHistoryDirty(true);
                  setHistoryForm({ ...historyForm, imageCaption: e.target.value });
                }}
                placeholder="Photo caption displayed below the image on the About page"
                className="min-h-[38px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-xs"
              />
              {historyPhotoNote && (
                <p className="text-[11px] font-medium text-[#0F766E]">{historyPhotoNote}</p>
              )}
            </div>
          </form>

          <div className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DFD5] pb-3">
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">Core Values</h2>
              <button
                type="button"
                onClick={() => void handleSaveCoreValues()}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#0E233F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#17365E]"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Values</span>
              </button>
            </div>
            <ul className="space-y-2.5">
              {coreValuesDraft.map((item, idx) => (
                <li key={idx} className="flex min-w-0 items-center gap-2">
                  <span className="w-7 shrink-0 font-mono text-xs font-semibold text-[#7D1D25]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => {
                      const next = [...coreValuesDraft];
                      next[idx] = { ...item, name: e.target.value };
                      setIsValuesDirty(true);
                      setCoreValuesDraft(next);
                    }}
                    className="min-h-[38px] min-w-0 flex-1 rounded-md border border-[#D4CEC2] px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsValuesDirty(true);
                      setCoreValuesDraft(coreValuesDraft.filter((_, i) => i !== idx));
                    }}
                    aria-label="Remove core value"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#D4CEC2] text-[#7D1D25] hover:bg-[#FAF8F5]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-2 border-t border-[#E4DFD5] pt-3 sm:flex-row">
              <input
                type="text"
                value={newCoreValueName}
                onChange={(e) => setNewCoreValueName(e.target.value)}
                placeholder="Add new core value..."
                className="min-h-[40px] min-w-0 flex-1 rounded-md border border-[#D4CEC2] px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newCoreValueName.trim()) return;
                  setIsValuesDirty(true);
                  setCoreValuesDraft([
                    ...coreValuesDraft,
                    {
                      index: String(coreValuesDraft.length + 1).padStart(2, '0'),
                      name: newCoreValueName.trim(),
                    },
                  ]);
                  setNewCoreValueName('');
                }}
                className="inline-flex min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-md border border-[#0E233F] px-4 text-xs font-semibold text-[#0E233F] hover:bg-[#0E233F] hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {subTab === 'leadership' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleLeaderSubmit}
            className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
          >
            <h2 className="font-serif text-lg font-bold text-[#0E233F]">
              {editingLeaderId ? 'Edit Leadership Profile' : 'Add Leadership Member'}
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Full Name *</label>
              <input
                type="text"
                required
                value={leaderName}
                onChange={(e) => setLeaderName(e.target.value)}
                placeholder="e.g. Mr. Isaac Ole Nkamasiai"
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Official Role *</label>
                <input
                  type="text"
                  required
                  value={leaderRole}
                  onChange={(e) => setLeaderRole(e.target.value)}
                  placeholder="Senior Principal"
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Department</label>
                <input
                  type="text"
                  value={leaderDepartment}
                  onChange={(e) => setLeaderDepartment(e.target.value)}
                  placeholder="Executive Office"
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Credentials / Qualifications</label>
              <input
                type="text"
                value={leaderCredentials}
                onChange={(e) => setLeaderCredentials(e.target.value)}
                placeholder="M.Ed Leadership, B.Ed (Sc.)"
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Profile Summary</label>
              <textarea
                rows={3}
                value={leaderBio}
                onChange={(e) => setLeaderBio(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D4CEC2] bg-white p-3 text-sm"
              />
            </div>

            <div className="space-y-2.5 rounded-md border border-[#E4DFD5] bg-white p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0E233F]">
                  Portrait Photograph (Optional)
                </span>
                <div className="flex items-center gap-2">
                  <label className="relative inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 overflow-hidden rounded border border-[#D4CEC2] bg-[#FAF8F5] px-2.5 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{leaderPhotoUploading ? 'Uploading…' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={leaderPhotoUploading}
                      onChange={(e) => void handleLeaderPhotoUpload(e)}
                      className="sr-only"
                    />
                  </label>
                  {leaderPhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        setLeaderPhoto('');
                        setLeaderPhotoAlt('');
                        setLeaderPhotoNote(null);
                      }}
                      className="inline-flex min-h-[36px] items-center rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3">
                {leaderPhoto && (
                  <div className="aspect-[4/5] w-14 shrink-0 overflow-hidden rounded border border-[#E4DFD5]">
                    <ImageWithFallback
                      src={leaderPhoto}
                      alt={leaderPhotoAlt || leaderName || 'Leader portrait preview'}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    type="url"
                    value={leaderPhoto}
                    onChange={(e) => setLeaderPhoto(e.target.value)}
                    placeholder="https://... or upload portrait"
                    className="min-h-[36px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={leaderPhotoAlt}
                    onChange={(e) => setLeaderPhotoAlt(e.target.value)}
                    placeholder="Alt text (optional)"
                    className="min-h-[36px] w-full rounded border border-[#D4CEC2] px-2.5 text-xs"
                  />
                </div>
              </div>
              {leaderPhotoNote && (
                <p className="text-[11px] font-medium text-[#0F766E]">{leaderPhotoNote}</p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61141B]"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{editingLeaderId ? 'Update Member' : 'Add Member'}</span>
              </button>
              {editingLeaderId && (
                <button
                  type="button"
                  onClick={resetLeaderForm}
                  className="min-h-[42px] rounded-md border border-[#D4CEC2] bg-white px-4 text-xs font-semibold text-[#0E233F]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="min-w-0 space-y-3 lg:col-span-7">
            {leadershipTeam.map((member) => (
              <div
                key={member.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:flex-row sm:items-start sm:p-5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  {member.photo && (
                    <div className="aspect-[4/5] w-16 shrink-0 overflow-hidden rounded border border-[#E4DFD5] bg-[#FAF8F5]">
                      <ImageWithFallback
                        src={member.photo}
                        alt={member.photoAlt || member.name}
                        fallbackTitle={member.name}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#7D1D25] uppercase">{member.role}</p>
                    <h3 className="font-serif text-base font-bold text-[#0E233F]">{member.name}</h3>
                    <p className="text-xs text-[#4A5568]">
                      {member.department} · {member.credentials}
                    </p>
                    <p className="mt-2 break-words text-xs leading-relaxed text-[#4A5568]">
                      {member.bio}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2 self-end sm:self-start">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingLeaderId(member.id);
                      setLeaderName(member.name);
                      setLeaderRole(member.role);
                      setLeaderDepartment(member.department);
                      setLeaderCredentials(member.credentials);
                      setLeaderBio(member.bio);
                      setLeaderPhoto(member.photo ?? '');
                      setLeaderPhotoAlt(member.photoAlt ?? '');
                      setLeaderPhotoNote(null);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateLeadershipTeam(leadershipTeam.filter((m) => m.id !== member.id));
                      onNotifySuccess(`Removed ${member.name} from leadership directory.`);
                    }}
                    aria-label={`Remove ${member.name}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'voices' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleQuoteSubmit}
            className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
          >
            <h2 className="font-serif text-lg font-bold text-[#0E233F]">
              {editingQuoteId ? 'Edit Community Voice' : 'Add Parent / Alumni Quote'}
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Quote *</label>
              <textarea
                rows={4}
                required
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D4CEC2] bg-white p-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Author *</label>
              <input
                type="text"
                required
                value={quoteAuthor}
                onChange={(e) => setQuoteAuthor(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Role</label>
                <input
                  type="text"
                  value={quoteRole}
                  onChange={(e) => setQuoteRole(e.target.value)}
                  placeholder="Parent Representative"
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0E233F]">Context / Year</label>
                <input
                  type="text"
                  value={quoteContext}
                  onChange={(e) => setQuoteContext(e.target.value)}
                  placeholder="Class of 2025 Parent"
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61141B]"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{editingQuoteId ? 'Update Quote' : 'Add Quote'}</span>
              </button>
              {editingQuoteId && (
                <button
                  type="button"
                  onClick={resetQuoteForm}
                  className="min-h-[42px] rounded-md border border-[#D4CEC2] bg-white px-4 text-xs font-semibold text-[#0E233F]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="min-w-0 space-y-3 lg:col-span-7">
            {testimonials.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:flex-row sm:items-start sm:p-5"
              >
                <div className="min-w-0">
                  <p className="break-words text-sm italic text-[#0E233F]">“{item.quote}”</p>
                  <p className="mt-2 text-xs font-semibold text-[#7D1D25]">
                    {item.author} · {item.role} ({item.context})
                  </p>
                </div>
                <div className="flex shrink-0 gap-2 self-end sm:self-start">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingQuoteId(item.id);
                      setQuoteText(item.quote);
                      setQuoteAuthor(item.author);
                      setQuoteRole(item.role);
                      setQuoteContext(item.context);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#0E233F]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateTestimonials(testimonials.filter((t) => t.id !== item.id));
                      onNotifySuccess('Removed community voice.');
                    }}
                    aria-label={`Remove quote by ${item.author}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'portals' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handlePortalSubmit}
            className="min-w-0 space-y-4 rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6 lg:col-span-5"
          >
            <div>
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                {editingPortalId ? 'Edit External School Portal' : 'Add External Portal Link'}
              </h2>
              <p className="mt-1 text-xs text-[#4A5568]">
                Link separate systems such as Student Portal, E-Library (OPAC), LMS/Moodle, or
                NEMIS/KEMIS hosted on school subdomains.
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Portal Title *</label>
              <input
                type="text"
                required
                value={portalLabel}
                onChange={(e) => setPortalLabel(e.target.value)}
                placeholder="e.g. Student & Parent Portal"
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Category</label>
              <select
                value={portalCategory}
                onChange={(e) => setPortalCategory(e.target.value as ExternalPortalCategory)}
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 text-sm"
              >
                {PORTAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">
                Destination URL (https://) *
              </label>
              <input
                type="url"
                required
                value={portalUrl}
                onChange={(e) => setPortalUrl(e.target.value)}
                placeholder="https://learn.inkiitomanohseniorschool.co.ke"
                className="mt-1 min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0E233F]">Short Description</label>
              <textarea
                rows={3}
                value={portalDescription}
                onChange={(e) => setPortalDescription(e.target.value)}
                placeholder="What learners, parents, or staff use this portal for..."
                className="mt-1 w-full rounded-md border border-[#D4CEC2] bg-white p-3 text-sm"
              />
            </div>
            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium text-[#0E233F]">
                <input
                  type="checkbox"
                  checked={portalFeaturedOnHome}
                  onChange={(e) => setPortalFeaturedOnHome(e.target.checked)}
                  className="h-4 w-4 rounded border-[#D4CEC2]"
                />
                <span>Show card in Landing Page Connected Systems section</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-[#0E233F]">
                <input
                  type="checkbox"
                  checked={portalOpenInNewTab}
                  onChange={(e) => setPortalOpenInNewTab(e.target.checked)}
                  className="h-4 w-4 rounded border-[#D4CEC2]"
                />
                <span>Open external system in a new browser tab</span>
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61141B]"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{editingPortalId ? 'Update Portal Link' : 'Add Portal Link'}</span>
              </button>
              {editingPortalId && (
                <button
                  type="button"
                  onClick={resetPortalForm}
                  className="min-h-[42px] rounded-md border border-[#D4CEC2] bg-white px-4 text-xs font-semibold text-[#0E233F]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="min-w-0 space-y-3 lg:col-span-7">
            {externalPortals.length === 0 ? (
              <div className="rounded-lg border border-[#E4DFD5] bg-white p-4 text-sm text-[#4A5568] sm:p-6">
                No external portals configured. Add Student Portal, Library, or LMS links on the
                left to publish them on the Landing Page and Footer.
              </div>
            ) : (
              externalPortals.map((portal) => (
                <div
                  key={portal.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:flex-row sm:items-start sm:p-5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#7D1D25] uppercase">
                      {portal.category} · {portal.featuredOnHome ? 'Landing + Footer' : 'Footer Only'}
                    </p>
                    <h3 className="mt-1 font-serif text-base font-bold text-[#0E233F]">
                      {portal.label}
                    </h3>
                    <a
                      href={portal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 break-all font-mono text-xs text-[#0E233F] underline hover:text-[#7D1D25]"
                    >
                      <span>{portal.url}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                    <p className="mt-2 break-words text-xs leading-relaxed text-[#4A5568]">
                      {portal.description}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPortalId(portal.id);
                        setPortalLabel(portal.label);
                        setPortalCategory(portal.category);
                        setPortalUrl(portal.url);
                        setPortalDescription(portal.description);
                        setPortalOpenInNewTab(portal.openInNewTab);
                        setPortalFeaturedOnHome(portal.featuredOnHome);
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateExternalPortals(
                          externalPortals.filter((item) => item.id !== portal.id)
                        );
                        onNotifySuccess(`Removed external portal "${portal.label}".`, {
                          action: 'Removed External Portal',
                          section: 'School Profile',
                        });
                      }}
                      aria-label={`Remove ${portal.label}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
