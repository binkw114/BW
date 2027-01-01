/**
 * 🚌 HopOn Motion & Physics Engine
 * Implements Kalman Filtering, 60 FPS LERP Interpolation, Bearing Angle Rotation,
 * Polyline Snapping, and Dead Reckoning.
 */

// Simple 1D/2D Kalman Filter for GPS Noise Smoothing
export class KalmanFilter {
  constructor(processNoise = 0.0001, measurementNoise = 0.002) {
    this.q = processNoise; // Process noise covariance
    this.r = measurementNoise; // Measurement noise covariance
    this.x = null; // State estimate [lat, lng]
    this.p = 1.0; // Estimation error covariance
  }

  filter(lat, lng) {
    if (this.x === null) {
      this.x = { lat, lng };
      return this.x;
    }

    // Prediction step
    this.p = this.p + this.q;

    // Measurement update (Kalman Gain)
    const k = this.p / (this.p + this.r);

    // Calculate impossible jump delta (e.g. > 150m in 1 sec)
    const dist = calculateDistance(this.x.lat, this.x.lng, lat, lng);
    if (dist > 0.3) {
      // Reject extreme multipath reflection jumps, rely on prediction
      return this.x;
    }

    this.x.lat = this.x.lat + k * (lat - this.x.lat);
    this.x.lng = this.x.lng + k * (lng - this.x.lng);
    this.p = (1 - k) * this.p;

    return { lat: this.x.lat, lng: this.x.lng };
  }
}

// Great-circle distance between two points in Kilometers (Haversine formula)
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate Bearing Angle (0° to 360°) between two coordinates
export function calculateBearing(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;

  const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));

  let brng = toDeg(Math.atan2(y, x));
  return (brng + 360) % 360;
}

// Spherical shortest-arc angle interpolation (prevents 350° to 10° spinning 340° in wrong direction)
export function lerpAngle(startAngle, endAngle, t) {
  const diff = ((((endAngle - startAngle) % 360) + 540) % 360) - 180;
  return (startAngle + diff * t + 360) % 360;
}

// Linear Interpolation
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Snap coordinate to closest segment on polyline
export function snapToPolyline(lat, lng, polyline) {
  if (!polyline || polyline.length < 2) return [lat, lng];

  let minDistance = Infinity;
  let snappedPoint = [lat, lng];

  for (let i = 0; i < polyline.length - 1; i++) {
    const p1 = polyline[i];
    const p2 = polyline[i + 1];

    const proj = projectPointOnSegment(lat, lng, p1[0], p1[1], p2[0], p2[1]);
    const dist = calculateDistance(lat, lng, proj[0], proj[1]);

    if (dist < minDistance) {
      minDistance = dist;
      snappedPoint = proj;
    }
  }

  // If drift is > 150m (0.15km), don't snap (assume driver is on a real-world detour)
  if (minDistance > 0.15) {
    return [lat, lng];
  }

  return snappedPoint;
}

// Project point onto line segment
function projectPointOnSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;

  if (dx === 0 && dy === 0) return [x1, y1];

  const t = ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy);
  const clampedT = Math.max(0, Math.min(1, t));

  return [x1 + clampedT * dx, y1 + clampedT * dy];
}
