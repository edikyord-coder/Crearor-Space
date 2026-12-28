import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { MessageSquare, Send, Plus } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { makeSafeId } from '../lib/studioUtils';
import type { ConversationItem, CreatorProfile, MessageItem } from '../types';

export function MessagesView() {
  const { user, authReady, openAuthModal } = useAuth();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [draft, setDraft] = useState('');
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [showNew, setShowNew] = useState(false);

  // Real-time conversations listener
  useEffect(() => {
    if (!authReady || !user) {
      setConversations([]);
      return;
    }
    const q = query(
      collection(db, 'conversations'),
      where('participantIds', 'array-contains', user.uid),
      limit(30)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ConversationItem);
        setConversations(list);
        if (!activeId && list.length > 0) setActiveId(list[0].id);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'conversations')
    );
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user]);

  // Real-time messages listener
  useEffect(() => {
    if (!authReady || !user || !activeId) {
      setMessages([]);
      return;
    }
    const q = query(
      collection(db, 'conversations', activeId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MessageItem));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `conversations/${activeId}/messages`)
    );
    return unsub;
  }, [authReady, user, activeId]);

  const openNewConversationPicker = async () => {
    setShowNew((v) => !v);
    if (creators.length === 0) {
      try {
        const snap = await getDocs(query(collection(db, 'profiles'), limit(25)));
        setCreators(snap.docs.map((d) => d.data() as CreatorProfile));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'profiles');
      }
    }
  };

  const startConversation = async (peerUid: string) => {
    if (!user) return;
    const existing = conversations.find(
      (c) => c.participantIds.includes(peerUid) && c.participantIds.includes(user.uid)
    );
    if (existing) {
      setActiveId(existing.id);
      setShowNew(false);
      return;
    }
    const convId = makeSafeId('conv');
    try {
      await setDoc(doc(db, 'conversations', convId), {
        participantIds: [user.uid, peerUid],
        lastMessage: '',
        lastSenderId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setActiveId(convId);
      setShowNew(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `conversations/${convId}`);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeId || !draft.trim()) return;
    const text = draft.trim().slice(0, 2000);
    setDraft('');
    const msgId = makeSafeId('msg');
    try {
      await setDoc(doc(db, 'conversations', activeId, 'messages', msgId), {
        senderId: user.uid,
        conversationId: activeId,
        text,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'conversations', activeId), {
        lastMessage: text.slice(0, 500),
        lastSenderId: user.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `conversations/${activeId}/messages/${msgId}`);
    }
  };

  if (!user) {
    return (
      <div className="bg-[#15151D] border border-white/8 rounded-xl p-12 text-center space-y-3 max-w-lg mx-auto mt-10">
        <MessageSquare className="w-6 h-6 text-zinc-500 mx-auto" />
        <h1 className="text-lg font-semibold text-white">Direct Messages</h1>
        <p className="text-sm text-zinc-400">Sign in to message creators and collaborate in real time.</p>
        <button
          type="button"
          onClick={openAuthModal}
          className="px-4 py-2 text-xs font-semibold bg-[#8B5CF6] text-white rounded-lg cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[540px]">
      <aside className="md:col-span-4 bg-[#15151D] border border-white/8 rounded-xl p-4 flex flex-col space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-white">Messages</h1>
          <button
            type="button"
            onClick={() => void openNewConversationPicker()}
            aria-label="Start new conversation"
            className="p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-zinc-200 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {showNew && (
          <div className="bg-[#0B0B0F] border border-white/10 rounded-lg p-2 space-y-1 max-h-40 overflow-y-auto">
            {creators.filter((c) => c.uid !== user.uid).length === 0 ? (
              <p className="text-xs text-zinc-500 p-2">No other creators found yet.</p>
            ) : (
              creators
                .filter((c) => c.uid !== user.uid)
                .map((c) => (
                  <button
                    key={c.uid}
                    type="button"
                    onClick={() => void startConversation(c.uid)}
                    className="w-full text-left px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/5 rounded cursor-pointer"
                  >
                    {c.displayName} (@{c.username})
                  </button>
                ))
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-1.5">
          {conversations.length === 0 ? (
            <p className="text-xs text-zinc-500 py-6 text-center">No active conversations yet.</p>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setActiveId(conv.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  activeId === conv.id
                    ? 'bg-[#8B5CF6]/15 border-[#8B5CF6]/40 text-white'
                    : 'bg-[#0B0B0F] border-white/6 text-zinc-300 hover:border-white/15'
                }`}
              >
                <p className="text-xs font-medium truncate">Conversation</p>
                <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                  {conv.lastMessage || 'No messages yet'}
                </p>
              </button>
            ))
          )}
        </div>
      </aside>

      <section className="md:col-span-8 bg-[#15151D] border border-white/8 rounded-xl flex flex-col overflow-hidden">
        {!activeId ? (
          <div className="flex-1 flex items-center justify-center text-sm text-zinc-500 p-6">
            Select or start a conversation.
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {messages.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-8">Say hello to start collaborating.</p>
              ) : (
                messages.map((m) => {
                  const mine = m.senderId === user.uid;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] px-3.5 py-2 rounded-xl text-sm ${
                          mine ? 'bg-[#8B5CF6] text-white' : 'bg-[#0B0B0F] border border-white/8 text-zinc-200'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <form onSubmit={(e) => void handleSend(e)} className="p-3 border-t border-white/8 flex gap-2 bg-[#12121A]">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 h-10 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Send
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
