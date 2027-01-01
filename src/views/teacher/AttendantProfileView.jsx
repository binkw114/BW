import React, { useState } from 'react';
import {
  ArrowLeft,
  Phone,
  Bus,
  School,
  CheckCircle2,
  Users,
  Check,
  Save,
  Wrench,
  Bell
} from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';
import { TallySwitch } from '../../components/common/TallyPrimitives';

export default function AttendantProfileView({ onNavigate }) {
  const { school, fleetMeta } = useFleet();
  const bus = fleetMeta.find((b) => b.id === 'bus-04') || fleetMeta[0];

  const [preferences, setPreferences] = useState({
    boardingChime: true,
    tardyAlert: true,
    delayBroadcast: true
  });

  const [savedStatus, setSavedStatus] = useState(false);

  const togglePref = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
    setSavedStatus(false);
  };

  const handleSave = () => {
    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 3000);
  };

  return (
    <div className="mockup-page-container role-teacher">
      <nav className="tally-subnav" aria-label="Profile navigation">
        <button
          type="button"
          onClick={() => onNavigate && onNavigate('overview')}
          className="tally-circle-btn"
          aria-label="Back to home"
        >
          <ArrowLeft size={17} />
        </button>
        <span className="tally-subnav-title">Crew profile</span>
        <span className="tally-subnav-spacer" aria-hidden="true" />
      </nav>

      <div className="tally-split-headline">
        <h1>Attendant</h1>
        <span className="tally-h1-muted">ops & equipment.</span>
      </div>

      {/* 1. Primary Identity Card */}
      <section className="tally-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div className="tally-avatar" style={{ width: '54px', height: '54px', fontSize: '16px' }}>RK</div>
            <span
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                background: '#FF4D1A',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid #FAF9F7'
              }}
            >
              <Check size={11} strokeWidth={3} />
            </span>
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#111111', margin: 0 }}>Rajesh Kumar</h2>
              <span style={{ background: '#111111', color: '#FFFFFF', fontSize: '10.5px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px' }}>
                On duty
              </span>
            </div>
            <span className="tabular-nums" style={{ fontSize: '12px', color: '#8E8E8A', display: 'block', marginTop: '3px' }}>
              ID: ATT-402 · Certified First Aid Responder
            </span>
          </div>
        </div>

        <div className="crew-contact-grid">
          <div className="contact-tile">
            <Phone size={15} color="#111111" />
            <div className="contact-tile-text">
              <small>Mobile phone</small>
              <strong className="tabular-nums">+91 98765 09876</strong>
            </div>
          </div>

          <div className="contact-tile">
            <Bus size={15} color="#111111" />
            <div className="contact-tile-text">
              <small>Assigned vehicle</small>
              <strong>{bus.busNumber} ({bus.plate})</strong>
            </div>
          </div>

          <div className="contact-tile full-width">
            <School size={15} color="#FF4D1A" />
            <div className="contact-tile-text">
              <small>Campus & route</small>
              <strong>{school.name} · Route 4 (Dwarka Express)</strong>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Driver Partner Card */}
      <section className="tally-obsidian-card tally-dot-dark" style={{ padding: '16px 18px', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: '#9A9A96', fontWeight: 500 }}>
            <Users size={14} />
            <span>Driver partner</span>
          </span>
          <span className="tally-signal-badge" style={{ padding: '3px 9px', fontSize: '10.5px' }}>
            Verified onboard
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: '#222220',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                flexShrink: 0
              }}
            >
              {bus.driverName[0]}
            </div>
            <div style={{ minWidth: 0 }}>
              <strong style={{ fontSize: '15px', color: '#FFFFFF', display: 'block' }}>{bus.driverName}</strong>
              <span className="tabular-nums" style={{ fontSize: '11.5px', color: '#9A9A96' }}>
                8 yrs safe record · {bus.driverPhone}
              </span>
            </div>
          </div>

          <a
            href={`tel:${bus.driverPhone}`}
            className="tally-circle-btn"
            style={{ background: '#FF4D1A', color: '#FFFFFF', borderColor: '#FF4D1A' }}
            title="Call driver partner"
            aria-label="Call driver partner"
          >
            <Phone size={16} />
          </a>
        </div>
      </section>

      {/* 3. Vehicle Safety Equipment */}
      <section className="tally-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Wrench size={17} color="#111111" />
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#111111', margin: 0 }}>Safety equipment</h3>
          </div>
          <span className="tally-light-badge">All checked</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
          {[
            { name: 'First aid kit', status: 'Sealed · Exp 2027' },
            { name: 'Fire extinguisher', status: '2kg ABC · Normal' },
            { name: 'Emergency exits', status: 'Latches verified' },
            { name: 'GPS radar', status: 'Live satellite feed' }
          ].map((item) => (
            <div key={item.name} className="tally-card-compact" style={{ background: '#FFFFFF', padding: '11px 12px', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FF4D1A', flexShrink: 0 }} />
                <strong style={{ fontSize: '12.5px', color: '#111111' }}>{item.name}</strong>
              </div>
              <small style={{ fontSize: '11px', color: '#8E8E8A' }}>{item.status}</small>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Audio & Alert Preferences */}
      <section className="tally-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={17} color="#111111" />
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#111111', margin: 0 }}>Boarding alerts</h3>
        </div>

        <div className="pref-toggle-list">
          {[
            { key: 'boardingChime', title: 'Boarding audio chime', sub: 'Beep when marking a student boarded' },
            { key: 'tardyAlert', title: '2-minute stop countdown', sub: 'Chime when wait timer expires' },
            { key: 'delayBroadcast', title: 'Traffic delay prompt', sub: 'Suggest parent broadcast if stopped > 5m' }
          ].map((item) => (
            <div key={item.key} className="pref-toggle-item">
              <div className="pref-text">
                <strong>{item.title}</strong>
                <small>{item.sub}</small>
              </div>
              <TallySwitch
                checked={preferences[item.key]}
                onChange={() => togglePref(item.key)}
                label={item.title}
                surface="light"
              />
            </div>
          ))}
        </div>

        <div className="profile-save-row">
          {savedStatus && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: '#111111' }}>
              <CheckCircle2 size={15} color="#FF4D1A" /> Settings saved
            </span>
          )}
          <button type="button" onClick={handleSave} className="tally-btn-primary" style={{ width: '100%' }}>
            <Save size={15} />
            <span>Save shift settings</span>
          </button>
        </div>
      </section>

      {/* 5. Central Dispatch Hotline */}
      <section className="tally-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <School size={17} color="#111111" />
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#111111', margin: 0 }}>Central dispatch</h3>
        </div>

        <div className="support-card-content">
          <div className="support-school-info">
            <strong>{school.name} Transit Desk</strong>
            <small>Supervisor: Anand Verma · In-Charge</small>
          </div>
          <a href="tel:+911128031000" className="tally-btn-secondary" style={{ width: '100%' }}>
            <Phone size={15} />
            <span className="tabular-nums">Call Supervisor (+91 11 2803 1000)</span>
          </a>
        </div>
      </section>
    </div>
  );
}
