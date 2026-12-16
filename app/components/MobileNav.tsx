'use client';
import React from 'react';
import { Lang, User } from './types';
import { t } from './translations';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  lang: Lang;
  currentUser: User | null;
}

export function MobileNav({ activeTab, setActiveTab, lang, currentUser }: Props) {
  const currentLang = t[lang];
  if (!currentUser) return null;

  const isDriver = currentUser.role === 'Driver';
  const isAdminOrIT = currentUser.role === 'Admin' || currentUser.role === 'IT';

  // Driver has ONLY My Work Calendar
  if (isDriver) {
    return (
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg z-40 px-4 py-2 flex justify-center">
        <button
          onClick={() => setActiveTab('driverWork')}
          className="flex flex-col items-center text-xs font-bold text-[#0066CC] py-1 px-4"
        >
          <span className="text-xl">🚗</span>
          <span>{currentLang.tabs.driverWork}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg z-40 px-2 py-2 flex justify-around items-center">
      <button
        onClick={() => setActiveTab('calendar')}
        className={`flex flex-col items-center text-[10px] font-semibold py-1 px-2 rounded-lg transition ${
          activeTab === 'calendar' ? 'text-[#0066CC] font-bold' : 'text-slate-500'
        }`}
      >
        <span className="text-base">📅</span>
        <span>{currentLang.tabs.calendar}</span>
      </button>

      <button
        onClick={() => setActiveTab('request')}
        className={`flex flex-col items-center text-[10px] font-semibold py-1 px-2 rounded-lg transition ${
          activeTab === 'request' ? 'text-[#0066CC] font-bold' : 'text-slate-500'
        }`}
      >
        <span className="text-base">📝</span>
        <span>{currentLang.tabs.request}</span>
      </button>

      <button
        onClick={() => setActiveTab('myBookings')}
        className={`flex flex-col items-center text-[10px] font-semibold py-1 px-2 rounded-lg transition ${
          activeTab === 'myBookings' ? 'text-[#0066CC] font-bold' : 'text-slate-500'
        }`}
      >
        <span className="text-base">📋</span>
        <span>{currentLang.tabs.myBookings}</span>
      </button>

      {isAdminOrIT && (
        <button
          onClick={() => setActiveTab('approval')}
          className={`flex flex-col items-center text-[10px] font-semibold py-1 px-2 rounded-lg transition ${
            ['approval', 'users', 'fleet', 'reports', 'database'].includes(activeTab)
              ? 'text-indigo-600 font-bold'
              : 'text-slate-500'
          }`}
        >
          <span className="text-base">⚙️</span>
          <span>Admin</span>
        </button>
      )}
    </div>
  );
}
