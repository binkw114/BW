-- ============================================================================
-- BusWink° Live Testing Schema (Paste & Run in Supabase SQL Editor)
-- Clean PostgreSQL tables ready for Realtime sync & easy pg_dump to OVHcloud
-- ============================================================================

-- 1. Live Bus Telemetry & Status
CREATE TABLE IF NOT EXISTS public.bw_buses (
  bus_code TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'LIVE',
  current_lat DOUBLE PRECISION,
  current_lng DOUBLE PRECISION,
  heading INTEGER DEFAULT 0,
  current_speed INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Live Student Boarding State
CREATE TABLE IF NOT EXISTS public.bw_students (
  student_code TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'NOT_BOARDED', 'BOARDED', 'ABSENT')),
  boarded_at TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Route Broadcasts (Attendant -> Parents)
CREATE TABLE IF NOT EXISTS public.bw_broadcasts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  bus_code TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.bw_buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bw_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bw_broadcasts ENABLE ROW LEVEL SECURITY;

-- shortcut: open anon policies for initial multi-phone prototype testing; replace with authenticated auth.uid() RBAC policies before real school pilot
DROP POLICY IF EXISTS "bw_buses_testing_all" ON public.bw_buses;
CREATE POLICY "bw_buses_testing_all" ON public.bw_buses FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "bw_students_testing_all" ON public.bw_students;
CREATE POLICY "bw_students_testing_all" ON public.bw_students FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "bw_broadcasts_testing_all" ON public.bw_broadcasts;
CREATE POLICY "bw_broadcasts_testing_all" ON public.bw_broadcasts FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- Enable Supabase Realtime publications for live phone-to-phone sync
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'bw_buses') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.bw_buses;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'bw_students') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.bw_students;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'bw_broadcasts') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.bw_broadcasts;
  END IF;
END $$;

-- Seed initial Bus 04 & sample students
INSERT INTO public.bw_buses (bus_code, status, current_lat, current_lng, heading, current_speed)
VALUES ('bus-04', 'LIVE', 28.5921, 77.0460, 0, 30)
ON CONFLICT (bus_code) DO NOTHING;

INSERT INTO public.bw_students (student_code, status, boarded_at)
VALUES
  ('stu-001', 'BOARDED', '07:22 AM'),
  ('stu-002', 'NOT_BOARDED', NULL),
  ('stu-003', 'BOARDED', '07:24 AM')
ON CONFLICT (student_code) DO NOTHING;
