-- Supabase Dental Clinic Database Schema

-- Enable UUID extension just in case
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. Helper Security Functions (Must be first)
-- ==========================================

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role FROM public.user_roles WHERE user_id = auth.uid();
  RETURN v_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ==========================================
-- 2. User Roles Table
-- ==========================================
CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('client', 'doctor', 'receptionist', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Cleanly drop existing policies so running this script multiple times won't trigger errors!
DROP POLICY IF EXISTS "Users can view own role" ON public.user_roles;
DROP POLICY IF EXISTS "Staff can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Allow role creation" ON public.user_roles;

-- Re-create Native Policies
CREATE POLICY "Users can view own role" 
ON public.user_roles FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all roles" 
ON public.user_roles FOR SELECT 
USING (
  public.get_my_role() IN ('admin', 'receptionist')
);

CREATE POLICY "Allow role creation" 
ON public.user_roles FOR INSERT
WITH CHECK (auth.uid() = user_id);


-- ==========================================
-- 3. Appointments Table
-- ==========================================
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  patient_name TEXT NOT NULL,
  patient_email TEXT NOT NULL,
  phone TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Cleanly drop existing policies so running this script multiple times won't trigger errors!
DROP POLICY IF EXISTS "Staff can view all appointments" ON public.appointments;
DROP POLICY IF EXISTS "Patients can view own appointments" ON public.appointments;
DROP POLICY IF EXISTS "Users can insert own appointments" ON public.appointments;
DROP POLICY IF EXISTS "Staff can update appointments" ON public.appointments;

-- Re-create Native Policies
CREATE POLICY "Staff can view all appointments" 
ON public.appointments FOR SELECT 
USING (
  public.get_my_role() IN ('admin', 'receptionist', 'doctor')
);

CREATE POLICY "Patients can view own appointments" 
ON public.appointments FOR SELECT 
USING (
  auth.uid() = user_id 
  OR 
  patient_email = (auth.jwt() ->> 'email')
);

CREATE POLICY "Users can claim own appointments" 
ON public.appointments FOR UPDATE
USING (patient_email = (auth.jwt() ->> 'email'))
WITH CHECK (patient_email = (auth.jwt() ->> 'email'));

CREATE POLICY "Users can insert appointments anonymously" 
ON public.appointments FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Staff can update appointments" 
ON public.appointments FOR UPDATE 
USING (
  public.get_my_role() IN ('admin', 'receptionist', 'doctor')
);


-- ==========================================
-- 4. Triggers & RPCs
-- ==========================================

CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, 'client');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

CREATE OR REPLACE FUNCTION public.check_user_exists(lookup_email TEXT) 
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM auth.users WHERE email = lookup_email
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
