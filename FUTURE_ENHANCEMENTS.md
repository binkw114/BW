we're # 🚀 HopOn — Future Enhancements & Backlog

This document tracks specialized features reserved for future release phases, including technical requirements, data models, and implementation guidelines.

---

## 📌 Phase 2 Backlog Items

### 1. 📷 Student QR / NFC Card Scanner (Conductor Badge Tap)
* **Objective**: Enable physical bus conductors to scan student ID cards or NFC RFID wristbands/badges upon boarding and deboarding the school bus.
* **Target Interface**: `TeacherView.jsx` / Dedicated Mobile Conductor App.
* **Key Capabilities**:
  * **Camera-Based QR Scanner**: Uses device camera (via `html5-qrcode` or `@zxing/library`) with high-fps barcode detection for student ID badges.
  * **NFC Reader Integration**: Uses Web NFC API (`NDEFReader`) on supported Android devices for tap-and-go boarding.
  * **Audio & Haptic Feedback**: Positive success chime and green flash when a student is recognized; warning vibration if an unassigned student taps the badge.
  * **Instant Cloud Sync**: Emits `STUDENT_BOARDED` event with GPS latitude/longitude and exact timestamp to notify parents in real time.
* **Data Schema Needed**:
  ```json
  {
    "badgeId": "NFC-8821-X9",
    "studentId": "STU-9921",
    "studentName": "Aarav Sharma",
    "busId": "BUS-14",
    "boardedTimestamp": "2026-09-01T07:42:15Z",
    "stopId": "STOP-02",
    "verificationMethod": "NFC_TAP" // "QR_SCAN" | "MANUAL_CHECKLIST"
  }
  ```

---

### 2. 🗓️ Parent Absence Notice System ("Skip Stop Today")
* **Objective**: Allow parents to notify the school and driver in advance if their child will not take the school bus (e.g. sick leave, parent drop-off), saving 5–10 minutes per route.
* **Target Interface**: `ParentView.jsx` (Hero card quick toggle) & `TeacherView.jsx` (Roster auto-exclusion).
* **Key Capabilities**:
  * **1-Tap Absence Toggle**: "Mark Aarav Absent for Morning Bus" / "Mark Absent for Afternoon Return".
  * **Driver Route Optimization**: Automatically greys out the student's stop or adjusts the stop countdown if all students at that stop are marked absent.
  * **Admin Audit Log**: Logs parent absence submissions with timestamps to prevent billing or attendance discrepancies.
* **Data Schema Needed**:
  ```json
  {
    "absenceId": "ABS-20260901-01",
    "studentId": "STU-9921",
    "date": "2026-09-01",
    "shift": "MORNING_PICKUP", // "AFTERNOON_DROPOFF" | "FULL_DAY"
    "reason": "SICK_LEAVE", // "FAMILY_EMERGENCY" | "PARENT_DROP" | "OTHER"
    "reportedBy": "Vikram Sharma (Parent)",
    "reportedAt": "2026-09-01T06:30:00Z"
  }
  ```

---

## 📌 Phase 3 Backlog Items
* **Driver Turn-by-Turn Navigation & Speed Limit Audio Warnings**.
* **Daily Trip PDF / CSV Attendance & Punctuality Scoring Exports**.
* **Native iOS & Android Builds (Capacitor / React Native Expo)**.
