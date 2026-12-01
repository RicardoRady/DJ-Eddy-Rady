'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  query,
  where,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  testConnection,
  handleFirestoreError,
  OperationType,
} from '@/lib/firebase';

export interface CommunityNotificationItem {
  id: string;
  actorId: string;
  actorName: string;
  type: 'new_post' | 'new_reply' | 'artist_drop';
  title: string;
  message: string;
  postId?: string;
  createdAtMs: number;
}

export interface ToastAlert {
  id: string;
  title: string;
  message: string;
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  notifications: CommunityNotificationItem[];
  unreadCount: number;
  markNotificationsRead: () => void;
  pushPermission: NotificationPermission | 'unsupported';
  pushEnabled: boolean;
  enablePushNotifications: () => Promise<boolean>;
  disablePushNotifications: () => void;
  toast: ToastAlert | null;
  showToast: (title: string, message: string) => void;
  dismissToast: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

const ADMIN_EMAIL = 'Rixx.rady@gmail.com';

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [notificationsState, setNotificationsState] = useState<CommunityNotificationItem[]>([]);
  const notifications = user?.emailVerified ? notificationsState : [];
  const [lastReadMs, setLastReadMs] = useState<number>(() => Date.now());
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(
    'default'
  );
  const [pushEnabled, setPushEnabled] = useState(false);
  const [toast, setToast] = useState<ToastAlert | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const seenNotificationIdsRef = useRef<Set<string>>(new Set());
  const initialNotifLoadedRef = useRef(false);
  const pushEnabledRef = useRef(false);

  useEffect(() => {
    pushEnabledRef.current = pushEnabled;
  }, [pushEnabled]);

  const showToast = useCallback((title: string, message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: `${Date.now()}`, title, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4800);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  // Boot Firestore connection check & auth listener
  useEffect(() => {
    void testConnection();

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setPushPermission(window.Notification.permission);
        if (window.Notification.permission === 'granted') {
          const storedPref = window.localStorage.getItem('eddy_rady_push_enabled');
          setPushEnabled(storedPref !== 'false');
        }
      } else {
        setPushPermission('unsupported');
      }
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to real-time member notifications only when signed in & verified
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      seenNotificationIdsRef.current.clear();
      initialNotifLoadedRef.current = false;
      return;
    }

    const notifQuery = query(
      collection(db, 'notifications'),
      where('audience', '==', 'members')
    );

    const unsubscribe = onSnapshot(
      notifQuery,
      (snapshot) => {
        const parsed: CommunityNotificationItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
          return {
            id: docSnap.id,
            actorId: String(data.actorId ?? ''),
            actorName: String(data.actorName ?? 'Member'),
            type: (data.type as CommunityNotificationItem['type']) ?? 'new_post',
            title: String(data.title ?? ''),
            message: String(data.message ?? ''),
            postId: typeof data.postId === 'string' ? data.postId : undefined,
            createdAtMs: ts,
          };
        });

        parsed.sort((a, b) => b.createdAtMs - a.createdAtMs);
        const topItems = parsed.slice(0, 30);

        if (initialNotifLoadedRef.current) {
          for (const item of topItems) {
            if (!seenNotificationIdsRef.current.has(item.id)) {
              seenNotificationIdsRef.current.add(item.id);
              // Trigger live toast & browser Push Notification for fresh events
              showToast(item.title, item.message);
              if (
                pushEnabledRef.current &&
                typeof window !== 'undefined' &&
                'Notification' in window &&
                window.Notification.permission === 'granted'
              ) {
                try {
                  new window.Notification(`DJ Eddy Rady · ${item.title}`, {
                    body: item.message,
                    icon: '/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg',
                  });
                } catch {
                  // Ignore Notification constructor errors inside restricted frames
                }
              }
            }
          }
        } else {
          for (const item of topItems) {
            seenNotificationIdsRef.current.add(item.id);
          }
          initialNotifLoadedRef.current = true;
        }

        setNotificationsState(topItems);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      }
    );

    return () => unsubscribe();
  }, [authReady, user, showToast]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      showToast(
        'Welcome Backstage',
        `Signed in as ${result.user.displayName || result.user.email || 'Member'}.`
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to complete Google sign-in.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  }, [showToast]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    showToast('Signed Out', 'You have signed out of the DJ Eddy Rady member hub.');
  }, [showToast]);

  const enablePushNotifications = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('In-App Alerts Active', 'Your browser does not support native desktop push alerts.');
      return false;
    }

    try {
      const permission = await window.Notification.requestPermission();
      setPushPermission(permission);
      if (permission === 'granted') {
        setPushEnabled(true);
        window.localStorage.setItem('eddy_rady_push_enabled', 'true');
        showToast('Live Push Alerts Enabled', 'You will receive real-time forum and tour drop alerts.');
        try {
          new window.Notification('DJ Eddy Rady — Live Alerts Active', {
            body: 'Real-time fan forum & exclusive drop notifications are now enabled.',
            icon: '/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg',
          });
        } catch {
          // Sandboxed iframe fallback handled by in-app toast
        }
        return true;
      }
      showToast(
        'Permission Needed',
        'Enable notifications in browser settings to receive desktop alerts.'
      );
      return false;
    } catch {
      showToast('In-App Alerts Active', 'Live community alerts will appear directly in the app.');
      return false;
    }
  }, [showToast]);

  const disablePushNotifications = useCallback(() => {
    setPushEnabled(false);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('eddy_rady_push_enabled', 'false');
    }
    showToast('Push Alerts Paused', 'Desktop push notifications have been paused.');
  }, [showToast]);

  const markNotificationsRead = useCallback(() => {
    setLastReadMs(Date.now());
  }, []);

  const unreadCount = notifications.filter((n) => n.createdAtMs > lastReadMs).length;
  const isAdmin = Boolean(user?.emailVerified && user.email === ADMIN_EMAIL);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        authError,
        signInWithGoogle,
        signOut,
        notifications,
        unreadCount,
        markNotificationsRead,
        pushPermission,
        pushEnabled,
        enablePushNotifications,
        disablePushNotifications,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
