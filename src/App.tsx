import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthModal } from './components/AuthModal';
import { LandingPage } from './components/LandingPage';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { ExploreView } from './components/ExploreView';
import { DeveloperStudio } from './components/DeveloperStudio';
import { AcademyView } from './components/AcademyView';
import { ChallengesView } from './components/ChallengesView';
import { ProjectsReposView } from './components/ProjectsReposView';
import { CommunityView } from './components/CommunityView';
import { CollaborationView } from './components/CollaborationView';
import { MarketplaceView } from './components/MarketplaceView';
import { MessagesView } from './components/MessagesView';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { AdminView } from './components/AdminView';
import type { CreatorProfile, RouteKey, StudioProject } from './types';

function CreatorSpaceApp() {
  const { user, openAuthModal } = useAuth();
  const initialCertId =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('cert') : null;
  const [route, setRoute] = useState<RouteKey>(() => {
    if (initialCertId) return 'academy';
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return 'home';
    }
    return 'landing';
  });
  const [globalQuery, setGlobalQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<StudioProject | null>(null);
  const [viewedProfile, setViewedProfile] = useState<CreatorProfile | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  const navigate = (next: RouteKey) => {
    if (next === 'profile') setViewedProfile(null);
    if (next !== 'studio') setSelectedProject(null);
    setRoute(next);
  };

  if (route === 'landing') {
    return (
      <>
        <LandingPage
          onNavigate={navigate}
          onOpenAuth={openAuthModal}
          isAuthenticated={Boolean(user)}
        />
        <AuthModal />
      </>
    );
  }

  return (
    <>
      <AppShell
        activeRoute={route}
        onNavigate={navigate}
        globalQuery={globalQuery}
        onGlobalQueryChange={setGlobalQuery}
        fullBleed={route === 'studio'}
      >
        {route === 'home' && (
          <DashboardView
            onNavigate={navigate}
            onOpenProject={(proj) => {
              setSelectedProject(proj);
              setRoute('studio');
            }}
          />
        )}
        {route === 'explore' && (
          <ExploreView
            globalQuery={globalQuery}
            onGlobalQueryChange={setGlobalQuery}
            onNavigate={navigate}
            onOpenProfile={(prof) => {
              setViewedProfile(prof);
              setRoute('profile');
            }}
          />
        )}
        {route === 'studio' && <DeveloperStudio initialProject={selectedProject} />}
        {route === 'academy' && <AcademyView initialCertId={initialCertId} />}
        {route === 'challenges' && <ChallengesView />}
        {route === 'projects' && <ProjectsReposView />}
        {route === 'community' && <CommunityView />}
        {route === 'collaboration' && <CollaborationView />}
        {route === 'marketplace' && <MarketplaceView onNavigate={navigate} />}
        {route === 'messages' && <MessagesView />}
        {route === 'notifications' && <NotificationsView />}
        {route === 'profile' && (
          <ProfileView
            viewedProfile={viewedProfile}
            onEditSettings={() => navigate('settings')}
          />
        )}
        {route === 'settings' && <SettingsView />}
        {route === 'admin' && <AdminView />}
      </AppShell>
      <AuthModal />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CreatorSpaceApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
