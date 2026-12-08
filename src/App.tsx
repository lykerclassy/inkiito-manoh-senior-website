import { useEffect, useState } from 'react';
import { AnnouncementModal } from './components/AnnouncementModal';
import { EventRsvpModal } from './components/EventRsvpModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { usePageSEO } from './hooks/usePageSEO';
import { useSchoolCmsStore } from './hooks/useSchoolCmsStore';
import { AboutPage } from './pages/AboutPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { AdminCmsPage } from './pages/AdminCmsPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { CampusLifePage } from './pages/CampusLifePage';
import { ContactPage } from './pages/ContactPage';
import { EventsPage } from './pages/EventsPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { NewsPage } from './pages/NewsPage';
import type { PageRoute, SchoolEvent } from './types/school';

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
  'admin',
];

const AUTO_POPUP_SESSION_KEY = 'inkiito_manoh_notice_popup_shown_v1';

function getRouteFromLocation(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_ROUTES.includes(hash as PageRoute)) {
    return hash as PageRoute;
  }
  const pathSegment = window.location.pathname.replace(/^\/+/, '').toLowerCase();
  if (VALID_ROUTES.includes(pathSegment as PageRoute)) {
    return pathSegment as PageRoute;
  }
  return 'home';
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() => getRouteFromLocation());
  const [rsvpEvent, setRsvpEvent] = useState<SchoolEvent | null>(null);
  const [activeAnnouncementId, setActiveAnnouncementId] = useState<string | null>(null);

  const {
    cms,
    addNewsPost,
    updateNewsPost,
    deleteNewsPost,
    addAnnouncement,
    updateAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    addEvent,
    deleteEvent,
    addAchievement,
    deleteAchievement,
    addHeroSlide,
    updateHeroSlide,
    deleteHeroSlide,
    addGalleryItem,
    deleteGalleryItem,
    addNewsletterSubscriber,
    deleteNewsletterSubscriber,
    exportSubscribersCsv,
    updatePageSeo,
    exportStaticBundleJson,
    exportSitemapXml,
    importStaticBundleJson,
    resetAllToDefaults,
  } = useSchoolCmsStore();

  usePageSEO(currentRoute, cms.seoByRoute[currentRoute]);

  useEffect(() => {
    const handleHashOrPop = () => {
      setCurrentRoute(getRouteFromLocation());
    };
    window.addEventListener('hashchange', handleHashOrPop);
    window.addEventListener('popstate', handleHashOrPop);
    return () => {
      window.removeEventListener('hashchange', handleHashOrPop);
      window.removeEventListener('popstate', handleHashOrPop);
    };
  }, []);

  // Scheduled featured notice popup: strictly enforces >= 12s dwell + user scroll/interaction intent
  useEffect(() => {
    if (currentRoute !== 'home') return;

    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(AUTO_POPUP_SESSION_KEY) === 'true';
    } catch {
      alreadyShown = false;
    }
    if (alreadyShown) return;

    let dwellElapsed = false;
    let userEngaged = false;

    const tryTriggerPopup = () => {
      if (!dwellElapsed || !userEngaged) return;
      if (rsvpEvent || activeAnnouncementId) return;

      const target = cms.announcements.find((a) => a.pinned) ?? cms.announcements[0];
      if (!target) return;

      try {
        window.sessionStorage.setItem(AUTO_POPUP_SESSION_KEY, 'true');
      } catch {
        // Ignore storage errors
      }
      setActiveAnnouncementId(target.id);
    };

    const handleEngagement = () => {
      if (window.scrollY > 140) {
        userEngaged = true;
        tryTriggerPopup();
      }
    };

    const dwellTimer = window.setTimeout(() => {
      dwellElapsed = true;
      tryTriggerPopup();
    }, 12000);

    window.addEventListener('scroll', handleEngagement, { passive: true });
    return () => {
      window.clearTimeout(dwellTimer);
      window.removeEventListener('scroll', handleEngagement);
    };
  }, [currentRoute, cms.announcements, rsvpEvent, activeAnnouncementId]);

  const navigate = (route: PageRoute) => {
    setCurrentRoute(route);
    const nextHash = route === 'home' ? '#/' : `#/${route}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteAnnouncement = (id: string) => {
    deleteAnnouncement(id);
    if (activeAnnouncementId === id) {
      setActiveAnnouncementId(null);
    }
  };

  const featuredAnnouncement =
    cms.announcements.find((a) => a.pinned) ?? cms.announcements[0];

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1E293B]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#7A1C24] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar
        currentRoute={currentRoute}
        onNavigate={navigate}
        featuredAnnouncement={featuredAnnouncement}
        onOpenAnnouncement={(item) => setActiveAnnouncementId(item.id)}
      />

      <main id="main-content" className="flex-1">
        {currentRoute === 'home' && (
          <HomePage
            announcements={cms.announcements}
            heroSlides={cms.heroSlides}
            newsPosts={cms.newsPosts}
            galleryItems={cms.galleryItems}
            events={cms.events}
            achievements={cms.achievements}
            onNavigate={navigate}
            onOpenRsvp={(evt) => setRsvpEvent(evt)}
            onOpenAnnouncement={(item) => setActiveAnnouncementId(item.id)}
          />
        )}
        {currentRoute === 'about' && <AboutPage onNavigate={navigate} />}
        {currentRoute === 'academics' && <AcademicsPage onNavigate={navigate} />}
        {currentRoute === 'events' && (
          <EventsPage
            events={cms.events}
            achievements={cms.achievements}
            onNavigate={navigate}
            onOpenRsvp={(evt) => setRsvpEvent(evt)}
          />
        )}
        {currentRoute === 'admissions' && <AdmissionsPage onNavigate={navigate} />}
        {currentRoute === 'news' && (
          <NewsPage posts={cms.newsPosts} onNavigate={navigate} />
        )}
        {currentRoute === 'campus-life' && (
          <CampusLifePage galleryItems={cms.galleryItems} onNavigate={navigate} />
        )}
        {currentRoute === 'gallery' && (
          <GalleryPage items={cms.galleryItems} onNavigate={navigate} />
        )}
        {currentRoute === 'announcements' && (
          <AnnouncementsPage
            announcements={cms.announcements}
            onAddAnnouncement={addAnnouncement}
            onTogglePin={togglePinAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            onOpenModal={(item) => setActiveAnnouncementId(item.id)}
            onNavigate={navigate}
          />
        )}
        {currentRoute === 'contact' && <ContactPage onNavigate={navigate} />}
        {currentRoute === 'admin' && (
          <AdminCmsPage
            cms={cms}
            onNavigate={navigate}
            onAddNewsPost={addNewsPost}
            onUpdateNewsPost={updateNewsPost}
            onDeleteNewsPost={deleteNewsPost}
            onAddAnnouncement={addAnnouncement}
            onUpdateAnnouncement={updateAnnouncement}
            onTogglePinAnnouncement={togglePinAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            onAddEvent={addEvent}
            onDeleteEvent={deleteEvent}
            onAddAchievement={addAchievement}
            onDeleteAchievement={deleteAchievement}
            onAddHeroSlide={addHeroSlide}
            onUpdateHeroSlide={updateHeroSlide}
            onDeleteHeroSlide={deleteHeroSlide}
            onAddGalleryItem={addGalleryItem}
            onDeleteGalleryItem={deleteGalleryItem}
            onDeleteNewsletterSubscriber={deleteNewsletterSubscriber}
            onExportSubscribersCsv={exportSubscribersCsv}
            onUpdatePageSeo={updatePageSeo}
            onExportStaticJson={exportStaticBundleJson}
            onExportSitemapXml={exportSitemapXml}
            onImportStaticJson={importStaticBundleJson}
            onResetAll={resetAllToDefaults}
          />
        )}
      </main>

      {currentRoute !== 'admin' && (
        <Footer onNavigate={navigate} onSubscribeNewsletter={addNewsletterSubscriber} />
      )}

      <EventRsvpModal event={rsvpEvent} onClose={() => setRsvpEvent(null)} />

      <AnnouncementModal
        announcements={cms.announcements}
        activeId={activeAnnouncementId}
        onSelectId={(id) => setActiveAnnouncementId(id)}
        onClose={() => setActiveAnnouncementId(null)}
        onNavigate={navigate}
      />

      <WhatsAppFloatingButton />
    </div>
  );
}
