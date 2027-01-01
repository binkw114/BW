import React, { useEffect, useState } from 'react';
import { useFleet, useTelemetry } from '../../contexts/FleetContext';
import LiveMap from '../../components/map/LiveMap';
import { calculateDistance } from '../../services/motionEngine';
import { Modal } from '../../components/common/WorkspaceUI';
import {
  RadialTickGauge,
  SegmentedPillControl,
  TallySwitch
} from '../../components/common/TallyPrimitives';
import {
  Phone,
  MessageSquare,
  Share2,
  Copy,
  ExternalLink,
  Send,
  Check,
  MapPin,
  Clock,
  Route,
  ShieldCheck,
  AlertTriangle,
  Bell,
  ArrowUpRight
} from 'lucide-react';

export default function ParentPortal({ page, onNavigate }) {
  const {
    stops,
    students,
    selectedStudent,
    setSelectedStudent,
    activeShift,
    completedStopIds
  } = useFleet();
  const {
    fleet,
    rescueBusAssigned,
    breakdownActive,
    trafficJamActive,
    activeSpeedWarning
  } = useTelemetry();

  const child = students.find((s) => s.id === selectedStudent?.id) || students[0];
  const bus = fleet.find((item) => item.id === (rescueBusAssigned ? 'bus-22' : child.busId)) || fleet[0];
  const stop = stops.find((item) => item.id === child.stopId) || stops[0];
  const morning = activeShift === 'morning';

  const distance = calculateDistance(bus.currentLat, bus.currentLng, stop.lat, stop.lng);
  const speed = bus.currentSpeed > 5 ? bus.currentSpeed : 25;
  const eta = Math.max(1, Math.round((distance / speed) * 60));

  const now = new Date();
  const arrivalDate = new Date(now.getTime() + eta * 60000);
  const arrivalTime = arrivalDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const routeNumber = bus.routeId?.replace(/^route-0?/, '') || '4';
  const boarded = child.status === 'BOARDED';
  const absent = child.status === 'ABSENT';

  const [proximityEnabled, setProximityEnabled] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(page === 'messages');

  useEffect(() => {
    if (page === 'messages') setChatOpen(true);
  }, [page]);

  const handleCloseChat = () => {
    setChatOpen(false);
    if (page === 'messages' && onNavigate) onNavigate('tracking');
  };

  const [copyStatus, setCopyStatus] = useState('');
  const [messageText, setMessageText] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      from: 'attendant',
      name: bus.assignedTeacher,
      text: `Good morning! Bus ${routeNumber} has departed the depot. All systems nominal.`,
      time: '07:12 AM'
    },
    {
      id: 2,
      from: 'parent',
      name: 'You',
      text: `Good morning! ${child.name.split(' ')[0]} is waiting at ${stop.name.split(' (')[0]}.`,
      time: '07:15 AM'
    }
  ]);

  const directionsURL = `https://www.google.com/maps/dir/?api=1&destination=${stop.lat},${stop.lng}`;

  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!messageText.trim()) return;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages((prev) => [...prev, { id: Date.now(), from: 'parent', name: 'You', text: messageText.trim(), time }]);
    setMessageText('');

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          from: 'attendant',
          name: bus.assignedTeacher,
          text: `Got it! We are ${eta} mins away from ${stop.name.split(' (')[0]}.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 900);
  };

  const copyLocation = async () => {
    try {
      await navigator.clipboard.writeText(`${stop.name} (${stop.lat}, ${stop.lng})`);
      setCopyStatus('Coordinates copied');
      setTimeout(() => setCopyStatus(''), 2500);
    } catch {
      setCopyStatus('Copy failed');
    }
  };

  const stopIndex = Math.max(0, stops.findIndex((s) => s.id === stop.id));
  const totalStops = stops.length;
  const progressPercent = Math.min(100, Math.round(((stopIndex + 0.6) / Math.max(1, totalStops)) * 100));

  return (
    <div className="clay-main-container parent-track-screen">
      {/* 1. Live Interactive Transit Map */}
      <section className="parent-fullscreen-map-hero">
        <LiveMap focusedBusId={bus.id} height="100%" />

        <div className="map-floating-top-hud">
          <div className="map-hud-speed-pill">
            <span className="map-live-pulse-dot" />
            <span>{bus.busNumber} · {bus.currentSpeed} km/h</span>
          </div>
        </div>
      </section>

      {/* 2. Scrollable Telemetry & Route Content */}
      <div className="parent-track-scroll-content">
        {/* Two-Tone Split Headline */}
        <div className="tally-split-headline">
          <h1>Live route</h1>
          <span className="tally-h1-muted">{morning ? 'this morning.' : 'this afternoon.'}</span>
        </div>

        {/* Sibling Switcher + Active Student Card */}
        <section className="tally-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
              <div className="tally-avatar" style={{ width: '44px', height: '44px', fontSize: '14px' }}>
                {child.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <strong style={{ fontSize: '15px', fontWeight: 700, color: '#111111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {child.name}
                </strong>
                <span style={{ fontSize: '12px', color: '#8E8E8A', marginTop: '2px' }}>
                  {child.grade} · {stop.name.split(' (')[0]}
                </span>
              </div>
            </div>

            <span
              style={{
                padding: '5px 11px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 600,
                background: boarded ? '#111111' : absent ? '#FEF2F2' : '#FFF0EB',
                color: boarded ? '#FFFFFF' : absent ? '#DC2626' : '#FF4D1A',
                border: absent ? '1px solid #FECACA' : 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                flexShrink: 0
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: boarded ? '#FF4D1A' : absent ? '#DC2626' : '#FF4D1A'
                }}
              />
              <span>{boarded ? 'Onboard' : absent ? 'Absent' : 'Awaiting'}</span>
            </span>
          </div>

          <SegmentedPillControl
            value={child.id}
            onChange={(id) => {
              const found = students.find((s) => s.id === id);
              if (found) setSelectedStudent(found);
            }}
            options={students.slice(0, 3).map((stu) => ({
              value: stu.id,
              label: stu.name.split(' ')[0],
              badge: stu.grade.replace(/^(Class|Grade)\s+/i, '')
            }))}
          />
        </section>

        {/* Emergency / Delay Banner */}
        {(breakdownActive || trafficJamActive || rescueBusAssigned || activeSpeedWarning) && (
          <div
            style={{
              background: breakdownActive ? '#FEF2F2' : '#FFF0EB',
              color: breakdownActive ? '#991B1B' : '#9A2C0E',
              border: `1px solid ${breakdownActive ? '#FECACA' : 'rgba(255, 77, 26, 0.22)'}`,
              borderRadius: '18px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <AlertTriangle size={18} color={breakdownActive ? '#DC2626' : '#FF4D1A'} />
            <span style={{ fontSize: '13px', fontWeight: 600, flex: 1 }}>
              {breakdownActive
                ? 'Mechanical assistance requested. Standby Rescue Bus 22 is covering.'
                : trafficJamActive
                ? 'Traffic slowdown on Route 4. Arrival estimate adjusted.'
                : rescueBusAssigned
                ? 'Rescue Bus 22 is currently active on this route.'
                : activeSpeedWarning?.message}
            </span>
          </div>
        )}

        {/* 3. Obsidian ETA Telemetry Hero Card + Radial Watch-Tick Dial */}
        <section className="tally-obsidian-card tally-dot-dark">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#9A9A96', fontWeight: 500 }}>
              <Clock size={14} />
              <span>Estimated arrival</span>
            </span>
            <span className="tally-dark-pill tabular-nums" style={{ cursor: 'default' }}>
              Live telemetry
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div style={{ minWidth: 0 }}>
              <div className="tally-hero-figure">
                <span className="figure-main">{eta}</span>
                <span className="figure-sub">min</span>
              </div>
              <p className="tabular-nums" style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', marginTop: '8px' }}>
                Arriving ~{arrivalTime}
              </p>
              <div className="tally-signal-badge tabular-nums" style={{ marginTop: '8px' }}>
                <ArrowUpRight size={13} />
                <span>{distance.toFixed(1)} km · {bus.currentSpeed} km/h</span>
              </div>
            </div>

            <div
              style={{
                background: '#FAF9F7',
                borderRadius: '20px',
                padding: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
                flexShrink: 0
              }}
            >
              <RadialTickGauge percent={progressPercent} size={86} />
              <span className="tabular-nums" style={{ fontSize: '11px', fontWeight: 700, color: '#111111' }}>
                {progressPercent}%
              </span>
            </div>
          </div>

          <div className="tally-hero-footer tabular-nums">
            <span>Next: <strong>{stop.name.split(' (')[0]}</strong></span>
            <span>~{eta} min</span>
          </div>
        </section>

        {/* 4. Quick Action Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <a href={`tel:${bus.teacherPhone}`} className="tally-btn-primary" style={{ flex: 1 }}>
            <Phone size={16} />
            <span>Call {bus.assignedTeacher.split(' ')[0]}</span>
          </a>

          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="tally-btn-secondary"
            style={{ flex: 1 }}
          >
            <MessageSquare size={16} />
            <span>Message</span>
          </button>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="tally-circle-btn"
            style={{ width: '46px', height: '46px' }}
            title="Share pickup coordinates"
            aria-label="Share pickup coordinates"
          >
            <Share2 size={17} />
          </button>
        </div>

        {/* 5. Route Checklist Timeline */}
        <section className="tally-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Route size={17} color="#111111" />
              <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#111111', margin: 0 }}>
                {morning ? 'Morning checklist' : 'Afternoon checklist'}
              </h2>
            </div>
            <span className="tabular-nums" style={{ fontSize: '12px', fontWeight: 500, color: '#8E8E8A' }}>
              Stop {stopIndex + 1} of {totalStops}
            </span>
          </div>

          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '14px', paddingLeft: '6px' }}>
            <div
              style={{
                position: 'absolute',
                left: '17px',
                top: '14px',
                bottom: '14px',
                width: '2px',
                background: '#E2E2DD',
                borderRadius: '9999px'
              }}
            />

            {stops.map((s, idx) => {
              const isChildStop = s.id === stop.id;
              const isFinished = completedStopIds.includes(s.id) || idx < stopIndex;
              const isNext = idx === stopIndex;

              return (
                <div key={s.id} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', zIndex: 2 }}>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: isFinished ? '#111111' : isNext ? '#FFF0EB' : '#EFEFEB',
                      color: isFinished ? '#FFFFFF' : '#111111',
                      border: isNext ? '2px solid #FF4D1A' : '1px solid rgba(17,17,17,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {isFinished ? (
                      <Check size={13} strokeWidth={2.8} />
                    ) : isNext ? (
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#FF4D1A' }} />
                    ) : (
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#C6C6C0' }} />
                    )}
                  </div>

                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      minWidth: 0,
                      background: isNext ? '#FFFFFF' : 'transparent',
                      border: isNext ? '1px solid rgba(17,17,17,0.06)' : 'none',
                      padding: isNext ? '9px 12px' : '2px 0',
                      borderRadius: isNext ? '14px' : '0'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '13px', fontWeight: isNext ? 700 : 600, color: '#111111' }}>
                          {s.name.split(' (')[0]}
                        </span>
                        {isChildStop && (
                          <span
                            style={{
                              background: '#111111',
                              color: '#FFFFFF',
                              fontSize: '10px',
                              fontWeight: 600,
                              padding: '1px 7px',
                              borderRadius: '9999px'
                            }}
                          >
                            {child.name.split(' ')[0]}
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '11.5px', color: isNext ? '#FF4D1A' : '#8E8E8A', fontWeight: 500 }}>
                        {isFinished ? 'Passed on schedule' : isNext ? 'Approaching now' : 'Scheduled stop'}
                      </span>
                    </div>

                    <span
                      className="tabular-nums"
                      style={{
                        fontSize: '12px',
                        fontWeight: isNext ? 700 : 500,
                        color: isNext ? '#FF4D1A' : '#8E8E8A',
                        flexShrink: 0
                      }}
                    >
                      {isNext ? `~${arrivalTime}` : morning ? s.scheduledPickup : s.scheduledDropoff}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. Assigned Care Crew */}
        <section className="tally-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={17} color="#111111" />
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#111111', margin: 0 }}>
              Assigned care crew
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Driver */}
            <div className="tally-card-compact" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                <div className="tally-row-icon">{bus.driverName[0]}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#111111' }}>{bus.driverName}</span>
                    <span className="tally-light-badge" style={{ fontSize: '10px', padding: '1px 7px' }}>Driver</span>
                  </div>
                  <span style={{ fontSize: '11.5px', color: '#8E8E8A' }}>8 yrs safe · <span style={{ whiteSpace: 'nowrap' }}>{bus.plate}</span></span>
                </div>
              </div>
              <a href={`tel:${bus.driverPhone}`} className="tally-circle-btn" title="Call driver" aria-label="Call driver">
                <Phone size={15} />
              </a>
            </div>

            {/* Attendant */}
            <div className="tally-card-compact" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                <div className="tally-row-icon dark">{bus.assignedTeacher[0]}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#111111' }}>{bus.assignedTeacher}</span>
                    <span style={{ fontSize: '10px', fontWeight: 600, padding: '2px 7px', borderRadius: '9999px', background: '#FFF0EB', color: '#FF4D1A' }}>
                      Onboard
                    </span>
                  </div>
                  <span style={{ fontSize: '11.5px', color: '#8E8E8A' }}>First Aid & CPR Certified</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button type="button" onClick={() => setChatOpen(true)} className="tally-circle-btn" title="Message attendant" aria-label="Message attendant">
                  <MessageSquare size={15} />
                </button>
                <a
                  href={`tel:${bus.teacherPhone}`}
                  className="tally-circle-btn"
                  style={{ background: '#111111', color: '#FFFFFF', borderColor: '#111111' }}
                  title="Call attendant"
                  aria-label="Call attendant"
                >
                  <Phone size={15} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Dark Obsidian Proximity Alert Toggle Card */}
        <section className="tally-bento-mini-dark" style={{ padding: '16px 18px', borderRadius: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#222220',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FF4D1A',
                flexShrink: 0
              }}
            >
              <Bell size={17} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#FFFFFF' }}>
                Proximity alert chime
              </div>
              <div style={{ fontSize: '11.5px', color: '#9A9A96', marginTop: '2px' }}>
                Notify when bus is 500m from stop
              </div>
            </div>
          </div>
          <TallySwitch
            checked={proximityEnabled}
            onChange={() => setProximityEnabled((v) => !v)}
            label="Toggle proximity alert chime"
          />
        </section>
      </div>

      {/* Share Coordinates Modal */}
      {shareOpen && (
        <Modal title="Pickup Location" onClose={() => setShareOpen(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="tally-card-compact" style={{ background: '#FFFFFF' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={17} color="#FF4D1A" />
                <strong style={{ fontSize: '14.5px', color: '#111111' }}>{stop.name}</strong>
              </div>
              <p className="tabular-nums" style={{ fontSize: '12px', color: '#8E8E8A', margin: 0 }}>
                GPS: {stop.lat.toFixed(5)}, {stop.lng.toFixed(5)}
              </p>
            </div>
            <button type="button" onClick={copyLocation} className="tally-btn-primary">
              <Copy size={16} />
              <span>{copyStatus || 'Copy Coordinates'}</span>
            </button>
            <a href={directionsURL} target="_blank" rel="noreferrer" className="tally-btn-secondary">
              <ExternalLink size={16} />
              <span>Open in Google Maps</span>
            </a>
          </div>
        </Modal>
      )}

      {/* Transit Messenger Modal */}
      {chatOpen && (
        <Modal title="Transit Messenger" onClose={handleCloseChat}>
          <div className="parent-chatbox-container">
            <div className="parent-chatbox-attendant-card">
              <div className="attendant-avatar-pill">
                <div className="avatar-circle" style={{ background: '#111111', color: '#FFFFFF' }}>
                  {bus.assignedTeacher[0]}
                </div>
                <div className="avatar-info">
                  <strong className="avatar-name">{bus.assignedTeacher}</strong>
                  <span className="avatar-role">{bus.busNumber} Attendant · Route {routeNumber}</span>
                </div>
              </div>
              <div className="attendant-live-status" style={{ color: '#FF4D1A' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#FF4D1A' }} />
                <span>On duty</span>
              </div>
            </div>

            <div className="parent-chatbox-feed">
              <div className="chat-date-divider">
                <span>Today · Live transit log</span>
              </div>

              {chatMessages.map((msg) => {
                const isMe = msg.from === 'parent';
                return (
                  <div key={msg.id} className={`chat-bubble-row ${isMe ? 'is-parent' : 'is-attendant'}`}>
                    {!isMe && <div className="chat-sender-avatar">{bus.assignedTeacher[0]}</div>}
                    <div className="chat-bubble-wrapper">
                      <div className={`chat-bubble ${isMe ? 'bubble-parent' : 'bubble-attendant'}`}>
                        <p className="bubble-text">{msg.text}</p>
                        <div className="chat-bubble-meta tabular-nums">
                          <span>{msg.name}</span>
                          <span>·</span>
                          <span>{msg.time}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="parent-chat-quick-chips">
              {['On my way', 'Running 2 mins late', 'Please wait at stop'].map((chip) => (
                <button key={chip} type="button" className="quick-chip-btn" onClick={() => setMessageText(chip)}>
                  {chip}
                </button>
              ))}
            </div>

            <form className="parent-chat-composer" onSubmit={handleSendMessage}>
              <div className="composer-input-wrap">
                <input
                  id="parent-chat-input"
                  name="parentMessage"
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder={`Message ${bus.assignedTeacher.split(' ')[0]}…`}
                  aria-label="Message the bus attendant"
                />
              </div>
              <button
                type="submit"
                className="composer-send-btn"
                style={{ background: '#111111', color: '#FFFFFF' }}
                disabled={!messageText.trim()}
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}
