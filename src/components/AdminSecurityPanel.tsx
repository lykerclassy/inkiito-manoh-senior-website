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
      {/* Top Row: Session Info & Cloud Sync */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F8FAFC] text-[#0B1F3A] border border-slate-200">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  Active Firebase Session
                </p>
                <h2 className="font-serif text-xl font-bold text-[#0B1F3A]">
                  Authenticated Administrator Profile
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-md border border-[#7A1C24] bg-white px-4 py-2 text-xs font-semibold text-[#7A1C24] hover:bg-[#7A1C24] hover:text-white sm:self-auto"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500">Google Email</dt>
              <dd className="mt-1 break-all text-sm font-semibold text-[#0B1F3A]">
                {user.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Access Tier &amp; Verification</dt>
              <dd className="mt-1 text-sm font-semibold text-[#16A34A]">
                {adminRole === 'super_admin' ? 'Super Administrator' : 'CMS Editor'} · Verified
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500">Firebase Authentication UID</dt>
              <dd className="mt-1.5 flex flex-col gap-2 rounded-md border border-slate-200 bg-[#F8FAFC] p-3 sm:flex-row sm:items-center sm:justify-between">
                <code className="break-all font-mono text-xs text-[#0B1F3A]">{user.uid}</code>
                <button
                  type="button"
                  onClick={handleCopyOwnUid}
                  className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                >
                  {copiedUid ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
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

        {/* Cloud Backup Card */}
        <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              Firestore Cloud Vault
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-[#0B1F3A]">
              Subscriber Lead Backup
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Back up parent &amp; student newsletter emails stored in this browser directly to your
              PII-protected Firestore collection.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-200 pt-4">
              <div>
                <p className="text-xs text-slate-500">Browser Captured</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums">
                  {localSubscriberCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Firestore Archived</p>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-[#7A1C24] tabular-nums">
                  {cloudSubscribers.length}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={isSyncingCloud || localSubscriberCount === 0}
            onClick={onSyncSubscribersToCloud}
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132D54] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CloudUpload className="h-4 w-4" aria-hidden="true" />
            <span>{isSyncingCloud ? 'Syncing to Cloud...' : 'Sync Captured Emails to Cloud'}</span>
          </button>
        </div>
      </div>

      {/* Authorized CMS Administrators Directory */}
      <div className="grid gap-8 lg:grid-cols-12">
        {isBootstrappedSuperAdmin && (
          <div className="lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                Role-Based Access Control
              </p>
              <h3 className="mt-1 font-serif text-xl font-bold text-[#0B1F3A]">
                Authorize CMS Staff Account
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Ask the staff member to attempt sign-in on this page and share their Firebase User
                UID, then register them below.
              </p>

              <form onSubmit={handleAddAdmin} className="mt-5 space-y-4" noValidate>
                <div>
                  <label htmlFor="admin-add-uid" className="block text-sm font-medium text-[#0B1F3A]">
                    Firebase User UID *
                  </label>
                  <input
                    id="admin-add-uid"
                    type="text"
                    required
                    value={newUid}
                    onChange={(e) => setNewUid(e.target.value)}
                    placeholder="Paste staff Firebase UID"
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 font-mono text-xs text-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label htmlFor="admin-add-email" className="block text-sm font-medium text-[#0B1F3A]">
                    Google Email Address *
                  </label>
                  <input
                    id="admin-add-email"
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="bursar@inkiitomanoh.sc.ke"
                    className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="admin-add-name" className="block text-sm font-medium text-[#0B1F3A]">
                      Staff Name
                    </label>
                    <input
                      id="admin-add-name"
                      type="text"
                      value={newDisplayName}
                      onChange={(e) => setNewDisplayName(e.target.value)}
                      placeholder="e.g. Mrs. Grace Kariuki"
                      className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-add-role" className="block text-sm font-medium text-[#0B1F3A]">
                      Role Tier
                    </label>
                    <select
                      id="admin-add-role"
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value as AdminRole)}
                      className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                    >
                      <option value="editor">CMS Editor</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingAdmin}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A] disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{savingAdmin ? 'Authorizing...' : 'Grant CMS Access'}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        <div className={isBootstrappedSuperAdmin ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4">
              <h3 className="font-serif text-xl font-bold text-[#0B1F3A]">
                Authorized Administrators ({adminDirectory.length})
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Verified accounts permitted to manage CMS content and subscriber records.
              </p>
            </div>

            {adminDirectory.length === 0 ? (
              <div className="p-6 text-sm text-slate-600">
                Your Super Administrator record is active and verified via Firebase Authentication.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-[#F8FAFC] text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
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
                  <tbody className="divide-y divide-slate-200">
                    {adminDirectory.map((admin) => (
                      <tr key={admin.uid} className="hover:bg-[#F8FAFC]">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#0B1F3A]">{admin.displayName}</p>
                          <p className="text-xs text-slate-600">{admin.email}</p>
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-[#7A1C24]">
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
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#7A1C24] hover:bg-slate-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Revoke</span>
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">Active</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Immutable Audit Log Table */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-serif text-xl font-bold text-[#0B1F3A]">
            CMS Security &amp; Publishing Audit Log
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Immutable trail of publishing actions, subscriber backups, and access updates stored in
            Firestore.
          </p>
        </div>

        {auditLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No audit log entries recorded yet in this session.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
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
              <tbody className="divide-y divide-slate-200">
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
                    <tr key={log.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0B1F3A]">{log.action}</p>
                        <p className="text-xs text-[#7A1C24]">{log.section}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">{log.summary}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">{log.actorEmail}</td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-500 tabular-nums">
                        {formatted}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
