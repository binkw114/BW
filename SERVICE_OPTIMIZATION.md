# 💰 HopOn Mobility — Service Cost Optimization Blueprint

> **Document Objective**: Exhaustive guide detailing architectural patterns, code-level configurations, and operational guardrails to minimize or eliminate cloud service costs across Ably, Supabase, Mapping APIs, and Notification Gateways.
> **Target Cost Profile**: **$0.00 / month (100% Free-Tier Operation)** for a full 22-bus school fleet (~240 users).

---

## 📊 Cost Comparison Summary

| Service Layer | Unoptimized / Naive Approach | HopOn Optimized Approach | Monthly Savings |
| :--- | :--- | :--- | :--- |
| **Real-Time GPS (Ably)** | 1–2s continuous raw broadcasts (`7.2M+ msgs`) ➔ **$29–$49/mo** | Adaptive sampling (4s moving / 15s idling) ➔ **$0.00 (Free Tier)** | **100% Free** (<3.2M / 6M quota) |
| **Database (Supabase)** | Logging all 3s pings to Postgres ➔ **Disk & Compute Overages** | Ephemeral bypass + 30-day auto-prune ➔ **$0.00 (Free Tier)** | **100% Free** (<100MB / 500MB cap) |
| **Maps & Routing** | Google Maps Platform ($7/1,000 loads) ➔ **$180–$350/mo** | Leaflet + CartoDB tiles + Offline Polyline ➔ **$0.00** | **~$300/mo saved** |
| **Notifications** | Routine SMS for every stop ($0.015/SMS) ➔ **$145/mo** | FCM / Web Push (Free) + SMS for SOS only ➔ **<$1.00/mo** | **~$144/mo saved** |
| **Hosting & Edge** | Dedicated Cloud VM ➔ **$20–$40/mo** | Cloudflare Pages / Vercel Edge ➔ **$0.00 (Free Tier)** | **100% Free** |
| **Total Fleet Cost** | **$374 – $584 / month** | **$0.00 / month** | **$4,500+ / year saved per school** |

---

## 1. ⚡ Ably Real-Time Telematics Optimization

Ably Free Tier provides **200 concurrent connections**, **6,000,000 messages/month**, and **500 msgs/second**. Here is how we guarantee staying under every single quota:

### A. Adaptive GPS Sampling Engine
Never transmit coordinates at fixed 1-second intervals. In urban transit (e.g. Delhi NCR / Dwarka), buses spend 30–40% of their journey stopped at traffic signals, congestion, or picking up students.

```javascript
// On-Bus Tracker Client (TrackerPublisher.js)
let lastPublishedSpeed = 0;
let lastPublishTime = 0;

function shouldPublish(currentCoords, currentSpeed) {
  const now = Date.now();
  const elapsed = now - lastPublishTime;

  // 1. Moving (> 15 km/h): Send ping every 4 seconds
  if (currentSpeed > 15 && elapsed >= 4000) return true;

  // 2. Slow crawl (3 - 15 km/h): Send ping every 6 seconds
  if (currentSpeed > 3 && elapsed >= 6000) return true;

  // 3. Stopped / Idling (< 3 km/h): Throttle down to every 15 seconds
  if (currentSpeed <= 3 && elapsed >= 15000) return true;

  return false;
}
```
* **Impact**: Reduces raw outbound publishes per 50-minute trip from **1,500 pings** down to **~500 pings** (a **66% message volume reduction**).

---

### B. Compact Binary / Array Serialization (Bypass 5KB Chunks)
Ably meters messages in 5KiB increments. Verbose JSON objects with repeated key names waste memory and can accidentally split across chunks if telemetry metadata grows.

```javascript
// ❌ Naive Verbose JSON (~240 bytes)
{
  "busId": "bus-04",
  "routeId": "route-4",
  "latitude": 28.58301,
  "longitude": 77.05802,
  "speed": 26.4,
  "heading": 312.0,
  "timestamp": 1725701400000,
  "status": "IN_TRANSIT"
}

// ✅ HopOn Compact Array Payload (~42 bytes)
// [lat, lng, speed, heading, timestamp_offset, status_code]
[28.58301, 77.05802, 26.4, 312, 1400, 1]
```

---

### C. Channel Partitioning & Strict Echo Suppression
1. **Partition by Bus**: Never broadcast all 22 buses on a single `global-fleet` channel. A parent tracking Bus 04 should ONLY subscribe to `bus:04:tracking`.
   * *Math*: If 220 parents subscribe to a single channel, 1 bus ping = **221 messages**. By partitioning into `bus:04:tracking`, 1 bus ping = **11 messages** (only the 10 parents assigned to that bus + 1 admin).
2. **Disable Self-Echo**: By default, publishers receive their own messages back. Turn this off:
   ```javascript
   const ably = new Ably.Realtime({
     key: 'YOUR_API_KEY',
     echoMessages: false // Saves 1 message per ping
   });
   ```

---

### D. Dynamic Connection Lifecycle (Connect-on-Demand)
* **Rule**: Parents do not need a persistent WebSocket open 24 hours a day.
* **Implementation**:
  * The parent app connects to Ably **only when the user views the live tracking tab** or receives an upcoming proximity push notification.
  * When the app is minimized, tab hidden, or phone locked (`document.visibilityState === 'hidden'`), automatically detach from the channel and pause the connection.
  * *Result*: Peak concurrent connections drop from 240 down to **50–85 concurrent**, well below the 200 limit.

---

### E. Passive Subscribers for Presence
* In Ably, every client that registers in `presence.enter()` generates enter/leave/heartbeat events.
* **Rule**: Only the **Bus Attendant** enters presence (`channel.presence.enter({ role: 'driver', shift: 'morning' })`).
* **Parents join as passive listeners** (`channel.presence.subscribe(...)`) and never enter the presence set.
* *Savings*: Eliminates 220 continuous presence heartbeat pings.

---

## 2. 🗄️ Supabase & Database Storage Optimization

Supabase Free Tier provides **500MB Database storage**, **50,000 Monthly Active Users**, and **2GB bandwidth**.

### A. Ephemeral GPS Telemetry Bypass
* **Never write high-frequency 3-second pings to PostgreSQL**. Writing 500 pings × 22 buses × 2 shifts = 22,000 DB rows per day, bloating storage and eating compute credits.
* **Telemetry Routing**:
  * Live GPS coordinates flow **exclusively through Ably channels** directly to client screens.
  * PostgreSQL only records **Significant Lifecycle Events**:
    * `TRIP_STARTED` (with odometer/timestamp)
    * `STOP_ARRIVED` (geofence verified timestamp)
    * `STUDENT_BOARDED` / `STUDENT_ABSENT` (attendance record)
    * `BREAKDOWN_ALERT` / `SOS` (emergency audit log)
    * `TRIP_COMPLETED` (end time, average speed, total delay)
* *Database Load*: Drops from **~660,000 writes/month** down to **~1,200 writes/month**.

---

### B. Automated 30-Day Ephemeral Data Pruning
Ensure any temporary debug or breadcrumb tables are automatically purged to prevent hitting the 500MB disk ceiling:

```sql
-- Scheduled automated maintenance via pg_cron
CREATE OR REPLACE FUNCTION purge_expired_trip_logs()
RETURNS void AS $$
BEGIN
    DELETE FROM trip_events
    WHERE event_timestamp < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;
```

---

### C. Indexed Spatial Queries & Connection Pooling
* Use PostGIS spatial indices (`GIST(geom)`) for static stop geofence lookups to avoid full-table scans.
* Always connect frontend and edge workers via **Supabase Transaction Pooler (Port 6543 / Supavisor)** instead of direct Postgres connections to avoid exhausting PostgreSQL client slots.

---

## 3. 🗺️ Map Tiles, Routing & Geospatial Zero-Cost Strategy

Google Maps JavaScript API charges **$7.00 per 1,000 map loads** and Directions API charges **$5.00–$10.00 per 1,000 queries**. At 220 daily parents and 22 buses, this would cost **$180–$350/month**.

### A. Free Raster & Vector Tiles
* **Stack**: **Leaflet (`react-leaflet`)** paired with **CartoDB Voyager** or **OpenStreetMap**:
  ```javascript
  <TileLayer
    attribution='&copy; <a href="https://carto.com/">CARTO</a>'
    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
    maxZoom={19}
  />
  ```
* **Cost**: **$0.00**.

---

### B. Pre-Surveyed Static Polyline Architecture
* In school transport, buses follow fixed, pre-approved routes that only change a few times per academic year.
* **Optimization**:
  1. Generate the route driving polyline **once** during route setup using free OSRM (Open Source Routing Machine).
  2. Save the GeoJSON LineString directly in the database (`routes.route_polyline`).
  3. Clients load this cached polyline once upon opening the route.
  4. **Never call live directions or dynamic routing APIs while the bus is driving**.

---

### C. Client-Side Geofencing with `@turf/turf`
* Instead of running cloud geofencing workers:
  * Stop coordinates and 500m geofence radii are loaded locally in the parent app.
  * The parent's browser/phone runs `@turf/distance` locally against incoming bus pings.
* **Cost**: **$0.00 cloud compute**.

---

## 4. 🔔 Push Notifications & Messaging Gateway Hierarchy

Sending SMS to 220 parents twice a day = 440 SMS/day = ~9,680 SMS/month. At standard Indian SMS rates (₹0.15–₹0.25/SMS) or international rates ($0.015/SMS), this costs **₹2,000 to ₹12,000/month**.

### The 3-Tier Alert Hierarchy:

```
+-------------------------------------------------------------------------------+
|  TIER 1: 100% FREE (Standard Journey)                                        |
|  • In-App Web Audio Chime & Vibration (When app is active)                     |
|  • Firebase Cloud Messaging (FCM) / Web Push VAPID (When app is backgrounded) |
|  • Zero per-message fee • Unlimited volume                                    |
+-------------------------------------------------------------------------------+
                                       │
                                       ▼ (If high-priority delay or skip)
+-------------------------------------------------------------------------------+
|  TIER 2: NEAR-ZERO COST (Automated Messaging)                                |
|  • WhatsApp Business Cloud API (Meta provides 1,000 free service convos/mo)   |
|  • Used for Morning Broadcasts or Weather Delays                             |
+-------------------------------------------------------------------------------+
                                       │
                                       ▼ (Critical safety event only)
+-------------------------------------------------------------------------------+
|  TIER 3: PAID SMS FALLBACK (Strict Emergency Gate)                            |
|  • Triggered ONLY for: Breakdown SOS / Unscheduled Rescue Bus Handover        |
|  • Volume: <50 SMS per month across the entire school fleet                   |
|  • Cost: <$1.00 / month                                                       |
+-------------------------------------------------------------------------------+
```

---

## 5. 🏎️ Frontend Motion Engine (60 FPS Perception at Low Ping Cost)

The key to keeping data costs low without sacrificing user experience is the **HopOn Motion Smoothing Engine** (`motionEngine.js`):

1. **Client-Side LERP Interpolation**:
   * Even though the attendant phone only publishes a ping every 4–5 seconds, the parent client uses `requestAnimationFrame` to interpolate coordinates across the polyline over that interval.
   * **The user sees fluid 60 FPS motion** identical to apps that ping every 1 second.
2. **Lazy Map Render Loop**:
   * Pause the LERP calculation and Leaflet DOM re-renders whenever the user switches tabs or the screen is turned off.
   * Eliminates mobile CPU/battery drain on parent phones.

---

## 6. 📋 Practical Implementation Checklist

- [x] **Step 1**: Implement `shouldPublish()` adaptive throttle in tracker publisher (4s moving / 15s stopped).
- [x] **Step 2**: Configure Ably client with `echoMessages: false`.
- [x] **Step 3**: Enforce compact array payloads for GPS pings instead of verbose JSON objects.
- [x] **Step 4**: Attach visibility change listeners (`visibilitychange`) to disconnect Ably on app backgrounding.
- [x] **Step 5**: Route live GPS coordinates straight to Ably channels, keeping PostgreSQL writes reserved for milestones.
- [x] **Step 6**: Utilize Leaflet with CartoDB Voyager tiles and pre-calculated GeoJSON polylines.
- [x] **Step 7**: Configure Firebase Cloud Messaging (FCM) for 100% free arrival & boarding push notifications.
