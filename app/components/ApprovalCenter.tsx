'use client';
import React, { useState } from 'react';
import { BookingWithDetails, Car, User, Lang } from './types';
import { t } from './translations';

interface Props {
  bookings: BookingWithDetails[];
  cars: Car[];
  drivers: User[];
  lang: Lang;
  onApprove: (id: string) => Promise<boolean>;
  onReject: (id: string) => Promise<boolean>;
  onOverride: (bookingId: string, carId: string, driverId: string | null) => Promise<boolean>;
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

  // Override Modal State (Spec 3A)
  const [overrideModal, setOverrideModal] = useState<BookingWithDetails | null>(null);
  const [overrideCarId, setOverrideCarId] = useState('');
  const [overrideDriverId, setOverrideDriverId] = useState('');

  const pendingBookings = bookings.filter((b) => b.status === 'Pending');
  const displayBookings = filterMode === 'pending' ? pendingBookings : bookings;

  const openOverride = (b: BookingWithDetails) => {
    setOverrideModal(b);
    setOverrideCarId(b.car_id);
    setOverrideDriverId(b.driver_id || '');
  };

  const handleSaveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideModal) return;
    await onOverride(overrideModal.id, overrideCarId, overrideDriverId || null);
    setOverrideModal(null);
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

              return (
                <div
                  key={b.id}
                  className={`border rounded-2xl p-4 transition text-xs space-y-2 ${
                    isPending
                      ? 'border-amber-200 bg-amber-50/20'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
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
                      </div>

                      <p className="text-slate-700 font-medium">
                        📍 {b.destination} ({b.passenger_count} passengers) {b.flight_number ? `• Flight: ${b.flight_number}` : ''}
                      </p>

                      <p className="text-slate-600 text-[11px]">
                        ⏰ {new Date(b.start_datetime).toLocaleString()} ~ {new Date(b.end_datetime).toLocaleString()}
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
                            onClick={() => onReject(b.id)}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3.5 py-1.5 rounded-xl shadow-xs transition text-xs"
                          >
                            ✕ {currentLang.actions.reject}
                          </button>
                        </>
                      )}

                      {b.status === 'Approved' && (
                        <button
                          onClick={() => onComplete(b.id)}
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

      {/* Override Car / Driver Modal (Spec 3A) */}
      {overrideModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 text-xs animate-in fade-in zoom-in duration-150">
            <h3 className="font-black text-sm text-[#0B2545] mb-2">
              🔄 เปลี่ยนรถ / คนขับเฉพาะทริปนี้ (Override Single Trip)
            </h3>
            <p className="text-[11px] text-slate-500 mb-4">
              การเปลี่ยนแปลงนี้จะมีผลเฉพาะการจองนี้เท่านั้น โดยไม่กระทบการจับคู่ประจำรถในหน้าจัดการรถ
            </p>

            <form onSubmit={handleSaveOverride} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  เลือกคันใหม่สำหรับทริปนี้ (Vehicle)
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
                  เลือกคนขับใหม่สำหรับทริปนี้ (Driver)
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
    </div>
  );
}
