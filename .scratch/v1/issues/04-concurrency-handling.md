# Ticket 4: Concurrency Check & Double-Booking Prevention

## Status
- Status: `needs-triage`
- Blockers: #3

## Objective
Implement concurrency control to prevent double-booking when multiple users submit overlapping requests simultaneously.

## Acceptance Criteria
- Database transaction or check detects overlapping time slots.
- When conflict occurs, the second request fails and returns the exact alert message: `"ช่วงเวลาดังกล่าวมีการจองแล้ว"`.
