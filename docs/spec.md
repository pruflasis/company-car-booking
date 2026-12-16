# Specification: Company Car Booking System (v1.2)
**Organization:** Senju (Thailand) Co., Ltd.  
**Custom Domain:** `senjuthai.co.th`  
**Brand Logo:** SMIC (`/smic-logo.png`)  
**Languages:** Thai (`TH`) and English (`EN`) only  

---

## 1. System Overview & Objective
The Company Car Booking System is an internal web application designed for **Senju (Thailand) Co., Ltd.** (`senjuthai.co.th`) to manage vehicle reservations, driver assignments, administrative approvals, fleet maintenance, and data persistence using **Supabase PostgreSQL** with zero mock/in-memory data loss.

---

## 2. Database Architecture (`supabase/schema.sql`)
The system unifies staff and drivers into a single `users` table (drivers have `role = 'Driver'`).

### 2.1 Table: `public.users` (NO email column)
- `id`: UUID PRIMARY KEY DEFAULT gen_random_uuid()
- `employee_id`: TEXT UNIQUE NOT NULL (Username, e.g. `'0001'`, `'0004'`)
- `password`: TEXT NOT NULL (Application-level authentication)
- `full_name`: TEXT NOT NULL
- `nickname`: TEXT
- `department`: TEXT NOT NULL
- `phone`: TEXT
- `role`: TEXT NOT NULL CHECK (`role` IN ('IT', 'Admin', 'Employee', 'Driver'))
- `is_active`: BOOLEAN NOT NULL DEFAULT true
- `created_at`: TIMESTAMPTZ DEFAULT now()
- `updated_at`: TIMESTAMPTZ DEFAULT now()

### 2.2 Table: `public.cars`
- `id`: UUID PRIMARY KEY DEFAULT gen_random_uuid()
- `name`: TEXT NOT NULL
- `license_plate`: TEXT UNIQUE NOT NULL
- `capacity`: INT NOT NULL DEFAULT 7
- `assigned_driver_id`: UUID REFERENCES `public.users(id)` ON DELETE SET NULL
- `status`: TEXT NOT NULL CHECK (`status` IN ('Available', 'Maintenance', 'Inactive')) DEFAULT 'Available'
- `maintenance_note`: TEXT
- `created_at`: TIMESTAMPTZ DEFAULT now()
- `updated_at`: TIMESTAMPTZ DEFAULT now()

### 2.3 Table: `public.bookings`
- `id`: UUID PRIMARY KEY DEFAULT gen_random_uuid()
- `user_id`: UUID NOT NULL REFERENCES `public.users(id)` ON DELETE CASCADE
- `car_id`: UUID NOT NULL REFERENCES `public.cars(id)` ON DELETE RESTRICT
- `driver_id`: UUID REFERENCES `public.users(id)` ON DELETE SET NULL
- `start_datetime`: TIMESTAMPTZ NOT NULL
- `end_datetime`: TIMESTAMPTZ NOT NULL
- `category`: TEXT NOT NULL CHECK (`category` IN ('General Transfer', 'Airport Transfer', 'Customer Visit', 'Weekend Golf', 'Corporate Documents', 'Urgent Delivery', 'Other'))
- `destination`: TEXT NOT NULL
- `passenger_count`: INT NOT NULL CHECK (`passenger_count` >= 1)
- `flight_number`: TEXT
- `purpose`: TEXT
- `status`: TEXT NOT NULL CHECK (`status` IN ('Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled')) DEFAULT 'Pending'
- `completed_at`: TIMESTAMPTZ
- `created_at`: TIMESTAMPTZ DEFAULT now()
- `updated_at`: TIMESTAMPTZ DEFAULT now()

---

## 3. Mandatory Seed Accounts
- **IT Support:** `employee_id`: `'IT01'`, `password`: `'1234'`, `role`: `'IT'`
- **General Manager:** `employee_id`: `'ADMIN01'`, `password`: `'1234'`, `role`: `'Admin'`
- **Employee:** `employee_id`: `'0001'`, `full_name`: `'Mr. Somchai Prasert'`, `nickname`: `'CHAI'`, `password`: `'1234'`, `role`: `'Employee'`
- **Driver 1:** `employee_id`: `'0004'`, `full_name`: `'Mr. Vorrarat Johnsuwan'`, `nickname`: `'OAK'`, `phone`: `'081-809-0393'`, `role`: `'Driver'`
- **Driver 2:** `employee_id`: `'0005'`, `full_name`: `'Mr. Weerasak Poddurng'`, `nickname`: `'TAI'`, `phone`: `'086-507-7278'`, `role`: `'Driver'`
- **Van 1:** `'รถตู้ 1 (Van 1 VIP)'`, Plate `'ฮง 1111'`, assigned to Driver 0004 (OAK)
- **Van 2:** `'รถตู้ 2 (Van 2 Standard)'`, Plate `'ฮง 2222'`, assigned to Driver 0005 (TAI)

---

## 4. Role Permissions & Navigation
1. **`Employee`:**
   - Overview Calendar + Booking History tab
   - Request Booking
   - My Bookings (strictly own bookings)
2. **`Driver`:**
   - My Work Calendar (strictly the ONLY menu item; Request Booking & My Bookings are hidden)
3. **`Admin`:**
   - Overview Calendar (with Complete Job action)
   - Request Booking
   - My Bookings
   - Approval Center (with Per-Trip Car/Driver Override & Complete Job action)
   - User Management (full CRUD, NO email, Click-to-Call)
   - Car & Driver Management (full CRUD, dynamic driver pairing)
   - Reports & Analytics (5 KPI cards, CSV export with UTF-8 BOM)
4. **`IT`:**
   - All Admin menus PLUS:
   - Database Inspector (`จัดการฐานข้อมูล`): Live Supabase connection health check, row counts, raw table data viewer, search, sort, and JSON/CSV export.
