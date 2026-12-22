import { useState } from 'react';
import {
  CheckCircle2,
  CloudUpload,
  Copy,
  LogOut,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  AdminRole,
  AdminUserRecord,
  CloudSubscriberRecord,
  CmsAuditLogRecord,
} from '../hooks/useAdminAuth';

interface AdminSecurityPanelProps {
  user: User;
  adminRole: AdminRole | null;
  isBootstrappedSuperAdmin: boolean;
  adminDirectory: AdminUserRecord[];
  auditLogs: CmsAuditLogRecord[];
  cloudSubscribers: CloudSubscriberRecord[];
  localSubscriberCount: number;
  isSyncingCloud: boolean;
  onSyncSubscribersToCloud: () => void;
  onAuthorizeAdmin: (
    uid: string,
    email: string,
    displayName: string,
    role: AdminRole
  ) => Promise<void>;
  onRevokeAdmin: (uid: string, email: string) => Promise<void>;
  onSignOut: () => void;
  onNotifySuccess: (msg: string) => void;
  onNotifyError: (msg: string) => void;
}

export function AdminSecurityPanel({
  user,
  adminRole,
  isBootstrappedSuperAdmin,
  adminDirectory,
  auditLogs,
  cloudSubscribers,
  localSubscriberCount,
  isSyncingCloud,
  onSyncSubscribersToCloud,
  onAuthorizeAdmin,
  onRevokeAdmin,
  onSignOut,
  onNotifySuccess,
  onNotifyError,
}: AdminSecurityPanelProps) {
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newRole, setNewRole] = useState<AdminRole>('editor');
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  const handleCopyOwnUid = async () => {
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2500);
    } catch {
      onNotifyError('Unable to copy UID to clipboard.');
    }
  };

  const handleAddAdmin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingAdmin(true);
    try {
      await onAuthorizeAdmin(newUid, newEmail, newDisplayName, newRole);
      onNotifySuccess(`Authorized ${newEmail.trim().toLowerCase()} as CMS ${newRole}.`);
      setNewUid('');
      setNewEmail('');
      setNewDisplayName('');
      setNewRole('editor');
    } catch (error) {
      onNotifyError(
        error instanceof Error ? error.message : 'Unable to authorize administrator.'
      );
    } finally {
      setSavingAdmin(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Active Firebase Session
                </p>
                <h2 className="font-serif text-xl font-bold text-[#0E233F]">
                  Authenticated Administrator Profile
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-md border border-[#7D1D25] bg-white px-4 py-2 text-xs font-semibold text-[#7D1D25] hover:bg-[#7D1D25] hover:text-white sm:self-auto"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-[#4A5568]">Google Email</dt>
              <dd className="mt-1 break-all text-sm font-semibold text-[#0E233F]">
                {user.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#4A5568]">Access Tier &amp; Verification</dt>
              <dd className="mt-1 text-sm font-semibold text-[#0F766E]">
                {adminRole === 'super_admin' ? 'Super Administrator' : 'CMS Editor'} · Verified
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-[#4A5568]">Firebase Authentication UID</dt>
              <dd className="mt-1.5 flex flex-col gap-2 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-3 sm:flex-row sm:items-center sm:justify-between">
                <code className="break-all font-mono text-xs text-[#0E233F]">{user.uid}</code>
                <button
                  type="button"
                  onClick={handleCopyOwnUid}
                  className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded border border-[#D4CEC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]"
                >
                  {copiedUid ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy UID</span>
                    </>
                  )}
                </button>
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex min-w-0 flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-4 sm:p-6 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Firestore Cloud Vault
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-[#0E233F]">
              Subscriber Lead Backup
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">
              Back up parent &amp; student newsletter emails stored in this browser directly to your
              PII-protected Firestore collection.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#E4DFD5] pt-4">
              <div>
                <p className="text-xs text-[#4A5568]">Browser Captured</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-[#0E233F] tabular-nums">
                  {localSubscriberCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#4A5568]">Firestore Archived</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-[#7D1D25] tabular-nums">
                  {cloudSubscribers.length}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={isSyncingCloud || localSubscriberCount === 0}
            onClick={onSyncSubscribersToCloud}
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#0E233F] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#17365E] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CloudUpload className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isSyncingCloud ? 'Syncing to Cloud...' : 'Sync Captured Emails to Cloud'}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {isBootstrappedSuperAdmin && (
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-4 sm:p-6">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Role-Based Access Control
              </p>
              <h3 className="mt-1 font-serif text-xl font-bold text-[#0E233F]">
                Authorize CMS Staff Account
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4A5568]">
                Ask the staff member to attempt sign-in on this page and share their Firebase User
                UID, then register them below.
              </p>

              <form onSubmit={handleAddAdmin} className="mt-5 space-y-4" noValidate>
                <div>
                  <label htmlFor="admin-add-uid" className="block text-sm font-medium text-[#0E233F]">
                    Firebase User UID *
                  </label>
                  <input
                    id="admin-add-uid"
                    type="text"
                    required
                    value={newUid}
                    onChange={(e) => setNewUid(e.target.value)}
                    placeholder="Paste staff Firebase UID"
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D4CEC2] bg-white px-3.5 py-2 font-mono text-xs text-[#0E233F]"
                  />
                </div>

                <div>
                  <label htmlFor="admin-add-email" className="block text-sm font-medium text-[#0E233F]">
                    Google Email Address *
                  </label>
                  <input
                    id="admin-add-email"
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="bursar@inkiitomanohseniorschool.co.ke"
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D4CEC2] bg-white px-3.5 py-2 text-sm text-[#0E233F]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="admin-add-name" className="block text-sm font-medium text-[#0E233F]">
                      Staff Name
                    </label>
                    <input
                      id="admin-add-name"
                      type="text"
                      value={newDisplayName}
                      onChange={(e) => setNewDisplayName(e.target.value)}
                      placeholder="e.g. Mrs. Grace Kariuki"
                      className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D4CEC2] bg-white px-3.5 py-2 text-sm text-[#0E233F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-add-role" className="block text-sm font-medium text-[#0E233F]">
                      Role Tier
                    </label>
                    <select
                      id="admin-add-role"
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value as AdminRole)}
                      className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D4CEC2] bg-white px-3 py-2 text-sm text-[#0E233F]"
                    >
                      <option value="editor">CMS Editor</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingAdmin}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#61141B] disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{savingAdmin ? 'Authorizing...' : 'Grant CMS Access'}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        <div className={`min-w-0 ${isBootstrappedSuperAdmin ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          <div className="rounded-lg border border-[#E4DFD5] bg-white">
            <div className="border-b border-[#E4DFD5] px-4 py-4 sm:px-6">
              <h3 className="font-serif text-xl font-bold text-[#0E233F]">
                Authorized Administrators ({adminDirectory.length})
              </h3>
              <p className="mt-0.5 text-xs text-[#4A5568]">
                Verified accounts permitted to manage CMS content and subscriber records.
              </p>
            </div>

            {adminDirectory.length === 0 ? (
              <div className="p-4 text-sm text-[#4A5568] sm:p-6">
                Your Super Administrator record is active and verified via Firebase Authentication.
              </div>
            ) : (
              <>
                <div className="divide-y divide-[#E4DFD5] sm:hidden">
                  {adminDirectory.map((admin) => (
                    <div key={admin.uid} className="flex flex-col gap-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0E233F]">{admin.displayName}</p>
                          <p className="break-all text-xs text-[#4A5568]">{admin.email}</p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-[#7D1D25]">
                          {admin.role === 'super_admin' ? 'Super Admin' : 'CMS Editor'}
                        </span>
                      </div>
                      <div className="flex justify-end">
                        {isBootstrappedSuperAdmin && admin.uid !== user.uid ? (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await onRevokeAdmin(admin.uid, admin.email);
                                onNotifySuccess(`Revoked CMS access for ${admin.email}.`);
                              } catch (err) {
                                onNotifyError(
                                  err instanceof Error
                                    ? err.message
                                    : 'Unable to revoke admin access.'
                                );
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D4CEC2] px-3 py-1.5 text-xs font-semibold text-[#7D1D25] hover:bg-[#FAF8F5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Revoke</span>
                          </button>
                        ) : (
                          <span className="text-xs text-[#64748B]">Active</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hidden overflow-x-auto sm:block">
                  <table className="min-w-full divide-y divide-[#E4DFD5] text-left text-sm">
                    <thead className="bg-[#FAF8F5] text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                      <tr>
                        <th scope="col" className="px-5 py-3.5">
                          Administrator
                        </th>
                        <th scope="col" className="px-5 py-3.5">
                          Role
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4DFD5]">
                      {adminDirectory.map((admin) => (
                        <tr key={admin.uid} className="hover:bg-[#FAF8F5]">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#0E233F]">{admin.displayName}</p>
                            <p className="break-all text-xs text-[#4A5568]">{admin.email}</p>
                          </td>
                          <td className="px-5 py-4 text-xs font-semibold text-[#7D1D25]">
                            {admin.role === 'super_admin' ? 'Super Admin' : 'CMS Editor'}
                          </td>
                          <td className="px-5 py-4 text-right">
                            {isBootstrappedSuperAdmin && admin.uid !== user.uid ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await onRevokeAdmin(admin.uid, admin.email);
                                    onNotifySuccess(`Revoked CMS access for ${admin.email}.`);
                                  } catch (err) {
                                    onNotifyError(
                                      err instanceof Error
                                        ? err.message
                                        : 'Unable to revoke admin access.'
                                    );
                                  }
                                }}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D4CEC2] px-3 py-1.5 text-xs font-semibold text-[#7D1D25] hover:bg-[#FAF8F5]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Revoke</span>
                              </button>
                            ) : (
                              <span className="text-xs text-[#64748B]">Active</span>
                            )}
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
      </div>

      <div className="rounded-lg border border-[#E4DFD5] bg-white">
        <div className="border-b border-[#E4DFD5] px-4 py-4 sm:px-6">
          <h3 className="font-serif text-xl font-bold text-[#0E233F]">
            CMS Security &amp; Publishing Audit Log
          </h3>
          <p className="mt-0.5 text-xs text-[#4A5568]">
            Immutable trail of publishing actions, subscriber backups, and access updates stored in
            Firestore.
          </p>
        </div>

        {auditLogs.length === 0 ? (
          <div className="p-6 text-center text-sm text-[#4A5568] sm:p-8">
            No audit log entries recorded yet in this session.
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#E4DFD5] sm:hidden">
              {auditLogs.map((log) => {
                const formatted = (() => {
                  if (!log.createdAt) return '—';
                  try {
                    return new Intl.DateTimeFormat('en-KE', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(log.createdAt));
                  } catch {
                    return log.createdAt;
                  }
                })();
                return (
                  <div key={log.id} className="space-y-1.5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0E233F]">{log.action}</p>
                      <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                        {formatted}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#7D1D25]">{log.section}</p>
                    <p className="break-words text-xs text-[#4A5568]">{log.summary}</p>
                    <p className="break-all font-mono text-[11px] text-[#64748B]">
                      {log.actorEmail}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="hidden overflow-x-auto sm:block">
              <table className="min-w-full divide-y divide-[#E4DFD5] text-left text-sm">
                <thead className="bg-[#FAF8F5] text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      Action
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Summary
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Administrator
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DFD5]">
                  {auditLogs.map((log) => {
                    const formatted = (() => {
                      if (!log.createdAt) return '—';
                      try {
                        return new Intl.DateTimeFormat('en-KE', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(log.createdAt));
                      } catch {
                        return log.createdAt;
                      }
                    })();
                    return (
                      <tr key={log.id} className="hover:bg-[#FAF8F5]">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0E233F]">{log.action}</p>
                          <p className="text-xs text-[#7D1D25]">{log.section}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#4A5568]">{log.summary}</td>
                        <td className="px-5 py-3.5 break-all text-xs text-[#4A5568]">{log.actorEmail}</td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs whitespace-nowrap text-[#4A5568] tabular-nums">
                          {formatted}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
