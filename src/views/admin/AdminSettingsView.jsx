import React, { useState } from 'react';
import {
  Phone,
  Download,
  ArrowLeft,
  CheckCircle2,
  X
} from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';
import { SegmentedPillControl, TallySwitch } from '../../components/common/TallyPrimitives';

export default function AdminSettingsView({ onNavigate }) {
  const { activeShift, toggleShift, school, fleetMeta } = useFleet();

  const [speedLimit] = useState(40);
  const [geofenceAlert, setGeofenceAlert] = useState(true);
  const [feedback, setFeedback] = useState('');

  const exportSystemLog = () => {
    const rows = [
      ['Timestamp', 'Bus', 'Route', 'Driver', 'Attendant', 'Speed (km/h)', 'Status', 'RTK Satellites'],
      ...fleetMeta.map((b) => [
        new Date().toISOString(),
        b.busNumber,
        b.routeName,
        b.driverName,
        b.assignedTeacher,
        b.currentSpeed ?? '—',
        b.status,
        12
      ])
    ];
    const csv = rows.map((r) => r.map((val) => `"${String(val).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'buswink-telematics-audit-log.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback('Telematics audit log exported');
  };

  return (
    <div className="mockup-page-container role-admin">
      <nav className="tally-subnav" aria-label="Configuration navigation">
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="tally-circle-btn"
          aria-label="Back to home"
        >
          <ArrowLeft size={17} />
        </button>
        <span className="tally-subnav-title">Configuration</span>
        <button
          type="button"
          onClick={exportSystemLog}
          className="tally-circle-btn"
          title="Export audit log"
          aria-label="Export audit log"
        >
          <Download size={16} />
        </button>
      </nav>

      <div className="tally-split-headline">
        <h1>Transport</h1>
        <span className="tally-h1-muted">configuration.</span>
      </div>

      {feedback && (
        <div className="tally-card-compact" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', background: '#111111', color: '#FFFFFF' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 600 }}>
            <CheckCircle2 size={15} color="#FF4D1A" />
            {feedback}
          </span>
          <button type="button" onClick={() => setFeedback('')} style={{ background: 'none', border: 'none', color: '#9A9A96', cursor: 'pointer' }} aria-label="Dismiss notice">
            <X size={15} />
          </button>
        </div>
      )}

      {/* 1. Authority Profile */}
      <section className="tally-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div className="tally-avatar" style={{ width: '48px', height: '48px', fontSize: '15px' }}>AD</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '15.5px', color: '#111111', fontWeight: 700 }}>Col. R. S. Rathore (Retd.)</strong>
              <span className="tally-light-badge" style={{ fontSize: '10.5px' }}>Verified chief</span>
            </div>
            <p style={{ fontSize: '12px', color: '#8E8E8A', margin: '3px 0 0' }}>
              {school?.name || 'DPS Dwarka'} · ID: DPS-ADM-2026-9901
            </p>
          </div>
        </div>

        <div
          style={{
            paddingTop: '12px',
            borderTop: '1px solid rgba(17,17,17,0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
            color: '#111111',
            flexWrap: 'wrap',
            gap: '6px'
          }}
        >
          <span className="tabular-nums">Direct: <strong>+91 11 2808 4444</strong></span>
          <span style={{ color: '#8E8E8A' }}>transport@dpsdwarka.edu.in</span>
        </div>
      </section>

      {/* 2. Active Shift Scheduler */}
      <section className="tally-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <strong style={{ fontSize: '15px', color: '#111111', fontWeight: 700 }}>Active shift schedule</strong>
            <p style={{ fontSize: '12px', color: '#8E8E8A', margin: '2px 0 0' }}>Switch operations timeline for dispatch</p>
          </div>
          <span className="tally-light-badge tabular-nums">
            {activeShift === 'morning' ? 'AM-09' : 'PM-02'}
          </span>
        </div>

        <SegmentedPillControl
          value={activeShift}
          onChange={(next) => {
            if (next !== activeShift) {
              toggleShift();
              setFeedback(next === 'morning' ? 'Switched to Morning Shift (AM-09)' : 'Switched to Afternoon Shift (PM-02)');
            }
          }}
          options={[
            { value: 'morning', label: 'Morning · 07:00' },
            { value: 'afternoon', label: 'Afternoon · 01:30' }
          ]}
        />
      </section>

      {/* 3. Fleet Safety & Governance */}
      <section className="tally-card">
        <div>
          <strong style={{ fontSize: '15px', color: '#111111', fontWeight: 700 }}>Safety governance</strong>
          <p style={{ fontSize: '12px', color: '#8E8E8A', margin: '2px 0 0' }}>Automated sensor triggers & thresholds</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div className="tally-card-compact" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF' }}>
            <div>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#111111' }}>Speed governor ceiling</span>
              <p style={{ fontSize: '11.5px', color: '#8E8E8A', margin: '2px 0 0' }}>Alert driver & transport desk</p>
            </div>
            <span className="tally-light-badge tabular-nums">{speedLimit} km/h</span>
          </div>

          <div className="tally-card-compact" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF' }}>
            <div>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#111111' }}>Stop dwell countdown</span>
              <p style={{ fontSize: '11.5px', color: '#8E8E8A', margin: '2px 0 0' }}>Tardy wait timer at pupil stops</p>
            </div>
            <span className="tally-light-badge tabular-nums">2:00 min</span>
          </div>

          <div className="tally-bento-mini-dark" style={{ padding: '13px 16px' }}>
            <div>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#FFFFFF' }}>Route geofence corridor</span>
              <p style={{ fontSize: '11.5px', color: '#9A9A96', margin: '2px 0 0' }}>Warn if vehicle strays &gt;300m</p>
            </div>
            <TallySwitch
              checked={geofenceAlert}
              onChange={() => setGeofenceAlert((v) => !v)}
              label="Toggle route geofence corridor warning"
            />
          </div>
        </div>
      </section>

      {/* 4. Emergency Hotlines */}
      <section className="tally-card">
        <div>
          <strong style={{ fontSize: '15px', color: '#111111', fontWeight: 700 }}>Emergency hotlines</strong>
          <p style={{ fontSize: '12px', color: '#8E8E8A', margin: '2px 0 0' }}>Direct escalation lines</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { name: 'Delhi Traffic Police Control', sub: 'Help Line 1095', tel: '1095', danger: false },
            { name: 'Police Emergency PCR', sub: 'National Emergency 112', tel: '112', danger: true },
            { name: 'Dwarka Trauma Centre', sub: 'Emergency 011-2803-1000', tel: '01128031000', danger: false }
          ].map((line) => (
            <a
              key={line.tel}
              href={`tel:${line.tel}`}
              className="tally-row-card"
              style={{ background: '#FFFFFF' }}
            >
              <div>
                <strong style={{ fontSize: '13px', color: '#111111', display: 'block' }}>{line.name}</strong>
                <span className="tabular-nums" style={{ fontSize: '11.5px', color: '#8E8E8A' }}>{line.sub}</span>
              </div>
              <span
                className="tally-circle-btn"
                style={{
                  width: '34px',
                  height: '34px',
                  background: line.danger ? '#FEF2F2' : '#EFEFEB',
                  color: line.danger ? '#DC2626' : '#111111'
                }}
              >
                <Phone size={14} />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 5. Export Master Audit Log */}
      <button type="button" onClick={exportSystemLog} className="tally-btn-primary" style={{ width: '100%' }}>
        <Download size={16} />
        <span>Export telematics audit log</span>
      </button>
    </div>
  );
}
