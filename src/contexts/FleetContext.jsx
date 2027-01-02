import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import {
  MOCK_SCHOOL,
  MOCK_FLEET,
  MOCK_STOPS,
  MOCK_STUDENTS,
  MOCK_STAFF,
  ROUTE_4_POLYLINE
} from '../services/mockData';
import {
  calculateDistance,
  calculateBearing,
  lerp,
  lerpAngle,
  snapToPolyline
} from '../services/motionEngine';
import confetti from 'canvas-confetti';
import {
  isSupabaseConfigured,
  fetchLiveSnapshot,
  syncStudentBoarding,
  syncBusTelemetry,
  subscribeToLiveUpdates,
  signInWithSchoolAccount,
  signOutSchoolAccount,
  getCurrentAuthSession,
  onAuthChange,
  sendBackgroundNotification,
  clearOfflineQueue,
  fetchSchools,
  createSchoolRecord,
  updateSchoolStatus,
  bulkUpsertStudents
} from '../services/buswinkApi';
import { normalizeSchoolCode } from '../services/csvImport';

const DEFAULT_SCHOOLS = [
  {
    id: 'school-dps-dwk',
    code: 'DPS-DWK',
    name: MOCK_SCHOOL.name || 'DPS Dwarka',
    city: 'New Delhi',
    status: 'ACTIVE'
  }
];

export const MAX_NOTIFICATIONS = 50;
export const GPS_SYNC_INTERVAL_MS = 5000;

export function evaluateProximityAlert(distKm, consecutiveHits, alreadyFired, radiusKm = 0.5) {
  if (alreadyFired) return { hits: consecutiveHits, shouldFire: false };
  if (distKm <= radiusKm) {
    const hits = consecutiveHits + 1;
    return { hits, shouldFire: hits >= 2 };
  }
  return { hits: 0, shouldFire: false };
}

export function applyStudentBoarding(students, studentId, status, boardedAt) {
  return students.map((s) =>
    s.id === studentId ? { ...s, status, boardedAt: status === 'BOARDED' ? boardedAt : null } : s
  );
}

export function getShiftStops(baseStops, shift) {
  if (shift === 'afternoon') {
    return [...baseStops].reverse().map((s, idx) => ({ ...s, sequence: idx + 1 }));
  }
  return [...baseStops];
}

export function applyRescueBusTakeover(fleet) {
  const brokenBus = fleet.find((bus) => bus.id === 'bus-04');
  return fleet.map((b) => {
    if (b.id === 'bus-22') {
      return {
        ...b,
        status: 'LIVE',
        routeName: 'Route 4 (Takeover from Bus 04)',
        currentSpeed: 35,
        currentLat: brokenBus?.currentLat ?? b.currentLat,
        currentLng: brokenBus?.currentLng ?? b.currentLng
      };
    }
    if (b.id === 'bus-04') {
      return { ...b, status: 'RESCUED_TRANSFERRED' };
    }
    return b;
  });
}

const FleetContext = createContext(null);
const TelemetryContext = createContext(null);

export function FleetProvider({ children }) {
  const readPreferences = () => {
    try { return { arrival: true, boarding: true, motion: false, ...JSON.parse(localStorage.getItem('hopon_preferences') || '{}') }; }
    catch { return { arrival: true, boarding: true, motion: false }; }
  };
  const preferencesRef = useRef(readPreferences());
  useEffect(() => {
    const syncPreferences = () => {
      preferencesRef.current = readPreferences();
      document.documentElement.dataset.reduceMotion = String(preferencesRef.current.motion);
    };
    syncPreferences();
    window.addEventListener('hopon-preferences', syncPreferences);
    return () => window.removeEventListener('hopon-preferences', syncPreferences);
  }, []);
  // Auth Session State: production + Supabase requires real login; dev keeps demo fallback
  const demoFallbackUser = import.meta.env.DEV || !isSupabaseConfigured
    ? { name: 'Rajesh Sharma', role: 'parent', studentName: 'Aarav Sharma', assignedBus: 'Bus 04' }
    : null;

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hopon_auth_user');
      return saved ? JSON.parse(saved) : demoFallbackUser;
    } catch {
      return demoFallbackUser;
    }
  });

  // Navigation & Role State: 'parent' | 'teacher' | 'admin' | 'simulator'
  const [currentRole, setCurrentRole] = useState(() => {
    try {
      const saved = localStorage.getItem('hopon_auth_user');
      if (saved) {
        const u = JSON.parse(saved);
        return u.role || 'parent';
      }
      return demoFallbackUser?.role || 'parent';
    } catch {
      return 'parent';
    }
  });

  const [authLoading, setAuthLoading] = useState(() => !import.meta.env.DEV && isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    getCurrentAuthSession().then((profile) => {
      if (!active) return;
      if (profile && !profile.schoolPaused) {
        setUser(profile);
        setCurrentRole(profile.role);
        if (profile.schoolId) setActiveSchoolId(profile.schoolId);
      }
      setAuthLoading(false);
    });
    const unsub = onAuthChange((profile) => {
      if (!active) return;
      if (profile && !profile.schoolPaused) {
        setUser(profile);
        setCurrentRole(profile.role);
        if (profile.schoolId) setActiveSchoolId(profile.schoolId);
      } else if (!import.meta.env.DEV) {
        setUser(null);
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const isAuthenticated = !!user;

  const login = (userData) => {
    setUser(userData);
    setCurrentRole(userData.role);
    try {
      localStorage.setItem('hopon_auth_user', JSON.stringify(userData));
    } catch (e) {
      console.error(e);
    }
  };

  const signIn = async (identifier, password, schoolCode = '') => {
    const res = await signInWithSchoolAccount(identifier, password, schoolCode);
    if (res.ok && res.user) {
      setUser(res.user);
      setCurrentRole(res.user.role);
      if (res.user.schoolId) setActiveSchoolId(res.user.schoolId);
    }
    return res;
  };

  const logout = () => {
    stopLiveGps();
    setUser(null);
    setCurrentRole('parent');
    setSchools(DEFAULT_SCHOOLS);
    setActiveSchoolId('school-dps-dwk');
    setStudents(MOCK_STUDENTS);
    setStaff(MOCK_STAFF);
    signOutSchoolAccount();
    clearOfflineQueue();
    try {
      localStorage.removeItem('hopon_auth_user');
      localStorage.removeItem('hopon_students_data');
      localStorage.removeItem('hopon_staff_data');
      localStorage.removeItem('hopon_preferences');
      localStorage.removeItem('buswink_schools_data');
    } catch (e) {
      console.error(e);
    }
  };

  const [activeShift, setActiveShift] = useState('morning'); // 'morning' | 'afternoon'

  // Device Frame View Mode: 'desktop' | 'mobile'
  const [deviceMode, setDeviceMode] = useState('mobile'); // Default to mobile phone frame for immersion!

  // Fleet & Trip State with LocalStorage Persistence
  const [fleet, setFleet] = useState(MOCK_FLEET);
  const [stops, setStops] = useState(MOCK_STOPS);
  const [schools, setSchools] = useState(() => {
    try {
      const saved = localStorage.getItem('buswink_schools_data');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_SCHOOLS;
    } catch {
      return DEFAULT_SCHOOLS;
    }
  });
  const [activeSchoolId, setActiveSchoolId] = useState('school-dps-dwk');

  useEffect(() => {
    try { localStorage.setItem('buswink_schools_data', JSON.stringify(schools)); } catch { /* ignore */ }
  }, [schools]);

  useEffect(() => {
    if (!isSupabaseConfigured || !isAuthenticated) return;
    let active = true;
    fetchSchools().then((rows) => {
      if (!active || !rows?.length) return;
      setSchools(rows);
      setActiveSchoolId((prev) => (rows.some((r) => r.id === prev) ? prev : rows[0].id));
    });
    return () => { active = false; };
  }, [isAuthenticated, user?.id]);

  const activeSchool = schools.find((s) => s.id === activeSchoolId) || schools[0] || MOCK_SCHOOL;

  const addSchool = async ({ name, code, city = '' }) => {
    const cleanName = String(name || '').trim();
    const cleanCode = normalizeSchoolCode(code);
    if (!cleanName) return { ok: false, error: 'School name is required.' };
    if (cleanCode.length < 2 || cleanCode.length > 20) {
      return { ok: false, error: 'School code must be 2–20 letters, numbers, or dashes (e.g. DPS-DWK).' };
    }
    if (schools.some((s) => s.code.toUpperCase() === cleanCode)) {
      return { ok: false, error: `School code "${cleanCode}" already exists.` };
    }
    const remote = await createSchoolRecord({ code: cleanCode, name: cleanName, city: String(city || '').trim() });
    const record = remote.ok && remote.school
      ? remote.school
      : {
          id: `school-${cleanCode.toLowerCase()}`,
          code: cleanCode,
          name: cleanName,
          city: String(city || '').trim(),
          status: 'ACTIVE',
          created_at: new Date().toISOString()
        };
    setSchools((prev) => [...prev, record]);
    return { ok: true, school: record, localOnly: !remote.ok };
  };

  const toggleSchoolStatus = async (schoolId) => {
    const target = schools.find((s) => s.id === schoolId);
    if (!target) return;
    const nextStatus = target.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    setSchools((prev) => prev.map((s) => (s.id === schoolId ? { ...s, status: nextStatus } : s)));
    await updateSchoolStatus(schoolId, nextStatus);
  };

  const importStudents = async (newStudents) => {
    if (!Array.isArray(newStudents) || !newStudents.length) return { ok: false, count: 0 };
    setStudents((prev) => {
      const byId = new Map(prev.map((s) => [s.id, s]));
      newStudents.forEach((s) => byId.set(s.id, { ...byId.get(s.id), ...s }));
      return Array.from(byId.values());
    });
    const remote = await bulkUpsertStudents(newStudents, activeSchoolId);
    return { ok: true, count: newStudents.length, synced: Boolean(remote.ok) };
  };
  const [storageError, setStorageError] = useState(null);
  const [tabHidden, setTabHidden] = useState(() => typeof document !== 'undefined' && document.hidden);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem('hopon_students_data');
      return saved ? JSON.parse(saved) : MOCK_STUDENTS;
    } catch {
      return MOCK_STUDENTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('hopon_students_data', JSON.stringify(students));
      setStorageError(null);
    } catch {
      setStorageError('Browser storage is full or restricted — attendance updates may not survive a reload.');
    }
  }, [students]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'hopon_students_data' && e.newValue) {
        try { setStudents(JSON.parse(e.newValue)); } catch { /* ignore malformed storage */ }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const [staff, setStaff] = useState(() => {
    try {
      const saved = localStorage.getItem('hopon_staff_data');
      return saved ? JSON.parse(saved) : MOCK_STAFF;
    } catch {
      return MOCK_STAFF;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('hopon_staff_data', JSON.stringify(staff));
      setStorageError(null);
    } catch {
      setStorageError('Browser storage is full or restricted — staff updates may not survive a reload.');
    }
  }, [staff]);

  const resetDemoData = () => {
    localStorage.removeItem('hopon_staff_data');
    localStorage.removeItem('hopon_students_data');
    localStorage.removeItem('hopon_onboarding_completed');
    setStaff(MOCK_STAFF);
    setStudents(MOCK_STUDENTS);
    setFleet(MOCK_FLEET);
    setBreakdownActive(false);
    setRescueBusAssigned(false);
    setTrafficJamActive(false);
    setCompletedStopIds([]);
    setSimIndex(0);
    headingRef.current = 0;
    setProximityAlertFired(false);
    setIsSimulating(true);
    setSimulationSpeed(1);
    setNotifications([]);
  };
  
  // Selected Student for Parent View (Default: Aarav Sharma STU-9921)
  const [selectedStudent, setSelectedStudent] = useState(MOCK_STUDENTS[0]);

  // Realtime Simulation Control Flags
  const [isSimulating, setIsSimulating] = useState(true);
  const [simulationSpeed, setSimulationSpeed] = useState(1); // 1x, 2x, 5x
  const [simIndex, setSimIndex] = useState(0); // Progress index along polyline
  const [trafficJamActive, setTrafficJamActive] = useState(false);
  const [breakdownActive, setBreakdownActive] = useState(false);
  const [rescueBusAssigned, setRescueBusAssigned] = useState(false);

  // Proximity Alert & Notifications Queue
  const [notifications, setNotifications] = useState([
    {
      id: "notif-1",
      title: "Morning Shift Started",
      message: "Bus 04 has left the school depot on Route 4.",
      time: "07:10 AM",
      type: "info"
    }
  ]);
  const pushNotification = (notif) =>
    setNotifications((prev) => [notif, ...prev].slice(0, MAX_NOTIFICATIONS));
  const [proximityAlertFired, setProximityAlertFired] = useState(false);
  const [liveGpsActive, setLiveGpsActive] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const [remoteGpsActive, setRemoteGpsActive] = useState(false);

  // Motion heading, geolocation watch, 2-ping geofence counter, and reusable AudioContext ref
  const headingRef = useRef(0);
  const audioCtxRef = useRef(null);
  const gpsWatchIdRef = useRef(null);
  const lastGpsPublishRef = useRef(0);
  const proximityHitsRef = useRef(0);

  const stopLiveGps = () => {
    if (gpsWatchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      gpsWatchIdRef.current = null;
    }
    setLiveGpsActive(false);
  };

  const startLiveGps = (busId = 'bus-04') => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError('Geolocation is not supported on this device/browser.');
      return;
    }
    stopLiveGps();
    setGpsError(null);
    setLiveGpsActive(true);
    gpsWatchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const rawLat = pos.coords.latitude;
        const rawLng = pos.coords.longitude;
        const [snappedLat, snappedLng] = snapToPolyline(rawLat, rawLng, ROUTE_4_POLYLINE);
        const speedKmh = pos.coords.speed != null && pos.coords.speed >= 0
          ? Math.round(pos.coords.speed * 3.6)
          : 0;
        const heading = pos.coords.heading != null && !Number.isNaN(pos.coords.heading)
          ? Math.round(pos.coords.heading)
          : Math.round(headingRef.current);
        headingRef.current = heading;

        setFleet((prevFleet) =>
          prevFleet.map((bus) =>
            bus.id === busId
              ? {
                  ...bus,
                  status: 'LIVE',
                  currentLat: snappedLat,
                  currentLng: snappedLng,
                  heading,
                  currentSpeed: speedKmh,
                  lastPing: 'Live GPS'
                }
              : bus
          )
        );

        const now = Date.now();
        if (now - lastGpsPublishRef.current >= GPS_SYNC_INTERVAL_MS) {
          lastGpsPublishRef.current = now;
          syncBusTelemetry(busId, {
            status: 'LIVE',
            currentLat: snappedLat,
            currentLng: snappedLng,
            heading,
            currentSpeed: speedKmh
          }, activeSchoolId);
        }
      },
      (err) => {
        setGpsError(err?.message || 'Unable to read GPS location.');
        stopLiveGps();
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
  };

  useEffect(() => {
    return () => {
      stopLiveGps();
      audioCtxRef.current?.close?.().catch?.(() => {});
      audioCtxRef.current = null;
    };
  }, []);

  // Main Live Bus Simulation Loop along Polyline (auto-pauses on hidden tabs or real live GPS)
  useEffect(() => {
    if (!isSimulating || trafficJamActive || breakdownActive || tabHidden || liveGpsActive || remoteGpsActive) return;

    const interval = setInterval(() => {
      setSimIndex((prevIndex) => {
        const totalSteps = (ROUTE_4_POLYLINE.length - 1) * 10;
        const nextIndex = (prevIndex + 1) % totalSteps;
        const polySegment = Math.floor(nextIndex / 10);
        const fraction = (nextIndex % 10) / 10;

        const p1 = ROUTE_4_POLYLINE[polySegment] || ROUTE_4_POLYLINE[0];
        const p2 = ROUTE_4_POLYLINE[polySegment + 1] || ROUTE_4_POLYLINE[ROUTE_4_POLYLINE.length - 1];

        // LERP interpolation directly along the true road polyline
        const currentLat = lerp(p1[0], p2[0], fraction);
        const currentLng = lerp(p1[1], p2[1], fraction);

        // Accurate forward bearing calculation (never reverses)
        const rawHeading = calculateBearing(p1[0], p1[1], p2[0], p2[1]);
        const smoothedHeading = lerpAngle(headingRef.current || rawHeading, rawHeading, 0.45);
        headingRef.current = smoothedHeading;

        // Update Bus in fleet state
        setFleet((prevFleet) =>
          prevFleet.map((bus) => {
            if (bus.id === (rescueBusAssigned ? 'bus-22' : 'bus-04')) {
              return {
                ...bus,
                currentLat: currentLat,
                currentLng: currentLng,
                heading: Math.round(smoothedHeading),
                currentSpeed: Math.floor(28 + Math.random() * 8),
                lastPing: "Just now"
              };
            }
            return bus;
          })
        );

        return nextIndex;
      });
    }, 400 / simulationSpeed);

    return () => clearInterval(interval);
  }, [isSimulating, simulationSpeed, trafficJamActive, breakdownActive, rescueBusAssigned, tabHidden, liveGpsActive, remoteGpsActive]);

  // Track which stops the bus has already passed (for trip timeline)
  const [completedStopIds, setCompletedStopIds] = useState([]);

  // Monitor Distance to Child's Designated Stop & Trigger Proximity Notification + Audio Chime
  useEffect(() => {
    const activeBus = fleet.find((b) => b.id === (rescueBusAssigned ? 'bus-22' : 'bus-04'));
    if (!activeBus || !selectedStudent) return;

    const childStop = stops.find((s) => s.id === selectedStudent.stopId);
    if (!childStop) return;

    const distKm = calculateDistance(
      activeBus.currentLat,
      activeBus.currentLng,
      childStop.lat,
      childStop.lng
    );

    // 2-ping anti-drift proximity alert at <= 500m with Audio Chime + Background OS Notification
    const prox = evaluateProximityAlert(distKm, proximityHitsRef.current, proximityAlertFired, 0.5);
    proximityHitsRef.current = prox.hits;
    if (prox.shouldFire && preferencesRef.current.arrival) {
      setProximityAlertFired(true);
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: "🔔 Bus Approaching Your Stop!",
        message: `${activeBus.busNumber} is ~450m away from ${childStop.name}. Please arrive at the stop.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: "alert"
      };
      pushNotification(newNotif);
      sendBackgroundNotification(newNotif.title, newNotif.message);

      // Web Audio API chime using a single reusable AudioContext
      if (navigator.userActivation?.hasBeenActive) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
              audioCtxRef.current = new AudioCtx();
            }
            const audioCtx = audioCtxRef.current;
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
            const playTone = (freq, startTime, duration) => {
              const osc = audioCtx.createOscillator();
              const gain = audioCtx.createGain();
              osc.type = 'sine';
              osc.frequency.value = freq;
              gain.gain.setValueAtTime(0.3, startTime);
              gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
              osc.connect(gain);
              gain.connect(audioCtx.destination);
              osc.start(startTime);
              osc.stop(startTime + duration);
            };
            const now = audioCtx.currentTime;
            playTone(880, now, 0.15);
            playTone(1100, now + 0.15, 0.15);
            playTone(1320, now + 0.3, 0.25);
          }
        } catch (e) { /* Audio not supported */ }

        if (navigator.vibrate) {
          navigator.vibrate([200, 100, 200, 100, 300]);
        }
      }
    }

    // Track completed stops: mark any stop within 100m of bus as completed
    stops.forEach((stop) => {
      const d = calculateDistance(activeBus.currentLat, activeBus.currentLng, stop.lat, stop.lng);
      if (d < 0.1 && !completedStopIds.includes(stop.id)) {
        setCompletedStopIds((prev) => [...prev, stop.id]);
      }
    });

  }, [fleet, selectedStudent, stops, proximityAlertFired, rescueBusAssigned, completedStopIds]);

  // Speed Zone Warning: detect overspeed conditions
  const activeSpeedWarning = (() => {
    const activeBus = fleet.find((b) => b.id === (rescueBusAssigned ? 'bus-22' : 'bus-04'));
    if (!activeBus) return null;
    if (activeBus.currentSpeed > 60) return { level: 'danger', message: `⚠️ OVERSPEEDING: ${activeBus.currentSpeed} km/h (Limit: 60 km/h)` };
    if (activeBus.currentSpeed > 40) return { level: 'warning', message: `⚡ School Zone Speed: ${activeBus.currentSpeed} km/h (Limit: 40 km/h)` };
    return null;
  })();

  // Realtime sync with Supabase (hydrates live state & listens for updates from other phones)
  useEffect(() => {
    if (!isSupabaseConfigured || !isAuthenticated) return;
    let active = true;

    fetchLiveSnapshot().then((snap) => {
      if (!active || !snap) return;
      if (snap.students.length) {
        const byCode = new Map(snap.students.map((row) => [row.student_code, row]));
        setStudents((prev) =>
          prev.map((s) => {
            const live = byCode.get(s.id) || byCode.get(s.accessKey);
            return live ? { ...s, status: live.status, boardedAt: live.boarded_at } : s;
          })
        );
      }
      if (snap.buses.length) {
        const busByCode = new Map(snap.buses.map((row) => [row.bus_code, row]));
        setFleet((prev) =>
          prev.map((b) => {
            const live = busByCode.get(b.id);
            if (!live || live.current_lat == null || live.current_lng == null) return b;
            return {
              ...b,
              status: live.status || b.status,
              currentLat: live.current_lat,
              currentLng: live.current_lng,
              heading: live.heading ?? b.heading,
              currentSpeed: live.current_speed ?? b.currentSpeed,
              lastPing: 'Live sync'
            };
          })
        );
      }
    });

    const unsubscribe = subscribeToLiveUpdates({
      onStudentUpdate: (row) => {
        setStudents((prev) =>
          prev.map((s) =>
            s.id === row.student_code || s.accessKey === row.student_code
              ? { ...s, status: row.status, boardedAt: row.boarded_at }
              : s
          )
        );
      },
      onBusUpdate: (row) => {
        setRemoteGpsActive(true);
        setFleet((prev) =>
          prev.map((b) =>
            b.id === row.bus_code
              ? {
                  ...b,
                  status: row.status || b.status,
                  currentLat: row.current_lat ?? b.currentLat,
                  currentLng: row.current_lng ?? b.currentLng,
                  heading: row.heading ?? b.heading,
                  currentSpeed: row.current_speed ?? b.currentSpeed,
                  lastPing: 'Live sync'
                }
              : b
          )
        );
      },
      onBroadcast: (row) => {
        pushNotification({
          id: `bc-${row.id || Date.now()}`,
          title: `Route Broadcast · ${row.sender_name || 'Attendant'}`,
          message: row.message,
          time: new Date(row.created_at || Date.now()).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          }),
          type: 'info'
        });
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [isAuthenticated, user?.id]);

  // Mark Student as Boarded / Absent (Used by Teacher)
  const toggleStudentBoarding = (studentId, status) => {
    const boardedAt =
      status === 'BOARDED'
        ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : null;
    syncStudentBoarding(studentId, status, boardedAt, activeSchoolId);
    setStudents((prev) => {
      const target = prev.find((s) => s.id === studentId);
      if (target && status === 'BOARDED') {
        if (!preferencesRef.current.motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        }
        if (preferencesRef.current.boarding) {
          pushNotification({
            id: `notif-${Date.now()}`,
            title: "✅ Child Boarded Safely",
            message: `${target.name} has boarded Bus 04 at ${target.stopName}.`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: "success"
          });
        }
      }
      return applyStudentBoarding(prev, studentId, status, boardedAt);
    });
  };

  // Invert Stop Sequence for Afternoon Shift (supports both explicit shift arg and toggle)
  const toggleShift = (shift) => {
    const next =
      shift === 'morning' || shift === 'afternoon'
        ? shift
        : activeShift === 'morning'
        ? 'afternoon'
        : 'morning';
    setActiveShift(next);
    setStops(getShiftStops(MOCK_STOPS, next));
  };

  // Trigger Traffic Jam Simulation
  const toggleTrafficJam = () => {
    setTrafficJamActive((prev) => {
      const next = !prev;
      setFleet((prevFleet) =>
        prevFleet.map((b) =>
          b.id === 'bus-04'
            ? { ...b, status: next ? 'TRAFFIC_DELAY' : 'LIVE', currentSpeed: next ? 0 : 30 }
            : b
        )
      );
      if (next) {
        pushNotification({
          id: `notif-${Date.now()}`,
          title: "⚠️ Traffic Slowdown Alert",
          message: "Bus 04 is currently delayed in traffic near Sector 45 bottleneck (Speed: 0 km/h).",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: "warning"
        });
      }
      return next;
    });
  };

  // Trigger Breakdown & SOS Alert
  const triggerBreakdownSOS = () => {
    setBreakdownActive(true);
    setFleet((prevFleet) =>
      prevFleet.map((b) =>
        b.id === 'bus-04'
          ? { ...b, status: 'BREAKDOWN', currentSpeed: 0 }
          : b
      )
    );
    pushNotification({
      id: `notif-${Date.now()}`,
      title: "🚨 SOS Breakdown Alert",
      message: "Bus 04 reported a mechanical flat tyre near Royal Palms. Standby Rescue Bus being notified.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: "danger"
    });
  };

  // Admin Dispatches Rescue Bus 22
  const reassignToRescueBus = () => {
    setRescueBusAssigned(true);
    setBreakdownActive(false);
    setFleet(applyRescueBusTakeover);
    pushNotification({
      id: `notif-${Date.now()}`,
      title: "🚌 Rescue Bus 22 Dispatched!",
      message: "Admin has reassigned your route to Rescue Bus 22. Your live tracking is now active.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: "info"
    });
  };

  // Reassign teacher/attendant or substitute to a bus
  const reassignBusStaff = (busId, staffMember) => {
    const targetBus = fleet.find((b) => b.id === busId);
    const busName = targetBus ? targetBus.busNumber : 'Bus';

    // 1. Update the bus record
    setFleet((prevFleet) =>
      prevFleet.map((bus) => {
        if (bus.id === busId) {
          if (staffMember.role === 'ATTENDANT') {
            return {
              ...bus,
              assignedTeacher: staffMember.name,
              teacherPhone: staffMember.phone
            };
          } else if (staffMember.role === 'DRIVER') {
            return {
              ...bus,
              driverName: staffMember.name,
              driverPhone: staffMember.phone
            };
          }
        }
        return bus;
      })
    );

    // 2. Update staff roster status
    setStaff((prevStaff) =>
      prevStaff.map((s) => {
        if (s.id === staffMember.id) {
          return {
            ...s,
            status: 'ON_DUTY',
            assignedBusId: busId,
            assignedBusNumber: busName
          };
        }
        return s;
      })
    );

    // 3. Add administrative notification
    pushNotification({
      id: `notif-${Date.now()}`,
      title: `Staff Assigned: ${staffMember.name}`,
      message: `${staffMember.name} has been assigned as ${staffMember.role.toLowerCase()} on ${busName}.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: "info"
    });
  };

  const dismissNotification = (notifId) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notifId));
  };

  const dismissStorageError = () => setStorageError(null);

  // Stable fleet metadata snapshot — changes only when bus status/crew changes, never on 400ms GPS ticks
  const fleetMetaSignature = fleet
    .map((b) => `${b.id}:${b.status}:${b.driverName}:${b.assignedTeacher}:${b.routeName}`)
    .join('|');
  const fleetMeta = useMemo(
    () =>
      fleet.map(({ id, busNumber, plate, routeId, routeName, driverName, driverPhone, assignedTeacher, teacherPhone, status }) => ({
        id,
        busNumber,
        plate,
        routeId,
        routeName,
        driverName,
        driverPhone,
        assignedTeacher,
        teacherPhone,
        status
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fleetMetaSignature]
  );
  const liveBusCount = useMemo(() => fleetMeta.filter((b) => b.status === 'LIVE').length, [fleetMeta]);

  const fleetValue = useMemo(
    () => ({
      school: activeSchool,
      schools,
      activeSchoolId,
      setActiveSchoolId,
      addSchool,
      toggleSchoolStatus,
      importStudents,
      currentRole,
      setCurrentRole,
      activeShift,
      toggleShift,
      deviceMode,
      setDeviceMode,
      fleetMeta,
      liveBusCount,
      stops,
      students,
      staff,
      setStaff,
      reassignBusStaff,
      selectedStudent,
      setSelectedStudent,
      notifications,
      dismissNotification,
      toggleStudentBoarding,
      completedStopIds,
      user,
      isAuthenticated,
      authLoading,
      login,
      signIn,
      logout,
      resetDemoData,
      storageError,
      dismissStorageError
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      activeSchool,
      schools,
      activeSchoolId,
      currentRole,
      activeShift,
      deviceMode,
      fleetMeta,
      liveBusCount,
      stops,
      students,
      staff,
      selectedStudent,
      notifications,
      completedStopIds,
      user,
      isAuthenticated,
      authLoading,
      storageError
    ]
  );

  const telemetryValue = useMemo(
    () => ({
      fleet,
      activeSpeedWarning,
      isSimulating,
      setIsSimulating,
      simulationSpeed,
      setSimulationSpeed,
      trafficJamActive,
      toggleTrafficJam,
      breakdownActive,
      triggerBreakdownSOS,
      rescueBusAssigned,
      reassignToRescueBus,
      liveGpsActive,
      remoteGpsActive,
      gpsError,
      startLiveGps,
      stopLiveGps
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      fleet,
      activeSpeedWarning,
      isSimulating,
      simulationSpeed,
      trafficJamActive,
      breakdownActive,
      rescueBusAssigned,
      liveGpsActive,
      remoteGpsActive,
      gpsError
    ]
  );

  return (
    <FleetContext.Provider value={fleetValue}>
      <TelemetryContext.Provider value={telemetryValue}>
        {children}
      </TelemetryContext.Provider>
    </FleetContext.Provider>
  );
}

export function useFleet() {
  const context = useContext(FleetContext);
  if (!context) {
    throw new Error("useFleet must be used within a FleetProvider");
  }
  return context;
}

export function useTelemetry() {
  const context = useContext(TelemetryContext);
  if (!context) {
    throw new Error("useTelemetry must be used within a FleetProvider");
  }
  return context;
}
