import React, { useState } from 'react';
import { useFleet } from '../../contexts/FleetContext';
import {
  Bus,
  Search,
  ArrowLeft,
  Download,
  Phone,
  Check,
  MapPin,
  ChevronRight,
  ShieldCheck,
  UserCheck,
  MoreHorizontal,
  ExternalLink
} from 'lucide-react';
import { SegmentedPillControl } from '../../components/common/TallyPrimitives';

const getInitials = (name) => {
  if (!name || name === 'Not Assigned') return '-';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const getDutyStatus = (bus) => {
  const isAssigned = bus.assignedTeacher && bus.assignedTeacher !== 'Not Assigned';
  if (!isAssigned) return { label: 'Unassigned', type: 'unassigned' };
  if (bus.status === 'LIVE') return { label: 'Ready', type: 'ready' };
  return { label: 'Assigned', type: 'assigned' };
};

export default function AdminDutyView({ onNavigate }) {
  const { staff, reassignBusStaff, fleetMeta: fleet } = useFleet();
  const [feedback, setFeedback] = useState('');
  const [dutyFilter, setDutyFilter] = useState('ALL');
  const [selectedDutyBusId, setSelectedDutyBusId] = useState(null);
  const [dutySearchQuery, setDutySearchQuery] = useState('');
  const [dutySearchOpen, setDutySearchOpen] = useState(false);
  const [attendantSearchQuery, setAttendantSearchQuery] = useState('');
  const [candidateStaffId, setCandidateStaffId] = useState('');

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
    link.download = 'buswink-bus-duty-assignments.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback('Bus duty deployment roster downloaded');
  };

  const currentDutyBus = selectedDutyBusId ? fleet.find((b) => b.id === selectedDutyBusId) : null;

  const openDutyDetail = (bus) => {
    setSelectedDutyBusId(bus.id);
    const existingStaff = staff.find((s) => s.name === bus.assignedTeacher);
    if (existingStaff) {
      setCandidateStaffId(existingStaff.id);
    } else {
      const firstAvail = staff.find((s) => s.role === 'ATTENDANT' && s.status === 'AVAILABLE_SUBSTITUTE');
      setCandidateStaffId(firstAvail ? firstAvail.id : '');
    }
    setAttendantSearchQuery('');
  };

  const unassignedBusesCount = fleet.filter((b) => !b.assignedTeacher || b.assignedTeacher === 'Not Assigned').length;
  const assignedBusesCount = fleet.filter((b) => b.assignedTeacher && b.assignedTeacher !== 'Not Assigned').length;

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

  const attendantCandidates = staff.filter((s) => {
    if (s.role !== 'ATTENDANT') return false;
    if (!attendantSearchQuery.trim()) return true;
    const q = attendantSearchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q) || (s.phone && s.phone.includes(q));
  });

  const selectedCandidate = staff.find((s) => s.id === candidateStaffId);
  const availableCandidatesCount = staff.filter((s) => s.role === 'ATTENDANT' && s.status === 'AVAILABLE_SUBSTITUTE').length;

  if (currentDutyBus) {
    const statusInfo = getDutyStatus(currentDutyBus);
    const isUnassigned = !currentDutyBus.assignedTeacher || currentDutyBus.assignedTeacher === 'Not Assigned';

    return (
      <div className="mockup-page-container role-admin admin-subpage-container">
        <nav className="tally-subnav" aria-label="Bus duty navigation">
          <button type="button" onClick={() => setSelectedDutyBusId(null)} className="tally-circle-btn" aria-label="Back to duty list">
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

        {feedback && (
          <div style={{ background: '#edf6f2', color: '#2e6856', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #c6e7d9' }}>
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback('')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, color: '#2e6856' }}>✕</button>
          </div>
        )}

        <section className="duty-detail-card">
          <div className="duty-bus-top-row">
            <div className="tally-row-icon dark" style={{ width: '48px', height: '48px', borderRadius: '14px' }}>
              <Bus size={22} color="#FF4D1A" />
            </div>
            <div className="duty-bus-meta">
              <div className="duty-bus-title-line">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h2 style={{ fontSize: '16.5px', fontWeight: 600, color: '#191918', margin: 0 }}>{currentDutyBus.busNumber}</h2>
                  <span className={`duty-status-badge ${statusInfo.type}`}>{statusInfo.label}</span>
                </div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#787670' }}>{currentDutyBus.plate}</span>
              </div>
              <p className="duty-bus-route-sub" style={{ fontSize: '12px' }}>{currentDutyBus.routeName}</p>
            </div>
          </div>
        </section>

        <div className="duty-crew-cards-grid">
          <div className="duty-crew-tile">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="duty-avatar-circle" style={{ width: '32px', height: '32px', fontSize: '11px' }}>
                {getInitials(currentDutyBus.driverName)}
              </div>
              <a href={`tel:${currentDutyBus.driverPhone || '+919810122334'}`} style={{ color: '#191918', display: 'flex', alignItems: 'center', padding: '4px' }} title="Call Driver">
                <Phone size={13} />
              </a>
            </div>
            <span className="duty-crew-label" style={{ marginTop: '4px' }}>Driver</span>
            <strong style={{ fontSize: '13px', color: '#191918', fontWeight: 600 }}>{currentDutyBus.driverName}</strong>
            <span style={{ fontSize: '10.5px', color: '#2e6856', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={11} /> Verified Driver
            </span>
          </div>

          <div
            className="duty-crew-tile"
            style={isUnassigned ? { borderColor: '#fecaca', background: '#fff5f5' } : { borderColor: '#edebe6', background: '#ffffff' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className={`duty-avatar-circle ${isUnassigned ? 'unassigned' : ''}`} style={{ width: '32px', height: '32px', fontSize: '11px' }}>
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

        <div className="duty-map-preview-card">
          <div className="duty-map-overlay-pill">
            <MapPin size={12} color="#191918" />
            <span>12 Stops</span>
          </div>
          <button type="button" onClick={() => onNavigate && onNavigate('fleet')} className="duty-map-popout-btn" title="Open full fleet live map">
            <ExternalLink size={13} />
          </button>
          <svg viewBox="0 0 400 128" preserveAspectRatio="none" style={{ width: '100%', height: '100%', display: 'block' }}>
            <defs>
              <linearGradient id="dutyTransitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e261f" />
                <stop offset="50%" stopColor="#2e6856" />
                <stop offset="100%" stopColor="#437d6a" />
              </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="#f8f7f5" />
            <line x1="0" y1="35" x2="400" y2="35" stroke="#edebe6" strokeWidth="1.5" />
            <line x1="0" y1="88" x2="400" y2="88" stroke="#edebe6" strokeWidth="1.5" />
            <line x1="100" y1="0" x2="100" y2="128" stroke="#edebe6" strokeWidth="1.5" />
            <line x1="240" y1="0" x2="240" y2="128" stroke="#edebe6" strokeWidth="1.5" />
            <line x1="340" y1="0" x2="340" y2="128" stroke="#edebe6" strokeWidth="1.5" />
            <path d="M 28 88 Q 80 32 150 62 T 260 48 T 372 75" fill="none" stroke="url(#dutyTransitGrad)" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="28" cy="88" r="5" fill="#1e261f" stroke="#ffffff" strokeWidth="2" />
            <circle cx="150" cy="62" r="4.5" fill="#2e6856" stroke="#ffffff" strokeWidth="2" />
            <circle cx="260" cy="48" r="4.5" fill="#2e6856" stroke="#ffffff" strokeWidth="2" />
            <circle cx="372" cy="75" r="5.5" fill="#1e261f" stroke="#ffffff" strokeWidth="2" />
            <circle cx="150" cy="62" r="10" fill="#2e6856" opacity="0.3">
              <animate attributeName="r" values="6;13;6" dur="2.2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>

        <section className="duty-detail-card" style={{ gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#191918', margin: 0 }}>Assign Attendant</h3>
              <p style={{ fontSize: '11.5px', color: '#787670', margin: '2px 0 0' }}>Select certified staff member for today's shifts</p>
            </div>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#111111', background: '#EFEFEB', padding: '4px 10px', borderRadius: '9999px', border: '1px solid rgba(17,17,17,0.06)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', flexShrink: 0 }}>
              {availableCandidatesCount} Available
            </span>
          </div>

          <div className="duty-search-input-box">
            <Search size={14} color="#787670" />
            <input type="text" value={attendantSearchQuery} onChange={(e) => setAttendantSearchQuery(e.target.value)} placeholder="Search attendants..." />
            {attendantSearchQuery && (
              <button type="button" onClick={() => setAttendantSearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '12px' }}>✕</button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {attendantCandidates.map((cand) => {
              const isSelected = candidateStaffId === cand.id;
              const isCurrentOnThisBus = cand.name === currentDutyBus.assignedTeacher;
              const isOnLeave = cand.status === 'ON_LEAVE';

              return (
                <div
                  key={cand.id}
                  className={`duty-attendant-item ${isSelected ? 'is-selected' : ''} ${isOnLeave ? 'is-disabled' : ''}`}
                  onClick={() => { if (!isOnLeave) setCandidateStaffId(cand.id); }}
                  role="button"
                  tabIndex={0}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className={`duty-radio-indicator ${isSelected ? 'is-selected' : ''}`}>
                      {isSelected && <Check size={12} strokeWidth={3.5} />}
                    </div>
                    <div className={`duty-candidate-avatar ${isOnLeave ? 'on-leave' : cand.status === 'ON_DUTY' ? 'on-duty' : ''}`}>
                      {getInitials(cand.name)}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ fontSize: '13.5px', color: '#191918', fontWeight: 600 }}>{cand.name}</strong>
                        {isCurrentOnThisBus && (
                          <span style={{ fontSize: '10px', background: '#edf6f2', color: '#2e6856', border: '1px solid #c6e7d9', padding: '1px 6px', borderRadius: '6px', fontWeight: 600 }}>
                            Current
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '11px', color: '#787670', display: 'flex', alignItems: 'center', marginTop: '1px' }}>
                        {isOnLeave ? (
                          <><span className="duty-status-dot on-leave" /> On Leave • {cand.shift}</>
                        ) : cand.status === 'ON_DUTY' ? (
                          <><span className="duty-status-dot on-duty" /> On Duty • {cand.assignedBusNumber || 'Route Duty'}</>
                        ) : (
                          <><span className="duty-status-dot available" /> Available Standby</>
                        )}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#787670' }}>★ {cand.rating || '4.9'}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="duty-assign-cta-btn"
            disabled={!selectedCandidate || selectedCandidate.status === 'ON_LEAVE' || selectedCandidate.name === currentDutyBus.assignedTeacher}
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

  return (
    <div className="mockup-page-container role-admin admin-subpage-container">
      <nav className="tally-subnav" aria-label="Duty navigation">
        <button type="button" onClick={() => onNavigate && onNavigate('overview')} className="tally-circle-btn" aria-label="Back to home">
          <ArrowLeft size={17} />
        </button>
        <span className="tally-subnav-title">Duty plan</span>
        <button type="button" onClick={exportDutySchedule} className="tally-circle-btn" title="Export duty schedule CSV" aria-label="Export duty schedule CSV">
          <Download size={16} />
        </button>
      </nav>

      <div className="tally-split-headline">
        <h1>Duty</h1>
        <span className="tally-h1-muted">assignment.</span>
      </div>

      {feedback && (
        <div style={{ background: '#edf6f2', color: '#2e6856', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #c6e7d9' }}>
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, color: '#2e6856' }}>✕</button>
        </div>
      )}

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
        <button type="button" onClick={() => setDutySearchOpen(!dutySearchOpen)} className="tally-circle-btn" title="Search routes or staff" aria-label="Toggle search input">
          <Search size={16} />
        </button>
      </div>

      {dutySearchOpen && (
        <div className="duty-search-input-box">
          <Search size={14} color="#787670" />
          <input type="text" value={dutySearchQuery} onChange={(e) => setDutySearchQuery(e.target.value)} placeholder="Search routes, buses, or crew..." autoFocus />
          {dutySearchQuery && (
            <button type="button" onClick={() => setDutySearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '13px' }}>✕</button>
          )}
        </div>
      )}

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
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openDutyDetail(b); }}
            >
              <div className="duty-bus-top-row">
                <div className="tally-row-icon dark" style={{ width: '46px', height: '46px', borderRadius: '14px' }}>
                  <Bus size={20} color={isUnassigned ? '#FF4D1A' : '#FFFFFF'} />
                </div>
                <div className="duty-bus-meta">
                  <div className="duty-bus-title-line">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h3 className="duty-bus-number">{b.busNumber}</h3>
                      <span className={`duty-status-badge ${statusInfo.type}`}>{statusInfo.label}</span>
                    </div>
                    <ChevronRight size={16} color="#787670" />
                  </div>
                  <p className="duty-bus-route-sub" title={b.routeName}>{b.routeName}</p>
                </div>
              </div>

              <div className="duty-crew-split-row">
                <div className="duty-crew-col">
                  <div className="duty-avatar-circle">{getInitials(b.driverName)}</div>
                  <div className="duty-crew-text">
                    <span className="duty-crew-label">Driver</span>
                    <span className="duty-crew-name" title={b.driverName}>{b.driverName}</span>
                    <span className="duty-crew-sub"><ShieldCheck size={11} color="#2e6856" /> Verified</span>
                  </div>
                </div>

                <div className="duty-crew-col">
                  <div className={`duty-avatar-circle ${isUnassigned ? 'unassigned' : ''}`}>
                    {isUnassigned ? '-' : getInitials(b.assignedTeacher)}
                  </div>
                  <div className="duty-crew-text">
                    <span className="duty-crew-label">Attendant</span>
                    <span className="duty-crew-name" style={isUnassigned ? { color: '#dc2626' } : {}} title={b.assignedTeacher || 'Not Assigned'}>
                      {b.assignedTeacher || 'Not Assigned'}
                    </span>
                    <span className={`duty-crew-sub ${isUnassigned ? 'unassigned' : ''}`}>
                      {isUnassigned ? 'Tap to assign' : (<><span className="duty-status-dot available" /> On Duty</>)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {dutyFilteredFleet.length === 0 && (
          <div style={{ padding: '32px 20px', textAlign: 'center', borderRadius: '12px', background: '#ffffff', border: '1px solid #edebe6', color: '#787670' }}>
            <Bus size={32} color="#787670" style={{ margin: '0 auto 10px', display: 'block' }} />
            <strong style={{ fontSize: '14px', color: '#191918', display: 'block' }}>No bus routes found</strong>
            <p style={{ fontSize: '12px', margin: '4px 0 0' }}>Try adjusting your filter or search query.</p>
          </div>
        )}
      </div>
    </div>
  );
}
