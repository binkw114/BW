# 📱 HopOn Parent App — Component Map & Review Sheet

Updated reflecting the latest refined Parent App structure and UI/UX design.

---

## 🗺️ Updated Visual Screen Wireframe (Parent App)

```text
┌────────────────────────────────────────────────────────┐
│ [TOP UTILITY STRIP]                                    │
│  WORKSPACE: [Parent App ▼]             [ AM ] [ PM ]   │
├────────────────────────────────────────────────────────┤
│ [P-0] TOP APP BAR (Anchored & Mobile-Safe)             │
│  HopOn.                                           🔔   │
│  Safe Rides. Brighter Tomorrows.                 [👤]  │
├────────────────────────────────────────────────────────┤
│ [P-1] HERO CARD: YOUR CHILD'S BUS (Scenic Bus Photo BG)│
│ ┌────────────────────────────────────────────────────┐ │
│ │ YOUR CHILD'S BUS                   (● Live Track)  │ │
│ │ "Good Morning, Aarav's bus         [ SUNNY SKY,    │ │
│ │  is on the way!"  [ → ]              YELLOW BUS &  │ │
│ │                                      SCHOOL SCENE] │ │
│ │ Arriving in                                        │ │
│ │ 8 mins                                             │ │
│ │ Next Stop: Sector 12                               │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [P-2] 2-TILE QUICK ACCESS GRID                         │
│ ┌────────────────────────┐  ┌────────────────────────┐ │
│ │ [📍]  Live Tracking    │  │ [🔔]   Notifications   │ │
│ │       Track bus on map │  │        School alerts   │ │
│ └────────────────────────┘  └────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [P-3] TRUST & SAFETY REASSURANCE BANNER                │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [🛡️] They travel safe,             ┌─────────────┐ │ │
│ │      You stay connected.           │ CHILD PHOTO │ │ │
│ │                                    └─────────────┘ │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [P-4] CURVED WAVE NOTCH NAVBAR (Organic Wave + Bubble) │
│       [ 🏠 ]                                           │
│  ╭───╮ (•) ╭───╮                                       │
│ ─╯   ╰─────╯   ╰────────────────────────────────────── │
│   Home          Track          Alerts         Profile  │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Parent Track Page Wireframe (Reordered & Refined)

```text
┌────────────────────────────────────────────────────────┐
│ [1. FULL-SCREEN TOP GPS RADAR MAP (Edge-to-Edge)]      │
│                                           [ ● 42 km/h ]│
│                                                        │
│             (📍 Live Map Radar - 52vh Full Top)        │
│                                                        │
│ ╰────────────────────────────────────────────────────╯ │
├────────────────────────────────────────────────────────┤
│ [2. IMPROVED STUDENT BAR STRUCTURE]                    │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [👤] Aarav Sharma               [ ● ONBOARD ]      │ │
│ │      Grade 5-B • Sector 10 Stop                    │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [ Aarav (5-B) ]    [ Diya (2-A) ]    [ Kabir (KG) ]│ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [3. ARRIVAL TELEMETRY & CLAY GAUGE]                    │
│   ETA 8 Mins • 2.4 km remaining • Speed 42 km/h        │
├────────────────────────────────────────────────────────┤
│ [4. ROUTE CHECKLIST]                                   │
│   Stop 3 of 8 • Timeline progress                      │
├────────────────────────────────────────────────────────┤
│ [5. ASSIGNED CARE CREW (No Star Rating)]               │
│   Driver: Vikram Singh (8 yrs safe transit service)    │
│   Attendant: Sunita Devi (Certified Child Caregiver)   │
└────────────────────────────────────────────────────────┘
```

---

## 🗺️ Parent Profile Page Wireframe (High Contrast & Clear)

```text
┌────────────────────────────────────────────────────────┐
│ [TOP BAR: High Contrast White Typography (No Masking)] │
│  [ ← Home ]                                            │
│  Parent Profile                                        │
│  Account, student bus passes & guardian contacts       │
├────────────────────────────────────────────────────────┤
│ [1. PRIMARY GUARDIAN ACCOUNT CARD]                     │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [👤 Photo] Priya Sharma         [ Primary Guardian]│ │
│ │            ID: PAR-2026-8842 • Verified Parent     │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [📞 Phone] +91 98765 43210   [✉️ Email] priya@...   │ │
│ │ [📍 Pickup Address] Sector 10, Dwarka, New Delhi   │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [2. REGISTERED STUDENTS & DIGITAL RFID PASSES]         │
│ ┌────────────────────────────────────────────────────┐ │
│ │ [AS] Aarav Sharma (Class 5-B)      [● Active Rider]│ │
│ │  Bus 3 (DL 1PB 4021) • Stop: Sector 10 Community   │ │
│ │  RFID: RFID-8812-OK • Morning Pickup: 07:22 AM     │ │
│ │ ────────────────────────────────────────────────── │ │
│ │ [DS] Diya Sharma (Class 2-A)       [● Active Rider]│ │
│ │  Bus 3 (DL 1PB 4021) • Stop: Sector 10 Community   │ │
│ │  RFID: RFID-9904-OK • Morning Pickup: 07:22 AM     │ │
│ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│ [3. AUTHORIZED PICKUP CAREGIVERS]                      │
│   • Vikram Sharma (Father)            [ Authorized ]   │
│   • Anita Verma (Grandmother)         [ Authorized ]   │
├────────────────────────────────────────────────────────┤
│ [4. TRANSIT ALERTS & ROCKER SWITCHES]                  │
│   • Proximity Arrival Chime (500m)       [ (•) ON ]    │
│   • Live RFID Boarding Alerts            [ (•) ON ]    │
│   • Traffic & Route Delay Broadcasts     [ (•) ON ]    │
│   [ Save Preferences ]                                 │
├────────────────────────────────────────────────────────┤
│ [5. SCHOOL TRANSIT HELPDESK]                           │
│   Delhi Public School, Sector 10 Dwarka                │
│   [ 📞 Call Transport Helpdesk (+91 11 2803 1000) ]    │
└────────────────────────────────────────────────────────┘
```

---

## 📋 Completed Updates Log

| Ref ID | Element | Updates Completed | Status |
| :--- | :--- | :--- | :--- |
| **`P-0`** | **Header & Utility Strip Visibility** | Top utility strip and P-0 header bar **now only show on the Home page** (`overview`), maximizing full screen immersion across Track, Alerts, and Profile pages. | **Completed** |
| **`P-1`** | **Hero Card Background** | Set high-resolution sunny school bus & skyline photo (`/parent-hero-bg.jpg`) as background with a **very light, delicate white tint** (fading from 45% to 0% across the left) so text is crisp without washing out or smudging the photo. Right arrow button `[→]` placed inline beside "way!". | **Completed** |
| **`P-2`** | **Quick Access Grid** | Removed `Route Details` and `Child Info` grid items. Replaced with streamlined 2-column tactile tiles: `Live Tracking` and `Notifications`. | **Completed** |
| **`P-3`** | **Today's Journey** | Completely removed the `Today's Journey` section from the Parent Home screen. | **Completed** |
| **`P-4`** | **Curved Wave Notch Navbar** | Implemented bottom navigation bar with organic curved SVG notch and an elevated floating circular bubble with Parent Royal Blue gradient (`#0d2644` to `#2563eb`) and drop shadow matching the user's reference image. | **Completed** |
| **`P-6`** | **Track Page Full-Screen Top Map** | Implemented edge-to-edge full screen top GPS Radar Map (52vh) with the improved Student Bar and rest of info below it. | **Completed** |
| **`P-7`** | **Care Crew Rating** | Removed star rating badge (`4.96 ★`) from the Assigned Care Crew card. | **Completed** |
| **`P-8`** | **Map HUD Cleanup** | Removed `near_me Route 4`, floating bottom bus stop pill `🚌 Bus 3 • Passing Sector 10 Stop GPS Live`, destination pill `DPS Dwarka`, and top recenter button `[ ⌖ ]` from the live map on the Track page, keeping only the discreet live speed gauge for a clean, completely unobstructed GPS map view. | **Completed** |
| **`P-9`** | **Navbar Chat Sync Fix** | Fixed navbar state when closing the Transit Messenger chat modal. When user closes the modal from Track page, the active tab state properly updates so the bottom curved notch navbar points back to Track instead of staying stuck on Chat. | **Completed** |
| **`P-10`** | **Refined Transit Messenger UI** | Redesigned popup chat modal with attendant presence sub-header (`Sunita Devi • On Duty` with green pulse dot), transit date divider, royal blue parent bubbles with read ticks (`✓✓`), quick-reply message chips, and rounded tactile composer. | **Completed** |
| **`P-11`** | **Refined Parent Profile & Contrast Fix** | Created dedicated `ParentProfileView` with high-contrast white header typography that is never masked by the dark `#0d2644` top bar. Added Priya Sharma guardian card, 2 registered students with digital RFID bus passes (Aarav & Diya), authorized pickup caregivers, notification toggles, and school transit support button. | **Completed** |

