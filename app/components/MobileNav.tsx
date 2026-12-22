'use client';
import React, { useState } from 'react';
import { Lang, User } from './types';
import { t } from './translations';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  lang: Lang;
  currentUser: User | null;
}

export function MobileNav({ activeTab, setActiveTab, lang, currentUser }: Props) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const currentLang = t[lang];

  if (!currentUser) return null;

  const isDriver = currentUser.role === 'Driver';
  const isIT = currentUser.role === 'IT';
  const isAdminOrIT = currentUser.role === 'Admin' || isIT;

  const adminMenuItems = [
    { key: 'approval', icon: '⚙️', label: currentLang.tabs.approval, isITOnly: false },
    { key: 'users', icon: '👥', label: currentLang.tabs.users, isITOnly: false },
    { key: 'fleet', icon: '🚐', label: currentLang.tabs.fleet, isITOnly: false },
    { key: 'reports', icon: '📊', label: currentLang.tabs.reports, isITOnly: false },
    ...(isIT ? [{ key: 'database', icon: '🗄️', label: currentLang.tabs.database, isITOnly: true }] : []),
  ];

  const isAdminTabActive = adminMenuItems.some((item) => item.key === activeTab);

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    setIsMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (isDriver) {
    return (
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg z-40 px-4 py-2 flex justify-center">
        <button
          type="button"
          onClick={() => handleSelectTab('driverWork')}
          className="flex flex-col items-center text-xs font-bold text-[#0066CC] py-1 px-4"
        >
          <span className="text-xl">🚗</span>
          <span>{currentLang.tabs.driverWork}</span>
        </button>
      </div>
    );
  }

  return (
    <>
      {isAdminOrIT && isMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-end"
          onClick={() => setIsMenuOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-2xl shadow-2xl border-t border-slate-200 p-4 pb-6 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <p className="text-sm font-black text-[#0B2545]">
                {isIT
                  ? lang === 'TH'
                    ? '⚙️ เมนูผู้ดูแลระบบ & IT'
                    : '⚙️ Admin & IT Menu'
                  : lang === 'TH'
                  ? '⚙️ เมนูผู้ดูแลระบบ'
                  : '⚙️ Admin Menu'}
              </p>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm flex items-center justify-center"
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {adminMenuItems.map((item) => {
                const isActive = activeTab === item.key;
                const activeClass = item.isITOnly
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-indigo-600 text-white shadow-sm';
                const idleClass = item.isITOnly
                  ? 'bg-purple-50 text-purple-900 hover:bg-purple-100'
                  : 'bg-indigo-50/70 text-indigo-900 hover:bg-indigo-100';
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectTab(item.key)}
                    className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm flex items-center space-x-3 transition ${
                      isActive ? activeClass : idleClass
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg z-40 px-2 py-2 flex justify-around items-center">
        <button
          type="button"
          onClick={() => handleSelectTab('calendar')}
          className={`flex flex-col items-center text-[10px] font-semibold py-1 px-2 rounded-lg transition ${
            activeTab === 'calendar' ? 'text-[#0066CC] font-bold' : 'text-slate-500'
          }`}
        >
          <span className="text-base">📅</span>
          <span>{currentLang.tabs.calendar}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('request')}
          className={`flex flex-col items-center text-[10px] font-semibold py-1 px-2 rounded-lg transition ${
            activeTab === 'request' ? 'text-[#0066CC] font-bold' : 'text-slate-500'
          }`}
        >
          <span className="text-base">📝</span>
          <span>{currentLang.tabs.request}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('myBookings')}
          className={`flex flex-col items-center text-[10px] font-semibold py-1 px-2 rounded-lg transition ${
            activeTab === 'myBookings' ? 'text-[#0066CC] font-bold' : 'text-slate-500'
          }`}
        >
          <span className="text-base">📋</span>
          <span>{currentLang.tabs.myBookings}</span>
        </button>

        {isAdminOrIT && (
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className={`flex flex-col items-center text-[10px] font-semibold py-1 px-2 rounded-lg transition ${
              isAdminTabActive || isMenuOpen ? 'text-indigo-600 font-bold' : 'text-slate-500'
            }`}
          >
            <span className="text-base">☰</span>
            <span>{lang === 'TH' ? 'เมนูจัดการ' : 'Manage'}</span>
          </button>
        )}
      </div>
    </>
  );
}
