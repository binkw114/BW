import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, CalendarDays, ShieldCheck, Bell, Check, Search, UserRound, Info } from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';

export function IconButton({ label, className = '', children, ...props }) {
  return <button type="button" className={'icon-button ' + className} aria-label={label} title={label} {...props}>{children}</button>;
}
export function Avatar({ name = '', small = false, tone = '' }) {
  return <span aria-hidden="true" className={'avatar ' + tone + (small ? ' small' : '')}>{name.split(' ').filter(Boolean).slice(0, 2).map((word) => word[0]).join('')}</span>;
}
export function Badge({ tone = 'neutral', children, dot = false }) {
  return <span className={'status-badge ' + tone}>{dot && <span className="status-dot" />}{children}</span>;
}
export function PageHeading({ title, description, children }) {
  return <div className="page-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div><div className="heading-actions">{children || <span className="date-label"><CalendarDays size={16} />{new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>}</div></div>;
}
export function SearchField({ value, onChange, placeholder = 'Search', label }) {
  return <label className="search-field"><Search size={17} /><input aria-label={label || placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />{value && <button type="button" aria-label="Clear search" onClick={() => onChange('')}><X size={15} /></button>}</label>;
}
export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { const dialog = ref.current; dialog.showModal(); return () => dialog.close(); }, []);
  return createPortal(<dialog ref={ref} aria-label={title} className="modal" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) { const r = ref.current.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose(); } }}><div className="modal-heading"><h2>{title}</h2><IconButton label="Close dialog" onClick={onClose}><X size={20} /></IconButton></div>{children}</dialog>, document.body);
}
export function Status({ value }) {
  const labels = { LIVE: ['green', 'On route'], TRAFFIC_DELAY: ['amber', 'Traffic delay'], BREAKDOWN: ['red', 'Assistance needed'], SCHEDULED: ['neutral', 'Scheduled'], STANDBY: ['blue', 'Standby'], RESCUED_TRANSFERRED: ['neutral', 'Transferred'], BOARDED: ['green', 'On board'], NOT_BOARDED: ['amber', 'Awaiting pickup'], ABSENT: ['neutral', 'Absent'], ON_DUTY: ['green', 'On duty'], AVAILABLE_SUBSTITUTE: ['blue', 'Available'], ON_LEAVE: ['neutral', 'On leave'] };
  const [tone, label] = labels[value] || ['neutral', value];
  return <Badge tone={tone} dot>{label}</Badge>;
}
export function SettingsView() {
  const { user, currentRole, school } = useFleet();
  const [preferences, setPreferences] = useState(() => { try { return JSON.parse(localStorage.getItem('hopon_preferences')) || { arrival: true, boarding: true, motion: false }; } catch { return { arrival: true, boarding: true, motion: false }; } });
  const [saved, setSaved] = useState(false);
  const save = (e) => { e.preventDefault(); try { localStorage.setItem('hopon_preferences', JSON.stringify(preferences)); window.dispatchEvent(new Event('hopon-preferences')); setSaved(true); } catch { setSaved(false); } };
  return <><PageHeading title="Settings" description="Your profile and journey preferences." /><form className="settings-form" onSubmit={save}><section className="settings-section"><div><UserRound size={22} /><h2>Profile</h2><p>Your current school workspace.</p></div><div className="settings-fields"><label>Account name<input readOnly value={user?.name || 'Transport team'} /></label><label>School<input readOnly value={school.name} /></label><label>Workspace<input readOnly value={currentRole === 'teacher' ? 'Attendant' : currentRole} /></label></div></section><section className="settings-section"><div><Bell size={22} /><h2>Journey notifications</h2><p>Choose which journey alerts you receive.</p></div><div className="settings-fields">{[['arrival', 'Arrival alerts', 'An alert when the bus approaches your stop.'], ['boarding', 'Boarding updates', 'Confirmation when a child boards the bus.'], ['motion', 'Reduce animation', 'Limit motion and celebration effects.']].map(([key, label, description]) => <label className="switch-row" key={key}><span><strong>{label}</strong><small>{description}</small></span><input type="checkbox" role="switch" checked={preferences[key]} onChange={(e) => { setPreferences({ ...preferences, [key]: e.target.checked }); setSaved(false); }} /></label>)}</div></section><section className="settings-section"><div><ShieldCheck size={22} /><h2>Workspace privacy</h2></div><div className="settings-fields"><p className="muted">This is a demonstration workspace. Profile, attendance and preferences are stored in this browser. Live locations are simulated and no secure school account is connected.</p><p className="inline-note"><Info size={17} />Use sample information in this workspace.</p></div></section><div className="form-footer">{saved && <span role="status" className="success-text"><Check size={16} />Preferences saved</span>}<button className="button primary" type="submit">Save preferences</button></div></form></>;
}
