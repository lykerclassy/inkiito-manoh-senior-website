import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { PRIVACY_POLICY_VERSION } from '../data/schoolData';
import { OperationType, db, handleFirestoreError } from './firebase';
import type {
  AdmissionsInquiry,
  ContactMessage,
  EventRsvpRecord,
  NewsletterSubscriber,
  NewsletterSubscriberRole,
  SchoolCmsState,
  SchoolEvent,
} from '../types/school';
import { getEventRsvpEligibility } from '../utils/schoolUtils';

export type SiteSectionId = 'identity' | 'academics' | 'bulletins' | 'media' | 'settings';

export const ALL_SITE_SECTION_IDS: SiteSectionId[] = [
  'identity',
  'academics',
  'bulletins',
  'media',
  'settings',
];

const MAX_SECTION_BYTES = 880_000;

export interface CloudAdminActor {
  uid: string;
  email: string;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function formatTs(ts: unknown, fallbackIso?: string): string {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toISOString();
  }
  if (typeof ts === 'string' && ts) return ts;
  return fallbackIso || new Date().toISOString();
}

export function extractSectionData(
  sectionId: SiteSectionId,
  cms: SchoolCmsState
): Record<string, unknown> {
  switch (sectionId) {
    case 'identity':
      return stripUndefined({
        schoolProfile: cms.schoolProfile,
        history: cms.history,
        coreValues: cms.coreValues,
        leadershipTeam: cms.leadershipTeam,
        testimonials: cms.testimonials,
        externalPortals: cms.externalPortals,
        schoolPartners: cms.schoolPartners,
      });
    case 'academics':
      return stripUndefined({
        academicPathways: cms.academicPathways,
        academicDepartments: cms.academicDepartments,
        subjectTeachers: cms.subjectTeachers,
        academicsSettings: cms.academicsSettings,
        dailyTimetable: cms.dailyTimetable,
        feeSchedule: cms.feeSchedule,
        termDates: cms.termDates,
        admissionsFaqs: cms.admissionsFaqs,
        boardingHouses: cms.boardingHouses,
        studentSocieties: cms.studentSocieties,
        departmentContacts: cms.departmentContacts,
      });
    case 'bulletins':
      return stripUndefined({
        newsPosts: cms.newsPosts,
        announcements: cms.announcements,
        events: cms.events,
        achievements: cms.achievements,
      });
    case 'media':
      return stripUndefined({
        heroSlides: cms.heroSlides,
        campusShowcaseItems: cms.campusShowcaseItems,
        galleryItems: cms.galleryItems,
      });
    case 'settings':
      return stripUndefined({
        seoByRoute: cms.seoByRoute,
        cloudinary: cms.cloudinary,
        siteAvailability: cms.siteAvailability,
      });
  }
}

export function mergeCloudSectionsIntoPatch(
  docs: Array<{ id: string; data: Record<string, unknown>; updatedAt?: string }>
): { patch: Partial<SchoolCmsState>; syncedCount: number; latestUpdatedAt?: string } {
  const patch: Partial<SchoolCmsState> = {};
  let latestUpdatedAt: string | undefined;

  for (const item of docs) {
    const sectionData = item.data as Partial<SchoolCmsState> | undefined;
    if (!sectionData || typeof sectionData !== 'object') continue;
    Object.assign(patch, sectionData);
    if (item.updatedAt && (!latestUpdatedAt || item.updatedAt > latestUpdatedAt)) {
      latestUpdatedAt = item.updatedAt;
    }
  }

  if (latestUpdatedAt) {
    patch.lastUpdated = latestUpdatedAt;
  }

  return {
    patch,
    syncedCount: docs.length,
    latestUpdatedAt,
  };
}

/**
 * Fetches live CMS content sections for public visitors using a bounded one-time query.
 * Does not attach real-time listeners on anonymous visitors to preserve free-tier quotas.
 */
export async function fetchLivePublicSiteContent(): Promise<{
  patch: Partial<SchoolCmsState>;
  syncedCount: number;
  error?: string;
}> {
  try {
    const q = query(
      collection(db, 'site_content'),
      where('isPublic', '==', true),
      limit(10)
    );
    const snap = await getDocs(q);
    const sections = snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        data: (raw.data as Record<string, unknown>) ?? {},
        updatedAt: formatTs(raw.updatedAt, undefined),
      };
    });
    const merged = mergeCloudSectionsIntoPatch(sections);
    return { patch: merged.patch, syncedCount: merged.syncedCount };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('Unable to fetch live site_content from Firestore (using cached/default):', msg);
    return { patch: {}, syncedCount: 0, error: msg };
  }
}

export async function saveSiteContentSection(
  sectionId: SiteSectionId,
  cms: SchoolCmsState,
  actor: CloudAdminActor
): Promise<void> {
  const payloadData = extractSectionData(sectionId, cms);
  const serializedBytes = new TextEncoder().encode(JSON.stringify(payloadData)).length;
  if (serializedBytes > MAX_SECTION_BYTES) {
    throw new Error(
      `The "${sectionId}" section is ${(serializedBytes / 1024).toFixed(0)} KB, close to Firestore's 1 MB document ceiling. Please connect Cloudinary CDN under Hero & Photo Gallery so images are stored as lightweight URLs.`
    );
  }

  const path = `site_content/${sectionId}`;
  try {
    await setDoc(doc(db, 'site_content', sectionId), {
      sectionId,
      isPublic: true,
      data: payloadData,
      updatedByUid: actor.uid,
      updatedByEmail: actor.email,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedMissingSiteSections(
  cms: SchoolCmsState,
  actor: CloudAdminActor
): Promise<{ seededCount: number; existingIds: SiteSectionId[] }> {
  const path = 'site_content';
  try {
    const snap = await getDocs(query(collection(db, 'site_content'), limit(10)));
    const existingSet = new Set(snap.docs.map((d) => d.id as SiteSectionId));
    const missing = ALL_SITE_SECTION_IDS.filter((id) => !existingSet.has(id));

    for (const sectionId of missing) {
      await saveSiteContentSection(sectionId, cms, actor);
    }

    return {
      seededCount: missing.length,
      existingIds: ALL_SITE_SECTION_IDS.filter((id) => existingSet.has(id)),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function publishAllSiteSections(
  cms: SchoolCmsState,
  actor: CloudAdminActor
): Promise<void> {
  for (const sectionId of ALL_SITE_SECTION_IDS) {
    await saveSiteContentSection(sectionId, cms, actor);
  }
}

// ==================== PUBLIC FORM SUBMISSIONS (WRITE-ONLY FOR VISITORS) ====================

function makeReferenceSuffix(): string {
  const nowPart = String(Date.now()).slice(-4);
  const randPart = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `${nowPart}${randPart}`;
}

export async function createAdmissionsInquiryDoc(
  payload: Omit<AdmissionsInquiry, 'id' | 'reference' | 'submittedAt'>
): Promise<AdmissionsInquiry> {
  if (payload.consentAccepted !== true) {
    throw new Error('Explicit privacy and data processing consent is required.');
  }
  const nowIso = new Date().toISOString();
  const id = `adm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const record: AdmissionsInquiry = {
    id,
    reference: `IMSS-ADM-${makeReferenceSuffix()}`,
    parentName: payload.parentName.trim().slice(0, 120),
    phone: payload.phone.trim().slice(0, 40),
    studentName: payload.studentName.trim().slice(0, 120),
    pathway: payload.pathway.trim().slice(0, 120),
    boardingOption: payload.boardingOption,
    submittedAt: nowIso,
    consentAccepted: true,
    consentAcceptedAt: (payload.consentAcceptedAt || nowIso).slice(0, 64),
    consentPolicyVersion: (payload.consentPolicyVersion || PRIVACY_POLICY_VERSION).slice(0, 32),
  };

  const path = `admissions_inquiries/${id}`;
  try {
    await setDoc(doc(db, 'admissions_inquiries', id), {
      ...record,
      createdAt: serverTimestamp(),
    });
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createContactMessageDoc(
  payload: Omit<ContactMessage, 'id' | 'reference' | 'submittedAt'>
): Promise<ContactMessage> {
  if (payload.consentAccepted !== true) {
    throw new Error('Explicit privacy and data processing consent is required.');
  }
  const nowIso = new Date().toISOString();
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const record: ContactMessage = {
    id,
    reference: `IMSS-MSG-${makeReferenceSuffix()}`,
    name: payload.name.trim().slice(0, 120),
    phone: payload.phone.trim().slice(0, 40),
    email: payload.email.trim().slice(0, 200),
    department: payload.department.trim().slice(0, 120),
    message: payload.message.trim().slice(0, 2000),
    submittedAt: nowIso,
    consentAccepted: true,
    consentAcceptedAt: (payload.consentAcceptedAt || nowIso).slice(0, 64),
    consentPolicyVersion: (payload.consentPolicyVersion || PRIVACY_POLICY_VERSION).slice(0, 32),
  };

  const path = `contact_messages/${id}`;
  try {
    await setDoc(doc(db, 'contact_messages', id), {
      ...record,
      createdAt: serverTimestamp(),
    });
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createEventRsvpDoc(
  payload: Omit<EventRsvpRecord, 'id' | 'submittedAt'>,
  targetEvent?: SchoolEvent
): Promise<EventRsvpRecord> {
  if (payload.consentAccepted !== true) {
    throw new Error('Explicit privacy and data processing consent is required.');
  }
  if (payload.eligibilityConfirmed === false) {
    throw new Error('Please confirm you belong to the invited target group for this event.');
  }

  let audienceSummary = (payload.targetAudience || targetEvent?.audience || payload.role).trim();
  if (targetEvent) {
    if (!targetEvent.rsvpAvailable) {
      throw new Error(
        `Online RSVP is closed for "${targetEvent.title}". Attendance is by invitation only (${targetEvent.audience}).`
      );
    }
    const eligibility = getEventRsvpEligibility(targetEvent);
    audienceSummary = eligibility.audienceSummary;
    if (!eligibility.allowedRoles.includes(payload.role)) {
      throw new Error(
        `Only ${eligibility.allowedRoles.join(', ')} are invited to RSVP for "${targetEvent.title}".`
      );
    }
    if (
      eligibility.detailRequired &&
      (!payload.eligibilityDetail || payload.eligibilityDetail.trim().length < 2)
    ) {
      throw new Error(
        `Please enter ${eligibility.detailLabel.replace(/\s*\*$/, '')}.`
      );
    }
  }

  const nowIso = new Date().toISOString();
  const id = `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const normalizedTargetAudience = audienceSummary.slice(0, 200) || payload.role;
  const normalizedEligibilityDetail =
    (payload.eligibilityDetail?.trim() || `${payload.role} — ${normalizedTargetAudience}`).slice(
      0,
      160
    );

  const record: EventRsvpRecord = {
    id,
    eventId: payload.eventId.trim().slice(0, 128),
    eventTitle: payload.eventTitle.trim().slice(0, 200),
    eventDate: payload.eventDate.trim().slice(0, 80),
    fullName: payload.fullName.trim().slice(0, 120),
    email: payload.email.trim().slice(0, 200),
    phone: payload.phone.trim().slice(0, 40),
    guestCount: Math.max(1, Math.min(20, Math.round(payload.guestCount || 1))),
    role: payload.role,
    targetAudience: normalizedTargetAudience,
    eligibilityDetail: normalizedEligibilityDetail,
    eligibilityConfirmed: true,
    submittedAt: nowIso,
    consentAccepted: true,
    consentAcceptedAt: (payload.consentAcceptedAt || nowIso).slice(0, 64),
    consentPolicyVersion: (payload.consentPolicyVersion || PRIVACY_POLICY_VERSION).slice(0, 32),
  };

  const path = `event_rsvps/${id}`;
  try {
    await setDoc(doc(db, 'event_rsvps', id), {
      ...record,
      createdAt: serverTimestamp(),
    });
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createNewsletterSubscriberDoc(
  normalizedEmail: string,
  role: NewsletterSubscriberRole,
  consentAccepted = false
): Promise<NewsletterSubscriber> {
  if (consentAccepted !== true) {
    throw new Error('Explicit privacy and newsletter consent is required.');
  }
  const nowIso = new Date().toISOString();
  const id = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const record: NewsletterSubscriber = {
    id,
    email: normalizedEmail.trim().toLowerCase().slice(0, 200),
    role,
    subscribedAt: nowIso,
    consentAccepted: true,
    consentAcceptedAt: nowIso,
    consentPolicyVersion: PRIVACY_POLICY_VERSION,
  };

  const path = `newsletter_subscribers/${id}`;
  try {
    await setDoc(doc(db, 'newsletter_subscribers', id), {
      ...record,
      source: 'public_footer',
      syncedByUid: 'public',
      createdAt: serverTimestamp(),
    });
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ==================== ADMIN INBOX LOADERS & DELETION ====================

export async function fetchAdminInboxRecords(): Promise<{
  admissionsInquiries: AdmissionsInquiry[];
  contactMessages: ContactMessage[];
  eventRsvps: EventRsvpRecord[];
  newsletterSubscribers: NewsletterSubscriber[];
}> {
  try {
    const [admSnap, msgSnap, rsvpSnap, subSnap] = await Promise.all([
      getDocs(query(collection(db, 'admissions_inquiries'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'event_rsvps'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'newsletter_subscribers'), orderBy('createdAt', 'desc'), limit(200))),
    ]);

    const admissionsInquiries: AdmissionsInquiry[] = admSnap.docs.map((d) => {
      const r = d.data() as Record<string, unknown>;
      return {
        id: String(r.id ?? d.id),
        reference: String(r.reference ?? ''),
        parentName: String(r.parentName ?? ''),
        phone: String(r.phone ?? ''),
        studentName: String(r.studentName ?? ''),
        pathway: String(r.pathway ?? ''),
        boardingOption:
          r.boardingOption === 'Day Scholar' ? 'Day Scholar' : 'Full Boarding',
        submittedAt: formatTs(r.createdAt, String(r.submittedAt ?? '')),
        ...(typeof r.consentAccepted === 'boolean' ? { consentAccepted: r.consentAccepted } : {}),
        ...(typeof r.consentAcceptedAt === 'string'
          ? { consentAcceptedAt: r.consentAcceptedAt }
          : {}),
        ...(typeof r.consentPolicyVersion === 'string'
          ? { consentPolicyVersion: r.consentPolicyVersion }
          : {}),
      };
    });

    const contactMessages: ContactMessage[] = msgSnap.docs.map((d) => {
      const r = d.data() as Record<string, unknown>;
      return {
        id: String(r.id ?? d.id),
        reference: String(r.reference ?? ''),
        name: String(r.name ?? ''),
        phone: String(r.phone ?? ''),
        email: String(r.email ?? ''),
        department: String(r.department ?? ''),
        message: String(r.message ?? ''),
        submittedAt: formatTs(r.createdAt, String(r.submittedAt ?? '')),
        ...(typeof r.consentAccepted === 'boolean' ? { consentAccepted: r.consentAccepted } : {}),
        ...(typeof r.consentAcceptedAt === 'string'
          ? { consentAcceptedAt: r.consentAcceptedAt }
          : {}),
        ...(typeof r.consentPolicyVersion === 'string'
          ? { consentPolicyVersion: r.consentPolicyVersion }
          : {}),
      };
    });

    const eventRsvps: EventRsvpRecord[] = rsvpSnap.docs.map((d) => {
      const r = d.data() as Record<string, unknown>;
      return {
        id: String(r.id ?? d.id),
        eventId: String(r.eventId ?? ''),
        eventTitle: String(r.eventTitle ?? ''),
        eventDate: String(r.eventDate ?? ''),
        fullName: String(r.fullName ?? ''),
        email: String(r.email ?? ''),
        phone: String(r.phone ?? ''),
        guestCount: Number(r.guestCount ?? 1),
        role: (r.role as EventRsvpRecord['role']) ?? 'Community Guest',
        ...(typeof r.targetAudience === 'string' ? { targetAudience: r.targetAudience } : {}),
        ...(typeof r.eligibilityDetail === 'string'
          ? { eligibilityDetail: r.eligibilityDetail }
          : {}),
        ...(typeof r.eligibilityConfirmed === 'boolean'
          ? { eligibilityConfirmed: r.eligibilityConfirmed }
          : {}),
        submittedAt: formatTs(r.createdAt, String(r.submittedAt ?? '')),
        ...(typeof r.consentAccepted === 'boolean' ? { consentAccepted: r.consentAccepted } : {}),
        ...(typeof r.consentAcceptedAt === 'string'
          ? { consentAcceptedAt: r.consentAcceptedAt }
          : {}),
        ...(typeof r.consentPolicyVersion === 'string'
          ? { consentPolicyVersion: r.consentPolicyVersion }
          : {}),
      };
    });

    const newsletterSubscribers: NewsletterSubscriber[] = subSnap.docs.map((d) => {
      const r = d.data() as Record<string, unknown>;
      return {
        id: String(r.id ?? d.id),
        email: String(r.email ?? ''),
        role: (r.role as NewsletterSubscriberRole) ?? 'Parent / Guardian',
        subscribedAt: formatTs(r.createdAt, String(r.subscribedAt ?? '')),
        ...(typeof r.consentAccepted === 'boolean' ? { consentAccepted: r.consentAccepted } : {}),
        ...(typeof r.consentAcceptedAt === 'string'
          ? { consentAcceptedAt: r.consentAcceptedAt }
          : {}),
        ...(typeof r.consentPolicyVersion === 'string'
          ? { consentPolicyVersion: r.consentPolicyVersion }
          : {}),
      };
    });

    return {
      admissionsInquiries,
      contactMessages,
      eventRsvps,
      newsletterSubscribers,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_inbox_collections');
  }
}

export async function deleteInboxDocument(
  collectionName:
    | 'admissions_inquiries'
    | 'contact_messages'
    | 'event_rsvps'
    | 'newsletter_subscribers',
  id: string
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
