import React, { useState } from 'react';
import {
  Navigation,
  Clock,
  UserCheck,
  ShieldAlert,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  X,
  Sparkles
} from 'lucide-react';

const ONBOARDING_STEPS = [
  {
    id: 1,
    icon: Navigation,
    title: "Live High-Precision Road GPS",
    subtitle: "Real-time street telemetry along the exact road grid",
    description: "Watch your child's bus navigate along the actual asphalt curves of Dwarka with road-snapped precision and zero building overlaps.",
    accentColor: "#F59E0B",
    accentBg: "linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)",
    badge: "100% Road Snapped"
  },
  {
    id: 2,
    icon: Clock,
    title: "Live Stop ETAs & Geofence Chimes",
    subtitle: "Accurate arrival countdowns & audible chimes",
    description: "Receive live minute-by-minute countdowns and an audible 3-tone chime when the bus enters within 500 meters of your designated stop.",
    accentColor: "#0284C7",
    accentBg: "linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)",
    badge: "Audible Geofence"
  },
  {
    id: 3,
    icon: UserCheck,
    title: "1-Tap Attendance & Contact",
    subtitle: "Direct communication with verified attendants",
    description: "Onboard bus attendants record student boarding in real-time. Parents can call the attendant directly with a single tap.",
    accentColor: "#10B981",
    accentBg: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)",
    badge: "Verified Staff"
  },
  {
    id: 4,
    icon: ShieldAlert,
    title: "SOS & Rescue Bus Fleet Radar",
    subtitle: "Rapid emergency takeover protocols",
    description: "If a vehicle experiences a delay or breakdown, admin dispatches a rescue bus with 1-click route handover and instant parent notification.",
    accentColor: "#EF4444",
    accentBg: "linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)",
    badge: "Emergency Fleet"
  }
];

export default function OnboardingModal({ isOpen, onClose }) {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const step = ONBOARDING_STEPS[currentStep];
  const IconComponent = step.icon;
  const isLast = currentStep === ONBOARDING_STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      localStorage.setItem('hopon_onboarding_completed', 'true');
      onClose();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('hopon_onboarding_completed', 'true');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(15, 23, 42, 0.7)',
        backdropFilter: 'blur(10px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}
    >
      <div
        className="glass-card"
        style={{
          maxWidth: '460px',
          width: '100%',
          background: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative'
        }}
      >
        {/* Header with Skip Button */}
        <div
          style={{
            padding: '1.25rem 1.5rem 0.5rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={16} color="#F59E0B" />
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Step {currentStep + 1} of {ONBOARDING_STEPS.length}
            </span>
          </div>

          <button
            onClick={handleSkip}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 'var(--radius-xs)'
            }}
          >
            Skip Tour
          </button>
        </div>

        {/* Feature Hero Card */}
        <div style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: step.accentBg,
              color: step.accentColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem auto',
              boxShadow: `0 8px 20px -4px ${step.accentColor}33`,
              transition: 'all 0.3s ease'
            }}
          >
            <IconComponent size={40} strokeWidth={2.2} />
          </div>

          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              color: step.accentColor,
              background: `${step.accentColor}18`,
              border: `1px solid ${step.accentColor}33`,
              padding: '3px 8px',
              borderRadius: 'var(--radius-full)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em'
            }}
          >
            {step.badge}
          </span>

          <h2
            id="onboarding-modal-title"
            style={{
              fontSize: '1.25rem',
              fontWeight: 900,
              color: 'var(--text-pure)',
              marginTop: '0.75rem',
              marginBottom: '0.35rem'
            }}
          >
            {step.title}
          </h2>

          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: step.accentColor, marginBottom: '0.75rem' }}>
            {step.subtitle}
          </div>

          <p
            style={{
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.55,
              margin: 0
            }}
          >
            {step.description}
          </p>
        </div>

        {/* Step Indicator Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: '1.25rem' }}>
          {ONBOARDING_STEPS.map((_, idx) => (
            <div
              key={idx}
              onClick={() => setCurrentStep(idx)}
              style={{
                width: idx === currentStep ? '24px' : '7px',
                height: '7px',
                borderRadius: '99px',
                background: idx === currentStep ? 'var(--primary-amber)' : '#E2E8F0',
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            />
          ))}
        </div>

        {/* Footer Navigation Controls */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-surface-subtle)'
          }}
        >
          <button
            onClick={handlePrev}
            disabled={currentStep === 0}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-subtle)',
              padding: '0.55rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: currentStep === 0 ? 'var(--text-muted)' : 'var(--text-primary)',
              cursor: currentStep === 0 ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              opacity: currentStep === 0 ? 0.4 : 1
            }}
          >
            <ChevronLeft size={16} /> Back
          </button>

          <button
            className="btn-amber"
            onClick={handleNext}
            style={{ fontSize: '0.85rem', padding: '0.55rem 1.35rem' }}
          >
            {isLast ? (
              <>
                <CheckCircle2 size={16} /> Get Started
              </>
            ) : (
              <>
                Next <ChevronRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
