import { useState } from 'react';
import { CloudUpload, Download, RefreshCw, Search, Trash2 } from 'lucide-react';
import type { CloudSubscriberRecord } from '../../hooks/useAdminAuth';
import type {
  AdmissionsInquiry,
  ContactMessage,
  EventRsvpRecord,
  NewsletterSubscriber,
  NewsletterSubscriberRole,
} from '../../types/school';

interface AdminSubmissionsInboxPanelProps {
  admissionsInquiries: AdmissionsInquiry[];
  contactMessages: ContactMessage[];
  eventRsvps: EventRsvpRecord[];
  newsletterSubscribers: NewsletterSubscriber[];
  cloudSubscribers: CloudSubscriberRecord[];
  isSyncingCloud: boolean;
  isRefreshingInbox?: boolean;
  onRefreshInbox?: () => Promise<void>;
  onDeleteAdmissionsInquiry: (id: string) => Promise<void> | void;
  onExportAdmissionsInquiriesCsv: () => void;
  onDeleteContactMessage: (id: string) => Promise<void> | void;
  onExportContactMessagesCsv: () => void;
  onDeleteEventRsvp: (id: string) => Promise<void> | void;
  onExportEventRsvpsCsv: () => void;
  onDeleteNewsletterSubscriber: (id: string) => Promise<void> | void;
  onExportSubscribersCsv: () => void;
  onSyncSubscribersToCloud: () => void;
  onNotifySuccess: (msg: string, auditInfo?: { action: string; section: string }) => void;
  onNotifyError?: (msg: string) => void;
}

type InboxSubTab = 'admissions' | 'messages' | 'rsvps' | 'subscribers';

export function AdminSubmissionsInboxPanel({
  admissionsInquiries,
  contactMessages,
  eventRsvps,
  newsletterSubscribers,
  cloudSubscribers,
  isSyncingCloud,
  isRefreshingInbox = false,
  onRefreshInbox,
  onDeleteAdmissionsInquiry,
  onExportAdmissionsInquiriesCsv,
  onDeleteContactMessage,
  onExportContactMessagesCsv,
  onDeleteEventRsvp,
  onExportEventRsvpsCsv,
  onDeleteNewsletterSubscriber,
  onExportSubscribersCsv,
  onSyncSubscribersToCloud,
  onNotifySuccess,
  onNotifyError,
}: AdminSubmissionsInboxPanelProps) {
  const [subTab, setSubTab] = useState<InboxSubTab>('admissions');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [subscriberSearch, setSubscriberSearch] = useState('');
  const [subscriberRoleFilter, setSubscriberRoleFilter] = useState<
    'All' | NewsletterSubscriberRole
  >('All');

  const filteredSubscribers = newsletterSubscribers.filter((sub) => {
    const matchesRole = subscriberRoleFilter === 'All' || sub.role === subscriberRoleFilter;
    const matchesSearch =
      !subscriberSearch.trim() ||
      sub.email.toLowerCase().includes(subscriberSearch.trim().toLowerCase());
    return matchesRole && matchesSearch;
  });

  const formatShortDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-KE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const handleDeleteRecord = async (
    id: string,
    fn: (targetId: string) => Promise<void> | void,
    successMsg: string
  ) => {
    setDeletingId(id);
    try {
      await fn(id);
      onNotifySuccess(successMsg);
    } catch (err) {
      onNotifyError?.(err instanceof Error ? err.message : 'Unable to delete record from cloud.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[#E4DFD5] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {[
            { id: 'admissions' as InboxSubTab, label: `Admissions Inquiries (${admissionsInquiries.length})` },
            { id: 'messages' as InboxSubTab, label: `Contact Messages (${contactMessages.length})` },
            { id: 'rsvps' as InboxSubTab, label: `Event RSVPs (${eventRsvps.length})` },
            { id: 'subscribers' as InboxSubTab, label: `Newsletter Subscribers (${newsletterSubscribers.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                subTab === tab.id
                  ? 'bg-[#0E233F] text-white'
                  : 'border border-[#D4CEC2] bg-white text-[#0E233F] hover:bg-[#F2EFE9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {onRefreshInbox && (
          <button
            type="button"
            disabled={isRefreshingInbox}
            onClick={async () => {
              try {
                await onRefreshInbox();
                onNotifySuccess('Refreshed live parent & student submissions from Firestore.');
              } catch (err) {
                onNotifyError?.(
                  err instanceof Error ? err.message : 'Failed to refresh inbox from cloud.'
                );
              }
            }}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-md border border-[#D4CEC2] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] hover:bg-[#FAF8F5] disabled:opacity-60 lg:self-auto"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshingInbox ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isRefreshingInbox ? 'Refreshing...' : 'Refresh Cloud Inbox'}</span>
          </button>
        )}
      </div>

      {subTab === 'admissions' && (
        <div className="rounded-lg border border-[#E4DFD5] bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E4DFD5] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
            <div className="min-w-0">
              <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                Grade 10 &amp; Transfer Admissions Inquiries
              </h2>
              <p className="text-xs text-[#4A5568]">
                Parent inquiries submitted anywhere on the web are stored securely in Firestore.
              </p>
            </div>
            <button
              type="button"
              disabled={admissionsInquiries.length === 0}
              onClick={onExportAdmissionsInquiriesCsv}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] hover:bg-[#0E233F] hover:text-white disabled:opacity-50 sm:self-auto"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
          {admissionsInquiries.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4A5568]">
              No admissions inquiries submitted yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E4DFD5]">
              {admissionsInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-semibold text-[#7D1D25]">
                      {inq.reference} · {formatShortDate(inq.submittedAt)}
                    </p>
                    <p className="mt-1 break-words font-serif text-base font-bold text-[#0E233F]">
                      Student: {inq.studentName} · Parent: {inq.parentName}
                    </p>
                    <p className="mt-0.5 break-words text-xs text-[#4A5568]">
                      Phone: <span className="font-mono">{inq.phone}</span> · Pathway: {inq.pathway} ·{' '}
                      {inq.boardingOption}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#64748B]">
                      {inq.consentAccepted
                        ? `Consent Confirmed · v${inq.consentPolicyVersion || '2026-12'}`
                        : 'Pre-consent archive'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={deletingId === inq.id}
                    onClick={() =>
                      void handleDeleteRecord(
                        inq.id,
                        onDeleteAdmissionsInquiry,
                        `Removed admissions inquiry ${inq.reference}.`
                      )
                    }
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 self-end rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5] disabled:opacity-50 sm:self-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{deletingId === inq.id ? 'Deleting...' : 'Delete'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'messages' && (
        <div className="rounded-lg border border-[#E4DFD5] bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E4DFD5] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
            <div className="min-w-0">
              <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                Parent &amp; Community Contact Messages
              </h2>
              <p className="text-xs text-[#4A5568]">
                Direct inquiries submitted via the Contact page across all visitor devices.
              </p>
            </div>
            <button
              type="button"
              disabled={contactMessages.length === 0}
              onClick={onExportContactMessagesCsv}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] hover:bg-[#0E233F] hover:text-white disabled:opacity-50 sm:self-auto"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
          {contactMessages.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4A5568]">
              No contact messages recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E4DFD5]">
              {contactMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-start sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-semibold text-[#7D1D25]">
                      {msg.reference} · {msg.department} · {formatShortDate(msg.submittedAt)}
                    </p>
                    <p className="mt-1 break-words font-serif text-base font-bold text-[#0E233F]">{msg.name}</p>
                    <p className="mt-0.5 break-all text-xs text-[#4A5568]">
                      Phone: <span className="font-mono">{msg.phone || '—'}</span> · Email:{' '}
                      {msg.email || '—'}
                    </p>
                    <p className="mt-2 break-words text-sm text-[#17202E]">{msg.message}</p>
                    <p className="mt-1.5 text-[11px] font-medium text-[#64748B]">
                      {msg.consentAccepted
                        ? `Consent Confirmed · v${msg.consentPolicyVersion || '2026-12'}`
                        : 'Pre-consent archive'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={deletingId === msg.id}
                    onClick={() =>
                      void handleDeleteRecord(
                        msg.id,
                        onDeleteContactMessage,
                        `Removed contact message ${msg.reference}.`
                      )
                    }
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 self-end rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5] disabled:opacity-50 sm:self-start"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{deletingId === msg.id ? 'Deleting...' : 'Delete'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'rsvps' && (
        <div className="rounded-lg border border-[#E4DFD5] bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E4DFD5] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
            <div className="min-w-0">
              <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                Campus Event &amp; Open Day RSVPs
              </h2>
              <p className="text-xs text-[#4A5568]">
                Visitor registrations saved directly from Upcoming Events modals.
              </p>
            </div>
            <button
              type="button"
              disabled={eventRsvps.length === 0}
              onClick={onExportEventRsvpsCsv}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] hover:bg-[#0E233F] hover:text-white disabled:opacity-50 sm:self-auto"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
          {eventRsvps.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4A5568]">
              No event RSVPs recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E4DFD5]">
              {eventRsvps.map((rsvp) => (
                <div
                  key={rsvp.id}
                  className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-semibold text-[#7D1D25]">
                      {rsvp.eventDate} · {rsvp.guestCount} guest(s) · {rsvp.role}
                    </p>
                    <p className="mt-1 break-words font-serif text-base font-bold text-[#0E233F]">
                      {rsvp.fullName} — {rsvp.eventTitle}
                    </p>
                    <p className="mt-0.5 break-all text-xs text-[#4A5568]">
                      Phone: <span className="font-mono">{rsvp.phone || '—'}</span> · Email:{' '}
                      {rsvp.email || '—'} · Logged {formatShortDate(rsvp.submittedAt)}
                    </p>
                    {(rsvp.eligibilityDetail || rsvp.targetAudience) && (
                      <p className="mt-1 break-words text-xs font-medium text-[#0E233F]">
                        {rsvp.targetAudience ? `Target: ${rsvp.targetAudience} · ` : ''}
                        {rsvp.eligibilityDetail ? `Affiliation: ${rsvp.eligibilityDetail}` : ''}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] font-medium text-[#64748B]">
                      {rsvp.consentAccepted
                        ? `Consent Confirmed · v${rsvp.consentPolicyVersion || '2026-12'}`
                        : 'Pre-consent archive'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={deletingId === rsvp.id}
                    onClick={() =>
                      void handleDeleteRecord(
                        rsvp.id,
                        onDeleteEventRsvp,
                        `Removed RSVP from ${rsvp.fullName}.`
                      )
                    }
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 self-end rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25] hover:bg-[#FDF5F5] disabled:opacity-50 sm:self-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{deletingId === rsvp.id ? 'Deleting...' : 'Delete'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'subscribers' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-5 lg:flex-row lg:items-center">
              <div className="min-w-0">
                <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                  Footer Newsletter Directory ({newsletterSubscribers.length} Active ·{' '}
                  {cloudSubscribers.length} Firestore)
                </h2>
                <p className="mt-0.5 text-xs text-[#4A5568]">
                  Filter, export CSV mailing lists, or back up leads into Firestore.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap">
                <button
                  type="button"
                  disabled={newsletterSubscribers.length === 0}
                  onClick={onExportSubscribersCsv}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] hover:bg-[#0E233F] hover:text-white disabled:opacity-50 sm:w-auto"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  disabled={isSyncingCloud || newsletterSubscribers.length === 0}
                  onClick={onSyncSubscribersToCloud}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white hover:bg-[#61141B] disabled:opacity-50 sm:w-auto"
                >
                  <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isSyncingCloud ? 'Syncing...' : 'Sync Any Unsaved to Cloud'}</span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={subscriberSearch}
                  onChange={(e) => setSubscriberSearch(e.target.value)}
                  placeholder="Search subscriber email..."
                  className="min-h-[40px] w-full rounded-md border border-[#D4CEC2] bg-[#FAF8F5] py-2 pr-3 pl-10 text-sm"
                />
              </div>
              <select
                value={subscriberRoleFilter}
                onChange={(e) =>
                  setSubscriberRoleFilter(e.target.value as 'All' | NewsletterSubscriberRole)
                }
                className="min-h-[40px] rounded-md border border-[#D4CEC2] bg-white px-3 text-xs font-medium text-[#0E233F]"
              >
                <option value="All">All Subscriber Roles</option>
                <option value="Parent / Guardian">Parent / Guardian</option>
                <option value="Prospective Student">Prospective Student</option>
                <option value="Current Student">Current Student</option>
                <option value="Alumni / Community">Alumni / Community</option>
              </select>
            </div>

            {filteredSubscribers.length === 0 ? (
              <div className="mt-6 rounded-md border border-dashed border-[#D4CEC2] bg-[#FAF8F5] p-8 text-center text-sm text-[#4A5568]">
                No subscribers match the current filter.
              </div>
            ) : (
              <>
                <div className="mt-5 divide-y divide-[#E4DFD5] border-t border-[#E4DFD5] sm:hidden">
                  {filteredSubscribers.map((sub) => (
                    <div key={sub.id} className="flex flex-col gap-2.5 py-3.5">
                      <div className="min-w-0">
                        <p className="break-all text-sm font-semibold text-[#0E233F]">{sub.email}</p>
                        <p className="mt-0.5 text-xs text-[#4A5568]">
                          {sub.role} ·{' '}
                          <span className="font-mono text-[#64748B]">
                            {formatShortDate(sub.subscribedAt)}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-[#64748B]">
                          {sub.consentAccepted
                            ? `Consent Confirmed · v${sub.consentPolicyVersion || '2026-12'}`
                            : 'Pre-consent archive'}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={deletingId === sub.id}
                        onClick={() =>
                          void handleDeleteRecord(
                            sub.id,
                            onDeleteNewsletterSubscriber,
                            `Removed subscriber ${sub.email}.`
                          )
                        }
                        className="inline-flex min-h-[36px] items-center gap-1 self-end rounded border border-[#D4CEC2] px-3 text-xs font-semibold text-[#7D1D25] disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{deletingId === sub.id ? 'Removing...' : 'Remove'}</span>
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-5 hidden overflow-x-auto sm:block">
                  <table className="min-w-full divide-y divide-[#E4DFD5] text-left text-sm">
                    <thead className="bg-[#FAF8F5] text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          Email Address
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Role
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Subscribed
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Consent
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4DFD5]">
                      {filteredSubscribers.map((sub) => (
                        <tr key={sub.id} className="hover:bg-[#FAF8F5]">
                          <td className="break-all px-4 py-3 font-medium text-[#0E233F]">{sub.email}</td>
                          <td className="px-4 py-3 text-xs text-[#4A5568]">{sub.role}</td>
                          <td className="px-4 py-3 font-mono text-xs text-[#64748B]">
                            {formatShortDate(sub.subscribedAt)}
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-[#4A5568]">
                            {sub.consentAccepted
                              ? `Confirmed · v${sub.consentPolicyVersion || '2026-12'}`
                              : 'Pre-consent archive'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              disabled={deletingId === sub.id}
                              onClick={() =>
                                void handleDeleteRecord(
                                  sub.id,
                                  onDeleteNewsletterSubscriber,
                                  `Removed subscriber ${sub.email}.`
                                )
                              }
                              className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[#D4CEC2] px-2.5 text-xs font-semibold text-[#7D1D25] disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{deletingId === sub.id ? 'Removing...' : 'Remove'}</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
