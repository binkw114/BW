import React, { useState } from 'react';
import {
  ArrowLeft,
  Megaphone,
  Radio,
  Send,
  CheckCircle2,
  Clock,
  Phone,
  AlertTriangle,
  Check
} from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';
import { sendRouteBroadcast } from '../../services/buswinkApi';

export default function AttendantMessagesView({ onNavigate }) {
  const { fleetMeta, students: allStudents } = useFleet();
  const bus = fleetMeta.find((b) => b.id === 'bus-04') || fleetMeta[0];
  const students = allStudents.filter((s) => s.busId === bus.id);

  const [message, setMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);
  const [broadcastLog, setBroadcastLog] = useState([
    {
      id: 1,
      time: '07:10 AM',
      text: 'Morning Shift Commenced: Bus 3 departed Sector 6 Depot.',
      recipients: 28
    },
    {
      id: 2,
      time: '07:18 AM',
      text: 'Sector 8 boarding completed. Proceeding to Sector 10.',
      recipients: 28
    }
  ]);

  const presetChips = [
    'Traffic delay of 5–8 mins on route',
    'Inclement weather: proceeding cautiously',
    'Approaching DPS Dwarka campus',
    'Departed Sector 10 Stop'
  ];

  const handleSendBroadcast = (e) => {
    e?.preventDefault();
    if (!message.trim()) return;

    const cleanText = message.trim();
    sendRouteBroadcast(bus.id, 'Rajesh Kumar', cleanText);

    setBroadcastLog([
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: cleanText,
        recipients: students.length || 28
      },
      ...broadcastLog
    ]);
    setSentSuccess(true);
    setMessage('');
    setTimeout(() => setSentSuccess(false), 3500);
  };

  return (
    <div className="mockup-page-container role-teacher">
      {/* Top Subnav */}
      <nav className="tally-subnav" aria-label="Dispatch navigation">
        <button
          type="button"
          onClick={() => onNavigate && onNavigate('overview')}
          className="tally-circle-btn"
          aria-label="Back to home"
        >
          <ArrowLeft size={17} />
        </button>
        <span className="tally-subnav-title">Dispatch</span>
        <a href="tel:01128084444" className="tally-circle-btn" title="Call transport desk" aria-label="Call transport desk">
          <Phone size={16} />
        </a>
      </nav>

      {/* Two-Tone Split Headline */}
      <div className="tally-split-headline">
        <h1>Messages</h1>
        <span className="tally-h1-muted">& dispatch radio.</span>
      </div>

      {/* 1. Broadcast Composer */}
      <section className="tally-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="tally-row-icon dark">
              <Megaphone size={17} color="#FF4D1A" />
            </div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#111111', margin: 0 }}>Broadcast to parents</h2>
              <span className="tabular-nums" style={{ fontSize: '11.5px', color: '#8E8E8A' }}>
                {students.length || 28} guardians on Route 4
              </span>
            </div>
          </div>
          <span className="tally-light-badge">
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FF4D1A' }} />
            Active
          </span>
        </div>

        {/* Preset Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
          {presetChips.map((chip) => {
            const isPicked = message === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setMessage(chip)}
                style={{
                  background: isPicked ? '#111111' : '#F5F7FA',
                  border: isPicked ? '1px solid #111111' : '1px solid rgba(15,23,42,0.08)',
                  borderRadius: '9999px',
                  padding: '8px 13px',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: isPicked ? '#FFFFFF' : '#111111',
                  cursor: 'pointer'
                }}
              >
                {chip}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSendBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write an alert for Route 4 parents…"
            rows={3}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              borderRadius: '16px',
              border: '1px solid rgba(15,23,42,0.1)',
              background: '#F5F7FA',
              padding: '12px 14px',
              fontSize: '13.5px',
              color: '#111111',
              fontFamily: 'inherit',
              resize: 'none',
              outline: 'none'
            }}
          />

          {sentSuccess && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: '#111111' }}>
              <CheckCircle2 size={15} color="#FF4D1A" />
              <span>Broadcast delivered to all Route 4 guardians.</span>
            </div>
          )}

          <button type="submit" disabled={!message.trim()} className="tally-btn-primary" style={{ width: '100%' }}>
            <Send size={15} />
            <span>Send broadcast</span>
          </button>
        </form>
      </section>

      {/* 2. Transport Desk Radio (Dark Obsidian Card) */}
      <section className="tally-dark-sheet">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Radio size={17} color="#FF4D1A" />
            <h3 className="tally-dark-sheet-title">Transport desk radio</h3>
          </div>
          <a href="tel:01128084444" className="tally-dark-pill">
            <Phone size={12} />
            <span>Call desk</span>
          </a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { sender: 'Central Transport Desk', time: '07:05 AM', text: 'Morning shift cleared. Route 4 corridor traffic flowing normally.' },
            { sender: 'Vikram Singh (Driver)', time: '07:11 AM', text: 'Pre-trip brake check verified. Departed Sector 6 depot on schedule.' },
            { sender: 'Rajesh Kumar (You)', time: '07:22 AM', text: 'Sector 10 boarding completed. 22 students seated and belted.' }
          ].map((item) => (
            <div
              key={item.time}
              style={{
                background: '#222220',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '14px',
                padding: '10px 12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '3px' }}>
                <strong style={{ color: '#FFFFFF' }}>{item.sender}</strong>
                <span className="tabular-nums" style={{ color: '#9A9A96' }}>{item.time}</span>
              </div>
              <p style={{ fontSize: '12.5px', color: '#D4D4CE', margin: 0, lineHeight: 1.4 }}>{item.text}</p>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="tally-dark-pill"
            onClick={() => setMessage('Sector 12 stop cleared, proceeding to Sector 14.')}
          >
            <Check size={12} color="#FF4D1A" />
            <span>Clear to next stop</span>
          </button>
          <button
            type="button"
            className="tally-dark-pill"
            onClick={() => setMessage('Brief slowdown at signal, delay approx 3 mins.')}
          >
            <AlertTriangle size={12} color="#FF4D1A" />
            <span>Signal delay 3m</span>
          </button>
        </div>
      </section>

      {/* 3. Broadcast History */}
      <section className="tally-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={16} color="#111111" />
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#111111', margin: 0 }}>Today's log</h3>
          </div>
          <span className="tabular-nums" style={{ fontSize: '12px', color: '#8E8E8A', fontWeight: 500 }}>
            {broadcastLog.length} sent
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {broadcastLog.map((log) => (
            <div key={log.id} className="tally-card-compact" style={{ background: '#FFFFFF' }}>
              <div className="tabular-nums" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px', color: '#8E8E8A' }}>
                <strong style={{ color: '#111111' }}>{log.time}</strong>
                <span>{log.recipients} parents notified</span>
              </div>
              <p style={{ fontSize: '13px', color: '#111111', margin: 0, lineHeight: 1.45 }}>{log.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
