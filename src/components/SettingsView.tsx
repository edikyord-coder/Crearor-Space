import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sanitizeUsername } from '../lib/studioUtils';

export function SettingsView() {
  const {
    user,
    profile,
    openAuthModal,
    updateProfileData,
    checkUsernameAvailable,
    deleteAccountData,
  } = useAuth();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [country, setCountry] = useState(profile?.country || '');
  const [skillsInput, setSkillsInput] = useState((profile?.skills || []).join(', '));
  const [portfolioLayout, setPortfolioLayout] = useState<'grid' | 'editorial' | 'compact'>(
    profile?.portfolioLayout || 'grid'
  );
  const [usernameQuery, setUsernameQuery] = useState(profile?.username || '');
  const [usernameStatus, setUsernameStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!user) {
    return (
      <div className="bg-[#15151D] border border-white/8 rounded-xl p-12 text-center space-y-3 max-w-lg mx-auto mt-10">
        <h1 className="text-lg font-semibold text-white">Account Settings</h1>
        <p className="text-sm text-zinc-400">Sign in to update your profile, username, and privacy settings.</p>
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

  const handleCheckUsername = async () => {
    const clean = sanitizeUsername(usernameQuery);
    if (clean.length < 3) {
      setUsernameStatus('Use at least 3 lowercase letters, numbers, underscores, or hyphens.');
      return;
    }
    const available = await checkUsernameAvailable(clean);
    setUsernameStatus(available ? `@${clean} is available.` : `@${clean} is already taken.`);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await updateProfileData({
        displayName: displayName.trim().slice(0, 80) || profile?.displayName || 'Creator',
        bio: bio.trim().slice(0, 500),
        country: country.trim().slice(0, 100),
        skills: skillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 20),
        portfolioLayout,
      });
      setMessage({ type: 'ok', text: 'Profile settings saved to Firestore.' });
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Account Settings</h1>
        <p className="text-sm text-zinc-400">Manage your public profile details, portfolio layout, and account data.</p>
      </div>

      {message && (
        <div
          className={`flex items-center gap-2 p-3 rounded-lg text-xs border ${
            message.type === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/25 text-rose-200'
          }`}
        >
          {message.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSave(e)} className="bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="set-name" className="text-xs text-zinc-400">Display Name</label>
            <input
              id="set-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="set-country" className="text-xs text-zinc-400">Country</label>
            <input
              id="set-country"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g., Germany"
              className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="set-bio" className="text-xs text-zinc-400">Biography</label>
          <textarea
            id="set-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your creative focus, tools, and goals..."
            className="w-full p-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="set-skills" className="text-xs text-zinc-400">Skills (comma-separated)</label>
            <input
              id="set-skills"
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="TypeScript, UI Design, Synth"
              className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="set-layout" className="text-xs text-zinc-400">Portfolio Layout</label>
            <select
              id="set-layout"
              value={portfolioLayout}
              onChange={(e) => setPortfolioLayout(e.target.value as 'grid' | 'editorial' | 'compact')}
              className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            >
              <option value="grid">Grid</option>
              <option value="editorial">Editorial</option>
              <option value="compact">Compact List</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Username availability checker */}
      <section className="bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-white">Username Availability</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={usernameQuery}
            onChange={(e) => setUsernameQuery(e.target.value)}
            placeholder="desired_handle"
            className="flex-1 h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
          />
          <button
            type="button"
            onClick={() => void handleCheckUsername()}
            className="px-4 h-10 text-xs font-semibold bg-[#1C1C26] hover:bg-[#262634] border border-white/12 text-white rounded-lg cursor-pointer"
          >
            Check
          </button>
        </div>
        {usernameStatus && <p className="text-xs text-zinc-300">{usernameStatus}</p>}
      </section>

      {/* Danger Zone */}
      <section className="bg-[#15151D] border border-rose-500/20 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-rose-300">Delete Account Data</h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Removes your private account record and public profile document from Cloud Firestore and signs you out.
        </p>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-rose-300 border border-rose-500/30 hover:bg-rose-500/10 rounded-lg cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete My Profile
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void deleteAccountData()}
              className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-lg cursor-pointer"
            >
              Confirm Deletion
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-2 text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
