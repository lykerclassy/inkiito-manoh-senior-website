import {
  ArrowRight,
  CloudUpload,
  ExternalLink,
  FileCode2,
  Globe,
  Image as ImageIcon,
  Layers,
  Mail,
  Megaphone,
  Newspaper,
  Trophy,
} from 'lucide-react';
import type { CmsAuditLogRecord } from '../hooks/useAdminAuth';
import type { PageRoute, SchoolCmsState } from '../types/school';

export type DashboardTabId =
  | 'overview'
  | 'news'
  | 'announcements'
  | 'events'
  | 'hero'
  | 'gallery'
  | 'subscribers'
  | 'seo'
  | 'security';

interface AdminDashboardOverviewProps {
  cms: SchoolCmsState;
  adminDisplayName: string;
  adminEmail: string;
  adminRoleLabel: string;
  auditLogs: CmsAuditLogRecord[];
  cloudSubscriberCount: number;
  isSyncingCloud: boolean;
  onSelectTab: (tab: DashboardTabId) => void;
  onSelectSeoRouteForEdit: (route: PageRoute) => void;
  onNavigate: (route: PageRoute) => void;
  onSyncSubscribersToCloud: () => void;
  onExportStaticJson: () => void;
  onExportSitemapXml: () => void;
}

const PUBLIC_SEO_ROWS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home (/)' },
  { route: 'about', label: 'About & Mission (/about)' },
  { route: 'academics', label: 'Academics & CBE (/academics)' },
  { route: 'events', label: 'Events & Honours (/events)' },
  { route: 'admissions', label: 'Admissions & Fees (/admissions)' },
  { route: 'news', label: 'School News (/news)' },
  { route: 'campus-life', label: 'Campus Life (/campus-life)' },
  { route: 'gallery', label: 'Photo Gallery (/gallery)' },
  { route: 'announcements', label: 'Notices & Adverts (/announcements)' },
  { route: 'contact', label: 'Contact Office (/contact)' },
];

export function AdminDashboardOverview({
  cms,
  adminDisplayName,
  adminEmail,
  adminRoleLabel,
  auditLogs,
  cloudSubscriberCount,
  isSyncingCloud,
  onSelectTab,
  onSelectSeoRouteForEdit,
  onNavigate,
  onSyncSubscribersToCloud,
  onExportStaticJson,
  onExportSitemapXml,
}: AdminDashboardOverviewProps) {
  const pinnedAnnouncement = cms.announcements.find((a) => a.pinned);

  const metrics = [
    {
      label: 'News & SEO Articles',
      value: cms.newsPosts.length,
      detail: `${cms.newsPosts.filter((p) => p.featured).length} featured`,
      tab: 'news' as DashboardTabId,
      icon: Newspaper,
    },
    {
      label: 'Notices & Adverts',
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
      label: 'Hero & Gallery Media',
      value: cms.heroSlides.length + cms.galleryItems.length,
      detail: `${cms.heroSlides.length} slides · ${cms.galleryItems.length} photos`,
      tab: 'gallery' as DashboardTabId,
      icon: ImageIcon,
    },
    {
      label: 'Newsletter Subscribers',
      value: cms.newsletterSubscribers.length,
      detail: `${cloudSubscriberCount} synced to cloud`,
      tab: 'subscribers' as DashboardTabId,
      icon: Mail,
    },
    {
      label: 'Indexed Public Routes',
      value: PUBLIC_SEO_ROWS.length,
      detail: 'Static SEO meta configured',
      tab: 'seo' as DashboardTabId,
      icon: Globe,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Executive Welcome Banner */}
      <div className="flex flex-col justify-between gap-5 rounded-lg border border-slate-200 bg-white p-6 sm:p-7 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
            Signed in as {adminRoleLabel}
          </p>
          <h1 className="mt-1.5 font-serif text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
            Welcome, {adminDisplayName}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Active session <span className="font-medium text-[#0B1F3A]">{adminEmail}</span>. Publish
            SEO content, manage notices &amp; posters, retrieve subscriber leads, and export static
            bundles for Inkiito Manoh Senior School.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('news')}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#7A1C24] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E131A]"
          >
            <Newspaper className="h-4 w-4" aria-hidden="true" />
            <span>Write SEO Article</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('announcements')}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white"
          >
            <Megaphone className="h-4 w-4" aria-hidden="true" />
            <span>Post Notice / Poster</span>
          </button>
        </div>
      </div>

      {/* Single-Elevation KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <button
              key={metric.label}
              type="button"
              onClick={() => onSelectTab(metric.tab)}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#0B1F3A]/40 hover:bg-[#F8FAFC]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">{metric.label}</span>
                <Icon className="h-4 w-4 shrink-0 text-[#7A1C24]" aria-hidden="true" />
              </div>
              <p className="mt-3 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{metric.detail}</p>
            </button>
          );
        })}
      </div>

      {/* Main 2-Column Dashboard Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left: Page SEO Readiness Matrix & Recent Dispatches */}
        <div className="space-y-6 xl:col-span-7">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#0B1F3A]">
                  Public Page SEO Readiness
                </h2>
                <p className="text-xs text-slate-500">
                  Meta title lengths &amp; descriptions across all 10 static public pages
                </p>
              </div>
              <button
                type="button"
                onClick={onExportSitemapXml}
                className="inline-flex min-h-[38px] items-center gap-1.5 self-start whitespace-nowrap rounded-md border border-slate-300 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100 sm:self-auto"
              >
                <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download sitemap.xml</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-[#F8FAFC] text-xs font-semibold tracking-wider text-slate-600 uppercase">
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
                <tbody className="divide-y divide-slate-200">
                  {PUBLIC_SEO_ROWS.map((row) => {
                    const cfg = cms.seoByRoute[row.route];
                    const titleLen = cfg?.title?.trim().length ?? 0;
                    const descLen = cfg?.description?.trim().length ?? 0;
                    const isOptimal = titleLen >= 25 && titleLen <= 68 && descLen >= 80;
                    return (
                      <tr key={row.route} className="hover:bg-[#F8FAFC]">
                        <td className="px-5 py-3 font-medium text-[#0B1F3A]">{row.label}</td>
                        <td className="px-5 py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                          {titleLen}
                        </td>
                        <td className="px-5 py-3 text-xs font-semibold">
                          <span className={isOptimal ? 'text-[#16A34A]' : 'text-[#D97706]'}>
                            {isOptimal ? 'Optimal' : 'Needs Review'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => onSelectSeoRouteForEdit(row.route)}
                              className="text-xs font-semibold text-[#7A1C24] hover:underline"
                            >
                              Edit SEO
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate(row.route)}
                              aria-label={`Open ${row.label}`}
                              className="text-slate-500 hover:text-[#0B1F3A]"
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
          </div>

          {/* Latest Articles Summary */}
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#0B1F3A]">
                  Latest Published News &amp; Dispatches
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('news')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A1C24] hover:underline"
              >
                <span>Manage All</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="divide-y divide-slate-200">
              {cms.newsPosts.slice(0, 4).map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col justify-between gap-2 px-6 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {post.category} · <span className="tabular-nums">{post.publishedDate}</span>
                    </p>
                    <p className="truncate font-serif text-sm font-bold text-[#0B1F3A]">
                      {post.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTab('news')}
                    className="shrink-0 self-start text-xs font-semibold text-[#0B1F3A] hover:text-[#7A1C24] sm:self-auto"
                  >
                    Open Editor
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Newsletter Capture Summary, Cloud Sync & Admin Audit Log */}
        <div className="space-y-6 xl:col-span-5">
          {/* Newsletter & Cloud Backup Card */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  Audience Capture
                </p>
                <h2 className="mt-1 font-serif text-lg font-bold text-[#0B1F3A]">
                  Footer Newsletter Subscribers
                </h2>
              </div>
              <span className="font-mono text-xl font-semibold text-[#0B1F3A] tabular-nums">
                {cms.newsletterSubscribers.length}
              </span>
            </div>

            {cms.newsletterSubscribers.length === 0 ? (
              <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-[#F8FAFC] p-5 text-center">
                <p className="text-sm font-semibold text-[#0B1F3A]">No local subscribers yet</p>
                <p className="mt-1 text-xs text-slate-600">
                  Emails submitted from the footer form appear here immediately and can be backed up
                  to Firestore.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-200">
                {cms.newsletterSubscribers.slice(0, 4).map((sub) => (
                  <li key={sub.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <span className="truncate font-medium text-[#0B1F3A]">{sub.email}</span>
                    <span className="shrink-0 text-slate-500">{sub.role}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-200 pt-4">
              <button
                type="button"
                disabled={isSyncingCloud || cms.newsletterSubscribers.length === 0}
                onClick={onSyncSubscribersToCloud}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132D54] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isSyncingCloud ? 'Syncing...' : 'Backup to Firestore'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('subscribers')}
                className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
              >
                View Directory
              </button>
            </div>
          </div>

          {/* Admin Activity Audit Log */}
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  Firestore Security Trail
                </p>
                <h2 className="mt-1 font-serif text-lg font-bold text-[#0B1F3A]">
                  Recent Admin Activity
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('security')}
                className="text-xs font-semibold text-[#7A1C24] hover:underline"
              >
                Team &amp; Logs
              </button>
            </div>

            {auditLogs.length === 0 ? (
              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                CMS publishes, notice updates, subscriber backups, and admin changes are recorded in
                your immutable Firestore audit log.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-200">
                {auditLogs.slice(0, 5).map((log) => {
                  const formatted = (() => {
                    if (!log.createdAt) return '';
                    try {
                      return new Intl.DateTimeFormat('en-KE', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      }).format(new Date(log.createdAt));
                    } catch {
                      return '';
                    }
                  })();
                  return (
                    <li key={log.id} className="py-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0B1F3A]">{log.action}</span>
                        <span className="font-mono text-slate-500 tabular-nums">{formatted}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{log.summary}</p>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onExportStaticJson}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export Static JSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
