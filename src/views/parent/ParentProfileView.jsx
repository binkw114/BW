import React, { useState } from 'react';
import {
  ArrowLeft,
  Phone,
  MapPin,
  Bus,
  Check
} from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';
import { TallySwitch } from '../../components/common/TallyPrimitives';

export default function ParentProfileView({ onNavigate }) {
  const { school, fleetMeta, students } = useFleet();
  const bus = fleetMeta.find((b) => b.id === 'bus-04') || fleetMeta[0];
  const myChildren = students.slice(0, 2);

  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('hopon_preferences') || '{}');
      return {
        proximity: saved.arrival ?? true,
        boarding: saved.boarding ?? true,
        delays: saved.delays ?? true
      };
    } catch {
      return { proximity: true, boarding: true, delays: true };
    }
  });

  const [justSaved, setJustSaved] = useState(false);

  // Native iOS behavior: toggles persist immediately without a manual Save button
  const togglePref = (key) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        const existing = JSON.parse(localStorage.getItem('hopon_preferences') || '{}');
        localStorage.setItem(
          'hopon_preferences',
          JSON.stringify({
            ...existing,
            arrival: next.proximity,
            boarding: next.boarding,
            delays: next.delays
          })
        );
        window.dispatchEvent(new Event('hopon-preferences'));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <div className="mockup-page-container role-parent bw-parent-home-page">
      <div className="bw-home-shell">
        {/* Upper Midnight-Cobalt Header Band */}
        <div className="bw-settings-hero">
          <nav className="tally-subnav" aria-label="Settings navigation">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('overview')}
              className="tally-circle-btn"
              aria-label="Back to home"
            >
              <ArrowLeft size={17} />
            </button>
            <span className="tally-subnav-title">Settings</span>
            <span className="tally-subnav-spacer" aria-hidden="true" />
          </nav>

          {/* Guardian Profile Summary directly in the Horizon */}
          <div className="bw-profile-header">
            <div className="bw-profile-avatar-wrap">
              <img src="/student-safety.jpg" alt="Priya Sharma" />
              <span className="bw-profile-verified" aria-hidden="true">
                <Check size={10} strokeWidth={3} />
              </span>
            </div>
            <div className="bw-profile-info">
              <h1>Priya Sharma</h1>
              <p className="tabular-nums">+91 98765 43210</p>
              <span className="bw-profile-addr">
                <MapPin size={12} />
                <span>Palm Heights, Sector 10, Dwarka</span>
              </span>
            </div>
          </div>
        </div>

        {/* Lower Pure-White Native Grouped Sheet */}
        <div className="bw-ride-sheet bw-settings-body">
          {/* 1. My Children & Bus Info */}
          <div className="bw-ride-head">
            <h3>My Children</h3>
            <span className="bw-ride-meta tabular-nums">{myChildren.length} linked</span>
          </div>

          <div className="bw-children-stack">
            {myChildren.map((child) => {
              const initials = child.name.split(' ').map((w) => w[0]).join('').slice(0, 2);
              return (
                <button
                  key={child.id}
                  type="button"
                  className="bw-child-bus-card tally-dot-dark tally-press"
                  onClick={() => onNavigate && onNavigate('tracking')}
                >
                  <div className="bw-child-card-top">
                    <div className="bw-child-id">
                      <span className="bw-child-avatar">{initials}</span>
                      <div>
                        <strong>{child.name}</strong>
                        <small>{child.grade}</small>
                      </div>
                    </div>
                    <span className="bw-boarded-pill">Active</span>
                  </div>

                  <div className="bw-child-card-meta">
                    <div>
                      <small>Assigned Bus</small>
                      <strong className="tabular-nums">{bus?.busNumber || 'Bus 04'} · {bus?.plate || 'DL-01-AB-4040'}</strong>
                    </div>
                    <div>
                      <small>Pickup Stop</small>
                      <strong className="tabular-nums">{child.stopName?.split(' (')[0] || 'Sector 10'} · 07:22 AM</strong>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 2. Alerts & Notifications (Auto-saving plain-English toggles) */}
          <div className="bw-ride-head" style={{ marginTop: '22px' }}>
            <h3>Notifications</h3>
            {justSaved && (
              <span className="bw-saved-pill">
                <Check size={12} strokeWidth={3} /> Saved
              </span>
            )}
          </div>

          <div className="bw-grouped-card">
            {[
              {
                key: 'proximity',
                title: 'Bus approaching stop',
                sub: 'Alert when the bus is about 5 mins away'
              },
              {
                key: 'boarding',
                title: 'Child boarded or dropped off',
                sub: 'Instant update when your child gets on or off'
              },
              {
                key: 'delays',
                title: 'Route delays',
                sub: 'Notify if traffic delays the bus by 5+ mins'
              }
            ].map((item) => (
              <div key={item.key} className="bw-setting-toggle-row">
                <div className="bw-row-text">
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

          {/* 3. Approved Pickup Family */}
          <div className="bw-ride-head" style={{ marginTop: '22px' }}>
            <h3>Approved Pickup Family</h3>
          </div>

          <div className="bw-grouped-card">
            {[
              { initials: 'VS', name: 'Vikram Sharma', relation: 'Father', phone: '+91 98111 22334' },
              { initials: 'AV', name: 'Anita Verma', relation: 'Grandmother', phone: '+91 98222 33445' }
            ].map((person) => (
              <div key={person.phone} className="bw-grouped-row" style={{ cursor: 'default' }}>
                <span className="bw-row-badge bw-row-badge-soft">{person.initials}</span>
                <span className="bw-row-text">
                  <strong>{person.name}</strong>
                  <small className="tabular-nums">{person.relation} · {person.phone}</small>
                </span>
                <a
                  href={`tel:${person.phone.replace(/\s+/g, '')}`}
                  className="bw-call-mini"
                  aria-label={`Call ${person.name}`}
                >
                  <Phone size={14} />
                </a>
              </div>
            ))}
          </div>

          {/* 4. School Transport Helpdesk */}
          <div className="bw-ride-head" style={{ marginTop: '22px' }}>
            <h3>Need Help?</h3>
          </div>

          <div className="bw-grouped-card">
            <div className="bw-grouped-row" style={{ cursor: 'default' }}>
              <span className="bw-row-badge bw-row-badge-dark">
                <Bus size={16} color="#FFFFFF" />
              </span>
              <span className="bw-row-text">
                <strong>{school.name} Transport</strong>
                <small>Anand Verma · Transport In-Charge</small>
              </span>
              <a href="tel:+911128031000" className="bw-call-pill">
                <Phone size={13} />
                <span>Call</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
