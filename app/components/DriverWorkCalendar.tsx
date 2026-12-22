'use client';
import React, { useState } from 'react';
import { BookingWithDetails, User, Lang } from './types';
import { t } from './translations';
import { getTodayLocalKey, toLocalDateKey, formatDisplayDateTime } from '@/lib/datetime';

interface Props {
  bookings: BookingWithDetails[];
  currentUser: User | null;
  lang: Lang;
  onCompleteJob: (id: string) => Promise<boolean>;
}

export function DriverWorkCalendar({
  bookings,
  currentUser,
  lang,
  onCompleteJob,
}: Props) {
  const currentLang = t[lang];
  const [driverTab, setDriverTab] = useState<'today' | 'upcoming' | 'history'>('today');
  const [confirmJobId, setConfirmJobId] = useState<string | null>(null);

  // Show ONLY trips where driver_id = currentUser.id
  const myJobs = bookings.filter((b) => b.driver_id === currentUser?.id);

  const todayStr = getTodayLocalKey();

  const todayTrips = myJobs.filter(
    (b) => toLocalDateKey(b.start_datetime) === todayStr && b.status !== 'Cancelled' && b.status !== 'Rejected'
  );

  const upcomingTrips = myJobs.filter(
    (b) => new Date(b.start_datetime) > new Date() && toLocalDateKey(b.start_datetime) !== todayStr && b.status !== 'Cancelled' && b.status !== 'Rejected'
  );

  const completedHistory = myJobs.filter(
    (b) => b.status === 'Completed' || b.status === 'Cancelled' || b.status === 'Rejected'
  );

  const currentDisplayTrips =
    driverTab === 'today'
      ? todayTrips
      : driverTab === 'upcoming'
      ? upcomingTrips
      : completedHistory;

  const handleConfirmComplete = async () => {
    if (!confirmJobId) return;
    await onCompleteJob(confirmJobId);
    setConfirmJobId(null);
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-slate-200">
        {/* Header */}
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 flex-wrap gap-2">
          <div>
            <h2 className="text-base font-black text-[#0B2545] flex items-center">
              <span className="mr-2">🚗</span> {currentLang.tabs.driverWork}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              ตารางงานขับรถของคุณ: {currentUser?.full_name} ({currentUser?.nickname || ''})
            </p>
          </div>
          <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl">
            My Total Jobs: {myJobs.length}
          </span>
        </div>

        {/* Driver Tabs */}
        <div className="flex space-x-1.5 bg-slate-100 p-1.5 rounded-2xl text-xs font-bold mb-5">
          <button
            onClick={() => setDriverTab('today')}
            className={`flex-1 py-2 rounded-xl transition shadow-2xs ${
              driverTab === 'today'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Today's Trips ({todayTrips.length})
          </button>
          <button
            onClick={() => setDriverTab('upcoming')}
            className={`flex-1 py-2 rounded-xl transition shadow-2xs ${
              driverTab === 'upcoming'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Upcoming Trips ({upcomingTrips.length})
          </button>
          <button
            onClick={() => setDriverTab('history')}
            className={`flex-1 py-2 rounded-xl transition shadow-2xs ${
              driverTab === 'history'
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Completed History ({completedHistory.length})
          </button>
        </div>

        {/* Trips List */}
        {currentDisplayTrips.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            {driverTab === 'today'
              ? '🎉 วันนี้ไม่มีคิวงานขับรถ'
              : driverTab === 'upcoming'
              ? 'ไม่มีคิวงานล่วงหน้าในขณะนี้'
              : 'ยังไม่มีประวัติงานที่ปิดงานแล้ว'}
          </div>
        ) : (
          <div className="space-y-3.5">
            {currentDisplayTrips.map((b) => {
              const isApproved = b.status === 'Approved';
              const isCompleted = b.status === 'Completed';

              return (
                <div
                  key={b.id}
                  className={`border rounded-2xl p-4 transition text-xs space-y-2.5 ${
                    isApproved
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : isCompleted
                      ? 'border-blue-200 bg-blue-50/20'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                            b.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : b.status === 'Completed'
                              ? 'bg-blue-100 text-blue-800 border-blue-200'
                              : 'bg-slate-200 text-slate-600 border-slate-300'
                          }`}
                        >
                          {currentLang.statuses[b.status] || b.status}
                        </span>
                        <span className="font-bold text-slate-900 text-sm">
                          📍 {b.destination}
                        </span>
                      </div>

                      <p className="text-slate-600 font-semibold text-[11px]">
                        ⏰ {formatDisplayDateTime(b.start_datetime, lang)} ~ {formatDisplayDateTime(b.end_datetime, lang)}
                      </p>

                      <p className="text-slate-700">
                        🚐 รถตู้: <span className="font-bold">{b.car?.name} ({b.car?.license_plate})</span>
                      </p>

                      <p className="text-slate-700">
                        👥 ผู้จอง: <span className="font-bold">{b.user?.full_name}</span> ({b.user?.department}) • ผู้โดยสาร: {b.passenger_count} คน
                        {b.flight_number && <span className="text-sky-700 font-bold ml-1.5">• เที่ยวบิน: {b.flight_number}</span>}
                      </p>

                      {b.purpose && (
                        <p className="text-slate-500 italic text-[11px]">
                          "{b.purpose}"
                        </p>
                      )}

                      {b.completed_at && (
                        <p className="text-blue-700 font-semibold text-[10px]">
                          ✓ ปิดงานเมื่อ: {formatDisplayDateTime(b.completed_at, lang)}
                        </p>
                      )}
                    </div>

                    {/* Actions: Call Requester & 1-Click Complete */}
                    <div className="flex items-center flex-wrap gap-2 self-center">
                      {b.user?.phone && (
                        <a
                          href={`tel:${b.user.phone}`}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 px-3 py-1.5 rounded-xl font-bold text-xs flex items-center space-x-1 shadow-2xs"
                        >
                          <span>📞</span>
                          <span>โทรหาผู้จอง ({b.user.phone})</span>
                        </a>
                      )}

                      {/* Spec 4A: 1-Click Complete Job Button */}
                      {isApproved && (
                        <button
                          onClick={() => setConfirmJobId(b.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-1.5 rounded-xl shadow-sm text-xs transition"
                        >
                          ✓ ปิดงาน (Complete Job)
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

      {/* Confirmation Dialog for Complete Job (Spec 4A) */}
      {confirmJobId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-5 border border-slate-200 text-xs animate-in fade-in zoom-in duration-150 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto text-xl">
              ✓
            </div>
            <h3 className="font-black text-sm text-[#0B2545]">
              ยืนยันการปิดงานขับรถ (Complete Job)
            </h3>
            <p className="text-slate-600 text-[11px]">
              คุณต้องการบันทึกว่างานขับรถรายการนี้เสร็จสิ้นสมบูรณ์แล้วหรือไม่?
            </p>
            <div className="flex space-x-2 pt-2">
              <button
                onClick={handleConfirmComplete}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl transition"
              >
                ยืนยันปิดงาน
              </button>
              <button
                onClick={() => setConfirmJobId(null)}
                className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 rounded-xl transition"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
