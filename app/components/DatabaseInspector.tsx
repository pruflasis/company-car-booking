'use client';
import React, { useState } from 'react';
import { User, Car, Booking, Lang } from './types';
import { isSupabaseConfigured } from '@/lib/supabase';
import { t } from './translations';
import { getTodayLocalKey } from '@/lib/datetime';

interface Props {
  users: User[];
  cars: Car[];
  bookings: Booking[];
  lang: Lang;
  onRefresh: () => void;
}

export function DatabaseInspector({ users, cars, bookings, lang, onRefresh }: Props) {
  const currentLang = t[lang];
  const [selectedTable, setSelectedTable] = useState<'users' | 'cars' | 'bookings'>('bookings');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const isConnected = isSupabaseConfigured();

  const getTableData = () => {
    switch (selectedTable) {
      case 'users':
        return users.map((u) => ({ ...u, password: '••••••' }));
      case 'cars':
        return cars;
      case 'bookings':
        return bookings;
    }
  };

  const rawData = getTableData();

  const filteredData = rawData.filter((row: any) => {
    if (!search.trim()) return true;
    const str = JSON.stringify(row).toLowerCase();
    return str.includes(search.toLowerCase());
  }).sort((a: any, b: any) => {
    const tA = new Date(a.created_at || a.updated_at || 0).getTime();
    const tB = new Date(b.created_at || b.updated_at || 0).getTime();
    return sortOrder === 'desc' ? tB - tA : tA - tB;
  });

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(rawData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const todayKey = getTodayLocalKey();
    a.download = `senju_${selectedTable}_${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    if (rawData.length === 0) return;
    const keys = Object.keys(rawData[0]);
    const header = keys.join(',');
    const rows = rawData.map((row: any) =>
      keys.map((k) => `"${String(row[k] ?? '').replace(/"/g, '""')}"`).join(',')
    );
    const csvContent = '\uFEFF' + [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const todayKey = getTodayLocalKey();
    a.download = `senju_${selectedTable}_${todayKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Health Check Bar */}
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-slate-200">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 flex-wrap gap-2">
          <div>
            <h2 className="text-base font-black text-[#0B2545] flex items-center">
              <span className="mr-2">🛠️</span> {currentLang.tabs.database}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              IT Support Database Persistence & Live Inspector
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full flex items-center space-x-1.5 border ${
                isConnected
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              <span>{isConnected ? 'Supabase Live Connected' : 'Local Persistence Cache Active'}</span>
            </span>

            <button
              onClick={onRefresh}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1 rounded-xl text-xs transition"
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Live Counts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-5 text-xs">
          <div className="border border-slate-200 bg-slate-50 p-3.5 rounded-xl">
            <p className="text-slate-500 font-bold">Table: users</p>
            <p className="text-xl font-black text-[#0B2545] mt-1">{users.length} rows</p>
          </div>
          <div className="border border-slate-200 bg-slate-50 p-3.5 rounded-xl">
            <p className="text-slate-500 font-bold">Table: cars</p>
            <p className="text-xl font-black text-[#0B2545] mt-1">{cars.length} rows</p>
          </div>
          <div className="border border-slate-200 bg-slate-50 p-3.5 rounded-xl">
            <p className="text-slate-500 font-bold">Table: bookings</p>
            <p className="text-xl font-black text-[#0B2545] mt-1">{bookings.length} rows</p>
          </div>
        </div>

        {/* Table Selector & Controls */}
        <div className="flex justify-between items-center flex-wrap gap-2 mb-4 text-xs">
          <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl font-bold">
            {(['bookings', 'users', 'cars'] as const).map((tbl) => (
              <button
                key={tbl}
                onClick={() => setSelectedTable(tbl)}
                className={`px-3 py-1.5 rounded-lg capitalize transition ${
                  selectedTable === tbl ? 'bg-[#0066CC] text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                {tbl} ({tbl === 'users' ? users.length : tbl === 'cars' ? cars.length : bookings.length})
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="text"
              placeholder={`Search in ${selectedTable}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-200 rounded-xl p-1.5 px-3 bg-slate-50 text-xs font-medium"
            />
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="border border-slate-200 px-2.5 py-1.5 rounded-xl bg-slate-50 font-bold text-xs"
            >
              Sort: {sortOrder.toUpperCase()}
            </button>
            <button
              onClick={exportJSON}
              className="bg-slate-700 hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
            >
              Export JSON
            </button>
            <button
              onClick={exportCSV}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
            >
              Export CSV
            </button>
          </div>
        </div>

        {/* Raw Data Viewer */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-[500px]">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead className="bg-slate-100 sticky top-0 border-b border-slate-200 font-bold text-slate-700">
              <tr>
                {filteredData.length > 0 &&
                  Object.keys(filteredData[0]).map((key) => (
                    <th key={key} className="p-2.5 whitespace-nowrap">
                      {key}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row: any, idx: number) => (
                <tr key={row.id || idx} className="border-b border-slate-100 hover:bg-slate-50">
                  {Object.keys(filteredData[0]).map((k) => (
                    <td key={k} className="p-2.5 whitespace-nowrap max-w-xs truncate" title={String(row[k] ?? '')}>
                      {typeof row[k] === 'object' && row[k] !== null
                        ? JSON.stringify(row[k])
                        : String(row[k] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
