import React, { useState } from 'react';
import { useTelemetry } from '../../contexts/FleetContext';
import LiveMap from '../../components/map/LiveMap';
import { Bus, Phone, AlertTriangle } from 'lucide-react';
import { SegmentedPillControl } from '../../components/common/TallyPrimitives';

export default function AdminFleetRadar() {
  const { fleet, breakdownActive, reassignToRescueBus } = useTelemetry();
  const [clusterFilter, setClusterFilter] = useState('ALL');
  const [selectedBusId, setSelectedBusId] = useState('bus-04');
  const [feedback, setFeedback] = useState('');

  const selectedBus = fleet.find((b) => b.id === selectedBusId) || fleet[0];
  const ongoingBuses = fleet.filter((b) => b.status === 'LIVE');
  const delayedBuses = fleet.filter((b) => b.status === 'TRAFFIC_DELAY' || b.status === 'BREAKDOWN');
  const completedBuses = fleet.filter((b) => b.status === 'COMPLETED' || b.status === 'SCHEDULED');

  const filteredFleet = fleet.filter((item) => {
    if (clusterFilter === 'ONGOING') return item.status === 'LIVE';
    if (clusterFilter === 'DELAYED') return item.status === 'TRAFFIC_DELAY' || item.status === 'BREAKDOWN';
    if (clusterFilter === 'COMPLETED') return item.status === 'COMPLETED' || item.status === 'SCHEDULED';
    return true;
  });

  return (
    <div className="clay-main-container admin-track-screen">
      <section className="admin-fullscreen-map-hero">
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

        <LiveMap
          height="100%"
          showAllFleet={true}
          focusedBusId={selectedBusId}
          onSelectBus={(id) => setSelectedBusId(id)}
        />

        <div className="admin-map-floating-bottom-hud">
          <div className="admin-hud-sat-status" style={{ background: 'rgba(30, 38, 31, 0.95)', color: '#ffffff' }}>
            <Bus size={13} color="#ffffff" />
            <span>Fleet Radar • {fleet.length} Vehicles</span>
          </div>
        </div>
      </section>

      <div className="admin-track-scroll-content">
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
