/**
 * 📱 HopOn Touch & Gesture Engine
 * Provides haptic feedback, long-press detection, and gesture physics.
 */

// Haptic feedback trigger with safe browser detection
export function triggerHaptic(type = 'light') {
  if (typeof window === 'undefined' || !navigator.vibrate) return;

  try {
    switch (type) {
      case 'light':
        navigator.vibrate(15);
        break;
      case 'medium':
        navigator.vibrate(30);
        break;
      case 'heavy':
        navigator.vibrate(60);
        break;
      case 'success':
        navigator.vibrate([15, 50, 30]);
        break;
      case 'warning':
        navigator.vibrate([40, 60, 40]);
        break;
      case 'pull':
        navigator.vibrate(20);
        break;
      default:
        navigator.vibrate(15);
    }
  } catch (e) {
    // Vibration blocked by browser security policy or not supported
  }
}

// Custom Hook for Long-Press Gesture Detection (supports touch and mouse)
import { useState, useRef, useCallback } from 'react';

export function useLongPress(onLongPress, onClick, { delay = 500 } = {}) {
  const [longPressTriggered, setLongPressTriggered] = useState(false);
  const timeoutRef = useRef(null);
  const targetRef = useRef(null);

  const start = useCallback(
    (event) => {
      targetRef.current = event.target;
      timeoutRef.current = setTimeout(() => {
        onLongPress(event);
        setLongPressTriggered(true);
        triggerHaptic('medium');
      }, delay);
    },
    [onLongPress, delay]
  );

  const clear = useCallback(
    (event, shouldTriggerClick = true) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (shouldTriggerClick && !longPressTriggered && onClick) {
        onClick(event);
      }
      setLongPressTriggered(false);
    },
    [onClick, longPressTriggered]
  );

  return {
    onMouseDown: (e) => start(e),
    onTouchStart: (e) => start(e),
    onMouseUp: (e) => clear(e),
    onMouseLeave: (e) => clear(e, false),
    onTouchEnd: (e) => clear(e)
  };
}
