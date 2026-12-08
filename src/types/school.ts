export type PageRoute =
  | 'home'
  | 'about'
  | 'academics'
  | 'events'
  | 'admissions'
  | 'news'
  | 'campus-life'
  | 'gallery'
  | 'announcements'
  | 'contact'
  | 'admin';

export interface PageSEOConfig {
  title: string;
  description: string;
  path: string;
}

export type MediaPresetKey =
  | 'stem'
  | 'cultural'
  | 'athletics'
  | 'campus'
  | 'library'
  | 'chemistry'
  | 'computer'
  | 'track';

export interface MediaPreset {
  key: MediaPresetKey;
  label: string;
  image: string;
  defaultAlt: string;
}

export interface HeroSlide {
  id: string;
  kind: 'achievement' | 'event';
  kicker: string;
  dateOrYear: string;
  title: string;
  summary: string;
  metricOrVenue: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  targetRoute: PageRoute;
  tabLabel: string;
}

export interface AcademicPathway {
  id: 'stem' | 'social-sciences' | 'arts-sports';
  index: string;
  name: string;
  shortTitle: string;
  description: string;
  tracks: string[];
  coreSubjects: string[];
  careerDirections: string[];
  highlightMetric: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  category: 'Academics & STEM' | 'Sports & Athletics' | 'Arts & Culture';
  year: string;
  level: string;
  description: string;
  outcome: string;
  image?: string;
  imageAlt?: string;
}

export interface SchoolEvent {
  id: string;
  title: string;
  category: 'Academic' | 'Cultural' | 'Sports' | 'Admissions';
  date: string;
  isoDate: string;
  time: string;
  venue: string;
  audience: string;
  description: string;
  rsvpAvailable: boolean;
}

export interface CrestElement {
  symbol: string;
  meaning: string;
}

export interface LeadershipMember {
  name: string;
  role: string;
  department: string;
  credentials: string;
  bio: string;
}

export interface FeeStructureRow {
  votehead: string;
  dayScholarKes: string;
  boardingKes: string;
  notes: string;
}

export interface TimetableSlot {
  time: string;
  activity: string;
  details: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  context: string;
}

export interface SchoolNewsPost {
  id: string;
  title: string;
  category: 'Student Life' | 'Staff Achievements';
  publishedDate: string;
  isoDate: string;
  readTime: string;
  author: string;
  authorRole: string;
  excerpt: string;
  body: string[];
  imageKey: 'stem' | 'cultural' | 'athletics' | 'campus';
  customImage?: string;
  imageAlt: string;
  seoKeywords?: string;
  featured?: boolean;
}

export interface CampusGalleryItem {
  id: string;
  title: string;
  category: 'School Facilities' | 'Student Labs' | 'Sports & Activities';
  location: string;
  caption: string;
  image: string;
  imageAlt: string;
}

export type AnnouncementKind =
  | 'Announcement'
  | 'School Advert'
  | 'Admissions Notice'
  | 'Tender / Recruitment';

export interface SchoolAnnouncement {
  id: string;
  kind: AnnouncementKind;
  title: string;
  audience: string;
  publishedDate: string;
  effectiveDate: string;
  body: string;
  posterImage?: string;
  posterAlt?: string;
  ctaLabel?: string;
  targetRoute?: PageRoute;
  pinned?: boolean;
  isCustom?: boolean;
}

export interface SchoolCmsState {
  newsPosts: SchoolNewsPost[];
  announcements: SchoolAnnouncement[];
  events: SchoolEvent[];
  achievements: AchievementItem[];
  heroSlides: HeroSlide[];
  galleryItems: CampusGalleryItem[];
  newsletterSubscribers: NewsletterSubscriber[];
  seoByRoute: Record<PageRoute, PageSEOConfig>;
  lastUpdated: string;
}

export type AdmissionsFaqCategory =
  | 'Enrollment Process'
  | 'Documents Required'
  | 'School Policies';

export interface AdmissionsFaqItem {
  id: string;
  category: AdmissionsFaqCategory;
  question: string;
  answer: string;
}

export interface CoreValueItem {
  index: string;
  name: string;
}

export type NewsletterSubscriberRole =
  | 'Parent / Guardian'
  | 'Prospective Student'
  | 'Current Student'
  | 'Alumni / Community';

export interface NewsletterSubscriber {
  id: string;
  email: string;
  role: NewsletterSubscriberRole;
  subscribedAt: string;
}


