# 🚐 Company Car Booking System

ระบบจองรถบริษัทพร้อมพนักงานขับรถภายในองค์กร (**Senju (Thailand) Co., Ltd.**) พัฒนาด้วย **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** และ **Supabase (PostgreSQL)** พร้อมระบบสำรองข้อมูลด้วย `localStorage`

🌐 **Live App:** [https://company-car-booking-one.vercel.app/](https://company-car-booking-one.vercel.app/)

---

## ✨ Key Features

### 🌍 Localization & Timezone
- **3 Languages (`TH / EN / JP`):** รองรับภาษาไทย (ค่าเริ่มต้น), อังกฤษ และญี่ปุ่น พร้อมฟอนต์ `Noto Sans Thai` และ `Noto Sans JP`
- **Thailand Timezone Standard:** ยึดเวลาประเทศไทย (`Asia/Bangkok`, `+07:00`) และรูปแบบปี **ค.ศ. (Gregorian)** ทั้งระบบ
- **Time Format by Language:** แสดงเวลาแบบ **24 ชม.** สำหรับ `TH / EN` และ **AM / PM** สำหรับ `JP`

### 📅 Booking & Calendar
- **24/7 Flexible Booking:** เวลาทำการบริษัทคือ `09:00–18:00 น.` (จันทร์–ศุกร์) แต่เปิดให้จองรถได้ตลอด 24 ชม. ทุกวันโดยไม่ล็อกวันหยุด
- **Quick Duration Chips:** ปุ่มลัดคำนวณเวลาสิ้นสุดโดยประมาณ (`+2 ชม.`, `+4 ชม.`, `ครึ่งวัน 12:00`, `ทั้งวัน 18:00`) และตัวเลือก **เวลาสิ้นสุดไม่แน่นอน (`[Flexible End Time]`)**
- **Soft Warning Conflict Check:** ตรวจเช็กคิวรถ/คนขับทับซ้อนจากฐานข้อมูลสดๆ แสดงเป็นแถบเตือนสีเหลืองแต่ไม่ล็อกปุ่มจอง เพื่อให้ Admin เป็นผู้พิจารณาและจัดการคิวขั้นสุดท้าย
- **Overview Calendar:** รองรับมุมมอง **Month / Week / Day**, คลิกดูรายละเอียดใบจองได้ทันที, แจ้งเตือนรถซ่อมบำรุง และแท็บ History พร้อมปุ่ม `Load More`
- **Auto Re-Approval Rule:** หากผู้จองแก้ไขใบจองที่ได้รับการอนุมัติ (`Approved`) แล้ว ระบบจะรีเซ็ตสถานะกลับเป็น `Pending` เพื่อให้ Admin ตรวจสอบใหม่

### 👥 Role-Based Access Control (RBAC)
| Role | สิทธิ์การใช้งานหลัก |
|---|---|
| **Guest** | ดูปฏิทินภาพรวมการใช้รถ (Overview Calendar) |
| **Employee** | จองรถ, แก้ไข/ยกเลิกใบจองของตนเอง, ระบุ Flight Number และดูเหตุผลหากถูกปฏิเสธ |
| **Driver** | เข้าสู่ระบบด่วนผ่าน **Driver Quick Login**, ดูตารางงานวันนี้/ล่วงหน้า, โทรหาผู้จอง (Click-to-Call) และกดปิดงาน 1-Click |
| **Admin** | อนุมัติ/ไม่อนุมัติ (พร้อมบันทึกเหตุผล `[Rejected: ...]`), แก้ไขเวลา/สลับรถและคนขับเฉพาะทริป (Override), จัดการรถ-คนขับ, จัดการผู้ใช้ และดูรายงานสถิติ + Export CSV (UTF-8 BOM) |
| **IT** | สิทธิ์สูงสุดเทียบเท่า Admin + เข้าใช้งาน **Database Inspector** (ซ่อนรหัสผ่านเป็น `••••••` ทั้งบนหน้าจอและ Export) และป้องกันไม่ให้ Role อื่นแก้ไขบัญชี IT |

---

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** Supabase (PostgreSQL) + `localStorage` fallback
- **Deployment:** Vercel

---

## 📁 Project Structure

```text
├── app/
│   ├── components/
│   │   ├── car-booking.tsx          # Main container & state orchestration
│   │   ├── OverviewCalendar.tsx     # Month / Week / Day calendar & history
│   │   ├── RequestBookingForm.tsx   # Booking form with quick chips & soft warning
│   │   ├── MyBookings.tsx           # User booking list & edit modal
│   │   ├── ApprovalCenter.tsx       # Admin approval, override & reject reason
│   │   ├── DriverWorkCalendar.tsx   # Driver schedule & 1-click completion
│   │   ├── CarDriverManagement.tsx  # Fleet & paired driver management
│   │   ├── UserManagement.tsx       # User accounts & IT role guard
│   │   ├── ReportsAnalytics.tsx     # Monthly KPIs & CSV export
│   │   ├── DatabaseInspector.tsx    # IT raw data viewer (masked passwords)
│   │   ├── LoginModal.tsx           # Auth modal + Driver Quick Login
│   │   ├── Header.tsx               # Navigation & TH/EN/JP switcher
│   │   ├── Toast.tsx                # Toast notification UI
│   │   ├── translations.ts          # TH / EN / JP dictionary
│   │   └── types.ts                 # Shared TypeScript interfaces
│   ├── layout.tsx                   # Root layout & Google Fonts (Noto Sans Thai/JP)
│   └── globals.css                  # Global styles & font configuration
├── lib/
│   ├── db.ts                        # Supabase queries, conflict check & fallback
│   ├── datetime.ts                  # Asia/Bangkok timezone & Gregorian formatters
│   └── supabase.ts                  # Supabase client initialization
└── supabase/
    └── schema.sql                   # PostgreSQL tables & seed data.
```
🚀 Getting Started
1. Clone & Install

 bash

 git clone https://github.com/pruflasis/company-car-booking.git
cd company-car-booking
npm install

 2. Configure Environment Variables
สร้างไฟล์ .env.local ที่โฟลเดอร์หลักของโปรเจค:

 env

 NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# ควบคุมการแสดงปุ่ม Demo Quick Login (Admin / Employee)
# หมายเหตุ: โค้ดปัจจุบันใช้เงื่อนไข !== 'true'
# - เว้นว่าง หรือตั้งเป็น false = แสดงปุ่ม Demo (ช่วงทดสอบ UAT)
# - ตั้งเป็น true = ซ่อนปุ่ม Demo (ช่วงเปิดใช้งานจริง)
# (ปุ่ม Driver Quick Login จะแสดงตลอดเวลา และบัญชี IT ถูกซ่อนถาวร)
NEXT_PUBLIC_SHOW_DEMO_LOGIN=false

 3. Setup Database (Supabase)
นำสคริปต์ใน supabase/schema.sql ไปรันใน Supabase SQL Editor เพื่อสร้างตาราง users, cars, bookings และข้อมูลเริ่มต้น
4. Run Development Server

 bash

 npm run dev

 เปิดเบราว์เซอร์ไปที่ http://localhost:3000
📦 Deployment (Vercel)
เชื่อมต่อ Repository เข้ากับ Vercel

ตั้งค่า Environment Variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SHOW_DEMO_LOGIN) ใน Project Settings → Environment Variables

เมื่อเปลี่ยนค่า NEXT_PUBLIC_* ต้องกด Redeploy ทุกครั้งเพื่อให้ Next.js ฝังค่าใหม่ตอน Build

---

อัปเดตไฟล์ `README.md` เสร็จแล้ว อย่าลืมแวะไปเปลี่ยนลิงก์ Website ในกล่อง **About** ด้านขวาบนของ GitHub Repo ให้เป็น `https://company-car-booking-one.vercel.app/` ด้วยนะครับ — อยากให้ฉันช่วยทำ **ตารางเช็กลิสต์ทดสอบระบบ (UAT Checklist)** สำหรับแจกให้พนักงาน คนขับรถ และ Admin ลองเทสต์ต่อเลยไหมครับ?
