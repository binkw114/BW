import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFleet } from '../../contexts/FleetContext';
import { Bus, Search, ArrowLeft, Download, Upload, Phone, ChevronDown } from 'lucide-react';
import { parseRosterCsv, escapeCsvCell } from '../../services/csvImport';

export default function AdminStudentDirectory({ onNavigate }) {
  const { students: allStudents, fleetMeta: fleet, school, activeSchoolId, importStudents } = useFleet();
  const students = useMemo(
    () => allStudents.filter((s) => !s.schoolId || s.schoolId === activeSchoolId),
    [allStudents, activeSchoolId]
  );
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState('');
  const [selectedRouteFilter, setSelectedRouteFilter] = useState('ALL');
  const csvInputRef = useRef(null);
  const [expandedRoutes, setExpandedRoutes] = useState({
    'bus-04': true,
    'bus-12': true,
    'bus-07': false,
    'bus-18': false
  });

  useEffect(() => {
    if (query.trim()) {
      const allOpen = {};
      fleet.forEach((b) => { allOpen[b.id] = true; });
      setExpandedRoutes(allOpen);
    }
  }, [query, fleet]);

  const toggleRoute = (busId) => setExpandedRoutes((prev) => ({ ...prev, [busId]: !prev[busId] }));
  const toggleAllRoutes = (expand) => {
    const next = {};
    fleet.forEach((b) => { next[b.id] = expand; });
    setExpandedRoutes(next);
  };

  const studentsByRoute = useMemo(() => {
    const grouped = {};
    fleet.forEach((b) => { grouped[b.id] = { bus: b, students: [] }; });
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
    const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `buswink-${school?.name?.toLowerCase().replace(/\s+/g, '-') || 'dps-dwarka'}-master-roster.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback('Route-wise student roster downloaded');
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { students: parsed, errors } = parseRosterCsv(text, activeSchoolId);
      if (!parsed.length) {
        setFeedback(errors[0] || 'No valid students found in CSV.');
      } else {
        const res = await importStudents(parsed);
        setFeedback(
          `Imported ${res.count} students from CSV${errors.length ? ` (${errors.length} rows skipped)` : ''}.`
        );
      }
    } catch {
      setFeedback('Could not read CSV file.');
    }
    e.target.value = '';
  };

  const normalized = query.toLowerCase();
  const routeKeys = Object.keys(studentsByRoute);
  const visibleRouteKeys = selectedRouteFilter === 'ALL' ? routeKeys : routeKeys.filter((k) => k === selectedRouteFilter);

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
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <input ref={csvInputRef} type="file" accept=".csv,text/csv" onChange={handleCsvUpload} style={{ display: 'none' }} />
          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            className="tally-circle-btn"
            title="Import students from CSV"
            aria-label="Import students from CSV"
          >
            <Upload size={16} />
          </button>
          <button
            type="button"
            onClick={exportRoster}
            className="tally-circle-btn"
            title="Export student roster CSV"
            aria-label="Export student roster CSV"
          >
            <Download size={16} />
          </button>
        </div>
      </nav>

      <div className="tally-split-headline">
        <h1>Student</h1>
        <span className="tally-h1-muted">directory ({students.length}).</span>
      </div>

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
          <button type="button" className="accordion-batch-btn" onClick={() => toggleAllRoutes(true)} title="Expand all route sections">
            Expand
          </button>
          <span style={{ color: '#94a3b8', fontSize: '11px', alignSelf: 'center' }}>•</span>
          <button type="button" className="accordion-batch-btn" onClick={() => toggleAllRoutes(false)} title="Collapse all route sections">
            Collapse
          </button>
        </div>
      </div>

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
            <section key={busId} className="admin-card-unified">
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
                        <div key={stu.id} className="admin-subrow">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div className="admin-student-avatar">{initials}</div>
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
                                        : stu.status === 'PENDING' || stu.status === 'NOT_BOARDED'
                                        ? '#fef9ee'
                                        : '#fee2e2',
                                    color:
                                      stu.status === 'BOARDED'
                                        ? '#2e6856'
                                        : stu.status === 'PENDING' || stu.status === 'NOT_BOARDED'
                                        ? '#b45309'
                                        : '#991b1b',
                                    border:
                                      stu.status === 'BOARDED'
                                        ? '1px solid #c6e7d9'
                                        : stu.status === 'PENDING' || stu.status === 'NOT_BOARDED'
                                        ? '1px solid #fde68a'
                                        : '1px solid #fecaca'
                                  }}
                                >
                                  {stu.status === 'BOARDED'
                                    ? `Boarded ${stu.boardedAt || ''}`
                                    : stu.status === 'PENDING' || stu.status === 'NOT_BOARDED'
                                    ? 'Pending'
                                    : 'Absent'}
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
