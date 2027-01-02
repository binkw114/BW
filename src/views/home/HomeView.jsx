import React, { useState } from 'react';
import {
  MapPin,
  Route,
  Bell,
  ChevronRight,
  Bus,
  Users,
  AlertTriangle,
  Radio,
  ClipboardCheck,
  QrCode,
  MessageSquare,
  SlidersHorizontal,
  ArrowUpRight,
  ChevronDown,
  Navigation,
  UserCheck,
  Phone,
  Ticket
} from 'lucide-react';
import { useFleet, useTelemetry } from '../../contexts/FleetContext';
import { calculateDistance } from '../../services/motionEngine';
import { requestNotificationPermission } from '../../services/buswinkApi';
import {
  RadialTickGauge,
  DotMatrixProgress,
  DotMatrixBarChart,
  TallySwitch,
  SegmentedPillControl
} from '../../components/common/TallyPrimitives';

const ADMIN_WEEK_DATA = {
  ontime: [
    { day: 'Mon', level: 6 },
    { day: 'Tue', level: 5 },
    { day: 'Wed', level: 8, active: true, tooltip: '98.6%' },
    { day: 'Thu', level: 6 },
    { day: 'Fri', level: 7 },
    { day: 'Sat', level: 4 },
    { day: 'Sun', level: 2 }
  ],
  delays: [
    { day: 'Mon', level: 3 },
    { day: 'Tue', level: 4 },
    { day: 'Wed', level: 1 },
    { day: 'Thu', level: 7, active: true, tooltip: '6 min' },
    { day: 'Fri', level: 3 },
    { day: 'Sat', level: 2 },
    { day: 'Sun', level: 1 }
  ]
};

export default function HomeView({ onNavigate }) {
  const {
    currentRole,
    students,
    stops,
    selectedStudent,
    setSelectedStudent,
    activeShift,
    toggleShift
  } = useFleet();
  const { fleet, breakdownActive, rescueBusAssigned } = useTelemetry();

  const [alertActive, setAlertActive] = useState(true);
  const [beaconActive, setBeaconActive] = useState(true);
  const [autoDispatch, setAutoDispatch] = useState(true);
  const [adminChartMode, setAdminChartMode] = useState('ontime');

  const isParent = currentRole === 'parent';
  const isAttendant = currentRole === 'teacher';
  const isAdmin = currentRole === 'admin';

  const shiftLabel = activeShift === 'morning' ? 'AM Shift' : 'PM Shift';
  const shiftCode = activeShift === 'morning' ? 'AM-09' : 'PM-02';

  // Shared live parent metrics
  const child = students.find((s) => s.id === selectedStudent?.id) || students[0];
  const parentBus = fleet.find((b) => b.id === (rescueBusAssigned ? 'bus-22' : child?.busId)) || fleet[0];
  const parentStop = stops.find((s) => s.id === child?.stopId) || stops[0];
  const distance = parentBus && parentStop
    ? calculateDistance(parentBus.currentLat, parentBus.currentLng, parentStop.lat, parentStop.lng)
    : 2.4;
  const speed = parentBus?.currentSpeed > 5 ? parentBus.currentSpeed : 28;
  const eta = Math.max(1, Math.round((distance / speed) * 60));
  const stopIdx = Math.max(0, stops.findIndex((s) => s.id === parentStop?.id));
  const stopsLeft = Math.max(1, stops.length - stopIdx);
  const parentProgress = Math.min(100, Math.round(((stopIdx + 1) / Math.max(1, stops.length)) * 100));

  // Shared live attendant metrics
  const attBus = fleet.find((b) => b.id === (rescueBusAssigned ? 'bus-22' : 'bus-04')) || fleet[0];
  const attStudents = students.filter((s) => s.busId === attBus?.id || (rescueBusAssigned && s.busId === 'bus-04'));
  const attBoarded = attStudents.filter((s) => s.status === 'BOARDED').length;
  const attPct = Math.round((attBoarded / Math.max(1, attStudents.length)) * 100);

  // Shared live admin metrics
  const activeBusesCount = fleet.filter((b) => b.status === 'LIVE').length;
  const delayedBusesCount = fleet.filter(
    (b) => b.status === 'TRAFFIC_DELAY' || b.status === 'BREAKDOWN'
  ).length;
  const boardedStudentsCount = students.filter((s) => s.status === 'BOARDED').length;
  const punctualityScore =
    fleet.length > 0
      ? Math.round(((fleet.length - delayedBusesCount) / fleet.length) * 1000) / 10
      : 100;
  const punctualityWhole = Math.floor(punctualityScore);
  const punctualityDec = `.${Math.round((punctualityScore - punctualityWhole) * 10)}%`;

  return (
    <div className={`mockup-page-container role-${currentRole}${isParent ? ' bw-parent-home-page' : ''}`}>
      {/* ====================================================================
          1. PARENT HOME (Midnight-Cobalt 50% Horizon — Appllama Elevated)
          ==================================================================== */}
      {isParent && (
        <div className="bw-home-shell">
          {/* Upper 50%: Full-Bleed Midnight → Electric Cobalt → Ice Mist Stage */}
          <div className="bw-horizon-stage">
            {/* Sibling Selector Pills */}
            <div className="bw-sibling-strip" role="tablist" aria-label="Select child">
              {students.slice(0, 3).map((s) => {
                const isSelected = s.id === child?.id;
                const shortGrade = String(s.grade || '').replace(/^Grade\s+/i, '');
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`bw-sibling-pill ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setSelectedStudent(s)}
                  >
                    <span className="bw-sib-name">{s.name.split(' ')[0]}</span>
                    <span className="bw-sib-grade">{shortGrade}</span>
                  </button>
                );
              })}
              <button
                type="button"
                className="bw-shift-chip"
                onClick={() => toggleShift()}
                title="Switch Morning / Afternoon shift"
              >
                <span>{activeShift === 'morning' ? 'AM' : 'PM'}</span>
                <ChevronDown size={12} />
              </button>
            </div>

            <div className="bw-stage-divider" aria-hidden="true" />

            {/* Full-Bleed Sky Hero */}
            <section className="bw-sky-hero">
              <button
                type="button"
                className="bw-sky-hero-trigger"
                onClick={() => onNavigate('tracking')}
                aria-label="Open live bus tracking"
              >
                <div className="bw-sky-hero-top">
                  <div className="bw-sky-eta">
                    {eta} <span>min</span>
                  </div>
                  <span className={`bw-status-pill ${breakdownActive ? 'is-alert' : ''}`}>
                    <span className="bw-live-dot" aria-hidden="true" />
                    {breakdownActive ? 'Rescue Active' : 'On Time'}
                  </span>
                </div>

                <div className="bw-sky-subtitle">
                  Route {String(parentBus?.routeId?.replace(/^route-0?/, '') || '4').padStart(2, '0')} · Approaching{' '}
                  {parentStop?.name?.split(' (')[0] || 'Maple Avenue'}
                </div>

                <div className="bw-progress-wrap" aria-label={`Route ${parentProgress}% complete`}>
                  <div className="bw-progress-track">
                    <div
                      className="bw-progress-fill"
                      style={{ width: `${Math.max(18, Math.min(88, parentProgress))}%` }}
                    >
                      <span className="bw-progress-dot" />
                    </div>
                  </div>
                  <div className="bw-progress-meta tabular-nums">
                    <span>{distance.toFixed(1)} km away</span>
                    <span>{speed} km/h · {stopsLeft} stops left</span>
                  </div>
                </div>
              </button>
            </section>

            {/* 4 Centered Pure-White Horizon Action Tiles */}
            <div className="bw-horizon-actions">
              <button type="button" className="bw-horizon-tile tally-press" onClick={() => onNavigate('tracking')}>
                <span className="bw-horizon-icon">
                  <MapPin size={17} strokeWidth={2.2} />
                </span>
                <span className="bw-horizon-label">TRACK</span>
              </button>

              <button type="button" className="bw-horizon-tile tally-press" onClick={() => onNavigate('settings')}>
                <span className="bw-horizon-icon">
                  <Ticket size={17} strokeWidth={2.1} />
                </span>
                <span className="bw-horizon-label">PASS</span>
              </button>

              <button type="button" className="bw-horizon-tile tally-press" onClick={() => onNavigate('messages')}>
                <span className="bw-horizon-icon">
                  <Bell size={17} strokeWidth={2.1} />
                </span>
                <span className="bw-horizon-label">ALERTS</span>
              </button>

              <a
                className="bw-horizon-tile tally-press"
                href={`tel:${(parentBus?.driverPhone || '+919876543210').replace(/\s+/g, '')}`}
                style={{ textDecoration: 'none' }}
              >
                <span className="bw-horizon-icon">
                  <Phone size={16} strokeWidth={2.1} />
                </span>
                <span className="bw-horizon-label">CALL</span>
              </a>
            </div>
          </div>

          {/* Lower 50%: Crisp Pure-White Sheet — Native Grouped Cards */}
          <section className="bw-ride-sheet">
            <div className="bw-ride-head">
              <h3>Today&apos;s Ride</h3>
              <button type="button" className="bw-ride-viewall" onClick={() => onNavigate('tracking')}>
                Live map <ChevronRight size={13} />
              </button>
            </div>

            {/* Grouped Native iOS Surface Card: Child + Bus */}
            <div className="bw-grouped-card">
              <button type="button" className="bw-grouped-row" onClick={() => onNavigate('tracking')}>
                <span className="bw-row-badge bw-row-badge-soft">
                  {(child?.name || 'Aarav').split(' ').map((w) => w[0]).join('').slice(0, 2)}
                </span>
                <span className="bw-row-text">
                  <strong>{child?.name?.split(' ')[0] || 'Aarav'} · {child?.grade || 'Grade 5-B'}</strong>
                  <small>{parentStop?.name?.split(' (')[0] || 'Sector 10'} · RFID Verified</small>
                </span>
                <span className={`bw-boarded-pill ${child?.status === 'ABSENT' ? 'is-muted' : ''}`}>
                  {child?.status === 'BOARDED'
                    ? `Boarded ${child.boardedAt || '07:42'}`
                    : child?.status === 'ABSENT'
                    ? 'Absent'
                    : 'Awaiting'}
                </span>
              </button>

              <button type="button" className="bw-grouped-row" onClick={() => onNavigate('tracking')}>
                <span className="bw-row-badge bw-row-badge-dark">
                  <Bus size={16} color="#FFFFFF" />
                </span>
                <span className="bw-row-text">
                  <strong className="tabular-nums">Bus {parentBus?.plate || 'KA-01-F-4821'}</strong>
                  <small>{parentBus?.driverName || 'Satish K.'} · Attendant: {parentBus?.assignedTeacher?.split(' ')[0] || 'Rajesh'}</small>
                </span>
                <ChevronRight size={16} color="#94A3B8" />
              </button>
            </div>

            {/* Compact Next-Stop Timeline Strip */}
            <div className="bw-ride-head" style={{ marginTop: '18px' }}>
              <h3>Route Checkpoints</h3>
              <span className="bw-ride-meta tabular-nums">{parentProgress}% complete</span>
            </div>

            <div className="bw-grouped-card">
              {stops.slice(0, 3).map((stopItem, idx) => {
                const isNext = idx === stopIdx;
                const isPassed = idx < stopIdx;
                return (
                  <button
                    key={stopItem.id}
                    type="button"
                    className={`bw-checkpoint-row ${isNext ? 'is-next' : ''} ${isPassed ? 'is-passed' : ''}`}
                    onClick={() => onNavigate('tracking')}
                  >
                    <span className={`bw-cp-dot ${isNext ? 'is-next' : isPassed ? 'is-passed' : ''}`} />
                    <span className="bw-row-text">
                      <strong>{stopItem.name.split(' (')[0]}</strong>
                      <small>{isPassed ? 'Cleared' : isNext ? 'Approaching now' : 'Upcoming stop'}</small>
                    </span>
                    <span className={`bw-cp-time tabular-nums ${isNext ? 'is-next' : ''}`}>
                      {isNext ? `~${eta} min` : (activeShift === 'morning' ? stopItem.scheduledPickup : stopItem.scheduledDropoff)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick 500m Proximity Alert Control */}
            <div className="bw-alert-strip">
              <div className="bw-row-text">
                <strong>500m Arrival Alert</strong>
                <small>{alertActive ? 'Chime + push armed for your stop' : 'Paused for this shift'}</small>
              </div>
              <TallySwitch
                checked={alertActive}
                onChange={() => {
                  setAlertActive((prev) => {
                    const next = !prev;
                    if (next) requestNotificationPermission();
                    return next;
                  });
                }}
                label="Toggle 500m arrival alert"
                surface="light"
              />
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          2. ATTENDANT HOME (Tally° Industrial Cockpit Bento)
          ==================================================================== */}
      {isAttendant && (
        <>
          <section className="tally-obsidian-card tally-dot-dark">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 500, color: '#9A9A96' }}>
                {attBus?.busNumber || 'Bus 04'} · {attBus?.plate || 'DL 1PB 4021'}
              </span>
              <button
                type="button"
                className="tally-dark-pill"
                onClick={() => toggleShift()}
              >
                <span>{shiftCode}</span>
                <ChevronDown size={13} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('attendance')}
              aria-label="Open attendant trip cockpit"
              style={{ background: 'transparent', border: 'none', padding: 0, textAlign: 'left', color: 'inherit', display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', cursor: 'pointer' }}
            >
              <div>
                <div className="tally-hero-figure">
                  <span className="figure-main">{attBoarded}</span>
                  <span className="figure-sub">/ {attStudents.length}</span>
                </div>
                <div className="tally-signal-badge tabular-nums" style={{ marginTop: '12px' }}>
                  <ArrowUpRight size={13} />
                  <span>{stops.length} route stops · On schedule</span>
                </div>
              </div>

              <div className="tally-hero-footer" style={{ width: '100%' }}>
                <span>Driver: <strong>{attBus?.driverName || 'Vikram Singh'}</strong></span>
                <span className="tally-emblem" aria-hidden="true">
                  <span className="tally-emblem-dot signal" />
                  <span className="tally-emblem-dot light" />
                </span>
              </div>
            </button>
          </section>

          <div className="tally-actions-grid">
            <button type="button" className="tally-action-tile is-primary" onClick={() => onNavigate('attendance')}>
              <span className="tally-action-icon">
                <Navigation size={18} strokeWidth={2.2} />
              </span>
              <span className="tally-action-label">Trip</span>
            </button>

            <button type="button" className="tally-action-tile" onClick={() => onNavigate('attendance')}>
              <span className="tally-action-icon">
                <Users size={17} strokeWidth={1.9} />
              </span>
              <span className="tally-action-label">Roster</span>
            </button>

            <button type="button" className="tally-action-tile" onClick={() => onNavigate('messages')}>
              <span className="tally-action-icon">
                <MessageSquare size={17} strokeWidth={1.9} />
              </span>
              <span className="tally-action-label">Broadcast</span>
            </button>

            <button type="button" className="tally-action-tile" onClick={() => onNavigate('settings')}>
              <span className="tally-action-icon">
                <UserCheck size={17} strokeWidth={1.9} />
              </span>
              <span className="tally-action-label">Crew</span>
            </button>
          </div>

          <div className="tally-bento-row">
            <div
              className="tally-bento-left tally-press"
              onClick={() => onNavigate('attendance')}
              role="button"
              tabIndex={0}
            >
              <RadialTickGauge percent={attPct} size={112} />
              <div className="tabular-nums" style={{ fontSize: '12.5px', fontWeight: 600, color: '#111111' }}>
                Boarded · <span style={{ color: '#8E8E8A' }}>{attPct}%</span>
              </div>
            </div>

            <div className="tally-bento-right">
              <div className="tally-bento-mini-light">
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: 500, color: '#8E8E8A' }}>Manifest</div>
                  <div className="tabular-nums" style={{ fontSize: '20px', fontWeight: 700, color: '#111111', marginTop: '2px', letterSpacing: '-0.02em' }}>
                    {attBoarded}{' '}
                    <span style={{ fontSize: '13px', fontWeight: 500, color: '#8E8E8A' }}>
                      of {attStudents.length}
                    </span>
                  </div>
                </div>
                <DotMatrixProgress
                  filled={Math.round((attBoarded / Math.max(1, attStudents.length)) * 12)}
                  total={12}
                />
              </div>

              <div className="tally-bento-mini-dark">
                <div>
                  <div style={{ fontSize: '11px', color: '#9A9A96' }}>GPS beacon</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', marginTop: '2px' }}>
                    {beaconActive ? 'Active' : 'Standby'}
                  </div>
                </div>
                <TallySwitch
                  checked={beaconActive}
                  onChange={() => setBeaconActive((v) => !v)}
                  label="Toggle GPS live beacon"
                />
              </div>
            </div>
          </div>

          <div className="tally-section-head">
            <h3>Assigned manifest</h3>
            <button type="button" className="tally-section-action" onClick={() => onNavigate('attendance')}>
              <span>View all ({attStudents.length})</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {attStudents.slice(0, 3).map((stu) => {
              const boarded = stu.status === 'BOARDED';
              const initials = stu.name.split(' ').map((n) => n[0]).slice(0, 2).join('');
              return (
                <button
                  key={stu.id}
                  type="button"
                  className="tally-row-card"
                  onClick={() => onNavigate('attendance')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div className={`tally-row-icon ${boarded ? 'dark' : ''}`}>{initials}</div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#111111' }}>{stu.name}</div>
                      <div style={{ fontSize: '11.5px', color: '#8E8E8A', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {stu.grade} · {stu.stopName?.split(' (')[0]}
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 600,
                      color: boarded ? '#111111' : '#FF4D1A',
                      flexShrink: 0
                    }}
                  >
                    {boarded ? 'Boarded' : 'Awaiting'}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* ====================================================================
          3. ADMIN HOME (Tally° Fleet Command + Dot-Matrix Analytics)
          ==================================================================== */}
      {isAdmin && (
        <>
          <section className="tally-obsidian-card tally-dot-dark">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 500, color: '#9A9A96' }}>
                DPS Dwarka Fleet · Active
              </span>
              <button
                type="button"
                className="tally-dark-pill"
                onClick={() => toggleShift()}
              >
                <span>{shiftCode}</span>
                <ChevronDown size={13} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('fleet')}
              aria-label="Open fleet live radar"
              style={{ background: 'transparent', border: 'none', padding: 0, textAlign: 'left', color: 'inherit', display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', cursor: 'pointer' }}
            >
              <div>
                <div className="tally-hero-figure">
                  <span className="figure-main">{activeBusesCount}</span>
                  <span className="figure-sub">/ {fleet.length} live</span>
                </div>
                <div className="tally-signal-badge tabular-nums" style={{ marginTop: '12px' }}>
                  <ArrowUpRight size={13} />
                  <span>{punctualityScore}% on-time · {delayedBusesCount} delayed</span>
                </div>
              </div>

              <div className="tally-hero-footer" style={{ width: '100%' }}>
                <span className="tabular-nums">
                  <strong>{boardedStudentsCount}</strong> of {students.length} pupils in transit
                </span>
                <span className="tally-emblem" aria-hidden="true">
                  <span className="tally-emblem-dot signal" />
                  <span className="tally-emblem-dot light" />
                </span>
              </div>
            </button>
          </section>

          <div className="tally-actions-grid">
            <button type="button" className="tally-action-tile is-primary" onClick={() => onNavigate('fleet')}>
              <span className="tally-action-icon">
                <Radio size={18} strokeWidth={2.2} />
              </span>
              <span className="tally-action-label">Radar</span>
            </button>

            <button type="button" className="tally-action-tile" onClick={() => onNavigate('roster')}>
              <span className="tally-action-icon">
                <Users size={17} strokeWidth={1.9} />
              </span>
              <span className="tally-action-label">Roster</span>
            </button>

            <button type="button" className="tally-action-tile" onClick={() => onNavigate('staff')}>
              <span className="tally-action-icon">
                <ClipboardCheck size={17} strokeWidth={1.9} />
              </span>
              <span className="tally-action-label">Duty</span>
            </button>

            <button type="button" className="tally-action-tile" onClick={() => onNavigate('settings')}>
              <span className="tally-action-icon">
                <SlidersHorizontal size={17} strokeWidth={1.9} />
              </span>
              <span className="tally-action-label">Config</span>
            </button>
          </div>

          <div className="tally-bento-row">
            <div
              className="tally-bento-left tally-press"
              onClick={() => onNavigate('fleet')}
              role="button"
              tabIndex={0}
            >
              <RadialTickGauge percent={Math.round(punctualityScore)} size={112} />
              <div className="tabular-nums" style={{ fontSize: '12.5px', fontWeight: 600, color: '#111111' }}>
                On-time · <span style={{ color: '#8E8E8A' }}>{Math.round(punctualityScore)}%</span>
              </div>
            </div>

            <div className="tally-bento-right">
              <div className="tally-bento-mini-light">
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: 500, color: '#8E8E8A' }}>Pupils live</div>
                  <div className="tabular-nums" style={{ fontSize: '20px', fontWeight: 700, color: '#111111', marginTop: '2px', letterSpacing: '-0.02em' }}>
                    {boardedStudentsCount}{' '}
                    <span style={{ fontSize: '13px', fontWeight: 500, color: '#8E8E8A' }}>
                      of {students.length}
                    </span>
                  </div>
                </div>
                <DotMatrixProgress
                  filled={Math.round((boardedStudentsCount / Math.max(1, students.length)) * 12)}
                  total={12}
                />
              </div>

              <div className="tally-bento-mini-dark">
                <div>
                  <div style={{ fontSize: '11px', color: '#9A9A96' }}>Auto-dispatch</div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', marginTop: '2px' }}>
                    {autoDispatch ? 'Active' : 'Manual'}
                  </div>
                </div>
                <TallySwitch
                  checked={autoDispatch}
                  onChange={() => setAutoDispatch((v) => !v)}
                  label="Toggle automated rescue bus dispatch"
                />
              </div>
            </div>
          </div>

          {/* Emergency Advisory Banner if active */}
          {(delayedBusesCount > 0 || breakdownActive) && (
            <button
              type="button"
              className="tally-row-card"
              onClick={() => onNavigate('fleet')}
              style={{ borderColor: '#FECACA', background: '#FEF2F2' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div className="tally-row-icon" style={{ background: '#FEE2E2', color: '#DC2626' }}>
                  <AlertTriangle size={17} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#991B1B' }}>
                    {breakdownActive ? 'Bus 04 Mechanical Alert' : `${delayedBusesCount} Corridor Delay Active`}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#991B1B', opacity: 0.85, marginTop: '1px' }}>
                    Tap to inspect live radar & dispatch
                  </div>
                </div>
              </div>
              <ChevronRight size={17} color="#DC2626" />
            </button>
          )}

          {/* Weekly Fleet Punctuality Analytics (Tally° Screen 3) */}
          <section className="tally-card">
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '11.5px', color: '#8E8E8A', fontWeight: 500 }}>
                  {adminChartMode === 'ontime' ? 'Weekly fleet average' : 'Average delay'}
                </div>
                <div className="tabular-nums" style={{ display: 'flex', alignItems: 'baseline', marginTop: '2px' }}>
                  <span style={{ fontSize: '34px', fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1, color: '#111111' }}>
                    {adminChartMode === 'ontime' ? punctualityWhole : '2'}
                  </span>
                  <span style={{ fontSize: '19px', fontWeight: 400, color: '#8E8E8A' }}>
                    {adminChartMode === 'ontime' ? punctualityDec : ' min'}
                  </span>
                </div>
              </div>
              <span className="tally-light-badge tabular-nums">
                <span style={{ color: '#FF4D1A' }}>{adminChartMode === 'ontime' ? '↗' : '↘'}</span>{' '}
                {adminChartMode === 'ontime' ? '+2.1% vs last wk' : '-18% vs last wk'}
              </span>
            </div>

            <SegmentedPillControl
              value={adminChartMode}
              onChange={setAdminChartMode}
              options={[
                { value: 'ontime', label: 'On-time' },
                { value: 'delays', label: 'Delays' }
              ]}
            />

            <DotMatrixBarChart data={ADMIN_WEEK_DATA[adminChartMode]} />

            <div
              className="tabular-nums"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '11.5px',
                color: '#8E8E8A',
                paddingTop: '8px',
                borderTop: '1px solid rgba(17, 17, 17, 0.05)'
              }}
            >
              <span>Week 48</span>
              <span>{activeBusesCount} / {fleet.length} buses live</span>
            </div>
          </section>

          {/* Dark Obsidian Top Corridors Sheet */}
          <section className="tally-dark-sheet">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 className="tally-dark-sheet-title">Top corridors</h3>
              <button
                type="button"
                onClick={() => onNavigate('fleet')}
                style={{ background: 'transparent', border: 'none', color: '#9A9A96', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Open radar →
              </button>
            </div>

            {fleet.slice(0, 2).map((b, idx) => {
              const boarded = b.boardedCount || (idx === 0 ? 22 : 24);
              const total = b.totalStudents || 28;
              const fillPct = Math.min(100, Math.round((boarded / Math.max(1, total)) * 100));
              return (
                <div key={b.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div className="tabular-nums" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', fontSize: '12.5px' }}>
                    <span style={{ fontWeight: 600, color: '#FFFFFF', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {b.busNumber} · {b.routeName?.split(':')[0] || 'Dwarka'}
                    </span>
                    <span style={{ color: '#FFFFFF', fontWeight: 500, whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {boarded} <span style={{ color: '#7A7A76' }}>/ {total}</span>
                    </span>
                  </div>
                  <div className="tally-linear-track">
                    <div
                      className="tally-linear-fill"
                      style={{ width: `${fillPct}%`, background: idx === 0 ? '#FF4D1A' : '#9A9A96' }}
                    />
                  </div>
                </div>
              );
            })}

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', paddingTop: '2px' }}>
              <button type="button" className="tally-dark-pill" onClick={() => onNavigate('fleet')}>All fleet</button>
              <button type="button" className="tally-dark-pill" onClick={() => onNavigate('roster')}>Students</button>
              <button type="button" className="tally-dark-pill" onClick={() => onNavigate('staff')}>Duty roster</button>
              <button type="button" className="tally-dark-pill" onClick={() => onNavigate('settings')}>+{Math.max(0, fleet.length - 2)}</button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
