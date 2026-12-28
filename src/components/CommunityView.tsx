import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Heart, MessageCircle, Flag, Send, Trash2 } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { POST_CATEGORIES } from '../lib/catalog';
import { extractHashtags, makeSafeId, sanitizeUrl } from '../lib/studioUtils';
import { SafeImage } from './SafeImage';
import type { CommentItem, PostCategory, PostItem } from '../types';

export function CommunityView() {
  const { user, profile, isAdmin, openAuthModal } = useAuth();
  const [category, setCategory] = useState('All');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [draftContent, setDraftContent] = useState('');
  const [draftCategory, setDraftCategory] = useState<PostCategory>('Programming');
  const [draftMediaUrl, setDraftMediaUrl] = useState('');
  const [posting, setPosting] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, CommentItem[]>>({});
  const [commentText, setCommentText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(25))
      );
      setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as PostItem));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    const text = draftContent.trim();
    if (!text) return;

    let cleanMedia = '';
    if (draftMediaUrl.trim()) {
      const valid = sanitizeUrl(draftMediaUrl);
      if (valid === null) {
        setFeedback('Media URL must start with https:// or http://');
        return;
      }
      cleanMedia = valid;
    }

    setPosting(true);
    const id = makeSafeId('post');
    try {
      await setDoc(doc(db, 'posts', id), {
        authorId: user.uid,
        authorName: profile?.displayName || user.displayName || 'Creator',
        authorUsername: profile?.username || 'creator',
        authorAvatar: profile?.avatarUrl || '',
        category: draftCategory,
        content: text.slice(0, 2000),
        mediaUrl: cleanMedia,
        mediaType: cleanMedia ? 'image' : 'none',
        hashtags: extractHashtags(text),
        likesCount: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setDraftContent('');
      setDraftMediaUrl('');
      setFeedback('Post published.');
      await loadPosts();
      setTimeout(() => setFeedback(null), 2500);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `posts/${id}`);
    } finally {
      setPosting(false);
    }
  };

  const handleToggleLike = async (post: PostItem) => {
    if (!user) {
      openAuthModal();
      return;
    }
    const alreadyLiked = likedIds.has(post.id);
    const likeRef = doc(db, 'posts', post.id, 'likes', user.uid);
    const postRef = doc(db, 'posts', post.id);
    try {
      if (alreadyLiked) {
        await deleteDoc(likeRef);
        await updateDoc(postRef, { likesCount: increment(-1) });
        setLikedIds((prev) => {
          const next = new Set(prev);
          next.delete(post.id);
          return next;
        });
        setPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, likesCount: Math.max(0, p.likesCount - 1) } : p))
        );
      } else {
        await setDoc(likeRef, { userId: user.uid, createdAt: serverTimestamp() });
        await updateDoc(postRef, { likesCount: increment(1) });
        setLikedIds((prev) => new Set(prev).add(post.id));
        setPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, likesCount: p.likesCount + 1 } : p))
        );
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `posts/${post.id}/likes/${user.uid}`);
    }
  };

  const loadComments = async (postId: string) => {
    if (openCommentsPostId === postId) {
      setOpenCommentsPostId(null);
      return;
    }
    setOpenCommentsPostId(postId);
    try {
      const snap = await getDocs(
        query(collection(db, 'posts', postId, 'comments'), orderBy('createdAt', 'asc'), limit(30))
      );
      setComments((prev) => ({
        ...prev,
        [postId]: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CommentItem),
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `posts/${postId}/comments`);
    }
  };

  const handleAddComment = async (post: PostItem) => {
    if (!user) {
      openAuthModal();
      return;
    }
    const text = commentText.trim();
    if (!text) return;
    const commentId = makeSafeId('cmt');
    try {
      await setDoc(doc(db, 'posts', post.id, 'comments', commentId), {
        authorId: user.uid,
        authorName: profile?.displayName || 'Creator',
        authorUsername: profile?.username || 'creator',
        text: text.slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'posts', post.id), { commentsCount: increment(1) });
      setCommentText('');
      setComments((prev) => ({
        ...prev,
        [post.id]: [
          ...(prev[post.id] || []),
          {
            id: commentId,
            authorId: user.uid,
            authorName: profile?.displayName || 'Creator',
            authorUsername: profile?.username || 'creator',
            text,
          },
        ],
      }));
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, commentsCount: p.commentsCount + 1 } : p))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `posts/${post.id}/comments/${commentId}`);
    }
  };

  const handleReportPost = async (post: PostItem) => {
    if (!user) {
      openAuthModal();
      return;
    }
    const id = makeSafeId('rep');
    try {
      await setDoc(doc(db, 'reports', id), {
        reporterId: user.uid,
        targetType: 'post',
        targetId: post.id,
        reason: 'Flagged by community member',
        details: '',
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFeedback('Report submitted for moderation review.');
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reports/${id}`);
    }
  };

  const handleDeletePost = async (post: PostItem) => {
    if (!user || (post.authorId !== user.uid && !isAdmin)) return;
    try {
      await deleteDoc(doc(db, 'posts', post.id));
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `posts/${post.id}`);
    }
  };

  const visible = category === 'All' ? posts : posts.filter((p) => p.category === category);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Community Feed</h1>
        <p className="text-sm text-zinc-400">
          Share programming work, music, artwork, photography, videos, and tutorials.
        </p>
      </div>

      {/* Composer */}
      <form onSubmit={(e) => void handlePublish(e)} className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-3">
        <label htmlFor="post-content" className="sr-only">Write a community post</label>
        <textarea
          id="post-content"
          rows={3}
          value={draftContent}
          onChange={(e) => setDraftContent(e.target.value)}
          placeholder="Share what you are building, composing, or learning... (#hashtags supported)"
          className="w-full p-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6] resize-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <select
              aria-label="Post category"
              value={draftCategory}
              onChange={(e) => setDraftCategory(e.target.value as PostCategory)}
              className="h-9 px-2.5 text-xs bg-[#0B0B0F] border border-white/10 rounded-lg text-zinc-200"
            >
              {POST_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="url"
              value={draftMediaUrl}
              onChange={(e) => setDraftMediaUrl(e.target.value)}
              placeholder="Optional image URL (https://...)"
              className="flex-1 min-w-[180px] h-9 px-3 text-xs bg-[#0B0B0F] border border-white/10 rounded-lg text-white placeholder:text-zinc-600"
            />
          </div>
          <button
            type="submit"
            disabled={posting}
            className="inline-flex items-center gap-1.5 px-4 h-9 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white rounded-lg cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {posting ? 'Publishing...' : 'Publish'}
          </button>
        </div>
        {feedback && <p className="text-xs text-emerald-400">{feedback}</p>}
      </form>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-1.5">
        {POST_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
              category === cat
                ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white'
                : 'bg-[#15151D] border-white/8 text-zinc-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Feed */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 bg-[#15151D] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-[#15151D] border border-white/8 rounded-xl p-12 text-center space-y-1.5">
          <p className="text-sm text-zinc-300">No posts yet in {category}.</p>
          <p className="text-xs text-zinc-500">Sign in and share the first update above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((post) => (
            <article key={post.id} className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#8B5CF6]/20 text-[#C4B5FD] flex items-center justify-center text-xs font-semibold shrink-0">
                    {post.authorName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{post.authorName}</p>
                    <p className="text-xs text-zinc-500">
                      @{post.authorUsername} · {post.category}
                    </p>
                  </div>
                </div>
                {(user?.uid === post.authorId || isAdmin) && (
                  <button
                    type="button"
                    onClick={() => void handleDeletePost(post)}
                    aria-label="Delete post"
                    className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed">{post.content}</p>

              {post.mediaUrl && (
                <div className="rounded-lg overflow-hidden border border-white/8 max-h-80">
                  <SafeImage src={post.mediaUrl} alt="Post attachment" className="w-full h-full object-cover" />
                </div>
              )}

              {post.hashtags && post.hashtags.length > 0 && (
                <p className="text-xs text-[#A78BFA]">{post.hashtags.join('  ')}</p>
              )}

              <div className="flex items-center gap-5 pt-2 border-t border-white/6 text-xs text-zinc-400">
                <button
                  type="button"
                  onClick={() => void handleToggleLike(post)}
                  className={`inline-flex items-center gap-1.5 hover:text-white cursor-pointer tabular-nums ${
                    likedIds.has(post.id) ? 'text-rose-400' : ''
                  }`}
                >
                  <Heart className="w-4 h-4" />
                  {post.likesCount ?? 0}
                </button>
                <button
                  type="button"
                  onClick={() => void loadComments(post.id)}
                  className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer tabular-nums"
                >
                  <MessageCircle className="w-4 h-4" />
                  {post.commentsCount ?? 0}
                </button>
                <button
                  type="button"
                  onClick={() => void handleReportPost(post)}
                  className="inline-flex items-center gap-1.5 hover:text-amber-300 ml-auto cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report
                </button>
              </div>

              {openCommentsPostId === post.id && (
                <div className="pt-3 border-t border-white/6 space-y-3">
                  {(comments[post.id] || []).map((c) => (
                    <div key={c.id} className="text-xs bg-[#0B0B0F] rounded-lg p-3 space-y-0.5">
                      <p className="font-medium text-zinc-200">
                        {c.authorName} <span className="text-zinc-500">@{c.authorUsername}</span>
                      </p>
                      <p className="text-zinc-300">{c.text}</p>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Write a comment..."
                      className="flex-1 h-9 px-3 text-xs bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
                    />
                    <button
                      type="button"
                      onClick={() => void handleAddComment(post)}
                      className="px-3 h-9 text-xs font-semibold bg-[#8B5CF6] text-white rounded-lg cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
