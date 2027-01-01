import React from 'react';

export function SkeletonBox({ width = '100%', height = '20px', borderRadius = 'var(--radius-sm)', style = {} }) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius,
        background: 'linear-gradient(90deg, #F1F5F9 0%, #E2E8F0 50%, #F1F5F9 100%)',
        backgroundSize: '200% 100%',
        animation: 'skeleton-shimmer 1.5s infinite linear',
        ...style
      }}
    />
  );
}

export function ETACardSkeleton() {
  return (
    <div
      className="glass-card"
      style={{
        padding: '1.25rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SkeletonBox width="140px" height="16px" />
        <SkeletonBox width="45px" height="18px" borderRadius="4px" />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '6px 0' }}>
        <SkeletonBox width="160px" height="42px" borderRadius="8px" />
        <SkeletonBox width="80px" height="28px" borderRadius="6px" />
      </div>
      <SkeletonBox width="100%" height="45px" borderRadius="var(--radius-md)" />
      <SkeletonBox width="100%" height="8px" borderRadius="99px" />
    </div>
  );
}

export function StopListSkeleton({ count = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            padding: '10px 12px',
            background: '#FFFFFF',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <SkeletonBox width="22px" height="22px" borderRadius="50%" />
            <SkeletonBox width="180px" height="16px" />
          </div>
          <SkeletonBox width="60px" height="14px" />
        </div>
      ))}
    </div>
  );
}

export function StaffListSkeleton({ count = 3 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="glass-card"
          style={{
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <SkeletonBox width="42px" height="42px" borderRadius="50%" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <SkeletonBox width="120px" height="16px" />
              <SkeletonBox width="90px" height="12px" />
            </div>
          </div>
          <SkeletonBox width="80px" height="28px" borderRadius="var(--radius-sm)" />
        </div>
      ))}
    </div>
  );
}
