import React, { useEffect, useState } from 'react';
import { FleetProvider, useFleet } from './contexts/FleetContext';
import Header from './components/common/Header';
import ErrorBoundary from './components/common/ErrorBoundary';
import NetworkBanner from './components/common/NetworkBanner';
import ParentView from './views/parent/ParentPortal';
import TeacherView from './views/teacher/TeacherView';
import AdminView from './views/admin/AdminView';
import SimulatorView from './views/simulator/SimulatorView';
import { SettingsView } from './components/common/WorkspaceUI';
import HomeView from './views/home/HomeView';
import ParentProfileView from './views/parent/ParentProfileView';
import AttendantProfileView from './views/teacher/AttendantProfileView';
import AttendantMessagesView from './views/teacher/AttendantMessagesView';
import AdminSettingsView from './views/admin/AdminSettingsView';

function AppContent() {
  const { currentRole } = useFleet();
  const [navigation, setNavigation] = useState({ role: currentRole, page: 'overview' });
  const page = navigation.role === currentRole ? navigation.page : 'overview';
  const navigate = (next) => setNavigation({ role: currentRole, page: next });
  useEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [page, currentRole]);
  return (
    <div className={`clay-app-viewport role-${currentRole}`}>
      <NetworkBanner />
      <Header page={page} onNavigate={navigate} />
      <main id="main-content" style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column' }} tabIndex={-1}>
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
      </main>
    </div>
  );
}
export default function App() {
  return <ErrorBoundary><FleetProvider><AppContent /></FleetProvider></ErrorBoundary>;
}
