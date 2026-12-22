'use client';
import React, { useState } from 'react';
import { BookingWithDetails, Car, User, Lang, Category } from './types';
import { t } from './translations';
import { getTodayLocalKey, toLocalDateKey, formatDisplayDateTime } from '@/lib/datetime';

interface Props {
  bookings: BookingWithDetails[];
  cars: Car[];
  drivers: User[];
  lang: Lang;
}

export function ReportsAnalytics({ bookings, cars, drivers, lang }: Props) {
  const currentLang = t[lang];

  // Month & Date Filters (Asia/Bangkok time)
  const [selectedMonth, setSelectedMonth] = useState<string>(
    getTodayLocalKey().slice(0, 7) // YYYY-MM
  );
  const [filterDept, setFilterDept] = useState<string>('all');

  const filtered = bookings.filter((b) => {
    if (selectedMonth && !toLocalDateKey(b.start_datetime).startsWith(selectedMonth)) return false;
    if (filterDept !== 'all' && b.user?.department !== filterDept) return false;
    return true;
  });

  const total = filtered.length;
  const pending = filtered.filter((b) => b.status === 'Pending').length;
  const approved = filtered.filter((b) => b.status === 'Approved').length;
  const completed = filtered.filter((b) => b.status === 'Completed').length;
  const cancelledOrRejected = filtered.filter(
    (b) => b.status === 'Cancelled' || b.status === 'Rejected'
  ).length;

  // Category counts
  const categoryCounts = (Object.keys(currentLang.categories) as Category[]).map((cat) => ({
    category: cat,
    label: currentLang.categories[cat],
    count: filtered.filter((b) => b.category === cat).length,
  }));

  // Departments list
  const departments = Array.from(
    new Set(bookings.map((b) => b.user?.department).filter(Boolean))
  ) as string[];

  // Export CSV with UTF-8 BOM (\uFEFF)
  const handleExportCSV = () => {
    const headers = [
      'Booking ID',
      'Start Time',
      'End Time',
      'Status',
      'Category',
      'Destination',
      'Passengers',
      'Flight No',
      'Booker Name',
      'Department',
      'Booker Phone',
      'Car Name',
      'License Plate',
      'Driver Name',
      'Driver Phone',
      'Completed At',
      'Purpose',
    ];

    const rows = filtered.map((b) => [
      b.id,
      formatDisplayDateTime(b.start_datetime, lang),
      formatDisplayDateTime(b.end_datetime, lang),
      b.status,
      b.category,
      `"${b.destination.replace(/"/g, '""')}"`,
      b.passenger_count,
      b.flight_number || '',
      `"${(b.user?.full_name || '').replace(/"/g, '""')}"`,
      b.user?.department || '',
      b.user?.phone || '',
      b.car?.name || '',
      b.car?.license_plate || '',
      `"${(b.driver?.full_name || '').replace(/"/g, '""')}"`,
      b.driver?.phone || '',
      b.completed_at ? formatDisplayDateTime(b.completed_at, lang) : '',
      `"${(b.purpose || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      '\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `senju_car_report_${selectedMonth || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-slate-200">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100 flex-wrap gap-2">
          <div>
            <h2 className="text-base font-black text-[#0B2545] flex items-center">
              <span className="mr-2">📊</span> {currentLang.tabs.reports}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              สรุปสถิติการใช้งานรถบริษัทและพนักงานขับรถ Senju (Thailand) Co., Ltd.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportCSV}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow-sm flex items-center space-x-1.5 transition"
            >
              <span>📥</span>
              <span>{currentLang.actions.exportCSV} (Excel)</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center flex-wrap gap-3 mb-5 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/80">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Select Month (เลือกเดือน)
            </label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border border-slate-300 rounded-xl p-1.5 px-3 bg-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Department (แผนก)
            </label>
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="border border-slate-300 rounded-xl p-1.5 px-3 bg-white font-semibold"
            >
              <option value="all">All Departments (ทุกแผนก)</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {selectedMonth && (
            <button
              onClick={() => setSelectedMonth('')}
              className="self-end text-[#0066CC] font-bold text-xs hover:underline pb-1.5"
            >
              Show All Time
            </button>
          )}
        </div>

        {/* 5 KPI Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6 text-center text-xs">
          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl">
            <p className="text-slate-500 font-bold">Total Trips</p>
            <p className="text-2xl font-black text-[#0B2545] mt-1">{total}</p>
          </div>

          <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl">
            <p className="text-amber-800 font-bold">Pending Review</p>
            <p className="text-2xl font-black text-amber-900 mt-1">{pending}</p>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl">
            <p className="text-emerald-800 font-bold">Approved</p>
            <p className="text-2xl font-black text-emerald-900 mt-1">{approved}</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-2xl">
            <p className="text-blue-800 font-bold">Completed (ปิดงาน)</p>
            <p className="text-2xl font-black text-blue-900 mt-1">{completed}</p>
          </div>

          <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-2xl col-span-2 sm:col-span-1">
            <p className="text-rose-800 font-bold">Cancelled / Rejected</p>
            <p className="text-2xl font-black text-rose-900 mt-1">{cancelledOrRejected}</p>
          </div>
        </div>

        {/* Breakdown by Category & Vehicle/Driver */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          {/* Category Breakdown */}
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-2">
            <h3 className="font-black text-sm text-[#0B2545] mb-2">
              📌 สถิติตามหมวดหมู่งาน (Category Breakdown)
            </h3>
            {categoryCounts.map((c) => {
              const pct = total > 0 ? Math.round((c.count / total) * 100) : 0;
              return (
                <div key={c.category} className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex justify-between items-center">
                  <span className="font-bold text-slate-800">{c.label}</span>
                  <div className="text-right">
                    <span className="font-mono font-bold text-slate-900">{c.count} trips</span>
                    <span className="text-slate-400 text-[10px] ml-1.5">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Vehicle Utilization */}
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-2">
            <h3 className="font-black text-sm text-[#0B2545] mb-2">
              🚐 สถิติตามรถตู้และคนขับ (Vehicle Utilization)
            </h3>
            {cars.map((car) => {
              const carTrips = filtered.filter((b) => b.car_id === car.id);
              const driver = drivers.find((d) => d.id === car.assigned_driver_id);
              const pct = total > 0 ? Math.round((carTrips.length / total) * 100) : 0;
              return (
                <div key={car.id} className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900">{car.name} ({car.license_plate})</span>
                    <span className="font-mono font-bold text-[#0066CC]">{carTrips.length} trips ({pct}%)</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    คนขับประจำ: {driver?.full_name || 'ไม่มี'} ({driver?.phone || '-'})
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
