import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  Cloud,
  ExternalLink,
  Globe,
  Handshake,
  Home,
  Image as ImageIcon,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Newspaper,
  RefreshCw,
  ShieldCheck,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import { SCHOOL_LOGO_PATH } from '../data/schoolData';
import { useAdminAuth } from '../hooks/useAdminAuth';
import type {
  AcademicDepartment,
  AcademicPathway,
  AcademicsPageSettings,
  AchievementItem,
  AdmissionsFaqItem,
  BoardingHouseItem,
  CampusGalleryItem,
  CampusShowcaseItem,
  CloudSyncStatus,
  CloudinaryConfig,
  CoreValueItem,
  DepartmentContact,
  ExternalPortalLink,
  FeeStructureRow,
  HeroSlide,
  LeadershipMember,
  PageRoute,
  PageSEOConfig,
  SchoolAnnouncement,
  SchoolCmsState,
  SchoolEvent,
  SchoolHistory,
  SchoolNewsPost,
  SchoolPartner,
  SchoolProfile,
  SiteAvailabilityConfig,
  StudentSocietyItem,
  SubjectTeacher,
  TermDateItem,
  TestimonialItem,
  TimetableSlot,
} from '../types/school';
import { AdminAuthGate } from '../components/AdminAuthGate';
import {
  AdminDashboardOverview,
  type DashboardTabId,
} from '../components/AdminDashboardOverview';
import { AdminSecurityPanel } from '../components/AdminSecurityPanel';
import { AdminSchoolProfilePanel } from '../components/admin/AdminSchoolProfilePanel';
import { AdminAcademicsFeesPanel } from '../components/admin/AdminAcademicsFeesPanel';
import { AdminCampusShowcasePanel } from '../components/admin/AdminCampusShowcasePanel';
import { AdminGalleryPanel } from '../components/admin/AdminGalleryPanel';
import { AdminPartnersPanel } from '../components/admin/AdminPartnersPanel';
import { AdminSubmissionsInboxPanel } from '../components/admin/AdminSubmissionsInboxPanel';
import {
  AdminEventsHonoursPanel,
  AdminMediaPanel,
  AdminNewsPanel,
  AdminNoticesPanel,
  AdminSeoStaticPanel,
} from '../components/admin/AdminEditorialPanels';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface AdminCmsPageProps {
  cms: SchoolCmsState;
  cloudSyncStatus: CloudSyncStatus;
  cloudSyncError: string | null;
  lastCloudSyncAt: string | null;
  isRefreshingInbox: boolean;
  onSetCloudAdminActor: (actor: { uid: string; email: string } | null) => void;
  onPublishAllToCloud: () => Promise<void>;
  onRetryCloudSync: () => Promise<void>;
  onRefreshInboxFromCloud: () => Promise<void>;
  onNavigate: (route: PageRoute) => void;
  onUpdateSchoolProfile: (profile: SchoolProfile) => Promise<{ ok: boolean; error?: string }> | void;
  onUpdateHistory: (history: SchoolHistory) => Promise<{ ok: boolean; error?: string }> | void;
  onUpdateCoreValues: (values: CoreValueItem[]) => Promise<{ ok: boolean; error?: string }> | void;
  onUpdateLeadershipTeam: (team: LeadershipMember[]) => void;
  onUpdateAcademicPathways: (items: AcademicPathway[]) => void;
  onUpdateAcademicDepartments: (items: AcademicDepartment[]) => void;
  onUpdateSubjectTeachers: (items: SubjectTeacher[]) => void;
  onUpdateAcademicFacultyCatalog: (
    departments: AcademicDepartment[],
    teachers: SubjectTeacher[]
  ) => void;
  onUpdateAcademicsSettings: (settings: AcademicsPageSettings) => void;
  onUpdateDailyTimetable: (items: TimetableSlot[]) => void;
  onUpdateFeeSchedule: (items: FeeStructureRow[]) => void;
  onUpdateTermDates: (items: TermDateItem[]) => void;
  onUpdateAdmissionsFaqs: (items: AdmissionsFaqItem[]) => void;
  onUpdateBoardingHouses: (items: BoardingHouseItem[]) => void;
  onUpdateStudentSocieties: (items: StudentSocietyItem[]) => void;
  onUpdateDepartmentContacts: (items: DepartmentContact[]) => void;
  onUpdateTestimonials: (items: TestimonialItem[]) => void;
  onUpdateExternalPortals: (items: ExternalPortalLink[]) => void;
  onUpdateSchoolPartners: (
    partners: SchoolPartner[]
  ) => Promise<{ ok: boolean; error?: string }> | void;
  onUpdateCloudinaryConfig: (config: CloudinaryConfig) => void;
  onAddNewsPost: (post: SchoolNewsPost) => Promise<{ ok: boolean; error?: string }> | void;
  onUpdateNewsPost: (post: SchoolNewsPost) => Promise<{ ok: boolean; error?: string }> | void;
  onDeleteNewsPost: (id: string) => Promise<{ ok: boolean; error?: string }> | void;
  onAddAnnouncement: (item: SchoolAnnouncement) => void;
  onUpdateAnnouncement: (item: SchoolAnnouncement) => void;
  onTogglePinAnnouncement: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
  onAddEvent: (evt: SchoolEvent) => void;
  onUpdateEvent: (evt: SchoolEvent) => void;
  onDeleteEvent: (id: string) => void;
  onAddAchievement: (ach: AchievementItem) => void;
  onUpdateAchievement: (ach: AchievementItem) => void;
  onDeleteAchievement: (id: string) => void;
  onAddHeroSlide: (slide: HeroSlide) => void;
  onUpdateHeroSlide: (slide: HeroSlide) => void;
  onDeleteHeroSlide: (id: string) => void;
  onReplaceHeroSlides: (slides: HeroSlide[]) => void;
  onAddCampusShowcaseItem: (item: CampusShowcaseItem) => void;
  onUpdateCampusShowcaseItem: (item: CampusShowcaseItem) => void;
  onDeleteCampusShowcaseItem: (id: string) => void;
  onAddGalleryItem: (item: CampusGalleryItem) => void;
  onAddGalleryItemsBatch: (items: CampusGalleryItem[]) => void;
  onUpdateGalleryItem: (item: CampusGalleryItem) => void;
  onDeleteGalleryItem: (id: string) => void;
  onDeleteAdmissionsInquiry: (id: string) => Promise<void>;
  onExportAdmissionsInquiriesCsv: () => void;
  onDeleteContactMessage: (id: string) => Promise<void>;
  onExportContactMessagesCsv: () => void;
  onDeleteEventRsvp: (id: string) => Promise<void>;
  onExportEventRsvpsCsv: () => void;
  onDeleteNewsletterSubscriber: (id: string) => Promise<void>;
  onExportSubscribersCsv: () => void;
  onUpdatePageSeo: (route: PageRoute, config: PageSEOConfig) => void;
  onUpdateSiteAvailability: (config: SiteAvailabilityConfig) => void;
  onExportStaticBundleJson: () => void;
  onImportStaticJson: (jsonText: string) => { ok: boolean; error?: string };
  onResetAll: () => void;
}

interface SidebarNavItem {
  id: DashboardTabId;
  label: string;
  icon: typeof LayoutDashboard;
  group: 'Workspace' | 'School Content' | 'Publishing & System';
  previewRoute?: PageRoute;
  previewLabel?: string;
}

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard, group: 'Workspace' },
  { id: 'inbox', label: 'Form Inbox & Leads', icon: Inbox, group: 'Workspace' },
  {
    id: 'profile',
    label: 'School Profile & Team',
    icon: Building2,
    group: 'School Content',
    previewRoute: 'about',
    previewLabel: 'View About Page',
  },
  {
    id: 'partners',
    label: 'Our Partners & Logos',
    icon: Handshake,
    group: 'School Content',
    previewRoute: 'home',
    previewLabel: 'View Partners on Home',
  },
  {
    id: 'academics',
    label: 'Academics, Fees & Terms',
    icon: BookOpen,
    group: 'School Content',
    previewRoute: 'academics',
    previewLabel: 'View Academics Page',
  },
  {
    id: 'news',
    label: 'School News',
    icon: Newspaper,
    group: 'School Content',
    previewRoute: 'news',
    previewLabel: 'View News Page',
  },
  {
    id: 'announcements',
    label: 'Official Notices',
    icon: Megaphone,
    group: 'School Content',
    previewRoute: 'announcements',
    previewLabel: 'View Notices Page',
  },
  {
    id: 'events',
    label: 'Events & Honours',
    icon: Trophy,
    group: 'School Content',
    previewRoute: 'events',
    previewLabel: 'View Events Page',
  },
  {
    id: 'media',
    label: 'Hero Banners & CDN',
    icon: ImageIcon,
    group: 'School Content',
    previewRoute: 'home',
    previewLabel: 'View Homepage Hero',
  },
  {
    id: 'campus-life',
    label: 'Campus Life Showcase',
    icon: Camera,
    group: 'School Content',
    previewRoute: 'campus-life',
    previewLabel: 'View Campus Life Page',
  },
  {
    id: 'gallery',
    label: 'Photo Gallery',
    icon: Images,
    group: 'School Content',
    previewRoute: 'gallery',
    previewLabel: 'View Photo Gallery',
  },
  { id: 'seo', label: 'SEO, Visibility & Backup', icon: Globe, group: 'Publishing & System' },
  { id: 'security', label: 'Staff Access & Logs', icon: ShieldCheck, group: 'Publishing & System' },
];

const SIDEBAR_GROUPS: SidebarNavItem['group'][] = [
  'Workspace',
  'School Content',
  'Publishing & System',
];

const PUBLIC_SITE_ROUTES: { route: PageRoute; label: string; pathLabel: string }[] = [
  { route: 'home', label: 'Landing Page (Home)', pathLabel: '/' },
  { route: 'about', label: 'About, History & Leadership', pathLabel: '/about' },
  { route: 'academics', label: 'Academics & Term Dates', pathLabel: '/academics' },
  { route: 'admissions', label: 'Admissions & Fees', pathLabel: '/admissions' },
  { route: 'news', label: 'School News', pathLabel: '/news' },
  { route: 'events', label: 'Events & Honours', pathLabel: '/events' },
  { route: 'announcements', label: 'Official Notices', pathLabel: '/announcements' },
  { route: 'campus-life', label: 'Campus Life & Houses', pathLabel: '/campus-life' },
  { route: 'gallery', label: 'Photo Gallery', pathLabel: '/gallery' },
  { route: 'contact', label: 'Contact & Directions', pathLabel: '/contact' },
];

const VALID_TABS: DashboardTabId[] = SIDEBAR_ITEMS.map((item) => item.id);

export function AdminCmsPage({
  cms,
  cloudSyncStatus,
  cloudSyncError,
  lastCloudSyncAt,
  isRefreshingInbox,
  onSetCloudAdminActor,
  onPublishAllToCloud,
  onRetryCloudSync,
  onRefreshInboxFromCloud,
  onNavigate,
  onUpdateSchoolProfile,
  onUpdateHistory,
  onUpdateCoreValues,
  onUpdateLeadershipTeam,
  onUpdateAcademicPathways,
  onUpdateAcademicDepartments,
  onUpdateSubjectTeachers,
  onUpdateAcademicFacultyCatalog,
  onUpdateAcademicsSettings,
  onUpdateDailyTimetable,
  onUpdateFeeSchedule,
  onUpdateTermDates,
  onUpdateAdmissionsFaqs,
  onUpdateBoardingHouses,
  onUpdateStudentSocieties,
  onUpdateDepartmentContacts,
  onUpdateTestimonials,
  onUpdateExternalPortals,
  onUpdateSchoolPartners,
  onUpdateCloudinaryConfig,
  onAddNewsPost,
  onUpdateNewsPost,
  onDeleteNewsPost,
  onAddAnnouncement,
  onUpdateAnnouncement,
  onTogglePinAnnouncement,
  onDeleteAnnouncement,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddAchievement,
  onUpdateAchievement,
  onDeleteAchievement,
  onAddHeroSlide,
  onUpdateHeroSlide,
  onDeleteHeroSlide,
  onReplaceHeroSlides,
  onAddCampusShowcaseItem,
  onUpdateCampusShowcaseItem,
  onDeleteCampusShowcaseItem,
  onAddGalleryItem,
  onAddGalleryItemsBatch,
  onUpdateGalleryItem,
  onDeleteGalleryItem,
  onDeleteAdmissionsInquiry,
  onExportAdmissionsInquiriesCsv,
  onDeleteContactMessage,
  onExportContactMessagesCsv,
  onDeleteEventRsvp,
  onExportEventRsvpsCsv,
  onDeleteNewsletterSubscriber,
  onExportSubscribersCsv,
  onUpdatePageSeo,
  onUpdateSiteAvailability,
  onExportStaticBundleJson,
  onImportStaticJson,
  onResetAll,
}: AdminCmsPageProps) {
  const {
    user,
    authReady,
    authLoading,
    roleChecking,
    authError,
    isAdmin,
    adminRole,
    isBootstrappedSuperAdmin,
    adminDirectory,
    auditLogs,
    cloudSubscribers,
    signInWithGoogle,
    signOutAdmin,
    recordAuditLog,
    syncSubscribersToCloud,
    authorizeAdminUid,
    revokeAdminUid,
  } = useAdminAuth();

  const [activeTab, setActiveTab] = useState<DashboardTabId>(() => {
    try {
      const saved = sessionStorage.getItem('imss_admin_active_tab') as DashboardTabId | null;
      if (saved && VALID_TABS.includes(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'overview';
  });
  const [seoTargetRoute, setSeoTargetRoute] = useState<PageRoute>('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [siteMenuOpen, setSiteMenuOpen] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const siteMenuRef = useRef<HTMLDivElement | null>(null);
  const workspaceScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem('imss_admin_active_tab', activeTab);
    } catch {
      // Ignore storage errors
    }
    workspaceScrollRef.current?.scrollTo({ top: 0 });
  }, [activeTab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
        setSiteMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (siteMenuRef.current && !siteMenuRef.current.contains(e.target as Node)) {
        setSiteMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  useEffect(() => {
    if (authReady && !roleChecking && user && isAdmin && user.email) {
      onSetCloudAdminActor({ uid: user.uid, email: user.email });
    } else {
      onSetCloudAdminActor(null);
    }
    return () => {
      onSetCloudAdminActor(null);
    };
  }, [authReady, roleChecking, user, isAdmin, onSetCloudAdminActor]);

  const notifySuccess = (msg: string, auditInfo?: { action: string; section: string }) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    if (auditInfo && isAdmin) {
      void recordAuditLog(auditInfo.action, auditInfo.section, msg).catch((err) => {
        console.warn('CMS audit log write skipped:', err);
      });
    }
  };

  const notifyError = (msg: string) => {
    setStatusMessage(null);
    setErrorMessage(msg);
  };

  const handleSyncSubscribersToCloud = async () => {
    setIsSyncingCloud(true);
    try {
      const { syncedCount } = await syncSubscribersToCloud(cms.newsletterSubscribers);
      notifySuccess(`Backed up ${syncedCount} subscriber lead(s) to Firestore.`, {
        action: 'Cloud Subscriber Sync',
        section: 'Form Inbox',
      });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Unable to sync subscribers to Firestore.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handlePublishLiveToCloud = async () => {
    try {
      await onPublishAllToCloud();
      notifySuccess('All school website content published live to Firestore for immediate visitor access.', {
        action: 'Publish All Sections Live',
        section: 'Cloud CMS',
      });
    } catch (error) {
      notifyError(
        error instanceof Error
          ? error.message
          : 'Could not publish all sections to Firestore. Please retry.'
      );
    }
  };

  if (!authReady || roleChecking || !user || !isAdmin) {
    return (
      <AdminAuthGate
        schoolProfile={cms.schoolProfile}
        user={user}
        authReady={authReady}
        roleChecking={roleChecking}
        authLoading={authLoading}
        authError={authError}
        onSignIn={() => void signInWithGoogle()}
        onSignOut={() => void signOutAdmin()}
        onNavigate={onNavigate}
      />
    );
  }

  const adminDisplayName = user.displayName || user.email?.split('@')[0] || 'Administrator';
  const adminRoleLabel = adminRole === 'super_admin' ? 'Super Administrator' : 'CMS Editor';
  const activeTabMeta = SIDEBAR_ITEMS.find((i) => i.id === activeTab) ?? SIDEBAR_ITEMS[0];

  const totalInboxCount =
    cms.admissionsInquiries.length +
    cms.contactMessages.length +
    cms.eventRsvps.length +
    cms.newsletterSubscribers.length;

  const getTabCount = (id: DashboardTabId): number | null => {
    switch (id) {
      case 'inbox':
        return totalInboxCount;
      case 'partners':
        return (cms.schoolPartners ?? []).length;
      case 'news':
        return cms.newsPosts.length;
      case 'announcements':
        return cms.announcements.length;
      case 'events':
        return cms.events.length + cms.achievements.length;
      case 'media':
        return cms.heroSlides.length;
      case 'campus-life':
        return cms.campusShowcaseItems.length;
      case 'gallery':
        return cms.galleryItems.length;
      default:
        return null;
    }
  };

  const lastUpdatedLabel = (() => {
    const timestamp = lastCloudSyncAt || cms.lastUpdated;
    if (!timestamp) return 'Recently synced';
    try {
      return new Intl.DateTimeFormat('en-KE', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(timestamp));
    } catch {
      return 'Recently synced';
    }
  })();

  const cloudStatusLabel =
    cloudSyncStatus === 'syncing'
      ? 'Syncing live…'
      : cloudSyncStatus === 'loading'
      ? 'Loading live…'
      : cloudSyncStatus === 'synced'
      ? `Live · ${lastUpdatedLabel}`
      : cloudSyncStatus === 'error'
      ? 'Sync attention needed'
      : `Saved ${lastUpdatedLabel}`;

  const handleSelectTab = (tab: DashboardTabId) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    setSiteMenuOpen(false);
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const renderSidebarNavigation = (isMobile = false) => (
    <div className="space-y-5">
      {SIDEBAR_GROUPS.map((group) => (
        <div key={group}>
          <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            {group}
          </p>
          <nav className="mt-1.5 space-y-1" aria-label={group}>
            {SIDEBAR_ITEMS.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const count = getTabCount(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex ${
                    isMobile ? 'min-h-[44px]' : 'min-h-[40px]'
                  } w-full items-center justify-between gap-2.5 rounded-md px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#7D1D25] text-white'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {count !== null && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/90' : 'text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 flex w-full overflow-clip bg-[#FAF8F5] text-[#17202E]">
      {/* Static Desktop Sidebar */}
      <aside className="hidden h-full w-72 shrink-0 flex-col justify-between border-r border-[#0B1B31] bg-[#0E233F] text-white lg:flex">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
            <ImageWithFallback
              src={SCHOOL_LOGO_PATH}
              alt={`${cms.schoolProfile.name} crest`}
              className="h-9 w-9 shrink-0 rounded-full border border-white/20 bg-white object-contain p-0.5"
            />
            <div className="min-w-0">
              <p className="truncate font-serif text-sm font-bold text-white">
                {cms.schoolProfile.shortName}
              </p>
              <p className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                Admin Dashboard
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            {renderSidebarNavigation(false)}
          </div>
        </div>

        <div className="shrink-0 space-y-3 border-t border-white/10 bg-[#0B1B31] p-4">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{adminDisplayName}</p>
              <p className="truncate text-[11px] text-slate-300">{adminRoleLabel}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-white/20 bg-white/5 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Landing</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-white/20 bg-white/5 px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#7D1D25] hover:bg-[#7D1D25] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-out Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0E233F]/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative flex h-dvh w-72 max-w-[85vw] flex-col justify-between bg-[#0E233F] text-white shadow-xl">
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
                <div className="flex items-center gap-2.5">
                  <ImageWithFallback
                    src={SCHOOL_LOGO_PATH}
                    alt={`${cms.schoolProfile.name} crest`}
                    className="h-8 w-8 rounded-full border border-white/20 bg-white object-contain p-0.5"
                  />
                  <span className="font-serif text-base font-bold text-white">
                    Admin Dashboard
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close dashboard navigation"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-5">
                {renderSidebarNavigation(true)}
              </div>
            </div>

            <div className="shrink-0 space-y-2.5 border-t border-white/10 bg-[#0B1B31] p-4">
              <div className="px-1">
                <p className="truncate text-xs font-semibold text-white">{adminDisplayName}</p>
                <p className="truncate text-[11px] text-slate-300">{adminRoleLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-white/20 bg-white/5 text-xs font-semibold text-white"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to Landing Page</span>
              </button>
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7D1D25] text-xs font-semibold text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Dashboard Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-clip">
        {/* Static Admin Top Navbar */}
        <header className="z-30 shrink-0 border-b border-[#E4DFD5] bg-white">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open dashboard navigation menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#D4CEC2] bg-white text-[#0E233F] lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-[10px] font-semibold tracking-wider text-[#7D1D25] uppercase sm:text-[11px]">
                    Admin · {activeTabMeta.group}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[10px] sm:hidden ${
                      cloudSyncStatus === 'error'
                        ? 'text-[#7D1D25]'
                        : cloudSyncStatus === 'synced'
                        ? 'text-[#0F766E]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    <Cloud className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>
                      {cloudSyncStatus === 'syncing'
                        ? 'Sync'
                        : cloudSyncStatus === 'error'
                        ? 'Error'
                        : 'Live'}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <h1 className="truncate font-serif text-base font-bold text-[#0E233F] sm:text-xl">
                    {activeTabMeta.label}
                  </h1>
                  <span
                    className={`hidden items-center gap-1.5 font-mono text-[11px] md:inline-flex ${
                      cloudSyncStatus === 'error'
                        ? 'text-[#7D1D25]'
                        : cloudSyncStatus === 'synced'
                        ? 'text-[#0F766E]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    <Cloud className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{cloudStatusLabel}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {cms.siteAvailability.maintenanceMode && (
                <button
                  type="button"
                  onClick={() => handleSelectTab('seo')}
                  title="Public site is in Maintenance Mode — click to manage"
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md border border-[#7D1D25]/40 bg-[#FDF5F5] px-2.5 text-xs font-semibold whitespace-nowrap text-[#7D1D25] hover:bg-[#F9E6E6]"
                >
                  <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden md:inline">Site Offline</span>
                </button>
              )}
              <button
                type="button"
                disabled={cloudSyncStatus === 'syncing'}
                onClick={() =>
                  void (cloudSyncStatus === 'error' ? onRetryCloudSync() : handlePublishLiveToCloud())
                }
                aria-label={
                  cloudSyncStatus === 'syncing'
                    ? 'Publishing live to Firestore'
                    : cloudSyncStatus === 'error'
                    ? 'Retry Firestore cloud sync'
                    : 'Publish all CMS sections live to Firestore'
                }
                title="Push all CMS sections live to Firestore"
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-60 sm:px-3 ${
                  cloudSyncStatus === 'error'
                    ? 'border-[#7D1D25] bg-[#FDF5F5] text-[#7D1D25] hover:bg-[#F9E6E6]'
                    : 'border-[#0F766E]/40 bg-[#F0FDFA] text-[#0F766E] hover:bg-[#CCFBF1]'
                }`}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 shrink-0 ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">
                  {cloudSyncStatus === 'syncing'
                    ? 'Publishing...'
                    : cloudSyncStatus === 'error'
                    ? 'Retry Sync'
                    : 'Publish Live'}
                </span>
              </button>

              {activeTabMeta.previewRoute && (
                <button
                  type="button"
                  onClick={() => onNavigate(activeTabMeta.previewRoute!)}
                  className="hidden min-h-[40px] shrink-0 items-center gap-1.5 rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs font-semibold whitespace-nowrap text-[#0E233F] transition-colors hover:bg-[#F2EFE9] xl:inline-flex"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                  <span>{activeTabMeta.previewLabel}</span>
                </button>
              )}

              {/* Navigate to Public Site Routes Menu */}
              <div className="relative" ref={siteMenuRef}>
                <button
                  type="button"
                  onClick={() => setSiteMenuOpen((prev) => !prev)}
                  aria-expanded={siteMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Navigate public website pages"
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-md border border-[#D4CEC2] bg-white px-2 text-xs font-semibold whitespace-nowrap text-[#0E233F] transition-colors hover:bg-[#F2EFE9] sm:gap-1.5 sm:px-3"
                >
                  <Globe className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                  <span className="hidden sm:inline">Public Pages</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#4A5568]" aria-hidden="true" />
                </button>

                {siteMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Jump to public website page"
                    className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-lg border border-[#E4DFD5] bg-white py-1.5 shadow-lg"
                  >
                    <p className="border-b border-[#E4DFD5] px-3.5 py-2 text-[11px] font-semibold tracking-wider text-[#4A5568] uppercase">
                      Navigate Website
                    </p>
                    <div className="max-h-80 overflow-y-auto py-1">
                      {PUBLIC_SITE_ROUTES.map((item) => (
                        <button
                          key={item.route}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setSiteMenuOpen(false);
                            onNavigate(item.route);
                          }}
                          className="flex min-h-[38px] w-full items-center justify-between gap-2 px-3.5 py-1.5 text-left text-xs font-medium text-[#0E233F] transition-colors hover:bg-[#FAF8F5] hover:text-[#7D1D25]"
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="font-mono text-[11px] text-[#64748B]">
                            {item.pathLabel}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('home')}
                aria-label="Return to Landing Page"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md bg-[#0E233F] px-2.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#17365E] sm:px-3.5"
              >
                <Home className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Landing Page</span>
                <span className="sm:hidden">Site</span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Canvas */}
        <div
          ref={workspaceScrollRef}
          className="min-w-0 flex-1 overflow-y-auto overflow-x-clip overscroll-contain"
        >
          <div className="mx-auto w-full max-w-[1440px] px-3.5 py-5 sm:px-6 lg:px-8 lg:py-8">

          {cloudSyncStatus === 'error' && cloudSyncError && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#7D1D25]/30 bg-[#FDF5F5] px-4 py-3 text-xs font-semibold text-[#7D1D25]"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-words">Cloud sync warning: {cloudSyncError}</span>
              </div>
              <button
                type="button"
                onClick={() => void onRetryCloudSync()}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded border border-[#7D1D25]/40 bg-white px-3 text-xs font-semibold whitespace-nowrap text-[#7D1D25] hover:bg-[#FDF5F5]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry Cloud Sync</span>
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <AdminDashboardOverview
              cms={cms}
              adminDisplayName={adminDisplayName}
              adminEmail={user.email ?? ''}
              adminRoleLabel={adminRoleLabel}
              auditLogs={auditLogs}
              cloudSubscriberCount={cloudSubscribers.length}
              onSelectTab={handleSelectTab}
              onSelectSeoRouteForEdit={(route) => {
                setSeoTargetRoute(route);
                handleSelectTab('seo');
              }}
              onNavigate={onNavigate}
              onUpdateSiteAvailability={onUpdateSiteAvailability}
              onNotifySuccess={notifySuccess}
              onExportStaticBundleJson={onExportStaticBundleJson}
            />
          )}

          {activeTab === 'profile' && (
            <AdminSchoolProfilePanel
              schoolProfile={cms.schoolProfile}
              history={cms.history}
              coreValues={cms.coreValues}
              leadershipTeam={cms.leadershipTeam}
              testimonials={cms.testimonials}
              externalPortals={cms.externalPortals}
              cloudinaryConfig={cms.cloudinary}
              onUpdateSchoolProfile={onUpdateSchoolProfile}
              onUpdateHistory={onUpdateHistory}
              onUpdateCoreValues={onUpdateCoreValues}
              onUpdateLeadershipTeam={onUpdateLeadershipTeam}
              onUpdateTestimonials={onUpdateTestimonials}
              onUpdateExternalPortals={onUpdateExternalPortals}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'partners' && (
            <AdminPartnersPanel
              partners={cms.schoolPartners ?? []}
              cloudinaryConfig={cms.cloudinary}
              onUpdatePartners={onUpdateSchoolPartners}
              onOpenCdnSettings={() => handleSelectTab('media')}
              onNavigate={onNavigate}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'academics' && (
            <AdminAcademicsFeesPanel
              pathways={cms.academicPathways}
              academicDepartments={cms.academicDepartments}
              subjectTeachers={cms.subjectTeachers}
              academicsSettings={cms.academicsSettings}
              cloudinaryConfig={cms.cloudinary}
              feeSchedule={cms.feeSchedule}
              termDates={cms.termDates}
              dailyTimetable={cms.dailyTimetable}
              boardingHouses={cms.boardingHouses}
              studentSocieties={cms.studentSocieties}
              departmentContacts={cms.departmentContacts}
              admissionsFaqs={cms.admissionsFaqs}
              onUpdateAcademicPathways={onUpdateAcademicPathways}
              onUpdateAcademicDepartments={onUpdateAcademicDepartments}
              onUpdateSubjectTeachers={onUpdateSubjectTeachers}
              onUpdateAcademicFacultyCatalog={onUpdateAcademicFacultyCatalog}
              onUpdateAcademicsSettings={onUpdateAcademicsSettings}
              onUpdateFeeSchedule={onUpdateFeeSchedule}
              onUpdateTermDates={onUpdateTermDates}
              onUpdateDailyTimetable={onUpdateDailyTimetable}
              onUpdateBoardingHouses={onUpdateBoardingHouses}
              onUpdateStudentSocieties={onUpdateStudentSocieties}
              onUpdateDepartmentContacts={onUpdateDepartmentContacts}
              onUpdateAdmissionsFaqs={onUpdateAdmissionsFaqs}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'news' && (
            <AdminNewsPanel
              posts={cms.newsPosts}
              cloudinaryConfig={cms.cloudinary}
              onAdd={onAddNewsPost}
              onUpdate={onUpdateNewsPost}
              onDelete={onDeleteNewsPost}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'announcements' && (
            <AdminNoticesPanel
              announcements={cms.announcements}
              cloudinaryConfig={cms.cloudinary}
              onAdd={onAddAnnouncement}
              onUpdate={onUpdateAnnouncement}
              onTogglePin={onTogglePinAnnouncement}
              onDelete={onDeleteAnnouncement}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'events' && (
            <AdminEventsHonoursPanel
              events={cms.events}
              achievements={cms.achievements}
              cloudinaryConfig={cms.cloudinary}
              onAddEvent={onAddEvent}
              onUpdateEvent={onUpdateEvent}
              onDeleteEvent={onDeleteEvent}
              onAddAchievement={onAddAchievement}
              onUpdateAchievement={onUpdateAchievement}
              onDeleteAchievement={onDeleteAchievement}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'media' && (
            <AdminMediaPanel
              heroSlides={cms.heroSlides}
              galleryCount={cms.galleryItems.length}
              cloudinaryConfig={cms.cloudinary}
              onUpdateCloudinaryConfig={onUpdateCloudinaryConfig}
              onAddHeroSlide={onAddHeroSlide}
              onUpdateHeroSlide={onUpdateHeroSlide}
              onDeleteHeroSlide={onDeleteHeroSlide}
              onReplaceHeroSlides={onReplaceHeroSlides}
              onOpenGalleryTab={() => handleSelectTab('gallery')}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'campus-life' && (
            <AdminCampusShowcasePanel
              items={cms.campusShowcaseItems}
              cloudinaryConfig={cms.cloudinary}
              onAddItem={onAddCampusShowcaseItem}
              onUpdateItem={onUpdateCampusShowcaseItem}
              onDeleteItem={onDeleteCampusShowcaseItem}
              onOpenCdnSettings={() => handleSelectTab('media')}
              onNavigate={onNavigate}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'gallery' && (
            <AdminGalleryPanel
              galleryItems={cms.galleryItems}
              cloudinaryConfig={cms.cloudinary}
              onAddGalleryItem={onAddGalleryItem}
              onAddGalleryItemsBatch={onAddGalleryItemsBatch}
              onUpdateGalleryItem={onUpdateGalleryItem}
              onDeleteGalleryItem={onDeleteGalleryItem}
              onOpenCdnSettings={() => handleSelectTab('media')}
              onNavigate={onNavigate}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'inbox' && (
            <AdminSubmissionsInboxPanel
              admissionsInquiries={cms.admissionsInquiries}
              contactMessages={cms.contactMessages}
              eventRsvps={cms.eventRsvps}
              newsletterSubscribers={cms.newsletterSubscribers}
              cloudSubscribers={cloudSubscribers}
              isSyncingCloud={isSyncingCloud}
              isRefreshingInbox={isRefreshingInbox}
              onRefreshInbox={onRefreshInboxFromCloud}
              onDeleteAdmissionsInquiry={onDeleteAdmissionsInquiry}
              onExportAdmissionsInquiriesCsv={onExportAdmissionsInquiriesCsv}
              onDeleteContactMessage={onDeleteContactMessage}
              onExportContactMessagesCsv={onExportContactMessagesCsv}
              onDeleteEventRsvp={onDeleteEventRsvp}
              onExportEventRsvpsCsv={onExportEventRsvpsCsv}
              onDeleteNewsletterSubscriber={onDeleteNewsletterSubscriber}
              onExportSubscribersCsv={onExportSubscribersCsv}
              onSyncSubscribersToCloud={() => void handleSyncSubscribersToCloud()}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'seo' && (
            <AdminSeoStaticPanel
              key={seoTargetRoute}
              cms={cms}
              initialRoute={seoTargetRoute}
              onUpdatePageSeo={onUpdatePageSeo}
              onUpdateSiteAvailability={onUpdateSiteAvailability}
              onExportStaticBundleJson={onExportStaticBundleJson}
              onImportStaticJson={onImportStaticJson}
              onResetAll={onResetAll}
              onNotifySuccess={notifySuccess}
              onNotifyError={notifyError}
            />
          )}

          {activeTab === 'security' && (
            <AdminSecurityPanel
              user={user}
              adminRole={adminRole}
              isBootstrappedSuperAdmin={isBootstrappedSuperAdmin}
              adminDirectory={adminDirectory}
              auditLogs={auditLogs}
              cloudSubscribers={cloudSubscribers}
              localSubscriberCount={cms.newsletterSubscribers.length}
              isSyncingCloud={isSyncingCloud}
              onSyncSubscribersToCloud={() => void handleSyncSubscribersToCloud()}
              onAuthorizeAdmin={authorizeAdminUid}
              onRevokeAdmin={revokeAdminUid}
              onSignOut={() => void signOutAdmin()}
              onNotifySuccess={(msg) => notifySuccess(msg)}
              onNotifyError={notifyError}
            />
          )}
          </div>
        </div>
      </div>

      {/* Non-layout-shifting floating feedback notifications */}
      {(statusMessage || errorMessage) && (
        <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-md flex-col gap-2">
          {statusMessage && (
            <div
              role="status"
              className="pointer-events-auto flex items-center justify-between gap-3 rounded-md border border-[#0F766E]/40 bg-[#F0FDFA] px-4 py-3 text-xs font-semibold text-[#0F766E] shadow-lg"
            >
              <div className="flex min-w-0 items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-words">{statusMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                aria-label="Dismiss notification"
                className="shrink-0 text-[#0F766E]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="pointer-events-auto flex items-center justify-between gap-3 rounded-md border border-[#7D1D25]/40 bg-[#FDF5F5] px-4 py-3 text-xs font-semibold text-[#7D1D25] shadow-lg"
            >
              <span className="break-words">{errorMessage}</span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                aria-label="Dismiss error"
                className="shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
