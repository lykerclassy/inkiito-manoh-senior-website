import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileCode2,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Newspaper,
  Pin,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import { MEDIA_PRESETS, SCHOOL_LOGO_PATH, resolveNewsImage } from '../data/schoolData';
import { useAdminAuth } from '../hooks/useAdminAuth';
import type {
  AchievementItem,
  AnnouncementKind,
  CampusGalleryItem,
  HeroSlide,
  MediaPresetKey,
  NewsletterSubscriberRole,
  PageRoute,
  PageSEOConfig,
  SchoolAnnouncement,
  SchoolCmsState,
  SchoolEvent,
  SchoolNewsPost,
} from '../types/school';
import { AdminAuthGate } from '../components/AdminAuthGate';
import {
  AdminDashboardOverview,
  type DashboardTabId,
} from '../components/AdminDashboardOverview';
import { AdminSecurityPanel } from '../components/AdminSecurityPanel';
import { ImageWithFallback } from '../components/ImageWithFallback';

type AdminTab = DashboardTabId;

interface AdminCmsPageProps {
  cms: SchoolCmsState;
  onNavigate: (route: PageRoute) => void;
  onAddNewsPost: (post: SchoolNewsPost) => void;
  onUpdateNewsPost: (post: SchoolNewsPost) => void;
  onDeleteNewsPost: (id: string) => void;
  onAddAnnouncement: (item: SchoolAnnouncement) => void;
  onUpdateAnnouncement: (item: SchoolAnnouncement) => void;
  onTogglePinAnnouncement: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
  onAddEvent: (evt: SchoolEvent) => void;
  onDeleteEvent: (id: string) => void;
  onAddAchievement: (ach: AchievementItem) => void;
  onDeleteAchievement: (id: string) => void;
  onAddHeroSlide: (slide: HeroSlide) => void;
  onUpdateHeroSlide: (slide: HeroSlide) => void;
  onDeleteHeroSlide: (id: string) => void;
  onAddGalleryItem: (item: CampusGalleryItem) => void;
  onDeleteGalleryItem: (id: string) => void;
  onDeleteNewsletterSubscriber: (id: string) => void;
  onExportSubscribersCsv: () => void;
  onUpdatePageSeo: (route: PageRoute, config: PageSEOConfig) => void;
  onExportStaticJson: () => void;
  onExportSitemapXml: () => void;
  onImportStaticJson: (jsonText: string) => { ok: boolean; error?: string };
  onResetAll: () => void;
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
  { route: 'admin', label: 'Admin Content CMS (/admin)' },
];

const NEWS_IMAGE_KEYS: ('stem' | 'cultural' | 'athletics' | 'campus')[] = [
  'stem',
  'cultural',
  'athletics',
  'campus',
];

const ALL_MEDIA_KEYS = Object.keys(MEDIA_PRESETS) as MediaPresetKey[];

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

function readUploadedImage(
  file: File,
  onSuccess: (dataUrl: string) => void,
  onError: (msg: string) => void
) {
  if (!file.type.startsWith('image/')) {
    onError('Please choose a valid image file (JPG, PNG, or WebP).');
    return;
  }
  if (file.size > 1_200_000) {
    onError('Please select an image smaller than 1.2 MB to keep static browser storage fast.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onSuccess(reader.result);
    } else {
      onError('Unable to read the selected image.');
    }
  };
  reader.onerror = () => onError('Failed to load the selected image file.');
  reader.readAsDataURL(file);
}

export function AdminCmsPage({
  cms,
  onNavigate,
  onAddNewsPost,
  onUpdateNewsPost,
  onDeleteNewsPost,
  onAddAnnouncement,
  onUpdateAnnouncement,
  onTogglePinAnnouncement,
  onDeleteAnnouncement,
  onAddEvent,
  onDeleteEvent,
  onAddAchievement,
  onDeleteAchievement,
  onAddHeroSlide,
  onUpdateHeroSlide,
  onDeleteHeroSlide,
  onAddGalleryItem,
  onDeleteGalleryItem,
  onDeleteNewsletterSubscriber,
  onExportSubscribersCsv,
  onUpdatePageSeo,
  onExportStaticJson,
  onExportSitemapXml,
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

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [subscriberSearch, setSubscriberSearch] = useState('');
  const [subscriberRoleFilter, setSubscriberRoleFilter] = useState<'All' | NewsletterSubscriberRole>(
    'All'
  );

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  const notifySuccess = (msg: string, auditInfo?: { action: string; section: string }) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    if (auditInfo && isAdmin) {
      void recordAuditLog(auditInfo.action, auditInfo.section, msg);
    }
  };

  const notifyError = (msg: string) => {
    setStatusMessage(null);
    setErrorMessage(msg);
  };

  // ==================== 1. NEWS & SEO ARTICLES STATE ====================
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState<SchoolNewsPost['category']>('Student Life');
  const [newsAuthor, setNewsAuthor] = useState('Inkiito Manoh Editorial Desk');
  const [newsAuthorRole, setNewsAuthorRole] = useState('School Communications');
  const [newsIsoDate, setNewsIsoDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newsReadTime, setNewsReadTime] = useState('4 min read');
  const [newsExcerpt, setNewsExcerpt] = useState('');
  const [newsBodyText, setNewsBodyText] = useState('');
  const [newsImageKey, setNewsImageKey] = useState<SchoolNewsPost['imageKey']>('campus');
  const [newsCustomImage, setNewsCustomImage] = useState('');
  const [newsImageAlt, setNewsImageAlt] = useState('');
  const [newsSeoKeywords, setNewsSeoKeywords] = useState('');
  const [newsFeatured, setNewsFeatured] = useState(false);

  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNewsTitle('');
    setNewsCategory('Student Life');
    setNewsAuthor('Inkiito Manoh Editorial Desk');
    setNewsAuthorRole('School Communications');
    setNewsIsoDate(new Date().toISOString().split('T')[0]);
    setNewsReadTime('4 min read');
    setNewsExcerpt('');
    setNewsBodyText('');
    setNewsImageKey('campus');
    setNewsCustomImage('');
    setNewsImageAlt('');
    setNewsSeoKeywords('');
    setNewsFeatured(false);
  };

  const startEditNews = (post: SchoolNewsPost) => {
    setEditingNewsId(post.id);
    setNewsTitle(post.title);
    setNewsCategory(post.category);
    setNewsAuthor(post.author);
    setNewsAuthorRole(post.authorRole);
    setNewsIsoDate(post.isoDate);
    setNewsReadTime(post.readTime);
    setNewsExcerpt(post.excerpt);
    setNewsBodyText(post.body.join('\n\n'));
    setNewsImageKey(post.imageKey);
    setNewsCustomImage(post.customImage ?? '');
    setNewsImageAlt(post.imageAlt);
    setNewsSeoKeywords(post.seoKeywords ?? '');
    setNewsFeatured(Boolean(post.featured));
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleNewsSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsExcerpt.trim() || !newsBodyText.trim()) {
      notifyError('Please fill in the article headline, summary excerpt, and full article body.');
      return;
    }

    const paragraphs = newsBodyText
      .split(/\n\s*\n|\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paragraphs.length === 0) {
      notifyError('Please enter at least one paragraph for the article.');
      return;
    }

    const payload: SchoolNewsPost = {
      id: editingNewsId ?? `news-cms-${Date.now()}`,
      title: newsTitle.trim(),
      category: newsCategory,
      publishedDate: formatKenyanDate(newsIsoDate),
      isoDate: newsIsoDate || new Date().toISOString().split('T')[0],
      readTime: newsReadTime.trim() || '3 min read',
      author: newsAuthor.trim() || 'Inkiito Manoh Editorial Desk',
      authorRole: newsAuthorRole.trim() || 'School Communications',
      excerpt: newsExcerpt.trim(),
      body: paragraphs,
      imageKey: newsImageKey,
      customImage: newsCustomImage.trim() || undefined,
      imageAlt: newsImageAlt.trim() || MEDIA_PRESETS[newsImageKey].defaultAlt,
      seoKeywords: newsSeoKeywords.trim() || undefined,
      featured: newsFeatured,
    };

    if (editingNewsId) {
      onUpdateNewsPost(payload);
      notifySuccess(`Updated news article “${payload.title}”.`, {
        action: 'Updated News Article',
        section: 'News & SEO',
      });
    } else {
      onAddNewsPost(payload);
      notifySuccess(`Published news article “${payload.title}” directly to the static news feed.`, {
        action: 'Published News Article',
        section: 'News & SEO',
      });
    }
    resetNewsForm();
  };

  // ==================== 2. ANNOUNCEMENTS STATE ====================
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);
  const [annKind, setAnnKind] = useState<AnnouncementKind>('Announcement');
  const [annTitle, setAnnTitle] = useState('');
  const [annAudience, setAnnAudience] = useState('All School Community');
  const [annEffectiveDate, setAnnEffectiveDate] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPosterImage, setAnnPosterImage] = useState('');
  const [annPosterAlt, setAnnPosterAlt] = useState('');
  const [annCtaLabel, setAnnCtaLabel] = useState('');
  const [annTargetRoute, setAnnTargetRoute] = useState<PageRoute>('admissions');
  const [annPinned, setAnnPinned] = useState(true);

  const resetAnnForm = () => {
    setEditingAnnId(null);
    setAnnKind('Announcement');
    setAnnTitle('');
    setAnnAudience('All School Community');
    setAnnEffectiveDate('');
    setAnnBody('');
    setAnnPosterImage('');
    setAnnPosterAlt('');
    setAnnCtaLabel('');
    setAnnTargetRoute('admissions');
    setAnnPinned(true);
  };

  const startEditAnnouncement = (item: SchoolAnnouncement) => {
    setEditingAnnId(item.id);
    setAnnKind(item.kind);
    setAnnTitle(item.title);
    setAnnAudience(item.audience);
    setAnnEffectiveDate(item.effectiveDate);
    setAnnBody(item.body);
    setAnnPosterImage(item.posterImage ?? '');
    setAnnPosterAlt(item.posterAlt ?? '');
    setAnnCtaLabel(item.ctaLabel ?? '');
    setAnnTargetRoute(item.targetRoute ?? 'admissions');
    setAnnPinned(Boolean(item.pinned));
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleAnnouncementSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!annTitle.trim() || !annEffectiveDate.trim() || !annBody.trim()) {
      notifyError('Please provide a notice headline, effective date/deadline, and description.');
      return;
    }

    const cleanPoster = annPosterImage.trim();

    const payload: SchoolAnnouncement = {
      id: editingAnnId ?? `ann-cms-${Date.now()}`,
      kind: annKind,
      title: annTitle.trim(),
      audience: annAudience.trim() || 'All School Community',
      publishedDate: formatKenyanDate(),
      effectiveDate: annEffectiveDate.trim(),
      body: annBody.trim(),
      posterImage: cleanPoster || undefined,
      posterAlt: cleanPoster
        ? annPosterAlt.trim() || `${annTitle.trim()} — Inkiito Manoh Senior School poster`
        : undefined,
      ctaLabel: annCtaLabel.trim() || undefined,
      targetRoute: annCtaLabel.trim() ? annTargetRoute : undefined,
      pinned: annPinned,
      isCustom: true,
    };

    if (editingAnnId) {
      onUpdateAnnouncement(payload);
      notifySuccess(`Updated notice “${payload.title}”.`, {
        action: 'Updated Notice',
        section: 'Notices & Adverts',
      });
    } else {
      onAddAnnouncement(payload);
      notifySuccess(`Published notice “${payload.title}” to Homepage Slider & Notices Board.`, {
        action: 'Published Notice',
        section: 'Notices & Adverts',
      });
    }
    resetAnnForm();
  };

  // ==================== 3. EVENTS & ACHIEVEMENTS STATE ====================
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState<SchoolEvent['category']>('Academic');
  const [evtDate, setEvtDate] = useState('');
  const [evtIsoDate, setEvtIsoDate] = useState('2027-03-14');
  const [evtTime, setEvtTime] = useState('9:00 AM – 3:00 PM');
  const [evtVenue, setEvtVenue] = useState('Main Quadrangle');
  const [evtAudience, setEvtAudience] = useState('Students, Parents & Community');
  const [evtDescription, setEvtDescription] = useState('');
  const [evtRsvp, setEvtRsvp] = useState(true);

  const handleEventSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!evtTitle.trim() || !evtDate.trim() || !evtDescription.trim()) {
      notifyError('Please provide the event title, display date, and description.');
      return;
    }
    onAddEvent({
      id: `evt-cms-${Date.now()}`,
      title: evtTitle.trim(),
      category: evtCategory,
      date: evtDate.trim(),
      isoDate: evtIsoDate || '2027-03-14',
      time: evtTime.trim() || '9:00 AM – 3:00 PM',
      venue: evtVenue.trim() || 'Main Quadrangle',
      audience: evtAudience.trim() || 'School Community',
      description: evtDescription.trim(),
      rsvpAvailable: evtRsvp,
    });
    notifySuccess(`Added event “${evtTitle.trim()}” to the school calendar.`, {
      action: 'Added School Event',
      section: 'Events & Honours',
    });
    setEvtTitle('');
    setEvtDate('');
    setEvtDescription('');
  };

  const [achTitle, setAchTitle] = useState('');
  const [achCategory, setAchCategory] =
    useState<AchievementItem['category']>('Academics & STEM');
  const [achYear, setAchYear] = useState('2026');
  const [achLevel, setAchLevel] = useState('County / Regional Honours');
  const [achDescription, setAchDescription] = useState('');
  const [achOutcome, setAchOutcome] = useState('');
  const [achMediaKey, setAchMediaKey] = useState<MediaPresetKey>('stem');
  const [achCustomImage, setAchCustomImage] = useState('');

  const handleAchievementSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!achTitle.trim() || !achDescription.trim() || !achOutcome.trim()) {
      notifyError('Please fill in the achievement title, description, and verified outcome.');
      return;
    }
    const chosenImage = achCustomImage.trim() || MEDIA_PRESETS[achMediaKey].image;
    onAddAchievement({
      id: `ach-cms-${Date.now()}`,
      title: achTitle.trim(),
      category: achCategory,
      year: achYear.trim() || '2026',
      level: achLevel.trim() || 'Regional Honours',
      description: achDescription.trim(),
      outcome: achOutcome.trim(),
      image: chosenImage,
      imageAlt: `${achTitle.trim()} at Inkiito Manoh Senior School`,
    });
    notifySuccess(`Added achievement “${achTitle.trim()}” to the Honour Roll.`, {
      action: 'Added Achievement',
      section: 'Events & Honours',
    });
    setAchTitle('');
    setAchDescription('');
    setAchOutcome('');
    setAchCustomImage('');
  };

  // ==================== 4. HERO SLIDER STATE ====================
  const [editingHeroId, setEditingHeroId] = useState<string | null>(null);
  const [heroKind, setHeroKind] = useState<HeroSlide['kind']>('achievement');
  const [heroKicker, setHeroKicker] = useState('');
  const [heroDateOrYear, setHeroDateOrYear] = useState('');
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSummary, setHeroSummary] = useState('');
  const [heroMetricOrVenue, setHeroMetricOrVenue] = useState('');
  const [heroTabLabel, setHeroTabLabel] = useState('');
  const [heroCtaLabel, setHeroCtaLabel] = useState('Learn More');
  const [heroTargetRoute, setHeroTargetRoute] = useState<PageRoute>('events');
  const [heroMediaKey, setHeroMediaKey] = useState<MediaPresetKey>('stem');
  const [heroCustomImage, setHeroCustomImage] = useState('');

  const resetHeroForm = () => {
    setEditingHeroId(null);
    setHeroKind('achievement');
    setHeroKicker('');
    setHeroDateOrYear('');
    setHeroTitle('');
    setHeroSummary('');
    setHeroMetricOrVenue('');
    setHeroTabLabel('');
    setHeroCtaLabel('Learn More');
    setHeroTargetRoute('events');
    setHeroMediaKey('stem');
    setHeroCustomImage('');
  };

  const startEditHero = (slide: HeroSlide) => {
    setEditingHeroId(slide.id);
    setHeroKind(slide.kind);
    setHeroKicker(slide.kicker);
    setHeroDateOrYear(slide.dateOrYear);
    setHeroTitle(slide.title);
    setHeroSummary(slide.summary);
    setHeroMetricOrVenue(slide.metricOrVenue);
    setHeroTabLabel(slide.tabLabel);
    setHeroCtaLabel(slide.ctaLabel);
    setHeroTargetRoute(slide.targetRoute);
    const matchedPreset = ALL_MEDIA_KEYS.find(
      (k) => MEDIA_PRESETS[k].image === slide.image
    );
    if (matchedPreset) {
      setHeroMediaKey(matchedPreset);
      setHeroCustomImage('');
    } else {
      setHeroCustomImage(slide.image);
    }
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleHeroSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!heroTitle.trim() || !heroSummary.trim() || !heroKicker.trim()) {
      notifyError('Please provide the slide kicker, headline, and summary.');
      return;
    }

    const img = heroCustomImage.trim() || MEDIA_PRESETS[heroMediaKey].image;
    const alt =
      MEDIA_PRESETS[heroMediaKey].defaultAlt || `${heroTitle.trim()} — Inkiito Manoh Senior School`;

    const payload: HeroSlide = {
      id: editingHeroId ?? `slide-cms-${Date.now()}`,
      kind: heroKind,
      kicker: heroKicker.trim(),
      dateOrYear: heroDateOrYear.trim() || '2026 / 2027',
      title: heroTitle.trim(),
      summary: heroSummary.trim(),
      metricOrVenue: heroMetricOrVenue.trim() || 'Inkiito Manoh Campus',
      image: img,
      imageAlt: alt,
      ctaLabel: heroCtaLabel.trim() || 'Explore Details',
      targetRoute: heroTargetRoute,
      tabLabel:
        heroTabLabel.trim() ||
        `${String(cms.heroSlides.length + 1).padStart(2, '0')} · ${heroTitle.trim().slice(0, 18)}`,
    };

    if (editingHeroId) {
      onUpdateHeroSlide(payload);
      notifySuccess(`Updated Hero Slide “${payload.title}”.`, {
        action: 'Updated Hero Slide',
        section: 'Hero Slider',
      });
    } else {
      onAddHeroSlide(payload);
      notifySuccess(`Added Hero Slide “${payload.title}” to the homepage showcase.`, {
        action: 'Added Hero Slide',
        section: 'Hero Slider',
      });
    }
    resetHeroForm();
  };

  // ==================== 5. CAMPUS GALLERY STATE ====================
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] =
    useState<CampusGalleryItem['category']>('School Facilities');
  const [galLocation, setGalLocation] = useState('Main Campus');
  const [galCaption, setGalCaption] = useState('');
  const [galMediaKey, setGalMediaKey] = useState<MediaPresetKey>('library');
  const [galCustomImage, setGalCustomImage] = useState('');

  const handleGallerySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!galTitle.trim() || !galCaption.trim()) {
      notifyError('Please enter a photograph title and descriptive caption.');
      return;
    }
    const img = galCustomImage.trim() || MEDIA_PRESETS[galMediaKey].image;
    onAddGalleryItem({
      id: `gal-cms-${Date.now()}`,
      title: galTitle.trim(),
      category: galCategory,
      location: galLocation.trim() || 'Main Campus',
      caption: galCaption.trim(),
      image: img,
      imageAlt: `${galTitle.trim()} at Inkiito Manoh Senior School`,
    });
    notifySuccess(`Added photograph “${galTitle.trim()}” to Campus Life & Photo Gallery.`, {
      action: 'Added Gallery Photo',
      section: 'Photo Gallery',
    });
    setGalTitle('');
    setGalCaption('');
    setGalCustomImage('');
  };

  // ==================== 6. SEO METADATA EDITOR STATE ====================
  const [selectedSeoRoute, setSelectedSeoRoute] = useState<PageRoute>('home');
  const activeSeo = cms.seoByRoute[selectedSeoRoute];
  const [seoTitleInput, setSeoTitleInput] = useState(activeSeo.title);
  const [seoDescInput, setSeoDescInput] = useState(activeSeo.description);

  const handleSelectSeoRoute = (route: PageRoute) => {
    setSelectedSeoRoute(route);
    const next = cms.seoByRoute[route];
    setSeoTitleInput(next.title);
    setSeoDescInput(next.description);
  };

  const handleSaveSeo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!seoTitleInput.trim() || !seoDescInput.trim()) {
      notifyError('Both SEO Title and Meta Description are required.');
      return;
    }
    onUpdatePageSeo(selectedSeoRoute, {
      ...cms.seoByRoute[selectedSeoRoute],
      title: seoTitleInput.trim(),
      description: seoDescInput.trim(),
    });
    notifySuccess(
      `Saved SEO metadata for "${ROUTE_LABELS.find((r) => r.route === selectedSeoRoute)?.label}".`,
      {
        action: 'Updated Page SEO',
        section: 'SEO & Export',
      }
    );
  };

  const handleBundleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = onImportStaticJson(reader.result);
        if (res.ok) {
          notifySuccess('Imported static CMS bundle successfully.', {
            action: 'Imported CMS Bundle',
            section: 'SEO & Export',
          });
        } else {
          notifyError(res.error ?? 'Failed to import static bundle.');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const formattedLastSaved = (() => {
    try {
      return new Intl.DateTimeFormat('en-KE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(cms.lastUpdated));
    } catch {
      return 'Recently saved';
    }
  })();

  const filteredSubscribers = cms.newsletterSubscribers.filter((sub) => {
    const matchesRole =
      subscriberRoleFilter === 'All' || sub.role === subscriberRoleFilter;
    const query = subscriberSearch.trim().toLowerCase();
    const matchesQuery =
      !query ||
      sub.email.toLowerCase().includes(query) ||
      sub.role.toLowerCase().includes(query);
    return matchesRole && matchesQuery;
  });

  const handleCopySubscriberEmails = async () => {
    if (filteredSubscribers.length === 0) {
      notifyError('No subscriber emails available to copy.');
      return;
    }
    const emailList = filteredSubscribers.map((sub) => sub.email).join(', ');
    try {
      await navigator.clipboard.writeText(emailList);
      notifySuccess(
        `Copied ${filteredSubscribers.length} subscriber email${filteredSubscribers.length === 1 ? '' : 's'} to clipboard.`
      );
    } catch {
      notifyError('Clipboard access unavailable in this browser. Use "Export Subscribers CSV" instead.');
    }
  };

  const handleSyncSubscribersToCloud = async () => {
    if (cms.newsletterSubscribers.length === 0) {
      notifyError('No local newsletter subscribers to sync yet.');
      return;
    }
    setIsSyncingCloud(true);
    try {
      const res = await syncSubscribersToCloud(cms.newsletterSubscribers);
      if (res.syncedCount === 0) {
        notifySuccess('All captured newsletter subscribers are already backed up in Firestore.');
      } else {
        notifySuccess(
          `Synced ${res.syncedCount} new newsletter subscriber${res.syncedCount === 1 ? '' : 's'} to Firestore.`
        );
      }
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Cloud subscriber sync failed.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const navGroups: {
    heading: string;
    items: { id: AdminTab; label: string; count?: number; icon: typeof Newspaper }[];
  }[] = [
    {
      heading: 'Console',
      items: [{ id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard }],
    },
    {
      heading: 'Content Modules',
      items: [
        { id: 'news', label: 'News & SEO Articles', count: cms.newsPosts.length, icon: Newspaper },
        {
          id: 'announcements',
          label: 'Notices & Adverts',
          count: cms.announcements.length,
          icon: Megaphone,
        },
        {
          id: 'events',
          label: 'Events & Honours',
          count: cms.events.length + cms.achievements.length,
          icon: Trophy,
        },
        { id: 'hero', label: 'Hero Slider', count: cms.heroSlides.length, icon: Layers },
        { id: 'gallery', label: 'Photo Gallery', count: cms.galleryItems.length, icon: ImageIcon },
      ],
    },
    {
      heading: 'Audience & Security',
      items: [
        {
          id: 'subscribers',
          label: 'Newsletter Emails',
          count: cms.newsletterSubscribers.length,
          icon: Mail,
        },
        { id: 'seo', label: 'SEO & Static Export', icon: Globe },
        { id: 'security', label: 'Team & Security', icon: ShieldCheck },
      ],
    },
  ];

  const allTabItems = navGroups.flatMap((g) => g.items);
  const currentTabMeta = allTabItems.find((t) => t.id === activeTab) ?? allTabItems[0];

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    setStatusMessage(null);
    setErrorMessage(null);
  };

  // Enforce Firebase Authentication + verified Admin RBAC before rendering CMS workspace
  if (!authReady || roleChecking || !user || !isAdmin) {
    return (
      <AdminAuthGate
        user={user}
        authReady={authReady}
        roleChecking={roleChecking}
        authLoading={authLoading}
        authError={authError}
        onSignIn={signInWithGoogle}
        onSignOut={signOutAdmin}
        onNavigate={onNavigate}
      />
    );
  }

  const adminDisplayName = user.displayName?.trim() || 'School Administrator';
  const adminRoleLabel = adminRole === 'super_admin' ? 'Super Administrator' : 'CMS Editor';

  return (
    <div className="min-h-[calc(100vh-110px)] bg-[#F8FAFC]">
      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        {/* Desktop Persistent Left Sidebar */}
        <aside
          aria-label="CMS Dashboard navigation"
          className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-[#132D54] bg-[#0B1F3A] text-white"
        >
          <div>
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
              <ImageWithFallback
                src={SCHOOL_LOGO_PATH}
                alt="Inkiito Manoh crest"
                className="h-10 w-10 shrink-0 rounded-full border border-white/20 bg-white object-contain p-0.5"
              />
              <div className="min-w-0">
                <p className="truncate font-serif text-sm font-bold text-white">CMS Console</p>
                <p className="truncate text-xs text-slate-300">{adminRoleLabel}</p>
              </div>
            </div>

            <nav className="space-y-6 px-3 py-5">
              {navGroups.map((group) => (
                <div key={group.heading}>
                  <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    {group.heading}
                  </p>
                  <div className="mt-2 space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectTab(item.id)}
                          aria-current={active ? 'page' : undefined}
                          className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-xs font-medium transition-colors ${
                            active
                              ? 'bg-[#7A1C24] text-white'
                              : 'text-slate-200 hover:bg-[#132D54] hover:text-white'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {typeof item.count === 'number' && (
                            <span
                              className={`font-mono text-xs tabular-nums ${
                                active ? 'text-white/90' : 'text-slate-400'
                              }`}
                            >
                              {item.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>

          {/* Authenticated Admin Footer Card */}
          <div className="border-t border-white/10 p-4">
            <div className="flex items-center gap-3">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={adminDisplayName}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 shrink-0 rounded-full border border-white/20 object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A1C24] font-serif text-sm font-bold text-white">
                  {adminDisplayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{adminDisplayName}</p>
                <p className="truncate text-[11px] text-slate-300">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={signOutAdmin}
              className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7A1C24] hover:border-[#7A1C24]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Slide-Over Sidebar Drawer */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="CMS Dashboard mobile navigation"
          >
            <div
              className="fixed inset-0 bg-[#0B1F3A]/60 backdrop-blur-[1px]"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative flex w-72 max-w-[85vw] flex-col justify-between bg-[#0B1F3A] text-white shadow-xl">
              <div className="overflow-y-auto">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ImageWithFallback
                      src={SCHOOL_LOGO_PATH}
                      alt="Inkiito Manoh crest"
                      className="h-9 w-9 shrink-0 rounded-full bg-white object-contain p-0.5"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-serif text-sm font-bold text-white">
                        CMS Console
                      </p>
                      <p className="truncate text-[11px] text-slate-300">{adminRoleLabel}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close dashboard navigation"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/15 text-white hover:bg-white/10"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <nav className="space-y-5 px-3 py-4">
                  {navGroups.map((group) => (
                    <div key={group.heading}>
                      <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                        {group.heading}
                      </p>
                      <div className="mt-1.5 space-y-1">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const active = activeTab === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectTab(item.id)}
                              className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                                active
                                  ? 'bg-[#7A1C24] text-white'
                                  : 'text-slate-200 hover:bg-[#132D54]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span className="truncate">{item.label}</span>
                              </span>
                              {typeof item.count === 'number' && (
                                <span className="font-mono text-xs tabular-nums text-slate-300">
                                  {item.count}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </nav>
              </div>

              <div className="border-t border-white/10 p-4">
                <p className="truncate text-xs font-semibold text-white">{adminDisplayName}</p>
                <p className="truncate text-[11px] text-slate-300">{user.email}</p>
                <button
                  type="button"
                  onClick={signOutAdmin}
                  className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7A1C24] px-4 py-2 text-xs font-semibold text-white"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Responsive Dashboard Workspace */}
        <div className="min-w-0 flex-1 flex flex-col">
          {/* Top Dashboard Bar */}
          <div className="border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open dashboard menu"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-[#F8FAFC] text-[#0B1F3A] hover:bg-slate-100 lg:hidden"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>

                <nav aria-label="Dashboard breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
                  <button
                    type="button"
                    onClick={() => handleSelectTab('overview')}
                    className="font-medium text-slate-500 hover:text-[#0B1F3A] whitespace-nowrap"
                  >
                    CMS Admin
                  </button>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="truncate font-serif font-bold text-[#0B1F3A]">
                    {currentTabMeta.label}
                  </span>
                </nav>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
                <span className="hidden text-xs text-slate-500 tabular-nums xl:inline">
                  Saved {formattedLastSaved}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Public Site</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportStaticJson();
                    notifySuccess('Downloaded static CMS content JSON bundle.', {
                      action: 'Exported Static JSON',
                      section: 'SEO & Export',
                    });
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Export JSON</span>
                  <span className="sm:hidden">JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportSitemapXml();
                    notifySuccess('Downloaded updated sitemap.xml for search engines.', {
                      action: 'Generated sitemap.xml',
                      section: 'SEO & Export',
                    });
                  }}
                  className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#7A1C24] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E131A]"
                >
                  <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>sitemap.xml</span>
                </button>
              </div>
            </div>
          </div>

          {/* Workspace Body */}
          <div className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {/* Feedback Banners */}
            {statusMessage && (
              <div
                role="status"
                aria-live="polite"
                className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 text-sm text-[#0B1F3A]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />
                  <p className="font-medium">{statusMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusMessage(null)}
                  className="shrink-0 text-xs font-semibold text-slate-500 hover:text-[#0B1F3A]"
                >
                  Dismiss
                </button>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-[#7A1C24]/40 bg-[#FFF5F5] p-4 text-sm text-[#7A1C24]"
              >
                <p className="font-medium">{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="shrink-0 text-xs font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* ================= TAB 0: DASHBOARD OVERVIEW ================= */}
            {activeTab === 'overview' && (
              <AdminDashboardOverview
                cms={cms}
                adminDisplayName={adminDisplayName}
                adminEmail={user.email ?? ''}
                adminRoleLabel={adminRoleLabel}
                auditLogs={auditLogs}
                cloudSubscriberCount={cloudSubscribers.length}
                isSyncingCloud={isSyncingCloud}
                onSelectTab={handleSelectTab}
                onSelectSeoRouteForEdit={(route) => {
                  handleSelectSeoRoute(route);
                  handleSelectTab('seo');
                }}
                onNavigate={onNavigate}
                onSyncSubscribersToCloud={handleSyncSubscribersToCloud}
                onExportStaticJson={() => {
                  onExportStaticJson();
                  notifySuccess('Downloaded static CMS content JSON bundle.', {
                    action: 'Exported Static JSON',
                    section: 'SEO & Export',
                  });
                }}
                onExportSitemapXml={() => {
                  onExportSitemapXml();
                  notifySuccess('Downloaded updated sitemap.xml for search engines.', {
                    action: 'Generated sitemap.xml',
                    section: 'SEO & Export',
                  });
                }}
              />
            )}

            {/* ================= TAB 8: TEAM & SECURITY ================= */}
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
                onSyncSubscribersToCloud={handleSyncSubscribersToCloud}
                onAuthorizeAdmin={authorizeAdminUid}
                onRevokeAdmin={revokeAdminUid}
                onSignOut={signOutAdmin}
                onNotifySuccess={(msg) => notifySuccess(msg)}
                onNotifyError={notifyError}
              />
            )}

          {/* ================= TAB 1: NEWS & SEO ARTICLES ================= */}
          {activeTab === 'news' && (
            <div className="mt-8 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                        {editingNewsId ? 'Editing News Article' : 'Publish SEO Article'}
                      </p>
                      <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B1F3A]">
                        {editingNewsId ? 'Update School Dispatch' : 'Add School News / Blog Post'}
                      </h2>
                    </div>
                    {editingNewsId && (
                      <button
                        type="button"
                        onClick={resetNewsForm}
                        className="text-xs font-semibold text-[#7A1C24] underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleNewsSubmit} className="mt-6 space-y-4" noValidate>
                    <div>
                      <label htmlFor="cms-news-title" className="block text-sm font-medium text-[#0B1F3A]">
                        Article Headline *
                      </label>
                      <input
                        id="cms-news-title"
                        type="text"
                        required
                        value={newsTitle}
                        onChange={(e) => setNewsTitle(e.target.value)}
                        placeholder="e.g. Form 3 Biology Fieldwork at Amboseli Conservation Corridor"
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-news-cat" className="block text-sm font-medium text-[#0B1F3A]">
                          Category
                        </label>
                        <select
                          id="cms-news-cat"
                          value={newsCategory}
                          onChange={(e) =>
                            setNewsCategory(e.target.value as SchoolNewsPost['category'])
                          }
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          <option value="Student Life">Student Life</option>
                          <option value="Staff Achievements">Staff Achievements</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="cms-news-date" className="block text-sm font-medium text-[#0B1F3A]">
                          Publish Date
                        </label>
                        <input
                          id="cms-news-date"
                          type="date"
                          value={newsIsoDate}
                          onChange={(e) => setNewsIsoDate(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A] tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="cms-news-author" className="block text-sm font-medium text-[#0B1F3A]">
                          Author
                        </label>
                        <input
                          id="cms-news-author"
                          type="text"
                          value={newsAuthor}
                          onChange={(e) => setNewsAuthor(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>
                      <div>
                        <label htmlFor="cms-news-role" className="block text-sm font-medium text-[#0B1F3A]">
                          Author Role
                        </label>
                        <input
                          id="cms-news-role"
                          type="text"
                          value={newsAuthorRole}
                          onChange={(e) => setNewsAuthorRole(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>
                      <div>
                        <label htmlFor="cms-news-read" className="block text-sm font-medium text-[#0B1F3A]">
                          Read Time
                        </label>
                        <input
                          id="cms-news-read"
                          type="text"
                          value={newsReadTime}
                          onChange={(e) => setNewsReadTime(e.target.value)}
                          placeholder="4 min read"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cms-news-excerpt" className="block text-sm font-medium text-[#0B1F3A]">
                        SEO Summary Excerpt *
                      </label>
                      <textarea
                        id="cms-news-excerpt"
                        rows={2}
                        required
                        value={newsExcerpt}
                        onChange={(e) => setNewsExcerpt(e.target.value)}
                        placeholder="Concise 1–2 sentence overview displayed on the homepage and search cards..."
                        className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div>
                      <label htmlFor="cms-news-body" className="block text-sm font-medium text-[#0B1F3A]">
                        Full Article Paragraphs *
                      </label>
                      <textarea
                        id="cms-news-body"
                        rows={5}
                        required
                        value={newsBodyText}
                        onChange={(e) => setNewsBodyText(e.target.value)}
                        placeholder="Separate paragraphs with a blank line for clean editorial formatting..."
                        className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div>
                      <label htmlFor="cms-news-keywords" className="block text-sm font-medium text-[#0B1F3A]">
                        SEO Keywords (Comma-separated)
                      </label>
                      <input
                        id="cms-news-keywords"
                        type="text"
                        value={newsSeoKeywords}
                        onChange={(e) => setNewsSeoKeywords(e.target.value)}
                        placeholder="e.g. Kajiado Senior School, CBE STEM Kenya, KSEF Science"
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-news-img" className="block text-sm font-medium text-[#0B1F3A]">
                          Cover Photo Preset
                        </label>
                        <select
                          id="cms-news-img"
                          value={newsImageKey}
                          onChange={(e) =>
                            setNewsImageKey(e.target.value as SchoolNewsPost['imageKey'])
                          }
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          {NEWS_IMAGE_KEYS.map((key) => (
                            <option key={key} value={key}>
                              {MEDIA_PRESETS[key].label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="cms-news-upload" className="block text-sm font-medium text-[#0B1F3A]">
                          Or Upload Custom Photo
                        </label>
                        <input
                          id="cms-news-upload"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              readUploadedImage(
                                f,
                                (url) => setNewsCustomImage(url),
                                (err) => notifyError(err)
                              );
                            }
                          }}
                          className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cms-news-alt" className="block text-sm font-medium text-[#0B1F3A]">
                        SEO Image Alt Text
                      </label>
                      <input
                        id="cms-news-alt"
                        type="text"
                        value={newsImageAlt}
                        onChange={(e) => setNewsImageAlt(e.target.value)}
                        placeholder="Describe what appears in the photo for accessibility and image SEO"
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div className="flex items-center gap-2.5">
                      <input
                        id="cms-news-featured"
                        type="checkbox"
                        checked={newsFeatured}
                        onChange={(e) => setNewsFeatured(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 accent-[#7A1C24]"
                      />
                      <label htmlFor="cms-news-featured" className="text-sm font-medium text-[#0B1F3A]">
                        Mark as Featured Lead Story
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
                    >
                      {editingNewsId ? (
                        <>
                          <Save className="h-4 w-4" aria-hidden="true" />
                          <span>Save Article Changes</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>Publish Article to Static Feed</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#0B1F3A]">
                      Published Dispatches ({cms.newsPosts.length})
                    </h3>
                    <p className="text-xs text-slate-600">
                      Rendered synchronously with zero API fetches on Home &amp; News Archive.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('news')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] hover:underline"
                  >
                    <span>View Live News Page</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  {cms.newsPosts.map((post) => (
                    <article
                      key={post.id}
                      className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-start"
                    >
                      <div className="h-24 w-full shrink-0 overflow-hidden rounded-md bg-slate-100 sm:w-32">
                        <ImageWithFallback
                          src={resolveNewsImage(post)}
                          alt={post.imageAlt}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500">
                          <span className="font-semibold text-[#7A1C24]">{post.category}</span>
                          {' · '}
                          <span className="tabular-nums">{post.publishedDate}</span>
                          {' · '}
                          <span>{post.author}</span>
                        </p>
                        <h4 className="mt-1 font-serif text-base font-bold text-[#0B1F3A]">
                          {post.title}
                        </h4>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {post.excerpt}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditNews(post)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteNewsPost(post.id);
                              if (editingNewsId === post.id) resetNewsForm();
                              notifySuccess(`Removed news article “${post.title}”.`);
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#7A1C24] hover:bg-slate-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: NOTICES & ADVERTS ================= */}
          {activeTab === 'announcements' && (
            <div className="mt-8 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                        {editingAnnId ? 'Editing Bulletin' : 'Publish Notice or Advert'}
                      </p>
                      <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B1F3A]">
                        {editingAnnId ? 'Update Notice / Advert' : 'Create Notice, Advert or Tender'}
                      </h2>
                    </div>
                    {editingAnnId && (
                      <button
                        type="button"
                        onClick={resetAnnForm}
                        className="text-xs font-semibold text-[#7A1C24] underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleAnnouncementSubmit} className="mt-6 space-y-4" noValidate>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-ann-kind" className="block text-sm font-medium text-[#0B1F3A]">
                          Notice Kind
                        </label>
                        <select
                          id="cms-ann-kind"
                          value={annKind}
                          onChange={(e) => setAnnKind(e.target.value as AnnouncementKind)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          <option value="Announcement">Announcement</option>
                          <option value="School Advert">School Advert</option>
                          <option value="Admissions Notice">Admissions Notice</option>
                          <option value="Tender / Recruitment">Tender / Recruitment</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="cms-ann-eff" className="block text-sm font-medium text-[#0B1F3A]">
                          Effective Date / Deadline *
                        </label>
                        <input
                          id="cms-ann-eff"
                          type="text"
                          required
                          value={annEffectiveDate}
                          onChange={(e) => setAnnEffectiveDate(e.target.value)}
                          placeholder="e.g. Closes 15 Jan 2027"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cms-ann-aud" className="block text-sm font-medium text-[#0B1F3A]">
                        Target Audience
                      </label>
                      <input
                        id="cms-ann-aud"
                        type="text"
                        value={annAudience}
                        onChange={(e) => setAnnAudience(e.target.value)}
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div>
                      <label htmlFor="cms-ann-title" className="block text-sm font-medium text-[#0B1F3A]">
                        Headline *
                      </label>
                      <input
                        id="cms-ann-title"
                        type="text"
                        required
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        placeholder="e.g. 2027 Science Laboratory Assistant Recruitment"
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div>
                      <label htmlFor="cms-ann-body" className="block text-sm font-medium text-[#0B1F3A]">
                        Notice Body *
                      </label>
                      <textarea
                        id="cms-ann-body"
                        rows={4}
                        required
                        value={annBody}
                        onChange={(e) => setAnnBody(e.target.value)}
                        className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    {/* Poster / Flyer Attachment */}
                    <div className="rounded-md border border-slate-200 bg-white p-4">
                      <p className="text-xs font-semibold text-[#0B1F3A]">
                        Attach Poster / Flyer Image (Optional)
                      </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="cms-ann-poster-upload"
                            className="block text-xs font-medium text-slate-600"
                          >
                            Upload Poster (JPG/PNG)
                          </label>
                          <input
                            id="cms-ann-poster-upload"
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                readUploadedImage(
                                  f,
                                  (url) => setAnnPosterImage(url),
                                  (err) => notifyError(err)
                                );
                              }
                            }}
                            className="mt-1 block w-full text-xs text-slate-600 file:mr-2.5 file:rounded-md file:border file:border-slate-300 file:bg-[#F8FAFC] file:px-2.5 file:py-1.5 file:text-xs file:font-semibold file:text-[#0B1F3A]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="cms-ann-poster-preset"
                            className="block text-xs font-medium text-slate-600"
                          >
                            Or School Photo Preset
                          </label>
                          <select
                            id="cms-ann-poster-preset"
                            value={
                              ALL_MEDIA_KEYS.find((k) => MEDIA_PRESETS[k].image === annPosterImage) ??
                              ''
                            }
                            onChange={(e) => {
                              const val = e.target.value as '' | MediaPresetKey;
                              setAnnPosterImage(val ? MEDIA_PRESETS[val].image : '');
                            }}
                            className="mt-1 block min-h-[38px] w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#0B1F3A]"
                          >
                            <option value="">No poster attached</option>
                            {ALL_MEDIA_KEYS.map((key) => (
                              <option key={key} value={key}>
                                {MEDIA_PRESETS[key].label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {annPosterImage && (
                        <div className="mt-3 flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
                          <div className="h-20 w-28 shrink-0 overflow-hidden rounded border border-slate-200 bg-[#F8FAFC]">
                            <ImageWithFallback
                              src={annPosterImage}
                              alt="Notice poster preview"
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-2">
                            <input
                              type="text"
                              value={annPosterAlt}
                              onChange={(e) => setAnnPosterAlt(e.target.value)}
                              aria-label="Poster description alt text"
                              placeholder="Optional poster alt description"
                              className="block min-h-[36px] w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-[#0B1F3A]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setAnnPosterImage('');
                                setAnnPosterAlt('');
                              }}
                              className="text-xs font-semibold text-[#7A1C24] underline"
                            >
                              Remove Poster
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-ann-cta" className="block text-sm font-medium text-[#0B1F3A]">
                          Button Label (Optional)
                        </label>
                        <input
                          id="cms-ann-cta"
                          type="text"
                          value={annCtaLabel}
                          onChange={(e) => setAnnCtaLabel(e.target.value)}
                          placeholder="e.g. Apply Now"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>

                      <div>
                        <label htmlFor="cms-ann-route" className="block text-sm font-medium text-[#0B1F3A]">
                          Button Destination
                        </label>
                        <select
                          id="cms-ann-route"
                          value={annTargetRoute}
                          onChange={(e) => setAnnTargetRoute(e.target.value as PageRoute)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          <option value="admissions">Admissions &amp; Fees</option>
                          <option value="events">Events &amp; RSVP</option>
                          <option value="contact">Contact Office</option>
                          <option value="academics">Academic Pathways</option>
                          <option value="news">School News</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <input
                        id="cms-ann-pin"
                        type="checkbox"
                        checked={annPinned}
                        onChange={(e) => setAnnPinned(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 accent-[#7A1C24]"
                      />
                      <label htmlFor="cms-ann-pin" className="text-sm font-medium text-[#0B1F3A]">
                        Pin as Homepage Modal &amp; Secondary Navbar Highlight
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
                    >
                      {editingAnnId ? 'Save Notice Changes' : 'Publish Notice / Advert'}
                    </button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#0B1F3A]">
                      Active Notices, Adverts &amp; Popups ({cms.announcements.length})
                    </h3>
                    <p className="text-xs text-slate-600">
                      All items cycle in the Homepage Notices Slider and Popup Modal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('announcements')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] hover:underline"
                  >
                    <span>View Notice Board</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  {cms.announcements.map((item) => (
                    <article
                      key={item.id}
                      className={`rounded-lg border p-5 ${
                        item.pinned
                          ? 'border-[#0B1F3A] bg-[#F8FAFC]'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        {item.posterImage && (
                          <div className="h-24 w-full shrink-0 overflow-hidden rounded-md border border-slate-200 bg-[#F1F5F9] sm:w-32">
                            <ImageWithFallback
                              src={item.posterImage}
                              alt={item.posterAlt || `${item.title} poster`}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-slate-500">
                            <span className="font-semibold text-[#7A1C24]">{item.kind}</span>
                            {item.pinned && (
                              <>
                                {' · '}
                                <span className="font-semibold text-[#0B1F3A]">Pinned Highlight</span>
                              </>
                            )}
                            {' · '}
                            <span>{item.audience}</span>
                            {' · '}
                            <span className="tabular-nums">{item.effectiveDate}</span>
                          </p>
                          <h4 className="mt-1.5 font-serif text-lg font-bold text-[#0B1F3A]">
                            {item.title}
                          </h4>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onTogglePinAnnouncement(item.id)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold ${
                            item.pinned
                              ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                              : 'border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-50'
                          }`}
                        >
                          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.pinned ? 'Pinned' : 'Pin Highlight'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditAnnouncement(item)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteAnnouncement(item.id);
                            if (editingAnnId === item.id) resetAnnForm();
                            notifySuccess(`Removed notice “${item.title}”.`);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#7A1C24] hover:bg-slate-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: EVENTS & ACHIEVEMENTS ================= */}
          {activeTab === 'events' && (
            <div className="mt-8 space-y-14">
              {/* School Events Section */}
              <div className="grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6">
                    <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                      School Calendar Manager
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-bold text-[#0B1F3A]">
                      Add Upcoming School Event
                    </h2>
                    <form onSubmit={handleEventSubmit} className="mt-5 space-y-4" noValidate>
                      <div>
                        <label htmlFor="cms-evt-title" className="block text-sm font-medium text-[#0B1F3A]">
                          Event Title *
                        </label>
                        <input
                          id="cms-evt-title"
                          type="text"
                          required
                          value={evtTitle}
                          onChange={(e) => setEvtTitle(e.target.value)}
                          placeholder="e.g. Grade 10 Parents Orientation & Prize Giving"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cms-evt-cat" className="block text-sm font-medium text-[#0B1F3A]">
                            Category
                          </label>
                          <select
                            id="cms-evt-cat"
                            value={evtCategory}
                            onChange={(e) =>
                              setEvtCategory(e.target.value as SchoolEvent['category'])
                            }
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                          >
                            <option value="Academic">Academic</option>
                            <option value="Cultural">Cultural</option>
                            <option value="Sports">Sports</option>
                            <option value="Admissions">Admissions</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="cms-evt-iso" className="block text-sm font-medium text-[#0B1F3A]">
                            Calendar Date
                          </label>
                          <input
                            id="cms-evt-iso"
                            type="date"
                            value={evtIsoDate}
                            onChange={(e) => setEvtIsoDate(e.target.value)}
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cms-evt-date" className="block text-sm font-medium text-[#0B1F3A]">
                            Display Date *
                          </label>
                          <input
                            id="cms-evt-date"
                            type="text"
                            required
                            value={evtDate}
                            onChange={(e) => setEvtDate(e.target.value)}
                            placeholder="Saturday, 14 March 2027"
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                          />
                        </div>
                        <div>
                          <label htmlFor="cms-evt-time" className="block text-sm font-medium text-[#0B1F3A]">
                            Time Window
                          </label>
                          <input
                            id="cms-evt-time"
                            type="text"
                            value={evtTime}
                            onChange={(e) => setEvtTime(e.target.value)}
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cms-evt-venue" className="block text-sm font-medium text-[#0B1F3A]">
                            Venue
                          </label>
                          <input
                            id="cms-evt-venue"
                            type="text"
                            value={evtVenue}
                            onChange={(e) => setEvtVenue(e.target.value)}
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                          />
                        </div>
                        <div>
                          <label htmlFor="cms-evt-aud" className="block text-sm font-medium text-[#0B1F3A]">
                            Audience
                          </label>
                          <input
                            id="cms-evt-aud"
                            type="text"
                            value={evtAudience}
                            onChange={(e) => setEvtAudience(e.target.value)}
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="cms-evt-desc" className="block text-sm font-medium text-[#0B1F3A]">
                          Event Description *
                        </label>
                        <textarea
                          id="cms-evt-desc"
                          rows={3}
                          required
                          value={evtDescription}
                          onChange={(e) => setEvtDescription(e.target.value)}
                          className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>

                      <div className="flex items-center gap-2.5">
                        <input
                          id="cms-evt-rsvp"
                          type="checkbox"
                          checked={evtRsvp}
                          onChange={(e) => setEvtRsvp(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 accent-[#7A1C24]"
                        />
                        <label htmlFor="cms-evt-rsvp" className="text-sm font-medium text-[#0B1F3A]">
                          Enable Online Parent &amp; Visitor RSVP Modal
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E131A]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Add Event</span>
                      </button>
                    </form>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <h3 className="font-serif text-xl font-bold text-[#0B1F3A]">
                      Scheduled Events ({cms.events.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => onNavigate('events')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] hover:underline"
                    >
                      <span>View Events Page</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                    {cms.events.map((evt) => (
                      <div
                        key={evt.id}
                        className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#7A1C24]">
                            {evt.category} · <span className="tabular-nums">{evt.date}</span>
                          </p>
                          <p className="mt-1 font-serif text-base font-bold text-[#0B1F3A]">
                            {evt.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {evt.time} · {evt.venue}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteEvent(evt.id);
                            notifySuccess(`Removed event “${evt.title}”.`);
                          }}
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#7A1C24] hover:bg-slate-50 sm:self-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Achievements Section */}
              <div className="grid gap-10 border-t border-slate-200 pt-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6">
                    <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                      Honour Roll Manager
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-bold text-[#0B1F3A]">
                      Add Student Achievement
                    </h2>
                    <form onSubmit={handleAchievementSubmit} className="mt-5 space-y-4" noValidate>
                      <div>
                        <label htmlFor="cms-ach-title" className="block text-sm font-medium text-[#0B1F3A]">
                          Achievement Title *
                        </label>
                        <input
                          id="cms-ach-title"
                          type="text"
                          required
                          value={achTitle}
                          onChange={(e) => setAchTitle(e.target.value)}
                          placeholder="e.g. National Robotics Challenge — Best Clean Tech Design"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                          <label htmlFor="cms-ach-cat" className="block text-sm font-medium text-[#0B1F3A]">
                            Discipline
                          </label>
                          <select
                            id="cms-ach-cat"
                            value={achCategory}
                            onChange={(e) =>
                              setAchCategory(e.target.value as AchievementItem['category'])
                            }
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                          >
                            <option value="Academics & STEM">Academics &amp; STEM</option>
                            <option value="Sports & Athletics">Sports &amp; Athletics</option>
                            <option value="Arts & Culture">Arts &amp; Culture</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="cms-ach-year" className="block text-sm font-medium text-[#0B1F3A]">
                            Year
                          </label>
                          <input
                            id="cms-ach-year"
                            type="text"
                            value={achYear}
                            onChange={(e) => setAchYear(e.target.value)}
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                          />
                        </div>
                        <div>
                          <label htmlFor="cms-ach-level" className="block text-sm font-medium text-[#0B1F3A]">
                            Level
                          </label>
                          <input
                            id="cms-ach-level"
                            type="text"
                            value={achLevel}
                            onChange={(e) => setAchLevel(e.target.value)}
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="cms-ach-desc" className="block text-sm font-medium text-[#0B1F3A]">
                          Summary Description *
                        </label>
                        <textarea
                          id="cms-ach-desc"
                          rows={3}
                          required
                          value={achDescription}
                          onChange={(e) => setAchDescription(e.target.value)}
                          className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>

                      <div>
                        <label htmlFor="cms-ach-out" className="block text-sm font-medium text-[#0B1F3A]">
                          Outcome / Award Metric *
                        </label>
                        <input
                          id="cms-ach-out"
                          type="text"
                          required
                          value={achOutcome}
                          onChange={(e) => setAchOutcome(e.target.value)}
                          placeholder="e.g. Gold Medal · Qualified for East Africa Finals"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cms-ach-img" className="block text-sm font-medium text-[#0B1F3A]">
                            Photo Preset
                          </label>
                          <select
                            id="cms-ach-img"
                            value={achMediaKey}
                            onChange={(e) => setAchMediaKey(e.target.value as MediaPresetKey)}
                            className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                          >
                            {ALL_MEDIA_KEYS.map((key) => (
                              <option key={key} value={key}>
                                {MEDIA_PRESETS[key].label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="cms-ach-upload" className="block text-sm font-medium text-[#0B1F3A]">
                            Or Upload Photo
                          </label>
                          <input
                            id="cms-ach-upload"
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                readUploadedImage(
                                  f,
                                  (url) => setAchCustomImage(url),
                                  (err) => notifyError(err)
                                );
                              }
                            }}
                            className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0B1F3A]"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#132D54]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Add Achievement</span>
                      </button>
                    </form>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="border-b border-slate-200 pb-4">
                    <h3 className="font-serif text-xl font-bold text-[#0B1F3A]">
                      Student Honour Roll ({cms.achievements.length})
                    </h3>
                  </div>
                  <div className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                    {cms.achievements.map((ach) => (
                      <div
                        key={ach.id}
                        className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            <span className="font-semibold text-[#7A1C24]">{ach.category}</span>
                            {' · '}
                            <span className="tabular-nums">{ach.year}</span>
                            {' · '}
                            <span>{ach.level}</span>
                          </p>
                          <p className="mt-1 font-serif text-base font-bold text-[#0B1F3A]">
                            {ach.title}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-[#7A1C24]">
                            {ach.outcome}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteAchievement(ach.id);
                            notifySuccess(`Removed achievement “${ach.title}”.`);
                          }}
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#7A1C24] hover:bg-slate-50 sm:self-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 4: HERO SLIDER ================= */}
          {activeTab === 'hero' && (
            <div className="mt-8 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                        {editingHeroId ? 'Editing Hero Slide' : 'Homepage Showcase'}
                      </p>
                      <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B1F3A]">
                        {editingHeroId ? 'Update Hero Slide' : 'Add Hero Slider Banner'}
                      </h2>
                    </div>
                    {editingHeroId && (
                      <button
                        type="button"
                        onClick={resetHeroForm}
                        className="text-xs font-semibold text-[#7A1C24] underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleHeroSubmit} className="mt-6 space-y-4" noValidate>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-hero-kind" className="block text-sm font-medium text-[#0B1F3A]">
                          Slide Focus
                        </label>
                        <select
                          id="cms-hero-kind"
                          value={heroKind}
                          onChange={(e) => setHeroKind(e.target.value as HeroSlide['kind'])}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          <option value="achievement">Student Achievement</option>
                          <option value="event">Upcoming School Event</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="cms-hero-date" className="block text-sm font-medium text-[#0B1F3A]">
                          Date / Year Badge
                        </label>
                        <input
                          id="cms-hero-date"
                          type="text"
                          value={heroDateOrYear}
                          onChange={(e) => setHeroDateOrYear(e.target.value)}
                          placeholder="e.g. 14 Mar 2027 · 9:00 AM"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cms-hero-kicker" className="block text-sm font-medium text-[#0B1F3A]">
                        Kicker Line *
                      </label>
                      <input
                        id="cms-hero-kicker"
                        type="text"
                        required
                        value={heroKicker}
                        onChange={(e) => setHeroKicker(e.target.value)}
                        placeholder="e.g. Student Achievement · National Drama Gala 2026"
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div>
                      <label htmlFor="cms-hero-title" className="block text-sm font-medium text-[#0B1F3A]">
                        Hero Headline *
                      </label>
                      <input
                        id="cms-hero-title"
                        type="text"
                        required
                        value={heroTitle}
                        onChange={(e) => setHeroTitle(e.target.value)}
                        placeholder="e.g. Inkiito Cultural Troupe Wins Best Choral Verse"
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div>
                      <label htmlFor="cms-hero-summary" className="block text-sm font-medium text-[#0B1F3A]">
                        Hero Summary *
                      </label>
                      <textarea
                        id="cms-hero-summary"
                        rows={3}
                        required
                        value={heroSummary}
                        onChange={(e) => setHeroSummary(e.target.value)}
                        className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-hero-metric" className="block text-sm font-medium text-[#0B1F3A]">
                          Metric or Venue
                        </label>
                        <input
                          id="cms-hero-metric"
                          type="text"
                          value={heroMetricOrVenue}
                          onChange={(e) => setHeroMetricOrVenue(e.target.value)}
                          placeholder="Main Quadrangle · Kajiado"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>

                      <div>
                        <label htmlFor="cms-hero-tab" className="block text-sm font-medium text-[#0B1F3A]">
                          Short Tab Label
                        </label>
                        <input
                          id="cms-hero-tab"
                          type="text"
                          value={heroTabLabel}
                          onChange={(e) => setHeroTabLabel(e.target.value)}
                          placeholder="05 · Drama Honours"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-hero-cta" className="block text-sm font-medium text-[#0B1F3A]">
                          CTA Button Label
                        </label>
                        <input
                          id="cms-hero-cta"
                          type="text"
                          value={heroCtaLabel}
                          onChange={(e) => setHeroCtaLabel(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>

                      <div>
                        <label htmlFor="cms-hero-route" className="block text-sm font-medium text-[#0B1F3A]">
                          CTA Destination
                        </label>
                        <select
                          id="cms-hero-route"
                          value={heroTargetRoute}
                          onChange={(e) => setHeroTargetRoute(e.target.value as PageRoute)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          <option value="events">Events &amp; Achievements</option>
                          <option value="admissions">Admissions &amp; Fees</option>
                          <option value="academics">Academic Pathways</option>
                          <option value="news">School News</option>
                          <option value="gallery">Photo Gallery</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-hero-img" className="block text-sm font-medium text-[#0B1F3A]">
                          Slide Photo Preset
                        </label>
                        <select
                          id="cms-hero-img"
                          value={heroMediaKey}
                          onChange={(e) => setHeroMediaKey(e.target.value as MediaPresetKey)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          {ALL_MEDIA_KEYS.map((key) => (
                            <option key={key} value={key}>
                              {MEDIA_PRESETS[key].label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="cms-hero-upload" className="block text-sm font-medium text-[#0B1F3A]">
                          Or Upload Photo
                        </label>
                        <input
                          id="cms-hero-upload"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              readUploadedImage(
                                f,
                                (url) => setHeroCustomImage(url),
                                (err) => notifyError(err)
                              );
                            }
                          }}
                          className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5E131A]"
                    >
                      {editingHeroId ? 'Save Hero Slide' : 'Add Hero Slide'}
                    </button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <h3 className="font-serif text-xl font-bold text-[#0B1F3A]">
                    Active Hero Slider Sequence ({cms.heroSlides.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] hover:underline"
                  >
                    <span>Preview on Home</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  {cms.heroSlides.map((slide, idx) => (
                    <article
                      key={slide.id}
                      className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-start"
                    >
                      <div className="h-24 w-full shrink-0 overflow-hidden rounded-md bg-slate-100 sm:w-36">
                        <ImageWithFallback
                          src={slide.image}
                          alt={slide.imageAlt}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500">
                          <span className="font-mono font-semibold text-[#7A1C24] tabular-nums">
                            Slide {String(idx + 1).padStart(2, '0')}
                          </span>
                          {' · '}
                          <span>{slide.tabLabel}</span>
                        </p>
                        <h4 className="mt-1 font-serif text-lg font-bold text-[#0B1F3A]">
                          {slide.title}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {slide.summary}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditHero(slide)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={cms.heroSlides.length <= 1}
                            onClick={() => {
                              onDeleteHeroSlide(slide.id);
                              if (editingHeroId === slide.id) resetHeroForm();
                              notifySuccess(`Removed hero slide “${slide.title}”.`);
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#7A1C24] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 5: CAMPUS PHOTO GALLERY ================= */}
          {activeTab === 'gallery' && (
            <div className="mt-8 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                  <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                    Campus Media Archive
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B1F3A]">
                    Add Photo to Campus Gallery
                  </h2>

                  <form onSubmit={handleGallerySubmit} className="mt-6 space-y-4" noValidate>
                    <div>
                      <label htmlFor="cms-gal-title" className="block text-sm font-medium text-[#0B1F3A]">
                        Photograph Title *
                      </label>
                      <input
                        id="cms-gal-title"
                        type="text"
                        required
                        value={galTitle}
                        onChange={(e) => setGalTitle(e.target.value)}
                        placeholder="e.g. Physics Renewable Energy Lab Session"
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-gal-cat" className="block text-sm font-medium text-[#0B1F3A]">
                          Category
                        </label>
                        <select
                          id="cms-gal-cat"
                          value={galCategory}
                          onChange={(e) =>
                            setGalCategory(e.target.value as CampusGalleryItem['category'])
                          }
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          <option value="School Facilities">School Facilities</option>
                          <option value="Student Labs">Student Labs</option>
                          <option value="Sports & Activities">Sports &amp; Activities</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="cms-gal-loc" className="block text-sm font-medium text-[#0B1F3A]">
                          Campus Location
                        </label>
                        <input
                          id="cms-gal-loc"
                          type="text"
                          value={galLocation}
                          onChange={(e) => setGalLocation(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cms-gal-cap" className="block text-sm font-medium text-[#0B1F3A]">
                        Caption *
                      </label>
                      <textarea
                        id="cms-gal-cap"
                        rows={3}
                        required
                        value={galCaption}
                        onChange={(e) => setGalCaption(e.target.value)}
                        className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cms-gal-img" className="block text-sm font-medium text-[#0B1F3A]">
                          Media Preset
                        </label>
                        <select
                          id="cms-gal-img"
                          value={galMediaKey}
                          onChange={(e) => setGalMediaKey(e.target.value as MediaPresetKey)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          {ALL_MEDIA_KEYS.map((key) => (
                            <option key={key} value={key}>
                              {MEDIA_PRESETS[key].label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="cms-gal-upload" className="block text-sm font-medium text-[#0B1F3A]">
                          Or Upload Local Photo
                        </label>
                        <input
                          id="cms-gal-upload"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              readUploadedImage(
                                f,
                                (url) => setGalCustomImage(url),
                                (err) => notifyError(err)
                              );
                            }
                          }}
                          className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7A1C24] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5E131A]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add Photo to Gallery</span>
                    </button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <h3 className="font-serif text-xl font-bold text-[#0B1F3A]">
                    Published Campus Photographs ({cms.galleryItems.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('gallery')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] hover:underline"
                  >
                    <span>Open Gallery Page</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {cms.galleryItems.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        <ImageWithFallback
                          src={item.image}
                          alt={item.imageAlt}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            <span className="font-semibold text-[#7A1C24]">{item.category}</span>
                            {' · '}
                            <span>{item.location}</span>
                          </p>
                          <h4 className="mt-1 font-serif text-base font-bold text-[#0B1F3A]">
                            {item.title}
                          </h4>
                        </div>
                        <div className="mt-3 pt-2 border-t border-slate-100 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteGalleryItem(item.id);
                              notifySuccess(`Removed gallery photo “${item.title}”.`);
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#7A1C24] hover:bg-slate-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 6: NEWSLETTER SUBSCRIBERS ================= */}
          {activeTab === 'subscribers' && (
            <div className="mt-8 space-y-6">
              <div className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                    Parent &amp; Student Interest Directory
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B1F3A]">
                    Newsletter Subscribers ({cms.newsletterSubscribers.length})
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                    Email addresses captured through the footer newsletter subscription form are
                    stored locally in your CMS bundle for retrieval, filtering, and CSV export.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopySubscriberEmails}
                    disabled={filteredSubscribers.length === 0}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#0B1F3A] bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Emails ({filteredSubscribers.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onExportSubscribersCsv();
                      notifySuccess('Downloaded newsletter subscribers CSV file.');
                    }}
                    disabled={cms.newsletterSubscribers.length === 0}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#7A1C24] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5E131A] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Export Subscribers CSV</span>
                  </button>
                </div>
              </div>

              {/* Filter & Search Bar */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="relative w-full sm:max-w-sm">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={subscriberSearch}
                    onChange={(e) => setSubscriberSearch(e.target.value)}
                    placeholder="Search subscriber email..."
                    aria-label="Search newsletter subscribers by email"
                    className="block min-h-[44px] w-full rounded-md border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-[#0B1F3A]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      'All',
                      'Parent / Guardian',
                      'Prospective Student',
                      'Current Student',
                      'Alumni / Community',
                    ] as const
                  ).map((roleOption) => {
                    const active = subscriberRoleFilter === roleOption;
                    return (
                      <button
                        key={roleOption}
                        type="button"
                        onClick={() => setSubscriberRoleFilter(roleOption)}
                        className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#0B1F3A] text-white'
                            : 'border border-slate-200 bg-[#F8FAFC] text-[#0B1F3A] hover:bg-slate-100'
                        }`}
                      >
                        {roleOption}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Subscribers Table / List */}
              {filteredSubscribers.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-[#F8FAFC] p-10 text-center">
                  <Mail className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                  <h3 className="mt-3 font-serif text-lg font-bold text-[#0B1F3A]">
                    {cms.newsletterSubscribers.length === 0
                      ? 'No Newsletter Subscribers Captured Yet'
                      : 'No Matching Subscribers Found'}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                    {cms.newsletterSubscribers.length === 0
                      ? 'When parents, guardians, or students subscribe through the newsletter form in the page footer, their emails will be stored here.'
                      : 'Try clearing your email search or switching the subscriber role filter.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-[#F8FAFC] text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
                      <tr>
                        <th scope="col" className="px-5 py-3.5">
                          Email Address
                        </th>
                        <th scope="col" className="px-5 py-3.5">
                          Interest Group
                        </th>
                        <th scope="col" className="px-5 py-3.5">
                          Subscribed On
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredSubscribers.map((sub) => {
                        const formattedDate = (() => {
                          try {
                            return new Intl.DateTimeFormat('en-KE', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            }).format(new Date(sub.subscribedAt));
                          } catch {
                            return sub.subscribedAt;
                          }
                        })();
                        return (
                          <tr key={sub.id} className="hover:bg-[#F8FAFC]">
                            <td className="px-5 py-4 font-medium text-[#0B1F3A]">{sub.email}</td>
                            <td className="px-5 py-4 text-xs font-semibold text-[#7A1C24]">
                              {sub.role}
                            </td>
                            <td className="px-5 py-4 font-mono text-xs text-slate-500 tabular-nums">
                              {formattedDate}
                            </td>
                            <td className="px-5 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteNewsletterSubscriber(sub.id);
                                  notifySuccess(`Removed subscriber ${sub.email}.`);
                                }}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#7A1C24] hover:bg-slate-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 7: SEO & STATIC EXPORT ================= */}
          {activeTab === 'seo' && (
            <div className="mt-8 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                  <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                    Search Engine Visibility
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B1F3A]">
                    Per-Page SEO Title &amp; Meta Description Editor
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Customize search titles, OpenGraph cards, and meta descriptions for every route
                    so search engines index fresh Kenyan Senior School content accurately.
                  </p>

                  <form onSubmit={handleSaveSeo} className="mt-6 space-y-5" noValidate>
                    <div>
                      <label htmlFor="cms-seo-route" className="block text-sm font-medium text-[#0B1F3A]">
                        Select Website Page
                      </label>
                      <select
                        id="cms-seo-route"
                        value={selectedSeoRoute}
                        onChange={(e) => handleSelectSeoRoute(e.target.value as PageRoute)}
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                      >
                        {ROUTE_LABELS.map((item) => (
                          <option key={item.route} value={item.route}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="cms-seo-title" className="block text-sm font-medium text-[#0B1F3A]">
                          Meta &lt;title&gt; *
                        </label>
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          {seoTitleInput.trim().length} chars (ideal 30–60)
                        </span>
                      </div>
                      <input
                        id="cms-seo-title"
                        type="text"
                        required
                        value={seoTitleInput}
                        onChange={(e) => setSeoTitleInput(e.target.value)}
                        className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="cms-seo-desc" className="block text-sm font-medium text-[#0B1F3A]">
                          Meta Description *
                        </label>
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          {seoDescInput.trim().length} chars (ideal 120–160)
                        </span>
                      </div>
                      <textarea
                        id="cms-seo-desc"
                        rows={3}
                        required
                        value={seoDescInput}
                        onChange={(e) => setSeoDescInput(e.target.value)}
                        className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    {/* Google SERP Preview Card */}
                    <div className="rounded-lg border border-slate-200 bg-white p-5">
                      <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        Live Search Result Preview
                      </p>
                      <p className="mt-2 text-xs text-[#0F766E]">
                        https://inkiitomanoh.sc.ke{cms.seoByRoute[selectedSeoRoute].path}
                      </p>
                      <p className="mt-1 font-sans text-lg font-medium text-[#1D4ED8]">
                        {seoTitleInput || 'Inkiito Manoh Senior School'}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {seoDescInput || 'Enter a descriptive summary for search engines.'}
                      </p>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#132D54]"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>Save Page SEO Metadata</span>
                    </button>
                  </form>
                </div>
              </div>

              <div className="space-y-6 lg:col-span-5">
                {/* Static Deployment & Backup Card */}
                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                    Static Hosting Workflow
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-bold text-[#0B1F3A]">
                    Export Static Content &amp; Sitemap
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Because Inkiito Manoh Senior School runs as a zero-backend static website, all
                    articles, notices, slides, and SEO settings load instantaneously without server
                    database queries. Export your updated bundle anytime for static build commits or
                    backup.
                  </p>

                  <div className="mt-5 space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        onExportStaticJson();
                        notifySuccess('Exported static JSON CMS bundle.');
                      }}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132D54]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download Static Content Bundle (.json)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onExportSitemapXml();
                        notifySuccess('Generated and downloaded updated sitemap.xml.');
                      }}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#0B1F3A] bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white"
                    >
                      <FileCode2 className="h-4 w-4" aria-hidden="true" />
                      <span>Generate &amp; Download sitemap.xml</span>
                    </button>

                    <label className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-100">
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      <span>Restore / Import CMS Bundle (.json)</span>
                      <input
                        type="file"
                        accept="application/json,.json"
                        onChange={handleBundleUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {/* Reset Static Defaults */}
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6">
                  <h3 className="font-serif text-lg font-bold text-[#0B1F3A]">
                    Factory Static Defaults
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Restore all news articles, notices, hero slides, gallery photos, and SEO
                    metadata back to the original bundled static release.
                  </p>

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#7A1C24] bg-white px-4 py-2 text-xs font-semibold text-[#7A1C24] hover:bg-[#7A1C24] hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset CMS to Factory Defaults</span>
                    </button>
                  ) : (
                    <div className="mt-4 rounded-md border border-[#7A1C24]/40 bg-white p-4">
                      <p className="text-xs font-semibold text-[#7A1C24]">
                        Confirm reset? Local CMS edits in this browser will be replaced with
                        default static school data.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onResetAll();
                            setConfirmReset(false);
                            const defSeo = cms.seoByRoute[selectedSeoRoute];
                            setSeoTitleInput(defSeo.title);
                            setSeoDescInput(defSeo.description);
                            notifySuccess('Restored all content to default static school records.');
                          }}
                          className="inline-flex min-h-[40px] items-center rounded-md bg-[#7A1C24] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E131A]"
                        >
                          Yes, Restore Defaults
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="inline-flex min-h-[40px] items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

