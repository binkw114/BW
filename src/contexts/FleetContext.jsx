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
  lerpAngle
} from '../services/motionEngine';
import confetti from 'canvas-confetti';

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
  // Auth Session State with LocalStorage Persistence
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hopon_auth_user');
      return saved ? JSON.parse(saved) : { name: 'Rajesh Sharma', role: 'parent', studentName: 'Aarav Sharma', assignedBus: 'Bus 04' };
    } catch {
      return { name: 'Rajesh Sharma', role: 'parent', studentName: 'Aarav Sharma', assignedBus: 'Bus 04' };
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
      return 'parent';
    } catch {
      return 'parent';
    }
  });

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

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem('hopon_auth_user');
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
  const [proximityAlertFired, setProximityAlertFired] = useState(false);

  // Motion heading & single reusable AudioContext ref (prevents browser AudioContext cap leak)
  const headingRef = useRef(0);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close?.().catch?.(() => {});
      audioCtxRef.current = null;
    };
  }, []);

  // Main Live Bus Simulation Loop along Polyline (paused automatically on hidden tabs)
  useEffect(() => {
    if (!isSimulating || trafficJamActive || breakdownActive || tabHidden) return;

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
  }, [isSimulating, simulationSpeed, trafficJamActive, breakdownActive, rescueBusAssigned, tabHidden]);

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

    // Proximity Alert at < 500 meters (0.5 km) with Audio Chime + Haptic Vibration
    if (distKm <= 0.5 && !proximityAlertFired && preferencesRef.current.arrival) {
      setProximityAlertFired(true);
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: "🔔 Bus Approaching Your Stop!",
        message: `${activeBus.busNumber} is ~450m away from ${childStop.name}. Please arrive at the stop.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: "alert"
      };
      setNotifications((prev) => [newNotif, ...prev]);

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

  // Mark Student as Boarded / Absent (Used by Teacher)
  const toggleStudentBoarding = (studentId, status) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const updated = {
            ...s,
            status,
            boardedAt: status === 'BOARDED' ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
          };
          if (status === 'BOARDED') {
            if (!preferencesRef.current.motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.7 }
            });
            const newNotif = {
              id: `notif-${Date.now()}`,
              title: "✅ Child Boarded Safely",
              message: `${s.name} has boarded Bus 04 at ${s.stopName}.`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              type: "success"
            };
            if (preferencesRef.current.boarding) setNotifications((prevNotifs) => [newNotif, ...prevNotifs]);
          }
          return updated;
        }
        return s;
      })
    );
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
    if (next === 'afternoon') {
      setStops([...MOCK_STOPS].reverse().map((s, idx) => ({ ...s, sequence: idx + 1 })));
    } else {
      setStops([...MOCK_STOPS]);
    }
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
        setNotifications((prevNotifs) => [
          {
            id: `notif-${Date.now()}`,
            title: "⚠️ Traffic Slowdown Alert",
            message: "Bus 04 is currently delayed in traffic near Sector 45 bottleneck (Speed: 0 km/h).",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: "warning"
          },
          ...prevNotifs
        ]);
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
    setNotifications((prevNotifs) => [
      {
        id: `notif-${Date.now()}`,
        title: "🚨 SOS Breakdown Alert",
        message: "Bus 04 reported a mechanical flat tyre near Royal Palms. Standby Rescue Bus being notified.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: "danger"
      },
      ...prevNotifs
    ]);
  };

  // Admin Dispatches Rescue Bus 22
  const reassignToRescueBus = () => {
    setRescueBusAssigned(true);
    setBreakdownActive(false);
    setFleet((prevFleet) => {
      const brokenBus = prevFleet.find((bus) => bus.id === 'bus-04');
      return prevFleet.map((b) => {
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
    });
    setNotifications((prevNotifs) => [
      {
        id: `notif-${Date.now()}`,
        title: "🚌 Rescue Bus 22 Dispatched!",
        message: "Admin has reassigned your route to Rescue Bus 22. Your live tracking is now active.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: "info"
      },
      ...prevNotifs
    ]);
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
    setNotifications((prevNotifs) => [
      {
        id: `notif-${Date.now()}`,
        title: `Staff Assigned: ${staffMember.name}`,
        message: `${staffMember.name} has been assigned as ${staffMember.role.toLowerCase()} on ${busName}.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: "info"
      },
      ...prevNotifs
    ]);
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
      school: MOCK_SCHOOL,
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
      login,
      logout,
      resetDemoData,
      storageError,
      dismissStorageError
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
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
      reassignToRescueBus
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      fleet,
      activeSpeedWarning,
      isSimulating,
      simulationSpeed,
      trafficJamActive,
      breakdownActive,
      rescueBusAssigned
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
