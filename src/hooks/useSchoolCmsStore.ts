import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ACADEMIC_DEPARTMENTS,
  ACADEMIC_PATHWAYS,
  ACHIEVEMENTS,
  ADMISSIONS_FAQS,
  BOARDING_HOUSES,
  CAMPUS_GALLERY_ITEMS,
  CAMPUS_SHOWCASE_ITEMS,
  CORE_VALUES,
  DAILY_TIMETABLE,
  DEFAULT_ACADEMICS_SETTINGS,
  DEFAULT_CLOUDINARY_CONFIG,
  DEFAULT_SITE_AVAILABILITY,
  DEPARTMENT_CONTACTS,
  EXTERNAL_PORTALS,
  FEE_SCHEDULE,
  HERO_SLIDES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_NEWS_POSTS,
  INITIAL_SCHOOL_PARTNERS,
  LEADERSHIP_TEAM,
  PAGE_SEO,
  SCHOOL_HISTORY,
  SCHOOL_PROFILE,
  STUDENT_SOCIETIES,
  SUBJECT_TEACHERS,
  TERM_DATES,
  TESTIMONIALS,
  UPCOMING_EVENTS,
} from '../data/schoolData';
import { testFirestoreConnection } from '../lib/firebase';
import {
  createAdmissionsInquiryDoc,
  createContactMessageDoc,
  createEventRsvpDoc,
  createNewsletterSubscriberDoc,
  deleteInboxDocument,
  fetchAdminInboxRecords,
  fetchLivePublicSiteContent,
  publishAllSiteSections,
  saveSiteContentSection,
  seedMissingSiteSections,
  type CloudAdminActor,
  type SiteSectionId,
} from '../lib/cmsFirestore';
import type {
  AcademicDepartment,
  AcademicPathway,
  AcademicsPageSettings,
  AchievementItem,
  AdmissionsFaqItem,
  AdmissionsInquiry,
  BoardingHouseItem,
  CampusGalleryItem,
  CampusShowcaseItem,
  CloudSyncStatus,
  CloudinaryConfig,
  ContactMessage,
  CoreValueItem,
  DepartmentContact,
  EventRsvpRecord,
  ExternalPortalLink,
  FeeStructureRow,
  HeroSlide,
  LeadershipMember,
  NewsletterSubscriber,
  NewsletterSubscriberRole,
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

const CMS_STORAGE_KEY = 'inkiito_manoh_cms_store_v2';
const LEGACY_CMS_KEY = 'inkiito_manoh_cms_store_v1';

export function createDefaultCmsState(): SchoolCmsState {
  return {
    schoolProfile: {
      ...SCHOOL_PROFILE,
      welcomeParagraphs: [...SCHOOL_PROFILE.welcomeParagraphs],
      joiningChecklist: [...SCHOOL_PROFILE.joiningChecklist],
      metrics: SCHOOL_PROFILE.metrics.map((m) => ({ ...m })),
      socialLinks: { ...(SCHOOL_PROFILE.socialLinks ?? {}) },
    },
    history: {
      ...SCHOOL_HISTORY,
      paragraphs: [...SCHOOL_HISTORY.paragraphs],
    },
    coreValues: CORE_VALUES.map((v) => ({ ...v })),
    leadershipTeam: LEADERSHIP_TEAM.map((m) => ({ ...m })),
    academicPathways: ACADEMIC_PATHWAYS.map((p) => ({
      ...p,
      tracks: [...p.tracks],
      coreSubjects: [...p.coreSubjects],
      careerDirections: [...p.careerDirections],
    })),
    academicDepartments: ACADEMIC_DEPARTMENTS.map((d) => ({
      ...d,
      subjects: [...d.subjects],
    })),
    subjectTeachers: SUBJECT_TEACHERS.map((t) => ({
      ...t,
      subjects: [...t.subjects],
    })),
    academicsSettings: {
      pathwaysHeader: { ...DEFAULT_ACADEMICS_SETTINGS.pathwaysHeader },
      departmentsHeader: { ...DEFAULT_ACADEMICS_SETTINGS.departmentsHeader },
      calendarHeader: { ...DEFAULT_ACADEMICS_SETTINGS.calendarHeader },
      advisoryTitle: DEFAULT_ACADEMICS_SETTINGS.advisoryTitle,
      advisoryDescription: DEFAULT_ACADEMICS_SETTINGS.advisoryDescription,
    },
    dailyTimetable: DAILY_TIMETABLE.map((t) => ({ ...t })),
    feeSchedule: FEE_SCHEDULE.map((f) => ({ ...f })),
    termDates: TERM_DATES.map((t) => ({ ...t })),
    admissionsFaqs: ADMISSIONS_FAQS.map((q) => ({ ...q })),
    boardingHouses: BOARDING_HOUSES.map((h) => ({ ...h })),
    studentSocieties: STUDENT_SOCIETIES.map((s) => ({ ...s })),
    departmentContacts: DEPARTMENT_CONTACTS.map((d) => ({ ...d })),
    testimonials: TESTIMONIALS.map((t) => ({ ...t })),
    newsPosts: INITIAL_NEWS_POSTS,
    announcements: INITIAL_ANNOUNCEMENTS,
    events: UPCOMING_EVENTS,
    achievements: ACHIEVEMENTS,
    heroSlides: HERO_SLIDES,
    campusShowcaseItems: CAMPUS_SHOWCASE_ITEMS,
    galleryItems: CAMPUS_GALLERY_ITEMS,
    externalPortals: EXTERNAL_PORTALS.map((p) => ({ ...p })),
    schoolPartners: INITIAL_SCHOOL_PARTNERS.map((p) => ({ ...p })),
    cloudinary: { ...DEFAULT_CLOUDINARY_CONFIG },
    siteAvailability: { ...DEFAULT_SITE_AVAILABILITY },
    newsletterSubscribers: [],
    admissionsInquiries: [],
    contactMessages: [],
    eventRsvps: [],
    seoByRoute: { ...PAGE_SEO },
    lastUpdated: new Date().toISOString(),
  };
}

function hydrateCmsState(parsed: Partial<SchoolCmsState>): SchoolCmsState {
  const defaults = createDefaultCmsState();
  const defaultCampusById = new Map(defaults.campusShowcaseItems.map((c) => [c.id, c]));
  const defaultEventById = new Map(defaults.events.map((e) => [e.id, e]));
  const defaultNewsById = new Map(defaults.newsPosts.map((n) => [n.id, n]));

  return {
    schoolProfile: parsed.schoolProfile
      ? {
          ...defaults.schoolProfile,
          ...parsed.schoolProfile,
          intakeLabel:
            parsed.schoolProfile.intakeLabel === '2027 Grade 10 Intake Open'
              ? defaults.schoolProfile.intakeLabel
              : parsed.schoolProfile.intakeLabel ?? defaults.schoolProfile.intakeLabel,
          mapsUrl:
            !parsed.schoolProfile.mapsUrl ||
            parsed.schoolProfile.mapsUrl ===
              'https://maps.google.com/?q=Kajiado+West,Kajiado+County,Kenya'
              ? defaults.schoolProfile.mapsUrl
              : parsed.schoolProfile.mapsUrl,
          directionsSummary:
            !parsed.schoolProfile.directionsSummary ||
            parsed.schoolProfile.directionsSummary ===
              'Located in Kajiado West Subcounty off the Magadi–Kiserian corridor. Accessible via Kiserian Town and public matatu routes to Kajiado West.'
              ? defaults.schoolProfile.directionsSummary
              : parsed.schoolProfile.directionsSummary,
          welcomeParagraphs: Array.isArray(parsed.schoolProfile.welcomeParagraphs)
            ? parsed.schoolProfile.welcomeParagraphs
            : defaults.schoolProfile.welcomeParagraphs,
          joiningChecklist: Array.isArray(parsed.schoolProfile.joiningChecklist)
            ? parsed.schoolProfile.joiningChecklist
            : defaults.schoolProfile.joiningChecklist,
          metrics: Array.isArray(parsed.schoolProfile.metrics)
            ? parsed.schoolProfile.metrics.map((m) => {
                if (m.value === '4 Houses' || /Residential Houses/i.test(m.label ?? '')) {
                  return {
                    label: 'Residential Dormitories',
                    value: '3 Dorms',
                    detail: 'Isavo · Mara · Amboseli',
                  };
                }
                if (m.value === '3 Tracks' || /CBE Pathways/i.test(m.label ?? '')) {
                  return {
                    label: 'CBE Pathways Offered',
                    value: '3 Pathways',
                    detail: '11 Subject Combinations',
                  };
                }
                return m;
              })
            : defaults.schoolProfile.metrics,
          socialLinks: parsed.schoolProfile.socialLinks
            ? {
                ...(defaults.schoolProfile.socialLinks ?? {}),
                ...parsed.schoolProfile.socialLinks,
              }
            : defaults.schoolProfile.socialLinks,
        }
      : defaults.schoolProfile,
    history: parsed.history
      ? {
          ...defaults.history,
          ...parsed.history,
          paragraphs: Array.isArray(parsed.history.paragraphs)
            ? parsed.history.paragraphs.map((p) =>
                /four residential houses/i.test(p)
                  ? p.replace(
                      /four residential houses/gi,
                      'three residential dormitories (Isavo, Mara, and Amboseli)'
                    )
                  : p
              )
            : defaults.history.paragraphs,
        }
      : defaults.history,
    coreValues: Array.isArray(parsed.coreValues) ? parsed.coreValues : defaults.coreValues,
    leadershipTeam: Array.isArray(parsed.leadershipTeam)
      ? parsed.leadershipTeam
      : defaults.leadershipTeam,
    academicPathways: Array.isArray(parsed.academicPathways)
      ? parsed.academicPathways.some(
          (p) =>
            !Array.isArray(p.combinations) ||
            p.combinations.length === 0 ||
            p.highlightMetric?.includes('2026 KSSSA') ||
            p.highlightMetric?.includes('KSSSA Rift Valley') ||
            p.tracks?.some((t) => /Aviation|French|Beadwork/i.test(t))
        )
        ? defaults.academicPathways
        : parsed.academicPathways
      : defaults.academicPathways,
    academicDepartments: Array.isArray(parsed.academicDepartments)
      ? parsed.academicDepartments.some(
          (d) =>
            Array.isArray(d.subjects) &&
            d.subjects.some((s) => /French|Robotics & Coding|Sports Physiology|Music/i.test(s))
        )
        ? defaults.academicDepartments
        : parsed.academicDepartments
      : defaults.academicDepartments,
    subjectTeachers: Array.isArray(parsed.subjectTeachers)
      ? parsed.subjectTeachers.some(
          (t) =>
            Array.isArray(t.subjects) &&
            t.subjects.some((s) => /French|Robotics & Coding|Sports Physiology|Music/i.test(s))
        )
        ? defaults.subjectTeachers
        : parsed.subjectTeachers.map((t) =>
            /\b(Ngong|Kilimanjaro|Amboseli|Mara)\s+House\b/i.test(t.responsibility ?? '')
              ? {
                  ...t,
                  responsibility: (t.responsibility ?? '')
                    .replace(/\bNgong House\b/gi, 'Isavo Dormitory')
                    .replace(/\bKilimanjaro House\b/gi, 'Isavo Dormitory')
                    .replace(/\bAmboseli House\b/gi, 'Amboseli Dormitory')
                    .replace(/\bMara House\b/gi, 'Mara Dormitory'),
                }
              : t
          )
      : defaults.subjectTeachers,
    academicsSettings: parsed.academicsSettings
      ? {
          pathwaysHeader: {
            ...defaults.academicsSettings.pathwaysHeader,
            ...(parsed.academicsSettings.pathwaysHeader ?? {}),
          },
          departmentsHeader: {
            ...defaults.academicsSettings.departmentsHeader,
            ...(parsed.academicsSettings.departmentsHeader ?? {}),
          },
          calendarHeader: {
            ...defaults.academicsSettings.calendarHeader,
            ...(parsed.academicsSettings.calendarHeader ?? {}),
          },
          advisoryTitle:
            typeof parsed.academicsSettings.advisoryTitle === 'string' &&
            parsed.academicsSettings.advisoryTitle.trim()
              ? parsed.academicsSettings.advisoryTitle
              : defaults.academicsSettings.advisoryTitle,
          advisoryDescription:
            typeof parsed.academicsSettings.advisoryDescription === 'string' &&
            parsed.academicsSettings.advisoryDescription.trim()
              ? parsed.academicsSettings.advisoryDescription
              : defaults.academicsSettings.advisoryDescription,
        }
      : defaults.academicsSettings,
    dailyTimetable: Array.isArray(parsed.dailyTimetable)
      ? parsed.dailyTimetable.some(
          (slot) =>
            slot.id === 'slot-lessons' || /50-minute/i.test(slot.details ?? '')
        )
        ? defaults.dailyTimetable
        : parsed.dailyTimetable
      : defaults.dailyTimetable,
    feeSchedule: Array.isArray(parsed.feeSchedule)
      ? parsed.feeSchedule.some((row) => row.id === 'fee-tuition' || row.boardingKes === '45,500')
        ? defaults.feeSchedule
        : parsed.feeSchedule
            .filter(
              (row) => row.id !== 'fee-lunch' && !/day\s*scholar/i.test(row.votehead ?? '')
            )
            .map(({ id, votehead, term1Kes, term2Kes, term3Kes, boardingKes, notes }) => ({
              id,
              votehead,
              ...(term1Kes ? { term1Kes } : {}),
              ...(term2Kes ? { term2Kes } : {}),
              ...(term3Kes ? { term3Kes } : {}),
              boardingKes,
              notes,
            }))
      : defaults.feeSchedule,
    termDates:
      Array.isArray(parsed.termDates) &&
      !(
        parsed.termDates.some(
          (t) => t.id === 'term-1-2027' && t.openingDate === 'Mon, 11 January 2027'
        ) &&
        parsed.termDates.some(
          (t) => t.id === 'term-3-2027' && t.closingDate === 'Fri, 29 October 2027'
        )
      )
        ? parsed.termDates
        : defaults.termDates,
    admissionsFaqs: Array.isArray(parsed.admissionsFaqs)
      ? (() => {
          const defaultById = new Map(defaults.admissionsFaqs.map((f) => [f.id, f]));
          const upgraded: AdmissionsFaqItem[] = [];
          let addedNewScheduleFaqs = parsed.admissionsFaqs.some(
            (f) => f.id === 'faq-transfers-continuing' || f.id === 'faq-reporting-dates'
          );

          for (const item of parsed.admissionsFaqs) {
            if (item.id === 'faq-intake-dates') {
              const isStaleIntake = /5 December 2026|admissions open every November/i.test(
                item.answer ?? ''
              );
              if (isStaleIntake) {
                if (!addedNewScheduleFaqs) {
                  const transferFaq = defaultById.get('faq-transfers-continuing');
                  const reportingFaq = defaultById.get('faq-reporting-dates');
                  if (transferFaq) upgraded.push(transferFaq);
                  if (reportingFaq) upgraded.push(reportingFaq);
                  addedNewScheduleFaqs = true;
                }
                continue;
              }
            }

            if (
              item.id === 'faq-grade10-placement' &&
              /direct school inquiries/i.test(item.answer ?? '')
            ) {
              upgraded.push(defaultById.get('faq-grade10-placement') ?? item);
              continue;
            }
            if (
              item.id === 'faq-campus-visit' &&
              /scheduled Open Day|before applying/i.test(item.answer ?? '')
            ) {
              upgraded.push(defaultById.get('faq-campus-visit') ?? item);
              continue;
            }
            if (
              item.id === 'faq-required-docs' &&
              /Applicants must present|accompany an application/i.test(
                `${item.question ?? ''} ${item.answer ?? ''}`
              )
            ) {
              upgraded.push(defaultById.get('faq-required-docs') ?? item);
              continue;
            }
            if (
              item.id === 'faq-fees-bursaries' &&
              /45,500|Equity Bank Kajiado Branch|15,000/i.test(item.answer ?? '')
            ) {
              upgraded.push(defaultById.get('faq-fees-bursaries') ?? item);
              continue;
            }
            if (
              item.id === 'faq-boarding-visiting' &&
              /Ngong|Kilimanjaro|four houses/i.test(item.answer ?? '')
            ) {
              upgraded.push(defaultById.get('faq-boarding-visiting') ?? item);
              continue;
            }
            if (
              item.id === 'faq-phones-devices' &&
              /48-seat ICT studio|not permitted on campus/i.test(
                `${item.question ?? ''} ${item.answer ?? ''}`
              )
            ) {
              upgraded.push(defaultById.get('faq-phones-devices') ?? item);
              continue;
            }
            if (
              item.id === 'faq-reporting-dates' &&
              /Term 1 reporting is expected in January 2027\./i.test(item.answer ?? '')
            ) {
              upgraded.push(defaultById.get('faq-reporting-dates') ?? item);
              continue;
            }
            upgraded.push(item);
          }

          if (!upgraded.some((f) => f.id === 'faq-grade10-revision')) {
            const revisionFaq = defaultById.get('faq-grade10-revision');
            if (revisionFaq) {
              const placementIdx = upgraded.findIndex((f) => f.id === 'faq-grade10-placement');
              if (placementIdx >= 0) {
                upgraded.splice(placementIdx + 1, 0, revisionFaq);
              } else {
                upgraded.unshift(revisionFaq);
              }
            }
          }
          return upgraded;
        })()
      : defaults.admissionsFaqs,
    boardingHouses: Array.isArray(parsed.boardingHouses)
      ? parsed.boardingHouses.some((h) => h.id === 'house-ngong') &&
        parsed.boardingHouses.some((h) => h.id === 'house-kilimanjaro')
        ? defaults.boardingHouses
        : parsed.boardingHouses
      : defaults.boardingHouses,
    studentSocieties: Array.isArray(parsed.studentSocieties)
      ? parsed.studentSocieties
      : defaults.studentSocieties,
    departmentContacts: Array.isArray(parsed.departmentContacts)
      ? parsed.departmentContacts
      : defaults.departmentContacts,
    testimonials: Array.isArray(parsed.testimonials)
      ? parsed.testimonials
      : defaults.testimonials,
    // Respect empty arrays intentionally cleared in Admin CMS — no length > 0 false fallback
    newsPosts: Array.isArray(parsed.newsPosts)
      ? parsed.newsPosts.map((post) =>
          post.id === 'news-prefects-leadership-camp' &&
          /Ngong|Kilimanjaro/i.test(post.excerpt ?? '')
            ? {
                ...post,
                excerpt: defaultNewsById.get(post.id)?.excerpt ?? post.excerpt,
              }
            : post
        )
      : defaults.newsPosts,
    announcements: Array.isArray(parsed.announcements)
      ? parsed.announcements.map((item) =>
          item.id === 'ann-2027-intake-advert' &&
          /Applications are now open/i.test(item.body ?? '')
            ? defaults.announcements.find((a) => a.id === 'ann-2027-reporting-notice') ?? item
            : item
        )
      : defaults.announcements,
    events: Array.isArray(parsed.events)
      ? parsed.events
          .filter((evt) => !(evt.id === 'evt-open-day' && evt.isoDate === '2026-12-05'))
          .map((evt) =>
            evt.id === 'evt-athletics-gala' && /Ngong|Kilimanjaro/i.test(evt.description ?? '')
              ? {
                  ...evt,
                  description: defaultEventById.get(evt.id)?.description ?? evt.description,
                }
              : evt
          )
      : defaults.events,
    achievements: Array.isArray(parsed.achievements)
      ? parsed.achievements
      : defaults.achievements,
    heroSlides: Array.isArray(parsed.heroSlides)
      ? parsed.heroSlides.map((slide) =>
          slide.id === 'slide-open-day' && /5 December 2026/i.test(slide.kicker ?? '')
            ? defaults.heroSlides.find((s) => s.id === 'slide-grade10-reporting') ?? slide
            : slide
        )
      : defaults.heroSlides,
    campusShowcaseItems: Array.isArray(parsed.campusShowcaseItems)
      ? parsed.campusShowcaseItems.map((item) =>
          (item.id === 'campus-football' || item.id === 'campus-cultural') &&
          /Ngong|Kilimanjaro|four residential/i.test(`${item.caption ?? ''} ${item.description ?? ''}`)
            ? {
                ...item,
                caption: defaultCampusById.get(item.id)?.caption ?? item.caption,
                description: defaultCampusById.get(item.id)?.description ?? item.description,
              }
            : item
        )
      : defaults.campusShowcaseItems,
    galleryItems: Array.isArray(parsed.galleryItems)
      ? parsed.galleryItems
      : defaults.galleryItems,
    externalPortals: Array.isArray(parsed.externalPortals)
      ? parsed.externalPortals
      : defaults.externalPortals,
    schoolPartners: Array.isArray(parsed.schoolPartners)
      ? parsed.schoolPartners
      : defaults.schoolPartners,
    cloudinary: parsed.cloudinary
      ? {
          cloudName:
            typeof parsed.cloudinary.cloudName === 'string' && parsed.cloudinary.cloudName.trim()
              ? parsed.cloudinary.cloudName
              : defaults.cloudinary.cloudName,
          uploadPreset:
            typeof parsed.cloudinary.uploadPreset === 'string' &&
            parsed.cloudinary.uploadPreset.trim()
              ? parsed.cloudinary.uploadPreset
              : defaults.cloudinary.uploadPreset,
          folder:
            typeof parsed.cloudinary.folder === 'string' && parsed.cloudinary.folder.trim()
              ? parsed.cloudinary.folder
              : defaults.cloudinary.folder,
        }
      : defaults.cloudinary,
    siteAvailability: parsed.siteAvailability
      ? {
          maintenanceMode: Boolean(parsed.siteAvailability.maintenanceMode),
          scope:
            parsed.siteAvailability.scope === 'home-only' ? 'home-only' : 'entire-site',
          headline:
            typeof parsed.siteAvailability.headline === 'string' &&
            parsed.siteAvailability.headline.trim()
              ? parsed.siteAvailability.headline
              : defaults.siteAvailability.headline,
          message:
            typeof parsed.siteAvailability.message === 'string' &&
            parsed.siteAvailability.message.trim()
              ? parsed.siteAvailability.message
              : defaults.siteAvailability.message,
          expectedReturn:
            typeof parsed.siteAvailability.expectedReturn === 'string' &&
            parsed.siteAvailability.expectedReturn.trim()
              ? parsed.siteAvailability.expectedReturn
              : defaults.siteAvailability.expectedReturn,
        }
      : defaults.siteAvailability,
    newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers)
      ? parsed.newsletterSubscribers
      : defaults.newsletterSubscribers,
    admissionsInquiries: Array.isArray(parsed.admissionsInquiries)
      ? parsed.admissionsInquiries
      : defaults.admissionsInquiries,
    contactMessages: Array.isArray(parsed.contactMessages)
      ? parsed.contactMessages
      : defaults.contactMessages,
    eventRsvps: Array.isArray(parsed.eventRsvps) ? parsed.eventRsvps : defaults.eventRsvps,
    seoByRoute: {
      ...defaults.seoByRoute,
      ...(parsed.seoByRoute ?? {}),
    },
    lastUpdated: parsed.lastUpdated ?? defaults.lastUpdated,
  };
}

function loadInitialCmsState(): SchoolCmsState {
  const defaults = createDefaultCmsState();
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (raw) {
      return hydrateCmsState(JSON.parse(raw) as Partial<SchoolCmsState>);
    }
    const legacyRaw = window.localStorage.getItem(LEGACY_CMS_KEY);
    if (legacyRaw) {
      return hydrateCmsState(JSON.parse(legacyRaw) as Partial<SchoolCmsState>);
    }
  } catch {
    return defaults;
  }
  return defaults;
}

function escapeCsv(val: string): string {
  return `"${val.replace(/"/g, '""')}"`;
}

function triggerFileDownload(filename: string, mimeType: string, contents: string) {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const SECTION_KEYS: Record<SiteSectionId, (keyof SchoolCmsState)[]> = {
  identity: [
    'schoolProfile',
    'history',
    'coreValues',
    'leadershipTeam',
    'testimonials',
    'externalPortals',
    'schoolPartners',
  ],
  academics: [
    'academicPathways',
    'academicDepartments',
    'subjectTeachers',
    'academicsSettings',
    'dailyTimetable',
    'feeSchedule',
    'termDates',
    'admissionsFaqs',
    'boardingHouses',
    'studentSocieties',
    'departmentContacts',
  ],
  bulletins: ['newsPosts', 'announcements', 'events', 'achievements'],
  media: ['heroSlides', 'campusShowcaseItems', 'galleryItems'],
  settings: ['seoByRoute', 'cloudinary', 'siteAvailability'],
};

function mergeCloudPatchPreservingDirty(
  prev: SchoolCmsState,
  patch: Partial<SchoolCmsState>,
  dirtySections: Set<SiteSectionId>
): SchoolCmsState | null {
  const cleanPatch: Partial<SchoolCmsState> = { ...patch };
  for (const sectionId of dirtySections) {
    for (const key of SECTION_KEYS[sectionId]) {
      delete cleanPatch[key];
    }
  }
  if (dirtySections.size > 0) {
    delete cleanPatch.lastUpdated;
  }

  const candidate = hydrateCmsState({
    ...prev,
    ...cleanPatch,
    admissionsInquiries: prev.admissionsInquiries,
    contactMessages: prev.contactMessages,
    eventRsvps: prev.eventRsvps,
    newsletterSubscribers: prev.newsletterSubscribers,
  });

  // Skip updating React state when all synced content keys are identical
  const changed = (Object.keys(SECTION_KEYS) as SiteSectionId[]).some((sectionId) => {
    if (dirtySections.has(sectionId)) return false;
    return SECTION_KEYS[sectionId].some(
      (key) => JSON.stringify(prev[key]) !== JSON.stringify(candidate[key])
    );
  });

  return changed ? candidate : null;
}

export function useSchoolCmsStore() {
  const [cms, setCms] = useState<SchoolCmsState>(() => loadInitialCmsState());
  const cmsRef = useRef<SchoolCmsState>(cms);
  cmsRef.current = cms;

  const cloudActorRef = useRef<CloudAdminActor | null>(null);
  const seededForUidRef = useRef<string | null>(null);
  const lastSyncSectionRef = useRef<SiteSectionId | 'all'>('all');
  const dirtySectionsRef = useRef<Set<SiteSectionId>>(new Set());
  const lastLocalMutationAtRef = useRef<number>(0);
  const lastCloudFetchAtRef = useRef<number>(0);
  const isFetchingLiveContentRef = useRef<boolean>(false);
  const isSyncingCloudRef = useRef<boolean>(false);

  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>('idle');
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<string | null>(null);
  const [isRefreshingInbox, setIsRefreshingInbox] = useState(false);

  // Persist locally as offline/fast-boot cache
  useEffect(() => {
    try {
      window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(cms));
    } catch {
      // Ignore browser storage quota errors cleanly
    }
  }, [cms]);

  const refreshLiveContentFromCloud = useCallback(async (force = false) => {
    if (isFetchingLiveContentRef.current || isSyncingCloudRef.current) return;
    const now = Date.now();
    if (!force && now - lastLocalMutationAtRef.current < 10_000) return;
    if (!force && now - lastCloudFetchAtRef.current < 15_000) return;

    isFetchingLiveContentRef.current = true;
    try {
      const { patch, syncedCount, error } = await fetchLivePublicSiteContent();
      lastCloudFetchAtRef.current = Date.now();

      if (error) return;
      if (syncedCount > 0 && (force || Date.now() - lastLocalMutationAtRef.current >= 10_000)) {
        setCms((prev) => {
          const merged = mergeCloudPatchPreservingDirty(
            prev,
            patch,
            dirtySectionsRef.current
          );
          if (!merged) return prev;
          cmsRef.current = merged;
          return merged;
        });
        setCloudSyncStatus((prevStatus) =>
          dirtySectionsRef.current.size > 0 && prevStatus === 'error' ? prevStatus : 'synced'
        );
        setLastCloudSyncAt(new Date().toISOString());
      }
    } finally {
      isFetchingLiveContentRef.current = false;
    }
  }, []);

  // Immediate public site content hydration (no blocking connection pre-flight)
  useEffect(() => {
    let active = true;
    (async () => {
      isFetchingLiveContentRef.current = true;
      try {
        const { patch, syncedCount, error } = await fetchLivePublicSiteContent();
        lastCloudFetchAtRef.current = Date.now();
        if (!active) return;

        if (error) {
          void testFirestoreConnection();
          setCloudSyncError(error);
          setCloudSyncStatus('error');
          return;
        }

        if (syncedCount > 0) {
          setCms((prev) => {
            const merged = mergeCloudPatchPreservingDirty(
              prev,
              patch,
              dirtySectionsRef.current
            );
            if (!merged) return prev;
            cmsRef.current = merged;
            return merged;
          });
          setCloudSyncStatus((prevStatus) =>
            dirtySectionsRef.current.size > 0 && prevStatus === 'error' ? prevStatus : 'synced'
          );
          setLastCloudSyncAt(new Date().toISOString());
        }
      } finally {
        isFetchingLiveContentRef.current = false;
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Cross-tab instant localStorage sync + throttled background cloud refresh on focus/visibility
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== CMS_STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as Partial<SchoolCmsState>;
        if (!parsed || typeof parsed !== 'object') return;
        const hydrated = hydrateCmsState(parsed);
        cmsRef.current = hydrated;
        setCms(hydrated);
      } catch {
        // Ignore malformed cross-tab storage payloads
      }
    };

    const handleFocus = () => {
      void refreshLiveContentFromCloud(false);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshLiveContentFromCloud(false);
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [refreshLiveContentFromCloud]);

  const stamp = () => new Date().toISOString();

  const pushSectionInBackground = useCallback(
    async (
      section: SiteSectionId | 'all',
      snapshot: SchoolCmsState
    ): Promise<{ ok: boolean; error?: string }> => {
      const actor = cloudActorRef.current;
      if (!actor) {
        return {
          ok: false,
          error: 'Sign in as an authorized administrator to publish changes to Firestore.',
        };
      }

      lastSyncSectionRef.current = section;
      isSyncingCloudRef.current = true;
      setCloudSyncStatus('syncing');
      setCloudSyncError(null);

      try {
        if (section === 'all') {
          await publishAllSiteSections(snapshot, actor);
          dirtySectionsRef.current.clear();
        } else {
          await saveSiteContentSection(section, snapshot, actor);
          dirtySectionsRef.current.delete(section);
        }
        lastCloudFetchAtRef.current = Date.now();
        setCloudSyncStatus('synced');
        setLastCloudSyncAt(new Date().toISOString());
        return { ok: true };
      } catch (err) {
        const raw = err instanceof Error ? err.message : 'Unable to save live changes to cloud.';
        let readable = raw;
        try {
          const parsed = JSON.parse(raw) as { error?: string };
          if (parsed?.error) readable = parsed.error;
        } catch {
          // Keep plain error message
        }
        setCloudSyncStatus('error');
        setCloudSyncError(readable);
        return { ok: false, error: readable };
      } finally {
        isSyncingCloudRef.current = false;
      }
    },
    []
  );

  const mutateSection = useCallback(
    (
      section: SiteSectionId | 'all',
      updater: (prev: SchoolCmsState) => SchoolCmsState
    ): Promise<{ ok: boolean; error?: string }> => {
      lastLocalMutationAtRef.current = Date.now();
      if (section === 'all') {
        (Object.keys(SECTION_KEYS) as SiteSectionId[]).forEach((id) =>
          dirtySectionsRef.current.add(id)
        );
      } else {
        dirtySectionsRef.current.add(section);
      }
      const next = updater(cmsRef.current);
      cmsRef.current = next;
      setCms(next);
      return pushSectionInBackground(section, next);
    },
    [pushSectionInBackground]
  );

  const refreshInboxFromCloud = useCallback(async (): Promise<void> => {
    if (!cloudActorRef.current) return;
    setIsRefreshingInbox(true);
    try {
      const cloudInbox = await fetchAdminInboxRecords();
      setCms((prev) => {
        const next: SchoolCmsState = {
          ...prev,
          admissionsInquiries: cloudInbox.admissionsInquiries,
          contactMessages: cloudInbox.contactMessages,
          eventRsvps: cloudInbox.eventRsvps,
          newsletterSubscribers: cloudInbox.newsletterSubscribers,
        };
        cmsRef.current = next;
        return next;
      });
    } finally {
      setIsRefreshingInbox(false);
    }
  }, []);

  const setCloudAdminActor = useCallback(
    (actor: CloudAdminActor | null) => {
      cloudActorRef.current = actor;
      if (!actor) {
        seededForUidRef.current = null;
        return;
      }
      if (seededForUidRef.current === actor.uid) return;
      seededForUidRef.current = actor.uid;

      void (async () => {
        isSyncingCloudRef.current = true;
        setCloudSyncStatus('syncing');
        setCloudSyncError(null);
        try {
          await seedMissingSiteSections(cmsRef.current, actor);
          const { patch, syncedCount } = await fetchLivePublicSiteContent();
          lastCloudFetchAtRef.current = Date.now();
          if (syncedCount > 0) {
            setCms((prev) => {
              const merged = mergeCloudPatchPreservingDirty(
                prev,
                patch,
                dirtySectionsRef.current
              );
              if (!merged) return prev;
              cmsRef.current = merged;
              return merged;
            });
          }
          await refreshInboxFromCloud();
          setCloudSyncStatus(dirtySectionsRef.current.size > 0 ? 'error' : 'synced');
          setLastCloudSyncAt(new Date().toISOString());
        } catch (err) {
          setCloudSyncStatus('error');
          setCloudSyncError(
            err instanceof Error ? err.message : 'Unable to synchronize live admin workspace.'
          );
        } finally {
          isSyncingCloudRef.current = false;
        }
      })();
    },
    [refreshInboxFromCloud]
  );

  const publishAllToCloud = useCallback(async (): Promise<void> => {
    const actor = cloudActorRef.current;
    if (!actor) {
      throw new Error('Sign in as an authorized administrator to publish live to Firestore.');
    }
    isSyncingCloudRef.current = true;
    lastLocalMutationAtRef.current = Date.now();
    setCloudSyncStatus('syncing');
    setCloudSyncError(null);
    try {
      await publishAllSiteSections(cmsRef.current, actor);
      dirtySectionsRef.current.clear();
      lastCloudFetchAtRef.current = Date.now();
      setCloudSyncStatus('synced');
      setLastCloudSyncAt(new Date().toISOString());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to publish CMS state.';
      setCloudSyncStatus('error');
      setCloudSyncError(msg);
      throw err;
    } finally {
      isSyncingCloudRef.current = false;
    }
  }, []);

  const retryCloudSync = useCallback(async () => {
    await pushSectionInBackground(lastSyncSectionRef.current, cmsRef.current);
  }, [pushSectionInBackground]);

  // ==================== IDENTITY SECTION ====================
  const updateSchoolProfile = (nextProfile: SchoolProfile) =>
    mutateSection('identity', (prev) => ({
      ...prev,
      schoolProfile: nextProfile,
      lastUpdated: stamp(),
    }));

  const updateHistory = (nextHistory: SchoolHistory) =>
    mutateSection('identity', (prev) => ({
      ...prev,
      history: nextHistory,
      lastUpdated: stamp(),
    }));

  const updateCoreValues = (nextValues: CoreValueItem[]) =>
    mutateSection('identity', (prev) => ({
      ...prev,
      coreValues: nextValues,
      lastUpdated: stamp(),
    }));

  const updateLeadershipTeam = (nextTeam: LeadershipMember[]) =>
    mutateSection('identity', (prev) => ({
      ...prev,
      leadershipTeam: nextTeam,
      lastUpdated: stamp(),
    }));

  const updateTestimonials = (nextTestimonials: TestimonialItem[]) =>
    mutateSection('identity', (prev) => ({
      ...prev,
      testimonials: nextTestimonials,
      lastUpdated: stamp(),
    }));

  const updateExternalPortals = (nextPortals: ExternalPortalLink[]) =>
    mutateSection('identity', (prev) => ({
      ...prev,
      externalPortals: nextPortals,
      lastUpdated: stamp(),
    }));

  const updateSchoolPartners = (nextPartners: SchoolPartner[]) =>
    mutateSection('identity', (prev) => ({
      ...prev,
      schoolPartners: nextPartners,
      lastUpdated: stamp(),
    }));

  // ==================== ACADEMICS SECTION ====================
  const updateAcademicPathways = (nextPathways: AcademicPathway[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      academicPathways: nextPathways,
      lastUpdated: stamp(),
    }));
  };

  const updateAcademicDepartments = (nextDepartments: AcademicDepartment[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      academicDepartments: nextDepartments,
      lastUpdated: stamp(),
    }));
  };

  const updateSubjectTeachers = (nextTeachers: SubjectTeacher[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      subjectTeachers: nextTeachers,
      lastUpdated: stamp(),
    }));
  };

  const updateAcademicFacultyCatalog = (
    nextDepartments: AcademicDepartment[],
    nextTeachers: SubjectTeacher[]
  ) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      academicDepartments: nextDepartments,
      subjectTeachers: nextTeachers,
      lastUpdated: stamp(),
    }));
  };

  const updateAcademicsSettings = (nextSettings: AcademicsPageSettings) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      academicsSettings: nextSettings,
      lastUpdated: stamp(),
    }));
  };

  const updateDailyTimetable = (nextTimetable: TimetableSlot[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      dailyTimetable: nextTimetable,
      lastUpdated: stamp(),
    }));
  };

  const updateFeeSchedule = (nextFees: FeeStructureRow[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      feeSchedule: nextFees,
      lastUpdated: stamp(),
    }));
  };

  const updateTermDates = (nextTermDates: TermDateItem[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      termDates: nextTermDates,
      lastUpdated: stamp(),
    }));
  };

  const updateAdmissionsFaqs = (nextFaqs: AdmissionsFaqItem[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      admissionsFaqs: nextFaqs,
      lastUpdated: stamp(),
    }));
  };

  const updateBoardingHouses = (nextHouses: BoardingHouseItem[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      boardingHouses: nextHouses,
      lastUpdated: stamp(),
    }));
  };

  const updateStudentSocieties = (nextSocieties: StudentSocietyItem[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      studentSocieties: nextSocieties,
      lastUpdated: stamp(),
    }));
  };

  const updateDepartmentContacts = (nextContacts: DepartmentContact[]) => {
    mutateSection('academics', (prev) => ({
      ...prev,
      departmentContacts: nextContacts,
      lastUpdated: stamp(),
    }));
  };

  // ==================== BULLETINS SECTION (NEWS, NOTICES, EVENTS, ACHIEVEMENTS) ====================
  const addNewsPost = (post: SchoolNewsPost) =>
    mutateSection('bulletins', (prev) => ({
      ...prev,
      newsPosts: [post, ...prev.newsPosts],
      lastUpdated: stamp(),
    }));

  const updateNewsPost = (updated: SchoolNewsPost) =>
    mutateSection('bulletins', (prev) => ({
      ...prev,
      newsPosts: prev.newsPosts.map((item) => (item.id === updated.id ? updated : item)),
      lastUpdated: stamp(),
    }));

  const deleteNewsPost = (id: string) =>
    mutateSection('bulletins', (prev) => ({
      ...prev,
      newsPosts: prev.newsPosts.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));

  const addAnnouncement = (newItem: SchoolAnnouncement) => {
    mutateSection('bulletins', (prev) => {
      const normalized = newItem.pinned
        ? prev.announcements.map((item) => ({ ...item, pinned: false }))
        : prev.announcements;
      return {
        ...prev,
        announcements: [newItem, ...normalized],
        lastUpdated: stamp(),
      };
    });
  };

  const updateAnnouncement = (updated: SchoolAnnouncement) => {
    mutateSection('bulletins', (prev) => {
      const normalized = updated.pinned
        ? prev.announcements.map((item) =>
            item.id === updated.id ? updated : { ...item, pinned: false }
          )
        : prev.announcements.map((item) => (item.id === updated.id ? updated : item));
      return {
        ...prev,
        announcements: normalized,
        lastUpdated: stamp(),
      };
    });
  };

  const togglePinAnnouncement = (id: string) => {
    mutateSection('bulletins', (prev) => {
      const target = prev.announcements.find((item) => item.id === id);
      const willPin = !(target?.pinned ?? false);
      return {
        ...prev,
        announcements: prev.announcements.map((item) => ({
          ...item,
          pinned: item.id === id ? willPin : willPin ? false : item.pinned,
        })),
        lastUpdated: stamp(),
      };
    });
  };

  const deleteAnnouncement = (id: string) => {
    mutateSection('bulletins', (prev) => ({
      ...prev,
      announcements: prev.announcements.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  const addEvent = (evt: SchoolEvent) => {
    mutateSection('bulletins', (prev) => ({
      ...prev,
      events: [evt, ...prev.events],
      lastUpdated: stamp(),
    }));
  };

  const updateEvent = (updated: SchoolEvent) => {
    mutateSection('bulletins', (prev) => ({
      ...prev,
      events: prev.events.map((item) => (item.id === updated.id ? updated : item)),
      lastUpdated: stamp(),
    }));
  };

  const deleteEvent = (id: string) => {
    mutateSection('bulletins', (prev) => ({
      ...prev,
      events: prev.events.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  const addAchievement = (ach: AchievementItem) => {
    mutateSection('bulletins', (prev) => ({
      ...prev,
      achievements: [ach, ...prev.achievements],
      lastUpdated: stamp(),
    }));
  };

  const updateAchievement = (updated: AchievementItem) => {
    mutateSection('bulletins', (prev) => ({
      ...prev,
      achievements: prev.achievements.map((item) => (item.id === updated.id ? updated : item)),
      lastUpdated: stamp(),
    }));
  };

  const deleteAchievement = (id: string) => {
    mutateSection('bulletins', (prev) => ({
      ...prev,
      achievements: prev.achievements.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  // ==================== MEDIA SECTION (HERO & GALLERY) ====================
  const addHeroSlide = (slide: HeroSlide) => {
    mutateSection('media', (prev) => ({
      ...prev,
      heroSlides: [...prev.heroSlides, slide],
      lastUpdated: stamp(),
    }));
  };

  const updateHeroSlide = (updated: HeroSlide) => {
    mutateSection('media', (prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s) => (s.id === updated.id ? updated : s)),
      lastUpdated: stamp(),
    }));
  };

  const deleteHeroSlide = (id: string) => {
    mutateSection('media', (prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((s) => s.id !== id),
      lastUpdated: stamp(),
    }));
  };

  const replaceHeroSlides = (slides: HeroSlide[]) => {
    mutateSection('media', (prev) => ({
      ...prev,
      heroSlides: slides,
      lastUpdated: stamp(),
    }));
  };

  const addCampusShowcaseItem = (item: CampusShowcaseItem) => {
    mutateSection('media', (prev) => ({
      ...prev,
      campusShowcaseItems: [item, ...prev.campusShowcaseItems],
      lastUpdated: stamp(),
    }));
  };

  const updateCampusShowcaseItem = (updated: CampusShowcaseItem) => {
    mutateSection('media', (prev) => ({
      ...prev,
      campusShowcaseItems: prev.campusShowcaseItems.map((item) =>
        item.id === updated.id ? updated : item
      ),
      lastUpdated: stamp(),
    }));
  };

  const deleteCampusShowcaseItem = (id: string) => {
    mutateSection('media', (prev) => ({
      ...prev,
      campusShowcaseItems: prev.campusShowcaseItems.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  const addGalleryItem = (item: CampusGalleryItem) => {
    mutateSection('media', (prev) => ({
      ...prev,
      galleryItems: [item, ...prev.galleryItems],
      lastUpdated: stamp(),
    }));
  };

  const addGalleryItemsBatch = (items: CampusGalleryItem[]) => {
    if (items.length === 0) return;
    mutateSection('media', (prev) => ({
      ...prev,
      galleryItems: [...items, ...prev.galleryItems],
      lastUpdated: stamp(),
    }));
  };

  const updateGalleryItem = (updated: CampusGalleryItem) => {
    mutateSection('media', (prev) => ({
      ...prev,
      galleryItems: prev.galleryItems.map((item) => (item.id === updated.id ? updated : item)),
      lastUpdated: stamp(),
    }));
  };

  const deleteGalleryItem = (id: string) => {
    mutateSection('media', (prev) => ({
      ...prev,
      galleryItems: prev.galleryItems.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  // ==================== SETTINGS SECTION (SEO, CLOUDINARY & SITE AVAILABILITY) ====================
  const updatePageSeo = (route: PageRoute, config: PageSEOConfig) => {
    mutateSection('settings', (prev) => ({
      ...prev,
      seoByRoute: {
        ...prev.seoByRoute,
        [route]: config,
      },
      lastUpdated: stamp(),
    }));
  };

  const updateCloudinaryConfig = (nextConfig: CloudinaryConfig) => {
    mutateSection('settings', (prev) => ({
      ...prev,
      cloudinary: {
        cloudName: nextConfig.cloudName.trim(),
        uploadPreset: nextConfig.uploadPreset.trim(),
        folder: nextConfig.folder.trim() || 'inkiito-manoh',
      },
      lastUpdated: stamp(),
    }));
  };

  const updateSiteAvailability = (nextConfig: SiteAvailabilityConfig) => {
    mutateSection('settings', (prev) => ({
      ...prev,
      siteAvailability: {
        maintenanceMode: Boolean(nextConfig.maintenanceMode),
        scope: nextConfig.scope === 'home-only' ? 'home-only' : 'entire-site',
        headline: nextConfig.headline.trim() || DEFAULT_SITE_AVAILABILITY.headline,
        message: nextConfig.message.trim() || DEFAULT_SITE_AVAILABILITY.message,
        expectedReturn:
          nextConfig.expectedReturn.trim() || DEFAULT_SITE_AVAILABILITY.expectedReturn,
      },
      lastUpdated: stamp(),
    }));
  };

  // ==================== PUBLIC FORM SUBMISSIONS (LIVE FIRESTORE) ====================
  const addAdmissionsInquiry = async (
    payload: Omit<AdmissionsInquiry, 'id' | 'reference' | 'submittedAt'>
  ): Promise<AdmissionsInquiry> => {
    const record = await createAdmissionsInquiryDoc(payload);
    setCms((prev) => {
      const next = {
        ...prev,
        admissionsInquiries: [record, ...prev.admissionsInquiries],
        lastUpdated: stamp(),
      };
      cmsRef.current = next;
      return next;
    });
    return record;
  };

  const deleteAdmissionsInquiry = async (id: string) => {
    if (cloudActorRef.current) {
      await deleteInboxDocument('admissions_inquiries', id);
    }
    setCms((prev) => {
      const next = {
        ...prev,
        admissionsInquiries: prev.admissionsInquiries.filter((item) => item.id !== id),
        lastUpdated: stamp(),
      };
      cmsRef.current = next;
      return next;
    });
  };

  const exportAdmissionsInquiriesCsv = () => {
    const header =
      'Reference,Parent Name,Phone,Student Name,Pathway,Boarding Option,Submitted At,Consent Accepted,Consent Timestamp,Policy Version';
    const rows = cms.admissionsInquiries.map((r) =>
      [
        escapeCsv(r.reference),
        escapeCsv(r.parentName),
        escapeCsv(r.phone),
        escapeCsv(r.studentName),
        escapeCsv(r.pathway),
        escapeCsv(r.boardingOption),
        escapeCsv(r.submittedAt),
        escapeCsv(r.consentAccepted ? 'Yes' : 'Pre-consent archive'),
        escapeCsv(r.consentAcceptedAt ?? ''),
        escapeCsv(r.consentPolicyVersion ?? ''),
      ].join(',')
    );
    triggerFileDownload(
      'inkiito-manoh-admissions-inquiries.csv',
      'text/csv;charset=utf-8',
      [header, ...rows].join('\n')
    );
  };

  const addContactMessage = async (
    payload: Omit<ContactMessage, 'id' | 'reference' | 'submittedAt'>
  ): Promise<ContactMessage> => {
    const record = await createContactMessageDoc(payload);
    setCms((prev) => {
      const next = {
        ...prev,
        contactMessages: [record, ...prev.contactMessages],
        lastUpdated: stamp(),
      };
      cmsRef.current = next;
      return next;
    });
    return record;
  };

  const deleteContactMessage = async (id: string) => {
    if (cloudActorRef.current) {
      await deleteInboxDocument('contact_messages', id);
    }
    setCms((prev) => {
      const next = {
        ...prev,
        contactMessages: prev.contactMessages.filter((item) => item.id !== id),
        lastUpdated: stamp(),
      };
      cmsRef.current = next;
      return next;
    });
  };

  const exportContactMessagesCsv = () => {
    const header =
      'Reference,Sender Name,Phone,Email,Department,Message,Submitted At,Consent Accepted,Consent Timestamp,Policy Version';
    const rows = cms.contactMessages.map((r) =>
      [
        escapeCsv(r.reference),
        escapeCsv(r.name),
        escapeCsv(r.phone),
        escapeCsv(r.email),
        escapeCsv(r.department),
        escapeCsv(r.message),
        escapeCsv(r.submittedAt),
        escapeCsv(r.consentAccepted ? 'Yes' : 'Pre-consent archive'),
        escapeCsv(r.consentAcceptedAt ?? ''),
        escapeCsv(r.consentPolicyVersion ?? ''),
      ].join(',')
    );
    triggerFileDownload(
      'inkiito-manoh-contact-messages.csv',
      'text/csv;charset=utf-8',
      [header, ...rows].join('\n')
    );
  };

  const addEventRsvp = async (
    payload: Omit<EventRsvpRecord, 'id' | 'submittedAt'>
  ): Promise<EventRsvpRecord> => {
    const matchingEvent = cmsRef.current.events.find((evt) => evt.id === payload.eventId);
    const record = await createEventRsvpDoc(payload, matchingEvent);
    setCms((prev) => {
      const next = {
        ...prev,
        eventRsvps: [record, ...prev.eventRsvps],
        lastUpdated: stamp(),
      };
      cmsRef.current = next;
      return next;
    });
    return record;
  };

  const deleteEventRsvp = async (id: string) => {
    if (cloudActorRef.current) {
      await deleteInboxDocument('event_rsvps', id);
    }
    setCms((prev) => {
      const next = {
        ...prev,
        eventRsvps: prev.eventRsvps.filter((item) => item.id !== id),
        lastUpdated: stamp(),
      };
      cmsRef.current = next;
      return next;
    });
  };

  const exportEventRsvpsCsv = () => {
    const header =
      'Event Title,Event Date,Guest Name,Email,Phone,Guests,Role,Target Group,Verification Detail,Eligibility Confirmed,Submitted At,Consent Accepted,Consent Timestamp,Policy Version';
    const rows = cms.eventRsvps.map((r) =>
      [
        escapeCsv(r.eventTitle),
        escapeCsv(r.eventDate),
        escapeCsv(r.fullName),
        escapeCsv(r.email),
        escapeCsv(r.phone),
        escapeCsv(String(r.guestCount)),
        escapeCsv(r.role),
        escapeCsv(r.targetAudience ?? ''),
        escapeCsv(r.eligibilityDetail ?? ''),
        escapeCsv(r.eligibilityConfirmed ? 'Yes' : 'Legacy'),
        escapeCsv(r.submittedAt),
        escapeCsv(r.consentAccepted ? 'Yes' : 'Pre-consent archive'),
        escapeCsv(r.consentAcceptedAt ?? ''),
        escapeCsv(r.consentPolicyVersion ?? ''),
      ].join(',')
    );
    triggerFileDownload(
      'inkiito-manoh-event-rsvps.csv',
      'text/csv;charset=utf-8',
      [header, ...rows].join('\n')
    );
  };

  const addNewsletterSubscriber = async (
    rawEmail: string,
    role: NewsletterSubscriberRole = 'Parent / Guardian',
    consentAccepted = false
  ): Promise<{
    ok: boolean;
    alreadySubscribed?: boolean;
    subscriber?: NewsletterSubscriber;
    error?: string;
  }> => {
    if (!consentAccepted) {
      return {
        ok: false,
        error: 'Please accept the Privacy Policy and consent to receive school updates.',
      };
    }

    const normalizedEmail = rawEmail.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    const existing = cmsRef.current.newsletterSubscribers.find(
      (item) => item.email.toLowerCase() === normalizedEmail
    );
    if (existing) {
      return { ok: true, alreadySubscribed: true, subscriber: existing };
    }

    try {
      const newSubscriber = await createNewsletterSubscriberDoc(
        normalizedEmail,
        role,
        consentAccepted
      );
      setCms((prev) => {
        if (
          prev.newsletterSubscribers.some((item) => item.email.toLowerCase() === normalizedEmail)
        ) {
          return prev;
        }
        const next = {
          ...prev,
          newsletterSubscribers: [newSubscriber, ...prev.newsletterSubscribers],
          lastUpdated: stamp(),
        };
        cmsRef.current = next;
        return next;
      });
      return { ok: true, subscriber: newSubscriber };
    } catch {
      return {
        ok: false,
        error: 'Unable to save subscription to cloud right now. Please try again shortly.',
      };
    }
  };

  const deleteNewsletterSubscriber = async (id: string) => {
    if (cloudActorRef.current) {
      await deleteInboxDocument('newsletter_subscribers', id);
    }
    setCms((prev) => {
      const next = {
        ...prev,
        newsletterSubscribers: prev.newsletterSubscribers.filter((item) => item.id !== id),
        lastUpdated: stamp(),
      };
      cmsRef.current = next;
      return next;
    });
  };

  const exportSubscribersCsv = () => {
    const header =
      'Email,Subscriber Role,Subscribed At,Consent Accepted,Consent Timestamp,Policy Version';
    const rows = cms.newsletterSubscribers.map((sub) =>
      [
        escapeCsv(sub.email),
        escapeCsv(sub.role),
        escapeCsv(sub.subscribedAt),
        escapeCsv(sub.consentAccepted ? 'Yes' : 'Pre-consent archive'),
        escapeCsv(sub.consentAcceptedAt ?? ''),
        escapeCsv(sub.consentPolicyVersion ?? ''),
      ].join(',')
    );
    triggerFileDownload(
      'inkiito-manoh-newsletter-subscribers.csv',
      'text/csv;charset=utf-8',
      [header, ...rows].join('\n')
    );
  };

  // Full CMS Backup & Restore Helpers
  const exportStaticBundleJson = () => {
    const payload = JSON.stringify(cms, null, 2);
    triggerFileDownload('inkiito-manoh-cms-backup.json', 'application/json', payload);
  };

  const importStaticBundleJson = (jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<SchoolCmsState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid JSON structure.' };
      }
      mutateSection('all', () => ({
        ...hydrateCmsState(parsed),
        lastUpdated: stamp(),
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file. Please export a valid CMS bundle.' };
    }
  };

  const resetAllToDefaults = () => {
    const defaults = createDefaultCmsState();
    mutateSection('all', () => defaults);
    try {
      window.localStorage.removeItem(LEGACY_CMS_KEY);
    } catch {
      // Ignore storage errors cleanly
    }
  };

  return {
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
    updateSiteAvailability,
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
    exportStaticBundleJson,
    importStaticBundleJson,
    resetAllToDefaults,
  };
}
