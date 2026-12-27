import type {
  EventRsvpRole,
  SchoolAnnouncement,
  SchoolEvent,
  SchoolNewsPost,
  SchoolProfile,
} from '../types/school';

const KENYA_OFFSET = '+03:00';

function sanitizeTimeHHMM(raw?: string, fallback = '17:00'): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (/^\d{2}:\d{2}$/.test(trimmed)) return trimmed;
  return fallback;
}

/**
 * Parses a YYYY-MM-DD date and optional HH:mm time in East Africa Time (+03:00)
 * into a Unix epoch millisecond timestamp. Returns null if invalid.
 */
export function parseEatTimestamp(isoDate?: string, timeHHMM = '17:00'): number | null {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate.trim())) return null;
  const cleanTime = sanitizeTimeHHMM(timeHHMM, '17:00');
  const parsed = new Date(`${isoDate.trim()}T${cleanTime}:00${KENYA_OFFSET}`).getTime();
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Parses an event time string like "9:00 AM – 4:30 PM" to determine its start & end HH:mm.
 */
function extractEventTimeWindow(timeStr?: string): { startHHMM: string; endHHMM: string } {
  const defaultWindow = { startHHMM: '08:00', endHHMM: '17:00' };
  if (!timeStr) return defaultWindow;

  const matches = [...timeStr.matchAll(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi)];
  const toHHMM = (hStr: string, mStr: string, mer: string): string => {
    let h = Number(hStr);
    const upper = mer.toUpperCase();
    if (upper === 'PM' && h < 12) h += 12;
    if (upper === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${mStr}`;
  };

  if (matches.length >= 2) {
    return {
      startHHMM: toHHMM(matches[0][1], matches[0][2], matches[0][3]),
      endHHMM: toHHMM(matches[1][1], matches[1][2], matches[1][3]),
    };
  }
  if (matches.length === 1) {
    const start = toHHMM(matches[0][1], matches[0][2], matches[0][3]);
    return { startHHMM: start, endHHMM: '17:00' };
  }
  return defaultWindow;
}

function formatCountdownRemaining(diffMs: number): string {
  if (diffMs <= 0) return 'Closed';
  const totalMinutes = Math.max(1, Math.floor(diffMs / 60_000));
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);

  if (days >= 2) return `${days} days left`;
  if (days === 1) {
    const remHours = totalHours % 24;
    return remHours > 0 ? `1 day ${remHours}h left` : '1 day left';
  }
  if (totalHours >= 1) {
    const remMins = totalMinutes % 60;
    return remMins > 0 ? `Closes today · ${totalHours}h ${remMins}m left` : `Closes today · ${totalHours}h left`;
  }
  return `Closes in ${totalMinutes}m (EAT)`;
}

export interface AnnouncementRealtimeStatus {
  isTender: boolean;
  isClosed: boolean;
  label: 'Open Tender' | 'Closed' | 'Active' | 'Concluded' | null;
  countdownText: string | null;
  closingMs: number | null;
}

export function getAnnouncementRealtimeStatus(
  item: SchoolAnnouncement,
  nowMs = Date.now()
): AnnouncementRealtimeStatus {
  const isTender = item.kind === 'Tender / Recruitment';
  const closingMs = parseEatTimestamp(
    item.closingIsoDate,
    sanitizeTimeHHMM(item.closingTime, '17:00')
  );

  if (isTender) {
    const expiredByClock = closingMs !== null && nowMs >= closingMs;
    const isClosed = Boolean(item.tenderClosed || expiredByClock);
    let countdownText: string | null = null;

    if (item.tenderClosed) {
      countdownText = 'Closed by Administration';
    } else if (expiredByClock) {
      countdownText = 'Submission Window Closed';
    } else if (closingMs !== null) {
      countdownText = formatCountdownRemaining(closingMs - nowMs);
    }

    return {
      isTender: true,
      isClosed,
      label: isClosed ? 'Closed' : 'Open Tender',
      countdownText,
      closingMs,
    };
  }

  if (closingMs === null) {
    return {
      isTender: false,
      isClosed: false,
      label: null,
      countdownText: null,
      closingMs: null,
    };
  }

  const isClosed = nowMs >= closingMs;
  return {
    isTender: false,
    isClosed,
    label: isClosed ? 'Concluded' : 'Active',
    countdownText: isClosed ? 'Deadline / Event Passed' : formatCountdownRemaining(closingMs - nowMs),
    closingMs,
  };
}

export function getTenderStatus(
  item: SchoolAnnouncement,
  nowMs = Date.now()
): {
  isTender: boolean;
  isClosed: boolean;
  label: 'Open Tender' | 'Closed' | null;
  countdownText: string | null;
} {
  const status = getAnnouncementRealtimeStatus(item, nowMs);
  if (!status.isTender) {
    return { isTender: false, isClosed: false, label: null, countdownText: null };
  }
  return {
    isTender: true,
    isClosed: status.isClosed,
    label: status.isClosed ? 'Closed' : 'Open Tender',
    countdownText: status.countdownText,
  };
}

/**
 * Keeps active pinned notices on top, followed by active notices & open tenders
 * ordered by nearest deadline, and shifts concluded/closed items below active ones.
 */
export function sortAnnouncementsByRealtime(
  announcements: SchoolAnnouncement[],
  nowMs = Date.now()
): SchoolAnnouncement[] {
  return [...announcements].sort((a, b) => {
    const statusA = getAnnouncementRealtimeStatus(a, nowMs);
    const statusB = getAnnouncementRealtimeStatus(b, nowMs);

    if (statusA.isClosed !== statusB.isClosed) {
      return statusA.isClosed ? 1 : -1;
    }

    if (Boolean(a.pinned) !== Boolean(b.pinned)) {
      return a.pinned ? -1 : 1;
    }

    if (statusA.closingMs !== null && statusB.closingMs !== null) {
      return statusA.closingMs - statusB.closingMs;
    }

    return 0;
  });
}

export interface EventRealtimeStatus {
  phase: 'upcoming' | 'ongoing' | 'concluded';
  isUpcoming: boolean;
  label: 'Upcoming' | 'Happening Today' | 'Concluded';
  countdownText: string;
}

export function getEventRealtimeStatus(
  evt: SchoolEvent,
  nowMs = Date.now()
): EventRealtimeStatus {
  if (!evt.isoDate) {
    return {
      phase: 'upcoming',
      isUpcoming: true,
      label: 'Upcoming',
      countdownText: 'Scheduled',
    };
  }

  const { startHHMM, endHHMM } = extractEventTimeWindow(evt.time);
  const startMs = parseEatTimestamp(evt.isoDate, startHHMM);
  const endMs = parseEatTimestamp(evt.isoDate, endHHMM);

  if (startMs === null || endMs === null) {
    return {
      phase: 'upcoming',
      isUpcoming: true,
      label: 'Upcoming',
      countdownText: evt.date,
    };
  }

  if (nowMs >= endMs) {
    return {
      phase: 'concluded',
      isUpcoming: false,
      label: 'Concluded',
      countdownText: 'Event Concluded',
    };
  }

  if (nowMs >= startMs && nowMs < endMs) {
    return {
      phase: 'ongoing',
      isUpcoming: true,
      label: 'Happening Today',
      countdownText: 'In Progress Today',
    };
  }

  const diffMs = startMs - nowMs;
  const totalHours = Math.floor(diffMs / 3_600_000);
  const days = Math.floor(totalHours / 24);
  const countdownText =
    days >= 2
      ? `In ${days} days`
      : days === 1
      ? 'Starts tomorrow'
      : totalHours >= 1
      ? `Starts in ${totalHours}h`
      : `Starts in ${Math.max(1, Math.floor(diffMs / 60_000))}m`;

  return {
    phase: 'upcoming',
    isUpcoming: true,
    label: 'Upcoming',
    countdownText,
  };
}

export function getEventStartEndMs(evt: SchoolEvent): {
  startMs: number | null;
  endMs: number | null;
} {
  if (!evt.isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(evt.isoDate.trim())) {
    return { startMs: null, endMs: null };
  }
  const { startHHMM, endHHMM } = extractEventTimeWindow(evt.time);
  return {
    startMs: parseEatTimestamp(evt.isoDate, startHHMM),
    endMs: parseEatTimestamp(evt.isoDate, endHHMM),
  };
}

export function isEventUpcoming(evt: SchoolEvent, nowMs = Date.now()): boolean {
  return getEventRealtimeStatus(evt, nowMs).isUpcoming;
}

export const EVENT_RSVP_ROLES: EventRsvpRole[] = [
  'Parent / Guardian',
  'Prospective Family',
  'Alumni',
  'Community Guest',
];

export interface EventRsvpEligibility {
  allowedRoles: EventRsvpRole[];
  isRestricted: boolean;
  audienceSummary: string;
  eligibilityNote: string;
  detailLabel: string;
  detailPlaceholder: string;
  detailRequired: boolean;
  buttonLabel: string;
}

export function getEventRsvpEligibility(evt: SchoolEvent): EventRsvpEligibility {
  const configured = Array.isArray(evt.allowedRsvpRoles)
    ? evt.allowedRsvpRoles.filter((role): role is EventRsvpRole => EVENT_RSVP_ROLES.includes(role))
    : [];

  let allowedRoles: EventRsvpRole[] = configured;

  if (allowedRoles.length === 0) {
    const context = `${evt.audience} ${evt.title}`.toLowerCase();
    const mentionsCommunity =
      context.includes('community') ||
      context.includes('entire school') ||
      context.includes('all ') ||
      context.includes('visiting school');
    const mentionsParent = context.includes('parent') || context.includes('guardian');
    const mentionsAlumni = context.includes('alumni') || context.includes('old boys') || context.includes('old girls');
    const mentionsProspective = context.includes('prospective') || context.includes('incoming');
    const mentionsStudentClinic =
      context.includes('grade 9') ||
      context.includes('grade 10') ||
      context.includes('grade 11') ||
      context.includes('stem learner') ||
      context.includes('clinic');

    if (
      (context.includes('enrolled parent') || context.includes('parents only') || mentionsParent) &&
      !mentionsCommunity &&
      !mentionsAlumni &&
      !mentionsProspective &&
      !mentionsStudentClinic
    ) {
      allowedRoles = ['Parent / Guardian'];
    } else if (mentionsStudentClinic && !mentionsCommunity && !mentionsAlumni) {
      allowedRoles = ['Parent / Guardian', 'Prospective Family'];
    } else if (mentionsAlumni && !mentionsParent && !mentionsCommunity && !mentionsProspective) {
      allowedRoles = ['Alumni'];
    } else if (mentionsProspective && !mentionsAlumni && !mentionsCommunity) {
      allowedRoles = ['Prospective Family', 'Parent / Guardian'];
    } else {
      allowedRoles = [...EVENT_RSVP_ROLES];
    }
  }

  const isRestricted = allowedRoles.length < EVENT_RSVP_ROLES.length;
  const audienceSummary = evt.audience.trim() || allowedRoles.join(', ');

  let detailLabel = 'Learner Name / School / Affiliation (Optional)';
  let detailPlaceholder = 'e.g. Parent of Grade 10 learner, Alumni, or Visiting School';
  let detailRequired = false;
  let buttonLabel = 'RSVP to Attend';

  if (allowedRoles.length === 1 && allowedRoles[0] === 'Parent / Guardian') {
    detailLabel = 'Enrolled Learner Full Name & Grade / Admission No. *';
    detailPlaceholder = 'e.g. Brian Leteipa — Grade 10 STEM (Adm. 456011)';
    detailRequired = true;
    buttonLabel = 'RSVP (Parents Only)';
  } else if (allowedRoles.length === 1 && allowedRoles[0] === 'Alumni') {
    detailLabel = 'Alumni Graduation Year & Boarding House *';
    detailPlaceholder = 'e.g. Class of 2022 · Mara House';
    detailRequired = true;
    buttonLabel = 'RSVP (Alumni Only)';
  } else if (allowedRoles.length === 1 && allowedRoles[0] === 'Prospective Family') {
    detailLabel = 'Prospective Learner Name & Current Junior School *';
    detailPlaceholder = 'e.g. Faith Naserian — Grade 9, Oloosirkon Primary';
    detailRequired = true;
    buttonLabel = 'RSVP (Prospective Only)';
  } else if (isRestricted) {
    detailLabel = 'Invited Learner / Participant Name, Grade & School *';
    detailPlaceholder = 'e.g. Grade 9/10 Learner Name · Current School or Pathway';
    detailRequired = true;
    buttonLabel = 'RSVP (Invited Group)';
  }

  const eligibilityNote = evt.rsvpEligibilityNote?.trim()
    ? evt.rsvpEligibilityNote.trim()
    : !evt.rsvpAvailable
    ? `By school notice for ${audienceSummary}. Public online RSVP is not open.`
    : isRestricted
    ? `Strictly limited to: ${allowedRoles.join(', ')} (${audienceSummary}). Uninvited visitor categories should not register.`
    : `Open to ${audienceSummary}.`;

  return {
    allowedRoles,
    isRestricted,
    audienceSummary,
    eligibilityNote,
    detailLabel,
    detailPlaceholder,
    detailRequired,
    buttonLabel,
  };
}

export function sortEventsChronologically(
  events: SchoolEvent[],
  nowMs = Date.now()
): SchoolEvent[] {
  const upcoming = events
    .filter((e) => getEventRealtimeStatus(e, nowMs).isUpcoming)
    .sort((a, b) => (a.isoDate || '').localeCompare(b.isoDate || ''));
  const past = events
    .filter((e) => !getEventRealtimeStatus(e, nowMs).isUpcoming)
    .sort((a, b) => (b.isoDate || '').localeCompare(a.isoDate || ''));
  return [...upcoming, ...past];
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function slugifyFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
  return slug || 'official-notice';
}

function inferImageExtension(src: string, contentType?: string | null): string {
  const mime = (contentType || '').toLowerCase();
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
  const match = src.split('?')[0]?.match(/\.(png|jpe?g|webp|gif)$/i);
  if (match?.[1]) {
    const ext = match[1].toLowerCase();
    return ext === 'jpeg' ? 'jpg' : ext;
  }
  return 'jpg';
}

/**
 * Downloads the exact uploaded poster image file directly without re-rendering or wrapping it
 * in an auto-generated canvas layout.
 */
export async function downloadNoticePoster(
  item: SchoolAnnouncement,
  _schoolProfile?: Pick<
    SchoolProfile,
    'name' | 'mottoDisplay' | 'postalAddress' | 'phone' | 'admissionsEmail' | 'location'
  > & { generalEmail?: string }
): Promise<{ ok: boolean; filename?: string; error?: string }> {
  const posterUrl = item.posterImage?.trim();
  if (!posterUrl) {
    return { ok: false, error: 'No poster image has been uploaded for this notice.' };
  }

  const baseName = `inkiito-manoh-${slugifyFilename(item.title)}`;

  try {
    const response = await fetch(posterUrl);
    if (response.ok) {
      const blob = await response.blob();
      const ext = inferImageExtension(posterUrl, blob.type || response.headers.get('content-type'));
      const filename = `${baseName}-poster.${ext}`;
      triggerBlobDownload(blob, filename);
      return { ok: true, filename };
    }
  } catch {
    // Fall through to direct link download if CORS blocks fetch
  }

  const ext = inferImageExtension(posterUrl);
  const filename = `${baseName}-poster.${ext}`;
  const link = document.createElement('a');
  link.href = posterUrl;
  link.download = filename;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return { ok: true, filename };
}

export function downloadEventIcs(evt: SchoolEvent, schoolName: string): void {
  const nowDate = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const cleanDate = (evt.isoDate || nowDate).replace(/-/g, '');
  const uid = `${evt.id}@inkiitomanohseniorschool.co.ke`;
  const escapeIcs = (val: string) =>
    val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Inkiito Manoh Senior School//School Calendar//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${cleanDate}T060000Z`,
    `DTSTART;VALUE=DATE:${cleanDate}`,
    `DTEND;VALUE=DATE:${cleanDate}`,
    `SUMMARY:${escapeIcs(`${evt.title} — ${schoolName}`)}`,
    `LOCATION:${escapeIcs(`${evt.venue}, ${schoolName}`)}`,
    `DESCRIPTION:${escapeIcs(`${evt.time} | Audience: ${evt.audience} — ${evt.description}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  triggerBlobDownload(blob, `${evt.id || 'school-event'}.ics`);
}

export async function compressUploadedImage(
  file: File,
  maxDimension = 1280,
  quality = 0.82,
  preserveTransparency = false
): Promise<{ ok: true; dataUrl: string; kb: number } | { ok: false; error: string }> {
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Please select a valid image file (JPG, PNG, or WebP).' };
  }
  if (file.size > 10_000_000) {
    return { ok: false, error: 'Image file exceeds 10 MB. Please choose a smaller photograph.' };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve({ ok: false, error: 'Unable to read the selected image file.' });
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        resolve({ ok: false, error: 'Invalid image payload.' });
        return;
      }

      if (preserveTransparency && file.type === 'image/svg+xml' && reader.result.length <= 160_000) {
        const kb = Math.max(1, Math.round((reader.result.length * 3) / 4 / 1024));
        resolve({ ok: true, dataUrl: reader.result, kb });
        return;
      }

      const img = new Image();
      img.onerror = () => resolve({ ok: false, error: 'Could not decode image dimensions.' });
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));

          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ ok: false, error: 'Browser canvas context unavailable.' });
            return;
          }

          if (!preserveTransparency) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, targetW, targetH);
          } else {
            ctx.clearRect(0, 0, targetW, targetH);
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);

          let dataUrl = canvas.toDataURL('image/webp', quality);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = canvas.toDataURL(preserveTransparency ? 'image/png' : 'image/jpeg', quality);
          }
          const kb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
          resolve({ ok: true, dataUrl, kb });
        } catch {
          resolve({ ok: false, error: 'Unable to optimize uploaded image.' });
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function generateNewsSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

export function getNewsPostSlug(
  post: Pick<SchoolNewsPost, 'id' | 'title' | 'slug'>
): string {
  const custom = post.slug ? generateNewsSlug(post.slug) : '';
  if (custom) return custom;
  const fromTitle = generateNewsSlug(post.title);
  return fromTitle || post.id;
}

export function findNewsPostBySlug(
  posts: SchoolNewsPost[],
  slugOrId?: string | null
): SchoolNewsPost | null {
  if (!slugOrId) return null;
  const normalized = slugOrId.trim().toLowerCase();
  return (
    posts.find(
      (post) =>
        getNewsPostSlug(post).toLowerCase() === normalized ||
        post.id.toLowerCase() === normalized
    ) ?? null
  );
}

export function sortNewsPostsForDisplay(posts: SchoolNewsPost[]): SchoolNewsPost[] {
  return [...posts].sort((a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) {
      return a.featured ? -1 : 1;
    }
    return (b.isoDate || '').localeCompare(a.isoDate || '');
  });
}

