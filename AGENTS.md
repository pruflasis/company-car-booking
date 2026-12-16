\# Company Car Booking

## Project Purpose
สร้างระบบจองรถบริษัท (Company Car Booking System) สำหรับใช้ภายในองค์กร และเป็น Learning Project เพื่อศึกษา AI Hero Workflow, Matt Pocock Skills, Requirements Analysis และ Software Architecture

## ขอบเขต V1
- **ทรัพยากร:** รถตู้ 2 คัน (รถตู้ 1, รถตู้ 2) และพนักงานขับรถ 2 คน (พี่โอ๊ก, พี่ต่าย) ทุกการจองต้องมีคนขับรถร่วมเดินทางเสมอ
- **ความสามารถหลัก:**
  - ส่งคำขอจองรถ (Booker เลือกช่วงเวลา, รถ และคนขับที่ว่าง)
  - ดูปฏิทินการใช้งานรถ (สาธารณะ มองเห็นได้ทุกคน)
  - ระบบอนุมัติการจอง (Admin จัดการสถานะ Approved / Rejected)
  - จัดการข้อมูลรถและคนขับ (Admin ใส่รายละเอียดรถ และคนขับรถที่ดูแล)
  - ยกเลิกการจอง (โดย Booker)
  - ป้องกันการจองชนกัน (Concurrency check แจ้งเตือน "ช่วงเวลาดังกล่าวมีการจองแล้ว")
  - รองรับการใช้งาน 3 ภาษา (TH / EN / JP)
- **Tech Stack:** Next.js (App Router, TypeScript, Tailwind CSS), Supabase (PostgreSQL), Vercel

## Language
- Thai, English, Japanese (UI)




<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
