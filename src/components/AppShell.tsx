import React, { useState } from 'react';
import {
  Home,
  Compass,
  Code2,
  BookOpen,
  Trophy,
  FolderGit2,
  Users,
  Handshake,
  Store,
  MessageSquare,
  Bell,
  User,
  Settings,
  ShieldAlert,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { RouteKey } from '../types';

interface AppShellProps {
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  globalQuery: string;
  onGlobalQueryChange: (q: string) => void;
  children: React.ReactNode;
  fullBleed?: boolean;
}

const NAV_ITEMS: Array<{ key: RouteKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'explore', label: 'Explore', icon: Compass },
  { key: 'studio', label: 'Developer Studio', icon: Code2 },
  { key: 'academy', label: 'Academy', icon: BookOpen },
  { key: 'challenges', label: 'Challenges', icon: Trophy },
  { key: 'projects', label: 'Projects', icon: FolderGit2 },
  { key: 'community', label: 'Community', icon: Users },
  { key: 'collaboration', label: 'Collaboration', icon: Handshake },
  { key: 'marketplace', label: 'Marketplace', icon: Store },
  { key: 'messages', label: 'Messages', icon: MessageSquare },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'profile', label: 'My Profile', icon: User },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({
  activeRoute,
  onNavigate,
  globalQuery,
  onGlobalQueryChange,
  children,
  fullBleed = false,
}: AppShellProps) {
  const { user, profile, isAdmin, openAuthModal, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = isAdmin
    ? [...NAV_ITEMS, { key: 'admin' as RouteKey, label: 'Admin', icon: ShieldAlert }]
    : NAV_ITEMS;

  const handleNav = (key: RouteKey) => {
    onNavigate(key);
    setMobileOpen(false);
  };

  const routeTitle =
    items.find((i) => i.key === activeRoute)?.label ||
    (activeRoute === 'landing' ? 'CreatorSpace' : 'Workspace');

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#0B0B0F] dark:text-[#F4F4F6] flex transition-colors">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-r border-zinc-200 dark:border-white/8 bg-white dark:bg-[#101017] shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
        aria-label="Sidebar navigation"
      >
        <div className="h-14 px-3.5 border-b border-zinc-200 dark:border-white/8 flex items-center justify-between gap-2">
          {!collapsed && (
            <button
              type="button"
              onClick={() => handleNav('landing')}
              className="text-base font-bold tracking-tight text-zinc-900 dark:text-white truncate cursor-pointer"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              CreatorSpace
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white rounded-md hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors ml-auto cursor-pointer"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNav(item.key)}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-violet-100 text-violet-900 dark:bg-[#8B5CF6]/15 dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-violet-600 dark:text-[#A78BFA]' : ''}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {user && (
          <div className="p-2.5 border-t border-zinc-200 dark:border-white/8">
            <div className="flex items-center gap-2.5 px-1.5 py-1.5">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-zinc-200 dark:border-white/10"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 dark:bg-[#8B5CF6]/20 dark:text-[#C4B5FD] flex items-center justify-center text-xs font-semibold shrink-0">
                  {(profile?.displayName || user.email || 'C').charAt(0).toUpperCase()}
                </div>
              )}
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                    {profile?.displayName || 'Creator'}
                  </p>
                  <p className="text-[11px] text-zinc-500 truncate">
                    @{profile?.username || 'member'}
                  </p>
                </div>
              )}
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label="Sign out"
                  title="Sign out"
                  className="p-1.5 text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-300 rounded-md hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/70"
          />
          <aside className="relative w-64 max-w-[82vw] bg-[#101017] border-r border-white/10 flex flex-col z-10">
            <div className="h-14 px-4 border-b border-white/8 flex items-center justify-between">
              <span className="text-base font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                CreatorSpace
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close drawer"
                className="p-1.5 text-zinc-400 hover:text-white rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
              {items.map((item) => {
                const Icon = item.icon;
                const active = activeRoute === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNav(item.key)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active ? 'bg-[#8B5CF6]/15 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 border-b border-zinc-200 dark:border-white/8 bg-white/95 dark:bg-[#0B0B0F]/95 backdrop-blur-md px-4 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white rounded-lg hover:bg-zinc-100 dark:hover:bg-white/5"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-zinc-500 hidden sm:inline">CreatorSpace</span>
              <span className="text-zinc-400 dark:text-zinc-600 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-zinc-900 dark:text-white truncate">{routeTitle}</span>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onNavigate('explore');
            }}
            className="hidden sm:flex items-center flex-1 max-w-sm"
          >
            <label htmlFor="global-search" className="sr-only">
              Search CreatorSpace
            </label>
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="global-search"
                type="search"
                value={globalQuery}
                onChange={(e) => onGlobalQueryChange(e.target.value)}
                placeholder="Search projects, repos, people..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-zinc-100 dark:bg-[#15151D] border border-zinc-200 dark:border-white/10 rounded-lg text-zinc-900 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </form>

          <div className="flex items-center gap-2 shrink-0">
            {activeRoute !== 'studio' && (
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-[#15151D] dark:hover:bg-[#1E1E2A] border border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5 text-violet-600 dark:text-[#A78BFA]" />
                Studio
              </button>
            )}
            {!user && (
              <button
                type="button"
                onClick={openAuthModal}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        <main className={`flex-1 min-w-0 ${fullBleed ? 'overflow-hidden' : 'p-5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
