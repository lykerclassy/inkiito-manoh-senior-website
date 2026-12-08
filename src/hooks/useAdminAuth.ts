import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
} from '../lib/firebase';
import type { NewsletterSubscriber, NewsletterSubscriberRole } from '../types/school';

export type AdminRole = 'super_admin' | 'editor';

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  addedByUid: string;
  createdAt?: string;
}

export interface CmsAuditLogRecord {
  id: string;
  action: string;
  section: string;
  summary: string;
  actorUid: string;
  actorEmail: string;
  createdAt?: string;
}

export interface CloudSubscriberRecord {
  id: string;
  email: string;
  role: NewsletterSubscriberRole;
  subscribedAt: string;
  syncedByUid: string;
  createdAt?: string;
}

function formatFirestoreTimestamp(ts: unknown): string {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toISOString();
  }
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

export function useAdminAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [roleChecking, setRoleChecking] = useState(false);

  const [adminDirectory, setAdminDirectory] = useState<AdminUserRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<CmsAuditLogRecord[]>([]);
  const [cloudSubscribers, setCloudSubscribers] = useState<CloudSubscriberRecord[]>([]);

  const isBootstrappedSuperAdmin = Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );

  // Monitor Firebase Auth session and verify admin record in Firestore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);

      if (!nextUser) {
        setIsAdmin(false);
        setAdminRole(null);
        setAdminDirectory([]);
        setAuditLogs([]);
        setCloudSubscribers([]);
        setRoleChecking(false);
        setAuthReady(true);
        return;
      }

      if (!nextUser.emailVerified) {
        setIsAdmin(false);
        setAdminRole(null);
        setRoleChecking(false);
        setAuthReady(true);
        return;
      }

      setRoleChecking(true);
      const isBootstrap =
        nextUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      try {
        const adminRef = doc(db, 'admins', nextUser.uid);
        const snap = await getDoc(adminRef);

        if (snap.exists()) {
          const data = snap.data() as Partial<AdminUserRecord>;
          setIsAdmin(true);
          setAdminRole(isBootstrap ? 'super_admin' : data.role === 'super_admin' ? 'super_admin' : 'editor');
        } else if (isBootstrap) {
          // Ensure bootstrapped super admin profile exists in Firestore
          try {
            await setDoc(adminRef, {
              uid: nextUser.uid,
              email: nextUser.email ?? BOOTSTRAPPED_ADMIN_EMAIL,
              displayName: nextUser.displayName?.trim() || 'School Super Administrator',
              role: 'super_admin',
              addedByUid: nextUser.uid,
              createdAt: serverTimestamp(),
            });
          } catch (writeErr) {
            handleFirestoreError(writeErr, OperationType.WRITE, `admins/${nextUser.uid}`);
          }
          setIsAdmin(true);
          setAdminRole('super_admin');
        } else {
          setIsAdmin(false);
          setAdminRole(null);
        }
      } catch (err) {
        // Fallback safely if Firestore check failed while bootstrapped user is verified
        if (isBootstrap) {
          setIsAdmin(true);
          setAdminRole('super_admin');
        } else {
          setIsAdmin(false);
          setAdminRole(null);
          console.error('Admin verification failed:', err);
        }
      } finally {
        setRoleChecking(false);
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  // Subscribe to authorized admin directory, audit logs, and cloud subscribers when authenticated
  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;

    const adminsQuery = isBootstrappedSuperAdmin
      ? query(collection(db, 'admins'), limit(50))
      : query(collection(db, 'admins'), where('uid', '==', user.uid), limit(10));

    const unsubAdmins = onSnapshot(
      adminsQuery,
      (snapshot) => {
        const list: AdminUserRecord[] = snapshot.docs.map((d) => {
          const raw = d.data() as Record<string, unknown>;
          return {
            uid: String(raw.uid ?? d.id),
            email: String(raw.email ?? ''),
            displayName: String(raw.displayName ?? 'CMS Administrator'),
            role: raw.role === 'super_admin' ? 'super_admin' : 'editor',
            addedByUid: String(raw.addedByUid ?? ''),
            createdAt: formatFirestoreTimestamp(raw.createdAt),
          };
        });
        setAdminDirectory(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'admins');
      }
    );

    const logsQuery = isBootstrappedSuperAdmin
      ? query(collection(db, 'cms_audit_logs'), orderBy('createdAt', 'desc'), limit(25))
      : query(
          collection(db, 'cms_audit_logs'),
          where('actorUid', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(25)
        );

    const unsubLogs = onSnapshot(
      logsQuery,
      (snapshot) => {
        const list: CmsAuditLogRecord[] = snapshot.docs.map((d) => {
          const raw = d.data() as Record<string, unknown>;
          return {
            id: String(raw.id ?? d.id),
            action: String(raw.action ?? 'CMS Update'),
            section: String(raw.section ?? 'CMS'),
            summary: String(raw.summary ?? ''),
            actorUid: String(raw.actorUid ?? ''),
            actorEmail: String(raw.actorEmail ?? ''),
            createdAt: formatFirestoreTimestamp(raw.createdAt),
          };
        });
        setAuditLogs(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'cms_audit_logs');
      }
    );

    const subsQuery = isBootstrappedSuperAdmin
      ? query(collection(db, 'newsletter_subscribers'), orderBy('createdAt', 'desc'), limit(200))
      : query(
          collection(db, 'newsletter_subscribers'),
          where('syncedByUid', '==', user.uid),
          limit(200)
        );

    const unsubSubs = onSnapshot(
      subsQuery,
      (snapshot) => {
        const list: CloudSubscriberRecord[] = snapshot.docs.map((d) => {
          const raw = d.data() as Record<string, unknown>;
          return {
            id: String(raw.id ?? d.id),
            email: String(raw.email ?? ''),
            role: (raw.role as NewsletterSubscriberRole) ?? 'Parent / Guardian',
            subscribedAt: String(raw.subscribedAt ?? ''),
            syncedByUid: String(raw.syncedByUid ?? ''),
            createdAt: formatFirestoreTimestamp(raw.createdAt),
          };
        });
        setCloudSubscribers(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'newsletter_subscribers');
      }
    );

    return () => {
      unsubAdmins();
      unsubLogs();
      unsubSubs();
    };
  }, [authReady, user, isAdmin, isBootstrappedSuperAdmin]);

  const signInWithGoogle = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing authentication.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the Google sign-in window. Please allow popups for this site and try again.'
        );
      } else {
        setAuthError(
          error instanceof Error ? error.message : 'Unable to sign in with Google right now.'
        );
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const signOutAdmin = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const recordAuditLog = useCallback(
    async (action: string, section: string, summary: string) => {
      if (!user || !isAdmin || !user.email) return;
      const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const path = `cms_audit_logs/${logId}`;
      try {
        await setDoc(doc(db, 'cms_audit_logs', logId), {
          id: logId,
          action: action.slice(0, 120),
          section: section.slice(0, 60),
          summary: summary.slice(0, 300),
          actorUid: user.uid,
          actorEmail: user.email,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user, isAdmin]
  );

  const syncSubscribersToCloud = useCallback(
    async (subscribers: NewsletterSubscriber[]): Promise<{ syncedCount: number }> => {
      if (!user || !isAdmin) {
        throw new Error('Administrator authentication is required to sync subscribers.');
      }

      const existingIds = new Set(cloudSubscribers.map((s) => s.id));
      let syncedCount = 0;

      for (const sub of subscribers) {
        const cleanId = sub.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
        if (!cleanId || existingIds.has(cleanId)) continue;
        const path = `newsletter_subscribers/${cleanId}`;
        try {
          await setDoc(doc(db, 'newsletter_subscribers', cleanId), {
            id: cleanId,
            email: sub.email.slice(0, 200),
            role: sub.role,
            subscribedAt: sub.subscribedAt.slice(0, 64),
            syncedByUid: user.uid,
            createdAt: serverTimestamp(),
          });
          syncedCount += 1;
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }

      if (syncedCount > 0) {
        await recordAuditLog(
          'Synced Newsletter Subscribers',
          'Newsletter',
          `Backed up ${syncedCount} subscriber email${syncedCount === 1 ? '' : 's'} to Firestore.`
        );
      }

      return { syncedCount };
    },
    [user, isAdmin, cloudSubscribers, recordAuditLog]
  );

  const authorizeAdminUid = async (
    targetUid: string,
    email: string,
    displayName: string,
    role: AdminRole
  ) => {
    if (!user || !isBootstrappedSuperAdmin) {
      throw new Error('Only the Super Administrator can authorize additional CMS accounts.');
    }
    const cleanUid = targetUid.trim();
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
      throw new Error('Enter a valid Firebase User UID (alphanumeric, hyphens, or underscores).');
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Enter a valid Google email address.');
    }

    const path = `admins/${cleanUid}`;
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        email: cleanEmail.slice(0, 200),
        displayName: (displayName.trim() || 'CMS Editor').slice(0, 120),
        role,
        addedByUid: user.uid,
        createdAt: serverTimestamp(),
      });
      await recordAuditLog(
        'Authorized Admin Account',
        'Security',
        `Granted ${role} access to ${cleanEmail}.`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const revokeAdminUid = async (targetUid: string, targetEmail: string) => {
    if (!user || !isBootstrappedSuperAdmin) {
      throw new Error('Only the Super Administrator can revoke CMS access.');
    }
    if (targetUid === user.uid) {
      throw new Error('You cannot revoke your own Super Administrator account.');
    }
    const path = `admins/${targetUid}`;
    try {
      await deleteDoc(doc(db, 'admins', targetUid));
      await recordAuditLog(
        'Revoked Admin Access',
        'Security',
        `Removed CMS access for ${targetEmail}.`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return {
    user,
    authReady,
    authLoading,
    roleChecking,
    authError,
    isAdmin,
    adminRole,
    isBootstrappedSuperAdmin,
    adminDirectory,
    auditLogs,
    cloudSubscribers,
    signInWithGoogle,
    signOutAdmin,
    recordAuditLog,
    syncSubscribersToCloud,
    authorizeAdminUid,
    revokeAdminUid,
  };
}
