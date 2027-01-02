import React, { useState } from 'react';
import { useFleet } from '../../contexts/FleetContext';
import { Lock, User, Building2, ArrowRight } from 'lucide-react';

export default function LoginGate() {
  const { signIn } = useFleet();
  const [schoolCode, setSchoolCode] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await signIn(identifier, password, schoolCode);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Invalid credentials. Please check your School Code, Reg No / Email, and password.');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        background: 'linear-gradient(180deg, #050711 0%, #1237B5 48%, #DCE9FF 82%, #FFFFFF 100%)'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '400px',
          background: '#FFFFFF',
          borderRadius: '28px',
          padding: '28px 24px',
          boxShadow: '0 24px 60px rgba(5, 7, 17, 0.24)',
          border: '1px solid rgba(17, 17, 17, 0.06)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: '#111111',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '15px',
              letterSpacing: '-0.04em'
            }}
          >
            Bw<span style={{ color: '#FF4D1A' }}>°</span>
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#111111', letterSpacing: '-0.03em' }}>
              BusWink<span style={{ color: '#FF4D1A' }}>°</span>
            </h1>
            <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>School Transit Sign In</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>
              School Code <span style={{ fontWeight: 400, color: '#94A3B8' }}>(optional for email / HQ login)</span>
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 12px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#F8FAFC' }}>
              <Building2 size={16} color="#64748B" />
              <input
                type="text"
                value={schoolCode}
                onChange={(e) => setSchoolCode(e.target.value.toUpperCase())}
                placeholder="e.g. DPS-DWK"
                autoComplete="organization"
                style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '14px', color: '#111111', letterSpacing: '0.02em' }}
              />
            </div>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>Student Reg No or School Email</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 12px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#F8FAFC' }}>
              <User size={16} color="#64748B" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. STU-9921 or parent@school.edu"
                autoComplete="username"
                required
                style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '14px', color: '#111111' }}
              />
            </div>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>Password</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 12px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#F8FAFC' }}>
              <Lock size={16} color="#64748B" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '14px', color: '#111111' }}
              />
            </div>
          </label>

          {error && (
            <div
              role="alert"
              style={{
                background: '#FEF2F2',
                color: '#991B1B',
                border: '1px solid #FECACA',
                borderRadius: '12px',
                padding: '10px 12px',
                fontSize: '12.5px',
                fontWeight: 600
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              marginTop: '4px',
              width: '100%',
              padding: '13px 16px',
              borderRadius: '14px',
              border: 'none',
              background: '#111111',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: submitting ? 'wait' : 'pointer',
              opacity: submitting ? 0.75 : 1
            }}
          >
            <span>{submitting ? 'Signing in…' : 'Sign In'}</span>
            <ArrowRight size={16} color="#FF4D1A" />
          </button>
        </form>

        <p style={{ margin: '16px 0 0', fontSize: '11.5px', color: '#64748B', textAlign: 'center' }}>
          Accounts are provisioned by your school transport office.
        </p>
      </div>
    </div>
  );
}
