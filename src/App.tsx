import { useEffect, useMemo, useState, Suspense, lazy } from 'react';
import { ArrowLeft, LayoutDashboard, X } from 'lucide-react';
import { AnnouncementModal } from './components/AnnouncementModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { EventRsvpModal } from './components/EventRsvpModal';
import { Footer } from './components/Footer';
import { GoogleAnalytics } from './components/GoogleAnalytics';
import { MaintenanceNoticeView } from './components/MaintenanceNoticeView';
import { Navbar } from './components/Navbar';
import {
  NY_CELEBRATION_END_MS,
  NY_COUNTDOWN_START_MS,
  NewYearCelebrationOverlay,
} from './components/NewYearCelebrationOverlay';
import { TawkToWidget } from './components/TawkToWidget';
import { PAGE_SEO, SCHOOL_LOGO_PATH, resolveNewsImage } from './data/schoolData';
import { useCookieConsent } from './hooks/useCookieConsent';
import { useLiveClock } from './hooks/useLiveClock';
import { usePageSEO, type ExtraPageSEO } from './hooks/usePageSEO';
import { useSchoolCmsStore } from './hooks/useSchoolCmsStore';
import { AboutPage } from './pages/AboutPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { CampusLifePage } from './pages/CampusLifePage';
import { ContactPage } from './pages/ContactPage';
import { CookiePolicyPage } from './pages/CookiePolicyPage';
import { EventsPage } from './pages/EventsPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { NewsPage } from './pages/NewsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsOfUsePage } from './pages/TermsOfUsePage';
import type {
  AcademicsSubpage,
  AnnouncementKind,
  PageRoute,
  PageSEOConfig,
  SchoolEvent,
} from './types/school';
import {
  findNewsPostBySlug,
  getAnnouncementRealtimeStatus,
  getNewsPostSlug,
  sortNewsPostsForDisplay,
} from './utils/schoolUtils';

const AdminCmsPage = lazy(() =>
  import('./pages/AdminCmsPage').then((module) => ({ default: module.AdminCmsPage }))
);

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'academics',
  'events',
  'admissions',
  'news',
  'campus-life',
  'gallery',
  'announcements',
  'contact',
  'privacy',
  'cookies',
  'terms',
  'admin',
];

const VALID_ACADEMICS_SUBPAGES: AcademicsSubpage[] = ['pathways', 'departments', 'calendar'];

function getLocationState(): {
  route: PageRoute;
  academicsSubpage: AcademicsSubpage;
  newsSlug: string | null;
} {
  const hashClean = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const pathClean = window.location.pathname.replace(/^\/+/, '').toLowerCase();
  const source = hashClean || pathClean;
  const [segment, subSegment] = source.split('/');

  if (VALID_ROUTES.includes(segment as PageRoute)) {
    const route = segment as PageRoute;
    if (
      route === 'academics' &&
      subSegment &&
      VALID_ACADEMICS_SUBPAGES.includes(subSegment as AcademicsSubpage)
    ) {
      return { route, academicsSubpage: subSegment as AcademicsSubpage, newsSlug: null };
    }
    if (route === 'news' && subSegment) {
      return { route, academicsSubpage: 'pathways', newsSlug: subSegment };
    }
    return { route, academicsSubpage: 'pathways', newsSlug: null };
  }
  return { route: 'home', academicsSubpage: 'pathways', newsSlug: null };
}

export default function App() {
  const [initialLoc] = useState(() => getLocationState());
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(initialLoc.route);
  const [academicsSubpage, setAcademicsSubpage] = useState<AcademicsSubpage>(
    initialLoc.academicsSubpage
  );
  const [newsSlug, setNewsSlug] = useState<string | null>(initialLoc.newsSlug);
  const [announcementFilter, setAnnouncementFilter] = useState<'All' | AnnouncementKind>('All');
  const [rsvpEvent, setRsvpEvent] = useState<SchoolEvent | null>(null);
  const [activeAnnouncementId, setActiveAnnouncementId] = useState<string | null>(null);
  const [dismissedPromotedIds, setDismissedPromotedIds] = useState<string[]>(() => {
    try {
      const raw = sessionStorage.getItem('inkiito_dismissed_posters_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  });
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false
  );
  const [isNewYearCampaignActive, setIsNewYearCampaignActive] = useState<boolean>(() => {
    const now = Date.now();
    return now >= NY_COUNTDOWN_START_MS && now < NY_CELEBRATION_END_MS;
  });
  const liveClockNowMs = useLiveClock(60_000);
  const [showAdminReturnBar, setShowAdminReturnBar] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('imss_admin_return') === '1';
    } catch {
      return false;
    }
  });
  const [bypassMaintenancePreview, setBypassMaintenancePreview] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('imss_admin_return') === '1';
    } catch {
      return false;
    }
  });

  const {
    preferences: cookiePreferences,
    hasDecided: hasCookieDecided,
    isPreferencesModalOpen,
    openPreferences: openCookiePreferences,
    closePreferences: closeCookiePreferences,
    acceptAll: acceptAllCookies,
    acceptEssentialOnly: acceptEssentialCookiesOnly,
    saveCustomPreferences: saveCustomCookiePreferences,
    resetConsent: resetCookieConsent,
  } = useCookieConsent();

  const {
    cms,
    cloudSyncStatus,
    cloudSyncError,
    lastCloudSyncAt,
    isRefreshingInbox,
    setCloudAdminActor,
    publishAllToCloud,
    retryCloudSync,
    refreshInboxFromCloud,
    updateSchoolProfile,
    updateHistory,
    updateCoreValues,
    updateLeadershipTeam,
    updateAcademicPathways,
    updateAcademicDepartments,
    updateSubjectTeachers,
    updateAcademicFacultyCatalog,
    updateAcademicsSettings,
    updateDailyTimetable,
    updateFeeSchedule,
    updateTermDates,
    updateAdmissionsFaqs,
    updateBoardingHouses,
    updateStudentSocieties,
    updateDepartmentContacts,
    updateTestimonials,
    updateExternalPortals,
    updateSchoolPartners,
    updateCloudinaryConfig,
    addNewsPost,
    updateNewsPost,
    deleteNewsPost,
    addAnnouncement,
    updateAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    addEvent,
    updateEvent,
    deleteEvent,
    addAchievement,
    updateAchievement,
    deleteAchievement,
    addHeroSlide,
    updateHeroSlide,
    deleteHeroSlide,
    replaceHeroSlides,
    addCampusShowcaseItem,
    updateCampusShowcaseItem,
    deleteCampusShowcaseItem,
    addGalleryItem,
    addGalleryItemsBatch,
    updateGalleryItem,
    deleteGalleryItem,
    addAdmissionsInquiry,
    deleteAdmissionsInquiry,
    exportAdmissionsInquiriesCsv,
    addContactMessage,
    deleteContactMessage,
    exportContactMessagesCsv,
    addEventRsvp,
    deleteEventRsvp,
    exportEventRsvpsCsv,
    addNewsletterSubscriber,
    deleteNewsletterSubscriber,
    exportSubscribersCsv,
    updatePageSeo,
    updateSiteAvailability,
    exportStaticBundleJson,
    importStaticBundleJson,
    resetAllToDefaults,
  } = useSchoolCmsStore();

  const { effectiveSeoConfig, extraSeo } = useMemo<{
    effectiveSeoConfig: PageSEOConfig;
    extraSeo: ExtraPageSEO | undefined;
  }>(() => {
    const baseConfig = cms.seoByRoute[currentRoute] ?? PAGE_SEO[currentRoute] ?? PAGE_SEO.home;
    if (currentRoute !== 'news') {
      return { effectiveSeoConfig: baseConfig, extraSeo: undefined };
    }

    const orderedPosts = sortNewsPostsForDisplay(cms.newsPosts);
    const activePost = findNewsPostBySlug(orderedPosts, newsSlug);

    if (activePost) {
      const slug = getNewsPostSlug(activePost);
      const articlePath = `/news/${slug}`;
      const rawImage = resolveNewsImage(activePost);
      const safeImage = rawImage.startsWith('data:') ? SCHOOL_LOGO_PATH : rawImage;
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const absoluteArticleUrl = `${origin}${articlePath}`;
      const absoluteImage = safeImage.startsWith('http')
        ? safeImage
        : `${origin}${safeImage.startsWith('/') ? '' : '/'}${safeImage}`;

      return {
        effectiveSeoConfig: {
          title: `${activePost.title} | ${cms.schoolProfile.name}`,
          description: activePost.excerpt,
          path: articlePath,
        },
        extraSeo: {
          keywords: activePost.seoKeywords,
          ogType: 'article',
          ogImage: safeImage,
          canonicalPath: articlePath,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: activePost.title,
            description: activePost.excerpt,
            datePublished: activePost.isoDate,
            articleSection: activePost.category,
            keywords: activePost.seoKeywords,
            image: [absoluteImage],
            author: {
              '@type': 'Person',
              name: activePost.author,
              jobTitle: activePost.authorRole,
            },
            publisher: {
              '@type': 'HighSchool',
              name: cms.schoolProfile.name,
            },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': absoluteArticleUrl,
            },
            ...(activePost.sourceUrl ? { citation: activePost.sourceUrl } : {}),
          },
        },
      };
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      effectiveSeoConfig: baseConfig,
      extraSeo: {
        keywords:
          'KJSEA results Kenya, Senior School selection Kenya, CBE Grade 10 placement, Inkiito Manoh Senior School news, Kajiado education updates',
        ogType: 'website',
        canonicalPath: '/news',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: baseConfig.title,
          description: baseConfig.description,
          url: `${origin}/news`,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: orderedPosts.slice(0, 10).map((post, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              url: `${origin}/news/${getNewsPostSlug(post)}`,
              name: post.title,
            })),
          },
        },
      },
    };
  }, [currentRoute, newsSlug, cms.seoByRoute, cms.newsPosts, cms.schoolProfile.name]);

  usePageSEO(currentRoute, effectiveSeoConfig, extraSeo);

  useEffect(() => {
    // Normalize any legacy #/route bookmarks into clean URL paths on initial load
    if (window.location.hash.startsWith('#/')) {
      const targetPath =
        initialLoc.route === 'home'
          ? '/'
          : initialLoc.route === 'academics' && initialLoc.academicsSubpage !== 'pathways'
          ? `/academics/${initialLoc.academicsSubpage}`
          : initialLoc.route === 'news' && initialLoc.newsSlug
          ? `/news/${initialLoc.newsSlug}`
          : `/${initialLoc.route}`;
      window.history.replaceState(null, '', targetPath);
    }
  }, [initialLoc]);

  useEffect(() => {
    const handleHashOrPop = () => {
      const next = getLocationState();
      setCurrentRoute(next.route);
      if (next.route === 'academics') {
        setAcademicsSubpage(next.academicsSubpage);
      }
      setNewsSlug(next.route === 'news' ? next.newsSlug : null);
    };
    window.addEventListener('hashchange', handleHashOrPop);
    window.addEventListener('popstate', handleHashOrPop);
    return () => {
      window.removeEventListener('hashchange', handleHashOrPop);
      window.removeEventListener('popstate', handleHashOrPop);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = (event: MediaQueryListEvent) => setIsMobileViewport(event.matches);
    setIsMobileViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleSelectAcademicsSubpage = (sub: AcademicsSubpage) => {
    setAcademicsSubpage(sub);
    const nextPath = sub === 'pathways' ? '/academics' : `/academics/${sub}`;
    if (`${window.location.pathname}${window.location.hash}` !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNewsSlug = (slug: string | null) => {
    setNewsSlug(slug);
    const nextPath = slug ? `/news/${slug}` : '/news';
    if (`${window.location.pathname}${window.location.hash}` !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
  };

  const navigate = (
    route: PageRoute,
    options?: {
      announcementFilter?: 'All' | AnnouncementKind;
      academicsSubpage?: AcademicsSubpage;
      newsSlug?: string | null;
    }
  ) => {
    if (options?.announcementFilter) {
      setAnnouncementFilter(options.announcementFilter);
    } else if (route === 'announcements') {
      setAnnouncementFilter('All');
    }

    let resolvedSub: AcademicsSubpage = academicsSubpage;
    if (route === 'academics') {
      resolvedSub = options?.academicsSubpage ?? 'pathways';
      setAcademicsSubpage(resolvedSub);
    }

    const resolvedNewsSlug = route === 'news' ? options?.newsSlug ?? null : null;
    setNewsSlug(resolvedNewsSlug);

    if (currentRoute === 'admin' && route !== 'admin') {
      try {
        sessionStorage.setItem('imss_admin_return', '1');
      } catch {
        // Ignore storage restrictions
      }
      setShowAdminReturnBar(true);
      setBypassMaintenancePreview(true);
    }
    setCurrentRoute(route);
    const nextPath =
      route === 'home'
        ? '/'
        : route === 'academics' && resolvedSub !== 'pathways'
        ? `/academics/${resolvedSub}`
        : route === 'news' && resolvedNewsSlug
        ? `/news/${resolvedNewsSlug}`
        : `/${route}`;
    if (`${window.location.pathname}${window.location.hash}` !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const dismissAdminReturnBar = () => {
    try {
      sessionStorage.removeItem('imss_admin_return');
    } catch {
      // Ignore storage restrictions
    }
    setShowAdminReturnBar(false);
  };

  const handleDeleteAnnouncement = (id: string) => {
    deleteAnnouncement(id);
    if (activeAnnouncementId === id) {
      setActiveAnnouncementId(null);
    }
  };

  const pinnedAnnouncement =
    cms.announcements.find((a) => a.pinned) ?? cms.announcements[0];

  const promotedPosterAnnouncement = useMemo(() => {
    if (currentRoute === 'admin') return null;
    const eligible = cms.announcements.filter(
      (item) =>
        Boolean(item.posterImage?.trim()) &&
        Boolean(item.promoteAsModal) &&
        !dismissedPromotedIds.includes(item.id) &&
        !getAnnouncementRealtimeStatus(item, liveClockNowMs).isClosed
    );
    return eligible.find((item) => item.pinned) ?? eligible[0] ?? null;
  }, [cms.announcements, currentRoute, dismissedPromotedIds, liveClockNowMs]);

  const isShowingPromotedPopup =
    !activeAnnouncementId && !isNewYearCampaignActive && Boolean(promotedPosterAnnouncement);
  const effectiveAnnouncementModalId =
    activeAnnouncementId ?? (isShowingPromotedPopup ? promotedPosterAnnouncement!.id : null);

  const handleCloseAnnouncementModal = () => {
    if (isShowingPromotedPopup && promotedPosterAnnouncement) {
      const dismissedId = promotedPosterAnnouncement.id;
      setDismissedPromotedIds((prev) => {
        if (prev.includes(dismissedId)) return prev;
        const next = [...prev, dismissedId];
        try {
          sessionStorage.setItem('inkiito_dismissed_posters_v1', JSON.stringify(next));
        } catch {
          // Ignore storage restrictions
        }
        return next;
      });
      return;
    }
    setActiveAnnouncementId(null);
  };

  const isMaintenanceBlocked =
    currentRoute !== 'admin' &&
    cms.siteAvailability.maintenanceMode &&
    !bypassMaintenancePreview &&
    (cms.siteAvailability.scope === 'entire-site' || currentRoute === 'home');

  if (isMaintenanceBlocked) {
    return (
      <MaintenanceNoticeView
        schoolProfile={cms.schoolProfile}
        availability={cms.siteAvailability}
        canBypassPreview={showAdminReturnBar}
        onBypassPreview={() => setBypassMaintenancePreview(true)}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF8F5] text-[#17202E]">
      <a
        href="#main-content"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#7D1D25] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {currentRoute !== 'admin' && (
        <Navbar
          currentRoute={currentRoute}
          schoolProfile={cms.schoolProfile}
          externalPortals={cms.externalPortals}
          pinnedAnnouncement={pinnedAnnouncement}
          onOpenAnnouncement={(item) => setActiveAnnouncementId(item.id)}
          onNavigate={navigate}
        />
      )}

      <main
        id="main-content"
        className={`flex-1 ${activeAnnouncementId ? 'no-print' : ''}`}
      >
        {currentRoute === 'home' && (
          <HomePage
            schoolProfile={cms.schoolProfile}
            academicPathways={cms.academicPathways}
            testimonials={cms.testimonials}
            announcements={cms.announcements}
            heroSlides={cms.heroSlides}
            newsPosts={cms.newsPosts}
            campusShowcaseItems={cms.campusShowcaseItems}
            events={cms.events}
            schoolPartners={cms.schoolPartners}
            onNavigate={navigate}
            onOpenRsvp={(evt) => setRsvpEvent(evt)}
            onOpenAnnouncement={(item) => setActiveAnnouncementId(item.id)}
          />
        )}
        {currentRoute === 'about' && (
          <AboutPage
            schoolProfile={cms.schoolProfile}
            history={cms.history}
            coreValues={cms.coreValues}
            leadershipTeam={cms.leadershipTeam}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'academics' && (
          <AcademicsPage
            pathways={cms.academicPathways}
            departments={cms.academicDepartments}
            subjectTeachers={cms.subjectTeachers}
            academicsSettings={cms.academicsSettings}
            intakeLabel={cms.schoolProfile.intakeLabel}
            dailyTimetable={cms.dailyTimetable}
            termDates={cms.termDates}
            activeSubpage={academicsSubpage}
            onSelectSubpage={handleSelectAcademicsSubpage}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'events' && (
          <EventsPage
            schoolName={cms.schoolProfile.name}
            events={cms.events}
            achievements={cms.achievements}
            onNavigate={navigate}
            onOpenRsvp={(evt) => setRsvpEvent(evt)}
          />
        )}
        {currentRoute === 'admissions' && (
          <AdmissionsPage
            schoolProfile={cms.schoolProfile}
            feeSchedule={cms.feeSchedule}
            termDates={cms.termDates}
            faqs={cms.admissionsFaqs}
            onSubmitInquiry={addAdmissionsInquiry}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'news' && (
          <NewsPage
            posts={cms.newsPosts}
            schoolName={cms.schoolProfile.name}
            activeSlug={newsSlug}
            onSelectSlug={handleSelectNewsSlug}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'campus-life' && (
          <CampusLifePage
            boardingHouses={cms.boardingHouses}
            studentSocieties={cms.studentSocieties}
            campusShowcaseItems={cms.campusShowcaseItems}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'gallery' && (
          <GalleryPage items={cms.galleryItems} onNavigate={navigate} />
        )}
        {currentRoute === 'announcements' && (
          <AnnouncementsPage
            key={announcementFilter}
            initialFilter={announcementFilter}
            schoolProfile={cms.schoolProfile}
            announcements={cms.announcements}
            onOpenModal={(item) => setActiveAnnouncementId(item.id)}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'contact' && (
          <ContactPage
            schoolProfile={cms.schoolProfile}
            departmentContacts={cms.departmentContacts}
            onSubmitMessage={addContactMessage}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'privacy' && (
          <PrivacyPolicyPage
            schoolProfile={cms.schoolProfile}
            onNavigate={navigate}
            onOpenCookiePreferences={openCookiePreferences}
          />
        )}
        {currentRoute === 'cookies' && (
          <CookiePolicyPage
            schoolProfile={cms.schoolProfile}
            preferences={cookiePreferences}
            onSaveCustomPreferences={saveCustomCookiePreferences}
            onAcceptAll={acceptAllCookies}
            onAcceptEssentialOnly={acceptEssentialCookiesOnly}
            onResetConsent={resetCookieConsent}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'terms' && (
          <TermsOfUsePage schoolProfile={cms.schoolProfile} onNavigate={navigate} />
        )}
        {currentRoute === 'admin' && (
          <Suspense
            fallback={
              <section className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-16">
                <div className="w-full max-w-md rounded-lg border border-[#E4DFD5] bg-white p-8">
                  <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Staff Administration Portal
                  </p>
                  <p className="mt-2 font-serif text-xl font-bold text-[#0E233F]">
                    Loading Admin Dashboard...
                  </p>
                  <p className="mt-1.5 text-sm text-[#4A5568]">
                    Preparing workspace modules and secure authentication client.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('home')}
                    className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-4 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Return to School Website</span>
                  </button>
                </div>
              </section>
            }
          >
            <AdminCmsPage
              cms={cms}
              cloudSyncStatus={cloudSyncStatus}
              cloudSyncError={cloudSyncError}
              lastCloudSyncAt={lastCloudSyncAt}
              isRefreshingInbox={isRefreshingInbox}
              onSetCloudAdminActor={setCloudAdminActor}
              onPublishAllToCloud={publishAllToCloud}
              onRetryCloudSync={retryCloudSync}
              onRefreshInboxFromCloud={refreshInboxFromCloud}
              onNavigate={navigate}
              onUpdateSchoolProfile={updateSchoolProfile}
              onUpdateHistory={updateHistory}
              onUpdateCoreValues={updateCoreValues}
              onUpdateLeadershipTeam={updateLeadershipTeam}
              onUpdateAcademicPathways={updateAcademicPathways}
              onUpdateAcademicDepartments={updateAcademicDepartments}
              onUpdateSubjectTeachers={updateSubjectTeachers}
              onUpdateAcademicFacultyCatalog={updateAcademicFacultyCatalog}
              onUpdateAcademicsSettings={updateAcademicsSettings}
              onUpdateDailyTimetable={updateDailyTimetable}
              onUpdateFeeSchedule={updateFeeSchedule}
              onUpdateTermDates={updateTermDates}
              onUpdateAdmissionsFaqs={updateAdmissionsFaqs}
              onUpdateBoardingHouses={updateBoardingHouses}
              onUpdateStudentSocieties={updateStudentSocieties}
              onUpdateDepartmentContacts={updateDepartmentContacts}
              onUpdateTestimonials={updateTestimonials}
              onUpdateExternalPortals={updateExternalPortals}
              onUpdateSchoolPartners={updateSchoolPartners}
              onUpdateCloudinaryConfig={updateCloudinaryConfig}
              onAddNewsPost={addNewsPost}
              onUpdateNewsPost={updateNewsPost}
              onDeleteNewsPost={deleteNewsPost}
              onAddAnnouncement={addAnnouncement}
              onUpdateAnnouncement={updateAnnouncement}
              onTogglePinAnnouncement={togglePinAnnouncement}
              onDeleteAnnouncement={handleDeleteAnnouncement}
              onAddEvent={addEvent}
              onUpdateEvent={updateEvent}
              onDeleteEvent={deleteEvent}
              onAddAchievement={addAchievement}
              onUpdateAchievement={updateAchievement}
              onDeleteAchievement={deleteAchievement}
              onAddHeroSlide={addHeroSlide}
              onUpdateHeroSlide={updateHeroSlide}
              onDeleteHeroSlide={deleteHeroSlide}
              onReplaceHeroSlides={replaceHeroSlides}
              onAddCampusShowcaseItem={addCampusShowcaseItem}
              onUpdateCampusShowcaseItem={updateCampusShowcaseItem}
              onDeleteCampusShowcaseItem={deleteCampusShowcaseItem}
              onAddGalleryItem={addGalleryItem}
              onAddGalleryItemsBatch={addGalleryItemsBatch}
              onUpdateGalleryItem={updateGalleryItem}
              onDeleteGalleryItem={deleteGalleryItem}
              onDeleteAdmissionsInquiry={deleteAdmissionsInquiry}
              onExportAdmissionsInquiriesCsv={exportAdmissionsInquiriesCsv}
              onDeleteContactMessage={deleteContactMessage}
              onExportContactMessagesCsv={exportContactMessagesCsv}
              onDeleteEventRsvp={deleteEventRsvp}
              onExportEventRsvpsCsv={exportEventRsvpsCsv}
              onDeleteNewsletterSubscriber={deleteNewsletterSubscriber}
              onExportSubscribersCsv={exportSubscribersCsv}
              onUpdatePageSeo={updatePageSeo}
              onUpdateSiteAvailability={updateSiteAvailability}
              onExportStaticBundleJson={exportStaticBundleJson}
              onImportStaticJson={importStaticBundleJson}
              onResetAll={resetAllToDefaults}
            />
          </Suspense>
        )}
      </main>

      {currentRoute !== 'admin' && (
        <Footer
          schoolProfile={cms.schoolProfile}
          externalPortals={cms.externalPortals}
          onNavigate={navigate}
          onOpenCookiePreferences={openCookiePreferences}
          onSubscribeNewsletter={addNewsletterSubscriber}
        />
      )}

      <EventRsvpModal
        event={rsvpEvent}
        onSubmitRsvp={addEventRsvp}
        onClose={() => setRsvpEvent(null)}
        onNavigate={navigate}
      />

      <AnnouncementModal
        schoolProfile={cms.schoolProfile}
        announcements={cms.announcements}
        activeId={effectiveAnnouncementModalId}
        isPromotedPopup={isShowingPromotedPopup}
        onSelectId={(id) => setActiveAnnouncementId(id)}
        onClose={handleCloseAnnouncementModal}
        onNavigate={navigate}
      />

      <GoogleAnalytics
        currentRoute={currentRoute}
        pagePath={
          currentRoute === 'home'
            ? '/'
            : currentRoute === 'academics' && academicsSubpage !== 'pathways'
              ? `/academics/${academicsSubpage}`
              : currentRoute === 'news' && newsSlug
                ? `/news/${newsSlug}`
                : `/${currentRoute}`
        }
        analyticsAllowed={cookiePreferences.functional}
      />

      <NewYearCelebrationOverlay
        schoolProfile={cms.schoolProfile}
        isAdminRoute={currentRoute === 'admin'}
        onPromotionPauseChange={setIsNewYearCampaignActive}
      />

      <TawkToWidget
        enabled={currentRoute !== 'admin'}
        hidden={
          Boolean(effectiveAnnouncementModalId) ||
          Boolean(rsvpEvent) ||
          isPreferencesModalOpen ||
          (isMobileViewport && !hasCookieDecided && currentRoute !== 'cookies')
        }
      />

      {currentRoute !== 'admin' && (
        <CookieConsentBanner
          schoolName={cms.schoolProfile.name}
          preferences={cookiePreferences}
          hasDecided={hasCookieDecided}
          isPreferencesModalOpen={isPreferencesModalOpen}
          onOpenPreferences={openCookiePreferences}
          onClosePreferences={closeCookiePreferences}
          onAcceptAll={acceptAllCookies}
          onAcceptEssentialOnly={acceptEssentialCookiesOnly}
          onSaveCustomPreferences={saveCustomCookiePreferences}
          onNavigate={navigate}
        />
      )}

      {currentRoute !== 'admin' && showAdminReturnBar && (
        <div
          role="region"
          aria-label="Admin preview navigation"
          className="no-print fixed bottom-4 left-3 z-40 flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0E233F] p-1.5 pl-2.5 text-white shadow-lg sm:left-4 sm:gap-2 sm:pl-3"
        >
          <span className="hidden text-xs font-medium text-slate-300 sm:inline">
            {cms.siteAvailability.maintenanceMode ? 'Admin Preview (Site Offline)' : 'Previewing Website'}
          </span>
          {cms.siteAvailability.maintenanceMode && (
            <button
              type="button"
              onClick={() => setBypassMaintenancePreview(false)}
              className="inline-flex min-h-[38px] items-center whitespace-nowrap rounded-md border border-white/25 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              View Notice
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#7D1D25] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#61141B] sm:px-3"
          >
            <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Dashboard</span>
            <span className="hidden sm:inline">Back to Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setBypassMaintenancePreview(false);
              dismissAdminReturnBar();
            }}
            aria-label="Dismiss admin return bar"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
