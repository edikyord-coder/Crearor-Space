import React from 'react';
import { ArrowRight, Code2, BookOpen, Users, Layers, Shield, Terminal, Globe } from 'lucide-react';
import { VISUAL_ASSETS } from '../lib/catalog';
import { SafeImage } from './SafeImage';
import type { RouteKey } from '../types';

interface LandingPageProps {
  onNavigate: (route: RouteKey) => void;
  onOpenAuth: () => void;
  isAuthenticated: boolean;
}

export function LandingPage({ onNavigate, onOpenAuth, isAuthenticated }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F4F4F6] flex flex-col">
      {/* Top Bar Contract: Brand — 4 nav links — 1 primary CTA */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#0B0B0F]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-16 px-6 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('landing');
            }}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            CreatorSpace
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400" aria-label="Primary">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore
            </button>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Academy
            </button>
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Community
            </button>
          </nav>

          <button
            type="button"
            onClick={() => (isAuthenticated ? onNavigate('home') : onOpenAuth())}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#8B5CF6] hover:bg-[#7C3AED] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAuthenticated ? 'Open Workspace' : 'Sign In'}
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-wide text-zinc-400">
                Global Creative &amp; Engineering Ecosystem
              </p>
              <h1
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Create. Code. Connect.
              </h1>
              <p className="text-base text-zinc-400 leading-relaxed max-w-lg">
                Write multi-file projects in the browser, learn programming with side-by-side lessons,
                publish portfolios and repositories, and collaborate with designers, musicians, and engineers.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('studio')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Developer Studio
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-zinc-300 hover:text-white border border-white/12 hover:border-white/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Platform
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-xs text-zinc-500">
                <span>Monaco Editor</span>
                <span aria-hidden="true">·</span>
                <span>HTML, CSS, JS, TS, Python, C, C++</span>
                <span aria-hidden="true">·</span>
                <span>Firebase Auth &amp; Firestore</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative h-full min-h-[280px] sm:min-h-[380px] rounded-xl overflow-hidden border border-white/10 bg-[#15151D]">
                <SafeImage
                  src={VISUAL_ASSETS.hero}
                  alt="Creator working inside a dark modern engineering and design studio"
                  className="w-full h-full object-cover"
                  fallbackLabel="CreatorSpace Studio Workspace"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white">One workspace for every discipline</p>
                    <p className="text-xs text-zinc-300">
                      Sandboxed browser previews · Real backend repository management · Direct collaboration
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Capabilities — Asymmetric Editorial Bento */}
        <section className="border-t border-white/8 bg-[#0E0E14]">
          <div className="max-w-7xl mx-auto px-6 py-20 space-y-12">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Built for serious creative and technical work
              </h2>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Every module persists directly to Cloud Firestore with strict access rules and honest runtime boundaries.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Developer Studio spotlight */}
              <div className="lg:col-span-7 rounded-xl border border-white/8 bg-[#15151D] overflow-hidden flex flex-col">
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#0B0B0F]">
                  <SafeImage
                    src={VISUAL_ASSETS.studio}
                    alt="Developer Studio multi-file editor desk with hardware audio controller"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="text-xs text-zinc-400">01. Developer Studio</p>
                    <h3 className="text-xl font-semibold text-white">
                      Full-screen Monaco IDE with real project files
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      Create, rename, move, upload, and export multi-file projects as ZIP archives.
                      HTML, CSS, and JavaScript render live inside a restricted iframe sandbox; Python,
                      C, and C++ connect to an isolated container runner configured via environment variables.
                    </p>
                  </div>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('studio')}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A78BFA] hover:text-white transition-colors cursor-pointer"
                    >
                      Launch Studio
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Academy spotlight */}
              <div className="lg:col-span-5 rounded-xl border border-white/8 bg-[#15151D] overflow-hidden flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B0B0F]">
                  <SafeImage
                    src={VISUAL_ASSETS.academy}
                    alt="Engineers collaborating over algorithmic diagrams inside a dark studio library"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="text-xs text-zinc-400">02. CreatorSpace Academy</p>
                    <h3 className="text-xl font-semibold text-white">
                      Structured lessons with a live code editor beside you
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      Progress through HTML &amp; CSS, JavaScript, TypeScript, Python, and C++ courses with
                      knowledge checks, interactive exercises, and Firestore-backed completion tracking.
                    </p>
                  </div>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('academy')}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] hover:text-white transition-colors cursor-pointer"
                    >
                      Browse Courses
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Community & Portfolios */}
              <div className="lg:col-span-5 rounded-xl border border-white/8 bg-[#15151D] overflow-hidden flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B0B0F]">
                  <SafeImage
                    src={VISUAL_ASSETS.communityArt}
                    alt="Minimalist smoked glass geometric sculpture representing digital art portfolios"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="text-xs text-zinc-400">03. Community &amp; Portfolios</p>
                    <h3 className="text-xl font-semibold text-white">
                      Publish code, artwork, photography, and ideas
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      Build a customizable public creator profile, share repositories, follow peers,
                      comment on posts, and send direct collaboration requests.
                    </p>
                  </div>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('community')}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A78BFA] hover:text-white transition-colors cursor-pointer"
                    >
                      Visit Community
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Marketplace & Collaboration */}
              <div className="lg:col-span-7 rounded-xl border border-white/8 bg-[#15151D] overflow-hidden flex flex-col">
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#0B0B0F]">
                  <SafeImage
                    src={VISUAL_ASSETS.musicStudio}
                    alt="Minimalist dark music production desk with analog mixing console and synthesizer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="text-xs text-zinc-400">04. Creative Marketplace &amp; Collaboration</p>
                    <h3 className="text-xl font-semibold text-white">
                      Showcase services and assemble cross-discipline teams
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      Music producers discover cover designers; web developers team up with video editors.
                      Listings support direct contact and moderation reporting with zero unconfigured payment flows.
                    </p>
                  </div>
                  <div className="pt-3 flex flex-wrap gap-6">
                    <button
                      type="button"
                      onClick={() => onNavigate('marketplace')}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] hover:text-white transition-colors cursor-pointer"
                    >
                      Explore Marketplace
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('collaboration')}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
                    >
                      Collaboration Hub
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture Principles — Honest & Transparent */}
        <section className="border-t border-white/8 max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-2.5">
              <Code2 className="w-5 h-5 text-[#8B5CF6]" />
              <h3 className="text-sm font-semibold text-white">Sandboxed Previews</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Web projects run inside restricted iframes isolated from session cookies and application state.
              </p>
            </div>
            <div className="space-y-2.5">
              <Terminal className="w-5 h-5 text-[#3B82F6]" />
              <h3 className="text-sm font-semibold text-white">Honest Execution</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Server-side compilers and coding challenge grading never fake results when a runner is unconfigured.
              </p>
            </div>
            <div className="space-y-2.5">
              <Shield className="w-5 h-5 text-[#8B5CF6]" />
              <h3 className="text-sm font-semibold text-white">Zero-Trust Data Rules</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Private PII, drafts, messages, and admin controls are protected by strict Firestore Security Rules.
              </p>
            </div>
            <div className="space-y-2.5">
              <Globe className="w-5 h-5 text-[#3B82F6]" />
              <h3 className="text-sm font-semibold text-white">Real Persistence</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Zero fabricated users or vanity counters. Every post, repo, follow, and lesson record is genuine.
              </p>
            </div>
          </div>
        </section>

        {/* Registration CTA */}
        <section className="border-t border-white/8 bg-[#12121A]">
          <div className="max-w-4xl mx-auto px-6 py-20 text-center space-y-6">
            <div className="flex justify-center gap-4 text-zinc-500">
              <BookOpen className="w-5 h-5" />
              <Layers className="w-5 h-5" />
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Start building your creator workspace
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
              Sign in with Google to save projects, publish repositories, complete Academy courses, and connect with creators worldwide.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => (isAuthenticated ? onNavigate('home') : onOpenAuth())}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg transition-colors cursor-pointer"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Create Your Account'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/8 bg-[#0B0B0F]">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p className="text-zinc-400 font-medium">CreatorSpace — Create. Code. Connect.</p>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => onNavigate('explore')} className="hover:text-zinc-300 cursor-pointer">
              Explore
            </button>
            <button type="button" onClick={() => onNavigate('projects')} className="hover:text-zinc-300 cursor-pointer">
              Projects
            </button>
            <button type="button" onClick={() => onNavigate('challenges')} className="hover:text-zinc-300 cursor-pointer">
              Challenges
            </button>
            <button type="button" onClick={() => onNavigate('marketplace')} className="hover:text-zinc-300 cursor-pointer">
              Marketplace
            </button>
          </div>
          <p>© {new Date().getFullYear()} CreatorSpace</p>
        </div>
      </footer>
    </div>
  );
}
