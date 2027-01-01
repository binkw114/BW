import React from 'react';
import { Inbox, Search, Users, Bell, RefreshCw } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = "No Data Available",
  description = "There are currently no items to display in this view.",
  actionLabel,
  onAction
}) {
  return (
    <div
      style={{
        padding: '3rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        background: 'var(--bg-surface-subtle)',
        border: '1px dashed var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        margin: '1rem 0'
      }}
    >
      <div
        style={{
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          background: '#F1F5F9',
          color: '#64748B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1rem',
          boxShadow: 'var(--shadow-xs)'
        }}
      >
        <Icon size={24} />
      </div>

      <h3
        style={{
          fontSize: '1rem',
          fontWeight: 800,
          color: 'var(--text-pure)',
          marginBottom: '0.35rem'
        }}
      >
        {title}
      </h3>

      <p
        style={{
          fontSize: '0.8rem',
          color: 'var(--text-secondary)',
          maxWidth: '320px',
          lineHeight: 1.5,
          marginBottom: actionLabel ? '1.25rem' : 0
        }}
      >
        {description}
      </p>

      {actionLabel && onAction && (
        <button
          className="btn-amber"
          onClick={onAction}
          style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
        >
          <RefreshCw size={14} /> {actionLabel}
        </button>
      )}
    </div>
  );
}
