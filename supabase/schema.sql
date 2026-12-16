-- ====================================================================
-- Senju (Thailand) Co., Ltd. - Company Car Booking System (v1.2)
-- Supabase PostgreSQL Schema & Seed Data
-- ====================================================================

-- 1. Create Users Table (Single Source of Truth for Staff & Drivers)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  full_name TEXT NOT NULL,
  nickname TEXT,
  department TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('IT', 'Admin', 'Employee', 'Driver')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create Cars Table
CREATE TABLE IF NOT EXISTS public.cars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  license_plate TEXT UNIQUE NOT NULL,
  capacity INT NOT NULL DEFAULT 7,
  assigned_driver_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('Available', 'Maintenance', 'Inactive')) DEFAULT 'Available',
  maintenance_note TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Create Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  car_id UUID NOT NULL REFERENCES public.cars(id) ON DELETE RESTRICT,
  driver_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  start_datetime TIMESTAMPTZ NOT NULL,
  end_datetime TIMESTAMPTZ NOT NULL,
  category TEXT NOT NULL,
  destination TEXT NOT NULL,
  passenger_count INT NOT NULL CHECK (passenger_count >= 1),
  flight_number TEXT,
  purpose TEXT,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled')) DEFAULT 'Pending',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for high-performance calendar and schedule queries
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_car_id ON public.bookings(car_id);
CREATE INDEX IF NOT EXISTS idx_bookings_driver_id ON public.bookings(driver_id);
CREATE INDEX IF NOT EXISTS idx_bookings_start_end ON public.bookings(start_datetime, end_datetime);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);

-- ====================================================================
-- Disable RLS and Grant Public Access for Internal Company App
-- ====================================================================
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.cars DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings DISABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ====================================================================
-- Initial Seed Data
-- ====================================================================

-- Seed Users
INSERT INTO public.users (id, employee_id, password, full_name, nickname, department, phone, role, is_active)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'IT01', '1234', 'IT Support', 'IT', 'IT', '081-000-0001', 'IT', true),
  ('22222222-2222-2222-2222-222222222222', 'ADMIN01', '1234', 'General Manager', 'ADMIN', 'Administration', '081-000-0002', 'Admin', true),
  ('33333333-3333-3333-3333-333333333333', '0001', '1234', 'Mr. Somchai Prasert', 'CHAI', 'Sales', '081-999-1111', 'Employee', true),
  ('44444444-4444-4444-4444-444444444444', '0004', '1234', 'Mr. Vorrarat Johnsuwan', 'OAK', 'Administration', '081-809-0393', 'Driver', true),
  ('55555555-5555-5555-5555-555555555555', '0005', '1234', 'Mr. Weerasak Poddurng', 'TAI', 'Administration', '086-507-7278', 'Driver', true)
ON CONFLICT (employee_id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  nickname = EXCLUDED.nickname,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  department = EXCLUDED.department,
  password = EXCLUDED.password;

-- Seed Cars (Paired with Drivers OAK and TAI)
INSERT INTO public.cars (id, name, license_plate, capacity, assigned_driver_id, status, maintenance_note)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'รถตู้ 1 (Van 1 VIP)', 'ฮง 1111', 7, '44444444-4444-4444-4444-444444444444', 'Available', 'ตรวจเช็คสภาพสม่ำเสมอ'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'รถตู้ 2 (Van 2 Standard)', 'ฮง 2222', 7, '55555555-5555-5555-5555-555555555555', 'Available', 'พร้อมใช้งาน')
ON CONFLICT (license_plate) DO UPDATE SET
  name = EXCLUDED.name,
  capacity = EXCLUDED.capacity,
  assigned_driver_id = EXCLUDED.assigned_driver_id,
  status = EXCLUDED.status;

-- Seed Sample Bookings
INSERT INTO public.bookings (id, user_id, car_id, driver_id, start_datetime, end_datetime, category, destination, passenger_count, flight_number, purpose, status)
VALUES
  ('c1111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', now() + interval '1 day 2 hours', now() + interval '1 day 6 hours', 'Customer Visit', 'อมตะซิตี้ ชลบุรี (Amata City)', 4, NULL, 'ประชุมความร่วมมือทางเทคนิคกับลูกค้า', 'Approved'),
  ('c2222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '55555555-5555-5555-5555-555555555555', now() + interval '2 days 4 hours', now() + interval '2 days 8 hours', 'Airport Transfer', 'สนามบินสุวรรณภูมิ (BKK)', 2, 'TG643', 'รับวิศวกรผู้เชี่ยวชาญจากประเทศญี่ปุ่น', 'Pending')
ON CONFLICT (id) DO NOTHING;
