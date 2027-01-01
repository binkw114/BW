import React from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';

export default function PhoneFrame({ children }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 'calc(100vh - 65px)',
        width: '100vw',
        background: 'radial-gradient(circle at 50% 30%, #F1F5F9 0%, #E2E8F0 100%)',
        overflow: 'hidden',
        padding: '16px'
      }}
    >
      {/* 3D Titanium Smartphone Chassis */}
      <div
        style={{
          width: '395px',
          height: '812px',
          maxHeight: '92vh',
          background: '#0F172A',
          borderRadius: '52px',
          padding: '11px',
          boxShadow:
            '0 30px 80px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(15, 23, 42, 0.15), inset 0 0 0 2px rgba(255, 255, 255, 0.1)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Inner Screen Display */}
        <div
          style={{
            flex: 1,
            background: 'var(--bg-app)',
            borderRadius: '42px',
            overflow: 'hidden',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* iOS Top Status Bar & Dynamic Island */}
          <div
            style={{
              height: '44px',
              padding: '0 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'relative',
              zIndex: 1500,
              background: 'transparent',
              fontSize: '0.78rem',
              fontWeight: 800,
              color: '#0F172A'
            }}
          >
            {/* Time */}
            <span>9:41</span>

            {/* Dynamic Island Pill */}
            <div
              style={{
                position: 'absolute',
                top: '9px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '100px',
                height: '24px',
                background: '#000000',
                borderRadius: '99px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
              }}
            >
              {/* Subtle camera sensor dot */}
              <div
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  background: '#1E293B',
                  marginLeft: 'auto',
                  marginRight: '8px'
                }}
              />
            </div>

            {/* Status Icons: Signal, Wifi, Battery */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Signal size={13} color="#0F172A" />
              <Wifi size={13} color="#0F172A" />
              <Battery size={15} color="#0F172A" />
            </div>
          </div>

          {/* Phone App Content Viewport */}
          <div
            style={{
              flex: 1,
              position: 'relative',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {children}
          </div>

          {/* Bottom iOS Home Indicator Bar */}
          <div
            style={{
              height: '20px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              bottom: 0,
              left: 0,
              zIndex: 1500,
              pointerEvents: 'none'
            }}
          >
            <div
              style={{
                width: '130px',
                height: '4.5px',
                background: '#0F172A',
                borderRadius: '99px',
                opacity: 0.8
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
