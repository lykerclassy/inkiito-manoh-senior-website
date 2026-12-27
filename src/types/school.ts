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
  | 'privacy'
  | 'cookies'
  | 'terms'
  | 'admin';

export type AcademicsSubpage = 'pathways' | 'departments' | 'calendar';

export type ExternalPortalCategory =
  | 'Student & Parent Portal'
  | 'Library & Resources'
  | 'E-Learning & LMS'
  | 'Staff & Administration';

export interface ExternalPortalLink {
  id: string;
  label: string;
  category: ExternalPortalCategory;
  url: string;
  description: string;
  openInNewTab: boolean;
  featuredOnHome: boolean;
}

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

export interface InstitutionalMetric {
  label: string;
  value: string;
  detail: string;
}

export interface SchoolProfile {
  name: string;
  shortName: string;
  category: string;
  curriculum: string;
  motto: string;
  mottoLocal: string;
  mottoDisplay: string;
  mission: string;
  vision: string;
  welcomeTitle: string;
  welcomeAuthor: string;
  welcomeRole: string;
  welcomeParagraphs: string[];
  principalPhoto?: string;
  principalPhotoAlt?: string;
  established: string;
  milestoneDate: string;
  location: string;
  postalAddress: string;
  phone: string;
  whatsappNumber: string;
  whatsappUrl: string;
  admissionsEmail: string;
  generalEmail: string;
  officeHours: string;
  intakeLabel: string;
  directionsSummary: string;
  mapsUrl: string;
  joiningChecklist: string[];
  metrics: InstitutionalMetric[];
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    x?: string;
    youtube?: string;
  };
}

export interface SchoolHistory {
  milestoneDate: string;
  category: string;
  subcounty: string;
  keyLeader: string;
  paragraphs: string[];
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
}

export interface TermDateItem {
  id: string;
  term: string;
  openingDate: string;
  halfTermBreak: string;
  closingDate: string;
  duration?: string;
  holidayBreak?: string;
  notes: string;
}

export interface DepartmentContact {
  id: string;
  office: string;
  contactPerson: string;
  hours: string;
  phone: string;
  email: string;
}

export interface BoardingHouseItem {
  id: string;
  name: string;
  colour: string;
  motto: string;
  description: string;
}

export interface StudentSocietyItem {
  id: string;
  name: string;
  schedule: string;
  description: string;
}

export interface HeroSlideCropBox {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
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
  layout?: 'studio' | 'scenic';
  cropBox?: HeroSlideCropBox;
}

export interface SubjectCombinationItem {
  code: string;
  track: string;
  subjects: string[];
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
  combinations?: SubjectCombinationItem[];
}

export interface AcademicsSubpageCopy {
  kicker: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
}

export interface AcademicsPageSettings {
  pathwaysHeader: AcademicsSubpageCopy;
  departmentsHeader: AcademicsSubpageCopy;
  calendarHeader: AcademicsSubpageCopy;
  advisoryTitle: string;
  advisoryDescription: string;
}

export interface AcademicDepartment {
  id: string;
  name: string;
  shortName: string;
  pathwayId?: AcademicPathway['id'];
  pathwayLabel: string;
  hodName: string;
  officeLocation: string;
  summary: string;
  subjects: string[];
}

export interface SubjectTeacher {
  id: string;
  name: string;
  departmentId: string;
  role: string;
  subjects: string[];
  qualifications: string;
  responsibility?: string;
  photo?: string;
  photoAlt?: string;
  isHod?: boolean;
  isVisible?: boolean;
  displayOrder?: number;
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

export type EventRsvpRole =
  | 'Parent / Guardian'
  | 'Prospective Family'
  | 'Alumni'
  | 'Community Guest';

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
  allowedRsvpRoles?: EventRsvpRole[];
  rsvpEligibilityNote?: string;
  showInHeroCountdown?: boolean;
}

export interface LeadershipMember {
  id: string;
  name: string;
  role: string;
  department: string;
  credentials: string;
  bio: string;
  photo?: string;
  photoAlt?: string;
}

export interface FeeStructureRow {
  id: string;
  votehead: string;
  dayScholarKes?: string;
  term1Kes?: string;
  term2Kes?: string;
  term3Kes?: string;
  boardingKes: string;
  notes: string;
}

export interface TimetableSlot {
  id: string;
  time: string;
  activity: string;
  details: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  context: string;
}

export type NewsCategory =
  | 'Student Life'
  | 'Academics & Study Tips'
  | 'Co-Curricular & Sports'
  | 'Guidance & Welfare'
  | 'Staff & School Updates'
  | (string & {});

export interface SchoolNewsPost {
  id: string;
  slug?: string;
  title: string;
  category: NewsCategory;
  publishedDate: string;
  isoDate: string;
  readTime: string;
  author: string;
  authorRole: string;
  sourceName?: string;
  sourceUrl?: string;
  excerpt: string;
  body: string[];
  imageKey: MediaPresetKey;
  customImage?: string;
  imageAlt: string;
  seoKeywords?: string;
  featured?: boolean;
}

export type CampusShowcaseCategory =
  | 'School Facilities'
  | 'Student Labs'
  | 'Sports & Activities'
  | 'Boarding & Student Life'
  | (string & {});

export interface CampusShowcaseItem {
  id: string;
  title: string;
  category: CampusShowcaseCategory;
  location: string;
  caption: string;
  description: string;
  image: string;
  imageAlt: string;
}

export type GalleryCategory =
  | 'Campus Grounds & Architecture'
  | 'Academic Blocks & Classrooms'
  | 'Science & Chemistry Labs'
  | 'ICT, Coding & Robotics'
  | 'Library & Reading Rooms'
  | 'Student Life & Mentorship'
  | 'Boarding & Residential Houses'
  | 'Dining & Campus Welfare'
  | 'Sports, Football & Athletics'
  | 'Clubs, Debate & Model UN'
  | 'Music, Drama & Cultural Day'
  | 'Ceremonies & Graduation'
  | 'Agriculture & Environmental Care'
  | 'Student Leadership & Honours'
  | (string & {});

export interface CampusGalleryItem {
  id: string;
  category: GalleryCategory;
  image: string;
  imageAlt: string;
  // Legacy optional fields kept solely for backward compatibility with existing stored records; never displayed on /gallery
  title?: string;
  location?: string;
  caption?: string;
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
  isPosterOnly?: boolean;
  promoteAsModal?: boolean;
  tenderRef?: string;
  tenderCategory?:
    | 'Supply of Goods'
    | 'Works & Construction'
    | 'Services & Consultancy'
    | 'Staff Recruitment';
  closingIsoDate?: string;
  closingTime?: string;
  submissionPlace?: string;
  tenderClosed?: boolean;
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

export interface SchoolPartner {
  id: string;
  name: string;
  partnershipRole: string;
  description: string;
  logoUrl?: string;
  logoAlt?: string;
  websiteUrl?: string;
  featuredOnHome: boolean;
}

export type NewsletterSubscriberRole =
  | 'Parent / Guardian'
  | 'Prospective Student'
  | 'Current Student'
  | 'Alumni / Community';

export type CookieConsentDecision = 'accepted_all' | 'essential_only' | 'custom';

export interface CookieConsentPreferences {
  version: string;
  necessary: true;
  functional: boolean;
  externalMedia: boolean;
  decision: CookieConsentDecision | null;
  updatedAt: string | null;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  role: NewsletterSubscriberRole;
  subscribedAt: string;
  consentAccepted?: boolean;
  consentAcceptedAt?: string;
  consentPolicyVersion?: string;
}

export interface AdmissionsInquiry {
  id: string;
  reference: string;
  parentName: string;
  phone: string;
  studentName: string;
  pathway: string;
  boardingOption: 'Full Boarding' | 'Day Scholar';
  submittedAt: string;
  consentAccepted?: boolean;
  consentAcceptedAt?: string;
  consentPolicyVersion?: string;
}

export interface ContactMessage {
  id: string;
  reference: string;
  name: string;
  phone: string;
  email: string;
  department: string;
  message: string;
  submittedAt: string;
  consentAccepted?: boolean;
  consentAcceptedAt?: string;
  consentPolicyVersion?: string;
}

export interface EventRsvpRecord {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  fullName: string;
  email: string;
  phone: string;
  guestCount: number;
  role: EventRsvpRole;
  targetAudience?: string;
  eligibilityDetail?: string;
  eligibilityConfirmed?: boolean;
  submittedAt: string;
  consentAccepted?: boolean;
  consentAcceptedAt?: string;
  consentPolicyVersion?: string;
}

export interface CloudinaryConfig {
  cloudName: string;
  uploadPreset: string;
  folder: string;
}

export interface SiteAvailabilityConfig {
  maintenanceMode: boolean;
  scope: 'entire-site' | 'home-only';
  headline: string;
  message: string;
  expectedReturn: string;
}

export type CloudSyncStatus = 'idle' | 'loading' | 'syncing' | 'synced' | 'error';

export interface SchoolCmsState {
  schoolProfile: SchoolProfile;
  history: SchoolHistory;
  coreValues: CoreValueItem[];
  leadershipTeam: LeadershipMember[];
  academicPathways: AcademicPathway[];
  academicDepartments: AcademicDepartment[];
  subjectTeachers: SubjectTeacher[];
  academicsSettings: AcademicsPageSettings;
  dailyTimetable: TimetableSlot[];
  feeSchedule: FeeStructureRow[];
  termDates: TermDateItem[];
  admissionsFaqs: AdmissionsFaqItem[];
  boardingHouses: BoardingHouseItem[];
  studentSocieties: StudentSocietyItem[];
  departmentContacts: DepartmentContact[];
  testimonials: TestimonialItem[];
  newsPosts: SchoolNewsPost[];
  announcements: SchoolAnnouncement[];
  events: SchoolEvent[];
  achievements: AchievementItem[];
  heroSlides: HeroSlide[];
  campusShowcaseItems: CampusShowcaseItem[];
  galleryItems: CampusGalleryItem[];
  externalPortals: ExternalPortalLink[];
  schoolPartners: SchoolPartner[];
  cloudinary: CloudinaryConfig;
  siteAvailability: SiteAvailabilityConfig;
  newsletterSubscribers: NewsletterSubscriber[];
  admissionsInquiries: AdmissionsInquiry[];
  contactMessages: ContactMessage[];
  eventRsvps: EventRsvpRecord[];
  seoByRoute: Record<PageRoute, PageSEOConfig>;
  lastUpdated: string;
}
