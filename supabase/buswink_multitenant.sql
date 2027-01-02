-- ============================================================================
-- BusWink° Multi-School Tenant Migration (Paste & Run in Supabase SQL Editor)
-- Adds bw_schools, super_admin role, school_id isolation, paused-school lock,
-- and strict per-tenant RLS (prevents admin -> super_admin escalation).
-- ============================================================================

-- 1. Schools (Tenants)
CREATE TABLE IF NOT EXISTS public.bw_schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (code ~ '^[A-Z0-9_-]{2,20}$'),
  name TEXT NOT NULL,
  city TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default pilot school so existing rows migrate cleanly
INSERT INTO public.bw_schools (code, name, city, status)
VALUES ('DPS-DWK', 'DPS Dwarka', 'New Delhi', 'ACTIVE')
ON CONFLICT (code) DO NOTHING;

-- 2. Add school_id tenant column to core tables
ALTER TABLE public.bw_profiles ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.bw_schools(id);
ALTER TABLE public.bw_buses ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.bw_schools(id);
ALTER TABLE public.bw_students ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.bw_schools(id);
ALTER TABLE public.bw_broadcasts ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.bw_schools(id);

-- Backfill existing rows (including non-super_admin profiles) to default school
UPDATE public.bw_profiles SET school_id = (SELECT id FROM public.bw_schools WHERE code = 'DPS-DWK' LIMIT 1) WHERE school_id IS NULL AND role <> 'super_admin';
UPDATE public.bw_buses SET school_id = (SELECT id FROM public.bw_schools WHERE code = 'DPS-DWK' LIMIT 1) WHERE school_id IS NULL;
UPDATE public.bw_students SET school_id = (SELECT id FROM public.bw_schools WHERE code = 'DPS-DWK' LIMIT 1) WHERE school_id IS NULL;
UPDATE public.bw_broadcasts SET school_id = (SELECT id FROM public.bw_schools WHERE code = 'DPS-DWK' LIMIT 1) WHERE school_id IS NULL;

-- Composite tenant indexes for fast per-school lookups
CREATE UNIQUE INDEX IF NOT EXISTS bw_students_school_code_idx ON public.bw_students (school_id, student_code);
CREATE UNIQUE INDEX IF NOT EXISTS bw_buses_school_code_idx ON public.bw_buses (school_id, bus_code);

-- Allow 'super_admin' role on bw_profiles
ALTER TABLE public.bw_profiles DROP CONSTRAINT IF EXISTS bw_profiles_role_check;
ALTER TABLE public.bw_profiles ADD CONSTRAINT bw_profiles_role_check
  CHECK (role IN ('parent', 'teacher', 'admin', 'super_admin'));

ALTER TABLE public.bw_schools ENABLE ROW LEVEL SECURITY;

-- Tenant helpers (SECURITY DEFINER avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.bw_user_school()
RETURNS UUID
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT school_id FROM public.bw_profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.bw_school_active()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.bw_schools
    WHERE id = public.bw_user_school() AND status = 'ACTIVE'
  );
$$;

-- Schools RLS: super_admin manages all; school users read only their own school
DROP POLICY IF EXISTS "bw_schools_read" ON public.bw_schools;
CREATE POLICY "bw_schools_read" ON public.bw_schools
  FOR SELECT TO authenticated
  USING (public.bw_user_role() = 'super_admin' OR id = public.bw_user_school());

DROP POLICY IF EXISTS "bw_schools_super_admin_write" ON public.bw_schools;
CREATE POLICY "bw_schools_super_admin_write" ON public.bw_schools
  FOR ALL TO authenticated
  USING (public.bw_user_role() = 'super_admin')
  WITH CHECK (public.bw_user_role() = 'super_admin');

-- Profiles RLS: prevent school admin from escalating to super_admin or crossing tenants
DROP POLICY IF EXISTS "bw_profiles_self_read" ON public.bw_profiles;
CREATE POLICY "bw_profiles_self_read" ON public.bw_profiles
  FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.bw_user_role() = 'super_admin'
    OR (public.bw_user_role() = 'admin' AND public.bw_school_active() AND school_id = public.bw_user_school())
  );

DROP POLICY IF EXISTS "bw_profiles_admin_write" ON public.bw_profiles;
CREATE POLICY "bw_profiles_admin_write" ON public.bw_profiles
  FOR ALL TO authenticated
  USING (
    public.bw_user_role() = 'super_admin'
    OR (public.bw_user_role() = 'admin' AND public.bw_school_active() AND school_id = public.bw_user_school() AND role <> 'super_admin')
  )
  WITH CHECK (
    public.bw_user_role() = 'super_admin'
    OR (public.bw_user_role() = 'admin' AND public.bw_school_active() AND school_id = public.bw_user_school() AND role IN ('parent', 'teacher', 'admin'))
  );

-- Parent-student links scoped to active school
DROP POLICY IF EXISTS "bw_parent_students_read" ON public.bw_parent_students;
CREATE POLICY "bw_parent_students_read" ON public.bw_parent_students
  FOR SELECT TO authenticated
  USING (
    public.bw_user_role() = 'super_admin'
    OR (
      public.bw_school_active()
      AND (
        parent_id = auth.uid()
        OR (
          public.bw_user_role() IN ('teacher', 'admin')
          AND EXISTS (
            SELECT 1 FROM public.bw_students s
            WHERE s.student_code = bw_parent_students.student_code AND s.school_id = public.bw_user_school()
          )
        )
      )
    )
  );

DROP POLICY IF EXISTS "bw_parent_students_admin_write" ON public.bw_parent_students;
CREATE POLICY "bw_parent_students_admin_write" ON public.bw_parent_students
  FOR ALL TO authenticated
  USING (
    public.bw_user_role() = 'super_admin'
    OR (
      public.bw_user_role() = 'admin'
      AND public.bw_school_active()
      AND EXISTS (
        SELECT 1 FROM public.bw_students s
        WHERE s.student_code = bw_parent_students.student_code AND s.school_id = public.bw_user_school()
      )
    )
  )
  WITH CHECK (
    public.bw_user_role() = 'super_admin'
    OR (
      public.bw_user_role() = 'admin'
      AND public.bw_school_active()
      AND EXISTS (
        SELECT 1 FROM public.bw_students s
        WHERE s.student_code = bw_parent_students.student_code AND s.school_id = public.bw_user_school()
      )
    )
  );

-- Students RLS: tenant + active-school scoped
DROP POLICY IF EXISTS "bw_students_select_scoped" ON public.bw_students;
CREATE POLICY "bw_students_select_scoped" ON public.bw_students
  FOR SELECT TO authenticated
  USING (
    public.bw_user_role() = 'super_admin'
    OR (
      public.bw_school_active()
      AND school_id = public.bw_user_school()
      AND (
        public.bw_user_role() IN ('teacher', 'admin')
        OR EXISTS (
          SELECT 1 FROM public.bw_parent_students ps
          WHERE ps.parent_id = auth.uid() AND ps.student_code = bw_students.student_code
        )
      )
    )
  );

DROP POLICY IF EXISTS "bw_students_staff_write" ON public.bw_students;
CREATE POLICY "bw_students_staff_write" ON public.bw_students
  FOR ALL TO authenticated
  USING (
    public.bw_user_role() = 'super_admin'
    OR (public.bw_school_active() AND school_id = public.bw_user_school() AND public.bw_user_role() IN ('teacher', 'admin'))
  )
  WITH CHECK (
    public.bw_user_role() = 'super_admin'
    OR (public.bw_school_active() AND school_id = public.bw_user_school() AND public.bw_user_role() IN ('teacher', 'admin'))
  );

DROP POLICY IF EXISTS "bw_students_parent_absent" ON public.bw_students;
CREATE POLICY "bw_students_parent_absent" ON public.bw_students
  FOR UPDATE TO authenticated
  USING (
    public.bw_school_active()
    AND school_id = public.bw_user_school()
    AND EXISTS (
      SELECT 1 FROM public.bw_parent_students ps
      WHERE ps.parent_id = auth.uid() AND ps.student_code = bw_students.student_code
    )
  )
  WITH CHECK (status = 'ABSENT' AND school_id = public.bw_user_school());

-- Buses RLS: tenant + active-school scoped
DROP POLICY IF EXISTS "bw_buses_select_scoped" ON public.bw_buses;
CREATE POLICY "bw_buses_select_scoped" ON public.bw_buses
  FOR SELECT TO authenticated
  USING (
    public.bw_user_role() = 'super_admin'
    OR (public.bw_school_active() AND school_id = public.bw_user_school() AND (public.bw_user_role() = 'admin' OR bus_code = public.bw_user_bus()))
  );

DROP POLICY IF EXISTS "bw_buses_gps_write" ON public.bw_buses;
CREATE POLICY "bw_buses_gps_write" ON public.bw_buses
  FOR ALL TO authenticated
  USING (
    public.bw_user_role() = 'super_admin'
    OR (public.bw_school_active() AND school_id = public.bw_user_school() AND (public.bw_user_role() = 'admin' OR (public.bw_user_role() = 'teacher' AND bus_code = public.bw_user_bus())))
  )
  WITH CHECK (
    public.bw_user_role() = 'super_admin'
    OR (public.bw_school_active() AND school_id = public.bw_user_school() AND (public.bw_user_role() = 'admin' OR (public.bw_user_role() = 'teacher' AND bus_code = public.bw_user_bus())))
  );

-- Broadcasts RLS: tenant + active-school scoped
DROP POLICY IF EXISTS "bw_broadcasts_select_scoped" ON public.bw_broadcasts;
CREATE POLICY "bw_broadcasts_select_scoped" ON public.bw_broadcasts
  FOR SELECT TO authenticated
  USING (
    public.bw_user_role() = 'super_admin'
    OR (public.bw_school_active() AND school_id = public.bw_user_school() AND (public.bw_user_role() = 'admin' OR bus_code = public.bw_user_bus()))
  );

DROP POLICY IF EXISTS "bw_broadcasts_staff_insert" ON public.bw_broadcasts;
CREATE POLICY "bw_broadcasts_staff_insert" ON public.bw_broadcasts
  FOR INSERT TO authenticated
  WITH CHECK (
    public.bw_user_role() = 'super_admin'
    OR (public.bw_school_active() AND school_id = public.bw_user_school() AND (public.bw_user_role() = 'admin' OR (public.bw_user_role() = 'teacher' AND bus_code = public.bw_user_bus())))
  );

-- Promote your own Supabase Auth account to Super Admin (run once with your user UUID):
-- INSERT INTO public.bw_profiles (id, role, full_name)
-- VALUES ('<YOUR-AUTH-USER-UUID>', 'super_admin', 'BusWink Founder')
-- ON CONFLICT (id) DO UPDATE SET role = 'super_admin';
