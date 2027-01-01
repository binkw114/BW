import React, { useState, useRef } from 'react';
import { RefreshCw, ArrowDown } from 'lucide-react';
import { triggerHaptic } from '../../services/gestureEngine';

const PULL_THRESHOLD = 65; // pixels required to trigger refresh

export default function PullToRefresh({ onRefresh, children, style = {} }) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const touchStartY = useRef(0);
  const isPulling = useRef(false);
  const containerRef = useRef(null);

  const handleTouchStart = (e) => {
    // Only allow pull to refresh if container is scrolled to the top
    if (containerRef.current && containerRef.current.scrollTop === 0) {
      touchStartY.current = e.touches[0].clientY;
      isPulling.current = true;
    } else {
      isPulling.current = false;
    }
  };

  const handleTouchMove = (e) => {
    if (!isPulling.current || isRefreshing) return;

    const currentY = e.touches[0].clientY;
    const diff = currentY - touchStartY.current;

    if (diff > 0) {
      // Apply elastic damping resistance: sqrt curve
      const damped = Math.min(100, Math.pow(diff, 0.85) * 2.5);
      setPullDistance(damped);

      if (damped >= PULL_THRESHOLD && pullDistance < PULL_THRESHOLD) {
        triggerHaptic('pull');
      }
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = async () => {
    if (!isPulling.current) return;
    isPulling.current = false;

    if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
      setIsRefreshing(true);
      setPullDistance(45);
      triggerHaptic('medium');

      try {
        if (onRefresh) {
          await onRefresh();
        }
      } finally {
        setTimeout(() => {
          setIsRefreshing(false);
          setPullDistance(0);
          triggerHaptic('success');
        }, 500);
      }
    } else {
      setPullDistance(0);
    }
  };

  const pullProgress = Math.min(1, pullDistance / PULL_THRESHOLD);

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'relative',
        height: '100%',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        ...style
      }}
    >
      {/* Pull Indicator Badge */}
      {(pullDistance > 0 || isRefreshing) && (
        <div
          style={{
            position: 'absolute',
            top: `${Math.max(8, pullDistance - 35)}px`,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            background: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-full)',
            padding: '6px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 16px rgba(15, 23, 42, 0.12)',
            transition: isPulling.current ? 'none' : 'top 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease',
            opacity: pullProgress
          }}
        >
          {isRefreshing ? (
            <>
              <RefreshCw size={14} color="#D97706" style={{ animation: 'spin 0.8s linear infinite' }} />
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--primary-amber-dark)' }}>
                Syncing GPS...
              </span>
            </>
          ) : (
            <>
              <ArrowDown
                size={14}
                color={pullDistance >= PULL_THRESHOLD ? '#D97706' : '#64748B'}
                style={{
                  transform: `rotate(${pullProgress * 180}deg)`,
                  transition: 'transform 0.15s ease'
                }}
              />
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: pullDistance >= PULL_THRESHOLD ? 'var(--primary-amber-dark)' : 'var(--text-secondary)'
                }}
              >
                {pullDistance >= PULL_THRESHOLD ? 'Release to refresh' : 'Pull to refresh'}
              </span>
            </>
          )}
        </div>
      )}

      {/* Content wrapper with elastic translateY */}
      <div
        style={{
          transform: `translateY(${pullDistance * 0.4}px)`,
          transition: isPulling.current ? 'none' : 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {children}
      </div>
    </div>
  );
}
