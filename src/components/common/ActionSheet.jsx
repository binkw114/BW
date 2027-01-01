import React from 'react';
import { X } from 'lucide-react';

export default function ActionSheet({ isOpen, onClose, title, subtitle, actions = [] }) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(6px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: '0 0 max(16px, env(safe-area-inset-bottom)) 0',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={onClose}
    >
      <div
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: '420px',
          background: '#FFFFFF',
          borderRadius: '24px 24px 16px 16px',
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.2)',
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          margin: '0 12px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle Indicator */}
        <div
          style={{
            width: '36px',
            height: '4px',
            borderRadius: '99px',
            background: '#CBD5E1',
            margin: '0 auto 0.5rem auto'
          }}
        />

        {/* Header */}
        {(title || subtitle) && (
          <div style={{ textAlign: 'center', marginBottom: '0.25rem' }}>
            {title && (
              <h3 style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--text-pure)', margin: '0 0 2px 0' }}>
                {title}
              </h3>
            )}
            {subtitle && (
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                {subtitle}
              </div>
            )}
          </div>
        )}

        {/* Action Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {actions.map((act, idx) => {
            const Icon = act.icon;
            return (
              <button
                key={idx}
                onClick={() => {
                  act.onClick();
                  onClose();
                }}
                style={{
                  background: act.danger ? '#FEE2E2' : 'var(--bg-surface-subtle)',
                  border: '1px solid var(--border-subtle)',
                  color: act.danger ? '#DC2626' : 'var(--text-pure)',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                {Icon && <Icon size={18} color={act.danger ? '#DC2626' : '#D97706'} />}
                <div style={{ flex: 1 }}>
                  <div>{act.label}</div>
                  {act.sublabel && (
                    <div style={{ fontSize: '0.68rem', fontWeight: 600, color: act.danger ? '#991B1B' : 'var(--text-muted)' }}>
                      {act.sublabel}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Cancel Button */}
        <button
          onClick={onClose}
          style={{
            background: '#F1F5F9',
            border: 'none',
            color: 'var(--text-secondary)',
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.84rem',
            fontWeight: 800,
            cursor: 'pointer',
            marginTop: '0.25rem'
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
