# คู่มือการติดตั้งและ Deploy สู่ระบบคลาวด์ (Deployment Guide v1.3)
**องค์กร:** Senju (Thailand) Co., Ltd.  
**โดเมนเป้าหมาย:** `senjuthai.co.th` (เช่น `car.senjuthai.co.th` หรือ `booking.senjuthai.co.th`)  
**สถาปัตยกรรม:** Serverless Cloud (Next.js บน Vercel + Managed PostgreSQL บน Supabase)  
**เป้าหมายหลัก:** ใช้งานผ่านอินเทอร์เน็ตได้ 100% โดยไม่กระทบเซิร์ฟเวอร์ภายในบริษัท (Zero On-Premise Impact)

---

## 1. การตั้งค่าฐานข้อมูล Supabase (Database Setup)
1. เข้าสู่ระบบ [https://supabase.com](https://supabase.com) และสร้างโปรเจกต์ใหม่:
   - **Name:** `senju-car-booking`
   - **Database Password:** `[ตั้งรหัสผ่านที่คาดเดายากและเก็บไว้เป็นความลับ ห้ามบันทึกในโค้ดหรือเอกสาร]`
   - **Region:** **Southeast Asia (Singapore / ap-southeast-1)**
2. **รันคำสั่งสร้างตาราง (SQL Editor):**
   - ไปที่เมนู **SQL Editor** > **+ New query**
   - คัดลอกคำสั่งจาก `supabase/schema.sql` ไปวางแล้วกด **Run**
   - หากมีหน้าต่างแจ้งเตือนเรื่อง RLS ให้เลือก **`Run without RLS`** (ห้ามเปิด RLS เนื่องจากระบบใช้การตรวจสอบสิทธิ์ระดับแอปพลิเคชัน)
3. **คัดลอกค่าเชื่อมต่อ API:**
   - ไปที่ **Project Settings** > **API Keys** > กด **View legacy API keys**
   - คัดลอก **Project URL** (`https://<project-ref>.supabase.co`) และคีย์ **`anon` (`public`)** ที่ขึ้นต้นด้วย `eyJhbGci...`
   - *ข้อควรระวัง:* ห้ามนำคีย์ **`service_role`** หรือ **`sb_secret_...`** ไปใส่ในตัวแปรฝั่ง Frontend (`NEXT_PUBLIC_...`) เด็ดขาด

---

## 2. การ Deploy ขึ้น Vercel และตั้งค่า Environment Variables
1. เชื่อมต่อ GitHub Repository เข้ากับโปรเจกต์บน [https://vercel.com](https://vercel.com) (รองรับทั้ง Private และ Public Repository)
2. ไปที่ **Settings** > **Environment Variables** เลือก Type เป็น **Config** และติ๊กครบ **Production, Preview, Development**:

| Key (ชื่อตัวแปร) | จำเป็น | ค่าที่ใส่ / การทำงาน |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | จำเป็น | Project URL ของ Supabase (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | จำเป็น | คีย์ `anon` (`public`) จากหน้า Legacy API Keys |
| `NEXT_PUBLIC_SHOW_DEMO_LOGIN` | ตัวเลือก | ใส่ `false` เพื่อซ่อนแถบ Demo Quick Switch ทั้งหมดในวันขึ้นระบบจริง |
| `NEXT_PUBLIC_SHOW_DEMO_ADMIN` | ตัวเลือก | ใส่ `false` เพื่อซ่อนเฉพาะปุ่ม Demo ของ Admin |
| `NEXT_PUBLIC_SHOW_DEMO_EMPLOYEE` | ตัวเลือก | ใส่ `false` เพื่อซ่อนเฉพาะปุ่ม Demo ของ Employee |
| `NEXT_PUBLIC_SHOW_DEMO_DRIVER` | ตัวเลือก | ใส่ `false` เพื่อซ่อนเฉพาะปุ่ม Demo ของ Driver |

3. **สำคัญ:** ทุกครั้งที่เพิ่มหรือแก้ไขค่า Environment Variables บน Vercel ต้องไปที่แท็บ **Deployments** > กดจุดสามจุด (`...`) > **Redeploy** เพื่อให้ค่าใหม่มีผลกับหน้าเว็บ

---

## 3. การผูกโดเมนย่อยของบริษัท (`car.senjuthai.co.th`)
1. บน **Vercel Dashboard** ไปที่โปรเจกต์ > **Settings** > **Domains** > พิมพ์ `car.senjuthai.co.th` แล้วกด **Add**
2. เข้าสู่ระบบจัดการ DNS ของโดเมน `senjuthai.co.th` แล้วเพิ่ม **CNAME Record** เฉพาะ Subdomain (ห้ามแก้ Record ของโดเมนหลักหรืออีเมลบริษัท):
   - **Type:** `CNAME`
   - **Name / Host:** `car`
   - **Value / Target:** `cname.vercel-dns.com`
   - **TTL:** Auto หรือ `3600`
3. เมื่อ DNS อัปเดตสำเร็จ Vercel จะออกใบรับรอง **SSL Certificate (HTTPS)** ให้อัตโนมัติ

---

## 4. การพัฒนาและทดสอบบนเครื่อง (Local Development)
1. ดึงโค้ดล่าสุดจาก GitHub ลงเครื่อง:
   ```bash
   git pull
   npm install
