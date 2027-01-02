import { describe, it, expect } from 'vitest';
import {
  calculateDistance,
  calculateBearing,
  snapToPolyline
} from './motionEngine';
import {
  MAX_NOTIFICATIONS,
  GPS_SYNC_INTERVAL_MS,
  evaluateProximityAlert,
  applyStudentBoarding,
  getShiftStops,
  applyRescueBusTakeover
} from '../contexts/FleetContext';
import { normalizeLoginEmail, getOfflineQueue, enqueueOfflineWrite, clearOfflineQueue } from './buswinkApi';
import { parseRosterCsv, normalizeSchoolCode, escapeCsvCell, SAMPLE_ROSTER_CSV } from './csvImport';
import { parseHashPage } from '../App';

describe('motionEngine geospatial helpers', () => {
  it('calculates haversine distance accurately', () => {
    expect(calculateDistance(28.5921, 77.046, 28.5921, 77.046)).toBe(0);
    const km = calculateDistance(28.5921, 77.046, 28.6011, 77.046);
    expect(km).toBeGreaterThan(0.95);
    expect(km).toBeLessThan(1.05);
  });

  it('computes cardinal bearings and snaps points onto a polyline', () => {
    expect(Math.round(calculateBearing(28.59, 77.04, 28.60, 77.04))).toBe(0);
    expect(Math.round(calculateBearing(28.59, 77.04, 28.59, 77.05))).toBe(90);

    const line = [
      [28.59, 77.04],
      [28.59, 77.06]
    ];
    // Within 150m (~55m offset) snaps onto route
    const snapped = snapToPolyline(28.5905, 77.05, line);
    expect(snapped[0]).toBeCloseTo(28.59, 4);
    expect(snapped[1]).toBeCloseTo(77.05, 4);
    // Beyond 150m (~555m offset) preserves real-world detour
    expect(snapToPolyline(28.595, 77.05, line)).toEqual([28.595, 77.05]);
  });
});

describe('fleet state transitions', () => {
  it('updates student boarding status and clears timestamp on ABSENT/NOT_BOARDED', () => {
    const initial = [
      { id: 'stu-001', status: 'PENDING', boardedAt: null },
      { id: 'stu-002', status: 'BOARDED', boardedAt: '07:20 AM' }
    ];
    const boarded = applyStudentBoarding(initial, 'stu-001', 'BOARDED', '07:25 AM');
    expect(boarded[0]).toEqual({ id: 'stu-001', status: 'BOARDED', boardedAt: '07:25 AM' });
    expect(boarded[1]).toEqual(initial[1]);

    const absent = applyStudentBoarding(boarded, 'stu-001', 'ABSENT', '07:25 AM');
    expect(absent[0]).toEqual({ id: 'stu-001', status: 'ABSENT', boardedAt: null });
  });

  it('reverses stop order and re-sequences 1..N for afternoon shift without mutating input', () => {
    const stops = [
      { id: 'stop-1', sequence: 1 },
      { id: 'stop-2', sequence: 2 },
      { id: 'stop-3', sequence: 3 }
    ];
    const pm = getShiftStops(stops, 'afternoon');
    expect(pm.map((s) => `${s.id}:${s.sequence}`)).toEqual(['stop-3:1', 'stop-2:2', 'stop-1:3']);
    expect(stops[0].id).toBe('stop-1');
    expect(getShiftStops(stops, 'morning').map((s) => s.id)).toEqual(['stop-1', 'stop-2', 'stop-3']);
  });

  it('transfers bus-04 coordinates to Rescue Bus 22 and handles missing bus-04 safely', () => {
    const fleet = [
      { id: 'bus-04', status: 'BREAKDOWN', currentLat: 28.591, currentLng: 77.042 },
      { id: 'bus-22', status: 'STANDBY', currentLat: 28.58, currentLng: 77.03, currentSpeed: 0 }
    ];
    const rescued = applyRescueBusTakeover(fleet);
    expect(rescued.find((b) => b.id === 'bus-04').status).toBe('RESCUED_TRANSFERRED');
    expect(rescued.find((b) => b.id === 'bus-22')).toMatchObject({
      status: 'LIVE',
      currentLat: 28.591,
      currentLng: 77.042,
      currentSpeed: 35
    });

    const withoutBus04 = [{ id: 'bus-22', status: 'STANDBY', currentLat: 28.58, currentLng: 77.03 }];
    expect(() => applyRescueBusTakeover(withoutBus04)).not.toThrow();
    expect(applyRescueBusTakeover(withoutBus04)[0].currentLat).toBe(28.58);
  });

  it('caps notifications at MAX_NOTIFICATIONS (50)', () => {
    expect(MAX_NOTIFICATIONS).toBe(50);
  });

  it('normalizes school Reg No, School Code, and email login identifiers cleanly', () => {
    expect(normalizeLoginEmail('STU-9921')).toBe('stu-9921@buswink.school');
    expect(normalizeLoginEmail('STU-9921', 'DPS-DWK')).toBe('stu-9921.dps-dwk@buswink.school');
    expect(normalizeLoginEmail('STU-9921', 'SXA-BLR')).toBe('stu-9921.sxa-blr@buswink.school');
    expect(normalizeLoginEmail('founder@buswink.app', 'DPS-DWK')).toBe('founder@buswink.app');
    expect(normalizeLoginEmail('  Parent@DPS.edu ')).toBe('parent@dps.edu');
    expect(normalizeLoginEmail('')).toBe('');
  });

  it('parses student roster CSV with quoted commas and validates bad rows', () => {
    expect(normalizeSchoolCode(' sxa blr! ')).toBe('SXABLR');
    expect(normalizeSchoolCode('dps-dwk')).toBe('DPS-DWK');

    const sampleRes = parseRosterCsv(SAMPLE_ROSTER_CSV, 'school-sxa');
    expect(sampleRes.errors).toEqual([]);
    expect(sampleRes.students).toHaveLength(2);
    expect(sampleRes.students[0]).toMatchObject({
      name: 'Riya Sharma',
      busId: 'bus-04',
      accessKey: 'STU-4011',
      schoolId: 'school-sxa'
    });

    const dirtyCsv = [
      'Student,Grade,Bus,Stop,RegNo',
      '"Sharma, Kabir",Grade 5-B,12,"Sector 12, Gate 2",STU-8801',
      ',Grade 3-A,Bus 04,Stop 1,STU-8802'
    ].join('\n');
    const dirtyRes = parseRosterCsv(dirtyCsv, 'school-sxa');
    expect(dirtyRes.students).toHaveLength(1);
    expect(dirtyRes.students[0].name).toBe('Sharma, Kabir');
    expect(dirtyRes.students[0].stopName).toBe('Sector 12, Gate 2');
    expect(dirtyRes.students[0].busId).toBe('bus-12');
    expect(dirtyRes.errors).toHaveLength(1);
    expect(dirtyRes.errors[0]).toContain('Row 3');

    expect(parseRosterCsv('Grade,Bus\n5-A,04').errors[0]).toContain('Missing required');

    // Short rows without bus column value must not throw, and duplicate RegNos are rejected
    const edgeCsv = [
      'Student,Grade,Bus,RegNo',
      'Ananya Rao,Grade 2-A',
      'Aarav A,Grade 4-A,Bus 04,STU-9999',
      'Aarav Dup,Grade 4-A,Bus 04,STU-9999'
    ].join('\n');
    const edgeRes = parseRosterCsv(edgeCsv, 'school-sxa');
    expect(edgeRes.students).toHaveLength(2);
    expect(edgeRes.students[0].busId).toBe('bus-04');
    expect(edgeRes.errors[0]).toContain('duplicate RegNo');

    // Formula injection neutralization preserves phone numbers
    expect(escapeCsvCell('=CMD()')).toBe('"\'=CMD()"');
    expect(escapeCsvCell('+91 98111 22334')).toBe('"+91 98111 22334"');
  });

  it('requires 2 consecutive pings within 500m before firing arrival alert and throttles GPS to 5s', () => {
    expect(GPS_SYNC_INTERVAL_MS).toBe(5000);
    const hit1 = evaluateProximityAlert(0.4, 0, false);
    expect(hit1).toEqual({ hits: 1, shouldFire: false });

    const drift = evaluateProximityAlert(0.8, hit1.hits, false);
    expect(drift).toEqual({ hits: 0, shouldFire: false });

    const hitAgain1 = evaluateProximityAlert(0.35, drift.hits, false);
    const hitAgain2 = evaluateProximityAlert(0.3, hitAgain1.hits, false);
    expect(hitAgain2).toEqual({ hits: 2, shouldFire: true });

    expect(evaluateProximityAlert(0.2, 2, true)).toEqual({ hits: 2, shouldFire: false });
  });

  it('parses URL hash routes safely and rejects invalid paths', () => {
    expect(parseHashPage('#/tracking')).toBe('tracking');
    expect(parseHashPage('#settings')).toBe('settings');
    expect(parseHashPage('')).toBe('overview');
    expect(parseHashPage('#/../../evil')).toBe('overview');
  });

  it('deduplicates queued boarding writes per student and clears cleanly', () => {
    const store = {};
    globalThis.localStorage = {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    };
    clearOfflineQueue();
    enqueueOfflineWrite({ type: 'boarding', studentCode: 'stu-001', status: 'BOARDED' });
    enqueueOfflineWrite({ type: 'boarding', studentCode: 'stu-001', status: 'ABSENT' });
    enqueueOfflineWrite({ type: 'broadcast', busCode: 'bus-04', messageText: 'Delayed 5 min' });

    const q = getOfflineQueue();
    expect(q).toHaveLength(2);
    expect(q.find((i) => i.type === 'boarding').status).toBe('ABSENT');
    clearOfflineQueue();
    expect(getOfflineQueue()).toHaveLength(0);
  });
});
