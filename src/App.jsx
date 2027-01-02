import React, { lazy, Suspense, useEffect, useState } from 'react';
import { FleetProvider, useFleet } from './contexts/FleetContext';
import Header from './components/common/Header';
import ErrorBoundary from './components/common/ErrorBoundary';
import NetworkBanner from './components/common/NetworkBanner';
import HomeView from './views/home/HomeView';

const ParentView = lazy(() => import('./views/parent/ParentPortal'));
const TeacherView = lazy(() => import('./views/teacher/TeacherView'));
const AdminView = lazy(() => import('./views/admin/AdminView'));
const SimulatorView = lazy(() => import('./views/simulator/SimulatorView'));
const ParentProfileView = lazy(() => import('./views/parent/ParentProfileView'));
const AttendantProfileView = lazy(() => import('./views/teacher/AttendantProfileView'));
const AttendantMessagesView = lazy(() => import('./views/teacher/AttendantMessagesView'));
const AdminSettingsView = lazy(() => import('./views/admin/AdminSettingsView'));
const SettingsView = lazy(() => import('./components/common/WorkspaceUI').then((m) => ({ default: m.SettingsView })));
const LoginGate = lazy(() => import('./components/auth/LoginGate'));
const SuperAdminView = lazy(() => import('./views/superadmin/SuperAdminView'));

export function parseHashPage(hash) {
  const clean = String(hash || '').replace(/^#\/?/, '').trim().toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(clean) ? clean : 'overview';
}

const RouteFallback = () => (
  <div style={{ padding: '48px 20px', textAlign: 'center', color: '#64748b', fontSize: '13px', fontWeight: 500 }}>
    Loading…
  </div>
);

function AppContent() {
  const { currentRole, setCurrentRole, isAuthenticated, authLoading } = useFleet();
  const [navigation, setNavigation] = useState(() => ({
    role: currentRole,
    page: typeof window !== 'undefined' ? parseHashPage(window.location.hash) : 'overview'
  }));
  const page = navigation.role === currentRole ? navigation.page : 'overview';

  const navigate = (next, roleOverride) => {
    const target = parseHashPage(next);
    const nextRole = roleOverride || currentRole;
    if (roleOverride && roleOverride !== currentRole) {
      setCurrentRole(roleOverride);
    }
    setNavigation({ role: nextRole, page: target });
    if (typeof window !== 'undefined' && parseHashPage(window.location.hash) !== target) {
      window.location.hash = `#/${target}`;
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      setNavigation({ role: currentRole, page: parseHashPage(window.location.hash) });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [currentRole]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [page, currentRole]);

  if (authLoading) return <RouteFallback />;
  if (!isAuthenticated) {
    return (
      <Suspense fallback={<RouteFallback />}>
        <LoginGate />
      </Suspense>
    );
  }
  return (
    <div className={`clay-app-viewport role-${currentRole}`}>
      <NetworkBanner />
      <Header page={page} onNavigate={navigate} />
      <main id="main-content" style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column' }} tabIndex={-1}>
        <Suspense fallback={<RouteFallback />}>
          {page === 'settings' ? (
            currentRole === 'parent' ? (
              <ParentProfileView onNavigate={navigate} />
            ) : currentRole === 'teacher' ? (
              <AttendantProfileView onNavigate={navigate} />
            ) : currentRole === 'admin' ? (
              <AdminSettingsView onNavigate={navigate} />
            ) : (
              <div className="clay-main-container"><SettingsView /></div>
            )
          ) : currentRole === 'super_admin' ? (
            <SuperAdminView onNavigate={navigate} />
          ) : page === 'overview' && currentRole !== 'simulator' ? (
            <HomeView onNavigate={navigate} />
          ) : currentRole === 'admin' ? (
            <AdminView page={page} onNavigate={navigate} />
          ) : currentRole === 'teacher' ? (
            page === 'messages' ? (
              <AttendantMessagesView onNavigate={navigate} />
            ) : (
              <TeacherView key={page} page={page} onNavigate={navigate} />
            )
          ) : currentRole === 'simulator' ? (
            <SimulatorView />
          ) : (
            <ParentView key={page} page={page} onNavigate={navigate} />
          )}
        </Suspense>
      </main>
    </div>
  );
}
export default function App() {
  return <ErrorBoundary><FleetProvider><AppContent /></FleetProvider></ErrorBoundary>;
}
