# Specification: Company Car Booking System (v1.3)
**Organization:** Senju (Thailand) Co., Ltd.  
**Custom Domain:** `senjuthai.co.th`  
**Brand Logo:** SMIC (`/smic-logo.png`)  
**Languages:** Thai (`TH`) and English (`EN`) only  

---

## 1. System Overview & Objective
The Company Car Booking System is an internal web application for **Senju (Thailand) Co., Ltd.** (`senjuthai.co.th`) to manage vehicle reservations, driver assignments, administrative approvals, fleet maintenance, and reporting using **Next.js (App Router)** hosted on **Vercel** with **Supabase PostgreSQL** as the single source of truth.

---

## 2. Database Architecture (`supabase/schema.sql`)
Staff and drivers are unified into a single `users` table (drivers have `role = 'Driver'`). RLS is disabled on application tables (`GRANT ALL` to `anon, authenticated`) to support direct application-level authentication.

### 2.1 Table: `public.users` (NO email column)
- `id`: UUID PRIMARY KEY DEFAULT gen_random_uuid()
- `employee_id`: TEXT UNIQUE NOT NULL (Login Username, e.g., `'0001'`, `'0004'`)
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
- `category`: TEXT NOT NULL (General Transfer, Airport Transfer, Customer Visit, Weekend Golf, Corporate Documents, Urgent Delivery, Other)
- `destination`: TEXT NOT NULL
- `passenger_count`: INT NOT NULL CHECK (`passenger_count` >= 1)
- `flight_number`: TEXT
- `purpose`: TEXT
- `status`: TEXT NOT NULL CHECK (`status` IN ('Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled')) DEFAULT 'Pending'
- `completed_at`: TIMESTAMPTZ
- `created_at`: TIMESTAMPTZ DEFAULT now()
- `updated_at`: TIMESTAMPTZ DEFAULT now()

### 2.4 Data Persistence Layer (`lib/db.ts`)
- Strips `undefined` keys (including empty `id` on insert) before sending payloads to Supabase so PostgreSQL `DEFAULT gen_random_uuid()` executes cleanly without HTTP 400 errors.
- Surfaces database errors via visible user alerts instead of failing silently.

---

## 3. Official Departments (v1.3)
Configured in `UserManagement.tsx` (with automatic legacy label fallback when editing older records):
1. `Manager`
2. `Accounting (AC)`
3. `Sales Admin`
4. `Sales`
5. `Purchase`
6. `Human Resources (HR)`
7. `Information Technology (IT)`
8. `Warehouse (WH)`
9. `Production (PD)`
10. `ทีมช่าง (FA)`
11. `Interpreter`

---

## 4. Mandatory Seed Accounts & Fleet
- **IT Support:** `IT01` (Role: `IT`)
- **General Manager:** `ADMIN01` (Role: `Admin`)
- **Sample Employee:** `0001` — Mr. Somchai Prasert (`CHAI`, Role: `Employee`)
- **Driver 1:** `0004` — Mr. Vorrarat Johnsuwan (`OAK`, `081-809-0393`, Role: `Driver`) → Paired with **รถตู้ 1 (Van 1 VIP)** (`ฮง 1111`)
- **Driver 2:** `0005` — Mr. Weerasak Poddurng (`TAI`, `086-507-7278`, Role: `Driver`) → Paired with **รถตู้ 2 (Van 2 Standard)** (`ฮง 2222`)

---

## 5. Authentication, Demo Controls & Role Hierarchy (v1.3)
- **Persistent Login (Spec 1A):** Login via `employee_id` + `password`; session persists across refreshes until explicit Logout.
- **Demo Quick Switch Controls (`LoginModal.tsx`):**
  - `IT` accounts are **permanently hidden** from Demo Quick Switch.
  - Controlled via Vercel Environment Variables (default visible unless set to `'false'`): `NEXT_PUBLIC_SHOW_DEMO_LOGIN`, `NEXT_PUBLIC_SHOW_DEMO_ADMIN`, `NEXT_PUBLIC_SHOW_DEMO_EMPLOYEE`, `NEXT_PUBLIC_SHOW_DEMO_DRIVER`.
- **2-Layer IT Role Protection:**
  - `IT` is the highest privilege level. `Admin` users cannot create, edit, or delete any `IT` account (enforced in both `UserManagement.tsx` UI and `car-booking.tsx` action handlers).
  - No user can delete their own active account.

---

## 6. Role Permissions & Responsive Navigation (v1.3)
- **Desktop (`md` and up):** Full top navigation bar filtered by role.
- **Smartphone Portrait (`< md`, `MobileNav.tsx`):**
  - `Driver`: Single bottom tab for **My Work Calendar**.
  - `Employee`: Bottom bar for Calendar, Request Booking, and My Bookings.
  - `Admin` / `IT`: Bottom bar with **Manage (`เมนูจัดการ`)** button opening a slide-up drawer containing all management tabs (Approval Center, User Management, Car & Driver Management, Reports, and Database Inspector for `IT`).
