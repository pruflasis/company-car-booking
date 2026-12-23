'use client';
import React, { useState } from 'react';
import { BookingWithDetails, Car, User, Lang, Category, Status } from './types';
import { t } from './translations';
import {
  toLocalDateKey,
  getTodayLocalKey,
  formatDisplayDate,
  formatDisplayTime,
  formatDisplayDateTime,
} from '@/lib/datetime';

interface Props {
  bookings: BookingWithDetails[];
  cars: Car[];
  drivers: User[];
  lang: Lang;
  currentUser: User | null;
  onCompleteBooking?: (id: string) => void;
}

export function OverviewCalendar({
  bookings,
  cars,
  drivers,
  lang,
  currentUser,
  onCompleteBooking,
}: Props) {
  const currentLang = t[lang];
  const [subTab, setSubTab] = useState<'calendar' | 'history'>('calendar');
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Filters
  const [filterCarId, setFilterCarId] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal for "+N more"
  const [moreBookingsModal, setMoreBookingsModal] = useState<{ date: string; items: BookingWithDetails[] } | null>(null);
  // Modal for single booking detail (opened by clicking any booking badge in month view)
  const [selectedDetailBooking, setSelectedDetailBooking] = useState<BookingWithDetails | null>(null);
  // History tab pagination limit
  const [historyLimit, setHistoryLimit] = useState(20);

  const isAdminOrIT = currentUser?.role === 'Admin' || currentUser?.role === 'IT';

  // Maintenance car alerts
  const maintenanceCars = cars.filter(c => c.status === 'Maintenance');

  // Filtered Bookings
  const filteredBookings = bookings.filter((b) => {
    if (filterCarId !== 'all' && b.car_id !== filterCarId) return false;
    if (filterStatus !== 'all' && b.status !== filterStatus) return false;
    if (filterCategory !== 'all' && b.category !== filterCategory) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchDest = b.destination.toLowerCase().includes(q);
      const matchPurpose = (b.purpose || '').toLowerCase().includes(q);
      const matchBooker = (b.user?.full_name || '').toLowerCase().includes(q);
      const matchDriver = (b.driver?.full_name || '').toLowerCase().includes(q);
      const matchPlate = (b.car?.license_plate || '').toLowerCase().includes(q);
      if (!matchDest && !matchPurpose && !matchBooker && !matchDriver && !matchPlate) return false;
    }
    return true;
  });

  // Calendar Helpers
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const handlePrev = () => {
    if (viewMode === 'month') {
      setSelectedDate(new Date(year, month - 1, 1));
    } else if (viewMode === 'week') {
      setSelectedDate(new Date(selectedDate.getTime() - 7 * 86400000));
    } else {
      setSelectedDate(new Date(selectedDate.getTime() - 86400000));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setSelectedDate(new Date(year, month + 1, 1));
    } else if (viewMode === 'week') {
      setSelectedDate(new Date(selectedDate.getTime() + 7 * 86400000));
    } else {
      setSelectedDate(new Date(selectedDate.getTime() + 86400000));
    }
  };

  const today = () => setSelectedDate(new Date());

  const getHeaderTitle = () => {
if (viewMode === 'month') {
  return selectedDate.toLocaleDateString(lang === 'TH' ? 'th-TH' : lang === 'JP' ? 'ja-JP' : 'en-US', {
    month: 'long',
    year: 'numeric',
    calendar: 'gregory',
    timeZone: 'Asia/Bangkok',
  });
} else if (viewMode === 'week') {
      const currentDayOfWeek = selectedDate.getDay();
      const startOfWeek = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate() - currentDayOfWeek);
      const endOfWeek = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + 6);
      return `${formatDisplayDate(startOfWeek.toISOString(), lang)} ~ ${formatDisplayDate(endOfWeek.toISOString(), lang)}`;
    } else {
      return formatDisplayDate(selectedDate.toISOString(), lang);
    }
  };

  // Week & Day filtered items
  const currentDayOfWeek = selectedDate.getDay();
  const startOfWeek = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate() - currentDayOfWeek);
  const weekDateKeys: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + i);
    weekDateKeys.push(toLocalDateKey(d.toISOString()));
  }
  const weekModeBookings = filteredBookings.filter(b => weekDateKeys.includes(toLocalDateKey(b.start_datetime)));

  const selectedDayKey = toLocalDateKey(selectedDate.toISOString());
  const dayModeBookings = filteredBookings.filter(b => toLocalDateKey(b.start_datetime) === selectedDayKey);

  const compactModeBookings = viewMode === 'week' ? weekModeBookings : dayModeBookings;

  const getCategoryColor = (cat: Category) => {
    switch (cat) {
      case 'Airport Transfer': return 'bg-sky-50 text-sky-800 border-sky-300';
      case 'Customer Visit': return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'Weekend Golf': return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'Corporate Documents': return 'bg-purple-50 text-purple-800 border-purple-300';
      case 'Urgent Delivery': return 'bg-yellow-50 text-yellow-800 border-yellow-300';
      default: return 'bg-slate-50 text-slate-700 border-slate-300';
    }
  };

  const getStatusBadge = (st: Status) => {
    switch (st) {
      case 'Approved': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Pending': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Completed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Rejected': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'Cancelled': return 'bg-slate-200 text-slate-600 border-slate-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Maintenance Alerts Banner */}
      {maintenanceCars.length > 0 && (
        <div className="bg-amber-50 border border-amber-300/80 p-3.5 rounded-2xl shadow-sm flex items-start space-x-3 text-xs text-amber-900 animate-in fade-in">
          <span className="text-xl">⚠️</span>
          <div>
            <p className="font-bold text-amber-950 mb-0.5">
              แจ้งเตือนรถตู้ที่อยู่ระหว่างซ่อมบำรุง (Maintenance Vehicles):
            </p>
            <div className="space-y-1">
              {maintenanceCars.map(c => (
                <p key={c.id}>
                  • <span className="font-bold">{c.name} ({c.license_plate})</span>: {c.maintenance_note || 'อยู่ระหว่างนำรถเข้าตรวจสภาพ'}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-slate-200">
        {/* Top Header & Sub-Tabs */}
        <div className="flex justify-between items-center flex-wrap gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-black text-[#0B2545] flex items-center">
              <span className="mr-2">📅</span> {currentLang.tabs.calendar}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Senju (Thailand) Co., Ltd. • Company Fleet Schedule
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <div className="bg-slate-100 p-1 rounded-xl flex space-x-1 text-xs font-bold">
              <button
                onClick={() => setSubTab('calendar')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  subTab === 'calendar' ? 'bg-[#0066CC] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Calendar View
              </button>
              <button
                onClick={() => setSubTab('history')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  subTab === 'history' ? 'bg-[#0066CC] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Booking History Tab
              </button>
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 py-4 border-b border-slate-100 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Vehicle (เลือกรถ)</label>
            <select
              value={filterCarId}
              onChange={(e) => setFilterCarId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl p-2 bg-slate-50 font-medium text-slate-800"
            >
              <option value="all">All Vehicles (รถทั้งหมด)</option>
              {cars.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.license_plate}) {c.status === 'Maintenance' ? '[ซ่อมบำรุง]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Status (สถานะ)</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full border border-slate-200 rounded-xl p-2 bg-slate-50 font-medium text-slate-800"
            >
              <option value="all">All Statuses (ทุกสถานะ)</option>
              {(['Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled'] as Status[]).map((st) => (
                <option key={st} value={st}>{currentLang.statuses[st] || st}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Category (หมวดหมู่)</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full border border-slate-200 rounded-xl p-2 bg-slate-50 font-medium text-slate-800"
            >
              <option value="all">All Categories (ทุกหมวดหมู่)</option>
              {(Object.keys(currentLang.categories) as Category[]).map((cat) => (
                <option key={cat} value={cat}>{currentLang.categories[cat]}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Search (ค้นหา)</label>
            <input
              type="text"
              placeholder="ค้นหาปลายทาง, ผู้จอง, ทะเบียน..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-slate-200 rounded-xl p-2 bg-slate-50 font-medium text-slate-800"
            />
          </div>
        </div>

        {/* SUB-TAB 1: CALENDAR VIEW */}
        {subTab === 'calendar' && (
          <div className="pt-4 space-y-4">
            {/* View Mode & Date Nav */}
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePrev}
                  className="p-1.5 px-3 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  ◀
                </button>
                <button
                  onClick={today}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Today
                </button>
                <button
                  onClick={handleNext}
                  className="p-1.5 px-3 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  ▶
                </button>
                <span className="text-sm font-black text-[#0B2545] ml-2">
                  {getHeaderTitle()}
                </span>
              </div>

              <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                {(['month', 'week', 'day'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setViewMode(m)}
                    className={`px-3 py-1 rounded-lg capitalize transition ${
                      viewMode === m ? 'bg-white text-[#0B2545] shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* MONTH VIEW GRID (Max 3 badges + More Modal) */}
            {viewMode === 'month' && (
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                {/* Days of week header */}
                <div className="grid grid-cols-7 bg-slate-100 text-center py-2 text-xs font-bold text-slate-600 border-b border-slate-200">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d}>{d}</div>
                  ))}
                </div>

                {/* Day Cells */}
                <div className="grid grid-cols-7 auto-rows-fr bg-slate-200 gap-px">
                  {Array.from({ length: firstDayIndex }).map((_, i) => (
                    <div key={`empty-${i}`} className="bg-slate-50/50 min-h-[95px] p-1.5 opacity-40"></div>
                  ))}

                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                    const dayBookings = filteredBookings.filter(b => toLocalDateKey(b.start_datetime) === dateStr);
                    const visibleBookings = dayBookings.slice(0, 3);
                    const overflowCount = dayBookings.length - 3;
                    const isToday = getTodayLocalKey() === dateStr;

                    return (
                      <div key={dayNum} className={`bg-white min-h-[95px] p-1.5 flex flex-col justify-between hover:bg-slate-50 transition ${isToday ? 'bg-sky-50/30' : ''}`}>
                        <div>
                          <span className={`text-[11px] font-bold inline-block px-1.5 py-0.2 rounded-full ${isToday ? 'bg-[#0066CC] text-white' : 'text-slate-700'}`}>
                            {dayNum}
                          </span>

                          <div className="space-y-1 mt-1">
                            {visibleBookings.map((b) => (
                              <div
                                key={b.id}
                                onClick={() => setSelectedDetailBooking(b)}
                                className={`text-[9px] p-1 rounded-md border truncate font-semibold leading-tight cursor-pointer hover:opacity-80 transition ${getCategoryColor(b.category)}`}
                                title={`${b.destination} (${b.car?.name || ''})`}
                              >
                                {b.purpose?.includes('[Flexible End Time]') && '⏱ '}
                                {b.category.split(' ')[0]} {b.destination}
                              </div>
                            ))}
                          </div>
                        </div>

                        {overflowCount > 0 && (
                          <button
                            onClick={() => setMoreBookingsModal({ date: dateStr, items: dayBookings })}
                            className="text-[10px] text-[#0066CC] font-bold text-left hover:underline pt-1"
                          >
                            +{overflowCount} more...
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* WEEK & DAY COMPACT VIEW */}
            {(viewMode === 'week' || viewMode === 'day') && (
              <div className="space-y-3">
                {compactModeBookings.length === 0 ? (
                  <p className="text-center py-8 text-slate-400 text-xs">ไม่พบรายการจองตามเงื่อนไขที่เลือก</p>
                ) : (
                  compactModeBookings.map((b) => (
                    <div key={b.id} className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 flex justify-between items-center flex-wrap gap-2 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap gap-1">
                          <span className={`px-2 py-0.5 rounded-full font-bold border text-[10px] ${getCategoryColor(b.category)}`}>
                            {currentLang.categories[b.category] || b.category}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] border ${getStatusBadge(b.status)}`}>
                            {currentLang.statuses[b.status] || b.status}
                          </span>
                          <span className="font-bold text-slate-900">{b.user?.full_name} ({b.user?.department})</span>
                          {b.purpose?.includes('[Flexible End Time]') && (
                            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[9px] px-2 py-0.5 rounded-full font-bold">
                              ⏱ Flexible End Time
                            </span>
                          )}
                        </div>
                        <p className="text-slate-600">
                          ⏰ {formatDisplayDateTime(b.start_datetime, lang)} ~ {formatDisplayDateTime(b.end_datetime, lang)}
                        </p>
                        <p className="text-slate-700">
                          🚗 <span className="font-bold">{b.car?.name} ({b.car?.license_plate})</span> • คนขับ: <span className="font-bold">{b.driver?.full_name || 'ยังไม่ระบุ'}</span>
                        </p>
                        <p className="text-slate-600">📍 {b.destination} ({b.passenger_count} คน) {b.flight_number ? `• Flight: ${b.flight_number}` : ''}</p>
                      </div>

                      {isAdminOrIT && b.status === 'Approved' && onCompleteBooking && (
                        <button
                          onClick={() => onCompleteBooking(b.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow-sm"
                        >
                          ✓ ปิดงาน (Complete)
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* SUB-TAB 2: BOOKING HISTORY TAB (Paginated, Searchable) */}
        {subTab === 'history' && (
          <div className="pt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="p-3">Time Range</th>
                  <th className="p-3">Vehicle & Driver</th>
                  <th className="p-3">Category & Destination</th>
                  <th className="p-3">Booker</th>
                  <th className="p-3">Status</th>
                  {isAdminOrIT && <th className="p-3 text-right">Action</th>}
                </tr>
              </thead>
              <tbody>
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      ไม่พบประวัติการจองตามเงื่อนไขที่เลือก
                    </td>
                  </tr>
                ) : (
                  filteredBookings.slice(0, historyLimit).map((b) => (
                    <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3 text-slate-700 font-medium">
                        {formatDisplayDate(b.start_datetime, lang)}
                        <div className="text-[10px] text-slate-500">
                          {formatDisplayTime(b.start_datetime, lang)} ~ {formatDisplayTime(b.end_datetime, lang)}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-800">{b.car?.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{b.car?.license_plate} • {b.driver?.full_name || 'ไม่มีคนขับ'}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800 flex items-center gap-1.5 flex-wrap">
                          <span>{b.destination}</span>
                          {b.purpose?.includes('[Flexible End Time]') && (
                            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[9px] px-1.5 py-0.2 rounded-full font-bold">
                              ⏱ Flexible
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500">{currentLang.categories[b.category]} • {b.passenger_count} คน</div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-800">{b.user?.full_name}</div>
                        <div className="text-[10px] text-slate-500">{b.user?.department}</div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${getStatusBadge(b.status)}`}>
                          {currentLang.statuses[b.status] || b.status}
                        </span>
                      </td>
                      {isAdminOrIT && (
                        <td className="p-3 text-right">
                          {b.status === 'Approved' && onCompleteBooking && (
                            <button
                              onClick={() => onCompleteBooking(b.id)}
                              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] px-2.5 py-1 rounded-lg"
                            >
                              ✓ ปิดงาน
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {filteredBookings.length > historyLimit && (
              <div className="text-center py-4">
                <button
                  type="button"
                  onClick={() => setHistoryLimit(prev => prev + 20)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-5 py-2 rounded-xl text-xs transition border border-slate-300 shadow-xs"
                >
                  โหลดเพิ่มเติม (Load More) ({Math.min(historyLimit, filteredBookings.length)}/{filteredBookings.length})
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Overflow Modal for "+N more..." */}
      {moreBookingsModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-5 border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
              <h3 className="font-black text-sm text-[#0B2545]">
                📅 การจองทั้งหมดสำหรับวันที่ {formatDisplayDate(`${moreBookingsModal.date}T00:00:00+07:00`, lang)}
              </h3>
              <button
                onClick={() => setMoreBookingsModal(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {moreBookingsModal.items.map((b) => (
                <div key={b.id} className="border p-2.5 rounded-xl bg-slate-50 text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900">{b.destination}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(b.status)}`}>
                      {currentLang.statuses[b.status]}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px]">
                    ⏰ {formatDisplayTime(b.start_datetime, lang)} ~ {formatDisplayTime(b.end_datetime, lang)}
                  </p>
                  <p className="text-slate-500 text-[10px]">
                    🚗 {b.car?.name} • คนขับ: {b.driver?.full_name} • ผู้จอง: {b.user?.full_name} ({b.user?.department})
                  </p>
                </div>
              ))}
            </div>
            <button
              onClick={() => setMoreBookingsModal(null)}
              className="mt-4 w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2 rounded-xl text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}
      {/* Single Booking Detail Modal */}
      {selectedDetailBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200 text-xs animate-in fade-in zoom-in duration-150 space-y-3">
            <div className="flex justify-between items-start border-b pb-3">
              <div>
                <h3 className="font-black text-sm text-[#0B2545] flex items-center gap-1.5">
                  <span>📍 {selectedDetailBooking.destination}</span>
                </h3>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Booking ID: #{selectedDetailBooking.id.slice(0, 8)}
                </p>
              </div>
              <button
                onClick={() => setSelectedDetailBooking(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center space-x-2 flex-wrap gap-1">
              <span className={`px-2 py-0.5 rounded-full font-bold border text-[10px] ${getCategoryColor(selectedDetailBooking.category)}`}>
                {currentLang.categories[selectedDetailBooking.category] || selectedDetailBooking.category}
              </span>
              <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] border ${getStatusBadge(selectedDetailBooking.status)}`}>
                {currentLang.statuses[selectedDetailBooking.status] || selectedDetailBooking.status}
              </span>
              {selectedDetailBooking.purpose?.includes('[Flexible End Time]') && (
                <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  ⏱ Flexible End Time
                </span>
              )}
            </div>

            <div className="bg-slate-50 p-3 rounded-xl space-y-1.5 border border-slate-200 text-slate-700">
              <p>⏰ <span className="font-bold">เวลา:</span> {formatDisplayDateTime(selectedDetailBooking.start_datetime, lang)} ~ {formatDisplayDateTime(selectedDetailBooking.end_datetime, lang)}</p>
              <p>🚗 <span className="font-bold">รถ:</span> {selectedDetailBooking.car?.name} ({selectedDetailBooking.car?.license_plate})</p>
              <p>👤 <span className="font-bold">คนขับ:</span> {selectedDetailBooking.driver ? `${selectedDetailBooking.driver.full_name} (${selectedDetailBooking.driver.nickname || ''})` : 'ยังไม่ระบุ'}</p>
              <p>📋 <span className="font-bold">ผู้จอง:</span> {selectedDetailBooking.user?.full_name} ({selectedDetailBooking.user?.department})</p>
              <p>👥 <span className="font-bold">ผู้โดยสาร:</span> {selectedDetailBooking.passenger_count} คน {selectedDetailBooking.flight_number ? `• Flight: ${selectedDetailBooking.flight_number}` : ''}</p>
              {selectedDetailBooking.purpose && (
                <p className="italic text-slate-600 pt-1 border-t border-slate-200">&quot;{selectedDetailBooking.purpose}&quot;</p>
              )}
            </div>

            <button
              onClick={() => setSelectedDetailBooking(null)}
              className="w-full bg-[#0066CC] hover:bg-[#0052A3] text-white font-bold py-2 rounded-xl text-xs transition"
            >
              ปิด (Close)
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
