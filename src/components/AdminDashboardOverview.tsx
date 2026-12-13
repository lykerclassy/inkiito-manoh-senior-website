import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Handshake,
  Home,
  Image as ImageIcon,
  Inbox,
  Megaphone,
  Newspaper,
  Plus,
  ShieldCheck,
  Trophy,
  Wrench,
} from 'lucide-react';
import type { CmsAuditLogRecord } from '../hooks/useAdminAuth';
import type { PageRoute, SchoolCmsState, SiteAvailabilityConfig } from '../types/school';

export type DashboardTabId =
  | 'overview'
  | 'profile'
  | 'partners'
  | 'academics'
  | 'news'
  | 'announcements'
  | 'events'
  | 'media'
  | 'campus-life'
  | 'gallery'
  | 'inbox'
  | 'seo'
  | 'security';

interface AdminDashboardOverviewProps {
  cms: SchoolCmsState;
  adminDisplayName: string;
  adminEmail: string;
  adminRoleLabel: string;
  auditLogs: CmsAuditLogRecord[];
  cloudSubscriberCount: number;
  onSelectTab: (tab: DashboardTabId) => void;
  onSelectSeoRouteForEdit: (route: PageRoute) => void;
  onNavigate: (route: PageRoute) => void;
  onUpdateSiteAvailability: (config: SiteAvailabilityConfig) => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onExportStaticBundleJson: () => void;
}

const PUBLIC_SEO_ROWS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home (/)' },
  { route: 'about', label: 'About & Heritage (/about)' },
  { route: 'academics', label: 'Academics & CBE (/academics)' },
  { route: 'events', label: 'Events & Honours (/events)' },
  { route: 'admissions', label: 'Admissions & Fees (/admissions)' },
  { route: 'news', label: 'School News (/news)' },
  { route: 'campus-life', label: 'Campus Life (/campus-life)' },
  { route: 'gallery', label: 'Photo Gallery (/gallery)' },
  { route: 'announcements', label: 'Official Notices (/announcements)' },
  { route: 'contact', label: 'Contact Office (/contact)' },
  { route: 'privacy', label: 'Privacy Policy (/privacy)' },
  { route: 'cookies', label: 'Cookie Policy (/cookies)' },
  { route: 'terms', label: 'Terms of Use (/terms)' },
];

interface CombinedSubmissionItem {
  id: string;
  kind: 'Admissions' | 'Message' | 'RSVP';
  sender: string;
  summary: string;
  reference: string;
  submittedAt: string;
}

function formatShortTimestamp(isoString?: string): string {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('en-KE', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export function AdminDashboardOverview({
  cms,
  adminDisplayName,
  adminEmail,
  adminRoleLabel,
  auditLogs,
  cloudSubscriberCount,
  onSelectTab,
  onSelectSeoRouteForEdit,
  onNavigate,
  onUpdateSiteAvailability,
  onNotifySuccess,
  onExportStaticBundleJson,
}: AdminDashboardOverviewProps) {
  const isMaintenanceMode = cms.siteAvailability.maintenanceMode;

  const handleToggleMaintenance = (nextEnabled: boolean) => {
    onUpdateSiteAvailability({
      ...cms.siteAvailability,
      maintenanceMode: nextEnabled,
    });
    onNotifySuccess(
      nextEnabled
        ? `Public ${
            cms.siteAvailability.scope === 'entire-site' ? 'website' : 'landing page'
          } switched OFF for maintenance.`
        : 'Public website is now LIVE for visitors.',
      {
        action: nextEnabled ? 'Enabled Maintenance Mode' : 'Restored Live Website',
        section: 'Website Availability',
      }
    );
  };
  const pinnedAnnouncement = cms.announcements.find((a) => a.pinned);
  const totalInboxCount =
    cms.admissionsInquiries.length +
    cms.contactMessages.length +
    cms.eventRsvps.length +
    cms.newsletterSubscribers.length;

  const optimalSeoCount = PUBLIC_SEO_ROWS.filter((row) => {
    const cfg = cms.seoByRoute[row.route];
    const titleLen = cfg?.title?.trim().length ?? 0;
    const descLen = cfg?.description?.trim().length ?? 0;
    return titleLen >= 25 && titleLen <= 68 && descLen >= 80;
  }).length;
  const seoScorePct = Math.round((optimalSeoCount / PUBLIC_SEO_ROWS.length) * 100);

  const recentSubmissions: CombinedSubmissionItem[] = [
    ...cms.admissionsInquiries.map((inq) => ({
      id: `adm-${inq.id}`,
      kind: 'Admissions' as const,
      sender: inq.parentName,
      summary: `${inq.studentName} · ${inq.pathway} · ${inq.boardingOption}`,
      reference: inq.reference,
      submittedAt: inq.submittedAt,
    })),
    ...cms.contactMessages.map((msg) => ({
      id: `msg-${msg.id}`,
      kind: 'Message' as const,
      sender: msg.name,
      summary: `${msg.department} — ${msg.message}`,
      reference: msg.reference,
      submittedAt: msg.submittedAt,
    })),
    ...cms.eventRsvps.map((rsvp) => ({
      id: `rsvp-${rsvp.id}`,
      kind: 'RSVP' as const,
      sender: rsvp.fullName,
      summary: `${rsvp.eventTitle} (${rsvp.guestCount} guest${rsvp.guestCount === 1 ? '' : 's'})`,
      reference: rsvp.role,
      submittedAt: rsvp.submittedAt,
    })),
  ]
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 5);

  const metrics = [
    {
      label: 'School Identity & Team',
      value: cms.leadershipTeam.length,
      detail: `${cms.coreValues.length} core values · ${(cms.schoolPartners ?? []).length} partners`,
      tab: 'profile' as DashboardTabId,
      icon: Building2,
    },
    {
      label: 'Academics & Fees',
      value: cms.academicPathways.length,
      detail: `${cms.feeSchedule.length} fee rows · ${cms.termDates.length} term dates`,
      tab: 'academics' as DashboardTabId,
      icon: BookOpen,
    },
    {
      label: 'News & Dispatches',
      value: cms.newsPosts.length,
      detail: `${cms.newsPosts.filter((p) => p.featured).length} featured articles`,
      tab: 'news' as DashboardTabId,
      icon: Newspaper,
    },
    {
      label: 'Official Notices',
      value: cms.announcements.length,
      detail: pinnedAnnouncement ? '1 pinned live' : 'None pinned',
      tab: 'announcements' as DashboardTabId,
      icon: Megaphone,
    },
    {
      label: 'Events & Honours',
      value: cms.events.length + cms.achievements.length,
      detail: `${cms.events.length} events · ${cms.achievements.length} honours`,
      tab: 'events' as DashboardTabId,
      icon: Trophy,
    },
    {
      label: 'Public Form Inbox',
      value: totalInboxCount,
      detail: `${cms.admissionsInquiries.length} inquiries · ${cms.contactMessages.length} msgs · ${cloudSubscriberCount} cloud subs`,
      tab: 'inbox' as DashboardTabId,
      icon: Inbox,
    },
  ];

  const readinessChecks = [
    {
      label: 'Homepage Hero Slides',
      detail: `${cms.heroSlides.length} active slide(s)`,
      ok: cms.heroSlides.length >= 1,
      tab: 'media' as DashboardTabId,
    },
    {
      label: 'Pinned Official Circular',
      detail: pinnedAnnouncement ? pinnedAnnouncement.title : 'No notice currently pinned',
      ok: Boolean(pinnedAnnouncement),
      tab: 'announcements' as DashboardTabId,
    },
    {
      label: 'Term Calendar Configured',
      detail: `${cms.termDates.length} academic term(s) listed`,
      ok: cms.termDates.length >= 1,
      tab: 'academics' as DashboardTabId,
    },
    {
      label: 'Fee Schedule Voteheads',
      detail: `${cms.feeSchedule.length} fee votehead row(s) active`,
      ok: cms.feeSchedule.length >= 1,
      tab: 'academics' as DashboardTabId,
    },
    {
      label: 'Photo Gallery Media',
      detail: `${cms.galleryItems.length} campus photograph(s) published`,
      ok: cms.galleryItems.length >= 4,
      tab: 'gallery' as DashboardTabId,
    },
    {
      label: 'Our Partners & Logos',
      detail: `${(cms.schoolPartners ?? []).length} partner(s) · ${
        (cms.schoolPartners ?? []).filter((p) => Boolean(p.logoUrl?.trim())).length
      } logo(s) uploaded`,
      ok: (cms.schoolPartners ?? []).length >= 1,
      tab: 'partners' as DashboardTabId,
    },
    {
      label: 'Cloud Subscriber Backup',
      detail:
        cms.newsletterSubscribers.length === 0
          ? 'No subscriber emails recorded yet'
          : `${cloudSubscriberCount} of ${cms.newsletterSubscribers.length} backed up to Firestore`,
      ok:
        cms.newsletterSubscribers.length === 0 ||
        cloudSubscriberCount >= cms.newsletterSubscribers.length,
      tab: 'inbox' as DashboardTabId,
    },
  ];

  const readinessPassed = readinessChecks.filter((c) => c.ok).length;

  return (
    <div className="space-y-6">
      {/* Executive Welcome + Quick Publishing Launchpad */}
      <section className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              {adminRoleLabel} · {cms.schoolProfile.shortName}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#0E233F] sm:text-3xl">
              Welcome back, {adminDisplayName}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#4A5568]">
              Signed in as <span className="break-all font-medium text-[#0E233F]">{adminEmail}</span>. Publish
              news, notices, fees, or gallery updates live to Firestore and preview changes
              immediately on the school website.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-4 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9] sm:w-auto"
            >
              <Home className="h-4 w-4 text-[#7D1D25]" aria-hidden="true" />
              <span>Visit Landing Page</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('seo')}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#61141B] sm:w-auto"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>SEO &amp; Sitemap</span>
            </button>
          </div>
        </div>

        <div className="mt-5 border-t border-[#E4DFD5] pt-4">
          <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#4A5568] uppercase">
            Quick Publishing Launchpad
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectTab('news')}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4DFD5] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] transition-colors hover:border-[#0E233F]/40 hover:bg-[#F2EFE9]"
            >
              <Plus className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
              <span>Publish News</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('announcements')}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4DFD5] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] transition-colors hover:border-[#0E233F]/40 hover:bg-[#F2EFE9]"
            >
              <Megaphone className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
              <span>Post Official Notice</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('academics')}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4DFD5] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] transition-colors hover:border-[#0E233F]/40 hover:bg-[#F2EFE9]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
              <span>Fees &amp; Term Dates</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('gallery')}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4DFD5] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] transition-colors hover:border-[#0E233F]/40 hover:bg-[#F2EFE9]"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
              <span>Upload Gallery Photos</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4DFD5] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] transition-colors hover:border-[#0E233F]/40 hover:bg-[#F2EFE9]"
            >
              <Building2 className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
              <span>School Profile &amp; Staff</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('partners')}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4DFD5] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] transition-colors hover:border-[#0E233F]/40 hover:bg-[#F2EFE9]"
            >
              <Handshake className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
              <span>Our Partners &amp; Logos</span>
            </button>
          </div>
        </div>

        {/* Public Website Maintenance Switch Bar */}
        <div
          className={`mt-5 flex flex-col justify-between gap-3 rounded-md border p-3.5 sm:flex-row sm:items-center ${
            isMaintenanceMode
              ? 'border-[#7D1D25]/40 bg-[#FDF5F5]'
              : 'border-[#E4DFD5] bg-[#FAF8F5]'
          }`}
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <Wrench
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                isMaintenanceMode ? 'text-[#7D1D25]' : 'text-[#0F766E]'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0E233F]">
                {isMaintenanceMode
                  ? `Maintenance Mode Active (${
                      cms.siteAvailability.scope === 'entire-site'
                        ? 'All Public Pages Offline'
                        : 'Landing Page Switched Off'
                    })`
                  : 'Public Website Status: Live & Open to Visitors'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#4A5568]">
                {isMaintenanceMode
                  ? 'Visitors see the official maintenance notice while you update content in Admin.'
                  : 'Switch off the landing page or entire public site temporarily while making major updates.'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectTab('seo')}
              className="inline-flex min-h-[36px] items-center rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-semibold whitespace-nowrap text-[#0E233F] hover:bg-[#F2EFE9]"
            >
              Edit Scope &amp; Message
            </button>
            <button
              type="button"
              onClick={() => handleToggleMaintenance(!isMaintenanceMode)}
              className={`inline-flex min-h-[36px] items-center rounded-md px-3.5 text-xs font-semibold whitespace-nowrap text-white transition-colors ${
                isMaintenanceMode
                  ? 'bg-[#0F766E] hover:bg-[#0B5D56]'
                  : 'bg-[#7D1D25] hover:bg-[#5F1319]'
              }`}
            >
              {isMaintenanceMode ? 'Bring Public Site Live' : 'Switch Off Public Site'}
            </button>
          </div>
        </div>
      </section>

      {/* 6-Metric KPI Strip */}
      <section aria-label="School CMS key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <button
              key={metric.label}
              type="button"
              onClick={() => onSelectTab(metric.tab)}
              className="flex min-w-0 flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-4 text-left transition-colors hover:border-[#0E233F]/40 hover:bg-[#FAF8F5] sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#4A5568]">{metric.label}</span>
                <Icon className="h-4 w-4 shrink-0 text-[#7D1D25]" aria-hidden="true" />
              </div>
              <p className="mt-3 font-mono text-2xl font-semibold text-[#0E233F] tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1 break-words text-xs text-[#64748B]">{metric.detail}</p>
            </button>
          );
        })}
      </section>

      {/* Main Operational Two-Column Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left Column: Inbox Feed + SEO Readiness Table */}
        <div className="min-w-0 space-y-6 xl:col-span-7">
          {/* Live Recent Submissions Inbox */}
          <section className="rounded-lg border border-[#E4DFD5] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DFD5] px-4 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Admissions &amp; Parent Desk
                </p>
                <h2 className="mt-0.5 font-serif text-lg font-bold text-[#0E233F]">
                  Recent Form Submissions &amp; Leads
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('inbox')}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#0E233F] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#17365E]"
              >
                <span>Open Full Inbox ({totalInboxCount})</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 divide-x divide-y divide-[#E4DFD5] border-b border-[#E4DFD5] bg-[#FAF8F5] text-xs sm:grid-cols-4 sm:divide-y-0">
              <div className="min-w-0 px-3.5 py-3 sm:px-4">
                <p className="text-[#4A5568]">Admissions</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#0E233F] tabular-nums">
                  {cms.admissionsInquiries.length}
                </p>
              </div>
              <div className="min-w-0 px-3.5 py-3 sm:px-4">
                <p className="text-[#4A5568]">Contact Msgs</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#0E233F] tabular-nums">
                  {cms.contactMessages.length}
                </p>
              </div>
              <div className="min-w-0 px-3.5 py-3 sm:px-4">
                <p className="text-[#4A5568]">Event RSVPs</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#0E233F] tabular-nums">
                  {cms.eventRsvps.length}
                </p>
              </div>
              <div className="min-w-0 px-3.5 py-3 sm:px-4">
                <p className="text-[#4A5568]">Subscribers</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#0E233F] tabular-nums">
                  {cms.newsletterSubscribers.length}
                </p>
              </div>
            </div>

            {recentSubmissions.length === 0 ? (
              <div className="px-4 py-8 text-center sm:px-6">
                <p className="text-sm font-semibold text-[#0E233F]">
                  No incoming inquiries, messages, or RSVPs yet
                </p>
                <p className="mt-1 text-xs text-[#4A5568]">
                  Submissions from the Admissions, Contact, and Event RSVP forms on the public
                  website will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E4DFD5]">
                {recentSubmissions.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:px-6"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-semibold text-[#7D1D25] uppercase">{item.kind}</span>
                        <span className="text-[#94A3B8]">·</span>
                        <span className="font-semibold text-[#0E233F]">{item.sender}</span>
                        <span className="font-mono text-[11px] text-[#64748B]">
                          {item.reference}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 break-words text-xs text-[#4A5568] sm:line-clamp-1">
                        {item.summary}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[#64748B] tabular-nums">
                      {formatShortTimestamp(item.submittedAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Public Page SEO Readiness Table */}
          <section className="rounded-lg border border-[#E4DFD5] bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E4DFD5] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                    Public Page SEO Readiness
                  </h2>
                  <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                    {optimalSeoCount}/{PUBLIC_SEO_ROWS.length} Optimal ({seoScorePct}%)
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[#F2EFE9]">
                  <div
                    className="h-full bg-[#0F766E] transition-all"
                    style={{ width: `${seoScorePct}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('seo')}
                className="inline-flex min-h-[38px] items-center gap-1.5 self-start whitespace-nowrap rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9] sm:self-auto"
              >
                <Globe className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                <span>Auto-Synced /sitemap.xml</span>
              </button>
            </div>

            {/* Mobile Card View for SEO Readiness */}
            <div className="divide-y divide-[#E4DFD5] sm:hidden">
              {PUBLIC_SEO_ROWS.map((row) => {
                const cfg = cms.seoByRoute[row.route];
                const titleLen = cfg?.title?.trim().length ?? 0;
                const descLen = cfg?.description?.trim().length ?? 0;
                const isOptimal = titleLen >= 25 && titleLen <= 68 && descLen >= 80;
                return (
                  <div key={row.route} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0E233F]">{row.label}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            isOptimal ? 'text-[#0F766E]' : 'text-[#B48332]'
                          }`}
                        >
                          {isOptimal ? 'Optimal' : 'Needs Review'}
                        </span>
                        <span className="text-[#94A3B8]">·</span>
                        <span className="font-mono text-[#64748B] tabular-nums">
                          {titleLen} chars
                        </span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectSeoRouteForEdit(row.route)}
                        className="inline-flex min-h-[36px] items-center rounded border border-[#D4CEC2] bg-[#FAF8F5] px-2.5 text-xs font-semibold text-[#7D1D25]"
                      >
                        Edit SEO
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate(row.route)}
                        aria-label={`Open ${row.label}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-[#D4CEC2] text-[#4A5568] hover:text-[#0E233F]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View for SEO Readiness */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="min-w-full divide-y divide-[#E4DFD5] text-left text-sm">
                <thead className="bg-[#FAF8F5] text-xs font-semibold tracking-wider text-[#4A5568] uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3">
                      Page Route
                    </th>
                    <th scope="col" className="px-5 py-3 text-right">
                      Title Chars
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DFD5]">
                  {PUBLIC_SEO_ROWS.map((row) => {
                    const cfg = cms.seoByRoute[row.route];
                    const titleLen = cfg?.title?.trim().length ?? 0;
                    const descLen = cfg?.description?.trim().length ?? 0;
                    const isOptimal = titleLen >= 25 && titleLen <= 68 && descLen >= 80;
                    return (
                      <tr key={row.route} className="hover:bg-[#FAF8F5]">
                        <td className="px-5 py-3 font-medium text-[#0E233F]">{row.label}</td>
                        <td className="px-5 py-3 text-right font-mono text-xs text-[#4A5568] tabular-nums">
                          {titleLen}
                        </td>
                        <td className="px-5 py-3 text-xs font-semibold">
                          <span className={isOptimal ? 'text-[#0F766E]' : 'text-[#B48332]'}>
                            {isOptimal ? 'Optimal' : 'Needs Review'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => onSelectSeoRouteForEdit(row.route)}
                              className="text-xs font-semibold text-[#7D1D25] hover:underline"
                            >
                              Edit SEO
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate(row.route)}
                              aria-label={`Open ${row.label}`}
                              title={`Open ${row.label}`}
                              className="text-[#4A5568] hover:text-[#0E233F]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Column: Content Health + Editorial Snapshot + Audit/Export */}
        <div className="min-w-0 space-y-6 xl:col-span-5">
          {/* Site Publishing Health Checklist */}
          <section className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-[#E4DFD5] pb-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Website Health
                </p>
                <h2 className="mt-0.5 font-serif text-lg font-bold text-[#0E233F]">
                  Content &amp; Publishing Checklist
                </h2>
              </div>
              <span className="shrink-0 font-mono text-sm font-semibold text-[#0E233F] tabular-nums">
                {readinessPassed}/{readinessChecks.length} Ready
              </span>
            </div>

            <ul className="mt-4 divide-y divide-[#E4DFD5]">
              {readinessChecks.map((check) => (
                <li key={check.label} className="flex items-start justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    {check.ok ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#B48332]"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0E233F]">{check.label}</p>
                      <p className="break-words text-xs text-[#4A5568]">{check.detail}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTab(check.tab)}
                    className="inline-flex min-h-[34px] shrink-0 items-center px-1.5 text-xs font-semibold text-[#7D1D25] hover:underline"
                  >
                    Manage
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Published News & Upcoming Events */}
          <section className="rounded-lg border border-[#E4DFD5] bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-[#E4DFD5] px-4 py-4 sm:px-6">
              <h2 className="font-serif text-lg font-bold text-[#0E233F]">
                News &amp; Upcoming Calendar
              </h2>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectTab('news')}
                  className="text-xs font-semibold text-[#7D1D25] hover:underline"
                >
                  News
                </button>
                <span className="text-[#D4CEC2]">·</span>
                <button
                  type="button"
                  onClick={() => onSelectTab('events')}
                  className="text-xs font-semibold text-[#7D1D25] hover:underline"
                >
                  Events
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#E4DFD5]">
              {cms.newsPosts.slice(0, 3).map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#64748B]">
                      News · {post.category} · <span className="tabular-nums">{post.publishedDate}</span>
                    </p>
                    <p className="truncate font-serif text-sm font-bold text-[#0E233F]">
                      {post.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('news')}
                    aria-label={`View ${post.title} on News page`}
                    className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center text-[#4A5568] hover:text-[#0E233F]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {cms.events.slice(0, 2).map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-3 bg-[#FAF8F5]/60 px-4 py-3 sm:px-6"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#64748B]">
                        Event · {evt.date} · {evt.venue}
                      </p>
                      <p className="truncate font-serif text-sm font-bold text-[#0E233F]">
                        {evt.title}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('events')}
                    aria-label={`View ${evt.title} on Events page`}
                    className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center text-[#4A5568] hover:text-[#0E233F]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Cloud Backup & Activity Log */}
          <section className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#E4DFD5] pb-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Backup &amp; Security Audit
                </p>
                <h2 className="mt-0.5 font-serif text-lg font-bold text-[#0E233F]">
                  Cloud Backup &amp; Recent Trail
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('security')}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#7D1D25] hover:underline"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Team &amp; Logs</span>
              </button>
            </div>

            {auditLogs.length === 0 ? (
              <p className="mt-4 text-xs leading-relaxed text-[#4A5568]">
                CMS updates, notice pins, subscriber backups, and admin role changes are recorded
                automatically in Firestore during active sessions.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E4DFD5]">
                {auditLogs.slice(0, 4).map((log) => (
                  <li key={log.id} className="py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0E233F]">{log.action}</span>
                      <span className="shrink-0 font-mono text-[#64748B] tabular-nums">
                        {formatShortTimestamp(log.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 break-words text-xs text-[#4A5568]">{log.summary}</p>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#E4DFD5] pt-4 sm:flex sm:flex-wrap">
              <button
                type="button"
                onClick={onExportStaticBundleJson}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#0E233F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#17365E] sm:flex-1"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download Full Backup JSON</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('seo')}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#D4CEC2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5] sm:flex-1"
              >
                <Globe className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
                <span>SEO &amp; Sitemap Settings</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
