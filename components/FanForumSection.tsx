'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  Bell,
  BellOff,
  MessageSquare,
  ArrowUp,
  Send,
  Trash2,
  LogOut,
  Megaphone,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  collection,
  doc,
  query,
  where,
  onSnapshot,
  setDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { useFirebase } from '@/components/providers/FirebaseProvider';

type ForumChannel = 'track-ids' | 'tour-meetups' | 'production' | 'vip-drops';

const CHANNELS: Array<{ id: 'all' | ForumChannel; label: string }> = [
  { id: 'all', label: 'All Channels' },
  { id: 'track-ids', label: 'Track IDs' },
  { id: 'tour-meetups', label: 'Tour Meetups' },
  { id: 'production', label: 'Production' },
  { id: 'vip-drops', label: 'VIP Drops' },
];

interface ForumPostItem {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  channel: ForumChannel;
  title: string;
  body: string;
  upvotesCount: number;
  repliesCount: number;
  createdAtMs: number;
}

interface ForumReplyItem {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAtMs: number;
}

function formatRelativeTime(ms: number): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

function PostRepliesPanel({
  post,
  userId,
  userName,
  userPhoto,
  isAdmin,
}: {
  post: ForumPostItem;
  userId: string;
  userName: string;
  userPhoto?: string;
  isAdmin: boolean;
}) {
  const [replies, setReplies] = useState<ForumReplyItem[]>([]);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const repliesQuery = query(
      collection(db, 'forum_posts', post.id, 'replies'),
      where('visibility', '==', 'members'),
      where('postId', '==', post.id)
    );

    const unsubscribe = onSnapshot(
      repliesQuery,
      (snapshot) => {
        const list: ForumReplyItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
          return {
            id: d.id,
            postId: String(data.postId ?? post.id),
            authorId: String(data.authorId ?? ''),
            authorName: String(data.authorName ?? 'Member'),
            body: String(data.body ?? ''),
            createdAtMs: ts,
          };
        });
        list.sort((a, b) => a.createdAtMs - b.createdAtMs);
        setReplies(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `forum_posts/${post.id}/replies`);
      }
    );

    return () => unsubscribe();
  }, [post.id]);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanBody = replyText.trim();
    if (cleanBody.length < 1 || cleanBody.length > 1000) return;

    setSending(true);
    const replyId = `rep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const notifId = `ntf_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    try {
      const batch = writeBatch(db);
      const replyPayload: Record<string, unknown> = {
        postId: post.id,
        authorId: userId,
        authorName: userName.slice(0, 80),
        body: cleanBody,
        visibility: 'members',
        createdAt: serverTimestamp(),
      };
      if (userPhoto && userPhoto.length <= 500) {
        replyPayload.authorPhoto = userPhoto;
      }

      batch.set(doc(db, 'forum_posts', post.id, 'replies', replyId), replyPayload);
      batch.update(doc(db, 'forum_posts', post.id), {
        repliesCount: post.repliesCount + 1,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'notifications', notifId), {
        actorId: userId,
        actorName: userName.slice(0, 80),
        type: 'new_reply',
        title: `New reply on "${post.title.slice(0, 80)}"`,
        message: `${userName.slice(0, 40)}: ${cleanBody.slice(0, 180)}`,
        postId: post.id,
        audience: 'members',
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setReplyText('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `forum_posts/${post.id}/replies`);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteReply = async (replyId: string) => {
    try {
      await deleteDoc(doc(db, 'forum_posts', post.id, 'replies', replyId));
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `forum_posts/${post.id}/replies/${replyId}`
      );
    }
  };

  return (
    <div className="mt-5 pt-5 border-t border-[#1E1E22] space-y-4">
      {replies.length === 0 ? (
        <p className="text-xs font-light text-zinc-500">No replies yet. Start the conversation.</p>
      ) : (
        <div className="space-y-3">
          {replies.map((rep) => (
            <div
              key={rep.id}
              className="bg-[#050505] border border-[#1E1E22] px-4 py-3 flex items-start justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-white">{rep.authorName}</span>
                  <span className="text-zinc-600">·</span>
                  <span className="font-light text-zinc-500 tabular-nums">
                    {formatRelativeTime(rep.createdAtMs)}
                  </span>
                </div>
                <p className="text-xs font-light text-zinc-300 leading-relaxed break-words">
                  {rep.body}
                </p>
              </div>
              {(rep.authorId === userId || isAdmin) && (
                <button
                  type="button"
                  onClick={() => handleDeleteReply(rep.id)}
                  aria-label="Delete reply"
                  className="text-zinc-600 hover:text-white transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleReplySubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          maxLength={1000}
          placeholder="Write a live reply..."
          aria-label="Write a reply"
          className="flex-1 bg-[#050505] border border-[#27272A] px-3.5 py-2.5 text-xs font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white"
        />
        <button
          type="submit"
          disabled={sending || replyText.trim().length === 0}
          className="inline-flex items-center gap-1.5 bg-white text-[#050505] px-4 py-2.5 text-xs font-bold hover:bg-zinc-200 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          Reply
        </button>
      </form>
    </div>
  );
}

export function FanForumSection() {
  const {
    user,
    authReady,
    isAdmin,
    authError,
    signInWithGoogle,
    signOut,
    notifications,
    unreadCount,
    markNotificationsRead,
    pushEnabled,
    enablePushNotifications,
    disablePushNotifications,
    showToast,
  } = useFirebase();

  const [activeChannel, setActiveChannel] = useState<'all' | ForumChannel>('all');
  const [postsState, setPostsState] = useState<ForumPostItem[]>([]);
  const [loadedForUid, setLoadedForUid] = useState<string | null>(null);
  const [upvotedPostIdsState, setUpvotedPostIdsState] = useState<Record<string, boolean>>({});
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [notifPanelOpen, setNotifPanelOpen] = useState(false);

  const isVerifiedUser = Boolean(user?.emailVerified);
  const posts = useMemo(() => (isVerifiedUser ? postsState : []), [isVerifiedUser, postsState]);
  const upvotedPostIds = isVerifiedUser ? upvotedPostIdsState : {};
  const loadingPosts = Boolean(isVerifiedUser && user && loadedForUid !== user.uid);

  // Composer State
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [channel, setChannel] = useState<ForumChannel>('track-ids');
  const [body, setBody] = useState('');
  const [composerError, setComposerError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  // Artist Drop Broadcast (Admin only)
  const [dropMessage, setDropMessage] = useState('');
  const [broadcasting, setBroadcasting] = useState(false);

  // Listen to member-only forum posts
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }

    const postsQuery = query(
      collection(db, 'forum_posts'),
      where('visibility', '==', 'members')
    );

    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot) => {
        const list: ForumPostItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
          return {
            id: d.id,
            authorId: String(data.authorId ?? ''),
            authorName: String(data.authorName ?? 'Member'),
            authorPhoto: typeof data.authorPhoto === 'string' ? data.authorPhoto : undefined,
            channel: (data.channel as ForumChannel) ?? 'track-ids',
            title: String(data.title ?? ''),
            body: String(data.body ?? ''),
            upvotesCount: Number(data.upvotesCount ?? 0),
            repliesCount: Number(data.repliesCount ?? 0),
            createdAtMs: ts,
          };
        });
        list.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setPostsState(list);
        setLoadedForUid(user.uid);
      },
      (error) => {
        setLoadedForUid(user.uid);
        handleFirestoreError(error, OperationType.LIST, 'forum_posts');
      }
    );

    return () => unsubscribe();
  }, [authReady, user]);

  // Listen to user's upvotes for currently visible posts
  useEffect(() => {
    if (!user || !user.emailVerified || posts.length === 0) return;

    const unsubscribers = posts.slice(0, 20).map((post) => {
      const upvoteRef = doc(db, 'forum_posts', post.id, 'upvotes', user.uid);
      return onSnapshot(
        upvoteRef,
        (snap) => {
          setUpvotedPostIdsState((prev) => ({ ...prev, [post.id]: snap.exists() }));
        },
        (error) => {
          handleFirestoreError(
            error,
            OperationType.GET,
            `forum_posts/${post.id}/upvotes/${user.uid}`
          );
        }
      );
    });

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [user, posts]);

  const filteredPosts = useMemo(() => {
    if (activeChannel === 'all') return posts;
    return posts.filter((p) => p.channel === activeChannel);
  }, [posts, activeChannel]);

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) return;
    setComposerError(null);

    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (cleanTitle.length < 3 || cleanTitle.length > 140) {
      setComposerError('Thread title must be between 3 and 140 characters.');
      return;
    }
    if (cleanBody.length < 5 || cleanBody.length > 2000) {
      setComposerError('Thread body must be between 5 and 2,000 characters.');
      return;
    }

    setPublishing(true);
    const postId = `post_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const notifId = `ntf_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const displayName = (user.displayName || user.email?.split('@')[0] || 'Member').slice(0, 80);

    try {
      const batch = writeBatch(db);
      const postPayload: Record<string, unknown> = {
        authorId: user.uid,
        authorName: displayName,
        channel,
        title: cleanTitle,
        body: cleanBody,
        upvotesCount: 0,
        repliesCount: 0,
        visibility: 'members',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (user.photoURL && user.photoURL.length <= 500) {
        postPayload.authorPhoto = user.photoURL;
      }

      batch.set(doc(db, 'forum_posts', postId), postPayload);
      batch.set(doc(db, 'notifications', notifId), {
        actorId: user.uid,
        actorName: displayName,
        type: 'new_post',
        title: `New Thread · ${cleanTitle.slice(0, 90)}`,
        message: `${displayName} posted in #${channel}`,
        postId,
        audience: 'members',
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      setTitle('');
      setBody('');
      setComposerOpen(false);
      showToast('Thread Published', 'Your discussion is live and members have been notified.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `forum_posts/${postId}`);
    } finally {
      setPublishing(false);
    }
  };

  const handleToggleUpvote = async (post: ForumPostItem) => {
    if (!user || !user.emailVerified) return;
    const hasUpvoted = Boolean(upvotedPostIds[post.id]);
    const upvoteRef = doc(db, 'forum_posts', post.id, 'upvotes', user.uid);
    const postRef = doc(db, 'forum_posts', post.id);

    try {
      const batch = writeBatch(db);
      if (hasUpvoted) {
        batch.delete(upvoteRef);
        batch.update(postRef, {
          upvotesCount: Math.max(0, post.upvotesCount - 1),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(upvoteRef, {
          userId: user.uid,
          postId: post.id,
          createdAt: serverTimestamp(),
        });
        batch.update(postRef, {
          upvotesCount: post.upvotesCount + 1,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `forum_posts/${post.id}/upvotes`);
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deleteDoc(doc(db, 'forum_posts', postId));
      showToast('Thread Deleted', 'Your thread has been removed from the forum.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `forum_posts/${postId}`);
    }
  };

  const handleArtistDropBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    const cleanMsg = dropMessage.trim();
    if (cleanMsg.length < 3 || cleanMsg.length > 260) return;

    setBroadcasting(true);
    const notifId = `drop_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    try {
      await setDoc(doc(db, 'notifications', notifId), {
        actorId: user.uid,
        actorName: 'DJ Eddy Rady',
        type: 'artist_drop',
        title: 'VIP Artist Drop — DJ Eddy Rady',
        message: cleanMsg,
        audience: 'members',
        createdAt: serverTimestamp(),
      });
      setDropMessage('');
      showToast('Live Drop Sent', 'Real-time push notification dispatched to all online members.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `notifications/${notifId}`);
    } finally {
      setBroadcasting(false);
    }
  };

  return (
    <section id="forum" className="py-24 lg:py-32 bg-[#050505]">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-10 space-y-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-light tracking-widest text-zinc-400">
              06. Member-Only Backstage Community
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-white [text-wrap:balance]">
              Fan forum &amp; real-time push alerts.
            </h2>
          </div>

          {user && user.emailVerified && (
            <div className="flex flex-wrap items-center gap-3">
              {/* Push Notification Toggle */}
              <button
                type="button"
                onClick={pushEnabled ? disablePushNotifications : enablePushNotifications}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs border transition-colors whitespace-nowrap shrink-0 ${
                  pushEnabled
                    ? 'bg-white text-[#050505] border-white font-bold'
                    : 'bg-[#0F0F11] text-zinc-200 border-[#27272A] font-light hover:border-white'
                }`}
              >
                {pushEnabled ? (
                  <>
                    <Bell className="w-3.5 h-3.5" />
                    Push Alerts On
                  </>
                ) : (
                  <>
                    <BellOff className="w-3.5 h-3.5" />
                    Enable Push Alerts
                  </>
                )}
              </button>

              {/* Notification Center Bell */}
              <button
                type="button"
                onClick={() => {
                  setNotifPanelOpen((prev) => !prev);
                  markNotificationsRead();
                }}
                className="inline-flex items-center gap-2 bg-[#0F0F11] border border-[#27272A] px-4 py-2.5 text-xs font-light text-white hover:border-white transition-colors whitespace-nowrap shrink-0"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Alerts</span>
                {unreadCount > 0 && (
                  <span className="font-bold text-white tabular-nums">({unreadCount})</span>
                )}
              </button>

              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 border border-[#27272A] px-3.5 py-2.5 text-xs font-light text-zinc-400 hover:text-white hover:border-zinc-500 transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Auth Gate OR Authenticated Community Workspace */}
        {!authReady ? (
          <div className="border border-[#27272A] bg-[#0F0F11] p-12 text-center text-sm font-light text-zinc-400">
            Connecting to member backstage...
          </div>
        ) : !user || !user.emailVerified ? (
          <div className="border border-[#27272A] bg-[#0F0F11] p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-300">
                <Lock className="w-4 h-4 text-white" />
                Verified Member Access Only
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Join the inner circle for track IDs, pre-sale alerts &amp; live studio drops.
              </h3>
              <p className="text-sm font-light text-zinc-400 leading-relaxed max-w-xl">
                Sign in securely with Google to unlock real-time discussions across Track IDs, Tour
                Meetups, and Production channels, save tour date reminders, and receive live desktop
                push notifications when DJ Eddy Rady drops new IDs.
              </p>

              {authError && (
                <div className="border border-zinc-600 bg-[#18181B] px-4 py-3 text-xs text-white">
                  {authError}
                </div>
              )}

              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-3 bg-white text-[#050505] px-7 py-3.5 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap"
              >
                Sign in with Google
              </button>
            </div>

            <div className="lg:col-span-5 border border-[#27272A] bg-[#050505] p-8 flex flex-col items-center justify-center text-center space-y-5">
              <Image
                src="/assets/aistudio/DJ_Eddy_Rady_Logo-02_b23bee1d.svg"
                alt="DJ Eddy Rady ER Monogram"
                width={88}
                height={78}
                referrerPolicy="no-referrer"
                className="w-20 h-auto brightness-0 invert"
              />
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-white">Backstage Member Pass</p>
                <p className="text-xs font-light text-zinc-400">
                  Real-time Firestore sync · Browser push alerts · Saved merch receipts
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Live Notification Drawer Panel */}
            <AnimatePresence>
              {notifPanelOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="border border-[#27272A] bg-[#0F0F11] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">Real-Time Community Feed</h3>
                    <span className="text-xs font-light text-zinc-400">
                      {pushEnabled ? 'Desktop Push + In-App Active' : 'In-App Alerts Active'}
                    </span>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs font-light text-zinc-500">
                      No community alerts yet. Post a thread or reply to see real-time alerts fire.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#1E1E22] max-h-60 overflow-y-auto">
                      {notifications.slice(0, 12).map((n) => (
                        <div key={n.id} className="py-3 flex items-start justify-between gap-4">
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{n.title}</p>
                            <p className="text-xs font-light text-zinc-400 truncate">{n.message}</p>
                          </div>
                          <span className="text-[11px] font-light text-zinc-500 tabular-nums shrink-0">
                            {formatRelativeTime(n.createdAtMs)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Admin-Only Live Push Drop Bar */}
            {isAdmin && (
              <form
                onSubmit={handleArtistDropBroadcast}
                className="border border-white/30 bg-[#0F0F11] p-5 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-white shrink-0">
                  <Megaphone className="w-4 h-4" />
                  Artist Push Broadcast
                </div>
                <input
                  type="text"
                  maxLength={260}
                  value={dropMessage}
                  onChange={(e) => setDropMessage(e.target.value)}
                  placeholder="Announce an unreleased ID, surprise set, or merch drop to all online fans..."
                  className="flex-1 bg-[#050505] border border-[#27272A] px-3.5 py-2 text-xs font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  disabled={broadcasting || dropMessage.trim().length < 3}
                  className="bg-white text-[#050505] px-4 py-2 text-xs font-bold hover:bg-zinc-200 disabled:opacity-40 whitespace-nowrap shrink-0"
                >
                  {broadcasting ? 'Sending...' : 'Send Live Alert'}
                </button>
              </form>
            )}

            {/* Channel Filter Bar + New Thread Button */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Forum channels">
                {CHANNELS.map((ch) => {
                  const active = activeChannel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChannel(ch.id)}
                      className={`px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 border ${
                        active
                          ? 'bg-white text-[#050505] border-white font-bold'
                          : 'bg-[#0F0F11] text-zinc-400 border-[#27272A] font-light hover:text-white hover:border-zinc-500'
                      }`}
                    >
                      {ch.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setComposerOpen((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2 bg-white text-[#050505] px-5 py-2.5 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
              >
                {composerOpen ? 'Close Composer' : 'Start New Thread'}
              </button>
            </div>

            {/* Thread Composer */}
            <AnimatePresence>
              {composerOpen && (
                <motion.form
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  onSubmit={handlePublishPost}
                  className="border border-[#27272A] bg-[#0F0F11] p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2 space-y-1.5">
                      <label htmlFor="fp-title" className="block text-xs font-semibold text-zinc-300">
                        Thread Headline
                      </label>
                      <input
                        id="fp-title"
                        type="text"
                        required
                        maxLength={140}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="ID from the 42:00 mark at Amsterdam RAI?"
                        className="w-full bg-[#050505] border border-[#27272A] px-3.5 py-2.5 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="fp-channel" className="block text-xs font-semibold text-zinc-300">
                        Channel
                      </label>
                      <select
                        id="fp-channel"
                        value={channel}
                        onChange={(e) => setChannel(e.target.value as ForumChannel)}
                        className="w-full bg-[#050505] border border-[#27272A] px-3.5 py-2.5 text-sm font-light text-white focus:outline-none focus:border-white"
                      >
                        <option value="track-ids">Track IDs</option>
                        <option value="tour-meetups">Tour Meetups</option>
                        <option value="production">Production</option>
                        <option value="vip-drops">VIP Drops</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="fp-body" className="block text-xs font-semibold text-zinc-300">
                      Message
                    </label>
                    <textarea
                      id="fp-body"
                      rows={4}
                      required
                      maxLength={2000}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder="Share timestamps, synth patch questions, or city meetup plans..."
                      className="w-full bg-[#050505] border border-[#27272A] px-3.5 py-2.5 text-sm font-light text-white placeholder:text-zinc-600 focus:outline-none focus:border-white resize-none"
                    />
                  </div>

                  {composerError && (
                    <div className="border border-zinc-600 bg-[#18181B] px-3.5 py-2.5 text-xs text-white">
                      {composerError}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={publishing}
                      className="bg-white text-[#050505] px-6 py-2.5 text-xs font-bold tracking-wide hover:bg-zinc-200 disabled:opacity-50"
                    >
                      {publishing ? 'Publishing...' : 'Publish Thread'}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Threads Feed */}
            {loadingPosts ? (
              <div className="space-y-4">
                {[0, 1, 2].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="border border-[#27272A] bg-[#0F0F11] p-6 h-32 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="border border-[#27272A] bg-[#0F0F11] p-12 text-center space-y-3">
                <p className="text-base font-semibold text-white">
                  No discussions in this channel yet
                </p>
                <p className="text-xs font-light text-zinc-400">
                  Be the first member to start a thread — everyone online receives a live push alert.
                </p>
                <button
                  type="button"
                  onClick={() => setComposerOpen(true)}
                  className="inline-flex items-center gap-2 bg-white text-[#050505] px-5 py-2.5 text-xs font-bold mt-2"
                >
                  Create First Thread
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPosts.map((post) => {
                  const hasUpvoted = Boolean(upvotedPostIds[post.id]);
                  const isExpanded = expandedPostId === post.id;

                  return (
                    <article
                      key={post.id}
                      className="border border-[#27272A] bg-[#0F0F11] p-6 transition-colors hover:border-zinc-700"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-light text-zinc-400">
                            <span className="font-semibold text-zinc-200">{post.authorName}</span>
                            <span aria-hidden="true">·</span>
                            <span>#{post.channel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatRelativeTime(post.createdAtMs)}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold tracking-tight text-white">
                            {post.title}
                          </h3>
                          <p className="text-sm font-light text-zinc-300 leading-relaxed break-words">
                            {post.body}
                          </p>
                        </div>

                        {(post.authorId === user.uid || isAdmin) && (
                          <button
                            type="button"
                            onClick={() => handleDeletePost(post.id)}
                            aria-label="Delete thread"
                            className="text-zinc-600 hover:text-white transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleUpvote(post)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border transition-colors tabular-nums ${
                            hasUpvoted
                              ? 'bg-white text-[#050505] border-white font-bold'
                              : 'bg-[#050505] text-zinc-300 border-[#27272A] font-light hover:border-white'
                          }`}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                          {post.upvotesCount}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPostId((curr) => (curr === post.id ? null : post.id))
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#27272A] bg-[#050505] text-zinc-300 font-light hover:border-white hover:text-white transition-colors tabular-nums"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>
                            {post.repliesCount} {post.repliesCount === 1 ? 'Reply' : 'Replies'}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {isExpanded && (
                        <PostRepliesPanel
                          post={post}
                          userId={user.uid}
                          userName={user.displayName || user.email?.split('@')[0] || 'Member'}
                          userPhoto={user.photoURL ?? undefined}
                          isAdmin={isAdmin}
                        />
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
