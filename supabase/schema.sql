-- ============================================================================
-- 🚌 HopOn Mobility Platform: Multi-Tenant PostgreSQL Schema
-- ============================================================================

-- Enable PostGIS for Spatial Geofencing & Polyline Calculations
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 1. SCHOOLS (Multi-Tenant Master Table)
CREATE TABLE IF NOT EXISTS schools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_code VARCHAR(20) UNIQUE NOT NULL, -- e.g. 'OAK-2026'
    name VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    logo_url TEXT,
    contact_phone VARCHAR(20),
    contact_email VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. USERS (School Staff, Attendants, Drivers, Admins)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('superadmin', 'school_admin', 'teacher', 'driver')),
    full_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    staff_id VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. BUSES (Fleet Registry)
CREATE TABLE IF NOT EXISTS buses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
    bus_number VARCHAR(50) NOT NULL, -- e.g. "Bus 04"
    license_plate VARCHAR(50) NOT NULL,
    seating_capacity INT NOT NULL DEFAULT 40,
    driver_name VARCHAR(150),
    driver_phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(school_id, bus_number)
);

-- 4. ROUTES (Pre-Defined Routes & Shift Variations)
CREATE TABLE IF NOT EXISTS routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
    bus_id UUID REFERENCES buses(id) ON DELETE SET NULL,
    route_name VARCHAR(150) NOT NULL, -- e.g. "Route 4: Sector 45 to Oakridge Campus"
    route_polyline JSONB NOT NULL, -- GeoJSON LineString of roads
    total_distance_km NUMERIC(5,2),
    estimated_duration_mins INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. ROUTE_STOPS (Ordered Waypoints on Route)
CREATE TABLE IF NOT EXISTS route_stops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    route_id UUID REFERENCES routes(id) ON DELETE CASCADE,
    stop_name VARCHAR(150) NOT NULL,
    sequence_order INT NOT NULL, -- 1, 2, 3...
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    geofence_radius_meters INT DEFAULT 75,
    scheduled_pickup_time TIME,
    scheduled_dropoff_time TIME,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(route_id, sequence_order)
);

-- 6. STUDENTS (Student Directory & Parent Binding)
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
    student_access_key VARCHAR(50) UNIQUE NOT NULL, -- e.g. "STU-9921"
    full_name VARCHAR(150) NOT NULL,
    grade_section VARCHAR(50),
    bus_id UUID REFERENCES buses(id) ON DELETE SET NULL,
    assigned_stop_id UUID REFERENCES route_stops(id) ON DELETE SET NULL,
    parent_name VARCHAR(150),
    parent_phone VARCHAR(20) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. TRIPS (Live & Historical Journeys)
CREATE TABLE IF NOT EXISTS trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
    bus_id UUID REFERENCES buses(id) ON DELETE CASCADE,
    route_id UUID REFERENCES routes(id) ON DELETE CASCADE,
    tracker_teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
    shift_type VARCHAR(20) NOT NULL CHECK (shift_type IN ('morning', 'afternoon', 'custom')),
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'completed', 'breakdown', 'cancelled')),
    started_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    current_speed_kmh NUMERIC(4,1) DEFAULT 0,
    current_latitude DOUBLE PRECISION,
    current_longitude DOUBLE PRECISION,
    current_heading_deg NUMERIC(5,2) DEFAULT 0,
    last_ping_at TIMESTAMP WITH TIME ZONE,
    delay_minutes INT DEFAULT 0,
    is_rescue_trip BOOLEAN DEFAULT FALSE,
    original_bus_id UUID REFERENCES buses(id) ON DELETE SET NULL
);

-- 8. TRIP_EVENTS (Boarding, Checkpoints, Delays & Emergencies)
CREATE TABLE IF NOT EXISTS trip_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('trip_started', 'student_boarded', 'student_absent', 'stop_arrived', 'traffic_delay', 'breakdown_alert', 'sos_emergency', 'trip_ended')),
    student_id UUID REFERENCES students(id) ON DELETE SET NULL,
    stop_id UUID REFERENCES route_stops(id) ON DELETE SET NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    notes TEXT,
    event_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. TRIP_LIVE_PINGS (High-Frequency Ephemeral Buffer for Analytics/Replay)
CREATE TABLE IF NOT EXISTS trip_live_pings (
    id BIGSERIAL PRIMARY KEY,
    trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    speed_kmh NUMERIC(4,1),
    heading_deg NUMERIC(5,2),
    accuracy_meters NUMERIC(4,1),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES for Sub-Millisecond Spatial & Live Querying
CREATE INDEX IF NOT EXISTS idx_trips_school_status ON trips(school_id, status);
CREATE INDEX IF NOT EXISTS idx_trips_bus_live ON trips(bus_id) WHERE status = 'live';
CREATE INDEX IF NOT EXISTS idx_students_access_key ON students(student_access_key);
CREATE INDEX IF NOT EXISTS idx_students_bus_stop ON students(bus_id, assigned_stop_id);
CREATE INDEX IF NOT EXISTS idx_pings_trip_id_created ON trip_live_pings(trip_id, created_at DESC);

-- Automated 30-Day Data Pruning Function for Privacy Compliance
CREATE OR REPLACE FUNCTION purge_old_trip_pings()
RETURNS void AS $$
BEGIN
    DELETE FROM trip_live_pings
    WHERE created_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;
