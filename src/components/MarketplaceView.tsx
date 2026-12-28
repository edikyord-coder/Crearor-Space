import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Plus, Flag, Trash2, Store, ShieldCheck } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { MARKETPLACE_CATEGORIES } from '../lib/catalog';
import { makeSafeId, sanitizeUrl } from '../lib/studioUtils';
import { SafeImage } from './SafeImage';
import type { MarketplaceCategory, MarketplaceListing, RouteKey } from '../types';

interface MarketplaceViewProps {
  onNavigate: (route: RouteKey) => void;
}

export function MarketplaceView({ onNavigate }: MarketplaceViewProps) {
  const { user, profile, isAdmin, openAuthModal } = useAuth();
  const [category, setCategory] = useState('All');
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [listingCat, setListingCat] = useState<MarketplaceCategory>('Web Development');
  const [skillsInput, setSkillsInput] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadListings = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'marketplaceListings'), orderBy('createdAt', 'desc'), limit(24))
      );
      setListings(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MarketplaceListing));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'marketplaceListings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadListings();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    const cleanPortfolio = portfolioUrl.trim() ? sanitizeUrl(portfolioUrl) : '';
    const cleanImage = imageUrl.trim() ? sanitizeUrl(imageUrl) : '';
    if (cleanPortfolio === null || cleanImage === null) {
      setFeedback('URLs must start with https:// or http://');
      return;
    }
    const id = makeSafeId('svc');
    try {
      await setDoc(doc(db, 'marketplaceListings', id), {
        ownerId: user.uid,
        ownerName: profile?.displayName || 'Creator',
        ownerUsername: profile?.username || 'creator',
        title: title.trim().slice(0, 120),
        description: description.trim().slice(0, 1500),
        category: listingCat,
        skills: skillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 12),
        portfolioUrl: cleanPortfolio,
        imageUrl: cleanImage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setDescription('');
      setSkillsInput('');
      setPortfolioUrl('');
      setImageUrl('');
      setShowCreate(false);
      await loadListings();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `marketplaceListings/${id}`);
    }
  };

  const handleReport = async (item: MarketplaceListing) => {
    if (!user) {
      openAuthModal();
      return;
    }
    const id = makeSafeId('rep');
    try {
      await setDoc(doc(db, 'reports', id), {
        reporterId: user.uid,
        targetType: 'listing',
        targetId: item.id,
        reason: 'Marketplace listing flagged',
        details: '',
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFeedback('Listing reported for moderation.');
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reports/${id}`);
    }
  };

  const handleDelete = async (item: MarketplaceListing) => {
    if (!user || (item.ownerId !== user.uid && !isAdmin)) return;
    try {
      await deleteDoc(doc(db, 'marketplaceListings', item.id));
      setListings((prev) => prev.filter((l) => l.id !== item.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `marketplaceListings/${item.id}`);
    }
  };

  const visible = category === 'All' ? listings : listings.filter((l) => l.category === category);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Creative Marketplace</h1>
          <p className="text-sm text-zinc-400">
            Showcase creative services and connect directly with other creators.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (user ? setShowCreate((v) => !v) : openAuthModal())}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          List a Service
        </button>
      </div>

      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#15151D] border border-white/8 text-xs text-zinc-400">
        <ShieldCheck className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
        <span>
          Direct payments are intentionally disabled until a compliant payment processor is configured. Use direct messaging or collaboration requests to coordinate projects.
        </span>
      </div>

      {feedback && <p className="text-xs text-emerald-400">{feedback}</p>}

      {showCreate && (
        <form onSubmit={(e) => void handleCreate(e)} className="bg-[#15151D] border border-white/10 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Create Service Listing</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Listing title (e.g., Custom Album Cover Design)"
              className="h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            />
            <select
              value={listingCat}
              onChange={(e) => setListingCat(e.target.value as MarketplaceCategory)}
              className="h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            >
              {MARKETPLACE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="Skills (comma-separated)"
              className="h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            />
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="Portfolio URL (https://...)"
              className="h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            />
          </div>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Optional showcase image URL (https://...)"
            className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
          />
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your creative service, turnaround expectations, and examples..."
            className="w-full p-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
          />
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-xs text-zinc-400 hover:text-white cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#8B5CF6] text-white rounded-lg cursor-pointer">
              Publish Listing
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-1.5">
        {MARKETPLACE_CATEGORIES.map((cat) => (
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

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => <div key={i} className="h-52 bg-[#15151D] rounded-xl animate-pulse" />)}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-[#15151D] border border-white/8 rounded-xl p-12 text-center space-y-2">
          <Store className="w-6 h-6 text-zinc-500 mx-auto" />
          <p className="text-sm text-zinc-300">No service listings published yet in {category}.</p>
          <p className="text-xs text-zinc-500">Create a listing to showcase your craft.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((item) => (
            <div key={item.id} className="bg-[#15151D] border border-white/8 rounded-xl overflow-hidden flex flex-col">
              {item.imageUrl && (
                <div className="aspect-[16/9] bg-[#0B0B0F] overflow-hidden">
                  <SafeImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <p className="text-xs text-zinc-400">
                    {item.category} · @{item.ownerUsername}
                  </p>
                  <h3 className="text-base font-semibold text-white">{item.title}</h3>
                  <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">{item.description}</p>
                  {item.skills && item.skills.length > 0 && (
                    <p className="text-[11px] text-zinc-500">{item.skills.join(' · ')}</p>
                  )}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/6">
                  <button
                    type="button"
                    onClick={() => onNavigate('messages')}
                    className="text-xs font-semibold text-[#A78BFA] hover:text-white cursor-pointer"
                  >
                    Contact Creator
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleReport(item)}
                      aria-label="Report listing"
                      className="p-1 text-zinc-500 hover:text-amber-300 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                    {(user?.uid === item.ownerId || isAdmin) && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        aria-label="Delete listing"
                        className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
