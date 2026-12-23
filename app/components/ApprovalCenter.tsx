'use client';
import React, { useState, useEffect } from 'react';
import { Booking, BookingWithDetails, Car, User, Lang } from './types';
import { t } from './translations';
import { formatDisplayDateTime, toLocalDateTimeInput, localInputToBangkokISO } from '@/lib/datetime';
import { checkBookingConflict } from '@/lib/db';

interface Props {
  bookings: BookingWithDetails[];
  cars: Car[];
  drivers: User[];
  lang: Lang;
  onApprove: (id: string) => Promise<boolean>;
  onReject: (id: string, reason?: string) => Promise<boolean>;
  onOverride: (
    bookingId: string,
    carId: string,
    driverId: string | null,
    startDatetime?: string,
    endDatetime?: string
  ) => Promise<boolean>;
  onComplete: (id: string) => Promise<boolean>;
}

export function ApprovalCenter({
  bookings,
  cars,
  drivers,
  lang,
  onApprove,
  onReject,
  onOverride,
  onComplete,
}: Props) {
  const currentLang = t[lang];
  const [filterMode, setFilterMode] = useState<'pending' | 'all'>('pending');

  // Override Modal State (Spec 3A & Phase 2.2)
  const [overrideModal, setOverrideModal] = useState<BookingWithDetails | null>(null);
  const [overrideCarId, setOverrideCarId] = useState('');
  const [overrideDriverId, setOverrideDriverId] = useState('');
  const [overrideStart, setOverrideStart] = useState('');
  const [overrideEnd, setOverrideEnd] = useState('');
  const [overrideConflictWarning, setOverrideConflictWarning] = useState<Booking[]>([]);
  const [overrideErrorMsg, setOverrideErrorMsg] = useState('');

  // Confirmation Modals State
  const [rejectModal, setRejectModal] = useState<BookingWithDetails | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [completeModal, setCompleteModal] = useState<BookingWithDetails | null>(null);

  const pendingBookings = bookings.filter((b) => b.status === 'Pending');
  const displayBookings = filterMode === 'pending' ? pendingBookings : bookings;

  const openOverride = (b: BookingWithDetails) => {
    setOverrideModal(b);
    setOverrideCarId(b.car_id);
    setOverrideDriverId(b.driver_id || '');
    setOverrideStart(toLocalDateTimeInput(b.start_datetime));
    setOverrideEnd(toLocalDateTimeInput(b.end_datetime));
    setOverrideErrorMsg('');
  };

  // Real-time conflict check for Override Modal
  useEffect(() => {
    let isMounted = true;
    if (!overrideModal || !overrideStart || !overrideEnd || !overrideCarId) {
      setOverrideConflictWarning([]);
      return;
    }
    const startISO = localInputToBangkokISO(overrideStart);
    const endISO = localInputToBangkokISO(overrideEnd);
    if (!startISO || !endISO || new Date(endISO) <= new Date(startISO)) {
      setOverrideConflictWarning([]);
      return;
    }
    checkBookingConflict({
      carId: overrideCarId,
      driverId: overrideDriverId || null,
      startDatetime: startISO,
      endDatetime: endISO,
      excludeBookingId: overrideModal.id,
    }).then((res) => {
      if (isMounted) {
        setOverrideConflictWarning(res.conflicts);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [overrideModal, overrideStart, overrideEnd, overrideCarId, overrideDriverId]);

  const handleSaveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideModal) return;
    setOverrideErrorMsg('');

    const startISO = localInputToBangkokISO(overrideStart);
    const endISO = localInputToBangkokISO(overrideEnd);

    if (new Date(endISO) <= new Date(startISO)) {
      setOverrideErrorMsg(currentLang.messages.timeError);
      return;
    }

    await onOverride(
      overrideModal.id,
      overrideCarId,
      overrideDriverId || null,
      startISO,
      endISO
    );
    setOverrideModal(null);
  };

const handleConfirmReject = async () => {
  if (!rejectModal) return;
  await onReject(rejectModal.id, rejectReason.trim() || undefined);
  setRejectModal(null);
  setRejectReason('');
};

  const handleConfirmComplete = async () => {
    if (!completeModal) return;
    await onComplete(completeModal.id);
    setCompleteModal(null);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-slate-200">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 flex-wrap gap-2">
          <div>
            <h2 className="text-base font-black text-[#0B2545] flex items-center">
              <span className="mr-2">⚙️</span> {currentLang.tabs.approval}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              ตรวจสอบ กลั่นกรองคำขอ และจัดการจัดสรรรถและคนขับ
            </p>
          </div>

          <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setFilterMode('pending')}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterMode === 'pending' ? 'bg-[#0066CC] text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              Pending Requests ({pendingBookings.length})
            </button>
            <button
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterMode === 'all' ? 'bg-[#0066CC] text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              All Requests ({bookings.length})
            </button>
          </div>
        </div>

        {displayBookings.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            {filterMode === 'pending'
              ? 'ไม่มีคำขอที่รออนุมัติในขณะนี้'
              : 'ไม่พบรายการคำขอในระบบ'}
          </div>
        ) : (
          <div className="space-y-3">
            {displayBookings.map((b) => {
              const car = cars.find((c) => c.id === b.car_id);
              const driver = drivers.find((d) => d.id === b.driver_id);
              const isPending = b.status === 'Pending';

              // Soft conflict detection on card
              const cardConflict = bookings.some(
                (other) =>
                  other.id !== b.id &&
                  (other.status === 'Approved' || other.status === 'Pending') &&
                  (other.car_id === b.car_id || (b.driver_id && other.driver_id === b.driver_id)) &&
                  other.start_datetime < b.end_datetime &&
                  other.end_datetime > b.start_datetime
              );

              return (
                <div
                  key={b.id}
                  className={`border rounded-2xl p-4 transition text-xs space-y-2.5 ${
                    isPending
                      ? 'border-amber-200 bg-amber-50/20'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  {/* Soft Warning Banner on Card */}
                  {cardConflict && (
                    <div className="bg-amber-100/90 border border-amber-300 text-amber-950 px-3 py-1.5 rounded-xl font-bold text-[11px] flex items-center space-x-1.5">
                      <span>⚠️</span>
                      <span>
                        {currentLang.messages.conflictWarningTitle || 'มีคิวทับซ้อนกับคำขออื่น (Soft Warning: สามารถอนุมัติได้)'}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 flex-wrap gap-1">
                        <span className="font-bold text-slate-900 text-sm">
                          {b.user?.full_name} ({b.user?.department})
                        </span>
                        <span
                          className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                            b.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : b.status === 'Pending'
                              ? 'bg-amber-100 text-amber-800 border-amber-200'
                              : b.status === 'Completed'
                              ? 'bg-blue-100 text-blue-800 border-blue-200'
                              : b.status === 'Rejected'
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : 'bg-slate-200 text-slate-600 border-slate-300'
                          }`}
                        >
                          {currentLang.statuses[b.status] || b.status}
                        </span>
                        <span className="font-bold text-slate-600 text-[10px]">
                          {currentLang.categories[b.category] || b.category}
                        </span>
                        {b.purpose?.includes('[Flexible End Time]') && (
                          <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold">
                            ⏱ Flexible End Time
                          </span>
                        )}
                      </div>

                      <p className="text-slate-700 font-medium">
                        📍 {b.destination} ({b.passenger_count} passengers) {b.flight_number ? `• Flight: ${b.flight_number}` : ''}
                      </p>

                      <p className="text-slate-600 text-[11px]">
                        ⏰ {formatDisplayDateTime(b.start_datetime, lang)} ~ {formatDisplayDateTime(b.end_datetime, lang)}
                      </p>

                      <p className="text-slate-700 text-[11px]">
                        🚗 <span className="font-bold">{car?.name || b.car_id} ({car?.license_plate})</span> • คนขับ: <span className="font-bold text-[#0B2545]">{driver ? `${driver.full_name} (${driver.nickname || ''})` : 'ไม่มีคนขับ'}</span>
                      </p>

                      <p className="text-slate-500 italic text-[11px]">
                        "{b.purpose}"
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center flex-wrap gap-1.5 self-center">
                      {/* Spec 3A: Per-Trip Override Button */}
                      <button
                        onClick={() => openOverride(b)}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-xl font-bold text-xs shadow-2xs transition"
                        title="เปลี่ยนรถหรือคนขับเฉพาะทริปนี้"
                      >
                        🔄 {currentLang.actions.override}
                      </button>

                      {isPending && (
                        <>
                          <button
                            onClick={() => onApprove(b.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-1.5 rounded-xl shadow-xs transition text-xs"
                          >
                            ✓ {currentLang.actions.approve}
                          </button>
                          <button
                            onClick={() => setRejectModal(b)}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3.5 py-1.5 rounded-xl shadow-xs transition text-xs"
                          >
                            ✕ {currentLang.actions.reject}
                          </button>
                        </>
                      )}

                      {b.status === 'Approved' && (
                        <button
                          onClick={() => setCompleteModal(b)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl shadow-xs transition text-xs"
                        >
                          ✓ ปิดงาน (Complete)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Override Car / Driver / Datetime Modal (Spec 3A & Phase 2.2) */}
      {overrideModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 text-xs animate-in fade-in zoom-in duration-150">
            <h3 className="font-black text-sm text-[#0B2545] mb-1">
              🔄 จัดการ/แก้ไขคำขอโดย Admin (Admin Override & Reschedule)
            </h3>
            <p className="text-[11px] text-slate-500 mb-3">
              ปรับเปลี่ยนเวลา รถ หรือคนขับสำหรับการจองนี้ (#{overrideModal.id.slice(0, 8)})
            </p>

            {overrideErrorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold p-2.5 rounded-xl mb-3">
                {overrideErrorMsg}
              </div>
            )}

            {overrideConflictWarning.length > 0 && (
              <div className="bg-amber-50 border border-amber-300 text-amber-900 text-xs p-3 rounded-xl mb-3 flex items-start space-x-2">
                <span className="text-base leading-none">⚠️</span>
                <div>
                  <p className="font-bold">
                    {currentLang.messages.conflictWarningTitle || 'แจ้งเตือน: ช่วงเวลาดังกล่าวมีคำขออื่นที่ทับซ้อนอยู่'}
                  </p>
                  <p className="text-[11px] text-amber-800">
                    {currentLang.messages.conflictWarningDesc || 'Admin สามารถตัดสินใจบันทึกการจัดสรรนี้ได้เสมอ'}
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSaveOverride} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{currentLang.fields.startTime} *</label>
                  <input
                    type="datetime-local"
                    value={overrideStart}
                    onChange={(e) => setOverrideStart(e.target.value)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{currentLang.fields.endTime} *</label>
                  <input
                    type="datetime-local"
                    value={overrideEnd}
                    onChange={(e) => setOverrideEnd(e.target.value)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {currentLang.fields.carDriver} (เลือกคันใหม่สำหรับทริปนี้)
                </label>
                <select
                  value={overrideCarId}
                  onChange={(e) => setOverrideCarId(e.target.value)}
                  className="w-full border rounded-xl p-2.5 bg-white font-medium"
                >
                  {cars.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.license_plate}) - {c.status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  เลือกคนขับสำหรับทริปนี้ (Driver)
                </label>
                <select
                  value={overrideDriverId}
                  onChange={(e) => setOverrideDriverId(e.target.value)}
                  className="w-full border rounded-xl p-2.5 bg-white font-medium"
                >
                  <option value="">-- ไม่ระบุคนขับ --</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.full_name} ({d.nickname || ''}) • {d.phone}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#0066CC] hover:bg-[#0052A3] text-white font-bold py-2 rounded-xl transition"
                >
                  {currentLang.actions.save}
                </button>
                <button
                  type="button"
                  onClick={() => setOverrideModal(null)}
                  className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 rounded-xl transition"
                >
                  {currentLang.actions.cancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Reject Confirmation Modal (No window.confirm) */}
      {rejectModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 text-xs animate-in fade-in zoom-in duration-150">
            <h3 className="font-black text-sm text-rose-700 mb-2 flex items-center">
              <span className="mr-1.5">✕</span> ยืนยันการปฏิเสธคำขอ (Reject Booking)
            </h3>
            <p className="text-slate-600 mb-3">
              คุณต้องการปฏิเสธคำขอของ <span className="font-bold text-slate-900">{rejectModal.user?.full_name}</span> ไปยัง <span className="font-bold text-slate-900">{rejectModal.destination}</span> หรือไม่?
            </p>

            <div className="mb-4">
              <label className="block font-bold text-slate-700 mb-1">
                เหตุผลการปฏิเสธ (Optional):
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={2}
                placeholder="ระบุเหตุผลให้ผู้จองทราบ (ถ้ามี)..."
                className="w-full border rounded-xl p-2 bg-white outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={handleConfirmReject}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded-xl transition"
              >
                ยืนยันปฏิเสธคำขอ
              </button>
              <button
                type="button"
                onClick={() => {
                  setRejectModal(null);
                  setRejectReason('');
                }}
                className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 rounded-xl transition"
              >
                {currentLang.actions.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Trip Confirmation Modal (No window.confirm) */}
      {completeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 text-xs animate-in fade-in zoom-in duration-150">
            <h3 className="font-black text-sm text-blue-700 mb-2 flex items-center">
              <span className="mr-1.5">✓</span> ยืนยันการปิดงาน (Complete Trip)
            </h3>
            <p className="text-slate-600 mb-4">
              คุณต้องการบันทึกปิดงานสำหรับทริป <span className="font-bold text-slate-900">{completeModal.destination}</span> ({completeModal.user?.full_name}) หรือไม่? สถานะจะเปลี่ยนเป็น <span className="font-bold text-blue-700">Completed</span>
            </p>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={handleConfirmComplete}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl transition"
              >
                ยืนยันปิดงาน
              </button>
              <button
                type="button"
                onClick={() => setCompleteModal(null)}
                className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 rounded-xl transition"
              >
                {currentLang.actions.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
