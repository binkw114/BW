import React, { useEffect, useState } from 'react';
import { useFleet, useTelemetry } from '../../contexts/FleetContext';
import {
  Phone,
  Search,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ShieldAlert,
  MapPin,
  Megaphone,
  Square,
  Timer,
  AlertTriangle,
  ArrowUpRight,
  X
} from 'lucide-react';
import { Modal } from '../../components/common/WorkspaceUI';
import LiveMap from '../../components/map/LiveMap';
import { sendRouteBroadcast } from '../../services/buswinkApi';
import {
  LedDotNumber,
  SwipeActionPill,
  RadialTickGauge,
  DotMatrixProgress,
  SegmentedPillControl
} from '../../components/common/TallyPrimitives';

export default function TeacherView({ page, onNavigate }) {
  const {
    students: allStudents,
    stops,
    toggleStudentBoarding,
    activeShift
  } = useFleet();
  const {
    fleet,
    breakdownActive,
    triggerBreakdownSOS,
    rescueBusAssigned,
    liveGpsActive,
    gpsError,
    startLiveGps,
    stopLiveGps
  } = useTelemetry();

  const [tripActive, setTripActive] = useState(false);
  const [tripEndedToast, setTripEndedToast] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [waitUntil, setWaitUntil] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [sosOpen, setSosOpen] = useState(page === 'sos');
  const [broadcastOpen, setBroadcastOpen] = useState(page === 'broadcast');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  const bus = fleet.find((item) => item.id === (rescueBusAssigned ? 'bus-22' : 'bus-04')) || fleet[0];
  const students = allStudents.filter((s) => s.busId === bus.id || (rescueBusAssigned && s.busId === 'bus-04'));

  useEffect(() => {
    if (!waitUntil) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((waitUntil - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) setWaitUntil(null);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [waitUntil]);

  const boardedCount = students.filter((s) => s.status === 'BOARDED').length;
  const absentCount = students.filter((s) => s.status === 'ABSENT').length;
  const pendingCount = students.length - boardedCount - absentCount;
  const progressPct = Math.round((boardedCount / Math.max(students.length, 1)) * 100);

  const filteredStudents = students.filter((child) => {
    const isPending = child.status === 'NOT_BOARDED' || child.status === 'PENDING';
    const matchesFilter =
      filter === 'ALL' ||
      (filter === 'NOT_BOARDED' ? isPending : child.status === filter);
    const matchesQuery = (child.name + child.grade + child.stopName).toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  const handleStartTrip = () => setTripActive(true);
  const handleEndTrip = () => {
    stopLiveGps();
    setTripActive(false);
    setTripEndedToast(true);
    setTimeout(() => setTripEndedToast(false), 4000);
  };

  const handleBroadcast = (e) => {
    e.preventDefault();
    if (!broadcastMsg.trim()) return;
    sendRouteBroadcast(bus.id, bus.assignedTeacher || 'Bus Attendant', broadcastMsg.trim());
    setBroadcastSuccess(true);
    setTimeout(() => {
      setBroadcastSuccess(false);
      setBroadcastOpen(false);
      setBroadcastMsg('');
    }, 1200);
  };

  // ==========================================================================
  // STATE A: PRE-TRIP LAUNCHPAD (Tally° Screen 1 Industrial Hardware Grammar)
  // ==========================================================================
  if (!tripActive) {
    return (
      <div className="clay-main-container">
        {/* Minimal Brand & Shift Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 2px 0' }}>
          <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.03em', color: '#111111' }}>
            BusWink<span style={{ color: '#FF4D1A' }}>°</span>
          </span>
          <span className="tabular-nums" style={{ fontSize: '12px', fontWeight: 600, color: '#8E8E8A' }}>
            {activeShift === 'morning' ? 'Shift AM-09' : 'Shift PM-02'}
          </span>
        </div>

        {/* Trip Ended Toast */}
        {tripEndedToast && (
          <div className="tally-card-compact" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px', background: '#111111', color: '#FFFFFF' }}>
            <CheckCircle2 size={18} color="#FF4D1A" />
            <div style={{ fontSize: '12.5px' }}>
              <strong>Route trip concluded.</strong> All attendance records saved.
            </div>
          </div>
        )}

        {/* LED Dot-Matrix Hero Card */}
        <section className="tally-card tally-dot-light" style={{ minHeight: '250px', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="tally-light-badge" style={{ fontSize: '10.5px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FF4D1A' }} />
              Route 4 ready
            </span>
            <span className="tabular-nums" style={{ fontSize: '12px', color: '#8E8E8A', fontWeight: 500 }}>
              07:08
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px 0' }}>
            <LedDotNumber value={students.length || 28} />
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ fontSize: '12.5px', color: '#5E5E5A', lineHeight: 1.4 }}>
              students assigned on<br />
              <strong style={{ color: '#111111' }}>{bus.busNumber} · {bus.plate}</strong>
            </div>
            <button
              type="button"
              onClick={handleStartTrip}
              className="tally-circle-btn"
              style={{ background: '#111111', color: '#FFFFFF', borderColor: '#111111' }}
              aria-label="Start route now"
              title="Start route"
            >
              <ArrowUpRight size={18} />
            </button>
          </div>
        </section>

        {/* Two-Tone Editorial Headline */}
        <div className="tally-split-headline">
          <h1>Pre-trip</h1>
          <span className="tally-h1-muted">ready to roll.</span>
        </div>

        {/* 2x2 Spec Bento Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
          <div className="tally-card-compact">
            <span style={{ fontSize: '11.5px', color: '#8E8E8A', fontWeight: 500 }}>Vehicle</span>
            <strong style={{ fontSize: '14.5px', color: '#111111' }}>{bus.busNumber}</strong>
          </div>
          <div className="tally-card-compact">
            <span style={{ fontSize: '11.5px', color: '#8E8E8A', fontWeight: 500 }}>Driver</span>
            <strong style={{ fontSize: '14.5px', color: '#111111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {bus.driverName}
            </strong>
          </div>
          <div className="tally-card-compact">
            <span style={{ fontSize: '11.5px', color: '#8E8E8A', fontWeight: 500 }}>Waypoints</span>
            <strong className="tabular-nums" style={{ fontSize: '14.5px', color: '#111111' }}>{stops.length} stops</strong>
          </div>
          <div className="tally-card-compact">
            <span style={{ fontSize: '11.5px', color: '#8E8E8A', fontWeight: 500 }}>Safety kit</span>
            <strong style={{ fontSize: '14.5px', color: '#111111' }}>Verified</strong>
          </div>
        </div>

        {/* Swipe to Start Route CTA */}
        <SwipeActionPill label="Swipe to start route" onConfirm={handleStartTrip} />

        {/* Route Corridor Preview */}
        <section className="tally-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={16} color="#FF4D1A" />
              <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: '#111111', margin: 0 }}>Route 4 corridor</h3>
            </div>
            <span className="tabular-nums" style={{ fontSize: '12px', color: '#8E8E8A', fontWeight: 500 }}>
              {stops.length} stops
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {stops.slice(0, 5).map((s, idx) => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <span
                    className="tabular-nums"
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: idx === 0 ? '#111111' : '#EFEFEB',
                      color: idx === 0 ? '#FFFFFF' : '#5E5E5A',
                      fontSize: '11px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {idx + 1}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#111111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {s.name.split(' (')[0]}
                    </div>
                    <div className="tabular-nums" style={{ fontSize: '11px', color: '#8E8E8A' }}>
                      {s.studentsCount || 4} students scheduled
                    </div>
                  </div>
                </div>
                <span className="tabular-nums" style={{ fontSize: '11.5px', color: '#8E8E8A', flexShrink: 0 }}>
                  {s.scheduledPickup || `07:${15 + idx * 6}`}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ==========================================================================
  // STATE B: ACTIVE TRIP COCKPIT
  // ==========================================================================
  return (
    <div className="clay-main-container attendant-track-screen">
      {/* 1. Live Map Hero */}
      <section className="attendant-fullscreen-map-hero">
        <LiveMap focusedBusId={bus.id} height="100%" />

        <div className="attendant-map-floating-top-hud">
          <div className="attendant-hud-route-pill">
            <span className="map-live-pulse-dot" />
            <span>{bus.busNumber} · {liveGpsActive ? 'GPS Live' : 'Route 4 Sim'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={() => (liveGpsActive ? stopLiveGps() : startLiveGps(bus.id))}
              className="attendant-hud-speed-pill"
              style={{
                border: 'none',
                cursor: 'pointer',
                background: liveGpsActive ? '#10B981' : 'rgba(17,17,17,0.88)',
                color: '#FFFFFF',
                fontWeight: 700
              }}
              title="Broadcast real phone GPS coordinates to parents every 5s"
            >
              {liveGpsActive ? 'Stop GPS' : 'Go Live GPS'}
            </button>
            <div className="attendant-hud-speed-pill">
              <span>{bus.currentSpeed} km/h</span>
            </div>
          </div>
        </div>
        {gpsError && (
          <div style={{ position: 'absolute', top: '54px', left: '12px', right: '12px', zIndex: 25, background: '#FEF2F2', color: '#991B1B', border: '1px solid #FECACA', borderRadius: '10px', padding: '8px 12px', fontSize: '12px', fontWeight: 600 }}>
            GPS unavailable: {gpsError}
          </div>
        )}

        <div className="attendant-map-floating-bottom-hud">
          <div className="attendant-hud-nextstop" style={{ background: 'rgba(17,17,17,0.92)', color: '#FFFFFF', borderRadius: '9999px' }}>
            <MapPin size={14} color="#FF4D1A" />
            <span>Next: <strong>Sector 12 Market</strong></span>
          </div>
          <button type="button" onClick={handleEndTrip} className="attendant-end-trip-btn">
            <Square size={12} fill="#FFFFFF" />
            <span>End trip</span>
          </button>
        </div>
      </section>

      <div className="attendant-track-scroll-content">
        {/* Two-Tone Header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px' }}>
          <div className="tally-split-headline">
            <h1>Live trip</h1>
            <span className="tally-h1-muted">boarding roster.</span>
          </div>
          <span className="tally-light-badge tabular-nums">
            {activeShift === 'morning' ? 'AM-09' : 'PM-02'}
          </span>
        </div>

        {/* Breakdown Banner */}
        {breakdownActive && (
          <div
            style={{
              background: '#FEF2F2',
              color: '#991B1B',
              border: '1px solid #FECACA',
              borderRadius: '18px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <AlertTriangle size={18} color="#DC2626" />
            <span style={{ fontSize: '13px', fontWeight: 600 }}>
              Assistance requested. Standby Rescue Bus 22 is covering Route 4.
            </span>
          </div>
        )}

        {/* Obsidian Boarding Progress Bento */}
        <section className="tally-obsidian-card tally-dot-dark">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '14px' }}>
            <div>
              <span style={{ fontSize: '12px', color: '#9A9A96', fontWeight: 500 }}>Boarding progress</span>
              <div className="tally-hero-figure" style={{ marginTop: '4px' }}>
                <span className="figure-main">{boardedCount}</span>
                <span className="figure-sub">/ {students.length}</span>
              </div>
              <div style={{ marginTop: '12px' }}>
                <DotMatrixProgress filled={Math.round((boardedCount / Math.max(1, students.length)) * 12)} total={12} accentLast />
              </div>
            </div>

            <div style={{ background: '#FAF9F7', borderRadius: '20px', padding: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
              <RadialTickGauge percent={progressPct} size={82} />
              <span className="tabular-nums" style={{ fontSize: '11px', fontWeight: 700, color: '#111111' }}>{progressPct}%</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
            {[
              { key: 'NOT_BOARDED', label: 'Pending', count: pendingCount },
              { key: 'BOARDED', label: 'Boarded', count: boardedCount },
              { key: 'ABSENT', label: 'Absent', count: absentCount }
            ].map((tile) => {
              const active = filter === tile.key;
              return (
                <button
                  key={tile.key}
                  type="button"
                  onClick={() => setFilter(active ? 'ALL' : tile.key)}
                  style={{
                    background: active ? '#FF4D1A' : '#222220',
                    color: '#FFFFFF',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '14px',
                    padding: '10px 6px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px',
                    cursor: 'pointer'
                  }}
                >
                  <span className="tabular-nums" style={{ fontSize: '18px', fontWeight: 700 }}>{tile.count}</span>
                  <span style={{ fontSize: '11px', color: active ? '#FFFFFF' : '#9A9A96', fontWeight: 500 }}>{tile.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Action Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => (onNavigate ? onNavigate('messages') : setBroadcastOpen(true))}
            className="tally-btn-primary"
            style={{ flex: 1 }}
          >
            <Megaphone size={16} />
            <span>Broadcast parents</span>
          </button>

          <button
            type="button"
            onClick={() => (waitUntil ? setWaitUntil(null) : setWaitUntil(Date.now() + 120000))}
            className={waitUntil ? 'tally-btn-signal' : 'tally-btn-secondary'}
          >
            <Timer size={16} />
            <span className="tabular-nums">
              {waitUntil ? `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}` : '2m wait'}
            </span>
          </button>
        </div>

        {/* Filter Segmented Control */}
        <SegmentedPillControl
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'ALL', label: 'All', badge: students.length },
            { value: 'NOT_BOARDED', label: 'Wait', badge: pendingCount },
            { value: 'BOARDED', label: 'In', badge: boardedCount },
            { value: 'ABSENT', label: 'Off', badge: absentCount }
          ]}
        />

        {/* Search Pill */}
        <div className="tally-search-pill">
          <Search size={16} color="#8E8E8A" />
          <input
            id="attendant-student-search"
            name="studentSearch"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student, grade, or stop…"
            aria-label="Search students"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              style={{ background: 'none', border: 'none', color: '#8E8E8A', padding: '4px', cursor: 'pointer' }}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Student Boarding Manifest Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredStudents.map((child, idx) => {
            const isBoarded = child.status === 'BOARDED';
            const isAbsent = child.status === 'ABSENT';
            const isPending = child.status === 'NOT_BOARDED' || child.status === 'PENDING';
            const hasMedAlert = idx === 1 || child.name.includes('Sophia');

            return (
              <div key={child.id} className="tally-card-compact" style={{ gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div className={`tally-row-icon ${isBoarded ? 'dark' : ''}`}>{child.name[0]}</div>
                      <span
                        style={{
                          position: 'absolute',
                          bottom: '-2px',
                          right: '-2px',
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: isBoarded ? '#111111' : isAbsent ? '#DC2626' : '#FF4D1A',
                          border: '2px solid #FAF9F7'
                        }}
                      />
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '14px', fontWeight: 700, color: '#111111' }}>{child.name}</strong>
                        {hasMedAlert && (
                          <span style={{ background: '#FFF0EB', color: '#FF4D1A', fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '9999px' }}>
                            Med alert
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '12px', color: '#8E8E8A', margin: '2px 0 0' }}>
                        {child.grade} · {child.stopName?.split(' (')[0]}
                      </p>
                      {child.boardedAt && (
                        <span className="tabular-nums" style={{ fontSize: '11px', color: '#111111', fontWeight: 600, display: 'block', marginTop: '2px' }}>
                          Boarded {child.boardedAt}
                        </span>
                      )}
                    </div>
                  </div>

                  <a href={`tel:${child.parentPhone}`} className="tally-circle-btn" title="Call parent" aria-label={`Call guardian of ${child.name}`}>
                    <Phone size={15} />
                  </a>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {isPending ? (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleStudentBoarding(child.id, 'BOARDED')}
                        className="tally-btn-primary"
                        style={{ flex: 1, minHeight: '42px', fontSize: '13px' }}
                      >
                        <CheckCircle2 size={15} />
                        <span>Boarded</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStudentBoarding(child.id, 'ABSENT')}
                        className="tally-btn-secondary"
                        style={{ flex: 1, minHeight: '42px', fontSize: '13px' }}
                      >
                        <XCircle size={15} />
                        <span>Absent</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleStudentBoarding(child.id, 'NOT_BOARDED')}
                      className="tally-btn-secondary"
                      style={{ flex: 1, minHeight: '40px', fontSize: '12.5px', color: '#5E5E5A' }}
                    >
                      <RotateCcw size={14} />
                      <span>Undo ({isBoarded ? 'Boarded' : 'Absent'})</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Emergency Assistance SOS */}
        <button
          type="button"
          onClick={() => setSosOpen(true)}
          disabled={breakdownActive}
          style={{
            width: '100%',
            minHeight: '48px',
            borderRadius: '9999px',
            background: breakdownActive ? '#E2E2DD' : '#FEF2F2',
            color: breakdownActive ? '#8E8E8A' : '#DC2626',
            border: `1px solid ${breakdownActive ? 'transparent' : '#FECACA'}`,
            fontSize: '13.5px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: breakdownActive ? 'not-allowed' : 'pointer'
          }}
        >
          <ShieldAlert size={17} />
          <span>{breakdownActive ? 'Assistance already requested' : 'Emergency assistance SOS'}</span>
        </button>
      </div>

      {/* SOS Modal */}
      {sosOpen && (
        <Modal title="Request Transport Assistance?" onClose={() => setSosOpen(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ fontSize: '13px', color: '#5E5E5A', lineHeight: 1.5 }}>
              The central transport desk and all parents on Route 4 will receive an emergency alert, and Rescue Bus 22 will be dispatched.
            </p>
            <button
              type="button"
              onClick={() => {
                triggerBreakdownSOS();
                setSosOpen(false);
              }}
              className="tally-btn-signal"
              style={{ background: '#DC2626' }}
            >
              Broadcast Emergency Alert
            </button>
            <button type="button" onClick={() => setSosOpen(false)} className="tally-btn-secondary">
              Cancel
            </button>
          </div>
        </Modal>
      )}

      {/* Broadcast Modal */}
      {broadcastOpen && (
        <Modal title="Broadcast to Parents" onClose={() => setBroadcastOpen(false)}>
          <form onSubmit={handleBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="tally-search-pill">
                <input
                id="attendant-broadcast-input"
                name="broadcastMessage"
                type="text"
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                placeholder="e.g., Heavy rain delay of 5 mins at Sector 10…"
                autoFocus
              />
            </div>
            {broadcastSuccess ? (
              <div style={{ color: '#111111', fontWeight: 600, textAlign: 'center', fontSize: '13px' }}>
                Broadcast sent to {students.length} parents.
              </div>
            ) : (
              <button type="submit" disabled={!broadcastMsg.trim()} className="tally-btn-primary">
                Send Broadcast
              </button>
            )}
          </form>
        </Modal>
      )}
    </div>
  );
}
