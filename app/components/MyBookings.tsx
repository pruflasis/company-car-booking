'use client';
import React, { useState, useEffect } from 'react';
import { Booking, BookingWithDetails, Car, User, Lang, Category } from './types';
import { t } from './translations';
import { toLocalDateTimeInput, localInputToBangkokISO, formatDisplayDateTime } from '@/lib/datetime';
import { checkBookingConflict } from '@/lib/db';

interface Props {
  bookings: BookingWithDetails[];
  cars: Car[];
  drivers: User[];
  currentUser: User | null;
  lang: Lang;
  onUpdateBooking: (id: string, updates: any) => Promise<boolean>;
  onDeleteBooking: (id: string) => Promise<boolean>;
  onCancelBooking: (id: string) => Promise<boolean>;
}

export function MyBookings({
  bookings,
  cars,
  drivers,
  currentUser,
  lang,
  onUpdateBooking,
  onDeleteBooking,
  onCancelBooking,
}: Props) {
  const currentLang = t[lang];
  const [editingBooking, setEditingBooking] = useState<BookingWithDetails | null>(null);

  // Edit form state
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editDestination, setEditDestination] = useState('');
  const [editPassengers, setEditPassengers] = useState(1);
  const [editCategory, setEditCategory] = useState<Category>('General Transfer');
  const [editFlightNo, setEditFlightNo] = useState('');
  const [editPurpose, setEditPurpose] = useState('');
  const [editCarId, setEditCarId] = useState('');
  const [editFlexibleEndTime, setEditFlexibleEndTime] = useState(false);
  const [editErrorMsg, setEditErrorMsg] = useState('');
  const [conflictWarning, setConflictWarning] = useState<Booking[]>([]);

  // Filter strictly by user_id = currentUser.id
  const myBookings = bookings.filter((b) => b.user_id === currentUser?.id);

  const startEdit = (b: BookingWithDetails) => {
    setEditingBooking(b);
    setEditStart(toLocalDateTimeInput(b.start_datetime));
    setEditEnd(toLocalDateTimeInput(b.end_datetime));
    setEditDestination(b.destination);
    setEditPassengers(b.passenger_count);
    setEditCategory(b.category);
    setEditFlightNo(b.flight_number || '');
    const hasFlexible = Boolean(b.purpose?.includes('[Flexible End Time]'));
    setEditFlexibleEndTime(hasFlexible);
    setEditPurpose(b.purpose ? b.purpose.replace(/\[Flexible End Time\]/g, '').trim() : '');
    setEditCarId(b.car_id);
    setEditErrorMsg('');
  };

  // Soft warning conflict check for Edit Modal
  useEffect(() => {
    let isMounted = true;
    if (!editingBooking || !editStart || !editEnd || !editCarId) {
      setConflictWarning([]);
      return;
    }
    const startISO = localInputToBangkokISO(editStart);
    const endISO = localInputToBangkokISO(editEnd);
    if (!startISO || !endISO || new Date(endISO) <= new Date(startISO)) {
      setConflictWarning([]);
      return;
    }
    const selectedCar = cars.find((c) => c.id === editCarId);
    const assignedDriverId = selectedCar?.assigned_driver_id || editingBooking.driver_id;
    checkBookingConflict({
      carId: editCarId,
      driverId: assignedDriverId,
      startDatetime: startISO,
      endDatetime: endISO,
      excludeBookingId: editingBooking.id,
    }).then((res) => {
      if (isMounted) {
        setConflictWarning(res.conflicts);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [editingBooking, editStart, editEnd, editCarId, cars]);

  // Quick Duration Chips Helpers for Edit
  const handleEditAddHours = (hours: number) => {
    if (!editStart) return;
    const [datePart, timePart] = editStart.split('T');
    if (!datePart || !timePart) return;
    const [y, m, d] = datePart.split('-').map(Number);
    const [hh, mm] = timePart.split(':').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, hh + hours, mm));
    const newY = dt.getUTCFullYear();
    const newM = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const newD = String(dt.getUTCDate()).padStart(2, '0');
    const newH = String(dt.getUTCHours()).padStart(2, '0');
    const newMin = String(dt.getUTCMinutes()).padStart(2, '0');
    setEditEnd(`${newY}-${newM}-${newD}T${newH}:${newMin}`);
  };

  const handleEditSetTimeToday = (hourStr: string) => {
    if (!editStart) return;
    const datePart = editStart.split('T')[0];
    setEditEnd(`${datePart}T${hourStr}`);
  };

  const editStartTimePart = editStart.includes('T') ? editStart.split('T')[1] : '';
  const isEditAfter12 = editStartTimePart >= '12:00';
  const isEditAfter18 = editStartTimePart >= '18:00';

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    setEditErrorMsg('');

    const startISO = localInputToBangkokISO(editStart);
    const endISO = localInputToBangkokISO(editEnd);

    if (new Date(endISO) <= new Date(startISO)) {
      setEditErrorMsg(currentLang.messages.timeError);
      return;
    }

    const selectedCar = cars.find((c) => c.id === editCarId);
    const assignedDriverId = selectedCar?.assigned_driver_id || editingBooking.driver_id;

    // Spec 2A: If editing an Approved booking, reset status back to Pending!
    const newStatus = editingBooking.status === 'Approved' ? 'Pending' : editingBooking.status;

    const cleanPurpose = editPurpose.replace(/\[Flexible End Time\]/g, '').trim();
    const finalPurpose = editFlexibleEndTime
      ? `${cleanPurpose} [Flexible End Time]`
      : cleanPurpose;

    const success = await onUpdateBooking(editingBooking.id, {
      start_datetime: startISO,
      end_datetime: endISO,
      destination: editDestination,
      passenger_count: editPassengers,
      category: editCategory,
      flight_number: editCategory === 'Airport Transfer' ? editFlightNo : null,
      purpose: finalPurpose,
      car_id: editCarId,
      driver_id: assignedDriverId,
      status: newStatus,
    });

    if (success) {
      setEditingBooking(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-slate-200">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-black text-[#0B2545] flex items-center">
              <span className="mr-2">📋</span> {currentLang.tabs.myBookings}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              แสดงเฉพาะรายการจองของคุณ ({currentUser?.full_name})
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl">
            Total: {myBookings.length}
          </span>
        </div>

        {myBookings.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            คุณยังไม่มีรายการจองรถในระบบ
          </div>
        ) : (
          <div className="space-y-3">
            {myBookings.map((b) => {
              const driver = drivers.find((d) => d.id === b.driver_id);
              const isPending = b.status === 'Pending';
              const isApproved = b.status === 'Approved';
              const canEdit = isPending || isApproved;

              return (
                <div
                  key={b.id}
                  className="border border-slate-200/90 rounded-2xl p-4 bg-slate-50/50 hover:bg-slate-50 transition shadow-2xs flex flex-wrap justify-between items-center gap-3 text-xs"
                >
                  <div className="space-y-1.5 max-w-xl">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-slate-500 font-bold text-[10px]">
                        #{b.id.slice(0, 8)}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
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
                      <span className="font-bold text-slate-800">
                        {currentLang.categories[b.category] || b.category}
                      </span>
                      {b.purpose?.includes('[Flexible End Time]') && (
                        <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold">
                          ⏱ Flexible End Time
                        </span>
                      )}
                    </div>

                    <p className="text-slate-700 font-semibold text-sm">
                      📍 {b.destination} ({b.passenger_count} passengers)
                    </p>

                    <p className="text-slate-600 text-[11px]">
                      ⏰ {formatDisplayDateTime(b.start_datetime, lang)} ~ {formatDisplayDateTime(b.end_datetime, lang)}
                    </p>

                    <p className="text-slate-600 text-[11px]">
                      🚗 <span className="font-bold">{b.car?.name} ({b.car?.license_plate})</span> • คนขับ: <span className="font-bold text-[#0B2545]">{driver ? `${driver.full_name} (${driver.nickname || ''})` : 'ไม่มีคนขับ'}</span>
                    </p>

                    <p className="text-slate-500 italic text-[11px]">
                      "{b.purpose}"
                    </p>
                  </div>

                  {/* Actions & Click-to-Call Driver */}
                  <div className="flex items-center flex-wrap gap-2">
                    {/* Click-to-Call Driver */}
                    {driver?.phone && (
                      <a
                        href={`tel:${driver.phone}`}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 px-3 py-1.5 rounded-xl font-bold text-xs flex items-center space-x-1 shadow-2xs transition"
                      >
                        <span>📞</span>
                        <span>{driver.nickname || driver.full_name.split(' ')[0]}: {driver.phone}</span>
                      </a>
                    )}

                    {canEdit && (
                      <button
                        onClick={() => startEdit(b)}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-1.5 rounded-xl font-bold text-xs transition"
                      >
                        {currentLang.actions.edit}
                      </button>
                    )}

                    {isPending && (
                      <button
                        onClick={() => {
                          if (confirm('คุณต้องการลบคำขอนี้ถาวรหรือไม่?')) {
                            onDeleteBooking(b.id);
                          }
                        }}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-xl font-bold text-xs transition"
                      >
                        {currentLang.actions.delete}
                      </button>
                    )}

                    {isApproved && (
                      <button
                        onClick={() => {
                          if (confirm('คุณต้องการยกเลิกการจองนี้หรือไม่? (สถานะจะเปลี่ยนเป็น Cancelled)')) {
                            onCancelBooking(b.id);
                          }
                        }}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-xl font-bold text-xs transition"
                      >
                        {currentLang.actions.cancelBooking}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Booking Modal */}
      {editingBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200 text-xs animate-in fade-in zoom-in duration-150">
            <h3 className="font-black text-sm text-[#0B2545] mb-2">
              ✏️ แก้ไขข้อมูลการจอง (#{editingBooking.id.slice(0, 8)})
            </h3>

            {/* Spec 2A Notice */}
            {editingBooking.status === 'Approved' && (
              <div className="bg-amber-50 border border-amber-300 text-amber-900 p-3 rounded-xl mb-3 font-semibold text-[11px]">
                {currentLang.messages.approvedWarningEdit}
              </div>
            )}

            {/* Error Message */}
            {editErrorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold p-3 rounded-xl mb-3">
                {editErrorMsg}
              </div>
            )}

            {/* Soft Warning Banner for Overlap */}
            {conflictWarning.length > 0 && (
              <div className="bg-amber-50 border border-amber-300 text-amber-900 text-xs p-3 rounded-xl mb-3 flex items-start space-x-2">
                <span className="text-base leading-none">⚠️</span>
                <div className="space-y-0.5">
                  <p className="font-bold">
                    {currentLang.messages.conflictWarningTitle || 'แจ้งเตือน: ช่วงเวลาดังกล่าวมีคำขอจองอื่นที่ทับซ้อนอยู่'}
                  </p>
                  <p className="text-[11px] text-amber-800">
                    {currentLang.messages.conflictWarningDesc || 'คุณยังสามารถบันทึกได้เสมอ เพื่อให้ Admin เป็นผู้ตัดสินใจขั้นสุดท้าย'}
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{currentLang.fields.startTime} *</label>
                  <input
                    type="datetime-local"
                    value={editStart}
                    onChange={(e) => setEditStart(e.target.value)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {currentLang.fields.estimatedEndTime || 'เวลาสิ้นสุด (โดยประมาณ)'} *
                  </label>
                  <input
                    type="datetime-local"
                    value={editEnd}
                    onChange={(e) => setEditEnd(e.target.value)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                  {/* Quick Duration Chips */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <button
                      type="button"
                      onClick={() => handleEditAddHours(2)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-lg transition"
                    >
                      +2 ชม.
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditAddHours(4)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-lg transition"
                    >
                      +4 ชม.
                    </button>
                    <button
                      type="button"
                      disabled={isEditAfter12}
                      onClick={() => handleEditSetTimeToday('12:00')}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      ครึ่งวัน (12:00)
                    </button>
                    <button
                      type="button"
                      disabled={isEditAfter18}
                      onClick={() => handleEditSetTimeToday('18:00')}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      ทั้งวัน (18:00)
                    </button>
                  </div>
                  {/* Flexible End Time Checkbox */}
                  <div className="flex items-center space-x-2 mt-2">
                    <input
                      type="checkbox"
                      id="editFlexibleEndTime"
                      checked={editFlexibleEndTime}
                      onChange={(e) => setEditFlexibleEndTime(e.target.checked)}
                      className="rounded text-[#0066CC] focus:ring-[#0066CC] w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="editFlexibleEndTime" className="text-xs font-semibold text-slate-700 cursor-pointer">
                      {currentLang.fields.flexibleEndTime || 'เวลาสิ้นสุดไม่แน่นอน (Flexible End Time)'}
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{currentLang.fields.carDriver}</label>
                <select
                  value={editCarId}
                  onChange={(e) => setEditCarId(e.target.value)}
                  className="w-full border rounded-xl p-2 bg-white"
                >
                  {cars.map((c) => {
                    const isAvailable = c.status === 'Available' || c.status === ('Active' as any);
                    const isCurrent = c.id === editCarId;
                    const disabled = !isAvailable && !isCurrent;
                    return (
                      <option key={c.id} value={c.id} disabled={disabled}>
                        {c.name} ({c.license_plate}) {!isAvailable ? `[${c.status}]` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{currentLang.fields.category}</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as Category)}
                  className="w-full border rounded-xl p-2 bg-white"
                >
                  {(Object.keys(currentLang.categories) as Category[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {currentLang.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>

              {editCategory === 'Airport Transfer' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{currentLang.fields.flightNo}</label>
                  <input
                    type="text"
                    placeholder="e.g. TG643, JL707, NH847"
                    value={editFlightNo}
                    onChange={(e) => setEditFlightNo(e.target.value)}
                    className="w-full border rounded-xl p-2 bg-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{currentLang.fields.destination}</label>
                  <input
                    type="text"
                    value={editDestination}
                    onChange={(e) => setEditDestination(e.target.value)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{currentLang.fields.passengers}</label>
                  <input
                    type="number"
                    min={1}
                    max={cars.find(c => c.id === editCarId)?.capacity || 7}
                    value={editPassengers}
                    onChange={(e) => setEditPassengers(parseInt(e.target.value) || 1)}
                    className="w-full border rounded-xl p-2 bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{currentLang.fields.purpose}</label>
                <textarea
                  value={editPurpose}
                  onChange={(e) => setEditPurpose(e.target.value)}
                  rows={2}
                  className="w-full border rounded-xl p-2 bg-white"
                  required
                />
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
                  onClick={() => setEditingBooking(null)}
                  className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 rounded-xl transition"
                >
                  {currentLang.actions.cancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
