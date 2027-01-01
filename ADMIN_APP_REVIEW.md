# 🏢 HopOn Admin Operations App — Component Map & Visual Review Sheet

Welcome to the refined **Admin Operations App** review. This document reflects the complete overhaul of all 4 Admin screens — featuring the minimal executive **Home** dashboard with attached command desk background, the focused **Live Fleet Radar Map**, the route-wise **Student Directory**, the newly converted **Bus Duty Deployment** page, and the refined **Admin Settings** console.

---

## 🧭 Overview of Admin App Tabs & Screens

The Admin Operations console provides 4 streamlined operational destinations + Settings:

| Tab / Screen | Route ID | Primary Purpose | Key Components & Changes |
| :--- | :--- | :--- | :--- |
| **1. Home** | `overview` | Executive Central Operations Cockpit | **[AD-2] Minimal & Executive Hero Card**: Refined dark vignette overlay on command desk photo, high-contrast white & mint typography, compact height, live telematics strip, **[AD-3] Real-Time 2x2 Telemetry Grid**, **[AD-4] Dynamic Emergency Advisory Strip** (rendered only when emergencies exist). |
| **2. Live Fleet Radar** | `fleet` | Central Multi-Bus Command | **Top Full-Screen Live Radar Map (52vh)** tracking all active buses, floating dispatch HUD with RTK lock, **4 Cluster Filter Pills (`All`, `Ongoing`, `Delayed`, `Completed`)**, **Minimal Focused Vehicle Cockpit Card** (Next stop, occupancy, 1-tap driver & attendant call), and **Emergency Rescue Standby Dispatch**. |
| **3. Students** | `roster` | Route-Wise Student Directory | **Anti-Color-Merge Dark Header**: Solid `#07221a` header with `#ffffff` title and `#a3d9c9` subtitle. **Smooth Collapsible Accordions**: Each route has a clickable header with rotating chevron `▼/▲`, pure white elevated card (`#ffffff`), and smooth slide-down show motion. Includes batch `Expand All / Collapse All` toggle buttons. |
| **4. Duty** | `staff` | Route-Wise Teacher Duty Deployment | **Anti-Color-Merge Dark Header**: Solid `#07221a` header with `#ffffff` title. **Smooth Collapsible Accordions**: Each bus deployment expands/collapses with smooth show motion and rotating chevron. Features high-contrast Driver and Teacher duty slots, Standby Teachers badge, and 1-Click Duty Reassignment modal. |
| **5. More** | `settings` | Admin Profile & Safety Thresholds | **Anti-Color-Merge Dark Header** with contrast back button, pure white elevated cards for Administrator Authority profile, Shift scheduler, Speed ceiling, and Emergency Hotlines. Zero background merge. |

---

## 🗺️ Screen 1: Admin Home Screen (`Home` Tab)

```text
┌────────────────────────────────────────────────────────┐
│ [AD-0] TOP APP BAR (With 3-Lines Menu ☰)               │
│  [☰] HopOn.                                       🔔   │
│      Delhi Public School (DPS), Dwarka           [AD]  │
├────────────────────────────────────────────────────────┤
│ [AD-2] MINIMAL & EXECUTIVE HERO CARD (Desk BG)         │
│ ┌────────────────────────────────────────────────────┐ │
│ │ (Subtle Tablet Command Desk BG + Deep Dark Vignette│ │
│ │                                                    │ │
│ │  FLEET DISPATCH • DPS DWARKA       [● Active Fleet]│ │
│ │  Fleet Operations                                  │ │
│ │  4 of 4 Buses On Route • Shift AM-09               │ │
│ │                                                    │ │
│ │  ┌──────────────────────────────────────────────┐  │ │
│ │  │ [🚌] Real-Time Telematics        Live Radar →│  │ │
│ │  └──────────────────────────────────────────────┘  │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-3] 2x2 TELEMETRY KPI GRID (Real-Time Live Data)    │
│ ┌───────────────────────────┬────────────────────────┐ │
│ │ [🚌 Green]                │ [⏱️ Green]              │ │
│ │ 4 / 5                     │ 94.8%                  │ │
│ │ Buses Live                │ Punctuality            │ │
│ ├───────────────────────────┼────────────────────────┤
│ │ [👥 Teal]                 │ [⚠️ Dynamic Red/Green] │ │
│ │ 142 / 160                 │ 1                      │ │
│ │ Students Boarded          │ Delayed Routes         │ │
│ └───────────────────────────┴────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-4] EMERGENCY ADVISORY STRIP (Only When Triggered)  │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [⚠️] 1 Route Delay Active                     ( > )│ │
│ │      Traffic congestion detected on active corridor│ │
│ └────────────────────────────────────────────────────┘ │
│ (Hidden automatically when zero delays / no emergency) │
├────────────────────────────────────────────────────────┤
│ [AD-6] ADMIN BOTTOM NAVIGATION DOCK (5 Tabs)           │
│ ┌────────────────────────────────────────────────────┐ │
│ │    [🏠]       [🚌]        [👥]        [📋]    [•••]  │ │
│ │   >Home<     Fleet      Students      Duty    More   │ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Screen 2: Admin Live Fleet Radar (`Fleet` Tab)

```text
┌────────────────────────────────────────────────────────┐
│ [1. FULL-SCREEN TOP GPS FLEET RADAR MAP (52vh Hero)]   │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [●] DPS Central Operations        [ 🗺️ Satellite ]  │ │
│ │  12 RTK Satellites Active          [ 🔲 Fit Bounds] │ │
│ │ ────────────────────────────────────────────────── │ │
│ │                                                    │ │
│ │   [🚌 Bus 07]               [🚌 Bus 12]            │ │
│ │        \                         /                 │ │
│ │         \──[Route 4 Polyline]───/                  │ │
│ │                     │                              │ │
│ │               [🚌 Bus 04] (Focused)                │ │
│ │                     │                              │ │
│ │              [🏫 DPS Dwarka]                       │ │
│ │                     │                              │ │
│ │               [🚌 Bus 22 (Rescue)]                 │ │
│ │                                                    │ │
│ ╰────────────────────────────────────────────────────╯ │
├────────────────────────────────────────────────────────┤
│ [2. CLUSTER FILTER PILLS (Floating Horizontal Rail)]   │
│ ┌──────────────┬──────────────┬─────────────┬────────┐ │
│ │ [All (5)]✓   │ [Ongoing (4)]│ [Delayed (1)│[Compl.]│ │
│ └──────────────┴──────────────┴─────────────┴────────┘ │
├────────────────────────────────────────────────────────┤
│ [3. MINIMAL & REFINED FOCUSED VEHICLE COCKPIT CARD]    │
│ ┌────────────────────────────────────────────────────┐ │
│ │ ROUTE 4 • DPS DWARKA         [ ● On Route • 35km/h ]│ │
│ │ Bus 04  DL 1PB 4021                                │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ Next: Sector 12 Market   •   Onboard: 14/28 Pupils │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [ 📞 Driver: Ramesh ]    [ 📞 Attendant: Priya ]   │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [4. EMERGENCY RESCUE STANDBY DISPATCH (Only When Needed)│
│ ┌────────────────────────────────────────────────────┐ │
│ │ [⚠️] Bus 04 Mechanical Assistance Alert            │ │
│ │      Standby Rescue Bus 22 is primed for dispatch  │ │
│ │      [ 🚀 Dispatch Rescue 22 ]                     │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [6. REFINED FLEET MANIFEST (Tap to Focus Map)]         │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🚌] Bus 04 (DL-01-AB-4040)         [LIVE • 32km/h]│ │
│ │      Route 4 • Ramesh K. & Priya S.                │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [🚌] Bus 12 (DL-01-CD-1212)         [LIVE • 28km/h]│ │
│ │      Route 12 • Gurpreet S. & Sunita R.            │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [🚌] Bus 07 (DL-01-EF-0707)  [TRAFFIC_DELAY • 8km/h]│ │
│ │      Route 7 • Manoj Y. & Anita R. (+8m delay)     │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [🚌] Bus 18 (DL-01-GH-1818)     [SCHEDULED • 0km/h]│ │
│ │      Route 18 • Sanjay R. & Deepak J.              │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [7. ADMIN BOTTOM NAVIGATION DOCK]                      │
│ ┌────────────────────────────────────────────────────┐ │
│ │    [🏠]       [🚌]        [👥]        [📋]    [•••]  │ │
│ │    Home     >Fleet<     Students      Duty    More   │ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Screen 3: Route-Wise Student Directory (`Students` Tab)

```text
┌────────────────────────────────────────────────────────┐
│ [AD-R0] TOP HEADER BAR                                 │
│  Student Directory                 [ 📥 Export CSV ]   │
│  12 Registered Pupils • Route-Wise Manifest            │
├────────────────────────────────────────────────────────┤
│ [AD-R1] SEARCH BAR                                     │
│  [ 🔍 Search student, grade, stop or bus...         ]  │
├────────────────────────────────────────────────────────┤
│ [AD-R2] ROUTE FILTER RAIL                              │
│  [ All Routes (12) ]✓  [ Bus 04 ]  [ Bus 12 ]  [ Bus 07│
├────────────────────────────────────────────────────────┤
│ [AD-R3] ROUTE 4 MANIFEST CARD                          │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🚌] Bus 04 • Route 4          [ 2 / 4 Boarded ]   │ │
│ │      Driver: Ramesh • Attendant: Priya             │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [👤] Aarav Sharma            [ ● BOARDED 07:22 AM ]│ │
│ │      Grade 5-B • Stop: Sec 11 (Gold Croft)   [ 📞 ]│ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [👤] Diya Patel              [ ● BOARDED 07:31 AM ]│ │
│ │      Grade 3-A • Stop: Sec 12 (Ashirwad)     [ 📞 ]│ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [👤] Kabir Mehta                   [ ⏳ PENDING ]  │ │
│ │      Grade 7-C • Stop: Sec 12 (Ashirwad)     [ 📞 ]│ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [👤] Meera Nair                    [ ⏳ PENDING ]  │ │
│ │      Grade 6-A • Stop: Dwarka Mor Metro      [ 📞 ]│ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-R4] ROUTE 12 MANIFEST CARD                         │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🚌] Bus 12 • Route 12         [ 2 / 3 Boarded ]   │ │
│ │      Driver: Gurpreet • Attendant: Sunita          │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [👤] Ananya Verma            [ ● BOARDED 07:18 AM ]│ │
│ │      Grade 4-C • Stop: Sector 6 Market       [ 📞 ]│ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [👤] Rohan Gupta             [ ● BOARDED 07:25 AM ]│ │
│ │      Grade 8-A • Stop: Sector 10 DDA Flats   [ 📞 ]│ │
│ ├────────────────────────────────────────────────────┤ │
│ │ [👤] Sneha Jain                    [ ⏳ PENDING ]  │ │
│ │      Grade 2-B • Stop: Sector 21 Metro       [ 📞 ]│ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Screen 4: Route-Wise Bus Duty Deployment (`Duty` Tab)

```text
┌────────────────────────────────────────────────────────┐
│ [AD-D0] TOP HEADER BAR                                 │
│  Bus Duty Deployment               [ 📥 Export Duty ]  │
│  Route-wise teacher & driver duty assignments • AM-09  │
├────────────────────────────────────────────────────────┤
│ [AD-D1] STANDBY AVAILABLE TEACHERS STRIP               │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🛡️] 2 Standby Teachers Ready         [Available]  │ │
│ │      Vikram Joshi, Meenakshi S. ready for duty     │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-D2] ROUTE 4 DUTY DEPLOYMENT CARD                   │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🚌] Bus 04 (DL-01-AB-4040)        [Active Route]  │ │
│ │      Route 4: Dwarka Sec 11 → Sec 12 → Dwarka Mor  │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ ┌──────────────────────┐  ┌──────────────────────┐ │ │
│ │ │ DRIVER DUTY      [📞]│  │ TEACHER DUTY     [✓] │ │ │
│ │ │ Ramesh Kumar         │  │ Priya Sen            │ │ │
│ │ │ Verified HMV License │  │ On-Board Certified   │ │ │
│ │ └──────────────────────┘  └──────────────────────┘ │ │
│ │                          [ 🔄 Assign Teacher Duty ]│ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-D3] ROUTE 12 DUTY DEPLOYMENT CARD                  │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🚌] Bus 12 (DL-01-CD-1212)        [Active Route]  │ │
│ │      Route 12: Dwarka Sector 6 to Sector 21        │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ ┌──────────────────────┐  ┌──────────────────────┐ │ │
│ │ │ DRIVER DUTY      [📞]│  │ TEACHER DUTY     [✓] │ │ │
│ │ │ Gurpreet Singh       │  │ Sunita Rao           │ │ │
│ │ └──────────────────────┘  └──────────────────────┘ │ │
│ │                          [ 🔄 Assign Teacher Duty ]│ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-D4] TEACHER DUTY REASSIGNMENT MODAL                │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Assign Teacher Duty • Bus 04                 [ ✕ ] │ │
│ │ Select certified teacher to deploy on Route 4:     │ │
│ │ [ ★ Vikram Joshi (Available Standby • +91...)   ▼ ]│ │
│ │ [ Confirm Teacher Duty Deployment ]                │ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Screen 5: Refined Admin Settings & System Controls (`More` Tab)

```text
┌────────────────────────────────────────────────────────┐
│ [AD-S0] TOP HEADER BAR                                 │
│  [ ← Home ] Admin Configuration                        │
│  Delhi Public School (DPS), Dwarka • Transport Command │
├────────────────────────────────────────────────────────┤
│ [AD-S1] ADMINISTRATOR AUTHORITY PROFILE CARD           │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [AD] Col. R. S. Rathore (Retd.)   [Verified Chief] │ │
│ │      Director of School Transport Operations       │ │
│ │      Admin ID: DPS-ADM-2026-9901                   │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ Hotline: +91 11 2808 4444 • transport@dpsdwarka... │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-S2] ACTIVE SHIFT SCHEDULE CONTROLLER               │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Active Shift Schedule               [Shift AM-09]  │ │
│ │ ┌────────────────────────┬───────────────────────┐ │ │
│ │ │ [☀️ Morning] Active    │ [🌅 Afternoon]        │ │ │
│ │ │ 07:00 – 08:30 AM       │ 01:30 – 03:00 PM      │ │ │
│ │ └────────────────────────┴───────────────────────┘ │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-S3] FLEET SAFETY & SPEED GOVERNANCE                │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Speed Governor Ceiling                  [ 40 km/h ]│ │
│ │ Stop Dwell Countdown                   [ 2:00 mins]│ │
│ │ Route Geofence Corridor                [ ● Active ]│ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-S4] EMERGENCY RESPONSE HOTLINES                    │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Delhi Traffic Police Control (1095)          [ 📞 ]│ │
│ │ Police Emergency PCR Helpline (112)          [ 📞 ]│ │
│ │ Dwarka Trauma Centre Sec 12 (011-2803-1000)  [ 📞 ]│ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [AD-S5] MASTER TELEMATICS AUDIT EXPORT                 │
│  [ 📥 Export Master Telematics Audit Log ]             │
└────────────────────────────────────────────────────────┘
```
