import React, { useState } from 'react';
import {
  Bus,
  BusFront,
  Bell,
  Home,
  MapPin,
  Users,
  Settings,
  ClipboardCheck,
  MessageSquare,
  BarChart3,
  Sun,
  Sunset,
  X,
  User,
  LayoutGrid,
  Check,
  Radio,
  Navigation
} from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';
import { Modal, IconButton } from './WorkspaceUI';

export default function Header({ page, onNavigate }) {
  const {
    currentRole,
    setCurrentRole,
    notifications,
    dismissNotification,
    activeShift,
    toggleShift,
    fleetMeta,
    liveBusCount,
    school,
    user,
    logout
  } = useFleet();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isParent = currentRole === 'parent';
  const isAttendant = currentRole === 'teacher';
  const isAdmin = currentRole === 'admin';
  const isSimulator = currentRole === 'simulator';
  const isSuperAdmin = currentRole === 'super_admin';

  const greetingTime = activeShift === 'morning' ? 'Good morning' : 'Good afternoon';
  const displayName = isSuperAdmin
    ? (user?.name || 'BusWink° HQ')
    : isParent
    ? 'Priya Sharma'
    : isAttendant
    ? 'Rajesh Kumar'
    : isAdmin
    ? 'Col. R. S. Rathore'
    : 'Fleet Simulator';

  // Symmetric 5-slot detached Obsidian dock: 2 left | CENTER VERMILION | 2 right
  const dockSlots = isParent
    ? [
        { id: 'overview', label: 'Home', icon: Home, action: () => onNavigate('overview') },
        { id: 'messages', label: 'Alerts', icon: Bell, action: () => onNavigate('messages') },
        { id: 'tracking', label: 'Live Track', icon: MapPin, isCenter: true, action: () => onNavigate('tracking') },
        { id: 'workspaces', label: 'Workspaces', icon: LayoutGrid, action: () => setDrawerOpen(true) },
        { id: 'settings', label: 'Profile', icon: User, action: () => onNavigate('settings') }
      ]
    : isAttendant
    ? [
        { id: 'overview', label: 'Home', icon: Home, action: () => onNavigate('overview') },
        { id: 'messages', label: 'Messages', icon: MessageSquare, action: () => onNavigate('messages') },
        { id: 'attendance', label: 'Trip Cockpit', icon: Navigation, isCenter: true, action: () => onNavigate('attendance') },
        { id: 'workspaces', label: 'Workspaces', icon: LayoutGrid, action: () => setDrawerOpen(true) },
        { id: 'settings', label: 'Profile', icon: User, action: () => onNavigate('settings') }
      ]
    : isAdmin
    ? [
        { id: 'overview', label: 'Home', icon: Home, action: () => onNavigate('overview') },
        { id: 'roster', label: 'Students', icon: Users, action: () => onNavigate('roster') },
        { id: 'fleet', label: 'Fleet Radar', icon: Radio, isCenter: true, action: () => onNavigate('fleet') },
        { id: 'staff', label: 'Duty', icon: ClipboardCheck, action: () => onNavigate('staff') },
        { id: 'settings', label: 'Settings', icon: Settings, action: () => onNavigate('settings') }
      ]
    : isSuperAdmin
    ? [
        { id: 'overview', label: 'HQ Console', icon: Home, isCenter: true, action: () => onNavigate('overview') },
        { id: 'workspaces', label: 'Menu', icon: LayoutGrid, action: () => setDrawerOpen(true) },
        { id: 'settings', label: 'Settings', icon: Settings, action: () => onNavigate('settings') }
      ]
    : [
        { id: 'overview', label: 'Simulator', icon: BusFront, action: () => onNavigate('overview') },
        { id: 'workspaces', label: 'Switch Workspace', icon: LayoutGrid, isCenter: true, action: () => setDrawerOpen(true) },
        { id: 'settings', label: 'Settings', icon: Settings, action: () => onNavigate('settings') }
      ];

  // liveBusCount comes memoized from FleetContext (no 400ms GPS re-renders)

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>

      {/* Top Header Bar (Home screens & Simulator) */}
      {(page === 'overview' || isSimulator) && (
        <header className="tally-header">
          <div className="tally-header-inner">
            <button
              type="button"
              className="tally-user-trigger"
              onClick={() => (isSimulator ? setDrawerOpen(true) : onNavigate('settings'))}
              aria-label={`BusWink ${displayName} profile`}
            >
              <span className="bw-brand-badge" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 256 256" fill="none">
                  <path
                    fill="#111111"
                    fillRule="evenodd"
                    d="M 24 56 H 80 A 34 34 0 0 1 114 90 A 30 30 0 0 1 98 118 A 36 36 0 0 1 120 156 A 44 44 0 0 1 76 200 H 24 Z M 52 80 H 78 A 12 12 0 0 1 78 104 H 52 Z M 52 134 H 80 A 20 20 0 0 1 80 174 H 52 Z M 128 96 H 152 V 162 A 10 10 0 0 0 172 162 V 118 H 196 V 162 A 10 10 0 0 0 216 162 V 96 H 240 V 164 A 34 34 0 0 1 184 190 A 34 34 0 0 1 128 164 Z"
                  />
                  <circle cx="224" cy="66" r="18" fill="#FF4D1A" />
                </svg>
              </span>
              <span className="bw-wordmark">
                BusWink<span className="bw-wordmark-deg">°</span>
              </span>
            </button>

            <div className="tally-header-actions">
              <button
                type="button"
                className="tally-circle-btn"
                onClick={() => setDrawerOpen(true)}
                aria-label="Switch Workspace and Shift"
                title="Workspaces & Shifts"
              >
                <LayoutGrid size={17} strokeWidth={1.9} />
              </button>

              <button
                type="button"
                className="tally-circle-btn"
                onClick={() => setNotificationsOpen(true)}
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={17} strokeWidth={1.9} />
                {notifications.length > 0 && <span className="tally-bell-dot" />}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Workspace & Shift Drawer */}
      <div
        className={`workspace-drawer-overlay ${drawerOpen ? 'is-open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
      />

      <aside
        className={`workspace-drawer-sheet ${drawerOpen ? 'is-open' : ''}`}
        aria-label="Workspace & Shift Settings"
      >
        <div className="drawer-header-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="drawer-logo-icon">
              <Bus size={18} />
            </span>
            <div>
              <h2 className="drawer-title">
                BusWink<span style={{ color: '#FF4D1A' }}>°</span> Workspaces
              </h2>
              <span className="drawer-sub">Switch active operations mode</span>
            </div>
          </div>
          <button
            type="button"
            className="tally-circle-btn"
            style={{ width: '34px', height: '34px' }}
            onClick={() => setDrawerOpen(false)}
            aria-label="Close workspace drawer"
          >
            <X size={16} />
          </button>
        </div>

        {/* 1. Workspace Switcher (DEV-only so production users cannot escalate roles) */}
        {import.meta.env.DEV && (
        <div className="drawer-section">
          <span className="drawer-section-label">Workspaces (Dev)</span>
          <div className="drawer-workspaces-grid">
            <button
              type="button"
              className={`workspace-card ${isParent ? 'is-selected' : ''}`}
              onClick={() => {
                setCurrentRole('parent');
                onNavigate('overview');
                setDrawerOpen(false);
              }}
            >
              <div className="workspace-card-icon">
                <Home size={18} />
              </div>
              <div className="workspace-card-text">
                <strong>Parent App</strong>
                <small>Live route tracking and arrival alerts</small>
              </div>
              {isParent && <Check size={17} className="workspace-check" />}
            </button>

            <button
              type="button"
              className={`workspace-card ${isAttendant ? 'is-selected' : ''}`}
              onClick={() => {
                setCurrentRole('teacher');
                onNavigate('overview');
                setDrawerOpen(false);
              }}
            >
              <div className="workspace-card-icon">
                <Users size={18} />
              </div>
              <div className="workspace-card-text">
                <strong>Attendant App</strong>
                <small>Passenger manifest and stop attendance</small>
              </div>
              {isAttendant && <Check size={17} className="workspace-check" />}
            </button>

            <button
              type="button"
              className={`workspace-card ${isAdmin ? 'is-selected' : ''}`}
              onClick={() => {
                setCurrentRole('admin');
                onNavigate('overview');
                setDrawerOpen(false);
              }}
            >
              <div className="workspace-card-icon">
                <BarChart3 size={18} />
              </div>
              <div className="workspace-card-text">
                <strong>Admin Operations</strong>
                <small>Fleet telemetry and route dispatch</small>
              </div>
              {isAdmin && <Check size={17} className="workspace-check" />}
            </button>

            <button
              type="button"
              className={`workspace-card ${isSimulator ? 'is-selected' : ''}`}
              onClick={() => {
                setCurrentRole('simulator');
                onNavigate('overview');
                setDrawerOpen(false);
              }}
            >
              <div className="workspace-card-icon">
                <BusFront size={18} />
              </div>
              <div className="workspace-card-text">
                <strong>Simulator QA</strong>
                <small>Virtual bus telematics and motion test</small>
              </div>
              {isSimulator && <Check size={17} className="workspace-check" />}
            </button>

            <button
              type="button"
              className={`workspace-card ${isSuperAdmin ? 'is-selected' : ''}`}
              onClick={() => {
                setCurrentRole('super_admin');
                onNavigate('overview');
                setDrawerOpen(false);
              }}
            >
              <div className="workspace-card-icon">
                <LayoutGrid size={18} />
              </div>
              <div className="workspace-card-text">
                <strong>Super Admin HQ</strong>
                <small>Multi-school onboarding &amp; CSV import</small>
              </div>
              {isSuperAdmin && <Check size={17} className="workspace-check" />}
            </button>
          </div>
        </div>
        )}

        {/* 2. Shift Schedule Switcher */}
        <div className="drawer-section">
          <span className="drawer-section-label">Shift schedule</span>
          <div className="drawer-shift-rocker">
            <button
              type="button"
              className={`drawer-shift-btn ${activeShift === 'morning' ? 'is-active' : ''}`}
              onClick={() => {
                if (activeShift !== 'morning') toggleShift();
              }}
            >
              <Sun size={15} />
              <div className="drawer-shift-text">
                <strong>Morning (AM)</strong>
                <small className="tabular-nums">07:00 – 08:30</small>
              </div>
            </button>

            <button
              type="button"
              className={`drawer-shift-btn ${activeShift === 'afternoon' ? 'is-active' : ''}`}
              onClick={() => {
                if (activeShift !== 'afternoon') toggleShift();
              }}
            >
              <Sunset size={15} />
              <div className="drawer-shift-text">
                <strong>Afternoon (PM)</strong>
                <small className="tabular-nums">01:30 – 03:00</small>
              </div>
            </button>
          </div>
        </div>

        {/* 3. System Telemetry Strip */}
        <div className="drawer-system-footer">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', fontWeight: 600, color: '#5E5E5A' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#FF4D1A' }} />
              GPS Live Radar
            </span>
            <span className="tabular-nums" style={{ fontSize: '12px', fontWeight: 700, color: '#111111' }}>
              {liveBusCount} / {fleetMeta.length} Buses Live
            </span>
          </div>
          <small style={{ display: 'block', fontSize: '11px', color: '#8E8E8A', marginTop: '4px' }}>
            {user?.name ? `${user.name} · ` : ''}{school?.name || 'DPS Dwarka'} Fleet Control v2.4 · BusWink°
          </small>
          {user?.role === 'super_admin' && !isSuperAdmin && (
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onNavigate('overview', 'super_admin');
              }}
              style={{
                marginTop: '10px',
                width: '100%',
                padding: '9px 12px',
                borderRadius: '10px',
                border: '1px solid #111111',
                background: '#111111',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Return to Super Admin HQ
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              logout();
            }}
            style={{
              marginTop: '10px',
              width: '100%',
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid #FECACA',
              background: '#FEF2F2',
              color: '#991B1B',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Sign Out &amp; Clear Device Data
          </button>
        </div>
      </aside>

      {/* Detached Obsidian Floating Bottom Navigation Dock */}
      <nav className="tally-dock-wrap" aria-label="Main navigation">
        <div className="tally-dock">
          {dockSlots.map((item) => {
            const Icon = item.icon;
            const isActive = item.id !== 'workspaces' && page === item.id;
            if (item.isCenter) {
              return (
                <button
                  key={item.id}
                  type="button"
                  className="tally-dock-center-btn"
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  title={item.label}
                  onClick={item.action}
                >
                  <Icon size={20} strokeWidth={2.2} />
                </button>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                className={`tally-dock-item ${isActive ? 'is-active' : ''}`}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                onClick={item.action}
              >
                <Icon size={19} strokeWidth={isActive ? 2.2 : 1.8} />
                {isActive && <span className="tally-dock-dot" />}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Notifications Modal */}
      {notificationsOpen && (
        <Modal title="Transit Alerts" onClose={() => setNotificationsOpen(false)}>
          {notifications.length ? (
            notifications.map((n) => (
              <div className="home-notice" key={n.id}>
                <Bell size={18} />
                <div>
                  <strong>{n.title}</strong>
                  <p>{n.message}</p>
                  <small>{n.time}</small>
                </div>
                <IconButton label={`Dismiss ${n.title}`} onClick={() => dismissNotification(n.id)}>
                  <X size={16} />
                </IconButton>
              </div>
            ))
          ) : (
            <p className="home-empty">No active notifications.</p>
          )}
        </Modal>
      )}
    </>
  );
}
