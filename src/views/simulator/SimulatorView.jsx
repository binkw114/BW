import React, { useState } from 'react';
import { useFleet, useTelemetry } from '../../contexts/FleetContext';
import LiveMap from '../../components/map/LiveMap';
import {
  Play,
  Pause,
  RotateCcw,
  ShieldAlert,
  LifeBuoy,
  Send,
  Phone,
  Clock,
  Car,
  CheckCircle2,
  Navigation,
  Gauge
} from 'lucide-react';
import { Modal } from '../../components/common/WorkspaceUI';

export default function SimulatorView() {
  const {
    students,
    resetDemoData
  } = useFleet();
  const {
    fleet,
    isSimulating,
    setIsSimulating,
    simulationSpeed,
    setSimulationSpeed,
    trafficJamActive,
    toggleTrafficJam,
    breakdownActive,
    triggerBreakdownSOS,
    rescueBusAssigned,
    reassignToRescueBus
  } = useTelemetry();

  const [resetOpen, setResetOpen] = useState(false);
  const [velocity, setVelocity] = useState(32);
  const [chatText, setChatText] = useState('');
  const [chatStream, setChatStream] = useState([
    {
      id: 1,
      from: 'attendant',
      text: 'Good morning Emily! Leo safely boarded at 8:12 AM at 4th & Elm St. He took his usual seat in row 3.',
      time: '8:13 AM • Delivered'
    },
    {
      id: 2,
      from: 'parent',
      text: 'Wonderful, thank you Sarah! Could you remind him to give his permission slip to Mr. Davis?',
      time: '8:14 AM'
    },
    {
      id: 3,
      from: 'attendant',
      text: 'Will do right before drop-off at Oakridge Elementary! ETA is looking sharp at 8:24 AM.',
      time: '8:15 AM • Read'
    }
  ]);

  const bus = fleet.find((item) => item.id === (rescueBusAssigned ? 'bus-22' : 'bus-04')) || fleet[0];
  const boardedStudents = students.filter((s) => s.status === 'BOARDED').slice(0, 2);

  const handleSendChat = (e) => {
    e?.preventDefault();
    if (!chatText.trim()) return;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: Date.now(),
      from: 'parent',
      text: chatText.trim(),
      time
    };
    setChatStream((prev) => [...prev, newMsg]);
    setChatText('');

    setTimeout(() => {
      setChatStream((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          from: 'attendant',
          text: `Roger that from ${bus.busNumber}! Updating driver telemetry.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  return (
    <div className="clay-main-container">
      {/* 1. Vehicle Polyline Live Sync Card */}
      <section
        className="neu-float"
        style={{
          background: 'var(--surface-container-low)',
          borderRadius: '28px',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              className="neu-inset"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'var(--surface-container)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)'
              }}
            >
              <Navigation size={18} />
            </div>
            <div>
              <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--on-surface)', display: 'block' }}>
                Vehicle {bus.busNumber} Polyline Sync
              </span>
              <span style={{ fontSize: '12px', color: 'var(--on-surface-variant)' }}>
                {bus.routeName}
              </span>
            </div>
          </div>
          <span
            className="neu-flat"
            style={{
              background: 'rgba(157, 214, 197, 0.35)',
              color: 'var(--on-primary-container)',
              padding: '4px 12px',
              borderRadius: '9999px',
              fontSize: '11px',
              fontWeight: 800
            }}
          >
            LIVE SYNC
          </span>
        </div>

        {/* Leaflet Map Preview with Clay HUD */}
        <div
          className="neu-inset"
          style={{
            position: 'relative',
            width: '100%',
            height: '210px',
            borderRadius: '20px',
            overflow: 'hidden',
            background: 'var(--surface-container-high)'
          }}
        >
          <LiveMap focusedBusId={bus.id} />

          {/* Top HUD Badges */}
          <div style={{ position: 'absolute', top: '10px', left: '10px', right: '10px', display: 'flex', justifyContent: 'space-between', zIndex: 1000 }}>
            <div
              className="neu-flat"
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(8px)',
                padding: '4px 12px',
                borderRadius: '9999px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)', animation: 'ping 1.5s infinite' }} />
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--on-surface)' }}>Route Active</span>
            </div>
            <div
              className="neu-flat"
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(8px)',
                padding: '4px 12px',
                borderRadius: '9999px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '14px', color: 'var(--primary)' }}>
                navigation
              </span>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--on-surface)' }}>
                Heading {Math.round(bus.heading)}°
              </span>
            </div>
          </div>

          {/* Bottom Telemetry HUD Strip */}
          <div
            className="neu-flat"
            style={{
              position: 'absolute',
              bottom: '10px',
              left: '10px',
              right: '10px',
              zIndex: 1000,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)',
              borderRadius: '16px',
              padding: '8px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around'
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '10px', color: 'var(--on-surface-variant)', display: 'block' }}>Speed</span>
              <strong style={{ fontSize: '15px', color: 'var(--primary)' }}>{velocity} km/h</strong>
            </div>
            <div style={{ width: '1px', height: '24px', background: 'var(--outline-variant)' }} />
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '10px', color: 'var(--on-surface-variant)', display: 'block' }}>Remaining</span>
              <strong style={{ fontSize: '15px', color: 'var(--on-surface)' }}>2.4 km</strong>
            </div>
            <div style={{ width: '1px', height: '24px', background: 'var(--outline-variant)' }} />
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '10px', color: 'var(--on-surface-variant)', display: 'block' }}>Est. Arrival</span>
              <strong style={{ fontSize: '15px', color: 'var(--secondary)' }}>07:22 AM</strong>
            </div>
          </div>
        </div>

        {/* 2. Simulation Velocity Slider inside debossed clay well */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--on-surface)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--primary)' }}>
                speed
              </span>
              Simulation Velocity Slider
            </label>
            <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--primary)' }}>
              {velocity} km/h • School Route
            </span>
          </div>

          <div className="neu-inset" style={{ background: 'var(--surface-container-high)', borderRadius: '9999px', padding: '6px 10px' }}>
            <input
              type="range"
              min="10"
              max="60"
              value={velocity}
              onChange={(e) => setVelocity(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--on-surface-variant)', padding: '0 4px' }}>
            <span>10 km/h (School Zone)</span>
            <span>35 km/h (Suburban)</span>
            <span>60 km/h (Highway)</span>
          </div>
        </div>

        {/* Speed Multiplier Pills */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setIsSimulating(!isSimulating)}
            className="neu-float"
            style={{
              flex: 1,
              background: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
              fontWeight: 800,
              fontSize: '13px',
              padding: '10px 14px',
              borderRadius: '9999px',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            {isSimulating ? <Pause size={16} /> : <Play size={16} />}
            <span>{isSimulating ? 'Pause Transit' : 'Resume Transit'}</span>
          </button>

          <div className="neu-inset" style={{ background: 'var(--surface-container-high)', padding: '3px', borderRadius: '9999px', display: 'flex', gap: '4px' }}>
            {[1, 2, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSimulationSpeed(s)}
                className={simulationSpeed === s ? 'neu-flat' : ''}
                style={{
                  background: simulationSpeed === s ? 'var(--surface-container-lowest)' : 'transparent',
                  color: simulationSpeed === s ? 'var(--on-surface)' : 'var(--on-surface-variant)',
                  fontWeight: simulationSpeed === s ? 800 : 600,
                  fontSize: '11px',
                  padding: '6px 10px',
                  borderRadius: '9999px',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Verified Onboard Manifest (2) */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
          <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--on-surface)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--primary)' }}>
              how_to_reg
            </span>
            Verified Onboard Manifest ({boardedStudents.length})
          </span>
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>
            Full Roster
          </span>
        </div>

        <div className="clay-grid-2x2">
          {boardedStudents.map((stu) => (
            <div
              key={stu.id}
              className="neu-flat"
              style={{
                background: 'var(--surface-container-low)',
                borderRadius: '18px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <div
                className="neu-inset"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'var(--surface-container)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '14px',
                  color: 'var(--primary)'
                }}
              >
                {stu.name[0]}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--on-surface)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {stu.name}
                  </span>
                  <span className="material-symbols-outlined" style={{ fontSize: '14px', color: 'var(--primary)', fontVariationSettings: "'FILL' 1" }}>
                    verified
                  </span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 600 }}>
                  Boarded {stu.boardedAt || '07:18 AM'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Live Interactive Attendant Messaging Hub */}
      <section
        className="neu-flat"
        style={{
          background: 'var(--surface-container-low)',
          borderRadius: '28px',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ position: 'relative' }}>
              <div
                className="neu-flat"
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: 'var(--primary-container)',
                  color: 'var(--on-primary-container)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800
                }}
              >
                {bus.assignedTeacher[0]}
              </div>
              <span style={{ position: 'absolute', bottom: 0, right: 0, width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary-container)', border: '2px solid var(--surface-container-low)' }} />
            </div>
            <div>
              <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--on-surface)' }}>
                {bus.assignedTeacher} (Attendant)
              </span>
              <span style={{ fontSize: '11px', color: 'var(--on-surface-variant)', display: 'block' }}>
                {bus.busNumber} • Active Route Channel
              </span>
            </div>
          </div>

          <a
            href={`tel:${bus.teacherPhone}`}
            className="neu-flat"
            title="Call Attendant"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'var(--surface-container-low)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none'
            }}
          >
            <Phone size={16} />
          </a>
        </div>

        {/* Chat Messages Stream */}
        <div
          className="neu-inset"
          style={{
            background: 'var(--surface-container)',
            borderRadius: '20px',
            padding: '14px',
            maxHeight: '220px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}
        >
          {chatStream.map((msg) => {
            const isParent = msg.from === 'parent';
            return (
              <div
                key={msg.id}
                style={{
                  alignSelf: isParent ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isParent ? 'flex-end' : 'flex-start'
                }}
              >
                <div
                  className={isParent ? 'neu-float' : 'neu-flat'}
                  style={{
                    background: isParent ? 'var(--primary-container)' : 'var(--surface-container-lowest)',
                    color: isParent ? 'var(--on-primary-container)' : 'var(--on-surface)',
                    padding: '10px 14px',
                    borderRadius: isParent ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    fontSize: '13px',
                    lineHeight: 1.45
                  }}
                >
                  {msg.text}
                </div>
                <span style={{ fontSize: '10px', color: 'var(--outline)', marginTop: '2px', padding: '0 4px' }}>
                  {msg.time}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick-reply chips */}
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', padding: '2px 0' }} className="no-scrollbar">
          {['“On our way!”', '“Running 2 mins late”', '“Will be at the curb”'].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setChatText(chip.replace(/[“”]/g, ''))}
              className="neu-flat"
              style={{
                background: 'var(--surface-container-low)',
                border: 'none',
                padding: '5px 12px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--on-surface)',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Message Input Bar */}
        <form onSubmit={handleSendChat} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="clay-input-well" style={{ flex: 1 }}>
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Send message to bus attendant..."
            />
          </div>
          <button
            type="submit"
            className="neu-float"
            disabled={!chatText.trim()}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: 'var(--primary-container)',
              color: 'var(--on-primary-container)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <Send size={16} />
          </button>
        </form>
      </section>

      {/* 5. Dynamic Fault Injection & Edge-Case Controls */}
      <section
        className="neu-flat"
        style={{
          background: 'var(--surface-container-low)',
          borderRadius: '28px',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}
      >
        <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--on-surface)' }}>
          Transit Fault Injection
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Traffic Congestion Switch */}
          <div
            className="neu-flat"
            style={{
              background: 'var(--surface-container-lowest)',
              borderRadius: '18px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <strong style={{ fontSize: '13px', color: 'var(--on-surface)' }}>Traffic Delay Mode</strong>
              <p style={{ fontSize: '11px', color: 'var(--on-surface-variant)' }}>Broadcasts route slowdown to parents</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={trafficJamActive}
              onClick={toggleTrafficJam}
              className="clay-rocker-track"
            >
              <span className={'clay-rocker-knob ' + (trafficJamActive ? 'is-on' : 'is-off')}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  {trafficJamActive ? 'check' : 'close'}
                </span>
              </span>
            </button>
          </div>

          {/* Breakdown SOS Injection */}
          <div
            className="neu-flat"
            style={{
              background: 'var(--surface-container-lowest)',
              borderRadius: '18px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <strong style={{ fontSize: '13px', color: 'var(--on-surface)' }}>Mechanical Breakdown SOS</strong>
              <p style={{ fontSize: '11px', color: 'var(--on-surface-variant)' }}>Simulate engine stall on Route 4</p>
            </div>
            <button
              type="button"
              disabled={breakdownActive || rescueBusAssigned}
              onClick={triggerBreakdownSOS}
              className="neu-float"
              style={{
                background: breakdownActive ? 'var(--surface-container-high)' : 'var(--tertiary-container)',
                color: breakdownActive ? 'var(--outline)' : 'var(--on-tertiary-container)',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: breakdownActive ? 'not-allowed' : 'pointer'
              }}
            >
              {breakdownActive ? 'Active' : 'Trigger SOS'}
            </button>
          </div>

          {/* Rescue Bus Takeover */}
          <div
            className="neu-flat"
            style={{
              background: 'var(--surface-container-lowest)',
              borderRadius: '18px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <strong style={{ fontSize: '13px', color: 'var(--on-surface)' }}>Rescue Bus 22 Dispatch</strong>
              <p style={{ fontSize: '11px', color: 'var(--on-surface-variant)' }}>Deploy standby vehicle to finish route</p>
            </div>
            <button
              type="button"
              disabled={!breakdownActive || rescueBusAssigned}
              onClick={reassignToRescueBus}
              className="neu-float"
              style={{
                background: rescueBusAssigned ? 'var(--surface-container-high)' : 'var(--primary-container)',
                color: rescueBusAssigned ? 'var(--outline)' : 'var(--on-primary-container)',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: !breakdownActive || rescueBusAssigned ? 'not-allowed' : 'pointer'
              }}
            >
              {rescueBusAssigned ? 'Dispatched' : 'Deploy'}
            </button>
          </div>
        </div>

        {/* Reset Demo Data Button */}
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="neu-flat"
          style={{
            background: 'var(--surface-container-low)',
            color: 'var(--on-surface)',
            padding: '12px',
            borderRadius: '9999px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            marginTop: '4px'
          }}
        >
          <RotateCcw size={15} />
          <span>Reset Sample Workspace Data</span>
        </button>
      </section>

      {/* Reset Confirmation Modal */}
      {resetOpen && (
        <Modal title="Reset Demo Workspace?" onClose={() => setResetOpen(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={{ fontSize: '13px', color: 'var(--on-surface-variant)' }}>
              This restores default student attendance records, bus telematics, and sample assignments across the entire platform.
            </p>
            <button
              type="button"
              className="neu-float"
              onClick={() => {
                resetDemoData();
                setResetOpen(false);
              }}
              style={{
                background: 'var(--primary-container)',
                color: 'var(--on-primary-container)',
                padding: '12px',
                borderRadius: '9999px',
                border: 'none',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              Reset Data Now
            </button>
            <button
              type="button"
              className="neu-flat"
              onClick={() => setResetOpen(false)}
              style={{
                background: 'var(--surface-container-low)',
                color: 'var(--on-surface)',
                padding: '12px',
                borderRadius: '9999px',
                border: 'none',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
