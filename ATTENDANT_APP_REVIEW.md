# 📋 HopOn Attendant App — Component Map & Visual Review Sheet

Welcome to the **Attendant App** review. This document reflects the refined Attendant App architecture — incorporating the sliding workspace drawer (☰), the refined Active Bus Hero Card with 3D isometric night map, the **Trip** page with dynamic full-screen live map transition & `[End Trip]` button, the dedicated **Messages & Dispatch** center with synced navbar, and the high-contrast **Profile & Settings** header.

---

## 🧭 Overview of Attendant App Tabs & Screens

The Attendant App consists of **4 streamlined navigation destinations**:

| Tab / Screen | Route ID | Primary Purpose | Key Components |
| :--- | :--- | :--- | :--- |
| **1. Home** | `overview` | Pre-trip cockpit & hero view | Refined Active Bus Hero Card (with 3D isometric night map & route badge), 2-tile metric strip, Pre-Trip Launchpad, Safety First banner, and 3-lines (☰) sliding workspace drawer |
| **2. Trip & Live Route** | `attendance` | Live trip console & dynamic map transition | Pre-trip overview transitioning into **Top Full-Screen Live Map** on `[Start Trip]`, speed HUD, floating next stop HUD, `[End Trip]` button, boarding gauge dial, 2-minute tardy countdown timer, and student cards |
| **3. Messages** | `messages` | Dedicated parent broadcast & radio center | Quick broadcast composer with delay chips, central transport desk radio feed, sent history log, and perfectly synced navbar |
| **4. Profile & Settings** | `settings` | Credentials, vehicle checklist & dispatch hotline | High-contrast dark header typography, driver partner card with 1-tap call, pre-trip vehicle safety checklist, chime toggles, and transport supervisor hotline |

---

## 🍔 Sliding Workspace & Shift Drawer (Activated by ☰)

```text
┌────────────────────────────────────────────────────────┐
│ [☰] HopOn Workspaces                             [✕]   │
│  Switch active operations mode                         │
├────────────────────────────────────────────────────────┤
│ SELECT WORKSPACE                                       │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🏠] Parent App (Safe Rides. Brighter Tomorrows.)  │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [👥] Attendant App (Every Stop. A Safer Tomorrow.)✓│ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [📊] Admin Operations (DPS Dwarka Fleet Radar)     │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [🚌] Simulator QA (Virtual Bus Telematics)         │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ ACTIVE SHIFT SCHEDULE                                  │
│ ┌───────────────────────────┬────────────────────────┐ │
│ │ [☀️ Morning (AM)] Active   │ [🌅 Afternoon (PM)]    │ │
│ │ 07:00 - 08:30 AM          │ 01:30 - 03:00 PM       │ │
│ └───────────────────────────┴────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [●] GPS Live Radar • 5 / 5 Buses Connected             │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Screen 1: Attendant Home Screen (`Home` Tab)

```text
┌────────────────────────────────────────────────────────┐
│ [A-0] TOP APP BAR (With 3-Lines Menu ☰)                │
│  [☰] HopOn.                                       🔔   │
│      Every Stop. A Safer Tomorrow.               [RK]  │
├────────────────────────────────────────────────────────┤
│ [A-1] MINIMAL & PROFESSIONAL ACTIVE BUS HERO CARD      │
│ ┌────────────────────────────────────────────────────┐ │
│ │ (Dark Isometric Night Map Background)              │ │
│ │                                                    │ │
│ │  ROUTE 4 • DWARKA EXPRESS           [ ● On Duty ]  │ │
│ │  Bus 3                                             │ │
│ │  DL 1PB 4021 • DPS, Dwarka                         │ │
│ │                                                    │ │
│ │  ┌──────────────────────────────────────────────┐  │ │
│ │  │ Next: Sector 12 Market            3 mins (→) │  │ │
│ │  └──────────────────────────────────────────────┘  │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-2] 2-TILE OPERATIONAL METRIC STRIP                  │
│ ┌───────────────────────────┬────────────────────────┐ │
│ │ [👥 Amber]                │ [📍 Red]               │ │
│ │ 22 / 28                   │ 4                      │ │
│ │ Students Onboard          │ Stops Remaining        │ │
│ └───────────────────────────┴────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-3] PRE-TRIP READINESS & INSPECTION LAUNCHPAD        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Pre-Trip Shift Readiness                           │ │
│ │ Morning Route 4 • Shift AM-09                      │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ • Bus 3 (DL 1PB 4021) Verified                     │ │
│ │ • Driver Partner: Vikram Singh Verified            │ │
│ │ • First Aid Kit & Emergency Exits Inspected        │ │
│ │                                                    │ │
│ │ [ 🚀 Start Morning Route > ]                       │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-4] STUDENT SAFETY FIRST COMPLIANCE BANNER           │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🛡️] Student Safety First                          │ │
│ │      Ensure all students are seated safely before  │ │
│ │      moving to the next stop.                      │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-5] ATTENDANT BOTTOM NAVIGATION DOCK (4 Tabs)        │
│ ┌────────────────────────────────────────────────────┐ │
│ │      [🏠]          [📍]           [💬]       [⚙️]   │ │
│ │      Home          Trip         Messages   Profile │ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Screen 2: Attendant Live Trip Console (`Trip` Tab)

### State A: Pre-Trip Mode (`tripActive === false`)
```text
┌────────────────────────────────────────────────────────┐
│ [A-T0] ROUTE CONTEXT STRIP                             │
│  [●] DELHI PUBLIC SCHOOL (DPS)       [ Shift AM-09 ]   │
│  Bus 3 • Live Trip Console        Driver: Vikram Singh │
├────────────────────────────────────────────────────────┤
│ [A-T1] PRE-TRIP SHIFT LAUNCHPAD CARD                   │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🛡️] Pre-Trip Shift Launchpad      [Ready to Start]│ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [🚌] Bus 3 (DL 1PB 4021)   [👥] Driver: Vikram S. │ │
│ │ [📍] Route 4 (8 Stops)     [✓] Safety Compliant   │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [ ▶️ Start Morning Route Trip ]                     │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-T2] ROUTE 4 STOPS CORRIDOR (8 Stops Timeline)       │
│  (1) Sector 6 Depot                                    │
│  (2) Sector 8 Metro Station                            │
│  (3) Sector 10 Community Center                        │
│  (4) Sector 12 Market                                  │
│  ...                                                   │
└────────────────────────────────────────────────────────┘
```

### State B: Active Trip Mode (`tripActive === true`)
*(Smoothly transitions to top full-screen live map with End Trip trigger)*
```text
┌────────────────────────────────────────────────────────┐
│ [A-T3] TOP FULL-SCREEN LIVE MAP HERO                   │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [● Bus 3 • Route 4 Live]                [ 32 km/h ]│ │
│ │                                                    │ │
│ │       (📍 Interactive Leaflet Map Canvas)          │ │
│ │          - Live Bus Pin (DL 1PB 4021) moving       │ │
│ │          - Route 4 Polyline Corridor & Stops       │ │
│ │                                                    │ │
│ │ [📍 Next: Sector 12 (ETA 3m)]    [ 🛑 End Trip ]   │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-T4] BOARDING PROGRESS GAUGE CARD                    │
│ ┌────────────────────────────────────────────────────┐ │
│ │ BOARDING STATUS                   ┌──────────────┐ │ │
│ │ 22 / 28 (79%)                     │  (SVG DIAL)  │ │ │
│ │                                   └──────────────┘ │ │
│ │ [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░] (Fill Progress Bar)     │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [ Pending: 6 ]      [ Onboard: 22 ]   [ Absent: 0 ]│ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-T5] ATTENDANT ACTION BAR                            │
│  [ 📢 Broadcast to Parents ]      [ ⏱️ 2:00 Tardy ]    │
│  *(Scan badge removed per specification)*              │
├────────────────────────────────────────────────────────┤
│ [A-T6] FILTER TRACK & SEARCH WELL                      │
│  [ All (28) ] [ Pending (6) ] [ Boarded (22) ] [Absent]│
│  🔍 Search students, grade, or pickup stops...         │
├────────────────────────────────────────────────────────┤
│ [A-T7] STUDENT ROSTER STACK (Cards)                    │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [AS] Aarav Sharma               [📞 Call Parent]   │ │
│ │      Grade 5-B • Sector 10 Stop                    │ │
│ │      ✓ Boarded at 07:21 AM                         │ │
│ │      [ ↩ Undo Attendance (Boarded) ]               │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-T8] EMERGENCY ASSISTANCE SOS TRIGGER                │
│  [ 🛡️ Emergency Assistance SOS ]                       │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Screen 3: Attendant Messages & Dispatch Center (`Messages` Tab)

```text
┌────────────────────────────────────────────────────────┐
│ [A-M0] MESSAGES & DISPATCH HEADER                      │
│  [← Home]                                              │
│  Messages & Dispatch                                   │
│  Parent route broadcasts & central transport radio     │
├────────────────────────────────────────────────────────┤
│ [A-M1] BROADCAST TO PARENTS CARD                       │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [📢] Broadcast to Parents           [● Active Chan]│ │
│ │      Sent to all 28 parents on Bus 3 (Route 4)     │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ Quick Presets:                                     │ │
│ │ [🚦 Traffic delay 5-8m]  [🌧️ Weather slowdown]     │ │
│ │ [🏫 Approaching DPS]     [📍 Departed Sector 10]   │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [ Input: "Type message to blast to parents..."   ] │ │
│ │ [ 📢 Send Broadcast to All Parents ]               │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-M2] CENTRAL TRANSPORT DESK RADIO CHANNEL            │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [📻] Transport Desk Radio            [📞 Call Desk]│ │
│ │ ────────────────────────────────────────────────── │ │
│ │ • 07:05 AM [Desk]: Route 4 corridor traffic clear. │ │
│ │ • 07:11 AM [Vikram (Driver)]: Departed depot.      │ │
│ │ • 07:22 AM [Rajesh (You)]: Sector 10 cleared.      │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [ 👍 Clear to next stop ]     [ ⚠️ Signal delay 3m ]│ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-M3] TODAY'S BROADCAST HISTORY                       │
│  • 07:10 AM: Bus 3 departed Sector 6 Depot (28 Notified│
│  • 07:18 AM: Sector 8 boarding completed (28 Notified) │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Screen 4: Attendant Profile & Settings (`Profile` Tab)

```text
┌────────────────────────────────────────────────────────┐
│ [A-P0] REFINED HIGH-CONTRAST ATTENDANT HEADER          │
│  [← Home]                                              │
│  Attendant Profile & Ops                               │
│  Crew credentials, bus equipment & shift preferences   │
├────────────────────────────────────────────────────────┤
│ [A-P1] ATTENDANT IDENTITY CARD                         │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [RK] Rajesh Kumar            [✓ Verified Attendant]│ │
│ │      Lead Bus Attendant • First Aid Certified      │ │
│ │      ID: ATT-402 • Delhi Public School (DPS)        │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-P2] DRIVER PARTNER DETAILS                          │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [👨‍✈️] Vikram Singh (Senior Driver)    [ 📞 Call ]    │ │
│ │      DL 1PB 4021 • Bus 3                           │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [A-P3] PRE-TRIP VEHICLE SAFETY INSPECTION CHECKLIST    │
│  [✓] First Aid Box restocked and verified             │
│  [✓] Emergency exits & glass hammer accessible        │
│  [✓] Seatbelts inspected & sanitization complete      │
├────────────────────────────────────────────────────────┤
│ [A-P4] SHIFT PREFERENCES & AUDIO CHIMES                │
│  • Boarding Confirmation Chime            [ (•) ON ]  │
│  • Tardy Student Wait Alert (2 min)       [ (•) ON ]  │
├────────────────────────────────────────────────────────┤
│ [A-P5] CENTRAL TRANSPORT DESK HOTLINE                  │
│  [ 📞 Emergency Central Transport Desk: 011-2808-4444 ]│
└────────────────────────────────────────────────────────┘
```

---

## 🎯 Updated Component Index Reference for Attendant App

| Reference ID | Component / Element Name | Description | Status |
| :--- | :--- | :--- | :--- |
| **`A-0`** | **Top App Bar with ☰ Menu** | 3-lines menu button opening sliding workspace drawer, logo, RK avatar | ✅ Updated |
| **`A-1`** | **Refined Active Bus Hero Card** | Vibrant 3D isometric night map, Route 4 badge, floating Next Stop HUD | ✅ Refined |
| **`A-2`** | **2-Tile Metric Strip** | `Students Onboard: 22/28` and `Stops Remaining: 4` | ✅ Active |
| **`A-3`** | **Pre-Trip Readiness Launchpad** | Morning route check, safety equipment status, `[Start Route]` CTA | ✅ Active |
| **`A-4`** | **Safety Compliance Banner** | *"Student Safety First: Ensure all students are seated safely"* | ✅ Active |
| **`A-5`** | **Attendant Bottom Dock** | 4-tab bar: `Home`, `Trip`, `Messages`, `Profile` | ✅ Updated |
| **`A-T0`** | **Trip Route Context Strip** | DPS Dwarka, Shift AM-09, Bus 3 Checklist | ✅ Active |
| **`A-T1`** | **Pre-Trip Launchpad Card** | Launchpad with `[Start Morning Route Trip]` primary trigger | ✅ New |
| **`A-T2`** | **Route Stops Corridor** | 8-stop chronological sequence with scheduled boarding counts | ✅ New |
| **`A-T3`** | **Top Full-Screen Live Map Hero** | 52vh interactive Leaflet canvas with `[🛑 End Trip]` button | ✅ New / Dynamic |
| **`A-T4`** | **Boarding Gauge Dial & Bar** | 79% circular gauge, progress bar, and 3 status counts | ✅ Active |
| **`A-T5`** | **Attendant Action Bar** | 2-button bar: `[Broadcast]` (routes to Messages) & `[⏱️ 2:00 Wait]` | ✅ Updated |
| **`A-T6`** | **Roster Filter Track & Search** | Segmented filter pills (`All`, `Pending`, `Boarded`, `Absent`) + Search | ✅ Active |
| **`A-T7`** | **Student Roster Cards** | Student card with `[✓ Boarded]`, `[✕ Mark Absent]`, `[Undo]`, `[📞 Call]` | ✅ Active |
| **`A-T8`** | **Emergency Assistance SOS** | Full-width emergency trigger to alert central desk & parents | ✅ Active |
| **`A-M0`** | **Messages & Dispatch Header** | Clean header with `[← Home]` and descriptive subtitle | ✅ New |
| **`A-M1`** | **Parent Broadcast Composer** | Composer with preset quick chips for traffic delays, rain, departure | ✅ New |
| **`A-M2`** | **Transport Desk Radio Channel** | Internal operations coordination feed with desk & driver Vikram | ✅ New |
| **`A-M3`** | **Broadcast History Stack** | Feed of sent broadcasts with timestamps and delivery counts | ✅ New |
| **`A-P0`** | **High-Contrast Profile Header** | High-contrast dark typography `#0f172a` with white back button | ✅ Fixed |
| **`A-P1`** | **Attendant Identity Card** | Rajesh Kumar credentials, certified first-aid responder badge | ✅ Active |
| **`A-P2`** | **Driver Partner Card** | Vikram Singh contact card with instant 1-tap call | ✅ Active |
| **`A-P3`** | **Vehicle Safety Checklist** | Pre-trip safety inspection item switches | ✅ Active |
| **`A-P4`** | **Audio & Chime Toggles** | Attendant boarding chimes and tardy countdown alert toggles | ✅ Active |
| **`A-P5`** | **Supervisor Hotline** | Direct 1-tap emergency call to central dispatch desk | ✅ Active |
