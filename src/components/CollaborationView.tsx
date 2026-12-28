import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Handshake, Plus } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { makeSafeId } from '../lib/studioUtils';
import type { CollaborationRequest, CreatorProfile } from '../types';

export function CollaborationView() {
  const { user, profile, openAuthModal } = useAuth();
  const [incoming, setIncoming] = useState<CollaborationRequest[]>([]);
  const [outgoing, setOutgoing] = useState<CollaborationRequest[]>([]);
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [recipientId, setRecipientId] = useState('');
  const [category, setCategory] = useState<CollaborationRequest['category']>('Design');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const loadData = async () => {
    try {
      const profSnap = await getDocs(query(collection(db, 'profiles'), limit(25)));
      setCreators(profSnap.docs.map((d) => d.data() as CreatorProfile));

      if (!user) return;
      const [inSnap, outSnap] = await Promise.all([
        getDocs(query(collection(db, 'collaborationRequests'), where('recipientId', '==', user.uid), limit(25))),
        getDocs(query(collection(db, 'collaborationRequests'), where('senderId', '==', user.uid), limit(25))),
      ]);
      setIncoming(inSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CollaborationRequest));
      setOutgoing(outSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CollaborationRequest));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'collaborationRequests');
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    if (!recipientId) return;
    const id = makeSafeId('collab');
    try {
      await setDoc(doc(db, 'collaborationRequests', id), {
        senderId: user.uid,
        senderName: profile?.displayName || 'Creator',
        recipientId,
        category,
        title: title.trim().slice(0, 120),
        description: description.trim().slice(0, 1000),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setDescription('');
      setShowForm(false);
      await loadData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `collaborationRequests/${id}`);
    }
  };

  const handleRespond = async (req: CollaborationRequest, status: 'accepted' | 'declined') => {
    try {
      await updateDoc(doc(db, 'collaborationRequests', req.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setIncoming((prev) => prev.map((r) => (r.id === req.id ? { ...r, status } : r)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `collaborationRequests/${req.id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Collaboration Hub</h1>
          <p className="text-sm text-zinc-400">
            Invite programmers, musicians, designers, artists, and video editors to build together.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (user ? setShowForm((v) => !v) : openAuthModal())}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Invitation
        </button>
      </div>

      {showForm && (
        <form onSubmit={(e) => void handleSend(e)} className="bg-[#15151D] border border-white/10 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Send Collaboration Request</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              required
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            >
              <option value="">Select creator...</option>
              {creators
                .filter((c) => c.uid !== user?.uid)
                .map((c) => (
                  <option key={c.uid} value={c.uid}>
                    {c.displayName} (@{c.username})
                  </option>
                ))}
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CollaborationRequest['category'])}
              className="h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            >
              {['Programming', 'Music', 'Design', 'Art', 'Video'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project title (e.g., Album Cover Art for EP Release)"
            className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
          />
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share scope, timeline, and creative vision..."
            className="w-full p-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
          />
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs text-zinc-400 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#8B5CF6] text-white rounded-lg cursor-pointer">
              Send Request
            </button>
          </div>
        </form>
      )}

      {!user ? (
        <div className="bg-[#15151D] border border-white/8 rounded-xl p-12 text-center space-y-3">
          <Handshake className="w-6 h-6 text-zinc-500 mx-auto" />
          <p className="text-sm text-zinc-300">Sign in to send and manage collaboration requests.</p>
          <button
            type="button"
            onClick={openAuthModal}
            className="px-4 py-2 text-xs font-semibold bg-[#8B5CF6] text-white rounded-lg cursor-pointer"
          >
            Sign In
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Incoming Requests</h2>
            {incoming.length === 0 ? (
              <p className="text-sm text-zinc-500">No incoming collaboration invitations.</p>
            ) : (
              <div className="space-y-3">
                {incoming.map((r) => (
                  <div key={r.id} className="p-4 bg-[#0B0B0F] border border-white/8 rounded-lg space-y-2">
                    <p className="text-xs text-zinc-400">{r.senderName} · {r.category} · {r.status}</p>
                    <p className="text-sm font-semibold text-white">{r.title}</p>
                    <p className="text-xs text-zinc-400">{r.description}</p>
                    {r.status === 'open' && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleRespond(r, 'accepted')}
                          className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-md cursor-pointer"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRespond(r, 'declined')}
                          className="px-3 py-1.5 text-xs font-medium bg-white/10 text-zinc-200 rounded-md cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Sent Invitations</h2>
            {outgoing.length === 0 ? (
              <p className="text-sm text-zinc-500">No sent invitations yet.</p>
            ) : (
              <div className="space-y-3">
                {outgoing.map((r) => (
                  <div key={r.id} className="p-4 bg-[#0B0B0F] border border-white/8 rounded-lg space-y-1">
                    <p className="text-xs text-zinc-400">{r.category} · {r.status}</p>
                    <p className="text-sm font-semibold text-white">{r.title}</p>
                    <p className="text-xs text-zinc-400">{r.description}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
