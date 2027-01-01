import React, { useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

/**
 * Braun / Tally°-inspired radial watch-tick progress dial.
 */
export function RadialTickGauge({ percent = 64, size = 104, ticks = 36 }) {
  const pct = Math.max(0, Math.min(100, percent));
  const filled = Math.round((pct / 100) * ticks);
  const cx = 55;
  const cy = 55;
  const rInner = 35;
  const rOuter = 46;
  const pointerAngle = ((pct / 100) * 360 - 90) * (Math.PI / 180);
  const px = cx + Math.cos(pointerAngle) * 14;
  const py = cy + Math.sin(pointerAngle) * 14;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 110 110"
      role="img"
      aria-label={`${pct}% complete`}
      style={{ display: 'block', flexShrink: 0 }}
    >
      {Array.from({ length: ticks }).map((_, i) => {
        const angle = (i / ticks) * Math.PI * 2 - Math.PI / 2;
        const x1 = cx + Math.cos(angle) * rInner;
        const y1 = cy + Math.sin(angle) * rInner;
        const x2 = cx + Math.cos(angle) * rOuter;
        const y2 = cy + Math.sin(angle) * rOuter;
        const isTip = filled > 0 && i === filled - 1;
        const color = isTip ? '#FF4D1A' : i < filled ? '#111111' : '#DCDCD8';
        return (
          <line
            key={i}
            x1={x1.toFixed(1)}
            y1={y1.toFixed(1)}
            x2={x2.toFixed(1)}
            y2={y2.toFixed(1)}
            stroke={color}
            strokeWidth={i % 3 === 0 ? 2.5 : 1.7}
            strokeLinecap="round"
          />
        );
      })}
      <circle cx={cx} cy={cy} r="22" fill="#111111" />
      <line
        x1={cx}
        y1={cy}
        x2={px.toFixed(1)}
        y2={py.toFixed(1)}
        stroke="#FF4D1A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r="3.5" fill="#FAF9F7" />
    </svg>
  );
}

/**
 * Horizontal dot-matrix progress strip (12 dots default).
 */
export function DotMatrixProgress({ filled = 8, total = 12, accentLast = false }) {
  const safeTotal = Math.max(1, Math.min(18, total));
  const safeFilled = Math.max(0, Math.min(safeTotal, filled));
  return (
    <div
      style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap' }}
      aria-label={`${safeFilled} of ${safeTotal}`}
    >
      {Array.from({ length: safeTotal }).map((_, i) => {
        const isLast = accentLast && safeFilled > 0 && i === safeFilled - 1;
        const bg = isLast ? '#FF4D1A' : i < safeFilled ? '#111111' : '#DCDCD8';
        return (
          <span
            key={i}
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: bg,
              flexShrink: 0
            }}
          />
        );
      })}
    </div>
  );
}

/**
 * LED dot-matrix 2-digit display (used for Attendant Pre-Trip pupil count).
 */
const DIGIT_MAP = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110']
};

export function LedDotNumber({ value = 28 }) {
  const str = String(Math.max(0, Math.min(99, value))).padStart(2, '0');
  const d1 = DIGIT_MAP[str[0]] || DIGIT_MAP['0'];
  const d2 = DIGIT_MAP[str[1]] || DIGIT_MAP['0'];
  const gap = 14;
  const r = 4.6;
  const ox = 16;
  const oy = 10;

  return (
    <svg width="196" height="106" viewBox="0 0 196 106" role="img" aria-label={`${value} students`}>
      {d1.map((rowStr, row) =>
        rowStr.split('').map((bit, col) => (
          <circle
            key={`a-${row}-${col}`}
            cx={ox + col * gap}
            cy={oy + row * gap}
            r={r}
            fill={bit === '1' ? '#111111' : '#E2E2DC'}
          />
        ))
      )}
      {d2.map((rowStr, row) =>
        rowStr.split('').map((bit, col) => {
          const isAccent = bit === '1' && row === 3 && col === 2;
          return (
            <circle
              key={`b-${row}-${col}`}
              cx={ox + (col + 6) * gap}
              cy={oy + row * gap}
              r={r}
              fill={isAccent ? '#FF4D1A' : bit === '1' ? '#111111' : '#E2E2DC'}
            />
          );
        })
      )}
    </svg>
  );
}

/**
 * 7-Day 3-column circular dot-matrix bar chart with active Vermilion peak + tooltip.
 */
export function DotMatrixBarChart({ data = [], maxRows = 8 }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${data.length || 7}, minmax(0, 1fr))`,
        gap: '6px',
        alignItems: 'end',
        paddingTop: '28px'
      }}
    >
      {data.map((item) => (
        <div
          key={item.day}
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          {item.active && item.tooltip && (
            <span
              className="tabular-nums"
              style={{
                position: 'absolute',
                top: '-26px',
                background: '#111111',
                color: '#FFFFFF',
                fontSize: '10.5px',
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: '9999px',
                whiteSpace: 'nowrap'
              }}
            >
              {item.tooltip}
            </span>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {Array.from({ length: maxRows }).map((_, idx) => {
              const rowLevel = maxRows - idx;
              const isFilled = rowLevel <= item.level;
              const dotColor = isFilled ? (item.active ? '#FF4D1A' : '#111111') : '#E4E4DF';
              return (
                <div key={idx} style={{ display: 'flex', gap: '3.5px' }}>
                  {[0, 1, 2].map((c) => (
                    <span
                      key={c}
                      style={{
                        width: '5.5px',
                        height: '5.5px',
                        borderRadius: '50%',
                        background: dotColor
                      }}
                    />
                  ))}
                </div>
              );
            })}
          </div>
          <span
            style={{
              fontSize: '11px',
              fontWeight: item.active ? 700 : 500,
              color: item.active ? '#111111' : '#8E8E8A'
            }}
          >
            {item.day}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Tactile Vermilion Toggle Switch (for both light and dark bento surfaces).
 */
export function TallySwitch({ checked, onChange, label, surface = 'dark' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`tally-switch ${surface === 'light' ? 'on-light' : ''} ${checked ? 'is-on' : ''}`}
    >
      <span className="tally-switch-knob" />
    </button>
  );
}

/**
 * Full-width Segmented Pill Control (#E2E2DD Track + #111111 Active Pill).
 */
export function SegmentedPillControl({ options = [], value, onChange }) {
  return (
    <div className="tally-segmented" role="tablist">
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={`tally-segmented-btn ${isActive ? 'is-active' : ''}`}
          >
            <span>{opt.label}</span>
            {opt.badge !== undefined && (
              <span
                className="tabular-nums"
                style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '9999px',
                  background: isActive ? 'rgba(255,255,255,0.16)' : 'rgba(17,17,17,0.08)',
                  color: isActive ? '#FFFFFF' : '#5E5E5A'
                }}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Obsidian Swipe-to-Start Gesture Capsule (also triggers cleanly on click/Enter for accessibility).
 */
export function SwipeActionPill({ label = 'Swipe to start route', onConfirm }) {
  const trackRef = useRef(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startXRef = useRef(0);
  const movedRef = useRef(false);

  const getMaxTravel = () => {
    const w = trackRef.current?.clientWidth || 300;
    return Math.max(40, w - 56);
  };

  const handlePointerDown = (e) => {
    startXRef.current = e.clientX;
    movedRef.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const delta = e.clientX - startXRef.current;
    if (Math.abs(delta) > 6) movedRef.current = true;
    const clamped = Math.max(0, Math.min(getMaxTravel(), delta));
    setDragX(clamped);
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    const max = getMaxTravel();
    if (!movedRef.current || dragX >= max * 0.65) {
      setDragX(max);
      setTimeout(() => {
        setDragX(0);
        onConfirm?.();
      }, 150);
    } else {
      setDragX(0);
    }
  };

  return (
    <button
      ref={trackRef}
      type="button"
      className="tally-swipe-pill tally-press"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        setDragging(false);
        setDragX(0);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onConfirm?.();
        }
      }}
      aria-label={label}
    >
      <span
        className="tally-swipe-knob"
        style={{
          transform: `translateX(${dragX}px)`,
          transition: dragging ? 'none' : 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)'
        }}
      >
        {dragX > 20 ? <Check size={19} strokeWidth={2.5} /> : <ArrowRight size={19} strokeWidth={2.5} />}
      </span>
      <span className="tally-swipe-label">{label}</span>
      <span className="tally-swipe-chevrons" aria-hidden="true">›››</span>
    </button>
  );
}
