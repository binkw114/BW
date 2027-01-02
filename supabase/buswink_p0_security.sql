-- ============================================================================
-- BusWink° P0 Production Security Migration (Paste & Run in Supabase SQL Editor)
-- Replaces open anon testing policies with per-family & per-role RLS.
-- ============================================================================

-- 1. User Profiles mapped 1:1 to Supabase Auth users
CREATE TABLE IF NOT EXISTS public.bw_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('parent', 'teacher', 'admin')),
  full_name TEXT NOT NULL,
  reg_no TEXT UNIQUE,
  assigned_bus_code TEXT REFERENCES public.bw_buses(bus_code),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Parent <-> Student authorization mapping (prevents IDOR across families)
CREATE TABLE IF NOT EXISTS public.bw_parent_students (
  parent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_code TEXT NOT NULL REFERENCES public.bw_students(student_code) ON DELETE CASCADE,
  PRIMARY KEY (parent_id, student_code)
);

ALTER TABLE public.bw_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bw_parent_students ENABLE ROW LEVEL SECURITY;

-- Helper: read caller's role safely without RLS recursion
CREATE OR REPLACE FUNCTION public.bw_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.bw_profiles WHERE id = auth.uid();
$$;

-- Helper: read caller's assigned bus
CREATE OR REPLACE FUNCTION public.bw_user_bus()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT assigned_bus_code FROM public.bw_profiles WHERE id = auth.uid();
$$;

-- Drop open anon testing policies
DROP POLICY IF EXISTS "bw_buses_testing_all" ON public.bw_buses;
DROP POLICY IF EXISTS "bw_students_testing_all" ON public.bw_students;
DROP POLICY IF EXISTS "bw_broadcasts_testing_all" ON public.bw_broadcasts;

-- Profiles: users read own profile; admins manage all
DROP POLICY IF EXISTS "bw_profiles_self_read" ON public.bw_profiles;
CREATE POLICY "bw_profiles_self_read" ON public.bw_profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.bw_user_role() = 'admin');

DROP POLICY IF EXISTS "bw_profiles_admin_write" ON public.bw_profiles;
CREATE POLICY "bw_profiles_admin_write" ON public.bw_profiles
  FOR ALL TO authenticated
  USING (public.bw_user_role() = 'admin')
  WITH CHECK (public.bw_user_role() = 'admin');

-- Parent-student links: parents read own; admins manage all
DROP POLICY IF EXISTS "bw_parent_students_read" ON public.bw_parent_students;
CREATE POLICY "bw_parent_students_read" ON public.bw_parent_students
  FOR SELECT TO authenticated
  USING (parent_id = auth.uid() OR public.bw_user_role() IN ('teacher', 'admin'));

DROP POLICY IF EXISTS "bw_parent_students_admin_write" ON public.bw_parent_students;
CREATE POLICY "bw_parent_students_admin_write" ON public.bw_parent_students
  FOR ALL TO authenticated
  USING (public.bw_user_role() = 'admin')
  WITH CHECK (public.bw_user_role() = 'admin');

-- Students: parents read ONLY their linked children; teachers & admins read/update
DROP POLICY IF EXISTS "bw_students_select_scoped" ON public.bw_students;
CREATE POLICY "bw_students_select_scoped" ON public.bw_students
  FOR SELECT TO authenticated
  USING (
    public.bw_user_role() IN ('teacher', 'admin')
    OR EXISTS (
      SELECT 1 FROM public.bw_parent_students ps
      WHERE ps.parent_id = auth.uid() AND ps.student_code = bw_students.student_code
    )
  );

DROP POLICY IF EXISTS "bw_students_staff_write" ON public.bw_students;
CREATE POLICY "bw_students_staff_write" ON public.bw_students
  FOR ALL TO authenticated
  USING (public.bw_user_role() IN ('teacher', 'admin'))
  WITH CHECK (public.bw_user_role() IN ('teacher', 'admin'));

-- Parents may mark their own linked child ABSENT (e.g., "Not riding today")
DROP POLICY IF EXISTS "bw_students_parent_absent" ON public.bw_students;
CREATE POLICY "bw_students_parent_absent" ON public.bw_students
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bw_parent_students ps
      WHERE ps.parent_id = auth.uid() AND ps.student_code = bw_students.student_code
    )
  )
  WITH CHECK (status = 'ABSENT');

-- Buses: parents read their assigned bus; teachers publish GPS to their assigned bus; admins full
DROP POLICY IF EXISTS "bw_buses_select_scoped" ON public.bw_buses;
CREATE POLICY "bw_buses_select_scoped" ON public.bw_buses
  FOR SELECT TO authenticated
  USING (
    public.bw_user_role() = 'admin'
    OR bus_code = public.bw_user_bus()
  );

DROP POLICY IF EXISTS "bw_buses_gps_write" ON public.bw_buses;
CREATE POLICY "bw_buses_gps_write" ON public.bw_buses
  FOR ALL TO authenticated
  USING (
    public.bw_user_role() = 'admin'
    OR (public.bw_user_role() = 'teacher' AND bus_code = public.bw_user_bus())
  )
  WITH CHECK (
    public.bw_user_role() = 'admin'
    OR (public.bw_user_role() = 'teacher' AND bus_code = public.bw_user_bus())
  );

-- Broadcasts: parents read broadcasts for their bus; teachers/admins insert for their bus
DROP POLICY IF EXISTS "bw_broadcasts_select_scoped" ON public.bw_broadcasts;
CREATE POLICY "bw_broadcasts_select_scoped" ON public.bw_broadcasts
  FOR SELECT TO authenticated
  USING (
    public.bw_user_role() = 'admin'
    OR bus_code = public.bw_user_bus()
  );

DROP POLICY IF EXISTS "bw_broadcasts_staff_insert" ON public.bw_broadcasts;
CREATE POLICY "bw_broadcasts_staff_insert" ON public.bw_broadcasts
  FOR INSERT TO authenticated
  WITH CHECK (
    public.bw_user_role() = 'admin'
    OR (public.bw_user_role() = 'teacher' AND bus_code = public.bw_user_bus())
  );
