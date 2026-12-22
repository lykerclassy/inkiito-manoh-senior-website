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

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\n+/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let currentLine = words[0];

    for (let i = 1; i < words.length; i += 1) {
      const testLine = `${currentLine} ${words[i]}`;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
    lines.push('');
  }

  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

async function loadCanvasImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  let objectUrl: string | null = null;
  try {
    let imageSrc = src;
    if (!src.startsWith('data:')) {
      const response = await fetch(src);
      if (!response.ok) return null;
      const blob = await response.blob();
      objectUrl = URL.createObjectURL(blob);
      imageSrc = objectUrl;
    }

    return await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = () => {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        resolve(null);
      };
      img.src = imageSrc;
    });
  } catch {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    return null;
  }
}

async function generateNoticePosterCanvasPng(
  item: SchoolAnnouncement,
  schoolProfile: Pick<
    SchoolProfile,
    'name' | 'mottoDisplay' | 'postalAddress' | 'phone' | 'admissionsEmail' | 'location'
  > & { generalEmail?: string }
): Promise<Blob | null> {
  const width = 1200;
  const paddingX = 80;
  const contentWidth = width - paddingX * 2;
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) return null;

  const [crestImg, visualImg] = await Promise.all([
    loadCanvasImage('/assets/aistudio/school_logo_7fa854e5.jpg'),
    item.posterImage ? loadCanvasImage(item.posterImage) : Promise.resolve(null),
  ]);

  // Pre-measure wrapped lines so height fits cleanly without clipping any text
  mCtx.font = '700 44px Georgia, "Times New Roman", serif';
  const titleLines = wrapCanvasText(mCtx, item.title, contentWidth);

  mCtx.font = '400 28px system-ui, -apple-system, sans-serif';
  const bodyLines = wrapCanvasText(mCtx, item.body, contentWidth);

  const realtime = getAnnouncementRealtimeStatus(item);
  const hasTenderBlock = realtime.isTender;

  // Calculate visual banner height (preserve natural aspect within sensible poster frame bounds)
  let visualFrameH = 0;
  if (visualImg && visualImg.naturalWidth > 0 && visualImg.naturalHeight > 0) {
    const ratio = visualImg.naturalHeight / visualImg.naturalWidth;
    visualFrameH = Math.round(Math.min(540, Math.max(300, contentWidth * ratio)));
  }

  const titleAdvance = titleLines.reduce((acc, line) => acc + (line === '' ? 20 : 56), 0);
  const visualAdvance = visualFrameH > 0 ? 8 + visualFrameH + 36 : 52;
  const tenderAdvance = hasTenderBlock ? 216 : 0;
  const bodyAdvance = bodyLines.reduce((acc, line) => acc + (line === '' ? 20 : 42), 0);
  const finalContentY = 278 + 34 + 66 + titleAdvance + visualAdvance + tenderAdvance + bodyAdvance;

  const totalHeight = Math.max(1120, finalContentY + 188);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm archival paper background
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, width, totalHeight);

  // Outer institutional frame border
  ctx.strokeStyle = '#D6CFC2';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, width - 48, totalHeight - 48);

  // Header band (#0E233F)
  ctx.fillStyle = '#0E233F';
  ctx.fillRect(24, 24, width - 48, 184);

  // Crimson rule (#7D1D25)
  ctx.fillStyle = '#7D1D25';
  ctx.fillRect(24, 208, width - 48, 10);

  // School crest badge on the left of masthead
  let mastheadTextX = paddingX;
  if (crestImg) {
    const crestSize = 112;
    const crestX = paddingX;
    const crestY = 60;
    const centerX = crestX + crestSize / 2;
    const centerY = crestY + crestSize / 2;

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, crestSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.clip();
    ctx.drawImage(crestImg, crestX + 4, crestY + 4, crestSize - 8, crestSize - 8);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(centerX, centerY, crestSize / 2, 0, Math.PI * 2);
    ctx.strokeStyle = '#E5C17B';
    ctx.lineWidth = 3;
    ctx.stroke();

    mastheadTextX = crestX + crestSize + 28;
  }

  // Masthead typography
  ctx.fillStyle = '#E5C17B';
  ctx.font = '700 19px system-ui, -apple-system, sans-serif';
  ctx.fillText('OFFICIAL SCHOOL BULLETIN & PUBLIC NOTICE POSTER', mastheadTextX, 88);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 38px Georgia, "Times New Roman", serif';
  ctx.fillText(schoolProfile.name, mastheadTextX, 136);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `“${schoolProfile.mottoDisplay}” · ${schoolProfile.location}`,
    mastheadTextX,
    174
  );

  // Category & real-time status metadata row
  let y = 278;
  const metaParts = [
    item.kind.toUpperCase(),
    realtime.label ? realtime.label.toUpperCase() : '',
    item.tenderRef || '',
    item.effectiveDate,
  ].filter(Boolean);

  ctx.fillStyle = '#7D1D25';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(metaParts.join('  ·  '), paddingX, y);

  y += 34;
  ctx.fillStyle = '#4E5968';
  ctx.font = '500 20px system-ui, -apple-system, sans-serif';
  const statusLine = realtime.countdownText
    ? `Audience: ${item.audience}  ·  ${realtime.countdownText}`
    : `Audience: ${item.audience}  ·  Published ${item.publishedDate}`;
  ctx.fillText(statusLine, paddingX, y);

  // Headline
  y += 66;
  ctx.fillStyle = '#0E233F';
  ctx.font = '700 44px Georgia, "Times New Roman", serif';
  for (const line of titleLines) {
    if (line === '') {
      y += 20;
    } else {
      ctx.fillText(line, paddingX, y);
      y += 56;
    }
  }

  // Optional embedded poster visual / campus photo framed neatly inside the poster
  if (visualImg && visualFrameH > 0) {
    y += 8;
    ctx.fillStyle = '#F2EFE9';
    ctx.fillRect(paddingX, y, contentWidth, visualFrameH);

    // Draw image cleanly with cover-style centering inside the frame so there are no awkward gaps
    const imgRatio = visualImg.naturalWidth / visualImg.naturalHeight;
    const frameRatio = contentWidth / visualFrameH;
    let drawW = contentWidth;
    let drawH = visualFrameH;
    let drawX = paddingX;
    let drawY = y;

    if (imgRatio > frameRatio) {
      drawW = visualFrameH * imgRatio;
      drawX = paddingX - (drawW - contentWidth) / 2;
    } else {
      drawH = contentWidth / imgRatio;
      drawY = y - (drawH - visualFrameH) / 2;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(paddingX, y, contentWidth, visualFrameH);
    ctx.clip();
    ctx.drawImage(visualImg, drawX, drawY, drawW, drawH);
    ctx.restore();

    ctx.strokeStyle = '#D6CFC2';
    ctx.lineWidth = 2;
    ctx.strokeRect(paddingX, y, contentWidth, visualFrameH);

    y += visualFrameH + 36;
  } else {
    y += 10;
    ctx.fillStyle = '#E4DFD5';
    ctx.fillRect(paddingX, y, contentWidth, 2);
    y += 42;
  }

  // Tender details box if applicable
  if (hasTenderBlock) {
    ctx.fillStyle = '#F2EFE9';
    ctx.fillRect(paddingX, y, contentWidth, 174);
    ctx.strokeStyle = '#D6CFC2';
    ctx.lineWidth = 2;
    ctx.strokeRect(paddingX, y, contentWidth, 174);

    ctx.fillStyle = '#7D1D25';
    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('PROCUREMENT & TENDER SPECIFICATION', paddingX + 28, y + 40);

    ctx.fillStyle = '#0E233F';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Reference: ${item.tenderRef || 'School Procurement'}   |   Category: ${item.tenderCategory || 'General'}`,
      paddingX + 28,
      y + 84
    );
    ctx.fillText(
      `Submission Desk: ${item.submissionPlace || 'Administration & Bursar Block'}`,
      paddingX + 28,
      y + 124
    );
    ctx.fillStyle = '#4E5968';
    ctx.font = '500 19px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `Closing Schedule (EAT): ${item.effectiveDate}${realtime.label ? ` — ${realtime.label}` : ''}`,
      paddingX + 28,
      y + 156
    );
    y += 216;
  }

  // Full Notice Body Text
  ctx.fillStyle = '#1E242B';
  ctx.font = '400 28px system-ui, -apple-system, sans-serif';
  for (const line of bodyLines) {
    if (line === '') {
      y += 20;
    } else {
      ctx.fillText(line, paddingX, y);
      y += 42;
    }
  }

  // Official Footer Band
  const footerY = totalHeight - 138;
  ctx.fillStyle = '#D6CFC2';
  ctx.fillRect(paddingX, footerY, contentWidth, 2);

  ctx.fillStyle = '#0E233F';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `${schoolProfile.name} · ${schoolProfile.postalAddress} · Tel: ${schoolProfile.phone}`,
    paddingX,
    footerY + 46
  );

  ctx.fillStyle = '#4E5968';
  ctx.font = '500 18px system-ui, -apple-system, sans-serif';
  const enquiryEmail = schoolProfile.admissionsEmail?.trim() || schoolProfile.generalEmail || '';
  ctx.fillText(
    `${enquiryEmail ? `Enquiries: ${enquiryEmail}  ·  ` : ''}Published ${item.publishedDate}  ·  Official School Notice`,
    paddingX,
    footerY + 80
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}

/**
 * Generates and downloads a complete, print-ready official notice/tender PNG poster
 * containing the school crest, title, deadline/status, optional photo banner, tender box,
 * full notice body text, and school contact footer.
 */
export async function downloadNoticePoster(
  item: SchoolAnnouncement,
  schoolProfile: Pick<
    SchoolProfile,
    'name' | 'mottoDisplay' | 'postalAddress' | 'phone' | 'admissionsEmail' | 'location'
  > & { generalEmail?: string }
): Promise<{ ok: boolean; filename?: string; error?: string }> {
  const baseName = `inkiito-manoh-${slugifyFilename(item.title)}`;
  const canvasBlob = await generateNoticePosterCanvasPng(item, schoolProfile);
  if (canvasBlob) {
    const filename = `${baseName}-poster.png`;
    triggerBlobDownload(canvasBlob, filename);
    return { ok: true, filename };
  }

  return { ok: false, error: 'Unable to generate downloadable poster file in this browser.' };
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

