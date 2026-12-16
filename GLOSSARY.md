# Glossary: Company Car Booking System (V1)

This glossary defines the core domain terms agreed upon during the project discovery phase.

## Terms

- **Booker (พนักงานจอง):** General employee who creates booking requests for company cars and drivers.
- **Driver (พนักงานขับรถ):** Company driver assigned to trips. V1 has two drivers: **Oak (พี่โอ๊ก)** and **Tai (พี่ต่าย)**. Every booking requires a driver.
- **Admin (ผู้ดูแลระบบ):** Role responsible for approving (`Approved`) or rejecting (`Rejected`) pending booking requests, as well as managing vehicle and driver details.
- **Van (รถตู้):** Company vehicle. V1 has two vans: **Van 1 (รถตู้ 1)** and **Van 2 (รถตู้ 2)**.
- **Booking Request (คำขอจองรถ):** A reservation entry containing start time, end time, selected van, selected driver, and purpose.
- **Booking Status (สถานะการจอง):**
  - `Pending`: Initial state when created by the Booker, waiting for Admin review.
  - `Approved`: Booking approved and resources confirmed by Admin.
  - `Rejected`: Booking rejected by Admin.
  - `Cancelled`: Booking cancelled by the Booker.
- **Concurrency Protection (การป้องกันการจองชนกัน):** Rule ensuring that if two users attempt to book overlapping time slots simultaneously and resources are exhausted, the later request receives the message `"ช่วงเวลาดังกล่าวมีการจองแล้ว"` (Time slot already booked).
- **Calendar View (ปฏิทินการใช้งานรถ):** Publicly visible schedule showing all bookings across the company for transparency.
- **i18n (การรองรับหลายภาษา):** UI translation supporting Thai (TH), English (EN), and Japanese (JP).
