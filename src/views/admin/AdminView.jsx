import React, { useEffect, useState, useMemo } from 'react';
import { useFleet, useTelemetry } from '../../contexts/FleetContext';
import LiveMap from '../../components/map/LiveMap';
import {
  Bus,
  Search,
  ArrowRightLeft,
  ArrowLeft,
  Download,
  Phone,
  Check,
  MapPin,
  LifeBuoy,
  Users,
  Compass,
  Clock,
  Radio,
  Zap,
  AlertTriangle,
  Layers,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Fuel,
  Maximize2,
  Calendar,
  UserCheck,
  UserX,
  RefreshCw,
  MoreHorizontal,
  ExternalLink
} from 'lucide-react';
import { Modal, SearchField, Status } from '../../components/common/WorkspaceUI';
import { SegmentedPillControl } from '../../components/common/TallyPrimitives';

export default function AdminView({ page = 'fleet', onNavigate }) {
  const {
    students,
    staff,
    reassignBusStaff,
    activeShift,
    school
  } = useFleet();
  const {
    fleet,
    breakdownActive,
    reassignToRescueBus
  } = useTelemetry();

  const [query, setQuery] = useState('');
  const [clusterFilter, setClusterFilter] = useState('ALL'); // 'ALL' | 'ONGOING' | 'DELAYED' | 'COMPLETED'
  const [selectedBusId, setSelectedBusId] = useState('bus-04');
  const [assigningBus, setAssigningBus] = useState(null);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [feedback, setFeedback] = useState('');
  const [selectedRouteFilter, setSelectedRouteFilter] = useState('ALL');

  // Enhanced Duty Assignment states (matching reference inspiration)
  const [dutyFilter, setDutyFilter] = useState('ALL'); // 'ALL' | 'UNASSIGNED' | 'ASSIGNED'
  const [selectedDutyBusId, setSelectedDutyBusId] = useState(null);
  const [dutySearchQuery, setDutySearchQuery] = useState('');
  const [dutySearchOpen, setDutySearchOpen] = useState(false);
  const [attendantSearchQuery, setAttendantSearchQuery] = useState('');
  const [candidateStaffId, setCandidateStaffId] = useState('');

  const getInitials = (name) => {
    if (!name || name === 'Not Assigned') return '-';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const getDutyStatus = (bus) => {
    const isAssigned = bus.assignedTeacher && bus.assignedTeacher !== 'Not Assigned';
    if (!isAssigned) {
      return { label: 'Unassigned', type: 'unassigned' };
    }
    if (bus.status === 'LIVE') {
      return { label: 'Ready', type: 'ready' };
    }
    return { label: 'Assigned', type: 'assigned' };
  };

  // Accordion smooth show/collapse states for Student (roster) and Duty (staff) pages
  const [expandedRoutes, setExpandedRoutes] = useState({
    'bus-04': true,
    'bus-12': true,
    'bus-07': false,
    'bus-18': false
  });

  const [expandedDuties, setExpandedDuties] = useState({
    'bus-04': true,
    'bus-12': true,
    'bus-07': false,
    'bus-18': false
  });

  const toggleRoute = (busId) => {
    setExpandedRoutes((prev) => ({ ...prev, [busId]: !prev[busId] }));
  };

  const toggleDuty = (busId) => {
    setExpandedDuties((prev) => ({ ...prev, [busId]: !prev[busId] }));
  };

  const toggleAllRoutes = (expand) => {
    const next = {};
    fleet.forEach((b) => {
      next[b.id] = expand;
    });
    setExpandedRoutes(next);
  };

  const toggleAllDuties = (expand) => {
    const next = {};
    fleet.forEach((b) => {
      next[b.id] = expand;
    });
    setExpandedDuties(next);
  };

  useEffect(() => {
    setQuery('');
    setClusterFilter('ALL');
    setSelectedDutyBusId(null);
    setDutySearchQuery('');
    setDutySearchOpen(false);
    setAttendantSearchQuery('');
  }, [page]);

  // Auto-expand all sections when user searches so results are immediately shown
  useEffect(() => {
    if (query.trim()) {
      const allOpen = {};
      fleet.forEach((b) => {
        allOpen[b.id] = true;
      });
      setExpandedRoutes(allOpen);
      setExpandedDuties(allOpen);
    }
  }, [query, fleet]);

  const selectedBus = fleet.find((b) => b.id === selectedBusId) || fleet[0];
  const normalized = query.toLowerCase();

  // Counts for Screen 2 cluster pills: All, Ongoing, Delayed, Completed
  const ongoingBuses = fleet.filter((b) => b.status === 'LIVE');
  const delayedBuses = fleet.filter((b) => b.status === 'TRAFFIC_DELAY' || b.status === 'BREAKDOWN');
  const completedBuses = fleet.filter((b) => b.status === 'COMPLETED' || b.status === 'SCHEDULED');

  const filteredFleet = fleet.filter((item) => {
    const matchesCluster =
      clusterFilter === 'ALL' ||
      (clusterFilter === 'ONGOING' && item.status === 'LIVE') ||
      (clusterFilter === 'DELAYED' && (item.status === 'TRAFFIC_DELAY' || item.status === 'BREAKDOWN')) ||
      (clusterFilter === 'COMPLETED' && (item.status === 'COMPLETED' || item.status === 'SCHEDULED'));
    const matchesSearch = (item.busNumber + item.routeName + item.plate + item.assignedTeacher + item.driverName)
      .toLowerCase()
      .includes(normalized);
    return matchesCluster && matchesSearch;
  });

  // Available teachers/attendants for duty assignment
  const availableTeachers = staff.filter(
    (person) => person.role === 'ATTENDANT' && (person.status === 'AVAILABLE_SUBSTITUTE' || person.status === 'ON_DUTY')
  );

  // Group students route-wise
  const studentsByRoute = useMemo(() => {
    const grouped = {};
    fleet.forEach((b) => {
      grouped[b.id] = {
        bus: b,
        students: []
      };
    });

    students.forEach((stu) => {
      const bId = stu.busId || 'bus-04';
      if (!grouped[bId]) {
        grouped[bId] = {
          bus: fleet.find((f) => f.id === bId) || { busNumber: stu.busNumber, routeName: stu.routeName || 'Dwarka Route' },
          students: []
        };
      }
      grouped[bId].students.push(stu);
    });

    return grouped;
  }, [fleet, students]);

  const exportRoster = () => {
    const rows = [
      ['Student', 'Grade', 'Route', 'Bus', 'Pickup Stop', 'Status', 'Guardian Phone'],
      ...students.map((s) => [s.name, s.grade, s.routeName || 'Dwarka Corridor', s.busNumber, s.stopName, s.status, s.parentPhone])
    ];
    const csv = rows.map((r) => r.map((val) => `"${String(val).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `buswink-${school?.name?.toLowerCase().replace(/\s+/g, '-') || 'dps-dwarka'}-master-roster.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback('Route-wise student roster downloaded');
  };

  const exportDutySchedule = () => {
    const rows = [
      ['Route', 'Bus Number', 'Plate', 'Assigned Teacher / Attendant', 'Teacher Phone', 'Assigned Driver', 'Driver Phone', 'Status'],
      ...fleet.map((b) => [
        b.routeName,
        b.busNumber,
        b.plate,
        b.assignedTeacher,
        b.teacherPhone || '+91 99110 01122',
        b.driverName,
        b.driverPhone || '+91 98101 22334',
        b.status
      ])
    ];
    const csv = rows.map((r) => r.map((val) => `"${String(val).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `buswink-bus-duty-assignments.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback('Bus duty deployment roster downloaded');
  };

  /* ==========================================================================
     SCREEN 2: FLEET LIVE RADAR MAP (Default for 'fleet' tab)
     ========================================================================== */
  if (page === 'fleet') {
    return (
      <div className="clay-main-container admin-track-screen">
        {/* 1. Full-Screen Top Fleet Radar Map (52vh Hero) */}
        <section className="admin-fullscreen-map-hero">
          {/* Floating Top HUD */}
          <div className="admin-map-floating-top-hud">
            <div className="admin-radar-badge">
              <span className="admin-radar-pulse" />
              <span>DPS Central Operations</span>
            </div>
            <div className="admin-hud-sat-status">
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e' }} />
              <span>12 RTK Satellites</span>
            </div>
          </div>

          {/* Embedded Leaflet Live Multi-Bus Map */}
          <LiveMap
            height="100%"
            showAllFleet={true}
            focusedBusId={selectedBusId}
            onSelectBus={(id) => setSelectedBusId(id)}
          />

          {/* Floating Bottom HUD */}
          <div className="admin-map-floating-bottom-hud">
            <div className="admin-hud-sat-status" style={{ background: 'rgba(30, 38, 31, 0.95)', color: '#ffffff' }}>
              <Bus size={13} color="#ffffff" />
              <span>Fleet Radar • {fleet.length} Vehicles</span>
            </div>
          </div>
        </section>

        {/* 2. Scrollable Telemetry & Operations Console */}
        <div className="admin-track-scroll-content">
          {/* Feedback Toast */}
          {feedback && (
            <div
              style={{
                background: '#edf6f2',
                color: '#2e6856',
                borderRadius: '8px',
                padding: '10px 14px',
                fontSize: '13px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                border: '1px solid #c6e7d9'
              }}
            >
              <span>{feedback}</span>
              <button
                type="button"
                onClick={() => setFeedback('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, color: '#2e6856' }}
              >
                ✕
              </button>
            </div>
          )}

          {/* [4. EMERGENCY RESCUE STANDBY DISPATCH]: Only triggers when breakdownActive is true */}
          {breakdownActive && (
            <div
              style={{
                background: '#fef2f2',
                color: '#991b1b',
                borderRadius: '12px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                border: '1px solid #fecaca'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertTriangle size={20} color="#dc2626" />
                <div>
                  <strong style={{ fontSize: '13px', fontWeight: 600 }}>Bus 04 Mechanical Assistance Alert</strong>
                  <p style={{ fontSize: '11.5px', opacity: 0.9, marginTop: '2px' }}>
                    Standby Rescue Bus 22 is primed for dispatch to Route 4.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  reassignToRescueBus();
                  setFeedback('Rescue Bus 22 dispatched to cover Route 4');
                }}
                style={{
                  background: '#dc2626',
                  color: '#ffffff',
                  padding: '7px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '11.5px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                Dispatch Rescue 22
              </button>
            </div>
          )}

          {/* [6. CLUSTER FILTER SEGMENTED PILLS]: All, Ongoing, Delayed, Completed */}
          <SegmentedPillControl
            value={clusterFilter}
            onChange={setClusterFilter}
            options={[
              { value: 'ALL', label: 'All', badge: fleet.length },
              { value: 'ONGOING', label: 'Live', badge: ongoingBuses.length },
              { value: 'DELAYED', label: 'Delay', badge: delayedBuses.length },
              { value: 'COMPLETED', label: 'Done', badge: completedBuses.length }
            ]}
          />

          {/* [7. OBSIDIAN FOCUSED VEHICLE COCKPIT CARD] */}
          <section className="tally-obsidian-card tally-dot-dark" style={{ gap: '14px', padding: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
              <div>
                <span style={{ fontSize: '11.5px', fontWeight: 500, color: '#9A9A96' }}>
                  {selectedBus.routeName?.split(':')[0] || 'Route 4'} · DPS Dwarka
                </span>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '3px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF', margin: 0, letterSpacing: '-0.02em' }}>
                    {selectedBus.busNumber}
                  </h3>
                  <span className="tabular-nums" style={{ fontSize: '12px', color: '#9A9A96', fontWeight: 500 }}>
                    {selectedBus.plate}
                  </span>
                </div>
              </div>

              <span className="tally-signal-badge tabular-nums" style={{ padding: '4px 10px', fontSize: '11px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                {selectedBus.status === 'LIVE'
                  ? `On route · ${selectedBus.currentSpeed} km/h`
                  : selectedBus.status === 'TRAFFIC_DELAY'
                  ? `Delayed · ${selectedBus.currentSpeed} km/h`
                  : selectedBus.status}
              </span>
            </div>

            <div
              className="tabular-nums"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: '14px',
                background: '#222220',
                border: '1px solid rgba(255,255,255,0.08)',
                fontSize: '12px',
                color: '#D4D4CE'
              }}
            >
              <span>Next: <strong style={{ color: '#FFFFFF' }}>Sector 12 Market</strong></span>
              <span>Onboard: <strong style={{ color: '#FFFFFF' }}>{selectedBus.boardedCount || 14} / {selectedBus.totalStudents || 28}</strong></span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
              <a
                href={`tel:${selectedBus.driverPhone || '+919810122334'}`}
                className="tally-dark-pill"
                style={{ justifyContent: 'space-between', padding: '9px 12px' }}
                title={`Call Driver ${selectedBus.driverName}`}
              >
                <span style={{ color: '#D4D4CE' }}>Driver: <strong style={{ color: '#FFFFFF' }}>{selectedBus.driverName?.split(' ')[0] || 'Driver'}</strong></span>
                <Phone size={13} color="#FF4D1A" />
              </a>

              <a
                href={`tel:${selectedBus.teacherPhone || '+919911001122'}`}
                className="tally-dark-pill"
                style={{ justifyContent: 'space-between', padding: '9px 12px' }}
                title={`Call Attendant ${selectedBus.assignedTeacher}`}
              >
                <span style={{ color: '#D4D4CE' }}>Staff: <strong style={{ color: '#FFFFFF' }}>{selectedBus.assignedTeacher?.split(' ')[0] || 'Teacher'}</strong></span>
                <Phone size={13} color="#FF4D1A" />
              </a>
            </div>
          </section>

          {/* [10. LIVE VEHICLE ROSTER MANIFEST] */}
          <section className="tally-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#111111', margin: 0 }}>
                Fleet manifest ({filteredFleet.length})
              </h2>
              <span style={{ fontSize: '11.5px', color: '#8E8E8A', fontWeight: 500 }}>
                Tap to focus map
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filteredFleet.map((item) => {
                const isSelected = item.id === selectedBusId;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedBusId(item.id)}
                    className={`admin-roster-item-card ${isSelected ? 'is-selected' : ''}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <div className={`tally-row-icon ${isSelected ? 'dark' : ''}`} style={{ width: '38px', height: '38px' }}>
                        <Bus size={17} color={isSelected ? '#FF4D1A' : '#111111'} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <strong style={{ fontSize: '13.5px', color: '#111111' }}>{item.busNumber}</strong>
                          <span className="tabular-nums" style={{ fontSize: '11px', color: '#8E8E8A' }}>({item.plate})</span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#8E8E8A', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.routeName?.split(':')[0] || 'Route'} · {item.driverName?.split(' ')[0] || 'TBD'} & {item.assignedTeacher && item.assignedTeacher !== 'Not Assigned' ? item.assignedTeacher.split(' ')[0] : 'Unassigned'}
                        </div>
                      </div>
                    </div>

                    <div className="tabular-nums" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px', flexShrink: 0 }}>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          fontSize: '10.5px',
                          fontWeight: 600,
                          background: item.status === 'LIVE' ? '#111111' : item.status === 'BREAKDOWN' ? '#FEF2F2' : '#FFF0EB',
                          color: item.status === 'LIVE' ? '#FFFFFF' : item.status === 'BREAKDOWN' ? '#DC2626' : '#FF4D1A'
                        }}
                      >
                        {item.status === 'LIVE' ? 'Live' : item.status === 'TRAFFIC_DELAY' ? 'Delayed' : item.status === 'BREAKDOWN' ? 'SOS' : 'Scheduled'}
                      </span>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#111111' }}>
                        {item.currentSpeed} km/h
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    );
  }

  /* ==========================================================================
     SCREEN 3: STUDENT MASTER ROSTER (Route-Wise Organization)
     ========================================================================== */
  if (page === 'roster') {
    const routeKeys = Object.keys(studentsByRoute);
    const visibleRouteKeys =
      selectedRouteFilter === 'ALL'
        ? routeKeys
        : routeKeys.filter((k) => k === selectedRouteFilter);

    return (
      <div className="mockup-page-container role-admin admin-subpage-container">
        <nav className="tally-subnav" aria-label="Roster navigation">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('overview')}
            className="tally-circle-btn"
            aria-label="Back to home"
          >
            <ArrowLeft size={17} />
          </button>
          <span className="tally-subnav-title">Students</span>
          <button
            type="button"
            onClick={exportRoster}
            className="tally-circle-btn"
            title="Export student roster CSV"
            aria-label="Export student roster CSV"
          >
            <Download size={16} />
          </button>
        </nav>

        <div className="tally-split-headline">
          <h1>Student</h1>
          <span className="tally-h1-muted">directory ({students.length}).</span>
        </div>

        {/* Feedback Toast */}
        {feedback && (
          <div
            style={{
              background: '#edf6f2',
              color: '#2e6856',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid #c6e7d9'
            }}
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, color: '#2e6856' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Tactile Search Field */}
        <div className="admin-search-box">
          <Search size={16} color="#787670" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student, grade, stop or bus..."
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '13px', padding: '2px 6px' }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Route Filter Rail & Batch Accordion Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div className="admin-filter-rail no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedRouteFilter('ALL')}
              className={`admin-filter-chip ${selectedRouteFilter === 'ALL' ? 'is-active' : ''}`}
            >
              All ({students.length})
            </button>
            {fleet.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedRouteFilter(b.id)}
                className={`admin-filter-chip ${selectedRouteFilter === b.id ? 'is-active' : ''}`}
              >
                {b.busNumber}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
            <button
              type="button"
              className="accordion-batch-btn"
              onClick={() => toggleAllRoutes(true)}
              title="Expand all route sections"
            >
              Expand
            </button>
            <span style={{ color: '#94a3b8', fontSize: '11px', alignSelf: 'center' }}>•</span>
            <button
              type="button"
              className="accordion-batch-btn"
              onClick={() => toggleAllRoutes(false)}
              title="Collapse all route sections"
            >
              Collapse
            </button>
          </div>
        </div>

        {/* Route-Wise Collapsible Student Cards with Smooth Show Motion */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {visibleRouteKeys.map((busId) => {
            const group = studentsByRoute[busId];
            if (!group) return null;
            const routeBus = group.bus;
            const groupStudents = group.students.filter((s) =>
              (s.name + s.grade + s.stopName + s.parentName).toLowerCase().includes(normalized)
            );

            if (groupStudents.length === 0 && query) return null;

            const boardedCount = group.students.filter((s) => s.status === 'BOARDED').length;
            const isExpanded = expandedRoutes[busId] ?? true;

            return (
              <section
                key={busId}
                className="admin-card-unified"
              >
                {/* Collapsible Header Button with rotating chevron */}
                <button
                  type="button"
                  className="admin-accordion-btn"
                  onClick={() => toggleRoute(busId)}
                  aria-expanded={isExpanded}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: '#1e261f',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 600,
                        flexShrink: 0
                      }}
                    >
                      <Bus size={18} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ fontSize: '14.5px', color: '#191918', fontWeight: 600 }}>
                          {routeBus.busNumber} • {routeBus.routeName?.split(':')[0] || 'Route'}
                        </strong>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#787670', marginTop: '2px' }}>
                        Driver: {routeBus.driverName?.split(' ')[0] || 'TBD'} · Staff: {routeBus.assignedTeacher && routeBus.assignedTeacher !== 'Not Assigned' ? routeBus.assignedTeacher.split(' ')[0] : 'Unassigned'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    <span
                      style={{
                        background: '#EFEFEB',
                        color: '#111111',
                        border: '1px solid rgba(17,17,17,0.06)',
                        padding: '3px 9px',
                        borderRadius: '9999px',
                        fontSize: '11px',
                        fontWeight: 600,
                        fontVariantNumeric: 'tabular-nums',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      {boardedCount}/{group.students.length} Boarded
                    </span>
                    <div className={`admin-chevron-circle ${isExpanded ? 'is-expanded' : ''}`}>
                      <ChevronDown size={16} />
                    </div>
                  </div>
                </button>

                {/* Smooth Show Motion Content Container */}
                {isExpanded && (
                  <div className="admin-accordion-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {groupStudents.map((stu) => {
                        const initials = stu.name
                            .split(' ')
                            .map((n) => n[0])
                            .filter(Boolean)
                            .slice(0, 2)
                            .join('');

                        return (
                          <div
                            key={stu.id}
                            className="admin-subrow"
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div className="admin-student-avatar">
                                {initials}
                              </div>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                  <strong style={{ fontSize: '13.5px', color: '#191918', fontWeight: 600 }}>
                                    {stu.name}
                                  </strong>
                                  <span
                                    style={{
                                      fontSize: '10.5px',
                                      fontWeight: 600,
                                      padding: '2px 7px',
                                      borderRadius: '6px',
                                      background:
                                        stu.status === 'BOARDED'
                                          ? '#edf6f2'
                                          : stu.status === 'PENDING'
                                          ? '#fef9ee'
                                          : '#fee2e2',
                                      color:
                                        stu.status === 'BOARDED'
                                          ? '#2e6856'
                                          : stu.status === 'PENDING'
                                          ? '#b45309'
                                          : '#991b1b',
                                      border:
                                        stu.status === 'BOARDED'
                                          ? '1px solid #c6e7d9'
                                          : stu.status === 'PENDING'
                                          ? '1px solid #fde68a'
                                          : '1px solid #fecaca'
                                    }}
                                  >
                                    {stu.status === 'BOARDED' ? `Boarded ${stu.boardedAt || ''}` : stu.status === 'PENDING' ? 'Pending' : 'Absent'}
                                  </span>
                                </div>
                                <div style={{ fontSize: '11.5px', color: '#787670', marginTop: '2px' }}>
                                  {stu.grade} • Stop: {stu.stopName?.split('(')[0]?.trim() || stu.stopName}
                                </div>
                              </div>
                            </div>

                            <a
                              href={`tel:${stu.parentPhone}`}
                              style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '6px',
                                background: '#ffffff',
                                border: '1px solid #edebe6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#191918',
                                textDecoration: 'none',
                                flexShrink: 0,
                                transition: 'all 0.15s cubic-bezier(0.16, 1, 0.3, 1)'
                              }}
                              title={`Call guardian of ${stu.name}`}
                            >
                              <Phone size={14} />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    );
  }


  /* ==========================================================================
     SCREEN 4: DUTY PAGE (Route-Wise Teacher & Driver Bus Duty Assignment)
     ========================================================================== */
  const currentDutyBus = selectedDutyBusId
    ? fleet.find((b) => b.id === selectedDutyBusId)
    : null;

  const openDutyDetail = (bus) => {
    setSelectedDutyBusId(bus.id);
    const existingStaff = staff.find((s) => s.name === bus.assignedTeacher);
    if (existingStaff) {
      setCandidateStaffId(existingStaff.id);
    } else {
      const firstAvail = staff.find(
        (s) => s.role === 'ATTENDANT' && s.status === 'AVAILABLE_SUBSTITUTE'
      );
      setCandidateStaffId(firstAvail ? firstAvail.id : '');
    }
    setAttendantSearchQuery('');
  };

  // Screen 1 stats & filtering
  const unassignedBusesCount = fleet.filter(
    (b) => !b.assignedTeacher || b.assignedTeacher === 'Not Assigned'
  ).length;
  const assignedBusesCount = fleet.filter(
    (b) => b.assignedTeacher && b.assignedTeacher !== 'Not Assigned'
  ).length;

  const dutyFilteredFleet = fleet.filter((bus) => {
    const isAssigned = bus.assignedTeacher && bus.assignedTeacher !== 'Not Assigned';
    if (dutyFilter === 'UNASSIGNED' && isAssigned) return false;
    if (dutyFilter === 'ASSIGNED' && !isAssigned) return false;
    if (dutySearchQuery.trim()) {
      const q = dutySearchQuery.toLowerCase();
      return (
        bus.busNumber.toLowerCase().includes(q) ||
        bus.routeName.toLowerCase().includes(q) ||
        (bus.driverName && bus.driverName.toLowerCase().includes(q)) ||
        (bus.assignedTeacher && bus.assignedTeacher.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Screen 2 Candidate attendants list
  const attendantCandidates = staff.filter((s) => {
    if (s.role !== 'ATTENDANT') return false;
    if (!attendantSearchQuery.trim()) return true;
    const q = attendantSearchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q) || (s.phone && s.phone.includes(q));
  });

  const selectedCandidate = staff.find((s) => s.id === candidateStaffId);
  const availableCandidatesCount = staff.filter(
    (s) => s.role === 'ATTENDANT' && s.status === 'AVAILABLE_SUBSTITUTE'
  ).length;

  // =========================================================================
  // DETAIL VIEW (Screen 2): Assign Attendant to Selected Bus
  // =========================================================================
  if (currentDutyBus) {
    const statusInfo = getDutyStatus(currentDutyBus);
    const isUnassigned = !currentDutyBus.assignedTeacher || currentDutyBus.assignedTeacher === 'Not Assigned';

    return (
      <div className="mockup-page-container role-admin admin-subpage-container">
        <nav className="tally-subnav" aria-label="Bus duty navigation">
          <button
            type="button"
            onClick={() => setSelectedDutyBusId(null)}
            className="tally-circle-btn"
            aria-label="Back to duty list"
          >
            <ArrowLeft size={17} />
          </button>
          <span className="tally-subnav-title">Duty detail</span>
          <button
            type="button"
            className="tally-circle-btn"
            title="Options"
            aria-label="Bus options"
            onClick={() => setFeedback(`Showing options for ${currentDutyBus.busNumber}`)}
          >
            <MoreHorizontal size={16} />
          </button>
        </nav>

        <div className="tally-split-headline">
          <h1>{currentDutyBus.busNumber}</h1>
          <span className="tally-h1-muted">crew assignment.</span>
        </div>

        {/* Feedback Toast */}
        {feedback && (
          <div
            style={{
              background: '#edf6f2',
              color: '#2e6856',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid #c6e7d9'
            }}
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, color: '#2e6856' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Selected Bus Summary Card */}
        <section className="duty-detail-card">
          <div className="duty-bus-top-row">
            <div className="tally-row-icon dark" style={{ width: '48px', height: '48px', borderRadius: '14px' }}>
              <Bus size={22} color="#FF4D1A" />
            </div>

            <div className="duty-bus-meta">
              <div className="duty-bus-title-line">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h2 style={{ fontSize: '16.5px', fontWeight: 600, color: '#191918', margin: 0 }}>
                    {currentDutyBus.busNumber}
                  </h2>
                  <span className={`duty-status-badge ${statusInfo.type}`}>
                    {statusInfo.label}
                  </span>
                </div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#787670' }}>
                  {currentDutyBus.plate}
                </span>
              </div>

              <p className="duty-bus-route-sub" style={{ fontSize: '12px' }}>
                {currentDutyBus.routeName}
              </p>
            </div>
          </div>
        </section>

        {/* Crew Split Tiles: Driver & Current Attendant */}
        <div className="duty-crew-cards-grid">
          {/* Driver Tile */}
          <div className="duty-crew-tile">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="duty-avatar-circle" style={{ width: '32px', height: '32px', fontSize: '11px' }}>
                {getInitials(currentDutyBus.driverName)}
              </div>
              <a
                href={`tel:${currentDutyBus.driverPhone || '+919810122334'}`}
                style={{ color: '#191918', display: 'flex', alignItems: 'center', padding: '4px' }}
                title="Call Driver"
              >
                <Phone size={13} />
              </a>
            </div>
            <span className="duty-crew-label" style={{ marginTop: '4px' }}>Driver</span>
            <strong style={{ fontSize: '13px', color: '#191918', fontWeight: 600 }}>
              {currentDutyBus.driverName}
            </strong>
            <span style={{ fontSize: '10.5px', color: '#2e6856', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={11} /> Verified Driver
            </span>
          </div>

          {/* Attendant Tile */}
          <div
            className="duty-crew-tile"
            style={
              isUnassigned
                ? { borderColor: '#fecaca', background: '#fff5f5' }
                : { borderColor: '#edebe6', background: '#ffffff' }
            }
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div
                className={`duty-avatar-circle ${isUnassigned ? 'unassigned' : ''}`}
                style={{ width: '32px', height: '32px', fontSize: '11px' }}
              >
                {isUnassigned ? '-' : getInitials(currentDutyBus.assignedTeacher)}
              </div>
              <span className="duty-crew-label" style={{ fontSize: '9px' }}>Current</span>
            </div>
            <span className="duty-crew-label" style={{ marginTop: '4px' }}>Attendant</span>
            <strong style={{ fontSize: '13px', color: isUnassigned ? '#dc2626' : '#191918', fontWeight: 600 }}>
              {currentDutyBus.assignedTeacher || 'Not Assigned'}
            </strong>
            <span style={{ fontSize: '10.5px', color: isUnassigned ? '#dc2626' : '#2e6856', fontWeight: 600 }}>
              {isUnassigned ? 'Needs Assignment' : 'On Duty'}
            </span>
          </div>
        </div>

        {/* Route Map Preview Card */}
        <div className="duty-map-preview-card">
          <div className="duty-map-overlay-pill">
            <MapPin size={12} color="#191918" />
            <span>12 Stops</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('fleet')}
            className="duty-map-popout-btn"
            title="Open full fleet live map"
          >
            <ExternalLink size={13} />
          </button>
          {/* Stylized Transit Route Vector Graphic */}
          <svg viewBox="0 0 400 128" preserveAspectRatio="none" style={{ width: '100%', height: '100%', display: 'block' }}>
            <defs>
              <linearGradient id="dutyTransitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e261f" />
                <stop offset="50%" stopColor="#2e6856" />
                <stop offset="100%" stopColor="#437d6a" />
              </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="#f8f7f5" />
            {/* Street Grid Lines */}
            <line x1="0" y1="35" x2="400" y2="35" stroke="#edebe6" strokeWidth="1.5" />
            <line x1="0" y1="88" x2="400" y2="88" stroke="#edebe6" strokeWidth="1.5" />
            <line x1="100" y1="0" x2="100" y2="128" stroke="#edebe6" strokeWidth="1.5" />
            <line x1="240" y1="0" x2="240" y2="128" stroke="#edebe6" strokeWidth="1.5" />
            <line x1="340" y1="0" x2="340" y2="128" stroke="#edebe6" strokeWidth="1.5" />
            {/* Transit Route Path */}
            <path
              d="M 28 88 Q 80 32 150 62 T 260 48 T 372 75"
              fill="none"
              stroke="url(#dutyTransitGrad)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Stops */}
            <circle cx="28" cy="88" r="5" fill="#1e261f" stroke="#ffffff" strokeWidth="2" />
            <circle cx="150" cy="62" r="4.5" fill="#2e6856" stroke="#ffffff" strokeWidth="2" />
            <circle cx="260" cy="48" r="4.5" fill="#2e6856" stroke="#ffffff" strokeWidth="2" />
            <circle cx="372" cy="75" r="5.5" fill="#1e261f" stroke="#ffffff" strokeWidth="2" />
            {/* Pulsing Active Bus Node */}
            <circle cx="150" cy="62" r="10" fill="#2e6856" opacity="0.3">
              <animate attributeName="r" values="6;13;6" dur="2.2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>

        {/* Assign Attendant Selection Section */}
        <section className="duty-detail-card" style={{ gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#191918', margin: 0 }}>
                Assign Attendant
              </h3>
              <p style={{ fontSize: '11.5px', color: '#787670', margin: '2px 0 0' }}>
                Select certified staff member for today's shifts
              </p>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#111111',
                background: '#EFEFEB',
                padding: '4px 10px',
                borderRadius: '9999px',
                border: '1px solid rgba(17,17,17,0.06)',
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              {availableCandidatesCount} Available
            </span>
          </div>

          {/* Candidate Search Bar */}
          <div className="duty-search-input-box">
            <Search size={14} color="#787670" />
            <input
              type="text"
              value={attendantSearchQuery}
              onChange={(e) => setAttendantSearchQuery(e.target.value)}
              placeholder="Search attendants..."
            />
            {attendantSearchQuery && (
              <button
                type="button"
                onClick={() => setAttendantSearchQuery('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '12px' }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Candidate Radio List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {attendantCandidates.map((cand) => {
              const isSelected = candidateStaffId === cand.id;
              const isCurrentOnThisBus = cand.name === currentDutyBus.assignedTeacher;
              const isOnLeave = cand.status === 'ON_LEAVE';

              return (
                <div
                  key={cand.id}
                  className={`duty-attendant-item ${isSelected ? 'is-selected' : ''} ${isOnLeave ? 'is-disabled' : ''}`}
                  onClick={() => {
                    if (!isOnLeave) {
                      setCandidateStaffId(cand.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className={`duty-radio-indicator ${isSelected ? 'is-selected' : ''}`}>
                      {isSelected && <Check size={12} strokeWidth={3.5} />}
                    </div>

                    <div
                      className={`duty-candidate-avatar ${
                        isOnLeave ? 'on-leave' : cand.status === 'ON_DUTY' ? 'on-duty' : ''
                      }`}
                    >
                      {getInitials(cand.name)}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ fontSize: '13.5px', color: '#191918', fontWeight: 600 }}>
                          {cand.name}
                        </strong>
                        {isCurrentOnThisBus && (
                          <span
                            style={{
                              fontSize: '10px',
                              background: '#edf6f2',
                              color: '#2e6856',
                              border: '1px solid #c6e7d9',
                              padding: '1px 6px',
                              borderRadius: '6px',
                              fontWeight: 600
                            }}
                          >
                            Current
                          </span>
                        )}
                      </div>
                      <span
                        style={{
                          fontSize: '11px',
                          color: '#787670',
                          display: 'flex',
                          alignItems: 'center',
                          marginTop: '1px'
                        }}
                      >
                        {isOnLeave ? (
                          <>
                            <span className="duty-status-dot on-leave" /> On Leave • {cand.shift}
                          </>
                        ) : cand.status === 'ON_DUTY' ? (
                          <>
                            <span className="duty-status-dot on-duty" /> On Duty • {cand.assignedBusNumber || 'Route Duty'}
                          </>
                        ) : (
                          <>
                            <span className="duty-status-dot available" /> Available Standby
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#787670' }}>
                      ★ {cand.rating || '4.9'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky CTA Button */}
          <button
            type="button"
            className="duty-assign-cta-btn"
            disabled={
              !selectedCandidate ||
              selectedCandidate.status === 'ON_LEAVE' ||
              selectedCandidate.name === currentDutyBus.assignedTeacher
            }
            onClick={() => {
              if (selectedCandidate) {
                reassignBusStaff(currentDutyBus.id, selectedCandidate);
                setFeedback(`Assigned ${selectedCandidate.name} to ${currentDutyBus.busNumber}!`);
              }
            }}
          >
            <UserCheck size={16} />
            <span>
              {selectedCandidate && selectedCandidate.name === currentDutyBus.assignedTeacher
                ? `${selectedCandidate.name} is Already Assigned`
                : `Assign to ${currentDutyBus.busNumber}`}
            </span>
          </button>
        </section>
      </div>
    );
  }

  // =========================================================================
  // OVERVIEW LIST VIEW (Screen 1): Duty Assignment Dashboard
  // =========================================================================
  return (
    <div className="mockup-page-container role-admin admin-subpage-container">
      <nav className="tally-subnav" aria-label="Duty navigation">
        <button
          type="button"
          onClick={() => onNavigate && onNavigate('overview')}
          className="tally-circle-btn"
          aria-label="Back to home"
        >
          <ArrowLeft size={17} />
        </button>
        <span className="tally-subnav-title">Duty plan</span>
        <button
          type="button"
          onClick={exportDutySchedule}
          className="tally-circle-btn"
          title="Export duty schedule CSV"
          aria-label="Export duty schedule CSV"
        >
          <Download size={16} />
        </button>
      </nav>

      <div className="tally-split-headline">
        <h1>Duty</h1>
        <span className="tally-h1-muted">assignment.</span>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          style={{
            background: '#edf6f2',
            color: '#2e6856',
            borderRadius: '8px',
            padding: '10px 14px',
            fontSize: '13px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            border: '1px solid #c6e7d9'
          }}
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback('')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, color: '#2e6856' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Segmented Filter & Search Button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <SegmentedPillControl
            value={dutyFilter}
            onChange={setDutyFilter}
            options={[
              { value: 'ALL', label: 'All', badge: fleet.length },
              { value: 'UNASSIGNED', label: 'Open', badge: unassignedBusesCount },
              { value: 'ASSIGNED', label: 'Set', badge: assignedBusesCount }
            ]}
          />
        </div>

        <button
          type="button"
          onClick={() => setDutySearchOpen(!dutySearchOpen)}
          className="tally-circle-btn"
          title="Search routes or staff"
          aria-label="Toggle search input"
        >
          <Search size={16} />
        </button>
      </div>

      {/* Toggleable Inline Search Bar */}
      {dutySearchOpen && (
        <div className="duty-search-input-box">
          <Search size={14} color="#787670" />
          <input
            type="text"
            value={dutySearchQuery}
            onChange={(e) => setDutySearchQuery(e.target.value)}
            placeholder="Search routes, buses, or crew..."
            autoFocus
          />
          {dutySearchQuery && (
            <button
              type="button"
              onClick={() => setDutySearchQuery('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '13px' }}
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* Bus Duty Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {dutyFilteredFleet.map((b) => {
          const statusInfo = getDutyStatus(b);
          const isUnassigned = !b.assignedTeacher || b.assignedTeacher === 'Not Assigned';

          return (
            <div
              key={b.id}
              className="duty-bus-card"
              onClick={() => openDutyDetail(b)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  openDutyDetail(b);
                }
              }}
            >
              {/* Card Top Row: Clean Obsidian Bus Icon + Bus info + Status Badge + Chevron */}
              <div className="duty-bus-top-row">
                <div className="tally-row-icon dark" style={{ width: '46px', height: '46px', borderRadius: '14px' }}>
                  <Bus size={20} color={isUnassigned ? '#FF4D1A' : '#FFFFFF'} />
                </div>

                <div className="duty-bus-meta">
                  <div className="duty-bus-title-line">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h3 className="duty-bus-number">{b.busNumber}</h3>
                      <span className={`duty-status-badge ${statusInfo.type}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                    <ChevronRight size={16} color="#787670" />
                  </div>

                  <p className="duty-bus-route-sub" title={b.routeName}>
                    {b.routeName}
                  </p>
                </div>
              </div>

              {/* Card Bottom Split Row: Driver and Attendant Details */}
              <div className="duty-crew-split-row">
                {/* Driver Column */}
                <div className="duty-crew-col">
                  <div className="duty-avatar-circle">
                    {getInitials(b.driverName)}
                  </div>
                  <div className="duty-crew-text">
                    <span className="duty-crew-label">Driver</span>
                    <span className="duty-crew-name" title={b.driverName}>
                      {b.driverName}
                    </span>
                    <span className="duty-crew-sub">
                      <ShieldCheck size={11} color="#2e6856" /> Verified
                    </span>
                  </div>
                </div>

                {/* Attendant Column */}
                <div className="duty-crew-col">
                  <div className={`duty-avatar-circle ${isUnassigned ? 'unassigned' : ''}`}>
                    {isUnassigned ? '-' : getInitials(b.assignedTeacher)}
                  </div>
                  <div className="duty-crew-text">
                    <span className="duty-crew-label">Attendant</span>
                    <span
                      className="duty-crew-name"
                      style={isUnassigned ? { color: '#dc2626' } : {}}
                      title={b.assignedTeacher || 'Not Assigned'}
                    >
                      {b.assignedTeacher || 'Not Assigned'}
                    </span>
                    <span className={`duty-crew-sub ${isUnassigned ? 'unassigned' : ''}`}>
                      {isUnassigned ? (
                        'Tap to assign'
                      ) : (
                        <>
                          <span className="duty-status-dot available" /> On Duty
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {dutyFilteredFleet.length === 0 && (
          <div
            style={{
              padding: '32px 20px',
              textAlign: 'center',
              borderRadius: '12px',
              background: '#ffffff',
              border: '1px solid #edebe6',
              color: '#787670'
            }}
          >
            <Bus size={32} color="#787670" style={{ margin: '0 auto 10px', display: 'block' }} />
            <strong style={{ fontSize: '14px', color: '#191918', display: 'block' }}>
              No bus routes found
            </strong>
            <p style={{ fontSize: '12px', margin: '4px 0 0' }}>
              Try adjusting your filter or search query.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
