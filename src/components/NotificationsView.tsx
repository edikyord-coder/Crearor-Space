import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Bell, Check } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { NotificationItem } from '../types';

export function NotificationsView() {
  const { user, openAuthModal } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    getDocs(query(collection(db, 'notifications'), where('recipientId', '==', user.uid), limit(40)))
      .then((snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as NotificationItem)))
      .catch((err) => handleFirestoreError(err, OperationType.LIST, 'notifications'))
      .finally(() => setLoading(false));
  }, [user]);

  const markRead = async (item: NotificationItem) => {
    try {
      await updateDoc(doc(db, 'notifications', item.id), { isRead: true });
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${item.id}`);
    }
  };

  if (!user) {
    return (
      <div className="bg-[#15151D] border border-white/8 rounded-xl p-12 text-center space-y-3 max-w-lg mx-auto mt-10">
        <Bell className="w-6 h-6 text-zinc-500 mx-auto" />
        <h1 className="text-lg font-semibold text-white">Notifications</h1>
        <p className="text-sm text-zinc-400">Sign in to view followers, likes, comments, and collaboration alerts.</p>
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
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Notifications</h1>
        <p className="text-sm text-zinc-400">Updates tied strictly to your authenticated account.</p>
      </div>

      {loading ? (
        <div className="h-32 bg-[#15151D] rounded-xl animate-pulse" />
      ) : items.length === 0 ? (
        <div className="bg-[#15151D] border border-white/8 rounded-xl p-12 text-center space-y-2">
          <Bell className="w-6 h-6 text-zinc-500 mx-auto" />
          <p className="text-sm text-zinc-300">No notifications yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-white/8 bg-[#15151D] border border-white/8 rounded-xl overflow-hidden">
          {items.map((item) => (
            <div
              key={item.id}
              className={`p-4 flex items-center justify-between gap-4 ${item.isRead ? 'opacity-65' : 'bg-[#8B5CF6]/[0.04]'}`}
            >
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-white">{item.title}</p>
                {item.body && <p className="text-xs text-zinc-400">{item.body}</p>}
                <p className="text-[11px] text-zinc-500 capitalize">{item.type}</p>
              </div>
              {!item.isRead && (
                <button
                  type="button"
                  onClick={() => void markRead(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-md cursor-pointer shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
