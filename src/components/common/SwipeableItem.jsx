import React, { useState, useRef, useEffect } from 'react';
import { triggerHaptic } from '../../services/gestureEngine';

const SWIPE_THRESHOLD = 75; // pixels required to trigger action

export default function SwipeableItem({
  children,
  leftAction, // { icon: Icon, color: '#10B981', label: 'Boarded', onTrigger: () => {} }
  rightAction, // { icon: Icon, color: '#EF4444', label: 'Dismiss', onTrigger: () => {} }
  showHint = false
}) {
  const [offsetX, setOffsetX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [hintActive, setHintActive] = useState(false);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const isHorizontalScroll = useRef(null);

  // Micro-bounce hint on first render if requested
  useEffect(() => {
    if (showHint) {
      const timer = setTimeout(() => {
        setHintActive(true);
        setTimeout(() => setHintActive(false), 900);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [showHint]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isHorizontalScroll.current = null;
    setIsSwiping(true);
  };

  const handleTouchMove = (e) => {
    if (!isSwiping) return;

    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const diffX = currentX - touchStartX.current;
    const diffY = currentY - touchStartY.current;

    // Detect if user is scrolling vertically vs swiping horizontally
    if (isHorizontalScroll.current === null) {
      if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 8) {
        isHorizontalScroll.current = true;
      } else if (Math.abs(diffY) > 8) {
        isHorizontalScroll.current = false;
        setIsSwiping(false);
        return;
      }
    }

    if (!isHorizontalScroll.current) return;

    // Limit swipe directions if actions are not provided
    if (diffX > 0 && !leftAction) return;
    if (diffX < 0 && !rightAction) return;

    // Elastic damping resistance
    const damped = Math.sign(diffX) * Math.min(120, Math.pow(Math.abs(diffX), 0.88) * 1.8);
    setOffsetX(damped);

    // Haptic feedback when crossing threshold
    if (Math.abs(damped) >= SWIPE_THRESHOLD && Math.abs(offsetX) < SWIPE_THRESHOLD) {
      triggerHaptic('light');
    }
  };

  const handleTouchEnd = () => {
    if (!isSwiping) return;
    setIsSwiping(false);

    if (offsetX >= SWIPE_THRESHOLD && leftAction) {
      triggerHaptic('success');
      leftAction.onTrigger();
    } else if (offsetX <= -SWIPE_THRESHOLD && rightAction) {
      triggerHaptic('warning');
      rightAction.onTrigger();
    }

    // Spring back
    setOffsetX(0);
  };

  const LeftIcon = leftAction?.icon;
  const RightIcon = rightAction?.icon;

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--radius-sm)',
        touchAction: 'pan-y'
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Left Action Background (Revealed when swiping right) */}
      {leftAction && offsetX > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: `${Math.max(0, offsetX)}px`,
            background: leftAction.color || '#10B981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingLeft: '16px',
            color: '#FFFFFF',
            zIndex: 1,
            transition: isSwiping ? 'none' : 'width 0.25s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', opacity: Math.min(1, offsetX / 50) }}>
            {LeftIcon && <LeftIcon size={18} strokeWidth={2.5} />}
            <span style={{ fontSize: '0.74rem', fontWeight: 800 }}>{leftAction.label}</span>
          </div>
        </div>
      )}

      {/* Right Action Background (Revealed when swiping left) */}
      {rightAction && offsetX < 0 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: `${Math.max(0, Math.abs(offsetX))}px`,
            background: rightAction.color || '#EF4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: '16px',
            color: '#FFFFFF',
            zIndex: 1,
            transition: isSwiping ? 'none' : 'width 0.25s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', opacity: Math.min(1, Math.abs(offsetX) / 50) }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800 }}>{rightAction.label}</span>
            {RightIcon && <RightIcon size={18} strokeWidth={2.5} />}
          </div>
        </div>
      )}

      {/* Foreground Content Card */}
      <div
        style={{
          transform: `translateX(${hintActive ? 15 : offsetX}px)`,
          transition: isSwiping ? 'none' : 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative',
          zIndex: 2,
          background: '#FFFFFF'
        }}
      >
        {children}
      </div>
    </div>
  );
}
