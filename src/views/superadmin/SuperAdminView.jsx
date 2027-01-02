import React, { useRef, useState } from 'react';
import { useFleet } from '../../contexts/FleetContext';
import {
  Building2,
  Plus,
  Upload,
  Download,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  AlertTriangle,
  Users,
  Bus,
  ShieldCheck
} from 'lucide-react';
import { parseRosterCsv, normalizeSchoolCode, SAMPLE_ROSTER_CSV } from '../../services/csvImport';

export default function SuperAdminView({ onNavigate }) {
  const {
    schools,
    activeSchoolId,
    setActiveSchoolId,
    addSchool,
    toggleSchoolStatus,
    importStudents,
    students,
    fleetMeta,
    setCurrentRole
  } = useFleet();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [city, setCity] = useState('');
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  const [csvErrors, setCsvErrors] = useState([]);
  const [csvPreview, setCsvPreview] = useState([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

  const activeCount = schools.filter((s) => s.status === 'ACTIVE').length;
  const pausedCount = schools.length - activeCount;

  const handleAddSchool = async (e) => {
    e.preventDefault();
    setFormError('');
    setFeedback('');
    setSaving(true);
    const res = await addSchool({ name, code, city });
    setSaving(false);
    if (!res.ok) {
      setFormError(res.error || 'Could not create school.');
      return;
    }
    setName('');
    setCode('');
    setCity('');
    setFeedback(
      res.localOnly
        ? `Added ${res.school.name} (${res.school.code}) locally — run buswink_multitenant.sql in Supabase to sync across devices.`
        : `Created ${res.school.name} (${res.school.code}) in Supabase.`
    );
  };

  const handleDownloadSample = () => {
    const url = URL.createObjectURL(new Blob([SAMPLE_ROSTER_CSV], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'buswink-sample-students.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvErrors([]);
    setCsvPreview([]);
    setFeedback('');
    try {
      const text = await file.text();
      const { students: parsed, errors } = parseRosterCsv(text, activeSchoolId);
      setCsvPreview(parsed);
      setCsvErrors(errors);
    } catch {
      setCsvErrors(['Could not read CSV file. Please upload a valid UTF-8 .csv file.']);
    }
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (!csvPreview.length) return;
    setImporting(true);
    const res = await importStudents(csvPreview);
    setImporting(false);
    if (res.ok) {
      setFeedback(
        `Imported ${res.count} students into ${schools.find((s) => s.id === activeSchoolId)?.name || 'school'}${
          res.synced ? ' (synced to Supabase).' : ' (saved locally).'
        }`
      );
      setCsvPreview([]);
      setCsvErrors([]);
    }
  };

  return (
    <div className="mockup-page-container role-admin admin-subpage-container">
      {/* HQ Obsidian Hero Card */}
      <section className="tally-obsidian-card tally-dot-dark" style={{ gap: '16px', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '12px',
                background: '#FFFFFF',
                color: '#111111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '14px'
              }}
            >
              Bw<span style={{ color: '#FF4D1A' }}>°</span>
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#9A9A96', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Founder HQ Console
              </span>
              <h1 style={{ margin: '2px 0 0', fontSize: '20px', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
                Multi-School Control
              </h1>
            </div>
          </div>
          <span className="tally-signal-badge" style={{ padding: '5px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <ShieldCheck size={13} />
            Super Admin
          </span>
        </div>

        <div className="tabular-nums" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
          <div style={{ background: '#222220', borderRadius: '14px', padding: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <span style={{ fontSize: '11px', color: '#9A9A96' }}>Schools</span>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#FFFFFF', marginTop: '2px' }}>{schools.length}</div>
            <span style={{ fontSize: '10.5px', color: '#10B981', fontWeight: 600 }}>{activeCount} active · {pausedCount} paused</span>
          </div>
          <div style={{ background: '#222220', borderRadius: '14px', padding: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <span style={{ fontSize: '11px', color: '#9A9A96' }}>Fleet Buses</span>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#FFFFFF', marginTop: '2px' }}>{fleetMeta.length}</div>
            <span style={{ fontSize: '10.5px', color: '#D4D4CE' }}>Active tenant</span>
          </div>
          <div style={{ background: '#222220', borderRadius: '14px', padding: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <span style={{ fontSize: '11px', color: '#9A9A96' }}>Students</span>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#FFFFFF', marginTop: '2px' }}>{students.length}</div>
            <span style={{ fontSize: '10.5px', color: '#D4D4CE' }}>Onboarded</span>
          </div>
        </div>
      </section>

      {feedback && (
        <div
          role="status"
          style={{
            background: '#EDF6F2',
            color: '#2E6856',
            border: '1px solid #C6E7D9',
            borderRadius: '14px',
            padding: '12px 14px',
            fontSize: '12.5px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px'
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} />
            {feedback}
          </span>
          <button type="button" onClick={() => setFeedback('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2E6856', fontWeight: 700 }}>
            ✕
          </button>
        </div>
      )}

      {/* 1. Onboard New School Form */}
      <section className="tally-card" style={{ gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#111111' }}>Add New School</h2>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#787670' }}>
              Each school gets an isolated tenant code (e.g. DPS-DWK) for parent logins.
            </p>
          </div>
          <Building2 size={18} color="#FF4D1A" />
        </div>

        <form onSubmit={handleAddSchool} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="School Name (e.g. St. Xavier's Academy)"
            maxLength={80}
            required
            style={{ padding: '11px 12px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '13.5px', color: '#111111' }}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(normalizeSchoolCode(e.target.value))}
              placeholder="Code (e.g. SXA-BLR)"
              maxLength={20}
              required
              style={{ padding: '11px 12px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '13.5px', color: '#111111', fontFamily: 'monospace' }}
            />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City (e.g. Bengaluru)"
              maxLength={50}
              style={{ padding: '11px 12px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '13.5px', color: '#111111' }}
            />
          </div>

          {formError && (
            <div role="alert" style={{ background: '#FEF2F2', color: '#991B1B', border: '1px solid #FECACA', borderRadius: '10px', padding: '9px 12px', fontSize: '12px', fontWeight: 600 }}>
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '12px 14px',
              borderRadius: '12px',
              border: 'none',
              background: '#111111',
              color: '#FFFFFF',
              fontSize: '13.5px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              cursor: saving ? 'wait' : 'pointer'
            }}
          >
            <Plus size={16} color="#FF4D1A" />
            <span>{saving ? 'Creating school…' : 'Create School Tenant'}</span>
          </button>
        </form>
      </section>

      {/* 2. Onboarded Schools Directory */}
      <section className="tally-card" style={{ gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#111111' }}>
            Registered Schools ({schools.length})
          </h2>
          <span style={{ fontSize: '11.5px', color: '#787670' }}>Tap to select tenant</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {schools.map((sch) => {
            const isSelected = sch.id === activeSchoolId;
            const isActive = sch.status === 'ACTIVE';
            return (
              <div
                key={sch.id}
                onClick={() => setActiveSchoolId(sch.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveSchoolId(sch.id); }}
                style={{
                  padding: '14px',
                  borderRadius: '16px',
                  border: isSelected ? '1.5px solid #111111' : '1px solid #EDEBE6',
                  background: isSelected ? '#F8FAFC' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  cursor: 'pointer'
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '14px', color: '#111111', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }}>
                      {sch.name}
                    </strong>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 7px', borderRadius: '6px', background: '#EFEFEB', color: '#111111', fontFamily: 'monospace' }}>
                      {sch.code}
                    </span>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '9999px',
                        background: isActive ? '#EDF6F2' : '#FEF2F2',
                        color: isActive ? '#2E6856' : '#991B1B'
                      }}
                    >
                      {isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#787670', marginTop: '3px' }}>
                    {sch.city || 'India'} · Login domain: <span style={{ fontFamily: 'monospace' }}>*.{sch.code.toLowerCase()}@buswink.school</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSchoolStatus(sch.id);
                    }}
                    title={isActive ? 'Pause school access' : 'Reactivate school'}
                    style={{
                      padding: '7px 10px',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      color: isActive ? '#991B1B' : '#2E6856',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    {isActive ? <PauseCircle size={13} /> : <PlayCircle size={13} />}
                    <span>{isActive ? 'Pause' : 'Resume'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Bulk CSV Student Roster Import for Selected School */}
      <section className="tally-card" style={{ gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#111111' }}>
              Bulk CSV Roster Import
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#787670' }}>
              Target tenant: <strong>{schools.find((s) => s.id === activeSchoolId)?.name || 'Selected School'}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadSample}
            style={{
              padding: '7px 10px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              background: '#FFFFFF',
              color: '#111111',
              fontSize: '11.5px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              cursor: 'pointer'
            }}
          >
            <Download size={13} />
            <span>Sample CSV</span>
          </button>
        </div>

        <input ref={fileInputRef} type="file" accept=".csv,text/csv" onChange={handleFileChange} style={{ display: 'none' }} />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              padding: '12px',
              borderRadius: '12px',
              border: '1.5px dashed #CBD5E1',
              background: '#F8FAFC',
              color: '#111111',
              fontSize: '13px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              cursor: 'pointer'
            }}
          >
            <Upload size={15} color="#FF4D1A" />
            <span>Upload students.csv</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onNavigate) onNavigate('roster', 'admin');
              else setCurrentRole('admin');
            }}
            style={{
              padding: '12px',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              background: '#FFFFFF',
              color: '#111111',
              fontSize: '13px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              cursor: 'pointer'
            }}
          >
            <Users size={15} />
            <span>Open School Admin</span>
          </button>
        </div>

        {csvErrors.length > 0 && (
          <div role="alert" style={{ background: '#FEF2F2', color: '#991B1B', border: '1px solid #FECACA', borderRadius: '12px', padding: '10px 12px', fontSize: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, marginBottom: '4px' }}>
              <AlertTriangle size={14} />
              <span>CSV Validation Issues ({csvErrors.length})</span>
            </div>
            <ul style={{ margin: 0, paddingLeft: '18px' }}>
              {csvErrors.slice(0, 5).map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {csvPreview.length > 0 && (
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ fontSize: '13px', color: '#111111' }}>
                Ready to import {csvPreview.length} students
              </strong>
              <button
                type="button"
                onClick={handleConfirmImport}
                disabled={importing}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#10B981',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: importing ? 'wait' : 'pointer'
                }}
              >
                {importing ? 'Importing…' : `Import ${csvPreview.length} Rows`}
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '150px', overflowY: 'auto' }}>
              {csvPreview.slice(0, 6).map((row) => (
                <div key={row.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#334155', padding: '4px 0', borderBottom: '1px solid #E2E8F0' }}>
                  <span><strong>{row.name}</strong> · {row.grade}</span>
                  <span style={{ color: '#64748B' }}>{row.busNumber} · {row.accessKey}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* shortcut: creating Auth users with passwords requires a server-side Supabase service_role Edge Function; keep service_role off the frontend */}
        <p style={{ margin: 0, fontSize: '11.5px', color: '#787670', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Bus size={13} />
          <span>Tip: Provision each school&apos;s first Admin login in Supabase Auth &rarr; Users, then map their UUID in <code>bw_profiles</code>.</span>
        </p>
      </section>
    </div>
  );
}
