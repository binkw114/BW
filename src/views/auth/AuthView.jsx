import React, { useState } from 'react';
import { BusFront, ArrowRight, Users, GraduationCap, ShieldCheck, Check, Route } from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';
import LiveMap from '../../components/map/LiveMap';
import { Badge } from '../../components/common/WorkspaceUI';

const profiles = [
  { role: 'parent', title: 'Parent', name: 'Rajesh Sharma', description: "Aarav's school journey", icon: Users },
  { role: 'teacher', title: 'Attendant', name: 'Priya Sen', description: 'Bus 04 · Route 4', icon: GraduationCap },
  { role: 'admin', title: 'Administrator', name: 'Transport team', description: 'DPS Dwarka fleet', icon: ShieldCheck },
];
export default function AuthView() {
  const { login } = useFleet();
  const [role, setRole] = useState('parent');
  const selected = profiles.find((profile) => profile.role === role);
  return <div className="auth-layout">
    <div className="auth-map"><LiveMap /><div className="auth-map-brand"><span className="brand-symbol"><BusFront size={25} /></span>buswink.</div><div className="auth-caption"><Badge tone="green" dot>Connected journeys</Badge><h1>DPS Dwarka</h1><p>A little more peace of mind.</p></div></div>
    <main className="auth-panel"><div className="auth-content"><span className="auth-small-brand"><BusFront size={26} />buswink.</span><Badge>Demo workspace</Badge><h2>Welcome aboard.</h2><p className="auth-subtitle">Your school community. One connected journey.</p><fieldset className="profile-options"><legend>Choose your workspace</legend>{profiles.map(({ role: key, title, name, description, icon: Icon }) => <label key={key} className={'profile-option' + (role === key ? ' selected' : '')}><input type="radio" name="role" value={key} checked={role === key} onChange={() => setRole(key)} /><span className="profile-option-icon"><Icon size={22} /></span><span><strong>{title}</strong><small>{name} · {description}</small></span><span className="radio-indicator">{role === key && <Check size={12} />}</span></label>)}</fieldset><button className="button primary auth-submit" onClick={() => login({ role, name: selected.name, studentName: 'Aarav Sharma', assignedBus: 'Bus 04' })}>Enter {selected.title.toLowerCase()} workspace<ArrowRight size={18} /></button><p className="auth-demo-note">Sample profiles and simulated journeys.<br />No password or personal information needed.</p></div><footer><Route size={16} /><span>Thoughtfully connected, from home to school.</span></footer></main>
  </div>;
}
