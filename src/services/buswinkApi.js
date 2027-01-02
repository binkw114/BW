/**
 * BusWink° Data & Realtime Adapter
 * Single abstraction layer — swap this one file when migrating from Supabase to OVHcloud.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      realtime: { params: { eventsPerSecond: 5 } }
    })
  : null;

/**
 * Convert a school Reg No / Staff ID (e.g. "STU-9921") to a deterministic auth email,
 * or pass through a standard email address unchanged.
 */
export function normalizeLoginEmail(identifier) {
  const clean = String(identifier || '').trim().toLowerCase();
  if (!clean) return '';
  return clean.includes('@') ? clean : `${clean.replace(/[^a-z0-9._-]/g, '')}@buswink.school`;
}

async function resolveProfile(authUser) {
  if (!supabase || !authUser) return null;
  const fallback = {
    id: authUser.id,
    email: authUser.email,
    name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'BusWink User',
    role: authUser.user_metadata?.role || 'parent',
    assignedBus: authUser.user_metadata?.assigned_bus || 'Bus 04',
    regNo: authUser.user_metadata?.reg_no || null
  };
  try {
    const { data, error } = await supabase
      .from('bw_profiles')
      .select('role, full_name, assigned_bus_code, reg_no')
      .eq('id', authUser.id)
      .maybeSingle();
    if (error || !data) return fallback;
    return {
      id: authUser.id,
      email: authUser.email,
      name: data.full_name || fallback.name,
      role: data.role || fallback.role,
      assignedBus: data.assigned_bus_code || fallback.assignedBus,
      regNo: data.reg_no || fallback.regNo
    };
  } catch {
    return fallback;
  }
}

export async function signInWithSchoolAccount(identifier, password) {
  if (!supabase) return { ok: false, error: 'Backend is not configured in this environment.' };
  const email = normalizeLoginEmail(identifier);
  if (!email || !password) return { ok: false, error: 'Enter your Student Reg No / Email and password.' };
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    const profile = await resolveProfile(data.user);
    return { ok: true, user: profile };
  } catch (err) {
    return { ok: false, error: err?.message || 'Sign-in failed' };
  }
}

export async function signOutSchoolAccount() {
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn('[BusWink] signOut error:', err?.message);
  }
}

export async function getCurrentAuthSession() {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    if (!data?.session?.user) return null;
    return await resolveProfile(data.session.user);
  } catch {
    return null;
  }
}

export function onAuthChange(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
    if (!session?.user) {
      callback(null);
      return;
    }
    callback(await resolveProfile(session.user));
  });
  return () => data?.subscription?.unsubscribe?.();
}

// shortcut: browser Notification API covers background tabs; closed-app push when phone is locked requires a VAPID/FCM backend worker before school pilot
export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

export function sendBackgroundNotification(title, body) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  if (typeof document !== 'undefined' && !document.hidden) return false;
  try {
    new Notification(title, { body, icon: '/buswink-logo-dark.png', tag: 'buswink-arrival' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Load current student boarding statuses & bus states from Supabase (returns null if unavailable).
 */
export async function fetchLiveSnapshot() {
  if (!supabase) return null;
  try {
    const [{ data: students, error: sErr }, { data: buses, error: bErr }] = await Promise.all([
      supabase.from('bw_students').select('student_code, status, boarded_at'),
      supabase.from('bw_buses').select('bus_code, status, current_lat, current_lng, heading, current_speed')
    ]);
    if (sErr || bErr) return null;
    return { students: students || [], buses: buses || [] };
  } catch {
    return null;
  }
}

const OFFLINE_QUEUE_KEY = 'buswink_offline_queue_v1';

// shortcut: localStorage-backed offline queue handles typical school-bus dead zones (<100 writes); upgrade to IndexedDB if storing large offline payloads
export function getOfflineQueue() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOfflineQueue(items) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
  } catch { /* storage full */ }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('buswink-queue-change', { detail: { count: items.length } }));
  }
}

export function enqueueOfflineWrite(item) {
  const queue = getOfflineQueue();
  const next =
    item.type === 'boarding'
      ? [...queue.filter((q) => !(q.type === 'boarding' && q.studentCode === item.studentCode)), item]
      : [...queue, item];
  saveOfflineQueue(next);
  return next.length;
}

export function clearOfflineQueue() {
  saveOfflineQueue([]);
}

export async function flushOfflineQueue() {
  const queue = getOfflineQueue();
  if (!queue.length || !supabase) return { flushed: 0, remaining: queue.length };
  const remaining = [];
  let flushed = 0;
  for (const item of queue) {
    let ok = false;
    try {
      if (item.type === 'boarding') {
        const { error } = await supabase
          .from('bw_students')
          .upsert(
            {
              student_code: item.studentCode,
              status: item.status,
              boarded_at: item.boardedAt || null,
              updated_at: item.updatedAt || new Date().toISOString()
            },
            { onConflict: 'student_code' }
          );
        ok = !error;
      } else if (item.type === 'broadcast') {
        const { error } = await supabase.from('bw_broadcasts').insert({
          bus_code: item.busCode,
          sender_name: item.senderName,
          message: item.messageText
        });
        ok = !error;
      }
    } catch {
      ok = false;
    }
    if (ok) flushed++;
    else remaining.push(item);
  }
  saveOfflineQueue(remaining);
  return { flushed, remaining: remaining.length };
}

/**
 * Persist a student's boarding status (BOARDED / ABSENT / PENDING) so other phones sync live.
 */
export async function syncStudentBoarding(studentCode, status, boardedAt) {
  if (!supabase) return { ok: false, skipped: true };
  const updatedAt = new Date().toISOString();
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    enqueueOfflineWrite({ type: 'boarding', studentCode, status, boardedAt: boardedAt || null, updatedAt });
    return { ok: false, queued: true };
  }
  try {
    const { error } = await supabase
      .from('bw_students')
      .upsert(
        {
          student_code: studentCode,
          status,
          boarded_at: boardedAt || null,
          updated_at: updatedAt
        },
        { onConflict: 'student_code' }
      );
    if (error) {
      console.warn('[BusWink] syncStudentBoarding failed:', error.message);
      enqueueOfflineWrite({ type: 'boarding', studentCode, status, boardedAt: boardedAt || null, updatedAt });
      return { ok: false, queued: true, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    console.warn('[BusWink] syncStudentBoarding error:', err?.message);
    enqueueOfflineWrite({ type: 'boarding', studentCode, status, boardedAt: boardedAt || null, updatedAt });
    return { ok: false, queued: true, error: err?.message || 'Network error' };
  }
}

/**
 * Publish live bus GPS & status update (throttled by caller).
 */
export async function syncBusTelemetry(busCode, payload) {
  if (!supabase) return { ok: false, skipped: true };
  try {
    const { error } = await supabase
      .from('bw_buses')
      .upsert(
        {
          bus_code: busCode,
          status: payload.status,
          current_lat: payload.currentLat,
          current_lng: payload.currentLng,
          heading: payload.heading,
          current_speed: payload.currentSpeed,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'bus_code' }
      );
    if (error) {
      console.warn('[BusWink] syncBusTelemetry failed:', error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    console.warn('[BusWink] syncBusTelemetry error:', err?.message);
    return { ok: false, error: err?.message || 'Network error' };
  }
}

/**
 * Send a route broadcast message (Attendant -> Parents).
 */
export async function sendRouteBroadcast(busCode, senderName, messageText) {
  if (!supabase) return { ok: false, skipped: true };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    enqueueOfflineWrite({ type: 'broadcast', busCode, senderName, messageText });
    return { ok: false, queued: true };
  }
  try {
    const { error } = await supabase.from('bw_broadcasts').insert({
      bus_code: busCode,
      sender_name: senderName,
      message: messageText
    });
    if (error) {
      console.warn('[BusWink] sendRouteBroadcast failed:', error.message);
      enqueueOfflineWrite({ type: 'broadcast', busCode, senderName, messageText });
      return { ok: false, queued: true, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    console.warn('[BusWink] sendRouteBroadcast error:', err?.message);
    enqueueOfflineWrite({ type: 'broadcast', busCode, senderName, messageText });
    return { ok: false, queued: true, error: err?.message || 'Network error' };
  }
}

/**
 * Subscribe to Realtime student boarding & bus status updates across devices.
 * Returns an unsubscribe cleanup function.
 */
export function subscribeToLiveUpdates({ onStudentUpdate, onBusUpdate, onBroadcast } = {}) {
  if (!supabase) return () => {};

  // Unique channel name prevents React 18 StrictMode unmount from tearing down the remounted channel
  const channelName = `buswink-live-sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const channel = supabase
    .channel(channelName)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'bw_students' },
      (payload) => {
        if (payload.new && onStudentUpdate) onStudentUpdate(payload.new);
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'bw_buses' },
      (payload) => {
        if (payload.new && onBusUpdate) onBusUpdate(payload.new);
      }
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'bw_broadcasts' },
      (payload) => {
        if (payload.new && onBroadcast) onBroadcast(payload.new);
      }
    )
    .subscribe((status, err) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.warn('[BusWink] Realtime subscription issue:', status, err?.message || '');
      }
    });

  return () => {
    supabase.removeChannel(channel);
  };
}
