import React from 'react';
import { ShieldCheck, X, Lock, CheckCircle2 } from 'lucide-react';

export default function PrivacyModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}
      onClick={onClose}
    >
      <div
        className="glass-card"
        style={{
          maxWidth: '540px',
          width: '100%',
          maxHeight: '85vh',
          background: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-xl)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-surface-subtle)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'var(--accent-emerald-subtle)',
                color: 'var(--accent-emerald-dark)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2
                id="privacy-modal-title"
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 800,
                  color: 'var(--text-pure)',
                  margin: 0
                }}
              >
                Student Data & Privacy Policy
              </h2>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                Indian DPDP Act & School Mobility Compliance
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Privacy Modal"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              padding: '4px',
              borderRadius: 'var(--radius-xs)',
              display: 'flex'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div
          style={{
            padding: '1.5rem',
            overflowY: 'auto',
            fontSize: '0.84rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-pure)', marginBottom: '0.25rem' }}>
              1. Strict Geolocation Privacy & Zero Third-Party Sharing
            </h3>
            <p style={{ margin: 0 }}>
              Live GPS coordinates from school buses are encrypted and accessible only by authorized parents of assigned students, certified attendants, and school administrators during active transit windows.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-pure)', marginBottom: '0.25rem' }}>
              2. Student Identity Protection
            </h3>
            <p style={{ margin: 0 }}>
              Parents can only view their own child's trip and assigned pickup point. All other student rosters and personal identity identifiers are isolated and restricted to on-duty school staff.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-pure)', marginBottom: '0.25rem' }}>
              3. Automated Telematics Purging
            </h3>
            <p style={{ margin: 0 }}>
              High-frequency GPS motion crumbs and live Kalman telemetry logs are automatically aggregated into daily attendance audits and purged after 30 days in compliance with student data retention standards.
            </p>
          </div>

          <div
            style={{
              padding: '0.85rem',
              background: 'var(--accent-emerald-subtle)',
              border: '1px solid var(--accent-emerald-border)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <Lock size={18} color="var(--accent-emerald-dark)" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-emerald-dark)' }}>
              256-Bit SSL Encryption • Role-Based Token Isolation • Local Device Caching
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'flex-end',
            background: '#FFFFFF'
          }}
        >
          <button className="btn-amber" onClick={onClose} style={{ fontSize: '0.85rem', padding: '0.55rem 1.25rem' }}>
            <CheckCircle2 size={16} /> I Understand & Consent
          </button>
        </div>
      </div>
    </div>
  );
}
