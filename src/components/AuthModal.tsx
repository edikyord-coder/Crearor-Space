import React, { useState } from 'react';
import { X, ShieldCheck, AlertCircle, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthModal() {
  const { authModalOpen, closeAuthModal, signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete sign-in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-[#15151D] border border-white/10 rounded-xl p-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="auth-modal-title" className="text-xl font-semibold text-white tracking-tight">
              Sign in to CreatorSpace
            </h2>
            <p className="text-sm text-zinc-400">
              Save projects, publish creative work, follow creators, and track Academy progress.
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign-in dialog"
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-sm text-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white rounded-lg transition-colors"
          >
            <LogIn className="w-4 h-4" />
            {loading ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          <div className="p-3.5 rounded-lg bg-[#0B0B0F] border border-white/8 text-xs text-zinc-400 leading-relaxed space-y-1.5">
            <div className="flex items-center gap-2 text-zinc-200 font-medium">
              <ShieldCheck className="w-4 h-4 text-[#3B82F6] shrink-0" />
              <span>Authentication Provider Setup</span>
            </div>
            <p>
              Google Sign-In is configured and ready. Email/password registration and password recovery
              require enabling the Email/Password sign-in provider in your Firebase Console before use.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
