# คู่มือการติดตั้งและ Deploy สู่ระบบคลาวด์ (Deployment Guide v1.2)
**องค์กร:** Senju (Thailand) Co., Ltd.  
**โดเมนเป้าหมาย:** `senjuthai.co.th` (เช่น `car.senjuthai.co.th` หรือ `booking.senjuthai.co.th`)  
**สถาปัตยกรรม:** Serverless Cloud (Next.js บน Vercel + Managed PostgreSQL บน Supabase)  
**เป้าหมายหลัก:** ใช้งานผ่านอินเทอร์เน็ตได้ 100% โดย**ไม่ต้องติดตั้งหรือยุ่งเกี่ยวกับเซิร์ฟเวอร์ภายในบริษัท (On-premise)**

---

## 1. การติดตั้งฐานข้อมูล Supabase (Database Setup)
1. เข้าไปที่ [https://supabase.com](https://supabase.com) และลงชื่อเข้าใช้ (Login / Sign Up)
2. สร้างโปรเจคใหม่ (New Project):
   - ตั้งชื่อโปรเจค เช่น `senju-car-booking`
   - ตั้งรหัสผ่าน 4cGLnFrKkKuh5RA0
   - เลือก Region: **Singapore (ap-southeast-1)** เพื่อความเร็วในการตอบสนองสูงสุดในประเทศไทย
3. **รัน Schema & Seed SQL:**
   - ไปที่เมนู **SQL Editor** บนแถบด้านซ้ายของ Supabase
   - เปิดไฟล์ `supabase/schema.sql` ในโปรเจคนี้ แล้วคัดลอกคำสั่งทั้งหมดไปวางใน SQL Editor
   - กดปุ่ม **Run**
   - ระบบจะสร้างตาราง `users`, `cars`, `bookings` พร้อม Index และข้อมูลตั้งต้น (IT01, ADMIN01, 0001, 0004 OAK, 0005 TAI และรถตู้ 2 คัน) ให้อัตโนมัติ
4. **คัดลอกค่าเชื่อมต่อ API:**
   - ไปที่ **Project Settings** > **API**
   - คัดลอกค่า:
     - **Project URL** (เช่น `https://xyzcompany.supabase.co`)
     - **anon / public Key** (คีย์สาธารณะสำหรับเชื่อมต่อจาก Frontend)

---

## 2. การ Deploy ขึ้น Vercel (Cloud Hosting)
1. อัปโหลดโค้ดโปรเจคนี้ขึ้น GitHub Repository (เช่น `https://github.com/your-org/company-car-booking`)
2. เข้าสู่ระบบ [https://vercel.com](https://vercel.com)
3. กดปุ่ม **"Add New"** > **"Project"** แล้วเลือก Import Repository ของโปรเจค
4. ในส่วน **Environment Variables** ให้กรอกค่า 2 ค่าจาก Supabase:
   - Name: `NEXT_PUBLIC_SUPABASE_URL` | Value: `(Project URL จาก Supabase)`
   - Name: `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Value: `(anon key จาก Supabase)`
5. กดปุ่ม **Deploy**
6. Vercel จะทำการ Build Next.js และเปิดใช้งานแอปพลิเคชันบน URL คลาวด์ของ Vercel ทันที (เช่น `https://senju-car-booking.vercel.app`)

---

## 3. การผูกโดเมนบริษัท `senjuthai.co.th` (Custom Domain Mapping)
เพื่อให้พนักงานเข้าใช้งานผ่านโดเมนบริษัท เช่น `car.senjuthai.co.th` หรือ `booking.senjuthai.co.th` โดยไม่ต้องพึ่งพาเซิร์ฟเวอร์ในบริษัท:

1. **เพิ่ม Domain ใน Vercel Dashboard:**
   - ในโปรเจคบน Vercel ไปที่ **Settings** > **Domains**
   - พิมพ์โดเมนที่ต้องการ เช่น `car.senjuthai.co.th` แล้วกด **Add**
   - Vercel จะแสดงค่า DNS Record ที่ต้องการ (เช่น CNAME ชี้ไปที่ `cname.vercel-dns.com`)
2. **ตั้งค่า DNS ที่ผู้ให้บริการโดเมน (Domain Registrar / DNS Provider):**
   - เข้าสู่ระบบจัดการ DNS ของ `senjuthai.co.th` (เช่น Cloudflare, GoDaddy, หรือผู้ให้บริการจดทะเบียนโดเมนของบริษัท)
   - เพิ่มระเบียน DNS ชนิด **CNAME Record**:
     - **Type:** `CNAME`
     - **Name / Host:** `car` (หรือ `booking`)
     - **Value / Target:** `cname.vercel-dns.com`
     - **TTL:** Auto หรือ 3600
3. **ระบบความปลอดภัย SSL (HTTPS):**
   - เมื่อตั้งค่า DNS เรียบร้อย Vercel จะออกใบรับรองความปลอดภัย **SSL Certificate (HTTPS)** ให้อัตโนมัติโดยไม่มีค่าใช้จ่าย
   - พนักงานสามารถเข้าใช้งานผ่าน `https://car.senjuthai.co.th` ได้จากทั้งคอมพิวเตอร์และสมาร์ตโฟนจากที่ใดก็ได้ในโลกอย่างปลอดภัย

---

## 4. การเปิดใช้งานบนเครื่องเพื่อทดสอบ (Local Development)
1. ติดตั้ง Dependencies:
   ```bash
   npm install
   ```
2. ใส่ค่าเชื่อมต่อในไฟล์ `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```
   *(หากยังไม่ได้เชื่อมต่อ Supabase ระบบจะรันผ่าน Local Persistence Cache โดยอัตโนมัติ ทำให้ทดสอบได้ทันทีโดยข้อมูลไม่สูญหาย)*
3. รัน Development Server:
   ```bash
   npm run dev
   ```
4. เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`
5. ตรวจสอบการ Build ก่อนส่งขึ้น Production:
   ```bash
   npm run build
   ```
